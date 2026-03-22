import YAML from "yaml";

export type MergeComposeResult = {
  yaml: string;
  skippedServices: string[];
  skippedVolumes: string[];
};

function asRecord(v: unknown): Record<string, unknown> {
  return v && typeof v === "object" && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : {};
}

/**
 * Mescla `incoming` em `existingRoot` (só `services` e `volumes`).
 * Serviços/volumes com mesmo nome são ignorados (listados em skipped*).
 */
export function mergeComposeDocuments(
  existingRoot: Record<string, unknown>,
  incomingRoot: Record<string, unknown>
): MergeComposeResult {
  const skippedServices: string[] = [];
  const skippedVolumes: string[] = [];

  const merged: Record<string, unknown> = { ...existingRoot };

  const existingServices = asRecord(merged.services);
  const incomingServices = asRecord(incomingRoot.services);
  merged.services = { ...existingServices };

  for (const [name, def] of Object.entries(incomingServices)) {
    if (name in existingServices) {
      skippedServices.push(name);
    } else {
      (merged.services as Record<string, unknown>)[name] = def;
    }
  }

  const existingVolumes = asRecord(merged.volumes);
  const incomingVolumes = asRecord(incomingRoot.volumes);
  merged.volumes = { ...existingVolumes };

  for (const [name, def] of Object.entries(incomingVolumes)) {
    if (name in existingVolumes) {
      skippedVolumes.push(name);
    } else {
      (merged.volumes as Record<string, unknown>)[name] = def;
    }
  }

  if (!merged.name && incomingRoot.name) {
    merged.name = incomingRoot.name;
  }

  const yaml = YAML.stringify(merged, {
    lineWidth: 120,
    defaultStringType: "QUOTE_DOUBLE",
    defaultKeyType: "PLAIN",
  });

  return { yaml, skippedServices, skippedVolumes };
}

export function mergeEnvExampleFiles(
  existing: string,
  incoming: string
): string {
  const keys = new Set<string>();
  for (const line of existing.split("\n")) {
    const m = /^([A-Za-z_][A-Za-z0-9_]*)=/.exec(line.trim());
    if (m) keys.add(m[1]);
  }

  const out = existing.replace(/\s+$/, "");
  const toAdd: string[] = [];

  for (const line of incoming.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) {
      continue;
    }
    const m = /^([A-Za-z_][A-Za-z0-9_]*)=/.exec(t);
    if (m && !keys.has(m[1])) {
      keys.add(m[1]);
      toAdd.push(line);
    }
  }

  if (toAdd.length === 0) {
    return out + (out.endsWith("\n") ? "" : "\n");
  }

  const sep = out.length > 0 ? "\n\n# Adicionado por devkit infra generate\n" : "";
  return `${out}${sep}${toAdd.join("\n")}\n`;
}
