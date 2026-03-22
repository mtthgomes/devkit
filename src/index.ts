#!/usr/bin/env node

import { Command, Help } from "commander";
import { flutterMakeBloc, flutterMakeFeature } from "./commands/flutter-make.js";
import { nestMakeFeature } from "./commands/nest-make.js";
import { newProject } from "./commands/new-project.js";
import { newApi } from "./commands/new-api.js";
import { newWeb } from "./commands/new-web.js";
import { newMobile } from "./commands/new-mobile.js";
import { newInfra } from "./commands/new-infra.js";
import { infraGenerate } from "./commands/infra-generate.js";
import { doctor } from "./commands/doctor.js";
import { wizard } from "./commands/wizard.js";

/** Texto extra no --help (linha em branco antes do bloco). */
function helpExtra(body: string): string {
  return `\n${body.trim()}`;
}

const program = new Command();

program
  .name("devkit")
  .description(
    "CLI para monorepos em ~/workspace: criar projeto, apps Nest/Angular/Flutter e gerar features"
  )
  .addHelpText(
    "after",
    helpExtra(`
Fluxo típico
  1) devkit new project [nome]
     Cria o monorepo em ~/workspace/<nome> e pergunta quais pastas incluir (api, web, mobile, docs, infra).

  2) Se marcou pasta infra: devkit infra generate (mescla serviços no docker-compose.yml se já existir; --force substitui tudo).

  3) Entre na pasta certa e gere o app (o nome da pasta atual precisa ser exatamente api, web ou mobile):
     cd ~/workspace/<nome>/api   && devkit new api [nome-app] [--stack nest]
     cd ~/workspace/<nome>/web   && devkit new web [nome-app] [--stack angular]
     cd ~/workspace/<nome>/mobile && devkit new mobile [nome-app] [--stack flutter]

  4) Dentro de um projeto já criado:
     devkit flutter make feature <feature>   devkit flutter make bloc <feature>
     devkit nest make feature <feature>      (na raiz do projeto Nest, onde está nest-cli.json)

Atalhos: devkit wizard (menu) | devkit doctor (ferramentas no PATH)

Mais detalhes: devkit new --help | devkit infra --help | devkit flutter --help | devkit nest --help
`)
  )
  .configureHelp({
    helpWidth: 100,
    formatHelp(cmd, helper) {
      const text = Help.prototype.formatHelp.call(helper, cmd, helper);
      return text
        .replace(/^Usage:/gm, "Uso:")
        .replace(/^Arguments:/gm, "Argumentos:")
        .replace(/^Options:/gm, "Opções:")
        .replace(/^Commands:/gm, "Comandos:")
        .replace(/^Global Options:/gm, "Opções globais:")
        .replace(/\(default: false\)/g, "(padrão: false)")
        .replace(/\(default: true\)/g, "(padrão: true)");
    },
  })
  .version("1.0.0", "-V, --version", "exibe a versão")
  .helpOption("-h, --help", "exibe ajuda do comando")
  .helpCommand("help [command]", "exibe ajuda do comando");

program
  .command("doctor")
  .description("Verifica Node, npm, Docker, Compose, Nest/Angular (npx) e Flutter")
  .action(async () => {
    await doctor();
  });

program
  .command("wizard")
  .description("Menu interativo: monorepo, infra ou dicas api/web/mobile")
  .action(async () => {
    await wizard();
  });

const newCommand = program
  .command("new")
  .description(
    "Monorepo (project) ou um app Nest/Angular/Flutter dentro de api/, web/ ou mobile/"
  )
  .addHelpText(
    "after",
    helpExtra(`
Subcomandos
  project   Monorepo em ~/workspace: pergunta o nome (se omitir) e quais pastas criar.
  infra     [depreciado] use devkit infra generate (mostra aviso e redireciona).
  api       Gera API (Nest). Só funciona se o diretório atual se chamar "api".
  web       Gera front (Angular). Só funciona se o diretório atual se chamar "web".
  mobile    Gera app Flutter. Só funciona se o diretório atual se chamar "mobile".

Exemplos
  devkit new project
  devkit new project meu-saas
  devkit infra generate
  devkit new api core-api --stack nest
  devkit new web admin --stack angular
  devkit new mobile shopper --stack flutter
`)
  );

newCommand
  .command("project")
  .description(
    "Monorepo em ~/workspace: nome opcional + confirma pastas api, web, mobile, docs, infra"
  )
  .argument("[name]", "nome da pasta do projeto (se omitir, pergunta no terminal)")
  .addHelpText(
    "after",
    helpExtra(`
Sem argumentos, o Devkit pergunta o nome do projeto e, em seguida, se você quer cada pasta
(api, web, mobile, docs, infra). Com nome na linha de comando, o fluxo de confirmação é o mesmo.

O projeto é criado em: ~/workspace/<nome>/
`)
  )
  .action(async (name: string | undefined) => {
    await newProject(name);
  });

newCommand
  .command("infra")
  .description("[depreciado] use: devkit infra generate")
  .option("--cwd <dir>", "diretório para localizar monorepo com pasta infra/")
  .option("--force", "substitui docker-compose.yml e .env.example por completo", false)
  .addHelpText(
    "after",
    helpExtra(`
Este comando permanece por compatibilidade. Preferir:

  devkit infra generate [--cwd <dir>] [--force]
`)
  )
  .action(async (opts: { cwd?: string; force?: boolean }) => {
    await newInfra({ cwd: opts.cwd, force: opts.force });
  });

const infraCmd = program
  .command("infra")
  .description("Infraestrutura Docker do monorepo (pasta infra/)");

infraCmd
  .command("generate")
  .description(
    "Gera ou mescla docker-compose.yml e .env.example (MySQL, Postgres, Mongo, Redis, RabbitMQ)"
  )
  .option("--cwd <dir>", "diretório para localizar monorepo com pasta infra/")
  .option(
    "--force",
    "substitui compose e .env.example inteiros (sem mesclar)",
    false
  )
  .addHelpText(
    "after",
    helpExtra(`
Sem --force, se docker-compose.yml já existir, novos serviços são mesclados; nomes de serviço
ou volume já existentes são ignorados (aviso no terminal). .env.example recebe só variáveis novas.

Requisito: pasta infra/ na raiz do monorepo.

Exemplos
  cd ~/workspace/meu-projeto && devkit infra generate
  devkit infra generate --cwd ~/workspace/meu-projeto
  devkit infra generate --force
`)
  )
  .action(async (opts: { cwd?: string; force?: boolean }) => {
    await infraGenerate({ cwd: opts.cwd, force: opts.force });
  });

const flutterCmd = program
  .command("flutter")
  .description("Geradores para app Flutter (a partir da raiz do projeto ou com --cwd)")
  .addHelpText(
    "after",
    helpExtra(`
Procura pubspec.yaml subindo pelas pastas (ou use --cwd <dir>).

Subcomando make:
  feature <nome>   lib/features/<nome>/{data,domain,presentation/...}
  bloc <feature>   arquivos flutter_bloc na feature (exige pacote flutter_bloc ou --add-dependency)
`)
  );

const flutterMake = flutterCmd
  .command("make")
  .description("feature (pastas Clean) ou bloc (arquivos flutter_bloc)")
  .addHelpText(
    "after",
    helpExtra(`
Exemplos
  devkit flutter make feature auth
  devkit flutter make bloc auth --add-dependency
  devkit flutter make feature pagamentos --cwd ./meu_app
`)
  );

flutterMake
  .command("feature")
  .description("Pastas data, domain e presentation em lib/features/<nome>")
  .argument("<name>", "nome da feature (snake_case)")
  .option("--cwd <dir>", "diretório para localizar pubspec.yaml")
  .option("--dry-run", "lista caminhos sem criar", false)
  .addHelpText(
    "after",
    helpExtra(`
Cria: lib/features/<nome>/data, domain, presentation/{pages,widgets,bloc}.
Rode a partir da raiz do app Flutter ou use --cwd.
`)
  )
  .action(async (name: string, opts: { cwd?: string; dryRun?: boolean }) => {
    await flutterMakeFeature(name, { cwd: opts.cwd, dryRun: opts.dryRun });
  });

flutterMake
  .command("bloc")
  .description("Gera trio flutter_bloc em presentation/bloc da feature")
  .argument("<feature>", "nome da feature (pasta existente)")
  .option("--cwd <dir>", "diretório para localizar pubspec.yaml")
  .option("--dry-run", "lista arquivos sem criar", false)
  .option("--add-dependency", "roda flutter pub add flutter_bloc se faltar", false)
  .addHelpText(
    "after",
    helpExtra(`
Exige que lib/features/<feature>/ já exista (use "flutter make feature" antes).
Se o pubspec não tiver flutter_bloc, use --add-dependency.
`)
  )
  .action(
    async (
      feature: string,
      opts: { cwd?: string; dryRun?: boolean; addDependency?: boolean }
    ) => {
      await flutterMakeBloc(feature, {
        cwd: opts.cwd,
        dryRun: opts.dryRun,
        addDependency: opts.addDependency,
      });
    }
  );

const nestCmd = program
  .command("nest")
  .description("Geradores para API Nest (preset domain/application/infra)")
  .addHelpText(
    "after",
    helpExtra(`
Procura nest-cli.json ou package.json com @nestjs/core (use --cwd no subcomando make se precisar).

make feature <nome> gera entity, repository, use case, controller, dto e entidade TypeORM
alinhados às pastas criadas pelo preset ao rodar devkit new api.
`)
  );

const nestMake = nestCmd
  .command("make")
  .description("feature = fatia vertical no src/ do preset Nest")
  .addHelpText(
    "after",
    helpExtra(`
Exemplo
  devkit nest make feature orders --cwd ./minha-api
`)
  );

nestMake
  .command("feature")
  .description("Fatia vertical: domain, application, infra (HTTP + TypeORM)")
  .argument("<name>", "nome da feature (snake_case)")
  .option("--cwd <dir>", "diretório para localizar nest-cli.json")
  .option("--dry-run", "lista arquivos sem criar", false)
  .addHelpText(
    "after",
    helpExtra(`
Gera arquivos em src/ (kebab-case nos nomes de arquivo). Não sobrescreve se algum arquivo já existir.
`)
  )
  .action(async (name: string, opts: { cwd?: string; dryRun?: boolean }) => {
    await nestMakeFeature(name, { cwd: opts.cwd, dryRun: opts.dryRun });
  });

newCommand
  .command("api")
  .description("Scaffold NestJS: execute dentro da pasta api/ do monorepo")
  .argument("[name]", "nome da API (pasta criada em ./<name>)")
  .option("--stack <stack>", "nest (padrão se usar prompt)")
  .addHelpText(
    "after",
    helpExtra(`
Requisito: o diretório de trabalho atual deve ser uma pasta chamada "api"
(ex.: ~/workspace/meu-projeto/api). Cria ./<nome>/ com nest new + preset Devkit.
`)
  )
  .action(async (name: string | undefined, options: { stack?: string }) => {
    await newApi(name, options.stack);
  });

newCommand
  .command("web")
  .description("Scaffold Angular: execute dentro da pasta web/ do monorepo")
  .argument("[name]", "nome do app web (pasta criada em ./<name>)")
  .option("--stack <stack>", "angular (padrão se usar prompt)")
  .addHelpText(
    "after",
    helpExtra(`
Requisito: cwd deve ser uma pasta "web" (ex.: ~/workspace/meu-projeto/web).
`)
  )
  .action(async (name: string | undefined, options: { stack?: string }) => {
    await newWeb(name, options.stack);
  });

newCommand
  .command("mobile")
  .description("Scaffold Flutter: execute dentro da pasta mobile/ do monorepo")
  .argument("[name]", "nome do app (pasta criada em ./<name>)")
  .option("--stack <stack>", "flutter (padrão se usar prompt)")
  .addHelpText(
    "after",
    helpExtra(`
Requisito: cwd deve ser uma pasta "mobile" (ex.: ~/workspace/meu-projeto/mobile).
Precisa do Flutter instalado (comando flutter no PATH).
`)
  )
  .action(async (name: string | undefined, options: { stack?: string }) => {
    await newMobile(name, options.stack);
  });

program.parse();