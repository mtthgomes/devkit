import fs from "fs-extra";
import path from "node:path";
import { nestFeatureFiles } from "../templates/nest-feature.js";
import { normalizeFeatureSlug } from "../utils/feature-name.js";
import { findProjectRoot, resolveStartDir } from "../utils/project-root.js";

export type NestMakeOptions = {
  cwd?: string;
  dryRun?: boolean;
};

async function resolveNestRoot(options: NestMakeOptions): Promise<string | null> {
  const start = resolveStartDir(options.cwd);
  const root = await findProjectRoot(start, "nest");
  if (!root) {
    console.error(
      "Nenhum projeto Nest encontrado (nest-cli.json ou @nestjs/core no package.json)."
    );
    return null;
  }
  return root;
}

export async function nestMakeFeature(
  rawName: string,
  options: NestMakeOptions
): Promise<void> {
  const slug = normalizeFeatureSlug(rawName);
  if (!slug) {
    console.error(
      "Nome inválido. Use letras minúsculas, números e underscore (ex.: orders, user_profile)."
    );
    process.exitCode = 1;
    return;
  }

  const root = await resolveNestRoot(options);
  if (!root) {
    process.exitCode = 1;
    return;
  }

  const files = nestFeatureFiles(slug);

  if (options.dryRun) {
    for (const rel of Object.keys(files)) {
      console.log(path.join(root, rel));
    }
    return;
  }

  for (const [rel, content] of Object.entries(files)) {
    const fullPath = path.join(root, rel);
    if (await fs.pathExists(fullPath)) {
      console.error(`Arquivo já existe: ${fullPath}`);
      process.exitCode = 1;
      return;
    }
  }

  for (const [rel, content] of Object.entries(files)) {
    const fullPath = path.join(root, rel);
    await fs.ensureDir(path.dirname(fullPath));
    await fs.writeFile(fullPath, content, "utf8");
  }

  console.log(`Feature Nest "${slug}" criada em src/.`);
}
