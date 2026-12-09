// Busca de referências no Europe PMC (inclui o PubMed), API aberta e sem chave.
// Documentação: https://europepmc.org/RestfulWebService

const BASE = "https://www.ebi.ac.uk/europepmc/webservices/rest/search";

// Remove o que quebraria a sintaxe da consulta.
const limpar = (s) => String(s || "").replace(/["()\[\]:]/g, " ").replace(/\s+/g, " ").trim();

// A literatura está em inglês; o usuário digita o substrato em português.
const SUBSTRATOS = {
  glicose: "glucose", xilose: "xylose", glicerol: "glycerol", sacarose: "sucrose", frutose: "fructose",
  manitol: "mannitol", amido: "starch", celulose: "cellulose", "melaço": "molasses", melaco: "molasses",
  maltose: "maltose", lactose: "lactose", acetato: "acetate", etanol: "ethanol", malato: "malate"
};

// A busca é restrita a título e resumo: no texto completo, quase todo artigo de
// microbiologia cita o organismo e a palavra "kinetics" em algum lugar.
export function montarConsulta(organismo, substrato) {
  const org = limpar(organismo), sub = limpar(substrato).toLowerCase();
  const campo = (termo) => `(TITLE:${termo} OR ABSTRACT:${termo})`;
  const partes = [];
  if (org) partes.push(campo(`"${org}"`));
  if (sub) {
    const ingles = SUBSTRATOS[sub];
    partes.push(ingles && ingles !== sub ? `(${campo(`"${ingles}"`)} OR ${campo(`"${sub}"`)})` : campo(`"${sub}"`));
  }
  partes.push('ABSTRACT:(Monod OR "specific growth rate" OR "kinetic model" OR "growth kinetics" OR "kinetic parameters")');
  return partes.join(" AND ");
}

export async function buscarReferencias(organismo, substrato, maximo = 5) {
  if (!limpar(organismo)) return { consulta: null, base: "Europe PMC", total: 0, itens: [] };
  const consulta = montarConsulta(organismo, substrato);
  const url = `${BASE}?query=${encodeURIComponent(consulta)}&format=json&resultType=core&pageSize=${maximo * 2}`;
  const resposta = await fetch(url, { headers: { "User-Agent": "bioinsight-prototipo" }, signal: AbortSignal.timeout(15000) });
  if (!resposta.ok) throw new Error(`Europe PMC respondeu ${resposta.status}`);
  const dados = await resposta.json();
  const itens = (dados.resultList?.result || [])
    .filter((r) => r.doi && r.abstractText)       // sem DOI não há como rastrear
    .slice(0, maximo)
    .map((r, i) => ({
      id: `R${i + 1}`,
      titulo: String(r.title || "").replace(/<[^>]+>/g, ""),
      autores: r.authorString || "",
      periodico: r.journalInfo?.journal?.title || r.bookOrReportDetails?.publisher || "",
      ano: r.pubYear || "",
      doi: r.doi,
      pmid: r.pmid || null,
      resumo: String(r.abstractText).replace(/<[^>]+>/g, "").slice(0, 1800)
    }));
  return { consulta, base: "Europe PMC", total: dados.hitCount || 0, itens };
}
