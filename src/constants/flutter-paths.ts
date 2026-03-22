import path from "node:path";

export function flutterFeaturesDir(projectPath: string): string {
  return path.join(projectPath, "lib", "features");
}

export function flutterFeatureDir(projectPath: string, featureName: string): string {
  return path.join(projectPath, "lib", "features", featureName);
}
