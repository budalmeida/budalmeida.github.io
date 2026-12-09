// BioInsight — Edge Function "juiz" (Supabase, Deno).
// Publicar:  supabase functions deploy juiz --no-verify-jwt
//   (--no-verify-jwt porque a chave pública do app, sb_publishable_..., não é um JWT;
//    a função confere o cabeçalho apikey e aplica limites de uso por conta própria.)
// Segredos (painel do Supabase > Edge Functions > Secrets, digitados por você):
//   OPENROUTER_API_KEY, JUIZ_MODELO_TRIAGEM, JUIZ_MODELO_FORTE, JUIZ_ORCAMENTO_DIA, JUIZ_LIMITE_IP
//   e, opcional, JUIZ_CHAVE_PUBLICA (a mesma de js/config.js) para recusar outras chaves.
// SUPABASE_URL e a chave de serviço (SUPABASE_SERVICE_ROLE_KEY ou SUPABASE_SECRET_KEYS) já vêm prontos no ambiente.

import { criarBanco, chaveDeServico } from "../_shared/banco.js";
import { consultar, julgar, situacao, ErroJuiz } from "../_shared/juiz.js";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info"
};
const STATUS: Record<string, number> = { pedido: 400, chave: 401, limite: 429, pausado: 503, ocupado: 503, modelo: 502 };
// a instância nasce quando o módulo carrega; no plano gratuito ela vive no máximo 150 s (JUIZ_VIDA_WORKER_S muda isso)
const NASCEU = Date.now();

const responder = (status: number, corpo: unknown) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return responder(405, { erro: "use POST" });

  const env = Deno.env.toObject();
  const chave = req.headers.get("apikey") || "";
  if (!chave || (env.JUIZ_CHAVE_PUBLICA && chave !== env.JUIZ_CHAVE_PUBLICA)) return responder(401, { erro: "chave ausente ou inválida", codigo: "chave" });

  const texto = await req.text();
  if (texto.length > 20000) return responder(413, { erro: "pedido grande demais", codigo: "pedido" });
  let corpo: Record<string, unknown>;
  try { corpo = JSON.parse(texto); } catch { return responder(400, { erro: "JSON inválido", codigo: "pedido" }); }

  const deps = {
    fetch: fetch,
    banco: criarBanco(fetch, env.SUPABASE_URL, chaveDeServico(env)),
    env,
    agora: () => Date.now(),
    fimDoWorker: NASCEU + (Number(env.JUIZ_VIDA_WORKER_S) || 150) * 1000
  };
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();

  try {
    if (corpo.modo === "consultar") return responder(200, await consultar(deps, corpo));
    if (corpo.modo === "julgar") return responder(200, await julgar(deps, corpo, ip));
    if (corpo.modo === "situacao") return responder(200, await situacao(deps, corpo));
    return responder(400, { erro: "modo deve ser consultar, julgar ou situacao", codigo: "pedido" });
  } catch (e) {
    if (e instanceof ErroJuiz) return responder(STATUS[e.codigo] || 500, { erro: e.message, codigo: e.codigo, ...(e.tenteEmMs ? { tenteEmMs: e.tenteEmMs } : {}) });
    console.error(e);
    return responder(500, { erro: "falha interna do juiz", codigo: "interno" });
  }
});
