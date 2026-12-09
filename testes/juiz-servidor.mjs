// Testes da função juiz (supabase/functions/_shared) com banco e rede falsos.
// Uso: node testes/juiz-servidor.mjs   (também roda dentro de ferramentas/testar.js)
import { normalizar, contemTrecho, contarPalavras, semelhancaTitulo, passagensRelevantes } from "../supabase/functions/_shared/verificar.js";
import { canonico, hashContexto, sanearContexto, rotuloContexto } from "../supabase/functions/_shared/contexto.js";
import { validarJuiz, validarTriagem, juntarRelacoes, limitarTrecho } from "../supabase/functions/_shared/validar.js";
import { mensagensJuiz, mensagensSintese, CITACAO } from "../supabase/functions/_shared/prompts.js";
import { criarCota, classificarErro, proximaMeiaNoite } from "../supabase/functions/_shared/cota.js";
import { cotaGemini, cotaOpenRouter } from "../supabase/functions/_shared/openrouter.js";
import { carregarApp, pedidosDoExemplo, entradaDoExemplo } from "../programa-casa/exemplos.js";
import { preJulgar } from "../programa-casa/pre-julgar.js";
import { salvarVeredictos, arquivo, lerConfig } from "../ferramentas/salvar-veredictos.mjs";
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, readdirSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join as juntarCaminho } from "node:path";
import { entra, segredosEm, arquivosQueEntram, conferir, limparDestino } from "../ferramentas/copia-limpa.mjs";
import { passagensDoXml, montarConsulta, consultaIdentificador } from "../supabase/functions/_shared/europepmc.js";
import { julgar, consultar, situacao, ErroJuiz, PERFIS, ordenarFichas } from "../supabase/functions/_shared/juiz.js";
import { MAX_PALAVRAS_LIVRO } from "../supabase/functions/_shared/validar.js";
import { conferirFicha, conferirLote, gravarLote, chaveLivro, AUTOR_PADRAO } from "../ferramentas/gravar-fichas-leitura.mjs";

const testes = [];
const teste = (nome, fn) => testes.push({ nome, fn });
const igual = (a, b, msg) => { if (a !== b) throw new Error((msg || "") + " esperado " + JSON.stringify(b) + ", veio " + JSON.stringify(a)); };
const verdade = (v, msg) => { if (!v) throw new Error(msg || "esperado verdadeiro"); };

/* ---------- banco falso: entende o pedaço do PostgREST que a função usa ---------- */
export function bancoFalso(inicial = {}) {
  const t = { fontes: [], passagens: [], analises: [], veredictos: [], historico: [], propostas: [], fichas_leitura: [], fila_juiz: [], juiz_casa: [], uso: {}, ...inicial };
  let seq = 1;
  const valores = (s) => s.slice(1, -1).split(",").map((v) => v.replace(/^"|"$/g, ""));
  const filtrar = (linhas, consulta) => {
    const ps = new URLSearchParams(consulta);
    let r = linhas;
    for (const [k, v] of ps) {
      if (["select", "order", "limit", "on_conflict"].includes(k)) continue;
      if (v.startsWith("eq.")) r = r.filter((l) => String(l[k]) === decodeURIComponent(v.slice(3)));
      else if (v.startsWith("neq.")) r = r.filter((l) => String(l[k]) !== v.slice(4));
      else if (v.startsWith("in.")) { const vs = valores(v.slice(3)); r = r.filter((l) => vs.includes(String(l[k]))); }
      else if (v.startsWith("ov.")) { const vs = valores(v.slice(3)); r = r.filter((l) => (l[k] || []).some((x) => vs.includes(x))); }
    }
    const lim = Number(ps.get("limit"));
    if (lim) r = r.slice(0, lim);
    if ((ps.get("select") || "").includes("fontes(")) r = r.map((l) => ({ ...l, fontes: t.fontes.find((f) => f.id === l.fonte_id) || null }));
    return r.map((l) => ({ ...l }));
  };
  const nova = (tabela, l) => {
    if ((tabela === "fontes" || tabela === "fila_juiz") && !l.id) l.id = "00000000-0000-4000-8000-" + String(seq++).padStart(12, "0");
    if (tabela === "fila_juiz") { l.status = l.status || "pendente"; l.atualizado_em = l.atualizado_em || new Date().toISOString(); }
    if (!l.criado_em) l.criado_em = new Date().toISOString();
    return l;
  };
  return {
    tabelas: t,
    selecionar: async (tabela, consulta) => filtrar(t[tabela] || [], consulta),
    // como o PostgREST: num insert de várias linhas, todas precisam ter as mesmas colunas
    inserir: async (tabela, linhas) => {
      const ref = Object.keys(linhas[0] || {}).sort().join();
      if (linhas.some((l) => Object.keys(l).sort().join() !== ref)) throw new Error("banco 400 em /rest/v1/" + tabela + ": All object keys must match");
      return linhas.map((l) => { const n = nova(tabela, { ...l }); t[tabela].push(n); return n; });
    },
    gravar: async (tabela, linhas, conflito) => linhas.map((l) => {
      const cols = conflito.split(",");
      const ja = t[tabela].find((x) => cols.every((c) => x[c] === l[c]));
      if (ja) { Object.assign(ja, l); return { ...ja }; }
      const n = nova(tabela, { ...l }); t[tabela].push(n); return { ...n };
    }),
    atualizar: async (tabela, consulta, valores) => {
      const alvo = filtrar(t[tabela] || [], consulta).map((l) => l.id);
      return t[tabela].filter((l) => alvo.includes(l.id)).map((l) => ({ ...Object.assign(l, valores) }));
    },
    rpc: async (nome, a) => {
      if (nome !== "registrar_uso") throw new Error("rpc desconhecida");
      const u = t.uso[a.p_ip_hash] || (t.uso[a.p_ip_hash] = { chamadas: 0, custo: 0 });
      if (a.p_conta) u.chamadas++;
      u.custo += a.p_custo;
      const total = Object.values(t.uso).reduce((s, x) => s + x.custo, 0);
      return [{ chamadas_ip: u.chamadas, custo_dia: total }];
    }
  };
}

/* ---------- rede falsa: Europe PMC, Crossref e OpenRouter ---------- */
const XML = `<article><front><abstract><p>Very high gravity fermentation increases osmotic stress on yeast cells.</p></abstract><license><p>This article is distributed under the Creative Commons CC BY license.</p></license></front><body>
<sec><title>Results</title><p>At 300 g/L glucose the viability of Saccharomyces cerevisiae dropped to 60% after 24 h, while at 100 g/L no loss of viability was observed.</p>
<p>Trehalose accumulation was higher in cells exposed to high sugar concentrations during the first hours of fermentation.</p></sec>
<sec><title>Discussion</title><p>Osmotic stress is only relevant above roughly 200 g/L of initial sugar for industrial strains.</p></sec></body></article>`;

export function redeFalsa(opcoes = {}) {
  const chamadas = [];
  const fetchFalso = async (url, init = {}) => {
    chamadas.push(String(url));
    const json = (corpo, status = 200) => ({ ok: status < 400, status, json: async () => corpo, text: async () => JSON.stringify(corpo) });
    if (url.includes("europepmc") && url.includes("fullTextXML")) {
      if (opcoes.falhasTexto && opcoes.falhasTexto-- > 0) return { ok: false, status: 503, text: async () => "ocupado" };
      return { ok: true, status: 200, text: async () => XML };
    }
    if (url.includes("europepmc") && url.includes("search")) {
      if (decodeURIComponent(url).includes('DOI:"')) return json({ resultList: { result: [] } });
      return json({ resultList: { result: [{ id: "999", pmid: "999", doi: "10.9999/nova.1", title: "Sugar concentration and yeast osmotic stress in ethanol fermentation", authorString: "Silva A, Souza B", pubYear: "2020", journalInfo: { journal: { title: "Journal of Tests" } }, abstractText: "High sugar concentration above 250 g/L imposes osmotic stress and reduces yeast viability in ethanol fermentation.", isOpenAccess: "N" }] } });
    }
    if (url.includes("crossref")) {
      if (opcoes.crossref404) return json({}, 404);
      return json({ message: { title: ["Sugar concentration and yeast osmotic stress in ethanol fermentation"] } });
    }
    if (url.includes("generativelanguage.googleapis.com")) {
      const modelo = decodeURIComponent(/\/models\/([^:]+):generateContent/.exec(url)[1]);
      const corpo = JSON.parse(init.body);
      chamadas.push("modelo:" + modelo);
      chamadas.push("chave-gemini:" + (init.headers || {})["x-goog-api-key"]);
      if ((opcoes.modelosFora || []).includes(modelo)) return json({ error: { code: 429, status: "RESOURCE_EXHAUSTED", message: "Quota exceeded" } }, 429);
      // limites do plano gratuito: por dia, por minuto (com RetryInfo) e sobrecarga
      if ((opcoes.cotaDia || []).includes(modelo)) return json({ error: { code: 429, status: "RESOURCE_EXHAUSTED", message: "You exceeded your current quota.", details: [{ "@type": "type.googleapis.com/google.rpc.QuotaFailure", violations: [{ quotaId: "GenerateRequestsPerDayPerProjectPerModel-FreeTier" }] }] } }, 429);
      if (opcoes.limiteMinuto && opcoes.limiteMinuto[modelo] > 0) {
        opcoes.limiteMinuto[modelo]--;
        return json({ error: { code: 429, status: "RESOURCE_EXHAUSTED", message: "You exceeded your current quota.", details: [{ "@type": "type.googleapis.com/google.rpc.QuotaFailure", violations: [{ quotaId: "GenerateRequestsPerMinutePerProjectPerModel-FreeTier" }] }, { "@type": "type.googleapis.com/google.rpc.RetryInfo", retryDelay: "7s" }] } }, 429);
      }
      if (opcoes.sobrecarga && opcoes.sobrecarga[modelo] > 0) { opcoes.sobrecarga[modelo]--; return json({ error: { code: 503, status: "UNAVAILABLE", message: "This model is currently experiencing high demand." } }, 503); }
      if (opcoes.semNivelRaciocinio && corpo.generationConfig.thinkingConfig) return json({ error: { code: 400, status: "INVALID_ARGUMENT", message: "thinking_level is not supported" } }, 400);
      if ((opcoes.cortados || []).includes(modelo)) return json({ candidates: [{ finishReason: "MAX_TOKENS", content: { parts: [{ text: '{"avaliacoes":[{"fonte":"S1","veredito":"sus' }] } }] });
      const conteudo = respostaDoModelo(corpo.systemInstruction.parts[0].text, JSON.parse(corpo.contents[0].parts[0].text));
      // a parte de raciocínio tem chaves soltas: se entrasse no texto, o JSON quebraria
      return json({ modelVersion: modelo, usageMetadata: { promptTokenCount: 2000, candidatesTokenCount: 400, thoughtsTokenCount: 300, totalTokenCount: 2700 },
        candidates: [{ finishReason: "STOP", content: { role: "model", parts: [{ text: "Vou pensar {sobre} isso.", thought: true }, { text: conteudo }] } }] });
    }
    if (url.includes("openrouter")) {
      const corpo = JSON.parse(init.body);
      chamadas.push("modelo:" + corpo.model);
      if ((opcoes.modelosFora || []).includes(corpo.model)) return json({ error: { message: "Rate limit exceeded: free-models-per-day" } }, 429);
      const conteudo = respostaDoModelo(corpo.messages[0].content, JSON.parse(corpo.messages[1].content));
      const custo = /triagem/.test(corpo.messages[0].content) ? 0.0001 : 0.02;
      return json({ model: corpo.model, usage: { prompt_tokens: 2000, completion_tokens: 400, cost: custo }, choices: [{ message: { content: opcoes.comRaciocinio ? "<think>Vou pensar {sobre} isso.</think>\n```json\n" + conteudo + "\n```" : conteudo } }] });
    }
    throw new Error("rede falsa: URL inesperada " + url);
  };
  // o que um modelo falso responde, venha a chamada do OpenRouter ou do Google
  const respostaDoModelo = (sistema, usuario) => {
    {
      if (/triagem/.test(sistema)) {
        if (opcoes.triagens) opcoes.triagens.push(usuario);
        return JSON.stringify({ notas: usuario.fontes.map((f) => ({ id: f.id, relevancia: 3, motivo: "trata do tema" })) });
      }
      if (/sintetiza/.test(sistema)) {
        chamadas.push("sintese");
        if (opcoes.sinteseQuebrada) return "não sei";
        return JSON.stringify({ relacoes: usuario.relacoes.map((r) => ({ id: r.id, aplica: "sim", porque: "as fontes concordam acima de 150 g/L", fontes: usuario.avaliacoes.map((x) => x.fonte) })), sintese: "Síntese do conjunto." });
      }
      if (opcoes.juizQuebrado) return "não sei";
      const avaliacoes = usuario.fontes.map((f) => {
        const palavras = f.trechos[0].texto.split(/\s+/).slice(0, 12).join(" ");
        return {
          fonte: f.id, veredito: "sustenta", motivo: "O texto mostra o efeito.", conexao: "Autoriza reduzir o açúcar inicial.",
          trecho: f.id === "S2" && opcoes.trechoInventado ? "um trecho que não existe em lugar nenhum do texto" : palavras, secao: f.trechos[0].secao,
          contexto_fonte: { especie: "S. cerevisiae", substrato: "glicose", faixa: "100–300 g/L", condicoes: "30 °C" },
          divergencias: [{ campo: "temperatura", experimento: "34 °C", fonte: "30 °C" }]
        };
      });
      avaliacoes.push({ fonte: "S99", veredito: "sustenta", motivo: "fonte inventada", trecho: "x" });
      const relacoes = usuario.relacoes.map((r) => ({ id: r.id, aplica: "sim", porque: "açúcar acima de 150 g/L", fontes: [usuario.fontes[0].id] }));
      return JSON.stringify({ avaliacoes, relacoes, sintese: "Bem sustentado." });
    }
  };
  return { fetch: fetchFalso, chamadas };
}

const SEMENTES = () => [
  { id: "00000000-0000-4000-8000-0000000000a1", chave_externa: "F187", nivel: "artigo", titulo: "A novel strategy for very high gravity fermentation", ano: 2012, periodico: "PLoS One", doi: "10.1371/journal.pone.0031235", pmcid: "PMC1", texto_aberto: true, licenca: "CC BY", chaves: ["fen.estresse-osmotico"], status: "semente" },
  { id: "00000000-0000-4000-8000-0000000000a2", chave_externa: "F188", nivel: "artigo", titulo: "Improvement of Brazilian bioethanol production", ano: 2018, periodico: "Fungal Biol", doi: "10.1016/j.funbio.2017.12.006", texto_aberto: false, resumo: "Brazilian ethanol is produced in fed-batch with high cell density and 18% to 22% total sugars by wild strains CAT-1 and PE-2.", chaves: ["sub.sacarose"], status: "semente" }
];

const pedido = (extra = {}) => ({
  modo: "julgar", analiseId: "11111111-2222-4333-8444-555555555555", procedimento: "etanol",
  contexto: { especie: "Saccharomyces cerevisiae", substrato: "caldo de cana", faixaSubstrato: "150–200 g/L", faixaTemperatura: "32–36 °C" },
  candidatas: ["F187", "F188"],
  afirmacao: { id: "etanol.rel.glicose-osmotico", tipo: "relacao", texto: "Açúcar inicial alto aumenta o estresse osmótico sobre a levedura.", chaves: ["fen.estresse-osmotico"], termos: ["osmotic stress", "very high gravity"],
    relacoes: [{ id: "glicose-estresse-osmotico", texto: "açúcar ↑ → estresse osmótico ↑", estado: "vale", condicao: "acucarInicial 180 > 150" }] },
  ...extra
});

const deps = (banco, rede, env = {}) => ({ fetch: rede.fetch, banco, env: { OPENROUTER_API_KEY: "teste", ...env }, agora: () => Date.now() });

/* ---------- testes ---------- */
teste("normalizar trata aspas, hífen invisível e espaços", () => {
  igual(normalizar("“Osmotic”  stress­ es"), '"osmotic" stress es');
  verdade(contemTrecho("The viability of Saccharomyces cerevisiae dropped to 60% after 24 h.", "viability of  Saccharomyces cerevisiae dropped"));
  verdade(contemTrecho("A fermen- tation was slow", "fermentation was slow"));
});
teste("trecho inexistente ou fora de ordem é recusado", () => {
  verdade(!contemTrecho("alpha beta gamma delta", "beta alfa"));
  verdade(contemTrecho("one two three four five six seven", "one two three … five six seven"));
  verdade(!contemTrecho("one two three four five six seven", "five six seven … one two three"));
  // palavras soltas costuradas por reticências não passam
  verdade(!contemTrecho("one two three four five six seven", "one … four … seven"));
  igual(contarPalavras(" a b  c "), 3);
});
teste("chamadas de referência numéricas não atrapalham a conferência", () => {
  verdade(contemTrecho("Growth was inhibited [12] at 8 mg/L of gentamicin [3, 4].", "Growth was inhibited at 8 mg/L of gentamicin."));
  verdade(contemTrecho("as reported previously [5–7], magnesium antagonized", "as reported previously, magnesium antagonized"));
});
const frase = (n, k) => Array.from({ length: n }, (_, i) => "w" + k + "x" + i).join(" ") + ".";
teste("limitarTrecho corta no fim de uma frase, e o começo continua literal", () => {
  const longo = [frase(30, 1), frase(25, 2), frase(30, 3)].join(" ");
  const c = limitarTrecho(longo, 60);
  verdade(contarPalavras(c) <= 60 && c.endsWith("."), c);
  verdade(longo.startsWith(c));
  igual(limitarTrecho("curto e direto.", 60), "curto e direto.");
});
teste("validarJuiz: parágrafo inteiro em texto aberto; só frases em resumo", () => {
  const paragrafo = [frase(40, 1), frase(40, 2), frase(40, 3)].join(" ");
  const aberto = { S1: { trechos: [{ secao: "Results", texto: "Intro. " + paragrafo + " Fim." }], origemTexto: "passagem", aberto: true } };
  const v1 = validarJuiz(JSON.stringify({ avaliacoes: [{ fonte: "S1", veredito: "sustenta", motivo: "m", trecho: paragrafo }] }), aberto, []);
  igual(v1.avaliacoes[0].trecho, paragrafo); verdade(v1.avaliacoes[0].trecho_verificado);
  const resumo = { S1: { trechos: [{ secao: "Abstract", texto: paragrafo }], origemTexto: "resumo", aberto: false } };
  const v2 = validarJuiz(JSON.stringify({ avaliacoes: [{ fonte: "S1", veredito: "sustenta", motivo: "m", trecho: paragrafo }] }), resumo, []);
  verdade(contarPalavras(v2.avaliacoes[0].trecho) <= CITACAO.frases, v2.avaliacoes[0].trecho);
  verdade(v2.avaliacoes[0].trecho_verificado);
  verdade(v2.problemas.some((p) => /encurtado/.test(p)), v2.problemas.join(" | "));
});
teste("prompt: números do experimento não reprovam; citação conforme a licença", () => {
  const a = { tipo: "interpretacao", texto: "CIM: menor concentração sem crescimento visível: 8 µg/mL." };
  const f = (id, aberto) => ({ id, titulo: "t", origemTexto: aberto ? "passagem" : "resumo", aberto, trechos: [] });
  const m = mensagensJuiz(a, { procedimento: "cim" }, [], [f("S1", true), f("S2", false)]);
  verdade(/NUNCA é motivo para reprovar/.test(m[0].content));
  verdade(/passagem PRECISA/.test(m[0].content) && /nunca uma frase genérica/.test(m[0].content));
  const fontes = JSON.parse(m[1].content).fontes;
  igual(fontes[0].citacao_permitida, "paragrafo"); igual(fontes[1].citacao_permitida, "frases");
  verdade(/nunca é a fonte repetir esses números/.test(mensagensSintese(a, {}, [], [])[0].content));
});
teste("semelhança de títulos", () => {
  verdade(semelhancaTitulo("Yeast osmotic stress in ethanol fermentation", "Yeast osmotic stress in ethanol fermentation.") > 0.9);
  verdade(semelhancaTitulo("Yeast osmotic stress", "Plant tissue culture media") < 0.2);
});
teste("contexto: ordem das chaves não muda o hash; faixa muda", async () => {
  const a = await hashContexto({ procedimento: "etanol", especie: "S. cerevisiae", faixaSubstrato: "150–200 g/L" });
  const b = await hashContexto({ faixaSubstrato: "150–200 g/L", especie: "S. cerevisiae", procedimento: "etanol", lixo: "x" });
  const c = await hashContexto({ procedimento: "etanol", especie: "S. cerevisiae", faixaSubstrato: "50–100 g/L" });
  igual(a, b); verdade(a !== c);
  igual(canonico({ b: 1, a: [2, { d: 1, c: 0 }] }), '{"a":[2,{"c":0,"d":1}],"b":1}');
  igual(Object.keys(sanearContexto({ especie: "  S.  cerevisiae ", vazio: "" })).join(), "especie");
  verdade(rotuloContexto({ procedimento: "etanol", especie: "S. cerevisiae" }).includes("·"));
});
teste("XML de texto completo vira passagens com seção e licença", () => {
  const { passagens, licenca } = passagensDoXml(XML);
  verdade(passagens.length >= 4, "passagens: " + passagens.length);
  igual(passagens[0].secao, "Abstract");
  verdade(passagens.some((p) => p.secao === "Discussion"));
  verdade(/Creative Commons/.test(licenca));
  const rel = passagensRelevantes(passagens, ["viability glucose osmotic"], 2);
  igual(rel.length, 2);
});
teste("consulta do Europe PMC limpa os termos", () => {
  const q = montarConsulta(['osmotic "stress"', "x"], "Saccharomyces cerevisiae");
  verdade(q.includes('TITLE:"osmotic stress"') && q.includes('"Saccharomyces cerevisiae"') && !q.includes('"x"'));
});
teste("busca por DOI mantém o DOI inteiro (barra e parênteses)", () => {
  igual(consultaIdentificador({ doi: "10.1128/aem.60.5.1519-1524.1994" }), 'DOI:"10.1128/aem.60.5.1519-1524.1994"');
  igual(consultaIdentificador({ doi: "10.1016/s0300-5712(00)00039-7" }), 'DOI:"10.1016/s0300-5712(00)00039-7"');
  igual(consultaIdentificador({ pmid: "8017935" }), "EXT_ID:8017935 AND SRC:MED");
  igual(consultaIdentificador({ pmid: "abc" }), null);
});
teste("validarTriagem descarta ids estranhos e limita a nota", () => {
  const v = validarTriagem('{"notas":[{"id":"S1","relevancia":7},{"id":"S9","relevancia":3}]}', ["S1", "S2"]);
  igual(v.notas.length, 1); igual(v.notas[0].relevancia, 3);
});
teste("validarJuiz: fonte inventada sai; trecho falso rebaixa para em parte", () => {
  const textos = { S1: { trechos: [{ secao: "Results", texto: "At 300 g/L glucose the viability dropped to 60%." }], origemTexto: "texto_completo" } };
  const v = validarJuiz(JSON.stringify({ avaliacoes: [
    { fonte: "S1", veredito: "sustenta", motivo: "m", trecho: "viability dropped to 70% in all conditions" },
    { fonte: "S7", veredito: "sustenta", motivo: "m", trecho: "x" }] }), textos, []);
  igual(v.avaliacoes.length, 1);
  igual(v.avaliacoes[0].veredito, "sustenta_em_parte");
  igual(v.avaliacoes[0].trecho_verificado, false);
  const ok = validarJuiz(JSON.stringify({ avaliacoes: [{ fonte: "S1", veredito: "sustenta", motivo: "m", trecho: "At 300 g/L glucose the viability dropped" }] }), textos, []);
  igual(ok.avaliacoes[0].veredito, "sustenta");
  verdade(ok.avaliacoes[0].trecho_verificado);
});
teste("validarJuiz: trecho também em 'não sustenta'; sem trecho vira aviso", () => {
  const textos = { S1: { trechos: [{ secao: "Results", texto: "At 300 g/L glucose the viability dropped to 60%." }], origemTexto: "texto_completo" } };
  const com = validarJuiz(JSON.stringify({ avaliacoes: [{ fonte: "S1", veredito: "nao_sustenta", motivo: "m", trecho: "At 300 g/L glucose the viability dropped" }] }), textos, []);
  verdade(com.avaliacoes[0].trecho_verificado); igual(com.avaliacoes[0].veredito, "nao_sustenta");
  const sem = validarJuiz(JSON.stringify({ avaliacoes: [{ fonte: "S1", veredito: "nao_sustenta", motivo: "m", trecho: "" }] }), textos, []);
  verdade(sem.problemas.some((p) => /não citou trecho/.test(p)), sem.problemas.join(" | "));
});
teste("julgar: veredictos gravados, fonte nova pendente de curadoria, histórico", async () => {
  const banco = bancoFalso({ fontes: SEMENTES() }), rede = redeFalsa({ trechoInventado: true });
  const r = await julgar(deps(banco, rede), pedido(), "1.2.3.4");
  igual(r.veredictos.length, 3, "veredictos");
  verdade(r.veredictos.every((v) => v.contexto.faixaSubstrato === "150–200 g/L"), "contexto exato gravado");
  const rebaixado = r.veredictos.find((v) => !v.trecho_verificado);
  verdade(rebaixado && rebaixado.veredito === "sustenta_em_parte", "trecho inventado rebaixa");
  const nova = banco.tabelas.fontes.find((f) => f.chave_externa === "doi:10.9999/nova.1");
  igual(nova.status, "aprovada_juiz_pendente");
  verdade(nova.doi_verificado_em, "DOI conferido no Crossref");
  igual(banco.tabelas.propostas.length, 1);
  verdade(banco.tabelas.passagens.length >= 4, "passagens abertas guardadas");
  verdade(banco.tabelas.historico.filter((h) => h.papel === "julgada").length === 3);
  igual(r.relacoes[0].aplica, "sim");
  verdade(r.custo > 0);
});
teste("julgar de novo no mesmo contexto vem do cache, sem chamar o modelo", async () => {
  const banco = bancoFalso({ fontes: SEMENTES() }), rede = redeFalsa();
  await julgar(deps(banco, rede), pedido(), "1.2.3.4");
  const antes = rede.chamadas.filter((u) => u.includes("openrouter")).length;
  const r = await julgar(deps(banco, rede), pedido(), "1.2.3.4");
  verdade(r.doCache);
  igual(rede.chamadas.filter((u) => u.includes("openrouter")).length, antes);
  igual(banco.tabelas.historico.filter((h) => h.papel === "cache").length, r.veredictos.length);
});
teste("consultar separa este contexto de outros contextos", async () => {
  const banco = bancoFalso({ fontes: SEMENTES() }), rede = redeFalsa();
  await julgar(deps(banco, rede), pedido(), "1.2.3.4");
  const outro = { ...pedido(), modo: "consultar", contexto: { especie: "Saccharomyces cerevisiae", faixaSubstrato: "20–50 g/L" }, afirmacoes: [{ id: "etanol.rel.glicose-osmotico", texto: "x" }] };
  const r = await consultar(deps(banco, rede), outro);
  const g = r.porAfirmacao["etanol.rel.glicose-osmotico"];
  igual(g.este.length, 0); verdade(g.outros.length >= 2, "outros contextos");
  const mesmo = await consultar(deps(banco, rede), { ...pedido(), modo: "consultar", afirmacoes: [{ id: "etanol.rel.glicose-osmotico", texto: "x" }] });
  verdade(mesmo.porAfirmacao["etanol.rel.glicose-osmotico"].este.length >= 2);
});
teste("DOI que não existe no Crossref: fonte nova descartada", async () => {
  const banco = bancoFalso({ fontes: SEMENTES() }), rede = redeFalsa({ crossref404: true });
  const r = await julgar(deps(banco, rede), pedido(), "1.2.3.4");
  igual(banco.tabelas.fontes.length, 2, "nenhuma fonte nova");
  verdade(r.problemas.some((p) => /Crossref/.test(p)));
});
teste("limite por computador e orçamento diário", async () => {
  const banco = bancoFalso({ fontes: SEMENTES() }), rede = redeFalsa();
  await julgar(deps(banco, rede, { JUIZ_LIMITE_IP: "1" }), pedido(), "9.9.9.9");
  let erro = null;
  try { await julgar(deps(banco, rede, { JUIZ_LIMITE_IP: "1" }), pedido({ afirmacao: { ...pedido().afirmacao, id: "etanol.rel.outra" } }), "9.9.9.9"); } catch (e) { erro = e; }
  verdade(erro instanceof ErroJuiz && erro.codigo === "limite", "limite");
  erro = null;
  try { await julgar(deps(banco, rede, { JUIZ_ORCAMENTO_DIA: "0.001" }), pedido({ afirmacao: { ...pedido().afirmacao, id: "etanol.rel.mais" } }), "8.8.8.8"); } catch (e) { erro = e; }
  verdade(erro && erro.codigo === "pausado", "pausado");
});
teste("juiz sem JSON válido vira erro claro, nada gravado", async () => {
  const banco = bancoFalso({ fontes: SEMENTES() }), rede = redeFalsa({ juizQuebrado: true });
  let erro = null;
  try { await julgar(deps(banco, rede), pedido(), "1.1.1.1"); } catch (e) { erro = e; }
  verdade(erro && erro.codigo === "modelo");
  igual(banco.tabelas.veredictos.length, 0);
});
teste("modelo fora do ar ou no limite: o próximo da lista assume", async () => {
  const banco = bancoFalso({ fontes: SEMENTES() }), rede = redeFalsa({ modelosFora: ["gratis/a:free"] });
  const r = await julgar(deps(banco, rede, { JUIZ_MODELO_FORTE: "gratis/a:free, gratis/b:free" }), pedido(), "2.2.2.2");
  igual(r.modelos.juiz, "gratis/b:free");
  verdade(r.veredictos.length > 0);
  verdade(r.problemas.some((p) => /gratis\/a:free/.test(p) && /429/.test(p)), r.problemas.join(" | "));
});
teste("modo econômico (sem triagem): 3 sementes e 1 fonte nova, sem chamar a triagem", async () => {
  const muitas = SEMENTES().concat([3, 4, 5, 6].map((n) => ({ ...SEMENTES()[1], id: "00000000-0000-4000-8000-0000000000b" + n, chave_externa: "F" + (300 + n), doi: "10.0/x" + n })));
  const banco = bancoFalso({ fontes: muitas }), rede = redeFalsa();
  const r = await julgar(deps(banco, rede, { JUIZ_SEM_TRIAGEM: "1", JUIZ_MODELO_TRIAGEM: "triagem/x" }), pedido({ candidatas: ["F187", "F188", "F303", "F304", "F305", "F306"] }), "3.3.3.3");
  verdade(!rede.chamadas.includes("modelo:triagem/x"), "triagem chamada");
  igual(r.veredictos.length, 4);
  verdade(r.veredictos.some((v) => v.fonte.chave_externa === "doi:10.9999/nova.1"), "fonte nova julgada");
  verdade(!r.problemas.some((p) => /histórico/.test(p)), "histórico: " + r.problemas.join(" | "));
  igual(banco.tabelas.historico.filter((h) => h.papel === "descartada_triagem").length, 3, "descartadas no histórico");
});
teste("Gemini direto: chama o Google com a chave própria, ignora o raciocínio, custo zero", async () => {
  const banco = bancoFalso({ fontes: SEMENTES() }), rede = redeFalsa();
  const r = await julgar(deps(banco, rede, { JUIZ_MODELO_FORTE: "gemini-4-hydrogen", GEMINI_API_KEY: "chave-g" }), pedido(), "5.5.5.5");
  igual(r.modelos.juiz, "gemini-4-hydrogen");
  verdade(r.veredictos.length >= 2, "veredictos: " + r.veredictos.length);
  verdade(rede.chamadas.includes("chave-gemini:chave-g"), "chave do Google não enviada");
  verdade(!rede.chamadas.some((u) => u.includes("openrouter")), "não devia chamar o OpenRouter");
  igual(r.custo, 0);
});
teste("Gemini sem chave ou no limite: o próximo da lista assume", async () => {
  const semChave = await julgar(deps(bancoFalso({ fontes: SEMENTES() }), redeFalsa(), { JUIZ_MODELO_FORTE: "gemini-4-hydrogen, gratis/b:free" }), pedido(), "6.6.6.6");
  igual(semChave.modelos.juiz, "gratis/b:free");
  verdade(semChave.problemas.some((p) => /GEMINI_API_KEY/.test(p)), semChave.problemas.join(" | "));
  const rede = redeFalsa({ modelosFora: ["gemini-4-hydrogen"] });
  const noLimite = await julgar(deps(bancoFalso({ fontes: SEMENTES() }), rede, { JUIZ_MODELO_FORTE: "gemini-4-hydrogen,gemini-3.8-flash", GEMINI_API_KEY: "chave-g" }), pedido(), "7.7.7.7");
  igual(noLimite.modelos.juiz, "gemini-3.8-flash");
  verdade(noLimite.problemas.some((p) => /429/.test(p) && /RESOURCE_EXHAUSTED/.test(p)), noLimite.problemas.join(" | "));
});
teste("Gemini com resposta cortada no limite: o próximo modelo assume", async () => {
  const rede = redeFalsa({ cortados: ["gemini-4-hydrogen"] });
  const r = await julgar(deps(bancoFalso({ fontes: SEMENTES() }), rede, { JUIZ_MODELO_FORTE: "gemini-4-hydrogen,gemini-3.8-flash", GEMINI_API_KEY: "chave-g" }), pedido(), "9.9.9.9");
  igual(r.modelos.juiz, "gemini-3.8-flash");
  verdade(r.problemas.some((p) => /MAX_TOKENS/.test(p)), r.problemas.join(" | "));
});
teste("Gemini que recusa o nível de raciocínio: tenta de novo sem ele", async () => {
  const rede = redeFalsa({ semNivelRaciocinio: true });
  const r = await julgar(deps(bancoFalso({ fontes: SEMENTES() }), rede, { JUIZ_MODELO_FORTE: "gemini-3.8-flash", GEMINI_API_KEY: "chave-g" }), pedido(), "8.8.8.8");
  igual(r.modelos.juiz, "gemini-3.8-flash");
  // cada chamada lógica vira duas: a recusada (com nível de raciocínio) e a repetida sem ele
  const n = rede.chamadas.filter((u) => u === "modelo:gemini-3.8-flash").length;
  verdade(n >= 2 && n % 2 === 0, "chamadas: " + n);
});
teste("resposta com raciocínio e bloco de código ainda é lida", async () => {
  const banco = bancoFalso({ fontes: SEMENTES() }), rede = redeFalsa({ comRaciocinio: true });
  const r = await julgar(deps(banco, rede), pedido(), "4.4.4.4");
  verdade(r.veredictos.length >= 2);
});
teste("pedido malformado é recusado", async () => {
  let erro = null;
  try { await julgar(deps(bancoFalso(), redeFalsa()), { modo: "julgar", analiseId: "x" }, "1"); } catch (e) { erro = e; }
  verdade(erro && erro.codigo === "pedido");
});

/* ---------- de ponta a ponta: cliente do app (js/juiz.js) + função juiz, rede falsa ---------- */
import { createRequire } from "node:module";
const requerer = createRequire(import.meta.url);
teste("ponta a ponta: análise de etanol julgada aos poucos, suporte aplicado às opções", async () => {
  const B = requerer("../ferramentas/carregar.js")();
  B.CONFIG = { bancoUrl: "https://exemplo.supabase.co", bancoChavePublica: "sb_publishable_teste" };
  // sementes do banco falso = fichas reais da biblioteca
  const fontes = B.FICHAS.map((f, i) => ({ id: "00000000-0000-4000-9000-" + String(i).padStart(12, "0"), chave_externa: f.id, nivel: "artigo", titulo: f.titulo, ano: f.ano, periodico: f.periodico, doi: f.doi || null, pmcid: f.pmcid || null, texto_aberto: !!f.pmcid, licenca: f.pmcid ? "CC BY" : null, resumo: (f.trecho ? f.trecho + ". " : "") + "Study summary for testing purposes with enough words to quote.", chaves: f.chaves, status: "semente" }));
  const banco = bancoFalso({ fontes }), rede = redeFalsa();
  const d = deps(banco, rede);
  const vistos = [];
  B.juiz.fetch = async (url, init) => {
    vistos.push(JSON.parse(init.body).modo);
    const corpo = JSON.parse(init.body);
    try {
      const r = corpo.modo === "consultar" ? await consultar(d, corpo) : await julgar(d, corpo, "5.5.5.5");
      return { ok: true, status: 200, json: async () => r };
    } catch (e) { return { ok: false, status: 400, json: async () => ({ erro: e.message, codigo: e.codigo }) }; }
  };
  const P = B.PROCEDIMENTOS.etanol;
  const u = B.executar({ procedimento: "etanol", texto: P.exemplo, campos: {}, contexto: { objetivo: "produtividade" }, organismo: "Saccharomyces cerevisiae", substrato: "caldo de cana", condicoes: { temperatura: "36" } });
  B.juiz.preparar(u);
  const atualizacoes = [];
  await B.juiz.julgarAnalise(u, (j, item) => { if (item) atualizacoes.push(item.estado); });
  igual(vistos[0], "consultar");
  igual(u.juiz.estado, "pronto");
  verdade(u.juiz.afirmacoes.every((i) => i.estado === "pronto"), u.juiz.afirmacoes.map((i) => i.a.id + ":" + i.estado + ":" + i.erro).join(" | "));
  verdade(atualizacoes.includes("julgando") && atualizacoes.includes("pronto"), "atualização aos poucos");
  verdade(u.juiz.afirmacoes.some((i) => i.veredictos.some((v) => v.contexto.faixaTemperatura === "34–37 °C")), "contexto da temperatura");
  const mapa = B.juiz.suporteDasOpcoes(u.juiz);
  verdade(Object.keys(mapa).length >= 1, "suporte");
  B.aplicarSuporte(u, mapa);
  verdade(u.decisoes.opcoes.some((o) => o.suporte), "opções com suporte");
  // segunda análise igual: tudo do cache, sem novo julgamento
  const u2 = B.executar({ procedimento: "etanol", texto: P.exemplo, campos: {}, contexto: { objetivo: "produtividade" }, organismo: "Saccharomyces cerevisiae", substrato: "caldo de cana", condicoes: { temperatura: "36" } });
  vistos.length = 0;
  await B.juiz.julgarAnalise(u2);
  igual(vistos.join(), "consultar", "só consulta");
  verdade(u2.juiz.afirmacoes.every((i) => i.doCache));
});

teste("app: automático só consulta (sem IA); as novas esperam o botão e julgarNovas julga com tempo medido", async () => {
  const B = requerer("../ferramentas/carregar.js")();
  B.CONFIG = { bancoUrl: "https://exemplo.supabase.co", bancoChavePublica: "sb_publishable_teste" };
  const fontes = B.FICHAS.map((f, i) => ({ id: "00000000-0000-4000-9000-" + String(i).padStart(12, "0"), chave_externa: f.id, nivel: "artigo", titulo: f.titulo, ano: f.ano, periodico: f.periodico, doi: f.doi || null, pmcid: f.pmcid || null, texto_aberto: !!f.pmcid, licenca: f.pmcid ? "CC BY" : null, resumo: (f.trecho ? f.trecho + ". " : "") + "Study summary for testing purposes with enough words to quote.", chaves: f.chaves, status: "semente" }));
  const banco = bancoFalso({ fontes }), rede = redeFalsa();
  const d = deps(banco, rede);
  const vistos = [];
  B.juiz.fetch = async (url, init) => {
    const corpo = JSON.parse(init.body);
    vistos.push(corpo.modo);
    try {
      const r = corpo.modo === "consultar" ? await consultar(d, corpo) : corpo.modo === "situacao" ? { casaLigada: false, itens: {} } : await julgar(d, corpo, "6.6.6.6");
      return { ok: true, status: 200, json: async () => r };
    } catch (e) { return { ok: false, status: 400, json: async () => ({ erro: e.message, codigo: e.codigo }) }; }
  };
  const P = B.PROCEDIMENTOS.etanol;
  const u = B.executar({ procedimento: "etanol", texto: P.exemplo, campos: {}, contexto: { objetivo: "produtividade" }, organismo: "Saccharomyces cerevisiae", substrato: "caldo de cana", condicoes: { temperatura: "31" } });
  B.juiz.preparar(u);
  await B.juiz.julgarAnalise(u, () => {}, { soSemIA: true });
  igual(vistos.join(), "consultar", "o automático não julga");
  igual(u.juiz.estado, "espera");
  const c = B.juiz.contagem(u.juiz);
  verdade(c.espera === u.juiz.afirmacoes.length && c.espera > 0, "todas em espera: " + JSON.stringify(c));
  igual(await B.juiz.consultarCasa(), false);
  vistos.length = 0;
  await B.juiz.julgarNovas(u);
  verdade(vistos.length && vistos.every((m) => m === "julgar"), "só julgar: " + vistos.join());
  igual(u.juiz.estado, "pronto");
  verdade(u.juiz.afirmacoes.every((i) => i.estado === "pronto" && typeof i.tempoTotalMs === "number"), "tempo por afirmação");
  verdade(u.juiz.fim >= u.juiz.inicio, "relógio do juiz");
  igual(B.juiz.contagem(u.juiz).julgadas, u.juiz.afirmacoes.length);
});

teste("instância da função perto do fim: responde 'ocupado' na hora, sem gastar uso", async () => {
  const banco = bancoFalso({ fontes: SEMENTES() }), rede = redeFalsa();
  const d = { ...deps(banco, rede), fimDoWorker: Date.now() + 40000 };
  let erro = null;
  try { await julgar(d, pedido(), "10.10.10.10"); } catch (e) { erro = e; }
  igual(erro && erro.codigo, "ocupado");
  verdade(erro.tenteEmMs >= 40000 && erro.tenteEmMs <= 43000, "tenteEmMs " + erro.tenteEmMs);
  verdade(!rede.chamadas.some((u) => u.startsWith("modelo:")), "não devia chamar modelo");
});
teste("etapas: cada fonte numa chamada própria, depois uma síntese", async () => {
  const banco = bancoFalso({ fontes: SEMENTES() }), rede = redeFalsa();
  const r = await julgar(deps(banco, rede), pedido(), "11.11.11.11");
  const chamadasJuiz = rede.chamadas.filter((u) => u.startsWith("modelo:")).length;
  igual(chamadasJuiz, r.veredictos.length + 1, "uma por fonte + síntese");
  verdade(rede.chamadas.includes("sintese"));
  igual(r.relacoes[0].porque, "as fontes concordam acima de 150 g/L");
  igual(r.sintese, "Síntese do conjunto.");
  igual(r.onde, "funcao");
});
teste("síntese que falha: relações juntadas das opiniões de cada fonte", async () => {
  const r = await julgar(deps(bancoFalso({ fontes: SEMENTES() }), redeFalsa({ sinteseQuebrada: true })), pedido(), "12.12.12.12");
  igual(r.relacoes[0].aplica, "sim");
  verdade(/Síntese automática/.test(r.sintese), r.sintese);
  const div = juntarRelacoes([{ av: { fonte: "S1" }, relacoes: [{ id: "x", aplica: "sim", porque: "a" }] }, { av: { fonte: "S2" }, relacoes: [{ id: "x", aplica: "nao", porque: "b" }] }], ["x"]);
  igual(div[0].aplica, "indeterminada"); verdade(/divergem/.test(div[0].porque));
});
teste("computador de casa ligado: o pedido vai para a fila e a casa julga com o perfil profundo", async () => {
  const banco = bancoFalso({ fontes: SEMENTES(), juiz_casa: [{ id: 1, ultimo_sinal: new Date().toISOString() }] }), rede = redeFalsa();
  const r = await julgar(deps(banco, rede), pedido(), "13.13.13.13");
  verdade(r.fila && r.onde === "casa", JSON.stringify(r));
  verdade(!rede.chamadas.some((u) => u.startsWith("modelo:")), "a função não devia chamar modelo");
  const fila = banco.tabelas.fila_juiz[0];
  igual(fila.status, "pendente");
  // o computador de casa pega o pedido e julga
  const daCasa = await julgar({ ...deps(banco, rede), perfil: PERFIS.casa }, fila.pedido, null);
  igual(daCasa.onde, "casa");
  verdade(daCasa.veredictos.length >= 2);
  verdade(rede.chamadas.some((u) => u === "modelo:anthropic/claude-sonnet-5.5"));
  fila.status = "pronto"; fila.resultado = daCasa;
  const s = await situacao(deps(banco, rede), { ids: [fila.id] });
  igual(s.itens[fila.id].status, "pronto");
  igual(s.itens[fila.id].resultado.veredictos.length, daCasa.veredictos.length);
  // pedido "semCasa" (a casa caiu): a função julga ela mesma
  const r2 = await julgar(deps(banco, rede), pedido({ semCasa: true, forcar: true }), "13.13.13.13");
  verdade(!r2.fila && r2.veredictos.length >= 2);
});
teste("casa desligada com pedido parado: situacao marca 'expirado'", async () => {
  const antigo = new Date(Date.now() - 120000).toISOString();
  const banco = bancoFalso({ juiz_casa: [{ id: 1, ultimo_sinal: antigo }], fila_juiz: [{ id: "00000000-0000-4000-8000-00000000f001", status: "pendente", pedido: {}, criado_em: antigo, atualizado_em: antigo }] });
  const s = await situacao(deps(banco, redeFalsa()), { ids: ["00000000-0000-4000-8000-00000000f001"] });
  igual(s.casaLigada, false);
  igual(s.itens["00000000-0000-4000-8000-00000000f001"].status, "expirado");
  igual(banco.tabelas.fila_juiz[0].status, "expirado");
});
teste("texto que falha uma vez: o juiz tenta de novo; falha que persiste vira problema com o motivo", async () => {
  const r = await julgar({ ...deps(bancoFalso({ fontes: SEMENTES() }), redeFalsa({ falhasTexto: 1 })), esperaTextoMs: 0 }, pedido(), "14.14.14.14");
  verdade(r.veredictos.some((v) => v.fonte.chave_externa === "F187"), "F187 julgada na segunda tentativa");
  verdade(!r.problemas.some((p) => /sem texto/.test(p)), r.problemas.join(" | "));
  const r2 = await julgar({ ...deps(bancoFalso({ fontes: SEMENTES() }), redeFalsa({ falhasTexto: 99 })), esperaTextoMs: 0 }, pedido(), "15.15.15.15");
  verdade(r2.problemas.some((p) => /S1: sem texto \(texto completo: /.test(p)), r2.problemas.join(" | "));
});
teste("cliente: função ocupada → espera o tempo pedido e tenta de novo", async () => {
  const B = requerer("../ferramentas/carregar.js")();
  B.CONFIG = { bancoUrl: "https://exemplo.supabase.co", bancoChavePublica: "sb_publishable_teste" };
  const P = B.PROCEDIMENTOS.etanol;
  const u = B.executar({ procedimento: "etanol", texto: P.exemplo, campos: {}, contexto: {}, organismo: "Saccharomyces cerevisiae", substrato: "caldo de cana", condicoes: {} });
  B.juiz.preparar(u);
  let n = 0;
  B.juiz.fetch = async () => (++n === 1
    ? { ok: false, status: 503, json: async () => ({ erro: "ocupada", codigo: "ocupado", tenteEmMs: 5 }) }
    : { ok: true, status: 200, json: async () => ({ veredictos: [], relacoes: [], sintese: "ok" }) });
  const item = u.juiz.afirmacoes[0];
  await B.juiz.tentarDeNovo(u, item.a.id, () => {}, false);
  igual(n, 2);
  igual(item.estado, "pronto");
});

teste("cliente: julgamento na casa acompanhado até ficar pronto; casa que cai volta para a função", async () => {
  const B = requerer("../ferramentas/carregar.js")();
  B.CONFIG = { bancoUrl: "https://exemplo.supabase.co", bancoChavePublica: "sb_publishable_teste" };
  B.juiz.esperaCasaMs = 5;
  const P = B.PROCEDIMENTOS.etanol;
  const u = B.executar({ procedimento: "etanol", texto: P.exemplo, campos: {}, contexto: {}, organismo: "Saccharomyces cerevisiae", substrato: "caldo de cana", condicoes: {} });
  B.juiz.preparar(u);
  const pronto = { veredictos: [{ hash: "h", veredito: "sustenta" }], relacoes: [], sintese: "da casa", onde: "casa", modelos: { juiz: "gemini-4-hydrogen" } };
  let situacoes = 0, corpos = [];
  B.juiz.fetch = async (url, init) => {
    const c = JSON.parse(init.body); corpos.push(c);
    if (c.modo === "julgar") return { ok: true, status: 200, json: async () => (c.semCasa ? { veredictos: [], relacoes: [], sintese: "da função", onde: "funcao" } : { fila: "00000000-0000-4000-8000-0000000000f1", onde: "casa" }) };
    situacoes++;
    const status = situacoes === 1 ? "processando" : "pronto";
    return { ok: true, status: 200, json: async () => ({ casaLigada: true, itens: { "00000000-0000-4000-8000-0000000000f1": { status, resultado: status === "pronto" ? pronto : null } } }) };
  };
  const estados = [];
  const item = u.juiz.afirmacoes[0];
  await B.juiz.tentarDeNovo(u, item.a.id, (j, i) => { if (i) estados.push(i.situacaoCasa); }, false);
  igual(item.estado, "pronto"); igual(item.sintese, "da casa"); igual(item.onde, "casa");
  verdade(estados.includes("processando"), estados.join());
  // casa desligou: pedido expirado → julga de novo pela função, com semCasa
  const item2 = u.juiz.afirmacoes[1];
  B.juiz.fetch = async (url, init) => {
    const c = JSON.parse(init.body);
    if (c.modo === "julgar") return { ok: true, status: 200, json: async () => (c.semCasa ? { veredictos: [], relacoes: [], sintese: "da função", onde: "funcao" } : { fila: "00000000-0000-4000-8000-0000000000f2", onde: "casa" }) };
    return { ok: true, status: 200, json: async () => ({ casaLigada: false, itens: { "00000000-0000-4000-8000-0000000000f2": { status: "expirado" } } }) };
  };
  await B.juiz.tentarDeNovo(u, item2.a.id, () => {}, false);
  igual(item2.estado, "pronto"); igual(item2.sintese, "da função"); igual(item2.onde, "funcao");
});

teste("cliente: 'julgar de novo' que falha (cota) mantém o veredicto anterior na tela, com aviso", async () => {
  const B = requerer("../ferramentas/carregar.js")();
  B.CONFIG = { bancoUrl: "https://exemplo.supabase.co", bancoChavePublica: "sb_publishable_teste" };
  const P = B.PROCEDIMENTOS.etanol;
  const u = B.executar({ procedimento: "etanol", texto: P.exemplo, campos: {}, contexto: {}, organismo: "Saccharomyces cerevisiae", substrato: "caldo de cana", condicoes: {} });
  B.juiz.preparar(u);
  const ok = (sintese) => async () => ({ ok: true, status: 200, json: async () => ({ veredictos: [{ hash: "h-" + sintese, veredito: "sustenta" }], relacoes: [], sintese, onde: "funcao", modelos: { juiz: "m" } }) });
  const item = u.juiz.afirmacoes[0];
  B.juiz.fetch = ok("primeiro");
  await B.juiz.tentarDeNovo(u, item.a.id, () => {}, false);
  igual(item.sintese, "primeiro");
  B.juiz.fetch = async () => ({ ok: false, status: 429, json: async () => ({ erro: "cota gratuita do dia esgotada", codigo: "cota" }) });
  const estados = [];
  await B.juiz.tentarDeNovo(u, item.a.id, (j, i) => { if (i) estados.push(i.estado); }, true);
  igual(estados.join(), "julgando,pronto");
  igual(item.estado, "pronto"); igual(item.sintese, "primeiro"); igual(item.veredictos[0].hash, "h-primeiro"); igual(item.onde, "funcao");
  verdade(/não concluiu \(cota gratuita do dia esgotada\)\. Continua valendo/.test(item.aviso), item.aviso);
  // afirmação que nunca foi julgada: fica em erro, com "Tentar de novo"
  const item2 = u.juiz.afirmacoes[1];
  await B.juiz.tentarDeNovo(u, item2.a.id, () => {}, false);
  igual(item2.estado, "erro"); igual(item2.codigoErro, "cota");
  // o julgamento seguinte que conclui substitui o veredicto e apaga o aviso
  B.juiz.fetch = ok("segundo");
  await B.juiz.tentarDeNovo(u, item.a.id, () => {}, true);
  igual(item.sintese, "segundo"); igual(item.aviso, ""); igual(item.anterior, null);
});

teste("cliente: juiz fora do ar → veredictos salvos no app, só para o mesmo procedimento e contexto", async () => {
  // o snapshot é gerado com os mesmos pedidos do pré-julgamento (ferramentas/salvar-veredictos.mjs)
  const ped = pedidosDoExemplo(carregarApp(), "micropropagacao");
  const contexto = ped.contexto, primeira = ped.pedidos[0].afirmacao.id;
  const invertido = Object.keys(contexto).reverse().reduce((o, k) => (o[k] = contexto[k], o), {});
  const salvos = (ctx) => ({ geradoEm: "2026-11-25T03:00:00.000Z", versaoPrompt: "juiz-2026-11-v4", analises: [{ procedimento: ped.pedidos[0].procedimento, contexto: ctx, porAfirmacao: { [primeira]: [{ hash: "s1", veredito: "sustenta", trecho_verificado: true }] } }] });
  // a análise do exemplo como o app faz, com a rede fora do ar
  const analisar = async (ctx) => {
    const B = carregarApp();
    B.VEREDICTOS_SALVOS = salvos(ctx);
    B.juiz.fetch = async () => { throw new TypeError("Failed to fetch"); };
    const u = B.executar(entradaDoExemplo(B, "micropropagacao"));
    B.juiz.preparar(u);
    await B.juiz.julgarAnalise(u);
    return u;
  };
  // mesma chave em outra ordem continua valendo
  const u = await analisar(invertido);
  igual(u.juiz.estado, "salvo", u.juiz.motivo);
  verdade(/sem conexão com a função juiz/.test(u.juiz.motivo), u.juiz.motivo);
  igual(u.juiz.salvoEm, "2026-11-25T03:00:00.000Z");
  const i0 = u.juiz.afirmacoes.find((i) => i.a.id === primeira);
  igual(i0.estado, "pronto"); verdade(i0.doSalvo); igual(i0.veredictos[0].hash, "s1");
  verdade(u.juiz.afirmacoes.filter((i) => i.a.id !== primeira).every((i) => i.estado === "indisponivel"));
  // outro contexto (outra finalidade): nada salvo vale, o juiz fica indisponível
  const u2 = await analisar({ ...contexto, finalidade: "outra finalidade" });
  igual(u2.juiz.estado, "indisponivel");
  verdade(u2.juiz.afirmacoes.every((i) => i.estado === "indisponivel" && !i.doSalvo));
});

teste("salvar-veredictos: consulta só o cache, com a chave pública, e o arquivo gerado é o que o app lê", async () => {
  const cfg = lerConfig(readFileSync(new URL("../js/config.js", import.meta.url), "utf8"));
  verdade(/^sb_publishable_/.test(cfg.chave), "só a chave pública");
  const corpos = [];
  const fetch = async (url, init) => {
    const c = JSON.parse(init.body); corpos.push({ url, c, auth: init.headers.Authorization });
    const porAfirmacao = {};
    c.afirmacoes.forEach((a, k) => { porAfirmacao[a.id] = { este: k === 0 ? [] : [{ hash: "v" + k, veredito: "sustenta", fonte: { titulo: "T" } }], outros: [] }; });
    return { ok: true, status: 200, json: async () => ({ versaoPrompt: "juiz-2026-11-v4", porAfirmacao }) };
  };
  const { dados, resumo } = await salvarVeredictos({ B: carregarApp(), ids: ["micropropagacao"], cfg, fetch, agora: () => Date.parse("2026-11-25T03:00:00Z") });
  igual(corpos.length, 1); igual(corpos[0].c.modo, "consultar");
  verdade(corpos[0].url.endsWith("/functions/v1/juiz")); igual(corpos[0].auth, "Bearer " + cfg.chave);
  igual(dados.versaoPrompt, "juiz-2026-11-v4");
  igual(resumo[0].julgadas, resumo[0].total - 1); igual(resumo[0].faltam.length, 1);
  // o arquivo, carregado como no navegador, serve à análise do mesmo exemplo
  const janela = { BioInsight: {} };
  new Function("window", arquivo(dados))(janela);
  const B = carregarApp();
  B.VEREDICTOS_SALVOS = janela.BioInsight.VEREDICTOS_SALVOS;
  const u = B.executar(entradaDoExemplo(B, "micropropagacao"));
  B.juiz.preparar(u);
  const s = B.juiz.salvosDe(u);
  verdade(s && Object.keys(s.porAfirmacao).length === resumo[0].julgadas, "o app acha os veredictos salvos");
  igual(s.geradoEm, "2026-11-25T03:00:00.000Z");
});

teste("cópia limpa: sem .env, sem .claude, sem textos completos; nenhuma chave secreta no que vai para o GitHub", () => {
  ["programa-casa/.env", ".env", "supabase/.env.local", ".claude/settings.local.json", "graphify-out/graph.json", "programa-casa/biblioteca/textos/a.txt",
    "supabase/semente/02-passagens-1.sql", "docs/Projeto BioInsight.docx", "PLANO.md", "programa-casa/node_modules/x/index.js", "copia.zip"]
    .forEach((p) => verdade(!entra(p), "devia ficar de fora: " + p));
  ["index.html", "js/app.js", "dados/veredictos-salvos.js", "programa-casa/.env.exemplo", "programa-casa/index.js", "supabase/semente/01-fontes.sql", "supabase/functions/_shared/juiz.js"]
    .forEach((p) => verdade(entra(p), "devia entrar: " + p));
  verdade(segredosEm("x sk-or-" + "v1-" + "0123456789abcdef".repeat(2)).length === 1);
  verdade(segredosEm("AIza" + "B".repeat(35)).length === 1);
  igual(segredosEm("sb_publishable_2ilg_4tAfoju1QOARvsitQ_qIFD8fA-").length, 0, "a chave pública pode ir");
  const lista = arquivosQueEntram();
  verdade(lista.includes("index.html") && lista.includes("js/config.js"));
  verdade(!lista.some((p) => /(^|\/)\.env$/.test(p)), "nenhum .env");
  igual(conferir(requerer("../ferramentas/carregar.js").raiz, lista).join(" | "), "", "chaves secretas no que seria publicado");
});

teste("cópia limpa: ao refazer, apaga a cópia anterior mas guarda o .git (a pasta é o repositório do site)", () => {
  const d = mkdtempSync(juntarCaminho(tmpdir(), "copia-limpa-"));
  try {
    mkdirSync(juntarCaminho(d, ".git", "refs"), { recursive: true });
    writeFileSync(juntarCaminho(d, ".git", "HEAD"), "ref: refs/heads/main\n");
    mkdirSync(juntarCaminho(d, "js"));
    writeFileSync(juntarCaminho(d, "js", "velho.js"), "x");
    writeFileSync(juntarCaminho(d, "index.html"), "x");
    writeFileSync(juntarCaminho(d, ".nojekyll"), "");
    limparDestino(d);
    igual(readdirSync(d).join(), ".git");
    verdade(existsSync(juntarCaminho(d, ".git", "HEAD")) && existsSync(juntarCaminho(d, ".git", "refs")), "o .git fica inteiro");
  } finally { rmSync(d, { recursive: true, force: true }); }
});

/* ---------- cotas gratuitas e pré-julgamento (computador de casa) ---------- */
teste("cotas: lê o 429 do Google e do OpenRouter; cota do dia volta à meia-noite certa", () => {
  const dia = cotaGemini({ message: "You exceeded your current quota.", details: [{ "@type": "type.googleapis.com/google.rpc.QuotaFailure", violations: [{ quotaId: "GenerateRequestsPerDayPerProjectPerModel-FreeTier" }] }, { "@type": "type.googleapis.com/google.rpc.RetryInfo", retryDelay: "12s" }] });
  verdade(dia.porDia); igual(dia.retryMs, 12000);
  const minuto = cotaGemini({ message: "Quota exceeded for metric: requests per minute. Please retry in 37.5s." });
  verdade(!minuto.porDia); igual(minuto.retryMs, 37500);
  const or = cotaOpenRouter({ message: "Rate limit exceeded: free-models-per-day.", metadata: { headers: { "X-RateLimit-Reset": "1795996800000" } } });
  verdade(or.porDia); igual(or.resetEm, 1795996800000);
  const t = Date.parse("2026-11-24T10:00:00Z"); // 7h em Brasília, 2h no Pacífico
  igual(new Date(proximaMeiaNoite("UTC", t)).toISOString(), "2026-11-25T00:00:00.000Z");
  igual(new Date(proximaMeiaNoite("America/Los_Angeles", t)).toISOString(), "2026-11-25T08:00:00.000Z");
  igual(classificarErro({ status: 429, porDia: true, provedor: "gemini" }, t).ate, Date.parse("2026-11-25T08:00:00Z"));
  igual(classificarErro({ status: 503 }, t).tipo, "ocupado");
  igual(classificarErro(new Error("timeout"), t).tipo, "outro");
});
const relogio = () => { const r = { t: Date.parse("2026-11-24T10:00:00Z"), esperas: [] }; r.agora = () => r.t; r.esperar = async (ms) => { r.esperas.push(ms); r.t += ms; }; return r; };
const depsCasa = (banco, rede, rel, extra = {}) => ({ fetch: rede.fetch, banco, agora: rel.agora, perfil: PERFIS.casa,
  env: { OPENROUTER_API_KEY: "teste", GEMINI_API_KEY: "g", JUIZ_MODELO_FORTE: "gemini-a,gemini-b" },
  cota: criarCota({ agora: rel.agora, esperar: rel.esperar }), ...extra });
teste("casa: todas as fontes numa chamada só, que já traz relações e síntese", async () => {
  const banco = bancoFalso({ fontes: SEMENTES() }), rede = redeFalsa(), rel = relogio();
  const r = await julgar(depsCasa(banco, rede, rel), pedido(), null);
  igual(rede.chamadas.filter((u) => u.startsWith("modelo:")).length, 1, "uma chamada ao modelo");
  verdade(!rede.chamadas.includes("sintese"), "sem chamada de síntese");
  // 2 sementes + 1 fonte nova da busca, todas julgadas na mesma chamada
  igual(r.veredictos.length, 3);
  igual(r.relacoes.length, 1); igual(r.sintese, "Bem sustentado.");
  igual(banco.tabelas.veredictos.length, 3);
  verdade(banco.tabelas.veredictos.every((v) => v.relacoes.length <= 1));
});
teste("casa: limite por minuto e sobrecarga viram espera no mesmo modelo", async () => {
  const banco = bancoFalso({ fontes: SEMENTES() }), rede = redeFalsa({ limiteMinuto: { "gemini-a": 2 }, sobrecarga: { "gemini-a": 1 } }), rel = relogio();
  const r = await julgar(depsCasa(banco, rede, rel), pedido(), null);
  igual(r.modelos.juiz, "gemini-a");
  igual(rede.chamadas.filter((u) => u === "modelo:gemini-a").length, 4);
  verdade(!rede.chamadas.includes("modelo:gemini-b"), "não devia trocar de modelo");
  igual(rel.esperas.length, 3);
  verdade(rel.esperas[0] >= 7000 && rel.esperas[0] < 9000, "espera pedida pelo Google: " + rel.esperas[0]);
});
teste("casa: modelo que segue sobrecarregado fica 20 min em pausa; os próximos pedidos vão direto ao seguinte", async () => {
  const banco = bancoFalso({ fontes: SEMENTES() }), rede = redeFalsa({ sobrecarga: { "gemini-a": 99 } }), rel = relogio();
  const d = depsCasa(banco, rede, rel);
  const r1 = await julgar(d, pedido(), null);
  igual(r1.modelos.juiz, "gemini-b");
  igual(rede.chamadas.filter((u) => u === "modelo:gemini-a").length, 5, "1 chamada + 4 tentativas");
  igual(rel.esperas.length, 4);
  verdade(!d.cota.disponivel("gemini-a"), "em pausa");
  rede.chamadas.length = 0; rel.esperas.length = 0;
  await julgar(d, pedido({ afirmacao: { ...pedido().afirmacao, id: "etanol.rel.depois" } }), null);
  verdade(!rede.chamadas.includes("modelo:gemini-a"), "em pausa: nem é chamado");
  igual(rel.esperas.length, 0, "sem esperas");
  rel.t += 21 * 60000;
  verdade(d.cota.disponivel("gemini-a"), "depois da pausa, volta à lista");
  // todos sobrecarregados: erro "cota" com a volta em ~20 min, para o pré-julgamento dormir e tentar de novo
  const rede2 = redeFalsa({ sobrecarga: { "gemini-a": 99, "gemini-b": 99 } });
  const d2 = depsCasa(bancoFalso({ fontes: SEMENTES() }), rede2, rel);
  let erro = null;
  try { await julgar(d2, pedido(), null); } catch (e) { erro = e; }
  igual(erro && erro.codigo, "cota");
  verdade(erro.voltaEm - rel.t > 15 * 60000 && erro.voltaEm - rel.t <= 20 * 60000, "volta em ~20 min: " + (erro.voltaEm - rel.t));
});
teste("casa: modelo sem cota do dia sai da lista até a cota voltar; sem nenhum, erro 'cota' com a hora", async () => {
  const banco = bancoFalso({ fontes: SEMENTES() }), rede = redeFalsa({ cotaDia: ["gemini-a"] }), rel = relogio();
  const d = depsCasa(banco, rede, rel);
  const r1 = await julgar(d, pedido(), null);
  igual(r1.modelos.juiz, "gemini-b");
  verdade(!d.cota.disponivel("gemini-a"));
  rede.chamadas.length = 0;
  await julgar(d, pedido({ afirmacao: { ...pedido().afirmacao, id: "etanol.rel.outra" } }), null);
  verdade(!rede.chamadas.includes("modelo:gemini-a"), "não devia chamar o modelo sem cota");
  // as duas sem cota: erro "cota" antes de gastar qualquer chamada
  const rede2 = redeFalsa({ cotaDia: ["gemini-a", "gemini-b"] });
  const d2 = depsCasa(bancoFalso({ fontes: SEMENTES() }), rede2, rel);
  let erro = null;
  try { await julgar(d2, pedido(), null); } catch (e) { erro = e; }
  igual(erro && erro.codigo, "cota");
  igual(erro.voltaEm, Date.parse("2026-11-25T08:00:00Z"));
  rede2.chamadas.length = 0;
  try { await julgar(d2, pedido({ afirmacao: { ...pedido().afirmacao, id: "etanol.rel.mais-uma" } }), null); } catch (e) { erro = e; }
  igual(erro.codigo, "cota");
  verdade(!rede2.chamadas.some((u) => u.startsWith("modelo:")), "sem cota: nenhuma chamada");
});
teste("pré-julgamento: pedidos iguais aos do app; julga, dorme quando a cota acaba e retoma", async () => {
  const B = carregarApp();
  const { contexto, pedidos } = pedidosDoExemplo(B, "cim");
  igual(JSON.stringify(contexto), JSON.stringify({ procedimento: "cim", especie: "Escherichia coli", finalidade: "sensibilidade do isolado", meio: "Mueller-Hinton ajustado em cátions", agente: "gentamicina", faixaInoculo: "2–8 × 10⁵ UFC/mL", faixaTemperatura: "34–36 °C", faixaPh: "7,2–7,4" }));
  // finalidade "sensibilidade do isolado" ordena as decisões por qualidade (CBM primeiro), como no app
  igual(pedidos.map((p) => p.afirmacao.id).join(), "cim.int.cim,cim.dec.cim.cbm,cim.dec.cim.painel,cim.dec.cim.escalonar,cim.rel.cations-cim,cim.rel.ph-cim,cim.rel.dmso-cim");
  const fontes = B.FICHAS.map((f, i) => ({ id: "00000000-0000-4000-9000-" + String(i).padStart(12, "0"), chave_externa: f.id, nivel: "artigo", titulo: f.titulo, ano: f.ano, periodico: f.periodico, doi: f.doi || null, pmcid: f.pmcid || null, texto_aberto: !!f.pmcid, licenca: f.pmcid ? "CC BY" : null, resumo: (f.trecho ? f.trecho + ". " : "") + "Study summary for testing purposes with enough words to quote.", chaves: f.chaves, status: "semente" }));
  const banco = bancoFalso({ fontes }), rel = relogio();
  // as duas sem cota do dia no começo: a primeira afirmação espera a cota voltar e segue
  const rede = redeFalsa({ cotaDia: ["gemini-a", "gemini-b"] });
  const d = depsCasa(banco, rede, rel);
  // ao acordar, o relógio está depois da meia-noite do Pacífico e as cotas voltaram
  const dormidas = [];
  const dormir = async (ate) => { dormidas.push(ate); rel.t = ate; d.fetch = redeFalsa().fetch; };
  const log = () => {};
  const res = await preJulgar({ B, ids: ["cim"], deps: d, log, dormir });
  igual(dormidas.length, 1, "dormiu uma vez");
  igual(res[0].julgadas, 7); igual(res[0].falhas.length, 0);
  // segunda volta: tudo do registro, sem chamar modelo
  const res2 = await preJulgar({ B, ids: ["cim"], deps: d, log, dormir });
  igual(res2[0].registro, 7); igual(res2[0].julgadas, 0);
});

/* Contexto dourado: o que o juiz recebe nos 3 exemplos. Mudou? Os veredictos do registro deixam
   de valer — atualizar aqui só de propósito, e julgar os exemplos de novo (pre-julgar.cmd). */
// v4 (24/11/2026): entram finalidade, meio, substrato canônico e faixas do meio; sai o objetivo
const CONTEXTOS_DOURADOS = {
  etanol: { procedimento: "etanol", especie: "Saccharomyces cerevisiae", linhagem: "PE-2", finalidade: "etanol combustível", meio: "caldo de cana", substrato: "ART (caldo de cana)", faixaSubstrato: "150–230 g/L", faixaTemperatura: "34–37 °C" },
  micropropagacao: { procedimento: "micropropagacao", especie: "Solanum tuberosum (batata)", finalidade: "mudas para venda", meio: "MS", substrato: "sacarose", gelificante: "ágar", vedacao: "vedado", faixaDose: "0,5–2 mg/L", faixaGelificante: "6–8 g/L", faixaSacarose: "20–30 g/L" },
  cim: { procedimento: "cim", especie: "Escherichia coli", finalidade: "sensibilidade do isolado", meio: "Mueller-Hinton ajustado em cátions", agente: "gentamicina", faixaInoculo: "2–8 × 10⁵ UFC/mL", faixaTemperatura: "34–36 °C", faixaPh: "7,2–7,4" }
};
teste("contexto dourado dos 3 exemplos (o mesmo do app e do pré-julgamento)", () => {
  const B = carregarApp();
  for (const id of Object.keys(CONTEXTOS_DOURADOS)) {
    const { contexto } = pedidosDoExemplo(B, id);
    igual(JSON.stringify(contexto), JSON.stringify(CONTEXTOS_DOURADOS[id]), id);
  }
});
teste("toda chave de contexto que o app manda sobrevive no servidor (nada some em silêncio)", () => {
  const B = carregarApp();
  for (const id of Object.keys(CONTEXTOS_DOURADOS)) {
    const { contexto } = pedidosDoExemplo(B, id);
    igual(Object.keys(sanearContexto(contexto)).sort().join(), Object.keys(contexto).sort().join(), id);
  }
});
teste("contexto estável: ágar 7,0 e 7,5 e \" Sacarose\" dão o mesmo hash; outra finalidade, outro", async () => {
  const B = carregarApp();
  const ctx = (extra) => {
    const ex = B.ensaio.doExemplo("micropropagacao"), E = B.entrada;
    const u = B.executar(B.ensaio.montarEntrada(Object.assign({ procedimento: "micropropagacao", texto: E.paraTexto("micropropagacao", ex.dados), campos: E.paraCampos("micropropagacao", ex.dados),
      contexto: { objetivo: "produtividade" }, organismo: ex.organismo, condicoes: ex.condicoes, exemplo: { id: "micropropagacao" }, meio: ex.meio, finalidade: ex.finalidade }, extra)));
    return B.afirmacoes.contextoDe(u);
  };
  const base = await hashContexto(ctx({}));
  igual(await hashContexto(ctx({ meio: { base: "ms", componentes: [["nitrato-amonio", 1.65], [" Sacarose", 30], ["agar", 7.5]] } })), base, "ágar 7,5 e \" Sacarose\"");
  verdade((await hashContexto(ctx({ finalidade: "planta.limpeza-clonal" }))) !== base, "outra finalidade");
  verdade((await hashContexto(ctx({ meio: { base: "ms", componentes: [["sacarose", 30], ["gelana", 2.5]] } }))) !== base, "gelana");
});

/* ---------- projetos: registro no Supabase (js/projetos.js, js/auth.js) ---------- */
teste("projetos: o registro leva só dados limpos (números, sim/não, textos curtos) e os objetivos", () => {
  const B = carregarApp();
  const ex = B.ensaio.doExemplo("micropropagacao"), E = B.entrada;
  const u = B.executar(B.ensaio.montarEntrada({ procedimento: "micropropagacao", texto: E.paraTexto("micropropagacao", ex.dados), campos: E.paraCampos("micropropagacao", ex.dados),
    contexto: { objetivo: "produtividade" }, organismo: ex.organismo, condicoes: Object.assign({}, ex.condicoes, { luz: "40" }), exemplo: { id: "micropropagacao" }, meio: ex.meio, finalidade: ex.finalidade }));
  u.resultado.metricas.lixo = { objeto: true }; u.resultado.metricas.textoLongo = "x".repeat(200);
  const r = B.projetos.montarRegistro(u, { id: "BI-20261124-ABCDEF12", hash: { valor: "abc" } });
  igual(r.procedimento, "micropropagacao"); igual(r.trilha_id, "BI-20261124-ABCDEF12");
  verdade(r.metricas.taxa > 3 && !("lixo" in r.metricas) && !("textoLongo" in r.metricas), JSON.stringify(Object.keys(r.metricas)));
  verdade(Object.values(r.condicoes).every((v) => ["number", "boolean", "string"].includes(typeof v)), "condições");
  igual(r.meio.base, "ms");
  verdade(r.objetivos.some((o) => o.id === "taxa" && o.estado === "atingido"), JSON.stringify(r.objetivos));
  verdade(JSON.stringify(r).length < 8192, "tamanho");
});
teste("projetos: pedidos com o token da conta, caminhos certos; progresso pelo último resultado", async () => {
  const B = carregarApp();
  B.CONFIG = { bancoUrl: "https://exemplo.supabase.co", bancoChavePublica: "sb_publishable_teste" };
  const vistos = [];
  B.auth.fetch = async (url, init) => {
    vistos.push({ url, metodo: init.method, auth: init.headers.Authorization, prefer: init.headers.Prefer, corpo: init.body ? JSON.parse(init.body) : null });
    const ok = (d) => ({ ok: true, status: 200, text: async () => JSON.stringify(d) });
    if (url.includes("/auth/v1/signup")) return ok({ access_token: "tk-1", refresh_token: "rf", expires_in: 3600, user: { id: "u1", email: "a@b.c" } });
    if (url.includes("/rest/v1/projetos") && init.method === "POST") return ok([{ id: "p1", ...JSON.parse(init.body) }]);
    if (url.includes("/rest/v1/registros") && init.method === "POST") return ok([{ id: "r1", ...JSON.parse(init.body), criado_em: "2026-11-24T10:00:00Z" }]);
    return ok([]);
  };
  const c = await B.auth.cadastrar("a@b.c", "senha-forte");
  igual(c.confirmar, false);
  // a sessão é do banco em que foi aberta: noutro banco (ex.: o simulado) ela não vale
  B.CONFIG.bancoUrl = "http://localhost:8124"; verdade(!B.auth.sessao(), "sessão de outro banco");
  B.CONFIG.bancoUrl = "https://exemplo.supabase.co"; verdade(B.auth.sessao(), "sessão do mesmo banco");
  const p = await B.projetos.criar({ nome: "Bananeira Prata", finalidade: "planta.mudas-venda", material: "Musa spp." });
  const post = vistos.find((v) => v.url.endsWith("/rest/v1/projetos"));
  igual(post.auth, "Bearer tk-1"); igual(post.prefer, "return=representation");
  igual(post.corpo.objetivos.join(), "limpos,taxa,hiper,subcultivos,fidelidade");
  let erro = null;
  try { await B.projetos.criar({ nome: "x", finalidade: "nao-existe" }); } catch (e) { erro = e; }
  verdade(erro, "finalidade inválida deveria falhar antes de ir ao banco");
  const regs = [
    { procedimento: "micropropagacao", metricas: { taxa: 3.2, hiper: 0.05, limHiper: 0.1, sub: 6, limSub: 8 }, criado_em: "2026-03-10T10:00:00Z" },
    { procedimento: "micropropagacao", metricas: { taxa: 2.5, hiper: 0.05, limHiper: 0.1, sub: 6, limSub: 8 }, criado_em: "2026-04-10T10:00:00Z" }
  ];
  const prog = B.projetos.progresso(p, regs);
  const taxa = prog.find((o) => o.id === "taxa");
  igual(taxa.estado, "nao-atingido"); igual(taxa.historico.length, 2);
  igual(B.projetos.proximoEnsaio(prog), "desinfestacao");
  B.auth.sair();
  erro = null;
  try { await B.projetos.listar(); } catch (e) { erro = e; }
  verdade(erro && erro.status === 401, "sem conta: 401");
});

/* ---------- livros: fichas de leitura (dados inventados, nenhum texto de livro real) ---------- */
const CONHECIDAS = new Set(["fen.estresse-osmotico", "sub.glicose", "planta.meio"]);
const FICHA = (extra = {}) => ({
  livro: { titulo: "Fisiologia Vegetal de Teste", edicao: "7ª", isbn: "9780000000002", autores: "Silva, Ana; Souza, Bia", ano: 2021 },
  capitulo: "Cap. 3 — Água", paginas: "95-96", chaves: ["fen.estresse-osmotico"],
  resumo_proprio: "Resumo escrito por nós: o capítulo explica que meio muito concentrado puxa água da célula e que ela reage acumulando solutos.",
  fatos: [{ grandeza: "limiar de estresse", valor: 200, unidade: "g/L", condicao: "levedura industrial", pagina: 95 }],
  citacao: "a célula perde água quando o meio externo fica concentrado",
  ...extra
});
const LIVRO = (n, procs) => ({ id: "00000000-0000-4000-8000-0000000000e" + n, chave_externa: "livro:teste-" + n, nivel: "livro_classico", titulo: "Livro " + n, ano: 2020, procedimentos: procs, chaves: [], status: "semente" });
const FICHA_BANCO = (n, chaves) => ({
  id: "00000000-0000-4000-8000-0000000000f" + n, fonte_id: "00000000-0000-4000-8000-0000000000e" + n, capitulo: "Cap. " + n, paginas: String(10 * n), chaves,
  resumo_proprio: "Resumo nosso do livro " + n + " sobre estresse osmótico em leveduras industriais.",
  fatos: [{ grandeza: "glicose", valor: 200, unidade: "g/L", condicao: "", pagina: 10 * n }],
  citacao: "o meio concentrado retira água da célula de levedura " + n, autor_ficha: "teste"
});
const AB = ["fen.estresse-osmotico", "sub.glicose"];

teste("livros: conferir aceita a ficha boa e recusa citação longa, página, chave e resumo", () => {
  const boa = conferirFicha(FICHA(), CONHECIDAS);
  igual(boa.erros.length, 0, boa.erros.join(" | "));
  const erros = (extra) => conferirFicha(FICHA(extra), CONHECIDAS).erros.join(" | ");
  verdade(/16 palavras/.test(erros({ citacao: "um dois três quatro cinco seis sete oito nove dez onze doze treze catorze quinze dezesseis" })), "citação longa");
  verdade(/paginas/.test(erros({ paginas: "" })) && /paginas/.test(erros({ paginas: "noventa" })), "página");
  verdade(/desconhecida: fen.inventada/.test(erros({ chaves: ["fen.inventada"] })), "chave");
  verdade(/resumo_proprio/.test(erros({ resumo_proprio: "" })), "resumo");
  verdade(/entre aspas/.test(erros({ resumo_proprio: 'Resumo com cópia: "' + "palavra ".repeat(20).trim() + '" e mais um pouco de texto nosso para passar do mínimo.' })), "cópia entre aspas");
  verdade(/fora das páginas/.test(erros({ fatos: [{ grandeza: "x", valor: 1, pagina: 120 }] })), "fato fora das páginas");
  verdade(/isbn/.test(erros({ livro: { ...FICHA().livro, isbn: "9780000000003" } })), "ISBN");
  const semCitacao = conferirFicha(FICHA({ citacao: undefined }), CONHECIDAS);
  igual(semCitacao.erros.length, 0); verdade(semCitacao.avisos.some((a) => /sem citação/.test(a)));
  // o limite é o mesmo da coluna fichas_leitura.citacao
  verdade(readFileSync(new URL("../supabase/esquema-juiz.sql", import.meta.url), "utf8").includes("<= " + MAX_PALAVRAS_LIVRO + ")"), "limite do banco");
});
teste("livros: o lote agrupa por livro e recusa ficha repetida e livro com dados diferentes", () => {
  const lote = conferirLote([
    { arquivo: "a.json", ficha: FICHA() }, { arquivo: "b.json", ficha: FICHA({ paginas: "97", fatos: [] }) },
    { arquivo: "c.json", ficha: FICHA({ paginas: "95–96" }) }, { arquivo: "d.json", ficha: FICHA({ paginas: "98", fatos: [], livro: { ...FICHA().livro, ano: 2017 } }) },
    { arquivo: "e.json", erro: "JSON inválido: fim inesperado" }
  ], CONHECIDAS);
  igual(lote.livros.length, 1); igual(lote.livros[0].fichas.length, 2);
  igual(lote.livros[0].chave, "livro:silva-fisiologia-vegetal-teste-7ed");
  igual(chaveLivro({ chave: "livro:taiz-7ed" }), "livro:taiz-7ed");
  verdade(lote.erros.some((e) => e.arquivo === "c.json" && /mesmas páginas/.test(e.msg)), "repetida");
  verdade(lote.erros.some((e) => e.arquivo === "d.json" && /dados diferentes/.test(e.msg)), "dados diferentes");
  verdade(lote.erros.some((e) => e.arquivo === "e.json"), "JSON inválido");
});
teste("livros: gravar reaproveita o livro que já está no banco e rodar de novo não duplica", async () => {
  const antigo = { id: "00000000-0000-4000-8000-0000000000c1", chave_externa: "livro:silva-antigo", nivel: "livro_classico", titulo: "Outro título qualquer", ano: 2021, chaves: ["sub.glicose"], procedimentos: ["cim"], status: "aprovada" };
  const fichaAntiga = { id: "00000000-0000-4000-8000-0000000000d1", fonte_id: antigo.id, isbn: "9780000000002", paginas: "95–96", chaves: ["sub.glicose"], resumo_proprio: "antigo", fatos: [], citacao: null, autor_ficha: "Matheus" };
  const banco = bancoFalso({ fontes: [antigo], fichas_leitura: [fichaAntiga] });
  const lote = conferirLote([{ arquivo: "a.json", ficha: FICHA() }, { arquivo: "b.json", ficha: FICHA({ paginas: "97", fatos: [] }) }], CONHECIDAS);
  const procsDe = (k) => (k === "fen.estresse-osmotico" ? ["etanol"] : []);
  const r1 = await gravarLote(banco, lote.livros, { procsDe });
  igual(banco.tabelas.fontes.length, 1, "livro achado pelo ISBN da ficha antiga");
  igual(r1.livrosReaproveitados, 1); igual(r1.fichasAtualizadas, 1); igual(r1.fichasNovas, 1);
  igual(banco.tabelas.fichas_leitura.length, 2);
  const atualizada = banco.tabelas.fichas_leitura.find((f) => f.id === fichaAntiga.id);
  igual(atualizada.paginas, "95-96"); verdade(/Resumo escrito por nós/.test(atualizada.resumo_proprio)); igual(atualizada.autor_ficha, AUTOR_PADRAO);
  igual(banco.tabelas.fontes[0].chaves.join(), "fen.estresse-osmotico,sub.glicose", "chaves somadas");
  igual(banco.tabelas.fontes[0].procedimentos.join(), "cim,etanol", "procedimentos somados");
  igual(banco.tabelas.fontes[0].status, "aprovada", "a curadoria do livro não muda");
  const r2 = await gravarLote(banco, lote.livros, { procsDe });
  igual(banco.tabelas.fichas_leitura.length, 2, "rodar de novo não duplica"); igual(r2.fichasNovas, 0); igual(r2.fichasAtualizadas, 2);
  // livro que não está no banco: entra como livro clássico, fechado, com a chave livro:...
  const outro = conferirLote([{ arquivo: "c.json", ficha: FICHA({ livro: { titulo: "Microbiologia de Teste", edicao: "14ª", autores: "Lima, Caio", ano: 2023 }, chaves: ["sub.glicose"] }) }], CONHECIDAS);
  await gravarLote(banco, outro.livros, { procsDe });
  await gravarLote(banco, outro.livros, { procsDe });
  const novo = banco.tabelas.fontes.find((f) => f.chave_externa === "livro:lima-microbiologia-teste-14ed");
  verdade(novo && novo.nivel === "livro_classico" && novo.texto_aberto === false, JSON.stringify(novo));
  igual(banco.tabelas.fichas_leitura.filter((f) => f.fonte_id === novo.id).length, 1, "id fixo: não duplica");
});
teste("livros: fichas ordenadas por chaves em comum e procedimento, não pelo limit do banco", async () => {
  // na ordem do banco, as piores primeiro: o antigo limit=3 pegaria justamente essas
  const livros = [LIVRO(5, ["cim"]), LIVRO(4, ["cim"]), LIVRO(3, ["etanol"]), LIVRO(2, ["cim"]), LIVRO(1, ["etanol"])];
  const fichas = [FICHA_BANCO(5, ["fen.estresse-osmotico", "planta.meio"]), FICHA_BANCO(4, ["sub.glicose"]), FICHA_BANCO(3, ["fen.estresse-osmotico"]), FICHA_BANCO(2, AB), FICHA_BANCO(1, AB)];
  const ordem = ordenarFichas(fichas.map((f) => ({ ...f, fontes: livros.find((l) => l.id === f.fonte_id) })), AB, "etanol");
  igual(ordem.map((f) => f.paginas).join(), "10,20,30,40,50");
  const triagens = [];
  const banco = bancoFalso({ fontes: SEMENTES().concat(livros), fichas_leitura: fichas }), rede = redeFalsa({ triagens });
  const p = pedido(); p.afirmacao.chaves = AB;
  const r = await julgar(deps(banco, rede), p, "21.21.21.21");
  const julgadas = r.veredictos.map((v) => v.fonte.chave_externa);
  verdade(julgadas.includes("livro:teste-1") && julgadas.includes("livro:teste-2"), julgadas.join());
  verdade(!julgadas.some((c) => /teste-[45]/.test(c)), julgadas.join());
  // a triagem lê o resumo próprio e os fatos da ficha, não o resumo vazio do livro
  const vista = triagens[0].fontes.find((f) => f.titulo === "Livro 1");
  verdade(vista && /Resumo nosso do livro 1/.test(vista.resumo) && /200 g\/L/.test(vista.resumo), JSON.stringify(vista));
  // no veredicto, só um pedaço da citação (até 15 palavras), com capítulo e página
  const v = banco.tabelas.veredictos.find((x) => x.trecho_origem === "ficha_leitura" && x.fonte_id === LIVRO(1).id);
  verdade(v && contarPalavras(v.trecho) <= MAX_PALAVRAS_LIVRO && contemTrecho(FICHA_BANCO(1).citacao, v.trecho), JSON.stringify(v && v.trecho));
  igual(v.secao, "Cap. 1, p. 10"); igual(v.veredito, "sustenta");
});
teste("livros: modo econômico guarda 1 vaga para a melhor ficha de livro", async () => {
  const muitas = SEMENTES().concat([3, 4, 5, 6].map((n) => ({ ...SEMENTES()[1], id: "00000000-0000-4000-8000-0000000000b" + n, chave_externa: "F" + (300 + n), doi: "10.0/x" + n })));
  const banco = bancoFalso({ fontes: muitas.concat([LIVRO(1, ["etanol"]), LIVRO(2, ["cim"])]), fichas_leitura: [FICHA_BANCO(2, AB), FICHA_BANCO(1, AB)] }), rede = redeFalsa();
  const p = pedido({ candidatas: ["F187", "F188", "F303", "F304", "F305", "F306"] }); p.afirmacao.chaves = AB;
  const r = await julgar(deps(banco, rede, { JUIZ_SEM_TRIAGEM: "1", JUIZ_MODELO_TRIAGEM: "triagem/x" }), p, "22.22.22.22");
  verdade(!rede.chamadas.includes("modelo:triagem/x"), "triagem chamada");
  const julgadas = r.veredictos.map((v) => v.fonte.chave_externa);
  igual(julgadas.length, 4, julgadas.join());
  verdade(julgadas.includes("livro:teste-1") && !julgadas.includes("livro:teste-2"), julgadas.join());
  verdade(julgadas.includes("doi:10.9999/nova.1"), "fonte nova");
  igual(julgadas.filter((c) => /^F\d/.test(c)).length, 2, "2 sementes");
});
teste("livros: validarJuiz só aceita pedaço da citação da ficha; o resumo nosso não vira trecho", () => {
  const citacao = "o meio concentrado retira água da célula de levedura";
  const ficha = { S1: { trechos: [{ secao: "Cap. 3, p. 95 (citação literal do livro)", texto: citacao }, { secao: "Cap. 3, p. 95 (ficha de leitura)", texto: "Resumo nosso: a levedura perde água em mosto muito concentrado e acumula glicerol." }], origemTexto: "ficha_leitura", aberto: false, citacao, secaoFicha: "Cap. 3, p. 95" } };
  const julga = (trecho, veredito = "sustenta", textos = ficha) => validarJuiz(JSON.stringify({ avaliacoes: [{ fonte: "S1", veredito, motivo: "m", trecho, secao: "qualquer" }] }), textos, []);
  const a = julga("retira água da célula de levedura").avaliacoes[0];
  igual(a.trecho, "retira água da célula de levedura"); verdade(a.trecho_verificado); igual(a.veredito, "sustenta");
  igual(a.secao, "Cap. 3, p. 95"); igual(a.origem, "ficha_leitura");
  const b = julga("a levedura perde água em mosto muito concentrado");
  igual(b.avaliacoes[0].trecho, ""); verdade(!b.avaliacoes[0].trecho_verificado); igual(b.avaliacoes[0].veredito, "sustenta_em_parte");
  verdade(/resumo da ficha de leitura/.test(b.avaliacoes[0].motivo), b.avaliacoes[0].motivo);
  verdade(b.problemas.some((x) => /fora da citação/.test(x)), b.problemas.join(" | "));
  // ficha sem citação: nada vira trecho, mas o veredicto negativo fica
  const c = julga("a levedura perde água em mosto", "nao_sustenta", { S1: { ...ficha.S1, trechos: [ficha.S1.trechos[1]], citacao: "" } }).avaliacoes[0];
  igual(c.trecho, ""); igual(c.veredito, "nao_sustenta");
  // citação antiga acima do limite: o trecho é cortado em 15 palavras
  const longa = Array.from({ length: 20 }, (_, i) => "palavra" + i).join(" ");
  const d = julga(longa, "sustenta", { S1: { ...ficha.S1, trechos: [{ secao: "x", texto: longa }], citacao: longa } }).avaliacoes[0];
  verdade(contarPalavras(d.trecho.replace(/ …$/, "")) <= MAX_PALAVRAS_LIVRO, d.trecho);
});

export async function rodar(filtro) {
  let ok = 0, falhas = 0;
  for (const t of testes) {
    if (filtro && !filtro.test("juiz-servidor " + t.nome)) continue;
    try { await t.fn(); ok++; console.log("  ok   juiz-servidor · " + t.nome); }
    catch (e) { falhas++; console.log("  FALHA juiz-servidor · " + t.nome + ": " + e.message); }
  }
  return { ok, falhas };
}

if (import.meta.url === "file:///" + process.argv[1].replace(/\\/g, "/") || process.argv[1].endsWith("juiz-servidor.mjs")) {
  const r = await rodar(process.argv[2] ? new RegExp(process.argv[2], "i") : null);
  console.log(r.ok + " passaram, " + r.falhas + " falharam");
  process.exitCode = r.falhas ? 1 : 0;
}
