import fs from "fs-extra";
import path from "node:path";
import prompts from "prompts";
import { ensureWorkspace } from "../utils/workspace.js";

export async function newProject(name?: string): Promise<void> {
  let projectName = name?.trim();

  if (!projectName) {
    const response = await prompts({
      type: "text",
      name: "value",
      message: "Nome do projeto:",
    });

    projectName = response.value?.trim();
  }

  if (!projectName) {
    console.log("Nome do projeto é obrigatório.");
    return;
  }

  const workspace = await ensureWorkspace();
  const projectPath = path.join(workspace, projectName);

  if (await fs.pathExists(projectPath)) {
    console.log(`O projeto "${projectName}" já existe.`);
    return;
  }

  const response = await prompts([
    {
      type: "confirm",
      name: "mobile",
      message: "Possui mobile?",
      initial: true,
    },
    {
      type: "confirm",
      name: "web",
      message: "Possui web?",
      initial: true,
    },
    {
      type: "confirm",
      name: "api",
      message: "Possui api?",
      initial: true,
    },
    {
      type: "confirm",
      name: "docs",
      message: "Possui docs?",
      initial: false,
    },
    {
      type: "confirm",
      name: "infra",
      message: "Possui infra?",
      initial: false,
    },
  ]);

  if (typeof response.api !== "boolean") {
    return;
  }

  const createMobile = response.mobile;
  const createWeb = response.web;
  const createApi = response.api;
  const createDocs = response.docs;
  const createInfra = response.infra;

  await fs.ensureDir(projectPath);

  if (createApi) await fs.ensureDir(path.join(projectPath, "api"));
  if (createWeb) await fs.ensureDir(path.join(projectPath, "web"));
  if (createMobile) await fs.ensureDir(path.join(projectPath, "mobile"));
  if (createDocs) await fs.ensureDir(path.join(projectPath, "docs"));
  if (createInfra) {
    const infraDir = path.join(projectPath, "infra");
    await fs.ensureDir(infraDir);
    await fs.writeFile(
      path.join(infraDir, "README.md"),
      `# Infraestrutura local (monorepo)

Esta pasta concentra **serviços compartilhados** do projeto (banco, cache, filas) para todo o monorepo — não por API.

## Pré-requisitos

- [Docker](https://docs.docker.com/get-docker/)
- Docker Compose (\`docker compose\` ou \`docker-compose\`)

## Gerar Docker Compose

Na **raiz do monorepo** ou **dentro desta pasta \`infra/\`**, execute:

\`\`\`bash
devkit infra generate
\`\`\`

O Devkit detecta o projeto pelo diretório atual, pergunta quais serviços você quer (MySQL, Postgres, MongoDB, Redis, RabbitMQ) e cria \`docker-compose.yml\` e \`.env.example\` aqui.

## Subir os serviços

\`\`\`bash
cd infra
cp .env.example .env
docker compose up -d
\`\`\`

Ajuste senhas e portas no \`.env\` antes de ambientes reais.
`
    );
  }

  await fs.writeFile(
    path.join(projectPath, "README.md"),
    `# ${projectName}

Projeto criado com devkit.
`
  );

  console.log(`Projeto criado em: ${projectPath}`);
}
