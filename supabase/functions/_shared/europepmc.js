// Europe PMC (inclui PubMed): busca, resumo e texto completo de acesso aberto.
// API aberta, sem chave. Documentação: https://europepmc.org/RestfulWebService

const BASE = "https://www.ebi.ac.uk/europepmc/webservices/rest";
const CABECALHO = { "User-Agent": "bioinsight-prototipo (educacional)" };

const semTags = (s) => String(s || "").replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/\s+/g, " ").trim();
const limparTermo = (s) => String(s || "").replace(/["()\[\]:{}^~*?\\/]/g, " ").replace(/\s+/g, " ").trim();

/* Consulta restrita a título e resumo. termos: palavras-chave em inglês (vêm dos conceitos);
   especie: nome científico, opcional. */
export function montarConsulta(termos, especie) {
  const campo = (t) => `(TITLE:"${t}" OR ABSTRACT:"${t}")`;
  const lista = [...new Set((termos || []).map(limparTermo).filter((t) => t.length > 2))].slice(0, 5);
  const partes = [];
  if (lista.length) partes.push("(" + lista.map(campo).join(" OR ") + ")");
  const esp = limparTermo(especie);
  if (esp) partes.push(campo(esp));
  partes.push("(SRC:MED OR SRC:PMC)");
  return partes.join(" AND ");
}

const licencaAberta = (l) => /^cc|creative commons|public domain|domínio público/i.test(String(l || ""));

function item(r) {
  return {
    chave_externa: r.doi ? "doi:" + String(r.doi).toLowerCase() : r.pmid ? "pmid:" + r.pmid : "epmc:" + r.id,
    nivel: "artigo",
    titulo: semTags(r.title).replace(/\.$/, ""),
    autores: r.authorString || "",
    ano: r.pubYear ? Number(r.pubYear) : null,
    periodico: (r.journalInfo && r.journalInfo.journal && r.journalInfo.journal.title) || r.journalTitle || "",
    doi: r.doi ? String(r.doi).toLowerCase() : null,
    pmid: r.pmid || null,
    pmcid: r.pmcid || null,
    url: r.doi ? "https://doi.org/" + r.doi : r.pmid ? "https://pubmed.ncbi.nlm.nih.gov/" + r.pmid + "/" : null,
    licenca: r.license || null,
    texto_aberto: r.isOpenAccess === "Y" && !!r.pmcid && licencaAberta(r.license),
    resumo: semTags(r.abstractText).slice(0, 4000),
    tipos: (r.pubTypeList && r.pubTypeList.pubType) || []
  };
}

async function pedir(fetchFn, caminho, timeoutMs) {
  const r = await fetchFn(BASE + caminho, { headers: CABECALHO, signal: AbortSignal.timeout(timeoutMs) });
  if (!r.ok) throw new Error("Europe PMC respondeu " + r.status);
  return r;
}

/* Busca até `maximo` artigos com DOI e resumo; prioriza acesso aberto e revisões. */
export async function buscar(fetchFn, consulta, { maximo = 6, timeoutMs = 10000 } = {}) {
  const url = `/search?query=${encodeURIComponent(consulta)}&format=json&resultType=core&pageSize=${maximo * 3}&sort=${encodeURIComponent("CITED desc")}`;
  const dados = await (await pedir(fetchFn, url, timeoutMs)).json();
  const itens = ((dados.resultList && dados.resultList.result) || [])
    .filter((r) => r.doi && r.abstractText)
    .map(item);
  const nota = (i) => (i.texto_aberto ? 2 : 0) + (i.tipos.some((t) => /review/i.test(t)) ? 1 : 0);
  return itens.sort((a, b) => nota(b) - nota(a)).slice(0, maximo);
}

/* Consulta por identificador. O DOI fica inteiro (tem "/", "(", ")"): só as aspas saem. */
export function consultaIdentificador({ doi, pmid }) {
  if (doi) return `DOI:"${String(doi).replace(/["\s]/g, "")}"`;
  if (pmid && /^\d+$/.test(String(pmid))) return `EXT_ID:${pmid} AND SRC:MED`;
  return null;
}

/* Metadados e resumo de uma fonte já conhecida, pelo DOI ou PMID. */
export async function porIdentificador(fetchFn, { doi, pmid }, { timeoutMs = 8000 } = {}) {
  const q = consultaIdentificador({ doi, pmid });
  if (!q) return null;
  const dados = await (await pedir(fetchFn, `/search?query=${encodeURIComponent(q)}&format=json&resultType=core&pageSize=1`, timeoutMs)).json();
  const r = dados.resultList && dados.resultList.result && dados.resultList.result[0];
  return r ? item(r) : null;
}

/* Texto completo (só acesso aberto), dividido em passagens por seção e parágrafo. */
export function passagensDoXml(xml) {
  const corpo = String(xml || "");
  const passagens = [];
  const resumo = /<abstract[^>]*>([\s\S]*?)<\/abstract>/i.exec(corpo);
  if (resumo) passagens.push({ secao: "Abstract", texto: semTags(resumo[1]) });
  const body = (/<body[^>]*>([\s\S]*?)<\/body>/i.exec(corpo) || [])[1] || "";
  // cada <sec> com o seu <title>; parágrafos <p> viram passagens
  const reSec = /<sec[^>]*>\s*(?:<label>[^<]*<\/label>\s*)?<title>([\s\S]*?)<\/title>([\s\S]*?)(?=<sec[^>]*>\s*(?:<label>[^<]*<\/label>\s*)?<title>|<\/body>|$)/gi;
  let m, achou = false;
  while ((m = reSec.exec(body + "</body>"))) {
    achou = true;
    const secao = semTags(m[1]);
    const reP = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let p;
    while ((p = reP.exec(m[2]))) {
      const texto = semTags(p[1]);
      if (texto.length > 40) passagens.push({ secao, texto: texto.slice(0, 2500) });
    }
  }
  if (!achou) {
    const reP = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let p;
    while ((p = reP.exec(body))) { const t = semTags(p[1]); if (t.length > 40) passagens.push({ secao: "", texto: t.slice(0, 2500) }); }
  }
  const licenca = semTags((/<license[^>]*>([\s\S]*?)<\/license>/i.exec(corpo) || [])[1] || "");
  return { passagens, licenca };
}

export async function textoCompleto(fetchFn, pmcid, { timeoutMs = 8000 } = {}) {
  const r = await pedir(fetchFn, `/${encodeURIComponent(pmcid)}/fullTextXML`, timeoutMs);
  return passagensDoXml(await r.text());
}

export { licencaAberta };
