import path from "node:path";
import { runCommand } from "../utils/exec.js";
import { applyAngularPreset } from "../presets/angular.preset.js";

export async function generateAngularApp(
  baseDir: string,
  name: string
): Promise<void> {
  await runCommand(
    "npx",
    ["@angular/cli", "new", name, "--defaults", "--skip-git"],
    baseDir
  );

  const projectPath = path.join(baseDir, name);
  await applyAngularPreset(projectPath);
}