// Contexto canônico e hashes. Roda no Deno (função juiz) e no Node 20+ (testes).
// O contexto é o que torna um veredicto específico: a mesma fonte pode sustentar uma
// afirmação a 30 °C e não a 40 °C. Por isso o hash do veredicto inclui o contexto inteiro.

// Campo que o app manda e não está aqui some em silêncio (e o cache passa a misturar contextos):
// toda chave nova do app (js/afirmacoes.js, contextoDe) entra aqui antes, e a função é publicada antes do app.
export const CAMPOS_CONTEXTO = [
  "procedimento", "especie", "linhagem", "finalidade", "substrato", "meio", "material", "agente",
  "faixaSubstrato", "faixaTemperatura", "faixaPh", "faixaInoculo", "faixaDose", "faixaGelificante", "faixaSacarose",
  "aeracao", "vedacao", "gelificante", "luz", "objetivo"
];

const limparTexto = (v) => String(v).normalize("NFKC").replace(/\s+/g, " ").trim().slice(0, 80);

/* Só campos conhecidos, só texto curto; vazio sai. */
export function sanearContexto(ctx) {
  const saida = {};
  for (const k of CAMPOS_CONTEXTO) {
    const v = ctx && ctx[k];
    if (v === undefined || v === null) continue;
    const t = limparTexto(v);
    if (t) saida[k] = t;
  }
  return saida;
}

/* JSON com chaves em ordem: o mesmo contexto dá sempre o mesmo texto. */
export function canonico(valor) {
  if (Array.isArray(valor)) return "[" + valor.map(canonico).join(",") + "]";
  if (valor && typeof valor === "object") {
    return "{" + Object.keys(valor).sort().map((k) => JSON.stringify(k) + ":" + canonico(valor[k])).join(",") + "}";
  }
  return JSON.stringify(valor === undefined ? null : valor);
}

export async function sha256(texto) {
  const bytes = new TextEncoder().encode(texto);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function hashContexto(ctx) {
  return sha256(canonico(sanearContexto(ctx)));
}

export async function hashVeredicto(chaveFonte, afirmacaoId, ctxHash, versaoPrompt) {
  return sha256([chaveFonte, afirmacaoId, ctxHash, versaoPrompt].join("‖"));
}

/* Rótulo legível do contexto: "etanol · S. cerevisiae · glicose 100–200 g/L · 30–34 °C". */
export function rotuloContexto(ctx) {
  const c = sanearContexto(ctx);
  return ["procedimento", "especie", "linhagem", "finalidade", "substrato", "faixaSubstrato", "meio", "faixaSacarose", "material", "agente",
    "faixaDose", "faixaTemperatura", "faixaPh", "faixaInoculo", "aeracao", "vedacao", "gelificante", "faixaGelificante", "luz"]
    .filter((k) => c[k]).map((k) => c[k]).join(" · ");
}
