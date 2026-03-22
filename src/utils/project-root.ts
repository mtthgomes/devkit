import fs from "fs-extra";
import path from "node:path";

export type ProjectKind = "flutter" | "nest";

export function resolveStartDir(cwd?: string): string {
  return cwd ? path.resolve(cwd) : process.cwd();
}

export async function findProjectRoot(
  startDir: string,
  kind: ProjectKind
): Promise<string | null> {
  let dir = path.resolve(startDir);
  const root = path.parse(dir).root;

  while (true) {
    if (kind === "flutter") {
      const pubspec = path.join(dir, "pubspec.yaml");
      if (await fs.pathExists(pubspec)) {
        return dir;
      }
    } else {
      const nestCli = path.join(dir, "nest-cli.json");
      if (await fs.pathExists(nestCli)) {
        return dir;
      }
      const pkgPath = path.join(dir, "package.json");
      if (await fs.pathExists(pkgPath)) {
        const pkg: {
          dependencies?: Record<string, string>;
          devDependencies?: Record<string, string>;
        } = await fs.readJson(pkgPath);
        const deps = {
          ...pkg.dependencies,
          ...pkg.devDependencies,
        };
        if (deps["@nestjs/core"]) {
          return dir;
        }
      }
    }

    if (dir === root) {
      return null;
    }
    dir = path.dirname(dir);
  }
}
