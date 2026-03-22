import { infraGenerate, type InfraGenerateOptions } from "./infra-generate.js";

/** @deprecated Use `devkit infra generate` */
export type NewInfraOptions = InfraGenerateOptions;

/** @deprecated Use `devkit infra generate` */
export async function newInfra(options: NewInfraOptions): Promise<void> {
  console.warn(
    "[devkit] `devkit new infra` está depreciado. Use: devkit infra generate"
  );
  await infraGenerate(options);
}
