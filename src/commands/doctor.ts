import { execFileSync } from "node:child_process";

type CheckRow = { label: string; ok: boolean; detail: string };

function run(
  file: string,
  args: string[],
  timeoutMs = 25_000
): { ok: boolean; line: string } {
  try {
    const out = execFileSync(file, args, {
      encoding: "utf8",
      timeout: timeoutMs,
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
    const line = out.split("\n").find((l) => l.trim().length > 0) ?? out;
    return { ok: true, line: line.slice(0, 120) };
  } catch {
    return { ok: false, line: "" };
  }
}

export async function doctor(): Promise<void> {
  const rows: CheckRow[] = [];

  const node = run(process.execPath, ["--version"]);
  rows.push({
    label: "Node.js",
    ok: node.ok,
    detail: node.ok ? node.line : "não encontrado",
  });

  const npm = run("npm", ["--version"]);
  rows.push({
    label: "npm",
    ok: npm.ok,
    detail: npm.ok ? `v${npm.line}` : "não encontrado",
  });

  const docker = run("docker", ["--version"]);
  rows.push({
    label: "Docker",
    ok: docker.ok,
    detail: docker.ok ? docker.line : "não encontrado",
  });

  const compose = run("docker", ["compose", "version"]);
  rows.push({
    label: "Docker Compose",
    ok: compose.ok,
    detail: compose.ok ? compose.line : "plugin compose ausente ou docker indisponível",
  });

  const nest = run("npx", ["-y", "@nestjs/cli", "--version"]);
  rows.push({
    label: "Nest CLI (npx @nestjs/cli)",
    ok: nest.ok,
    detail: nest.ok ? nest.line : "não disponível via npx (rede ou npm)",
  });

  const angular = run("npx", ["-y", "@angular/cli", "--version"]);
  rows.push({
    label: "Angular CLI (npx @angular/cli)",
    ok: angular.ok,
    detail: angular.ok ? angular.line : "não disponível via npx (rede ou npm)",
  });

  const flutter = run("flutter", ["--version"]);
  rows.push({
    label: "Flutter",
    ok: flutter.ok,
    detail: flutter.ok ? flutter.line : "não encontrado no PATH",
  });

  const w = Math.max(...rows.map((r) => r.label.length), 10);
  console.log("devkit doctor — ambiente de desenvolvimento\n");
  for (const r of rows) {
    const status = r.ok ? "OK  " : "FALTA";
    console.log(`${status}  ${r.label.padEnd(w)}  ${r.detail}`);
  }
  console.log(
    "\nNest/Angular via npx podem demorar na primeira execução (download). FALTA = não encontrado no PATH ou falha ao rodar."
  );
}
