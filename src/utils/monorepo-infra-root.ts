import fs from "fs-extra";
import path from "node:path";

/**
 * Encontra a raiz do monorepo: diretório que contém a pasta `infra/`.
 * Aceita cwd na raiz, em qualquer ancestral, ou dentro de `infra/`.
 */
export async function findMonorepoRootWithInfra(
  startDir: string
): Promise<string | null> {
  let dir = path.resolve(startDir);
  const fsRoot = path.parse(dir).root;

  if (path.basename(dir) === "infra") {
    const parent = path.dirname(dir);
    const infraInParent = path.join(parent, "infra");
    if (
      (await fs.pathExists(infraInParent)) &&
      (await fs.stat(infraInParent)).isDirectory()
    ) {
      return parent;
    }
  }

  while (true) {
    const infraPath = path.join(dir, "infra");
    if (
      (await fs.pathExists(infraPath)) &&
      (await fs.stat(infraPath)).isDirectory()
    ) {
      return dir;
    }
    if (dir === fsRoot) {
      return null;
    }
    dir = path.dirname(dir);
  }
}
