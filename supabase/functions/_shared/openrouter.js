// Chamada aos modelos. As chaves vêm do ambiente da função (segredos do Supabase),
// nunca do app nem do repositório.
// - ids com provedor ("nvidia/...", "google/gemma-...:free", "anthropic/..."): OpenRouter, chave OPENROUTER_API_KEY;
// - ids que começam com "gemini-" ("gemini-4-hydrogen"): Google AI Studio direto, chave GEMINI_API_KEY.

const API = "https://openrouter.ai/api/v1/chat/completions";
const API_GEMINI = "https://generativelanguage.googleapis.com/v1beta/models/";

export const ehGeminiDireto = (modelo) => /^gemini-[\w.-]+$/i.test(String(modelo || ""));

/* Erro com o que o controle de cotas (cota.js) precisa: status, provedor e, num 429,
   se é a cota do dia (porDia), quando tentar de novo (retryMs) e quando a cota volta (resetEm). */
function erroDeChamada(mensagem, status, provedor, extra) {
  return Object.assign(new Error(mensagem), { status, provedor }, extra || {});
}

/* Google: o 429 pode trazer RetryInfo (retryDelay "37s") e QuotaFailure (quotaId "...PerDay...");
   sem isso, a própria mensagem às vezes diz "Please retry in 37.5s" ou fala da cota diária. */
export function cotaGemini(e) {
  let retryMs = null, porDia = null;
  for (const d of Array.isArray(e && e.details) ? e.details : []) {
    const tipo = String((d && d["@type"]) || "");
    if (/RetryInfo/.test(tipo) && d.retryDelay) { const s = parseFloat(String(d.retryDelay)); if (isFinite(s)) retryMs = s * 1000; }
    if (/QuotaFailure/.test(tipo)) {
      for (const v of Array.isArray(d.violations) ? d.violations : []) {
        const id = String(v.quotaId || "") + " " + String(v.quotaMetric || "");
        if (/per_?day/i.test(id)) porDia = true;
        else if (porDia === null && /per_?minute/i.test(id)) porDia = false;
      }
    }
  }
  const msg = String((e && e.message) || "");
  if (retryMs === null) { const m = /retry in ([\d.]+)\s*(ms|s)\b/i.exec(msg); if (m) retryMs = parseFloat(m[1]) * (m[2].toLowerCase() === "ms" ? 1 : 1000); }
  if (porDia === null && /per[ _-]?day|daily/i.test(msg)) porDia = true;
  return { retryMs, porDia: porDia === true };
}

/* OpenRouter: "free-models-per-day" (cota do dia) ou "per-min"; X-RateLimit-Reset em ms. */
export function cotaOpenRouter(erro) {
  const msg = String((erro && erro.message) || "");
  const cab = (erro && erro.metadata && erro.metadata.headers) || {};
  const reset = Number(cab["X-RateLimit-Reset"] || cab["x-ratelimit-reset"]) || null;
  return { porDia: /per[ _-]?day/i.test(msg), resetEm: reset };
}

export async function chamarModelo(fetchFn, { chave, chaveGemini, modelo, mensagens, timeoutMs = 60000, maxTokens = 3000, raciocinio = "LOW" }) {
  if (ehGeminiDireto(modelo)) return chamarGemini(fetchFn, { chave: chaveGemini, modelo, mensagens, timeoutMs, maxTokens, raciocinio });
  if (!chave) throw new Error("OPENROUTER_API_KEY não configurada na função");
  const r = await fetchFn(API, {
    method: "POST",
    headers: { Authorization: "Bearer " + chave, "Content-Type": "application/json", "X-Title": "BioInsight (prototipo educacional)" },
    body: JSON.stringify({
      // o raciocínio conta no limite de saída: sobra espaço para ele, conforme o nível pedido
      model: modelo, messages: mensagens, temperature: 0, max_tokens: maxTokens + ({ HIGH: 16000, MEDIUM: 8000 }[raciocinio] || 2000),
      response_format: { type: "json_object" }, usage: { include: true },
      // modelos de raciocínio: o nível pedido (baixo, médio, alto); o raciocínio não volta no texto
      reasoning: { effort: String(raciocinio || "LOW").toLowerCase(), exclude: true }
    }),
    signal: AbortSignal.timeout(timeoutMs)
  });
  const corpo = await r.json().catch(() => ({}));
  if (!r.ok) {
    const extra = r.status === 429 ? cotaOpenRouter(corpo.error) : {};
    if (extra.resetEm) extra.retryMs = Math.max(0, extra.resetEm - Date.now());
    throw erroDeChamada("OpenRouter " + r.status + ": " + String((corpo.error && corpo.error.message) || "").slice(0, 160), r.status, "openrouter", extra);
  }
  const escolha = (corpo.choices && corpo.choices[0]) || {};
  const texto = (escolha.message && escolha.message.content) || "";
  if (escolha.finish_reason === "length") throw new Error("OpenRouter: resposta cortada no limite de tamanho");
  const uso = corpo.usage || {};
  return {
    texto,
    modelo: corpo.model || modelo,
    tokens: (uso.prompt_tokens || 0) + (uso.completion_tokens || 0),
    custo: typeof uso.cost === "number" ? uso.cost : 0
  };
}

/* Gemini pela API do Google (generateContent). No plano gratuito o custo é zero; no limite do
   dia o Google responde com erro (429) e o próximo modelo da lista assume. */
async function chamarGemini(fetchFn, { chave, modelo, mensagens, timeoutMs, maxTokens, raciocinio }) {
  if (!chave) throw new Error("GEMINI_API_KEY não configurada na função");
  const sistema = mensagens.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
  const conversa = mensagens.filter((m) => m.role !== "system")
    .map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: String(m.content) }] }));
  // o raciocínio conta no limite de saída: sobra espaço para ele, conforme o nível pedido
  const extra = { HIGH: 32000, MEDIUM: 12000 }[raciocinio] || 6000;
  const config = { temperature: 0, maxOutputTokens: maxTokens + extra, responseMimeType: "application/json" };
  // Gemini 3 em diante aceita o nível de raciocínio; os mais antigos recusam o campo
  if (/^gemini-([3-9]|\d\d)/i.test(modelo)) config.thinkingConfig = { thinkingLevel: raciocinio };
  const limite = AbortSignal.timeout(timeoutMs);
  const enviar = () => fetchFn(API_GEMINI + encodeURIComponent(modelo) + ":generateContent", {
    method: "POST",
    headers: { "x-goog-api-key": chave, "Content-Type": "application/json" },
    body: JSON.stringify({ ...(sistema ? { systemInstruction: { parts: [{ text: sistema }] } } : {}), contents: conversa, generationConfig: config }),
    signal: limite
  });
  let r = await enviar();
  if (r.status === 400 && config.thinkingConfig) { delete config.thinkingConfig; r = await enviar(); }
  const corpo = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = corpo.error || {};
    const extra = r.status === 429 ? cotaGemini(e) : {};
    const tipo = r.status === 429 ? (extra.porDia ? " [cota do dia]" : extra.retryMs ? " [tente em " + Math.round(extra.retryMs / 1000) + " s]" : "") : "";
    throw erroDeChamada("Gemini " + r.status + tipo + ": " + String((e.status ? e.status + " " : "") + (e.message || "")).slice(0, 160), r.status, "gemini", extra);
  }
  const cand = (corpo.candidates || [])[0];
  if (!cand) throw new Error("Gemini não respondeu" + (corpo.promptFeedback && corpo.promptFeedback.blockReason ? " (bloqueado: " + corpo.promptFeedback.blockReason + ")" : ""));
  // partes de raciocínio (thought) não entram no texto
  const texto = ((cand.content && cand.content.parts) || []).filter((p) => !p.thought && typeof p.text === "string").map((p) => p.text).join("");
  if (!texto) throw new Error("Gemini sem texto (" + (cand.finishReason || "motivo desconhecido") + ")");
  // resposta cortada (limite de tamanho, bloqueio): o JSON viria pela metade
  if (cand.finishReason && cand.finishReason !== "STOP") throw new Error("Gemini parou antes do fim (" + cand.finishReason + ")");
  const uso = corpo.usageMetadata || {};
  return {
    texto,
    modelo: corpo.modelVersion || modelo,
    tokens: uso.totalTokenCount || (uso.promptTokenCount || 0) + (uso.candidatesTokenCount || 0) + (uso.thoughtsTokenCount || 0),
    custo: 0
  };
}
