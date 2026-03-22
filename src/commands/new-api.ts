import fs from "fs-extra";
import path from "node:path";
import prompts from "prompts";
import { generateNestApp } from "../generators/nest.generator.js";

export async function newApi(name?: string, stack?: string): Promise<void> {
  const cwd = process.cwd();

  if (path.basename(cwd) !== "api") {
    console.log('Execute este comando dentro de uma pasta "api".');
    return;
  }

  let apiName = name;
  let apiStack = stack;

  if (!apiName) {
    const response = await prompts({
      type: "text",
      name: "value",
      message: "Nome da API:",
    });

    apiName = response.value;
  }

  if (!apiStack) {
    const response = await prompts({
      type: "select",
      name: "value",
      message: "Escolha a stack:",
      choices: [{ title: "NestJS", value: "nest" }],
    });

    apiStack = response.value;
  }

  if (!apiName || !apiStack) {
    console.log("Nome e stack são obrigatórios.");
    return;
  }

  const targetPath = path.join(cwd, apiName);
  if (await fs.pathExists(targetPath)) {
    console.log(`A pasta "${apiName}" já existe.`);
    return;
  }

  if (apiStack === "nest") {
    await generateNestApp(cwd, apiName);
    console.log(`API criada com sucesso em ${targetPath}`);
    return;
  }

  console.log(`Stack não suportada: ${apiStack}`);
}