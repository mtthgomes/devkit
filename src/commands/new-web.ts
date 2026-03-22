import fs from "fs-extra";
import path from "node:path";
import prompts from "prompts";
import { generateAngularApp } from "../generators/angular.generator.js";

export async function newWeb(name?: string, stack?: string): Promise<void> {
  const cwd = process.cwd();

  if (path.basename(cwd) !== "web") {
    console.log('Execute este comando dentro de uma pasta "web".');
    return;
  }

  let webName = name;
  let webStack = stack;

  if (!webName) {
    const response = await prompts({
      type: "text",
      name: "value",
      message: "Nome do web:",
    });

    webName = response.value;
  }

  if (!webStack) {
    const response = await prompts({
      type: "select",
      name: "value",
      message: "Escolha a stack:",
      choices: [{ title: "Angular", value: "angular" }],
    });

    webStack = response.value;
  }

  if (!webName || !webStack) {
    console.log("Nome e stack são obrigatórios.");
    return;
  }

  const targetPath = path.join(cwd, webName);
  if (await fs.pathExists(targetPath)) {
    console.log(`A pasta "${webName}" já existe.`);
    return;
  }

  if (webStack === "angular") {
    await generateAngularApp(cwd, webName);
    console.log(`Web criado com sucesso em ${targetPath}`);
    return;
  }

  console.log(`Stack não suportada: ${webStack}`);
}