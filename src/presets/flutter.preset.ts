import fs from "fs-extra";
import path from "node:path";
import { flutterFeaturesDir } from "../constants/flutter-paths.js";

export async function applyFlutterPreset(projectPath: string): Promise<void> {
  // =========================
  // APP LAYER
  // =========================
  await fs.ensureDir(path.join(projectPath, "lib", "app", "routes"));
  await fs.ensureDir(path.join(projectPath, "lib", "app", "theme"));
  await fs.ensureDir(path.join(projectPath, "lib", "app", "di"));

  // arquivos base
  await createFileIfNotExists(
    projectPath,
    "lib/app/app.dart",
    "class App {}"
  );

  await createFileIfNotExists(
    projectPath,
    "lib/app/bootstrap.dart",
    "Future<void> bootstrap() async {}"
  );

  // =========================
  // CORE
  // =========================
  await fs.ensureDir(path.join(projectPath, "lib", "core", "constants"));
  await fs.ensureDir(path.join(projectPath, "lib", "core", "network"));
  await fs.ensureDir(path.join(projectPath, "lib", "core", "storage"));
  await fs.ensureDir(path.join(projectPath, "lib", "core", "services"));
  await fs.ensureDir(path.join(projectPath, "lib", "core", "firebase"));
  await fs.ensureDir(path.join(projectPath, "lib", "core", "errors"));
  await fs.ensureDir(path.join(projectPath, "lib", "core", "utils"));
  await fs.ensureDir(path.join(projectPath, "lib", "core", "widgets"));
  await fs.ensureDir(path.join(projectPath, "lib", "core", "mixins"));

  // =========================
  // SHARED
  // =========================
  await fs.ensureDir(path.join(projectPath, "lib", "shared", "models"));
  await fs.ensureDir(path.join(projectPath, "lib", "shared", "enums"));
  await fs.ensureDir(path.join(projectPath, "lib", "shared", "widgets"));

  // =========================
  // FEATURES
  // =========================
  await fs.ensureDir(flutterFeaturesDir(projectPath));

  // exemplo inicial
  await fs.ensureDir(
    path.join(projectPath, "lib", "features", "splash", "presentation", "pages")
  );

  // =========================
  // ASSETS
  // =========================
  await fs.ensureDir(path.join(projectPath, "assets", "images"));
  await fs.ensureDir(path.join(projectPath, "assets", "icons"));
  await fs.ensureDir(path.join(projectPath, "assets", "fonts"));

  // =========================
  // DOCS
  // =========================
  await fs.ensureDir(path.join(projectPath, "docs"));

  // =========================
  // README
  // =========================
  const readmePath = path.join(projectPath, "README.md");

  if (!(await fs.pathExists(readmePath))) {
    await fs.writeFile(
      readmePath,
      `# Flutter App

Estrutura baseada em Clean Architecture + Feature First

## Estrutura

- app/ → configuração global
- core/ → base do sistema
- shared/ → compartilhado
- features/ → funcionalidades
`
    );
  }
}

// helper
async function createFileIfNotExists(
  projectPath: string,
  filePath: string,
  content: string
) {
  const fullPath = path.join(projectPath, filePath);

  if (!(await fs.pathExists(fullPath))) {
    await fs.outputFile(fullPath, content);
  }
}