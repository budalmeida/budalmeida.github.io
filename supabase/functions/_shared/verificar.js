// Verificação de trechos e DOIs: o juiz só pode citar o que está no texto que ele recebeu.

/* Normaliza para comparar: Unicode NFKC, minúsculas, aspas e traços unificados,
   hífen invisível removido, quebras de linha de PDF ("fermen- tation") desfeitas. */
export function normalizar(s) {
  return String(s || "")
    .normalize("NFKC")
    .replace(/­/g, "")
    .replace(/[‘’‚‛′`´]/g, "'")
    .replace(/[“”„‟″«»]/g, '"')
    .replace(/[‐-―−]/g, "-")
    .replace(/(\w)- +(\w)/g, "$1$2")
    .replace(/<[^>]+>/g, " ")
    // chamadas de referência numéricas ("[12]", "[3, 4]", "[5-7]"): o juiz costuma omiti-las ao citar
    .replace(/\[\s*\d+(?:\s*[,-]\s*\d+)*\s*\]/g, " ")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/ ([,.;:!?)\]])/g, "$1")
    .replace(/([(\[]) /g, "$1")
    .trim();
}

export function contarPalavras(s) {
  const t = String(s || "").trim();
  return t ? t.split(/\s+/).length : 0;
}

/* O trecho aparece no texto? Reticências ("...", "…") separam pedaços que precisam
   aparecer todos e na ordem. Pedaços de menos de 3 caracteres não contam; com mais de um
   pedaço, cada um precisa de pelo menos 3 palavras (senão palavras soltas "passariam"). */
export function contemTrecho(texto, trecho) {
  const alvo = normalizar(texto);
  const pedacos = normalizar(trecho).replace(/^"|"$/g, "").split(/\s*(?:\.\.\.|…)\s*/).map((p) => p.trim()).filter((p) => p.length >= 3);
  if (!pedacos.length || !alvo) return false;
  if (pedacos.length > 1 && pedacos.some((p) => contarPalavras(p) < 3)) return false;
  let pos = 0;
  for (const p of pedacos) {
    const i = alvo.indexOf(p, pos);
    if (i < 0) return false;
    pos = i + p.length;
  }
  return true;
}

const palavrasTitulo = (s) => new Set(normalizar(s).replace(/[^a-z0-9à-ú ]/g, " ").split(" ").filter((w) => w.length > 2));

/* Semelhança de títulos (Jaccard das palavras com 3 letras ou mais). */
export function semelhancaTitulo(a, b) {
  const A = palavrasTitulo(a), B = palavrasTitulo(b);
  if (!A.size || !B.size) return 0;
  let comum = 0;
  for (const w of A) if (B.has(w)) comum++;
  return comum / (A.size + B.size - comum);
}

/* Confere no Crossref que o DOI existe e que o título bate.
   Devolve { ok, motivo, titulo }. Sem acesso ao Crossref: ok = null (não verificado). */
export async function verificarDoi(fetchFn, doi, titulo, { timeoutMs = 8000 } = {}) {
  if (!doi) return { ok: false, motivo: "sem DOI" };
  try {
    const r = await fetchFn("https://api.crossref.org/works/" + encodeURIComponent(doi), {
      headers: { "User-Agent": "bioinsight-prototipo (educacional)" },
      signal: AbortSignal.timeout(timeoutMs)
    });
    if (r.status === 404) return { ok: false, motivo: "DOI não existe no Crossref" };
    if (!r.ok) return { ok: null, motivo: "Crossref respondeu " + r.status };
    const dados = await r.json();
    const tituloCrossref = (dados.message && dados.message.title && dados.message.title[0]) || "";
    const s = semelhancaTitulo(titulo, tituloCrossref);
    return s >= 0.5 ? { ok: true, titulo: tituloCrossref, semelhanca: s } : { ok: false, motivo: "título do DOI não confere", titulo: tituloCrossref, semelhanca: s };
  } catch (e) {
    return { ok: null, motivo: "Crossref indisponível (" + e.message + ")" };
  }
}

/* Escolhe as passagens mais ligadas à afirmação (palavras em comum), mantendo a ordem do texto. */
export function passagensRelevantes(passagens, termos, maximo = 6, limiteCaracteres = 9000) {
  const chave = new Set(normalizar(termos.join(" ")).split(/[^a-z0-9à-ú]+/).filter((w) => w.length > 3));
  const pontuadas = passagens.map((p, i) => {
    const palavras = normalizar(p.texto).split(/[^a-z0-9à-ú]+/);
    let n = 0;
    for (const w of palavras) if (chave.has(w)) n++;
    const bonus = /abstract|resumo|results|resultados|conclus|discussion/i.test(p.secao || "") ? 2 : 0;
    return { p, i, nota: n + bonus };
  });
  const escolhidas = pontuadas.sort((a, b) => b.nota - a.nota).slice(0, maximo).sort((a, b) => a.i - b.i);
  const saida = [];
  let total = 0;
  for (const e of escolhidas) {
    const texto = e.p.texto.slice(0, Math.max(0, limiteCaracteres - total));
    if (!texto) break;
    saida.push({ secao: e.p.secao || "", texto });
    total += texto.length;
  }
  return saida;
}
