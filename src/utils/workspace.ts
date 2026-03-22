import path from "node:path";
import os from "node:os";
import fs from "fs-extra";

export function getWorkspacePath(): string {
  return path.join(os.homedir(), "workspace");
}

export async function ensureWorkspace(): Promise<string> {
  const workspace = getWorkspacePath();
  await fs.ensureDir(workspace);
  return workspace;
}

export function getCurrentDirName(): string {
  return path.basename(process.cwd());
}

export function getCurrentDir(): string {
  return process.cwd();
}