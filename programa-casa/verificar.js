// Confere o .env sem mostrar nenhuma chave: diz só o que está preenchido e se funciona.
// Uso:  node verificar.js

import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const arquivo = join(dirname(fileURLToPath(import.meta.url)), ".env");
if (!existsSync(arquivo)) { console.log("Não existe .env nesta pasta. Copie .env.exemplo para .env."); process.exit(1); }

const env = {};
for (const linha of readFileSync(arquivo, "utf8").split(/\r?\n/)) {
  const m = linha.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
  if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "").trim();
}

const preenchido = (nome) => (env[nome] ? `preenchido (${env[nome].length} caracteres)` : "VAZIO");
const url = (env.SUPABASE_URL || "").replace(/\/+$/, "");
const urlExemplo = url.includes("SEU-PROJETO");

console.log(`SUPABASE_URL          ${urlExemplo ? "ainda é o exemplo (SEU-PROJETO)" : url || "VAZIO"}`);
console.log(`SUPABASE_SERVICE_KEY  ${preenchido("SUPABASE_SERVICE_KEY")}`);
console.log(`OPENROUTER_API_KEY    ${preenchido("OPENROUTER_API_KEY")}`);
console.log(`OPENROUTER_MODEL      ${env.OPENROUTER_MODEL || "(automático)"}`);
console.log("");

// Tipo da chave do Supabase, lido do próprio formato, sem exibir o valor.
const chave = env.SUPABASE_SERVICE_KEY || "";
if (chave) {
  let tipo = "formato desconhecido";
  if (chave.startsWith("sb_secret_")) tipo = "secreta (sb_secret_)";
  else if (chave.startsWith("sb_publishable_")) tipo = "PÚBLICA (sb_publishable_): aqui precisa ser a secreta";
  else if (chave.split(".").length === 3) {
    try {
      const papel = JSON.parse(Buffer.from(chave.split(".")[1], "base64url").toString()).role;
      tipo = papel === "service_role" ? "secreta (service_role)" : `papel "${papel}": aqui precisa ser a service_role`;
    } catch { /* mantém desconhecido */ }
  }
  console.log(`Tipo da chave do Supabase: ${tipo}`);
}

if (url && !urlExemplo && chave) {
  try {
    const r = await fetch(`${url}/rest/v1/pedidos?select=id&limit=1`, {
      headers: { apikey: chave, Authorization: `Bearer ${chave}` }, signal: AbortSignal.timeout(15000)
    });
    const corpo = await r.text();
    if (r.ok) console.log("Supabase: OK, chave aceita e tabela \"pedidos\" encontrada.");
    else if (r.status === 404 || /PGRST205|does not exist|Could not find the table/.test(corpo)) console.log("Supabase: chave aceita, mas a tabela \"pedidos\" ainda não existe (falta rodar supabase/esquema.sql).");
    else if (r.status === 401 || r.status === 403) console.log(`Supabase: chave RECUSADA (HTTP ${r.status}).`);
    else console.log(`Supabase: resposta inesperada, HTTP ${r.status}: ${corpo.slice(0, 160)}`);
  } catch (e) {
    console.log(`Supabase: sem conexão com ${url} (${e.message}).`);
  }
} else {
  console.log("Supabase: não testado (falta endereço ou chave).");
}

if (env.OPENROUTER_API_KEY) {
  try {
    const r = await fetch("https://openrouter.ai/api/v1/key", {
      headers: { Authorization: `Bearer ${env.OPENROUTER_API_KEY}` }, signal: AbortSignal.timeout(15000)
    });
    if (r.ok) {
      const d = (await r.json()).data || {};
      console.log(`OpenRouter: OK, chave aceita${d.is_free_tier !== undefined ? ` (conta gratuita: ${d.is_free_tier ? "sim" : "não"})` : ""}.`);
    } else console.log(`OpenRouter: chave RECUSADA (HTTP ${r.status}).`);
  } catch (e) {
    console.log(`OpenRouter: sem conexão (${e.message}).`);
  }
} else {
  console.log("OpenRouter: não testado (chave vazia).");
}
