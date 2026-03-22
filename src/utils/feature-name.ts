/** Palavras-chave Dart: o `name` do pubspec não pode ser um identificador reservado. */
const DART_RESERVED_WORDS = new Set([
  "abstract",
  "as",
  "assert",
  "async",
  "await",
  "break",
  "case",
  "catch",
  "class",
  "const",
  "continue",
  "covariant",
  "default",
  "deferred",
  "do",
  "dynamic",
  "else",
  "enum",
  "export",
  "extends",
  "extension",
  "external",
  "factory",
  "false",
  "final",
  "finally",
  "for",
  "function",
  "get",
  "hide",
  "if",
  "implements",
  "import",
  "in",
  "interface",
  "is",
  "late",
  "library",
  "mixin",
  "new",
  "null",
  "on",
  "operator",
  "part",
  "required",
  "rethrow",
  "return",
  "sealed",
  "set",
  "show",
  "static",
  "super",
  "switch",
  "sync",
  "this",
  "throw",
  "true",
  "try",
  "typedef",
  "var",
  "void",
  "when",
  "while",
  "with",
  "yield",
]);

export function normalizeFeatureSlug(raw: string): string | null {
  const s = raw
    .trim()
    .toLowerCase()
    .replace(/-/g, "_")
    .replace(/\s+/g, "_");

  if (!s || !/^[a-z][a-z0-9_]*$/.test(s)) {
    return null;
  }
  return s;
}

/**
 * Nome válido para `pubspec.yaml` / `flutter create` (snake_case, [a-z][a-z0-9_]*).
 * Normaliza hífens e espaços para `_` e rejeita palavras reservadas Dart.
 */
export function normalizeDartPackageName(raw: string): string | null {
  const s = raw
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");

  if (!s || !/^[a-z][a-z0-9_]*$/.test(s)) {
    return null;
  }
  if (DART_RESERVED_WORDS.has(s)) {
    return null;
  }
  return s;
}

export function snakeToPascal(snake: string): string {
  return snake
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

export function snakeToKebab(snake: string): string {
  return snake.replace(/_/g, "-");
}
