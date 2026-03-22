import fs from "fs-extra";
import path from "node:path";
import YAML from "yaml";
import prompts from "prompts";
import {
  mergeComposeDocuments,
  mergeEnvExampleFiles,
} from "../infra/compose-merge.js";
import {
  generateInfraDockerFiles,
  hasAnyInfraService,
  type InfraDatabase,
  type InfraRabbitMq,
  type InfraRedis,
} from "../templates/infra-docker.js";
import { findMonorepoRootWithInfra } from "../utils/monorepo-infra-root.js";

export type InfraGenerateOptions = {
  cwd?: string;
  /** Substitui docker-compose.yml e .env.example por uma geração nova (sem merge). */
  force?: boolean;
};

export async function infraGenerate(options: InfraGenerateOptions): Promise<void> {
  const start = options.cwd ? path.resolve(options.cwd) : process.cwd();
  const projectRoot = await findMonorepoRootWithInfra(start);

  if (!projectRoot) {
    console.error(
      "Não encontrei um monorepo com pasta infra/.\n" +
        "Crie o projeto com “Possui infra?” no `devkit new project` ou crie a pasta `infra/` na raiz do monorepo.\n" +
        "Execute o comando na raiz do projeto ou dentro de infra/."
    );
    process.exitCode = 1;
    return;
  }

  const infraDir = path.join(projectRoot, "infra");
  if (!(await fs.pathExists(infraDir))) {
    console.error(`Pasta inexistente: ${infraDir}`);
    process.exitCode = 1;
    return;
  }

  const projectSlug =
    path
      .basename(projectRoot)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "project";

  const composePath = path.join(infraDir, "docker-compose.yml");
  const envPath = path.join(infraDir, ".env.example");

  const db = await prompts({
    type: "select",
    name: "value",
    message: "Banco de dados:",
    choices: [
      { title: "MySQL", value: "mysql" },
      { title: "Postgres", value: "postgres" },
      { title: "MongoDB", value: "mongodb" },
      { title: "Nenhum", value: "none" },
    ],
    initial: 3,
  });

  const redis = await prompts({
    type: "select",
    name: "value",
    message: "Redis:",
    choices: [
      { title: "Redis", value: "redis" },
      { title: "Nenhum", value: "none" },
    ],
    initial: 1,
  });

  const rabbit = await prompts({
    type: "select",
    name: "value",
    message: "RabbitMQ:",
    choices: [
      { title: "RabbitMQ", value: "rabbitmq" },
      { title: "Nenhum", value: "none" },
    ],
    initial: 1,
  });

  if (db.value === undefined || redis.value === undefined || rabbit.value === undefined) {
    console.log("Operação cancelada.");
    return;
  }

  const choices = {
    database: db.value as InfraDatabase,
    redis: redis.value as InfraRedis,
    rabbitmq: rabbit.value as InfraRabbitMq,
  };

  if (!hasAnyInfraService(choices)) {
    console.error("Escolha pelo menos um serviço (banco, Redis ou RabbitMQ).");
    process.exitCode = 1;
    return;
  }

  const { composeYaml, envExample } = generateInfraDockerFiles(projectSlug, choices);
  let incomingRoot: Record<string, unknown>;
  try {
    incomingRoot = YAML.parse(composeYaml) as Record<string, unknown>;
  } catch {
    console.error("Falha ao interpretar o compose gerado internamente.");
    process.exitCode = 1;
    return;
  }

  const composeExists = await fs.pathExists(composePath);

  if (options.force || !composeExists) {
    await fs.writeFile(composePath, composeYaml, "utf8");
    await fs.writeFile(envPath, envExample, "utf8");
    console.log(
      `Infra gravada para "${path.basename(projectRoot)}" em ${infraDir}\n` +
        "  docker-compose.yml\n" +
        "  .env.example\n\n" +
        "Próximo passo: cd infra && cp .env.example .env && docker compose up -d"
    );
    return;
  }

  const existingRaw = await fs.readFile(composePath, "utf8");
  let existingRoot: Record<string, unknown>;
  try {
    const parsed = YAML.parse(existingRaw);
    existingRoot =
      parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
  } catch {
    console.error(
      "Não foi possível ler docker-compose.yml. Corrija o YAML ou use --force para substituir."
    );
    process.exitCode = 1;
    return;
  }
  const { yaml: mergedYaml, skippedServices, skippedVolumes } = mergeComposeDocuments(
    existingRoot,
    incomingRoot
  );

  if (skippedServices.length > 0) {
    console.log(
      `Serviços já existentes no compose (não alterados): ${skippedServices.join(", ")}`
    );
  }
  if (skippedVolumes.length > 0) {
    console.log(
      `Volumes já existentes no compose (não alterados): ${skippedVolumes.join(", ")}`
    );
  }

  await fs.writeFile(composePath, mergedYaml, "utf8");

  const prevEnv = (await fs.pathExists(envPath))
    ? await fs.readFile(envPath, "utf8")
    : "";
  await fs.writeFile(envPath, mergeEnvExampleFiles(prevEnv, envExample), "utf8");

  console.log(
    `docker-compose.yml mesclado em ${infraDir}\n` +
      "  .env.example atualizado com novas variáveis (sem remover as suas).\n\n" +
      "Para substituir tudo de uma vez: devkit infra generate --force"
  );
}
