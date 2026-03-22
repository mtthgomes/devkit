import prompts from "prompts";
import { infraGenerate } from "./infra-generate.js";
import { newProject } from "./new-project.js";

export async function wizard(): Promise<void> {
  const ans = await prompts({
    type: "select",
    name: "action",
    message: "O que você quer fazer?",
    choices: [
      { title: "Criar monorepo (projeto em ~/workspace)", value: "project" },
      { title: "Gerar ou mesclar Docker Compose (infra/)", value: "infra" },
      { title: "Só mostrar comandos para API, web e mobile", value: "hints" },
    ],
  });

  if (ans.action === undefined) {
    console.log("Cancelado.");
    return;
  }

  if (ans.action === "project") {
    await newProject();
    return;
  }

  if (ans.action === "infra") {
    await infraGenerate({});
    return;
  }

  console.log(`
Apps dentro do monorepo (o diretório atual precisa ser a pasta api, web ou mobile):

  cd ~/workspace/<projeto>/api
  devkit new api minha-api --stack nest

  cd ~/workspace/<projeto>/web
  devkit new web admin --stack angular

  cd ~/workspace/<projeto>/mobile
  devkit new mobile meu_app --stack flutter

Geradores depois de criados:

  devkit flutter make feature <nome>
  devkit flutter make bloc <nome> [--add-dependency]
  devkit nest make feature <nome>

Checar ferramentas: devkit doctor
`);
}
