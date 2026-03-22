import path from "node:path";
import { runCommand } from "../utils/exec.js";
import { applyFlutterPreset } from "../presets/flutter.preset.js";

export async function generateFlutterApp(
  baseDir: string,
  name: string
): Promise<void> {
  await runCommand("flutter", ["create", name], baseDir);

  const projectPath = path.join(baseDir, name);
  await applyFlutterPreset(projectPath);
}