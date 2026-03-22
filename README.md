# Devkit

CLI para monorepos: criar projeto em `~/workspace`, apps Nest/Angular/Flutter, infra compartilhada (Docker Compose) e geradores de feature (Flutter + Nest).

## Requisitos

- **Node.js** 18+ e npm
- **Opcional por fluxo:**
  - **API:** `npx` (Nest via `@nestjs/cli`)
  - **Web:** Angular CLI (via gerador do devkit)
  - **Mobile:** [Flutter](https://flutter.dev/) no `PATH`
  - **Infra:** [Docker](https://docs.docker.com/get-docker/) e Docker Compose (`docker compose`)

## Instalação e uso local

No diretório do repositório:

```bash
npm install
npm run build
```

### Rodar sem instalar globalmente

```bash
npm start -- --help
# ou
node dist/index.js --help
```

### Desenvolvimento (TypeScript direto)

```bash
npm run dev -- --help
```

### Link global (`devkit` no PATH)

Ainda no clone do devkit, após o build:

```bash
npm link
```

Verifique:

```bash
which devkit
devkit --help
```

Para **remover** o link:

```bash
npm unlink -g devkit
```

(Se o nome do pacote mudar, use o mesmo nome do `package.json`.)

### Atualizar depois de mudanças no código

```bash
npm run build
```

Se usou `npm link`, o global aponta para esta pasta; basta rebuildar.

---

## Atalhos úteis

| Comando | O que faz |
|---------|-----------|
| `devkit wizard` | Menu interativo: monorepo, infra ou texto com comandos api/web/mobile |
| `devkit doctor` | Verifica Node, npm, Docker, Compose, Nest/Angular via `npx` e Flutter |

---

## Ajuda integrada

```bash
devkit --help
devkit doctor
devkit wizard
devkit new --help
devkit new project --help
devkit infra --help
devkit infra generate --help
devkit flutter --help
devkit flutter make --help
devkit nest --help
```

---

## Fluxos possíveis

### 1. Criar monorepo (`new project`)

Cria `~/workspace/<nome>/` e pergunta se você quer as pastas **api**, **web**, **mobile**, **docs** e **infra**.

```bash
devkit new project
devkit new project meu-saas
```

- Sem nome: pergunta o nome no terminal.
- Com nome: ainda pergunta **mobile / web / api / docs / infra** (uma a uma).

### 2. Infra compartilhada (`infra generate`)

Gera ou **mescla** `infra/docker-compose.yml` e `infra/.env.example` (MySQL, Postgres, MongoDB, Redis, RabbitMQ — você escolhe por prompts).

**Requisito:** existir a pasta `infra/` (ex.: marque “Possui infra?” no passo 1).

- **Sem `--force`:** se `docker-compose.yml` já existir, **novos serviços** são adicionados; serviços/volumes com o **mesmo nome** já existente são **ignorados** (mensagem no terminal). O `.env.example` ganha só **variáveis novas**, sem apagar as suas.
- **Com `--force`:** substitui `docker-compose.yml` e `.env.example` inteiros pelo que você escolher nesta execução.

```bash
cd ~/workspace/meu-saas
devkit infra generate
```

Também funciona de dentro de `infra/` ou com:

```bash
devkit infra generate --cwd ~/workspace/meu-saas
devkit infra generate --force
```

**Depreciado (ainda funciona, mostra aviso):** `devkit new infra` — use `devkit infra generate`.

Depois (exemplo):

```bash
cd infra
cp .env.example .env
docker compose up -d
```

### 3. Nova API Nest (`new api`)

**Obrigatório:** terminal com `cwd` em uma pasta chamada **`api`** (filha da raiz do monorepo).

```bash
cd ~/workspace/meu-saas/api
devkit new api core-api --stack nest
```

### 4. Novo front Angular (`new web`)

**Obrigatório:** `cwd` em pasta **`web`**.

```bash
cd ~/workspace/meu-saas/web
devkit new web admin --stack angular
```

### 5. Novo app Flutter (`new mobile`)

**Obrigatório:** `cwd` em pasta **`mobile`**.

```bash
cd ~/workspace/meu-saas/mobile
devkit new mobile meu_app --stack flutter
```

**Nome do app:** use formato de pacote Dart (`snake_case`, ex.: `meu_app`). Hífens são convertidos para underscore automaticamente (`meu-app` → `meu_app`).

### 6. Flutter — feature Clean Architecture (`flutter make feature`)

Na raiz do projeto Flutter (onde está `pubspec.yaml`) ou com `--cwd`:

```bash
devkit flutter make feature auth
devkit flutter make feature pagamentos --cwd ./meu_app_flutter
devkit flutter make feature auth --dry-run
```

Cria `lib/features/<nome>/{data,domain,presentation/...}`.

### 7. Flutter — bloc (`flutter make bloc`)

Exige a feature já existente. Gera arquivos `flutter_bloc` em `presentation/bloc/`.

```bash
devkit flutter make bloc auth
devkit flutter make bloc auth --add-dependency
```

`--add-dependency` roda `flutter pub add flutter_bloc` se o pacote não estiver no `pubspec`.

### 8. Nest — fatia vertical (`nest make feature`)

Na raiz do app Nest (`nest-cli.json` ou `@nestjs/core` no `package.json`), ou `--cwd`:

```bash
cd ~/workspace/meu-saas/api/minha-api
devkit nest make feature orders
devkit nest make feature orders --dry-run
```

Gera entity, repository, use case, controller, DTO e entidade TypeORM (nomes em kebab-case nos arquivos). Não sobrescreve arquivos existentes.

---

## Fluxo típico completo (exemplo)

```text
devkit new project meu-saas          # inclua api, web, mobile, infra se quiser
cd ~/workspace/meu-saas
devkit infra generate                # escolhe DB, Redis, RabbitMQ (pode rodar de novo para mesclar)

cd api && devkit new api backend --stack nest && cd ..
cd web && devkit new web portal --stack angular && cd ..
cd mobile && devkit new mobile loja_app --stack flutter && cd ..

cd mobile/loja_app
devkit flutter make feature checkout
devkit flutter make bloc checkout --add-dependency

cd ../../api/backend
devkit nest make feature pedidos
```

Ajuste os nomes das pastas dos apps conforme os que você criou.

---

## Estrutura do repositório (devkit)

| Caminho | Função |
|--------|--------|
| `src/index.ts` | Registro dos comandos CLI |
| `src/commands/` | `new-project`, `new-api`, `new-web`, `new-mobile`, `infra-generate`, `new-infra` (alias), `doctor`, `wizard`, `flutter-make`, … |
| `src/infra/` | `compose-merge.ts` — mescla YAML do Docker Compose |
| `src/generators/` | Chamadas a `nest new`, `flutter create`, etc. |
| `src/presets/` | Pastas/arquivos padrão pós-scaffold |
| `src/templates/` | Textos gerados (bloc, Nest feature, Docker) |
| `src/utils/` | `workspace`, `project-root`, `monorepo-infra-root`, `feature-name`, … |

---

## Licença

ISC (veja `package.json`).
