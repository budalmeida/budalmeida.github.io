// Validação das respostas dos modelos. Nada que o modelo diga passa sem conferência:
// fonte fora da lista sai, trecho que não está no texto rebaixa o veredicto.
import { VEREDITOS, CITACAO } from "./prompts.js";
import { contemTrecho, contarPalavras } from "./verificar.js";

// Livro com direito autoral (ficha de leitura): no veredicto público, no máximo um pedaço da citação
// curta da ficha. É o mesmo limite da coluna fichas_leitura.citacao (esquema-juiz.sql).
export const MAX_PALAVRAS_LIVRO = 15;

/* Encurta a citação para o limite de palavras, terminando no fim de uma frase quando dá.
   O resultado é o começo do trecho já conferido, então continua literal. */
export function limitarTrecho(trecho, maxPalavras) {
  const palavras = String(trecho || "").trim().split(/\s+/);
  if (palavras.length <= maxPalavras) return String(trecho || "").trim();
  const t = palavras.slice(0, maxPalavras).join(" ");
  let fim = -1;
  for (const m of t.matchAll(/[.!?;](?=\s|$)/g)) fim = m.index;
  return fim > t.length * 0.4 ? t.slice(0, fim + 1) : t + " …";
}

export function extrairJson(texto) {
  // modelos de raciocínio às vezes devolvem o raciocínio antes do JSON, ou o JSON em bloco de código
  const t = String(texto || "").replace(/<think>[\s\S]*?<\/think>/gi, "").replace(/```(?:json)?/gi, "");
  const inicio = t.indexOf("{"), fim = t.lastIndexOf("}");
  if (inicio < 0 || fim <= inicio) return null;
  try { return JSON.parse(t.slice(inicio, fim + 1)); } catch { return null; }
}

const corta = (s, n) => (typeof s === "string" ? s.trim().slice(0, n) : "");

/* Triagem: devolve [{id, relevancia, motivo}] só com ids válidos. */
export function validarTriagem(texto, ids) {
  const bruto = extrairJson(texto);
  if (!bruto || !Array.isArray(bruto.notas)) return { ok: false, notas: [], problemas: ["triagem sem JSON válido"] };
  const vistos = new Set();
  const notas = [];
  for (const n of bruto.notas) {
    if (!n || !ids.includes(n.id) || vistos.has(n.id)) continue;
    vistos.add(n.id);
    const r = Math.max(0, Math.min(3, Math.round(Number(n.relevancia) || 0)));
    notas.push({ id: n.id, relevancia: r, motivo: corta(n.motivo, 200) });
  }
  return { ok: true, notas, problemas: [] };
}

/* Juiz: valida e confere cada avaliação.
   textos: { S1: { trechos:[{secao,texto}], origemTexto } } — o que o juiz recebeu.
   Devolve { ok, avaliacoes, relacoes, sintese, problemas }. */
export function validarJuiz(texto, textos, idsRelacoes) {
  const problemas = [];
  const bruto = extrairJson(texto);
  if (!bruto || !Array.isArray(bruto.avaliacoes)) return { ok: false, avaliacoes: [], relacoes: [], sintese: "", problemas: ["juiz sem JSON válido"] };
  const avaliacoes = [];
  const vistos = new Set();
  for (const a of bruto.avaliacoes) {
    if (!a || !textos[a.fonte]) { problemas.push("avaliação de fonte inexistente descartada"); continue; }
    if (vistos.has(a.fonte)) continue;
    vistos.add(a.fonte);
    let veredito = VEREDITOS.includes(a.veredito) ? a.veredito : null;
    if (!veredito) { problemas.push(a.fonte + ": veredito fora do formato descartado"); continue; }
    let motivo = corta(a.motivo, 900) || "sem motivo informado";
    let trecho = corta(a.trecho, 3000);
    const fonte = textos[a.fonte];
    const daFicha = fonte.origemTexto === "ficha_leitura";
    const corpo = fonte.trechos.map((t) => t.texto).join("\n");
    let verificado = !!trecho && contarPalavras(trecho) >= 4 && contemTrecho(corpo, trecho);
    let aviso = "(Trecho não confirmado no texto da fonte.) ";
    if (verificado && daFicha && !contemTrecho(fonte.citacao || "", trecho)) {
      // o resumo da ficha é nosso, não é texto do livro: não vira citação no veredicto
      problemas.push(a.fonte + ": trecho fora da citação da ficha de leitura descartado");
      trecho = ""; verificado = false;
      aviso = "(A evidência está no resumo da ficha de leitura, sem citação literal do livro.) ";
    } else if (trecho && !verificado) {
      problemas.push(a.fonte + ": trecho não encontrado no texto fornecido");
      trecho = "";
    } else if (!trecho) problemas.push(a.fonte + ": o juiz não citou trecho");
    else {
      // texto aberto: até o parágrafo inteiro; resumo ou texto fechado: só as frases da evidência;
      // livro (ficha de leitura): só um pedaço da citação curta
      const limite = daFicha ? MAX_PALAVRAS_LIVRO : fonte.aberto ? CITACAO.paragrafo : CITACAO.frases;
      const curto = limitarTrecho(trecho, limite);
      if (curto !== trecho) { problemas.push(a.fonte + ": trecho encurtado para " + limite + " palavras"); trecho = curto; }
    }
    // regra de rigor: sem trecho verificado não há "sustenta"
    if (veredito === "sustenta" && !verificado) {
      veredito = "sustenta_em_parte";
      motivo = aviso + motivo;
    }
    const cf = a.contexto_fonte && typeof a.contexto_fonte === "object" ? a.contexto_fonte : {};
    avaliacoes.push({
      fonte: a.fonte,
      veredito,
      motivo,
      conexao: corta(a.conexao, 600),
      trecho,
      trecho_verificado: verificado,
      // ficha de leitura: capítulo e páginas da ficha, para a interface mostrar "Ficha de leitura · cap. X, p. Y"
      secao: daFicha && fonte.secaoFicha ? corta(fonte.secaoFicha, 120) : corta(a.secao, 120),
      origem: fonte.origemTexto,
      contexto_fonte: { especie: corta(cf.especie, 120), substrato: corta(cf.substrato, 120), faixa: corta(cf.faixa, 120), condicoes: corta(cf.condicoes, 200) },
      divergencias: (Array.isArray(a.divergencias) ? a.divergencias : []).slice(0, 8)
        .filter((d) => d && typeof d === "object")
        .map((d) => ({ campo: corta(d.campo, 60), experimento: corta(d.experimento, 120), fonte: corta(d.fonte, 120) }))
    });
  }
  const relacoes = relacoesValidas(bruto.relacoes, (f) => !!textos[f], idsRelacoes);
  return { ok: true, avaliacoes, relacoes, sintese: corta(bruto.sintese, 900), problemas };
}

const APLICA = ["sim", "nao", "invertida", "indeterminada"];
function relacoesValidas(lista, fonteValida, idsRelacoes) {
  return (Array.isArray(lista) ? lista : [])
    .filter((r) => r && idsRelacoes.includes(r.id) && APLICA.includes(r.aplica))
    .map((r) => ({ id: r.id, aplica: r.aplica, porque: corta(r.porque, 500), fontes: (Array.isArray(r.fontes) ? r.fontes : []).filter(fonteValida) }));
}

/* Síntese: relações decididas sobre o conjunto e o texto final. */
export function validarSintese(texto, idsFontes, idsRelacoes) {
  const bruto = extrairJson(texto);
  if (!bruto || (typeof bruto.sintese !== "string" && !Array.isArray(bruto.relacoes))) return { ok: false, relacoes: [], sintese: "" };
  return { ok: true, relacoes: relacoesValidas(bruto.relacoes, (f) => idsFontes.includes(f), idsRelacoes), sintese: corta(bruto.sintese, 900) };
}

/* Sem síntese do modelo: junta as opiniões de cada fonte sobre cada relação.
   Todas concordam: vale a opinião comum; divergem: indeterminada, com o porquê de cada lado. */
export function juntarRelacoes(porFonte, idsRelacoes) {
  return idsRelacoes.map((id) => {
    const ops = [];
    porFonte.forEach((x) => (x.relacoes || []).filter((r) => r.id === id).forEach((r) => ops.push({ ...r, fonte: x.av.fonte })));
    if (!ops.length) return null;
    const iguais = ops.every((o) => o.aplica === ops[0].aplica);
    return {
      id, aplica: iguais ? ops[0].aplica : "indeterminada",
      porque: iguais ? ops[0].porque : "As fontes divergem: " + ops.map((o) => o.fonte + " diz " + o.aplica + " (" + o.porque + ")").join("; "),
      fontes: ops.map((o) => o.fonte)
    };
  }).filter(Boolean);
}
