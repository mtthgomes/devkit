import path from "node:path";
import { runCommand } from "../utils/exec.js";
import { applyNestPreset } from "../presets/nest.preset.js";

export async function generateNestApp(
  baseDir: string,
  name: string
): Promise<void> {
  await runCommand("npx", ["@nestjs/cli", "new", name, "--package-manager", "npm"], baseDir);

  const projectPath = path.join(baseDir, name);
  await applyNestPreset(projectPath);
}