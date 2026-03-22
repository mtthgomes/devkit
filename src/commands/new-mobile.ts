import fs from "fs-extra";
import path from "node:path";
import prompts from "prompts";
import { generateFlutterApp } from "../generators/flutter.generator.js";
import { normalizeDartPackageName } from "../utils/feature-name.js";

export async function newMobile(name?: string, stack?: string): Promise<void> {
  const cwd = process.cwd();

  if (path.basename(cwd) !== "mobile") {
    console.log('Execute este comando dentro de uma pasta "mobile".');
    return;
  }

  let mobileName = name;
  let mobileStack = stack;

  if (!mobileName) {
    const response = await prompts({
      type: "text",
      name: "value",
      message: "Nome do app mobile:",
    });

    mobileName = response.value;
  }

  if (!mobileStack) {
    const response = await prompts({
      type: "select",
      name: "value",
      message: "Escolha a stack:",
      choices: [{ title: "Flutter", value: "flutter" }],
    });

    mobileStack = response.value;
  }

  if (!mobileName || !mobileStack) {
    console.log("Nome e stack são obrigatórios.");
    return;
  }

  const rawName = mobileName.trim();
  const packageName = normalizeDartPackageName(rawName);

  if (!packageName) {
    console.error(
      `Nome inválido para pacote Dart/Flutter: "${rawName}".\n` +
        "Use apenas letras minúsculas, números e underscores, começando com letra (ex.: agrotab_mobile, não agrotab-mobile).\n" +
        "Não use palavras reservadas da linguagem Dart como nome do app."
    );
    return;
  }

  if (packageName !== rawName) {
    console.log(
      `Ajustando nome do pacote para o formato exigido pelo Flutter: "${packageName}"`
    );
  }

  const targetPath = path.join(cwd, packageName);
  if (await fs.pathExists(targetPath)) {
    console.log(`A pasta "${packageName}" já existe.`);
    return;
  }

  if (mobileStack === "flutter") {
    await generateFlutterApp(cwd, packageName);
    console.log(`Mobile criado com sucesso em ${targetPath}`);
    return;
  }

  console.log(`Stack não suportada: ${mobileStack}`);
}