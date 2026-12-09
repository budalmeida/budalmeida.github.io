// Lê o .env da pasta programa-casa (linhas CHAVE=valor). Variáveis já definidas no ambiente têm prioridade.
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

export const pasta = dirname(fileURLToPath(import.meta.url));

export function carregarEnv() {
  const arquivo = join(pasta, ".env");
  if (!existsSync(arquivo)) return;
  for (const linha of readFileSync(arquivo, "utf8").split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
