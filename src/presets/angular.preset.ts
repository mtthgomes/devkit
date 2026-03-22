import fs from "fs-extra";
import path from "node:path";

export async function applyAngularPreset(projectPath: string): Promise<void> {
  // styles
  await fs.ensureDir(path.join(projectPath, "src", "styles"));
  await fs.ensureDir(path.join(projectPath, "src", "styles", "abstracts"));
  await fs.ensureDir(path.join(projectPath, "src", "styles", "base"));
  await fs.ensureDir(path.join(projectPath, "src", "styles", "components"));
  await fs.ensureDir(path.join(projectPath, "src", "styles", "layout"));
  await fs.ensureDir(path.join(projectPath, "src", "styles", "themes"));
  await fs.ensureDir(path.join(projectPath, "src", "styles", "vendors"));

  // app core
  await fs.ensureDir(path.join(projectPath, "src", "app", "core"));
  await fs.ensureDir(path.join(projectPath, "src", "app", "core", "constants"));
  await fs.ensureDir(path.join(projectPath, "src", "app", "core", "guards"));
  await fs.ensureDir(path.join(projectPath, "src", "app", "core", "interceptors"));
  await fs.ensureDir(path.join(projectPath, "src", "app", "core", "services"));
  await fs.ensureDir(path.join(projectPath, "src", "app", "core", "store"));
  await fs.ensureDir(path.join(projectPath, "src", "app", "core", "types"));
  await fs.ensureDir(path.join(projectPath, "src", "app", "core", "utils"));

  // layout
  await fs.ensureDir(path.join(projectPath, "src", "app", "layout"));
  await fs.ensureDir(path.join(projectPath, "src", "app", "layout", "components"));
  await fs.ensureDir(path.join(projectPath, "src", "app", "layout", "pages"));

  // shared
  await fs.ensureDir(path.join(projectPath, "src", "app", "shared"));
  await fs.ensureDir(path.join(projectPath, "src", "app", "shared", "components"));
  await fs.ensureDir(path.join(projectPath, "src", "app", "shared", "directives"));
  await fs.ensureDir(path.join(projectPath, "src", "app", "shared", "pipes"));
  await fs.ensureDir(path.join(projectPath, "src", "app", "shared", "ui"));

  // app-level organization
  await fs.ensureDir(path.join(projectPath, "src", "app", "models"));
  await fs.ensureDir(path.join(projectPath, "src", "app", "modules"));
  await fs.ensureDir(path.join(projectPath, "src", "app", "services"));

  // assets
  await fs.ensureDir(path.join(projectPath, "src", "assets", "icons"));
  await fs.ensureDir(path.join(projectPath, "src", "assets", "images"));
  await fs.ensureDir(path.join(projectPath, "src", "assets", "fonts"));

  // docs
  await fs.ensureDir(path.join(projectPath, "docs"));

  const readmePath = path.join(projectPath, "README.md");
  const exists = await fs.pathExists(readmePath);

  if (!exists) {
    await fs.writeFile(
      readmePath,
      `# Web Angular

Estrutura padrão aplicada pelo Devkit.

## Estrutura
- core: infraestrutura global da aplicação
- layout: estrutura visual principal
- shared: componentes e recursos reutilizáveis
- modules: funcionalidades do sistema
- styles: organização global de estilos
`
    );
  }
}