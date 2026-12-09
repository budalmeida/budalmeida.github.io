/* Junta a função juiz (supabase/functions/juiz + _shared) num arquivo só, para colar no
   editor de Edge Functions do painel do Supabase (que não lê a pasta _shared).
   Uso: node ferramentas/empacotar-juiz.js  ->  supabase/painel/juiz-index.ts
   A versão em vários arquivos continua sendo a oficial (testada no Node e publicável pela CLI). */
var fs = require("fs"), path = require("path");
var raiz = path.join(__dirname, ".."), comp = path.join(raiz, "supabase", "functions", "_shared");
var ORDEM = ["contexto.js", "verificar.js", "europepmc.js", "prompts.js", "validar.js", "openrouter.js", "banco.js", "juiz.js"];

var corpo = ORDEM.map(function (nome) {
  var t = fs.readFileSync(path.join(comp, nome), "utf8")
    .replace(/^import[^;]+;\s*$/gm, "")           // imports entre módulos: viram o mesmo escopo
    .replace(/^export \{[^}]*\};?\s*$/gm, "")       // reexportações
    .replace(/^export (?=(async function|function|const|let|class))/gm, "");
  return "// ===== " + nome + " =====\n" + t.trim() + "\n";
}).join("\n");

// ponto de entrada em JS puro (mesmo comportamento de supabase/functions/juiz/index.ts)
var entrada = [
  "// ===== entrada (Deno.serve) =====",
  "const CORS = { \"Access-Control-Allow-Origin\": \"*\", \"Access-Control-Allow-Methods\": \"POST, OPTIONS\", \"Access-Control-Allow-Headers\": \"authorization, apikey, content-type, x-client-info\" };",
  "const STATUS = { pedido: 400, chave: 401, limite: 429, pausado: 503, ocupado: 503, modelo: 502 };",
  "const NASCEU = Date.now();",
  "const responder = (status, c) => new Response(JSON.stringify(c), { status, headers: { ...CORS, \"Content-Type\": \"application/json; charset=utf-8\" } });",
  "Deno.serve(async (req) => {",
  "  if (req.method === \"OPTIONS\") return new Response(null, { status: 204, headers: CORS });",
  "  if (req.method !== \"POST\") return responder(405, { erro: \"use POST\" });",
  "  const env = Deno.env.toObject();",
  "  const chave = req.headers.get(\"apikey\") || \"\";",
  "  if (!chave || (env.JUIZ_CHAVE_PUBLICA && chave !== env.JUIZ_CHAVE_PUBLICA)) return responder(401, { erro: \"chave ausente ou inválida\", codigo: \"chave\" });",
  "  const bruto = await req.text();",
  "  if (bruto.length > 20000) return responder(413, { erro: \"pedido grande demais\", codigo: \"pedido\" });",
  "  let pedido;",
  "  try { pedido = JSON.parse(bruto); } catch { return responder(400, { erro: \"JSON inválido\", codigo: \"pedido\" }); }",
  "  const deps = { fetch: fetch, banco: criarBanco(fetch, env.SUPABASE_URL, chaveDeServico(env)), env, agora: () => Date.now(), fimDoWorker: NASCEU + (Number(env.JUIZ_VIDA_WORKER_S) || 150) * 1000 };",
  "  const ip = (req.headers.get(\"x-forwarded-for\") || \"\").split(\",\")[0].trim();",
  "  try {",
  "    if (pedido.modo === \"consultar\") return responder(200, await consultar(deps, pedido));",
  "    if (pedido.modo === \"julgar\") return responder(200, await julgar(deps, pedido, ip));",
  "    if (pedido.modo === \"situacao\") return responder(200, await situacao(deps, pedido));",
  "    return responder(400, { erro: \"modo deve ser consultar, julgar ou situacao\", codigo: \"pedido\" });",
  "  } catch (e) {",
  "    if (e instanceof ErroJuiz) return responder(STATUS[e.codigo] || 500, { erro: e.message, codigo: e.codigo, ...(e.tenteEmMs ? { tenteEmMs: e.tenteEmMs } : {}) });",
  "    console.error(e);",
  "    return responder(500, { erro: \"falha interna do juiz\", codigo: \"interno\" });",
  "  }",
  "});"
].join("\n");

var saidaDir = path.join(raiz, "supabase", "painel");
if (!fs.existsSync(saidaDir)) fs.mkdirSync(saidaDir, { recursive: true });
var arquivo = path.join(saidaDir, "juiz-index.ts");
fs.writeFileSync(arquivo, "// @ts-nocheck\n// BioInsight — função juiz em arquivo único (gerado por ferramentas/empacotar-juiz.js em " +
  new Date().toISOString() + ").\n// Para colar no editor de Edge Functions do painel do Supabase. Não editar à mão: edite supabase/functions/ e gere de novo.\n\n" +
  corpo + "\n" + entrada + "\n", "utf8");
console.log("gerado:", path.relative(raiz, arquivo), "(" + fs.statSync(arquivo).size + " bytes)");
