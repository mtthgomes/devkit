import fs from "fs-extra";
import path from "node:path";
import { flutterFeatureDir } from "../constants/flutter-paths.js";
import { flutterBlocFiles } from "../templates/flutter-bloc.js";
import { normalizeFeatureSlug, snakeToPascal } from "../utils/feature-name.js";
import { findProjectRoot, resolveStartDir } from "../utils/project-root.js";
import { runCommand } from "../utils/exec.js";

export type FlutterMakeOptions = {
  cwd?: string;
  dryRun?: boolean;
};

export type FlutterBlocOptions = FlutterMakeOptions & {
  addDependency?: boolean;
};

async function resolveFlutterRoot(
  options: FlutterMakeOptions
): Promise<string | null> {
  const start = resolveStartDir(options.cwd);
  const root = await findProjectRoot(start, "flutter");
  if (!root) {
    console.error("Nenhum projeto Flutter encontrado (pubspec.yaml).");
    return null;
  }
  return root;
}

function reportInvalidName(): void {
  console.error(
    "Nome inválido. Use letras minúsculas, números e underscore (ex.: auth, user_profile)."
  );
}

export async function flutterMakeFeature(
  rawName: string,
  options: FlutterMakeOptions
): Promise<void> {
  const slug = normalizeFeatureSlug(rawName);
  if (!slug) {
    reportInvalidName();
    process.exitCode = 1;
    return;
  }

  const root = await resolveFlutterRoot(options);
  if (!root) {
    process.exitCode = 1;
    return;
  }

  const relativeDirs = [
    path.join("lib", "features", slug, "data"),
    path.join("lib", "features", slug, "domain"),
    path.join("lib", "features", slug, "presentation", "pages"),
    path.join("lib", "features", slug, "presentation", "widgets"),
    path.join("lib", "features", slug, "presentation", "bloc"),
  ];

  if (options.dryRun) {
    for (const rel of relativeDirs) {
      console.log(path.join(root, rel));
    }
    return;
  }

  for (const rel of relativeDirs) {
    await fs.ensureDir(path.join(root, rel));
  }

  console.log(`Feature "${slug}" criada em lib/features/${slug}/`);
}

async function pubspecHasDependency(
  root: string,
  packageName: string
): Promise<boolean> {
  const pubspecPath = path.join(root, "pubspec.yaml");
  const text = await fs.readFile(pubspecPath, "utf8");
  const re = new RegExp(`^\\s*${packageName}\\s*:`, "m");
  return re.test(text);
}

export async function flutterMakeBloc(
  rawFeature: string,
  options: FlutterBlocOptions
): Promise<void> {
  const slug = normalizeFeatureSlug(rawFeature);
  if (!slug) {
    reportInvalidName();
    process.exitCode = 1;
    return;
  }

  const root = await resolveFlutterRoot(options);
  if (!root) {
    process.exitCode = 1;
    return;
  }

  const featurePath = flutterFeatureDir(root, slug);
  if (!(await fs.pathExists(featurePath))) {
    console.error(
      `Feature "${slug}" não existe. Rode: devkit flutter make feature ${slug}`
    );
    process.exitCode = 1;
    return;
  }

  const hasBloc = await pubspecHasDependency(root, "flutter_bloc");
  if (!hasBloc) {
    if (options.addDependency) {
      if (options.dryRun) {
        console.log("flutter pub add flutter_bloc");
      } else {
        await runCommand("flutter", ["pub", "add", "flutter_bloc"], root);
      }
    } else {
      console.error(
        'O pacote "flutter_bloc" não está no pubspec. Use --add-dependency ou adicione manualmente.'
      );
      process.exitCode = 1;
      return;
    }
  }

  const blocDir = path.join(featurePath, "presentation", "bloc");
  const files = flutterBlocFiles(slug);

  if (options.dryRun) {
    for (const name of Object.keys(files)) {
      console.log(path.join(blocDir, name));
    }
    return;
  }

  await fs.ensureDir(blocDir);

  for (const [name, content] of Object.entries(files)) {
    const filePath = path.join(blocDir, name);
    if (await fs.pathExists(filePath)) {
      console.error(`Arquivo já existe: ${filePath}`);
      process.exitCode = 1;
      return;
    }
  }

  for (const [name, content] of Object.entries(files)) {
    await fs.outputFile(path.join(blocDir, name), content);
  }

  const pascal = snakeToPascal(slug);
  console.log(
    `Bloc ${pascal}Bloc criado em lib/features/${slug}/presentation/bloc/`
  );
}
