// Testes da IA em camadas (programa-casa/camadas.js, js/camadas.js, ferramentas/salvar-camadas.mjs),
// com modelos, Europe PMC, Crossref e banco falsos. Uso: node testes/camadas.mjs (também roda no testar.js)
import {
  copiaLonga, catalogoDeFontes, filtrarFontes, validarDiagnostico, validarProposta, intencoesDeBusca,
  mensagensDiagnostico, executarCamadas, modelosCamadas, termoCurto, consultasGuiadas, MAX_ASPECTOS, MAX_BUSCAS, guardarNovos,
  objetivoPeloRotulo, REGRA_ESCRITA, VERSAO_CAMADAS, mensagensProposta
} from "../programa-casa/camadas.js";
import { carregarApp } from "../programa-casa/exemplos.js";
import { analiseDoExemplo, salvarCamadas, semCitacaoDeLivro, PADRAO } from "../ferramentas/salvar-camadas.mjs";

const testes = [];
const teste = (nome, fn) => testes.push({ nome, fn });
const igual = (a, b, msg) => { if (a !== b) throw new Error((msg || "") + " esperado " + JSON.stringify(b) + ", veio " + JSON.stringify(a)); };
const verdade = (v, msg) => { if (!v) throw new Error(msg || "esperado verdadeiro"); };

const CITACAO = "o hipoclorito acima de dois por cento queima o tecido jovem";
const LIVRO = { titulo: "Cultura de tecidos", ano: 2020, capitulo: "4", paginas: "88", resumo_proprio: "Resumo nosso: concentração alta de cloro e tempo longo danificam explantes tenros e reduzem a regeneração depois do tratamento.", citacao: CITACAO };
const ENTRADA = {
  tipo: "camadas", procedimento: "desinfestacao", procNome: "Desinfestação", especie: "Musa acuminata", ancoras: [["explant", "in vitro"], ["sterilization", "disinfection"]],
  objetivos: [{ id: "limpos", rotulo: "Explantes limpos", estado: "nao-atingido", valor: 0.6, meta: "melhorP >= 0.7" }],
  metricas: [{ id: "melhorP", rotulo: "aproveitáveis", valor: 0.6 }],
  fichas: [{ id: "F291", titulo: "NaOCl and explant survival", ano: 2022, doi: "10.1/f291", sustenta: "Sodium hypochlorite at 1% for 15 min reduced fungal contamination of nodal segments without tissue browning." }],
  veredictos: [{ afirmacao: "NaOCl reduz fungo", fonte: "doi:10.5/juiz", veredito: "sustenta", titulo: "Outra fonte", trecho: "Bleach lowered contamination." }],
  opcoes: [{ id: "desinfestacao.tempo", acao: "Aumentar o tempo de imersão" }, { id: "desinfestacao.agitar", acao: "Agitar" }],
  chaves: ["desinf.naocl"], termos: ["sodium hypochlorite"], assinatura: "x", idAnalise: "a1"
};
const fontesBase = () => catalogoDeFontes(ENTRADA, [LIVRO], [{ titulo: "Novo estudo", ano: 2024, doi: "10.9/novo", resumo: "Agitation during disinfection improved contact of the solution with the explant surface.", aspecto: "A2" }]);

/* ---------- validação ---------- */
teste("copiaLonga: 16 palavras seguidas de livro é cópia; 15 não", () => {
  const livro = ["um dois três quatro cinco seis sete oito nove dez onze doze treze catorze quinze dezesseis dezessete"];
  verdade(copiaLonga("veja: um dois três quatro cinco seis sete oito nove dez onze doze treze catorze quinze dezesseis e mais", livro), "16 palavras");
  verdade(!copiaLonga("veja: um dois três quatro cinco seis sete oito nove dez onze doze treze catorze quinze e mais", livro), "15 palavras");
  verdade(!copiaLonga("texto qualquer", []), "sem livro");
});

teste("catálogo de fontes: F das fichas, J do juiz, L dos livros, N dos novos", () => {
  const f = fontesBase();
  igual([...f.keys()].join(","), "F291,J1,L1,N1");
  igual(f.get("J1").chave, "doi:10.5/juiz"); igual(f.get("L1").tipo, "livro"); igual(f.get("N1").url, "https://doi.org/10.9/novo");
});

teste("fontes citadas: id inventado sai; trecho só literal; de livro, só da citação e até 15 palavras", () => {
  const f = fontesBase(), c = [];
  const r = filtrarFontes([{ id: "F291", trecho: "reduced fungal contamination of nodal segments" }, { id: "F999" }, { id: "N1", trecho: "um trecho que não existe" },
    { id: "L1", trecho: "queima o tecido jovem" }, { id: "L1" }, "F291"], f, c, "A1");
  igual(r.map((x) => x.id).join(","), "F291,N1,L1");
  verdade(r[0].trecho && !r[1].trecho && r[2].trecho === "queima o tecido jovem", JSON.stringify(r));
  const c2 = [];
  const resumo = filtrarFontes([{ id: "L1", trecho: "concentração alta de cloro e tempo longo danificam explantes tenros" }], f, c2, "A1");
  verdade(!resumo[0].trecho && /não confere/.test(c2[0]), "resumo nosso não vira trecho");
  verdade(c.some((x) => /F999/.test(x)) && c.some((x) => /N1/.test(x)), c.join(" | "));
});

const DIAG = {
  aspectos: [
    { id: "x1", titulo: "Contaminação por fungo", situacao: "critico", valor: "35%", referencia: "< 10%", objetivo: "Explantes limpos", leitura: "A contaminação fúngica passa da meta. Recomenda-se aumentar o tempo.", fontes: [{ id: "F291" }], confianca: "alta", acao: "aumentar" },
    { id: "x2", titulo: "Fitotoxicidade", situacao: "crítico", leitura: "A morte do tecido é baixa.", fontes: [], confianca: "talvez" },
    { id: "x3", titulo: "Oxidação", situacao: "ótimo", leitura: "Sem dado de oxidação por tratamento." }
  ],
  conexoes: [{ de: "x1", para: "x2", texto: "mais agente, mais dano" }, { de: "x1", para: "x9", texto: "inexistente" }],
  lacunas: ["oxidação por tratamento"],
  buscas: [{ aspecto: "x1", pergunta: "tempo e concentração de NaOCl", termos: ["sodium hypochlorite", "fungal contamination"] }]
};

teste("diagnóstico: situação fora da lista vira sem-dado, recomendação e campo de ação saem, ids renumerados", () => {
  const { diagnostico: d, correcoes } = validarDiagnostico(DIAG, fontesBase());
  igual(d.aspectos.map((a) => a.id + ":" + a.situacao).join(","), "A1:critico,A2:critico,A3:sem-dado");
  igual(d.aspectos[0].leitura, "A contaminação fúngica passa da meta.");
  igual(d.aspectos[0].natureza, "com-fonte"); igual(d.aspectos[1].natureza, "hipotese"); igual(d.aspectos[1].confianca, "baixa");
  igual(d.conexoes.length, 1); igual(d.conexoes[0].para, "A2");
  igual(d.buscas[0].aspecto, "A1");
  verdade(correcoes.some((c) => /campo de ação/.test(c)) && correcoes.some((c) => /recomendação/.test(c)), correcoes.join(" | "));
  const medido = validarDiagnostico({ aspectos: [{ titulo: "Aproveitáveis", situacao: "adequado", valor: "72,5%", referencia: ">= 70%" }] }, fontesBase()).diagnostico.aspectos[0];
  igual(medido.natureza, "medido", "valor comparado com a meta, sem fonte");
  verdade(validarDiagnostico({ aspectos: [] }, fontesBase()).erro, "sem aspectos é erro");
  const muitos = validarDiagnostico({ aspectos: Array.from({ length: 12 }, (_, i) => ({ titulo: "a" + i, situacao: "adequado" })) }, fontesBase());
  igual(muitos.diagnostico.aspectos.length, MAX_ASPECTOS);
});

teste("intenções de busca: críticos primeiro, no máximo 3, termos do ensaio na falta", () => {
  const { diagnostico: d } = validarDiagnostico({ aspectos: [
    { titulo: "a", situacao: "melhorar" }, { titulo: "b", situacao: "critico" }, { titulo: "c", situacao: "adequado" },
    { titulo: "d", situacao: "melhorar" }, { titulo: "e", situacao: "critico" }], buscas: [{ aspecto: "A2", termos: ["bleach"] }] }, fontesBase());
  const i = intencoesDeBusca(d, ENTRADA);
  igual(i.length, MAX_BUSCAS); igual(i.map((x) => x.aspecto).join(","), "A2,A5,A1");
  igual(i[0].termos.join(), "bleach"); igual(i[1].termos.join(), "sodium hypochlorite");
});

teste("proposta: aspecto inválido sai, opção fora do catálogo vira null, sem fonte é hipótese, cópia de livro sai", () => {
  const f = fontesBase(), { diagnostico: d } = validarDiagnostico(DIAG, f);
  const { proposta: p, correcoes } = validarProposta({
    propostas: [
      { aspecto: "A1", acao: "Agitar durante a imersão", porque: "melhora o contato", opcao: "desinfestacao.agitar", fontes: [{ id: "N1" }], prioridade: 2 },
      { aspecto: "A2", acao: "Lavar três vezes", porque: "tira resíduo", opcao: "inventada", fontes: [], prioridade: 1 },
      { aspecto: "A9", acao: "Sem aspecto", fontes: [] },
      { aspecto: "A1", acao: "Reduzir", porque: "segundo a ficha, " + LIVRO.resumo_proprio, fontes: [{ id: "L1" }] }
    ],
    decisao: { escolha: "Agitar e lavar", justificativa: "contaminação crítica", rever: "depois de 2 ensaios" }, limitacoes: ["poucos explantes"]
  }, f, d, ENTRADA.opcoes.map((o) => o.id));
  igual(p.propostas.map((x) => x.aspecto + ":" + x.natureza).join(","), "A2:hipotese,A1:com-fonte");
  igual(p.propostas[0].opcao, null); igual(p.propostas[1].opcao, "desinfestacao.agitar");
  igual(p.decisao.escolha, "Agitar e lavar");
  verdade(correcoes.some((c) => /não liga a um aspecto/.test(c)) && correcoes.some((c) => /copiava ficha de livro/.test(c)) && correcoes.some((c) => /não está no catálogo/.test(c)), correcoes.join(" | "));
  verdade(validarProposta({ propostas: [{ aspecto: "A9", acao: "x" }] }, f, d, []).erro, "nenhuma válida é erro");
});

teste("prompt do diagnóstico não leva as opções do catálogo nem a assinatura; veredicto aponta para J1", () => {
  const msg = mensagensDiagnostico(ENTRADA, fontesBase()), dados = JSON.parse(msg[1].content);
  verdade(!("opcoes" in dados) && !("assinatura" in dados) && !("fichas" in dados), Object.keys(dados).join());
  igual(dados.veredictos[0].fonte, "J1");
  verdade(/NÃO decide/.test(msg[0].content), "o sistema diz que não decide");
});

teste("modelos das camadas: fortes primeiro, leves da triagem como reserva, sem repetir; CAMADAS_MODELOS troca tudo", () => {
  igual(modelosCamadas({ JUIZ_MODELO_FORTE: "a, b", JUIZ_MODELO_TRIAGEM: "c,a" }).join(), "a,b,c");
  igual(modelosCamadas({ JUIZ_MODELO_FORTE: "a", JUIZ_MODELO_TRIAGEM: "c", CAMADAS_MODELOS: "z" }).join(), "z");
});

/* ---------- ponta a ponta com rede falsa ---------- */
function redeCamadas(opcoes = {}) {
  const chamadas = [];
  const json = (corpo, status = 200) => ({ ok: status < 400, status, json: async () => corpo, text: async () => JSON.stringify(corpo) });
  const fetch = async (url, init = {}) => {
    url = String(url); chamadas.push(url);
    if (url.includes("europepmc")) {
      const q = decodeURIComponent(url);
      chamadas.push("consulta:" + q);
      if (opcoes.semPrecisa && /^\(\(TITLE:"[^"]+" OR ABSTRACT:"[^"]+"\) AND \(TITLE:/.test(q.split("query=")[1] || "")) return json({ resultList: { result: [] } });
      return json({ resultList: { result: [
        { id: "1", doi: "10.9/agita", title: "Agitation during surface sterilization of banana explants", pubYear: "2023", abstractText: "Agitation during disinfection improved contact of the solution with the explant surface and reduced fungal contamination.", isOpenAccess: "N" },
        { id: "2", doi: "10.9/falso", title: "DOI que o Crossref não conhece", pubYear: "2020", abstractText: "Texto.", isOpenAccess: "N" }
      ] } });
    }
    if (url.includes("crossref")) {
      if (url.includes("falso")) return json({}, 404);
      return json({ message: { title: ["Agitation during surface sterilization of banana explants"] } });
    }
    if (url.includes("openrouter")) {
      const corpo = JSON.parse(init.body), sistema = corpo.messages[0].content, usuario = JSON.parse(corpo.messages[1].content);
      chamadas.push("modelo:" + corpo.model);
      if (/DIAGNÓSTICO/.test(sistema)) {
        verdade(usuario.fontes.some((f) => f.id === "L1" && f.citacao === CITACAO), "o livro chega ao diagnóstico");
        if (opcoes.vazias && opcoes.vazias-- > 0) return json({ model: corpo.model, choices: [{ message: { content: "" }, finish_reason: "stop" }] });
        return json({ model: corpo.model, choices: [{ message: { content: JSON.stringify(DIAG) } }] });
      }
      if (opcoes.propostaFora) return json({ error: { message: "Rate limit exceeded: free-models-per-day" } }, 429);
      const novo = usuario.fontes.find((f) => f.tipo === "novo");
      return json({ model: corpo.model, choices: [{ message: { content: JSON.stringify({
        propostas: [{ aspecto: "A1", acao: "Agitar durante a imersão no hipoclorito", porque: "o estudo novo mostra contato melhor", opcao: "desinfestacao.agitar", fontes: [{ id: novo ? novo.id : "N1", trecho: "improved contact of the solution with the explant surface" }], prioridade: 1, conferir: "contar fungo em 7 dias", risco: "mais tempo de manuseio" }],
        decisao: { escolha: "Agitar no próximo ensaio", justificativa: "fungo crítico", rever: "após 2 ensaios" }, limitacoes: []
      }) } }] });
    }
    throw new Error("rede falsa: URL inesperada " + url);
  };
  return { fetch, chamadas };
}
const bancoLivros = () => ({ selecionar: async (tabela, consulta) => { igual(tabela, "fichas_leitura"); verdade(/chaves=ov\./.test(consulta), consulta); return [{ ...LIVRO, fontes: { titulo: LIVRO.titulo, ano: LIVRO.ano } }]; } });
const depsFalsos = (rede, extra = {}) => ({ fetch: rede.fetch, env: { OPENROUTER_API_KEY: "teste" }, modelos: ["gemini-sem-chave", "teste/modelo:free"], banco: bancoLivros(), agora: () => Date.now(), ...extra });

teste("executarCamadas: diagnóstico → busca guiada (DOI conferido) → proposta citando o artigo novo", async () => {
  const rede = redeCamadas(), etapas = [];
  const r = await executarCamadas(depsFalsos(rede), ENTRADA, async (p) => etapas.push(p.etapa + (p.diagnostico ? "+d" : "")));
  igual(etapas.join(","), "diagnosticando,buscando+d,propondo+d");
  verdade(!rede.chamadas.some((c) => /gemini/.test(c)), "sem GEMINI_API_KEY o gemini fica de fora");
  igual(r.diagnostico.aspectos.length, 3);
  igual(r.busca.intencoes.map((i) => i.aspecto).join(), "A1,A2");
  verdade(rede.chamadas.some((c) => /consulta:.*TITLE:"sterilization"/.test(c)), "a busca exige as âncoras do procedimento");
  const novos = Object.entries(r.fontes).filter(([, f]) => f.tipo === "novo");
  igual(novos.length, 1, "só o DOI que o Crossref confirmou"); igual(novos[0][1].doi, "10.9/agita");
  igual(r.busca.bases.map((b) => b.base + ":" + b.achados).join(), "Biblioteca do app:1,Fichas de livros:1,Europe PMC:1");
  igual(r.proposta.propostas[0].natureza, "com-fonte"); verdade(r.proposta.propostas[0].fontes[0].trecho, "trecho do artigo novo conferido");
  igual(r.modelos.proposta, "teste/modelo:free"); igual(r.avisos.length, 0);
});

teste("executarCamadas: sem nada na consulta precisa, vale a ampla", async () => {
  const r = await executarCamadas(depsFalsos(redeCamadas({ semPrecisa: true })), ENTRADA);
  igual(r.busca.consultas[0].foco, "qualquer termo + explant + sterilization");
  const r2 = await executarCamadas(depsFalsos(redeCamadas()), ENTRADA);
  igual(r2.busca.consultas[0].foco, "termos juntos + explant + sterilization");
});

teste("busca: termo longo é encurtado; âncoras do procedimento obrigatórias; precisa (2 termos juntos) e ampla", () => {
  igual(termoCurto("endophytic bacteria potato micropropagation"), "endophytic bacteria potato");
  const q = consultasGuiadas(["sodium hypochlorite", "phytotoxicity", "explant survival"], [["explant", "in vitro"], ["sterilization"]]);
  verdade(/^\(\(TITLE:"sodium hypochlorite".*AND \(TITLE:"phytotoxicity"/.test(q.precisa) && !/survival/.test(q.precisa), q.precisa);
  verdade(/ OR \(TITLE:"explant survival"/.test(q.ampla), q.ampla);
  const fim = ' AND ((TITLE:"explant" OR ABSTRACT:"explant") OR (TITLE:"in vitro" OR ABSTRACT:"in vitro")) AND ((TITLE:"sterilization" OR ABSTRACT:"sterilization")) AND (SRC:MED OR SRC:PMC)';
  [q.precisa, q.ampla].forEach((c) => verdade(c.endsWith(fim), c));
  igual(consultasGuiadas(["só"], []).precisa, null);
  const semRepetir = consultasGuiadas(["In vitro", "endophytic bacteria"], [["explant", "in vitro"]]);
  verdade(semRepetir.precisa === null && !/"In vitro" OR/.test(semRepetir.ampla) && /endophytic bacteria/.test(semRepetir.ampla), "termo igual à âncora sai: " + semRepetir.ampla);
  igual(consultasGuiadas(["in vitro"], [["in vitro"]]).ampla, null);
});

teste("busca: Europe PMC lento esgota o tempo da etapa, sem travar as camadas", async () => {
  const rede = redeCamadas(), fetch0 = rede.fetch;
  rede.fetch = async (url, init) => (String(url).includes("europepmc") ? new Promise((_, nao) => { const e = new Error("The operation was aborted due to timeout"); e.name = "TimeoutError"; setTimeout(() => nao(e), 30); }) : fetch0(url, init));
  const r = await executarCamadas(depsFalsos(rede, { buscaMaxMs: 200 }), ENTRADA);
  const epmc = r.busca.bases.find((b) => b.base === "Europe PMC");
  igual(epmc.achados, 0); igual(epmc.erro, "o Europe PMC não respondeu a tempo");
  verdade(r.proposta && r.proposta.propostas.length, "a proposta sai mesmo sem artigo novo");
});

teste("executarCamadas: proposta sem modelo disponível fica só com o diagnóstico e um aviso", async () => {
  const r = await executarCamadas(depsFalsos(redeCamadas({ propostaFora: true })), ENTRADA);
  igual(r.proposta, null); verdade(r.diagnostico.aspectos.length === 3 && /proposta indisponível/.test(r.avisos[0]), r.avisos[0]);
});

teste("executarCamadas: resposta vazia (intermitente no modelo grátis) tenta mais uma vez no mesmo modelo; duas vazias, desiste", async () => {
  const rede = redeCamadas({ vazias: 1 });
  const r = await executarCamadas(depsFalsos(rede), ENTRADA);
  igual(r.diagnostico.aspectos.length, 3); igual(r.modelos.diagnostico, "teste/modelo:free");
  igual(rede.chamadas.filter((c) => c === "modelo:teste/modelo:free").length, 3, "2 no diagnóstico (1 vazia) e 1 na proposta");
  let erro = null;
  try { await executarCamadas(depsFalsos(redeCamadas({ vazias: 2 })), ENTRADA); } catch (e) { erro = e; }
  verdade(erro && /teste\/modelo:free: resposta vazia/.test(erro.message), erro && erro.message);
});

teste("executarCamadas: sem nenhum modelo, o erro diz o motivo", async () => {
  let erro = null;
  try { await executarCamadas({ ...depsFalsos(redeCamadas()), env: {} }, ENTRADA); } catch (e) { erro = e; }
  verdade(erro && /diagnóstico indisponível/.test(erro.message), erro && erro.message);
});

/* ---------- lado do app e plano B ---------- */
teste("guardarNovos: fonte nova com DOI conferido entra pendente; a que o banco já tem não é tocada", async () => {
  const consultas = [], inseridas = [];
  const banco = {
    selecionar: async (tabela, filtro) => { consultas.push(tabela + "?" + decodeURIComponent(filtro)); return [{ chave_externa: "doi:10.1/ja-curada" }]; },
    inserir: async (tabela, linhas) => { inseridas.push(...linhas.map((l) => ({ tabela, ...l }))); return linhas; }
  };
  const novos = [
    { chave_externa: "doi:10.1/ja-curada", doi: "10.1/ja-curada", titulo: "Já curada" },
    { chave_externa: "doi:10.1/nova", doi: "10.1/nova", titulo: "Nova", ano: 2024, url: "https://doi.org/10.1/nova" },
    { chave_externa: "doi:10.1/nova", doi: "10.1/nova", titulo: "Nova repetida" }
  ];
  const r = await guardarNovos({ banco, agora: () => Date.parse("2026-12-07T12:00:00Z") }, novos, { procedimento: "desinfestacao", chaves: ["desinf.naocl"] });
  igual(r.gravadas, 1); igual(r.jaTinha, 1);
  verdade(/^fontes\?chave_externa=in\.\("doi:10\.1\/ja-curada","doi:10\.1\/nova"\)/.test(consultas[0]), consultas[0]);
  igual(inseridas.length, 1); igual(inseridas[0].tabela, "fontes"); igual(inseridas[0].status, "aprovada_juiz_pendente");
  igual(inseridas[0].procedimentos[0], "desinfestacao"); verdade(inseridas[0].doi_verificado_em, "data da conferência");
  igual((await guardarNovos({ agora: Date.now }, novos)).gravadas, 0, "sem banco não grava");
});

teste("app: pedido 'camadas' dos 4 exemplos traz métricas, objetivos, contexto e fontes conhecidas", () => {
  const B = carregarApp(), ids = new Set(B.FICHAS.map((f) => f.id)), resumo = [];
  for (const id of PADRAO) {
    const u = analiseDoExemplo(B, id), e = B.camadas.montarEntrada(u);
    igual(e.tipo, "camadas"); igual(e.procedimento, id);
    verdade(e.metricas.length > 3 && e.opcoes.length > 0 && e.relacoes.length > 0, id + ": " + JSON.stringify({ m: e.metricas.length, o: e.opcoes.length, r: e.relacoes.length }));
    verdade(e.fichas.length > 0 && e.fichas.length <= 20 && e.fichas.every((f) => ids.has(f.id)), id + ": fichas");
    verdade(e.opcoes.every((o) => o.fontes.every((f) => ids.has(f))), id + ": fontes das opções");
    verdade(e.ancoras.length && e.chaves.length && e.termos.length, id + ": termos de busca");
    verdade(!JSON.stringify(e).includes(u.entrada.texto.split("\n")[1] || "\u0000"), id + ": os dados brutos não vão no pedido");
    verdade(JSON.stringify(e).length < 60000, id + ": pedido grande demais (" + JSON.stringify(e).length + ")");
    igual(e.assinatura, B.camadas.assinatura(u.entrada));
    resumo.push(id + " " + e.metricas.length + "m/" + e.fichas.length + "f/" + e.veredictos.length + "v");
  }
  const d = B.camadas.montarEntrada(analiseDoExemplo(B, "desinfestacao"));
  verdade(d.contexto.some((c) => c.id === "explante" && c.origem !== "referência"), "o explante do exemplo vai com a origem");
  verdade(d.contexto.some((c) => c.referenciaIlustrativa) || d.contexto.every((c) => !c.referencia || c.referenciaFontes.length), "referência ilustrativa marcada");
  verdade(d.objetivos.length > 0 && d.objetivos.every((o) => o.estado), "objetivos com situação");
  return resumo.join(", ");
});

teste("app: o pedido vai em português (vírgula decimal, sim/não, metas com rótulo), sem nomes internos que a IA copiava", () => {
  const B = carregarApp(), T = B.camadas.texto;
  igual(T(3.2333), "3,233"); igual(T(0.07563), "0,0756"); igual(T(1024), "1.024"); igual(T(500000), "500.000"); igual(T(false), "não"); igual(T(0), "0");
  // só nomes que não são palavras do português ("parada" e "concorda" aparecem nos rótulos de verdade)
  const internos = /\b(invalido|temPontosCorte|temReferencia|melhorP|taxaMax|rendimentoImpossivel)\b|= ?(true|false)\b/;
  for (const id of PADRAO) {
    const e = B.camadas.montarEntrada(analiseDoExemplo(B, id));
    igual(e.versao, 2, id);
    e.metricas.forEach((m) => {
      verdade(typeof m.valor !== "boolean" && !(typeof m.valor === "number"), id + ": " + m.id + " vai como texto (" + JSON.stringify(m.valor) + ")");
      verdade(m.rotulo !== m.id, id + ": " + m.id + " sem rótulo");
    });
    e.objetivos.forEach((o) => {
      verdade(!internos.test(o.meta) && !internos.test(String(o.valor)), id + ": meta com nome interno: " + o.meta + " / " + o.valor);
      verdade(typeof o.valor !== "number" && typeof o.valor !== "boolean", id + ": valor do objetivo como texto: " + JSON.stringify(o.valor));
    });
  }
  const m = B.camadas.montarEntrada(analiseDoExemplo(B, "micropropagacao"));
  igual(m.metricas.find((x) => x.id === "taxaMax").valor, "3,233");
  const c = B.camadas.montarEntrada(analiseDoExemplo(B, "cim")), ctrl = c.objetivos.find((o) => /ontroles/.test(o.rotulo));
  verdade(ctrl && /: sim$/.test(ctrl.meta) && (ctrl.valor === "sim" || ctrl.valor === "não"), JSON.stringify(ctrl));
});

teste("camadas v2: regra de escrita nos dois prompts; objetivo pelo id vira o rótulo", () => {
  igual(VERSAO_CAMADAS, 2);
  const fontes = catalogoDeFontes(ENTRADA, [], []);
  verdade(mensagensDiagnostico(ENTRADA, fontes)[0].content.includes(REGRA_ESCRITA), "diagnóstico");
  verdade(mensagensProposta(ENTRADA, DIAG, fontes)[0].content.includes(REGRA_ESCRITA), "proposta");
  const d = objetivoPeloRotulo({ aspectos: [{ objetivo: "limpos" }, { objetivo: " LIMPOS " }, { objetivo: "Outro texto" }, {}] }, [{ id: "limpos", rotulo: "Explantes limpos" }]);
  igual(d.aspectos.map((a) => a.objetivo || "").join("|"), "Explantes limpos|Explantes limpos|Outro texto|");
});

teste("plano B: salvar-camadas grava sem citação de livro e o app reconhece o mesmo exemplo", async () => {
  const B = carregarApp(), logs = [];
  const { dados, resumo } = await salvarCamadas({ B, ids: ["desinfestacao", "nao-existe"], deps: depsFalsos(redeCamadas()), log: (m) => logs.push(m), anteriores: { cim: { salvoEm: "2026-12-01T00:00:00Z", assinatura: "y", resultado: {} } } });
  igual(resumo.map((r) => r.id + ":" + r.ok).join(), "desinfestacao:true,nao-existe:false");
  verdade(dados.cim, "o salvo antes de outro exemplo continua");
  const r = dados.desinfestacao.resultado;
  verdade(r.diagnostico && r.proposta, "diagnóstico e proposta salvos");
  const comLivro = { fontes: { L1: { tipo: "livro" }, F1: { tipo: "ficha" } }, diagnostico: { aspectos: [{ fontes: [{ id: "L1", trecho: "curto" }, { id: "F1", trecho: "ok" }] }] }, proposta: null };
  const limpo = semCitacaoDeLivro(comLivro);
  verdade(!limpo.diagnostico.aspectos[0].fontes[0].trecho && limpo.diagnostico.aspectos[0].fontes[1].trecho === "ok", "citação de livro sai, a de artigo fica");
  B.CAMADAS_SALVAS = dados;
  const u = analiseDoExemplo(B, "desinfestacao");
  verdade(B.camadas.salvoPara(u), "o app acha o salvo do exemplo");
  u.entrada.condicoes = { ...u.entrada.condicoes, tegumento: "ferido na manipulação" };
  verdade(!B.camadas.salvoPara(u), "com outro contexto, o salvo não vale");
  verdade(/diagnóstico por teste\/modelo:free/.test(B.camadas.resumoTrilha({ estado: "concluido", resultado: r })), "linha do relatório");
});

teste("plano B: só o diagnóstico (a proposta não saiu) não substitui um salvo completo; sem salvo completo, grava", async () => {
  const B = carregarApp(), logs = [];
  const completoAntes = { salvoEm: "2026-12-01T00:00:00Z", assinatura: "y", resultado: { diagnostico: { aspectos: [{}] }, proposta: { propostas: [{}] } } };
  const parcialAntes = { salvoEm: "2026-12-02T00:00:00Z", assinatura: "z", resultado: { diagnostico: { aspectos: [{}] }, proposta: null } };
  const deps = depsFalsos(redeCamadas({ propostaFora: true }));
  const a = await salvarCamadas({ B, ids: ["desinfestacao"], deps, log: (m) => logs.push(m), anteriores: { desinfestacao: completoAntes } });
  igual(a.dados.desinfestacao, completoAntes);
  igual(a.resumo[0].ok, false);
  verdade(logs.some((m) => /fica o completo de 2026-12-01/.test(m)), logs.join(" | "));
  const b = await salvarCamadas({ B, ids: ["desinfestacao"], deps: depsFalsos(redeCamadas({ propostaFora: true })), log: () => {}, anteriores: { desinfestacao: parcialAntes } });
  verdade(b.resumo[0].ok && b.dados.desinfestacao.resultado.proposta === null && b.dados.desinfestacao.salvoEm !== parcialAntes.salvoEm, "parcial novo troca parcial antigo");
});

export async function rodar(filtro) {
  let ok = 0, falhas = 0;
  for (const t of testes) {
    if (filtro && !filtro.test("camadas " + t.nome)) continue;
    try { const extra = await t.fn(); ok++; console.log("  ok   camadas · " + t.nome + (extra ? "  (" + extra + ")" : "")); }
    catch (e) { falhas++; console.log("  FALHA camadas · " + t.nome + ": " + e.message); }
  }
  return { ok, falhas };
}

if (process.argv[1] && process.argv[1].replace(/\\/g, "/").endsWith("testes/camadas.mjs")) {
  const r = await rodar(process.argv[2] ? new RegExp(process.argv[2], "i") : null);
  console.log(r.ok + " passaram, " + r.falhas + " falharam");
  process.exitCode = r.falhas ? 1 : 0;
}
