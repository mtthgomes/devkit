import fs from "fs-extra";
import path from "node:path";

export async function applyNestPreset(projectPath: string): Promise<void> {
  // application
  await fs.ensureDir(path.join(projectPath, "src", "application"));
  await fs.ensureDir(path.join(projectPath, "src", "application", "usecases"));

  // domain
  await fs.ensureDir(path.join(projectPath, "src", "domain"));
  await fs.ensureDir(path.join(projectPath, "src", "domain", "entities"));
  await fs.ensureDir(path.join(projectPath, "src", "domain", "repositories"));
  await fs.ensureDir(path.join(projectPath, "src", "domain", "adapters"));
  await fs.ensureDir(path.join(projectPath, "src", "domain", "constants"));
  await fs.ensureDir(path.join(projectPath, "src", "domain", "exceptions"));

  // shared/common
  await fs.ensureDir(path.join(projectPath, "src", "shared"));
  await fs.ensureDir(path.join(projectPath, "src", "shared", "decorators"));
  await fs.ensureDir(path.join(projectPath, "src", "shared", "interfaces"));

  // infra
  await fs.ensureDir(path.join(projectPath, "src", "infra"));
  await fs.ensureDir(path.join(projectPath, "src", "infra", "common"));

  await fs.ensureDir(path.join(projectPath, "src", "infra", "database"));
  await fs.ensureDir(path.join(projectPath, "src", "infra", "database", "typeorm"));
  await fs.ensureDir(path.join(projectPath, "src", "infra", "database", "typeorm", "entities"));
  await fs.ensureDir(path.join(projectPath, "src", "infra", "database", "typeorm", "repositories"));
  await fs.ensureDir(path.join(projectPath, "src", "infra", "database", "typeorm", "migrations"));

  await fs.ensureDir(path.join(projectPath, "src", "infra", "exceptions"));
  await fs.ensureDir(path.join(projectPath, "src", "infra", "guards"));

  await fs.ensureDir(path.join(projectPath, "src", "infra", "http"));
  await fs.ensureDir(path.join(projectPath, "src", "infra", "http", "controllers"));
  await fs.ensureDir(path.join(projectPath, "src", "infra", "http", "dtos"));
  await fs.ensureDir(path.join(projectPath, "src", "infra", "http", "gateways"));
  await fs.ensureDir(path.join(projectPath, "src", "infra", "http", "view-models"));

  await fs.ensureDir(path.join(projectPath, "src", "infra", "services"));
  await fs.ensureDir(path.join(projectPath, "src", "infra", "utils"));

  // docs
  await fs.ensureDir(path.join(projectPath, "docs"));

  const readmePath = path.join(projectPath, "README.md");
  const exists = await fs.pathExists(readmePath);

  if (!exists) {
    await fs.writeFile(
      readmePath,
      `# API NestJS

Estrutura padrão aplicada pelo Devkit.
`
    );
  }
}