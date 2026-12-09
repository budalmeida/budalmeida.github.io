// BioInsight — IA em camadas, no computador de casa (pedido tipo "camadas").
//
// 1. Diagnóstico: lê métricas, objetivos, contexto (com a origem de cada dado), relações avaliadas,
//    veredictos do juiz e fichas, e diz aspecto por aspecto o que está adequado, o que precisa
//    melhorar e o que é crítico em relação ao objetivo. NÃO decide nem recomenda.
// 2. Busca guiada: cada aspecto "melhorar" ou "crítico" vira uma busca (biblioteca do app, fichas de
//    livros no banco, Europe PMC). DOI novo só entra conferido no Crossref.
// 3. Proposta: outra chamada recebe o diagnóstico, os achados e as opções do catálogo, propõe ações
//    ligadas aos aspectos e toma a decisão.
//
// As duas saídas passam por validação: só ids de fonte recebidos; trecho só se for literal do texto
// recebido; proposta sem fonte conferida vira "hipótese"; nada com mais de 15 palavras seguidas
// copiadas de ficha de livro. Usa os mesmos modelos e o mesmo controle de cota do juiz de casa.

import { chamarModelo, ehGeminiDireto } from "../supabase/functions/_shared/openrouter.js";
import { extrairJson } from "../supabase/functions/_shared/validar.js";
import { contemTrecho, contarPalavras, normalizar, verificarDoi } from "../supabase/functions/_shared/verificar.js";
import { buscar as buscarEuropePmc } from "../supabase/functions/_shared/europepmc.js";

// 2: valores e metas em português no pedido, regra de escrita no prompt e objetivo pelo rótulo (o resultado da 1 não é reaproveitado)
export const VERSAO_CAMADAS = 2;
// a IA copia o formato do que recebe: o app já manda tudo em português, e isto reforça
export const REGRA_ESCRITA = "Escreva em português do Brasil, como num relatório: números com vírgula decimal (3,23; 0,076; 7,6%), \"sim\"/\"não\" em vez de true/false, e nunca nomes internos de variáveis ou ids (como invalido, temPontosCorte, melhorP): use o rótulo que veio junto.";
export const MAX_ASPECTOS = 8, MAX_PROPOSTAS = 6, MAX_BUSCAS = 3, MAX_NOVOS = 6, MAX_PALAVRAS_LIVRO = 15;
export const SITUACOES = ["adequado", "melhorar", "critico", "sem-dado"];
const CONFIANCAS = ["alta", "media", "baixa"];

const corta = (s, n) => (typeof s === "string" ? s.trim().replace(/\s+/g, " ").slice(0, n) : typeof s === "number" ? String(s) : "");
const textoLista = (l, n, max) => (Array.isArray(l) ? l : []).map((x) => corta(x, n)).filter(Boolean).slice(0, max);

/* ---------- cópia de livro ---------- */

/* O texto tem mais de n palavras seguidas iguais às de algum texto de livro? */
export function copiaLonga(texto, textosLivro, n = MAX_PALAVRAS_LIVRO) {
  const palavras = normalizar(texto).split(" ").filter(Boolean);
  if (palavras.length <= n) return false;
  const alvos = (textosLivro || []).map((t) => " " + normalizar(t) + " ").filter((t) => t.trim());
  if (!alvos.length) return false;
  for (let i = 0; i + n < palavras.length; i++) {
    const janela = " " + palavras.slice(i, i + n + 1).join(" ") + " ";
    if (alvos.some((a) => a.includes(janela))) return true;
  }
  return false;
}

/* ---------- catálogo de fontes que as camadas podem citar ---------- */

/* fontes: Map id -> { id, tipo: "ficha" | "livro" | "juiz" | "novo", titulo, ano, doi, url, texto, paginas } */
export function catalogoDeFontes(entrada, livros = [], novos = []) {
  const m = new Map();
  (entrada.fichas || []).forEach((f) => {
    if (!f || !/^F\d+$/.test(String(f.id))) return;
    m.set(f.id, { id: f.id, tipo: "ficha", titulo: f.titulo || "", ano: f.ano || null, doi: f.doi || null, url: f.doi ? "https://doi.org/" + f.doi : null, texto: [f.sustenta, f.trecho].filter(Boolean).join(" ") });
  });
  let j = 0;
  (entrada.veredictos || []).forEach((v) => {
    if (!v || !v.fonte) return;
    if (/^F\d+$/.test(v.fonte)) { if (!m.has(v.fonte)) m.set(v.fonte, { id: v.fonte, tipo: "ficha", titulo: v.titulo || "", ano: v.ano || null, doi: v.doi || null, url: v.doi ? "https://doi.org/" + v.doi : null, texto: v.trecho || "" }); return; }
    if (v.livro) return; // ficha de livro chega pelo banco, com a citação curta
    const id = "J" + ++j;
    m.set(id, { id, tipo: "juiz", titulo: v.titulo || "", ano: v.ano || null, doi: v.doi || null, url: v.doi ? "https://doi.org/" + v.doi : null, texto: v.trecho || "", chave: v.fonte });
  });
  livros.forEach((l, i) => {
    const id = "L" + (i + 1);
    m.set(id, { id, tipo: "livro", titulo: l.titulo || "livro", ano: l.ano || null, doi: null, url: null, paginas: l.paginas || "", capitulo: l.capitulo || "", texto: [l.resumo_proprio, l.citacao].filter(Boolean).join(" "), citacao: l.citacao || "" });
  });
  novos.forEach((n, i) => {
    const id = "N" + (i + 1);
    m.set(id, { id, tipo: "novo", titulo: n.titulo, ano: n.ano, doi: n.doi, url: n.url || (n.doi ? "https://doi.org/" + n.doi : null), periodico: n.periodico || "", aberto: !!n.texto_aberto, texto: n.resumo || "", aspecto: n.aspecto || null });
  });
  return m;
}
const textosDeLivro = (fontes) => [...fontes.values()].filter((f) => f.tipo === "livro").map((f) => f.texto);

/* Fontes citadas por uma camada: só ids recebidos; trecho só se for literal (de livro, só da
   citação curta e com até 15 palavras). Devolve [{ id, trecho? }]. */
export function filtrarFontes(lista, fontes, correcoes, onde) {
  const saida = [], vistos = new Set();
  (Array.isArray(lista) ? lista : []).forEach((x) => {
    const id = typeof x === "string" ? x.trim() : x && typeof x.id === "string" ? x.id.trim() : "";
    if (!id || vistos.has(id)) return;
    const f = fontes.get(id);
    if (!f) { correcoes.push(onde + ": fonte " + id + " não recebida, removida"); return; }
    vistos.add(id);
    const item = { id };
    const trecho = x && typeof x.trecho === "string" ? x.trecho.trim() : "";
    if (trecho) {
      const base = f.tipo === "livro" ? f.citacao : f.texto;
      const curto = f.tipo !== "livro" || contarPalavras(trecho) <= MAX_PALAVRAS_LIVRO;
      if (curto && contemTrecho(base, trecho)) item.trecho = corta(trecho, 300);
      else correcoes.push(onde + ": trecho de " + id + " não confere com o texto recebido, removido");
    }
    saida.push(item);
  });
  return saida;
}

/* ---------- camada 1: diagnóstico ---------- */

// frases que decidem ou recomendam não cabem no diagnóstico
const RECOMENDA = /\b(recomend\w*|sugir\w*|suger\w*|sugere-se|deve-se|devem-se|aument[ea]r?|reduz[ai]r?|tro(?:que|car)|adot(?:e|ar)|substitu(?:a|ir)|usar|use)\b/i;
const tirarRecomendacao = (texto, correcoes, onde) => {
  const frases = String(texto || "").split(/(?<=[.!?])\s+/);
  const ficam = frases.filter((f) => !RECOMENDA.test(f));
  if (ficam.length < frases.length) correcoes.push(onde + ": frase com recomendação removida (o diagnóstico não decide)");
  return ficam.join(" ");
};

export function validarDiagnostico(obj, fontes) {
  const correcoes = [], livro = textosDeLivro(fontes);
  const lista = obj && Array.isArray(obj.aspectos) ? obj.aspectos : [];
  if (!lista.length) return { erro: "diagnóstico sem aspectos" };
  if (lista.length > MAX_ASPECTOS) correcoes.push("mais de " + MAX_ASPECTOS + " aspectos: ficaram os primeiros");
  const mapa = {};
  const aspectos = lista.slice(0, MAX_ASPECTOS).map((a, i) => {
    const id = "A" + (i + 1), onde = id;
    if (a && a.id) mapa[String(a.id)] = id;
    mapa[id] = id;
    ["acao", "acoes", "recomendacao", "recomendacoes", "decisao", "proposta"].forEach((k) => { if (a && a[k] !== undefined) correcoes.push(onde + ": campo de ação \"" + k + "\" ignorado (o diagnóstico não decide)"); });
    let situacao = a && a.situacao;
    if (situacao === "crítico") situacao = "critico";
    if (!SITUACOES.includes(situacao)) { correcoes.push(onde + ": situação \"" + situacao + "\" fora da lista, virou sem-dado"); situacao = "sem-dado"; }
    let leitura = tirarRecomendacao(corta(a && a.leitura, 500), correcoes, onde);
    if (copiaLonga(leitura, livro)) { correcoes.push(onde + ": leitura copiava ficha de livro, removida"); leitura = ""; }
    const cit = filtrarFontes(a && a.fontes, fontes, correcoes, onde);
    const confianca = CONFIANCAS.includes(a && a.confianca) ? a.confianca : "baixa";
    return {
      id, titulo: corta(a && a.titulo, 90) || "Aspecto " + (i + 1), situacao,
      valor: corta(a && a.valor, 90), referencia: corta(a && a.referencia, 140), objetivo: corta(a && a.objetivo, 140),
      leitura, fontes: cit, confianca
    };
  });
  // com fonte; sem fonte mas comparando o medido com a meta ou a referência: "medido"; senão, hipótese
  aspectos.forEach((a) => { a.natureza = a.fontes.length ? "com-fonte" : a.valor && (a.referencia || a.objetivo) ? "medido" : "hipotese"; });
  const ids = new Set(aspectos.map((a) => a.id)), id = (x) => mapa[String(x)] || null;
  const conexoes = (Array.isArray(obj.conexoes) ? obj.conexoes : []).map((c) => ({ de: id(c && c.de), para: id(c && c.para), texto: corta(c && c.texto, 200) }))
    .filter((c) => c.de && c.para && c.de !== c.para && ids.has(c.de) && ids.has(c.para)).slice(0, 8);
  const buscas = (Array.isArray(obj.buscas) ? obj.buscas : []).map((b) => ({ aspecto: id(b && b.aspecto), pergunta: corta(b && b.pergunta, 200), termos: textoLista(b && b.termos, 60, 5) }))
    .filter((b) => b.aspecto && b.termos.length).slice(0, MAX_BUSCAS * 2);
  return { diagnostico: { aspectos, conexoes, lacunas: textoLista(obj.lacunas, 200, 6), buscas }, correcoes };
}

/* Que aspectos viram busca: os críticos primeiro, depois os "melhorar"; termos do próprio
   diagnóstico ou, na falta, os termos dos conceitos do ensaio. */
export function intencoesDeBusca(diagnostico, entrada) {
  const peso = { critico: 0, melhorar: 1 };
  return diagnostico.aspectos.filter((a) => a.situacao in peso)
    .sort((x, y) => peso[x.situacao] - peso[y.situacao]).slice(0, MAX_BUSCAS)
    .map((a) => {
      const b = diagnostico.buscas.find((x) => x.aspecto === a.id);
      return { aspecto: a.id, titulo: a.titulo, pergunta: b ? b.pergunta : a.titulo, termos: (b && b.termos.length ? b.termos : (entrada.termos || [])).slice(0, 4) };
    }).filter((i) => i.termos.length);
}

/* ---------- camada 2: proposta ---------- */

export function validarProposta(obj, fontes, diagnostico, idsOpcoes) {
  const correcoes = [], livro = textosDeLivro(fontes);
  const aspectos = new Set(diagnostico.aspectos.map((a) => a.id)), opcoes = new Set(idsOpcoes || []);
  const lista = obj && Array.isArray(obj.propostas) ? obj.propostas : [];
  if (!lista.length) return { erro: "proposta sem ações" };
  const propostas = [];
  lista.slice(0, MAX_PROPOSTAS).forEach((p, i) => {
    const onde = "P" + (i + 1);
    const aspecto = p && aspectos.has(String(p.aspecto)) ? String(p.aspecto) : null;
    if (!aspecto) { correcoes.push(onde + ": não liga a um aspecto do diagnóstico, removida"); return; }
    const acao = corta(p.acao, 320), porque = corta(p.porque, 450);
    if (!acao) { correcoes.push(onde + ": sem ação, removida"); return; }
    if (copiaLonga(acao + " " + porque, livro)) { correcoes.push(onde + ": copiava ficha de livro, removida"); return; }
    let opcao = p.opcao === null || p.opcao === undefined || p.opcao === "" ? null : String(p.opcao);
    if (opcao && !opcoes.has(opcao)) { correcoes.push(onde + ": opção " + opcao + " não está no catálogo, tratada como ação nova"); opcao = null; }
    const cit = filtrarFontes(p.fontes, fontes, correcoes, onde);
    const prioridade = Math.min(3, Math.max(1, Math.round(Number(p.prioridade) || 2)));
    propostas.push({ id: onde, aspecto, acao, porque, opcao, fontes: cit, prioridade, conferir: corta(p.conferir, 240), risco: corta(p.risco, 240), natureza: cit.length ? "com-fonte" : "hipotese" });
  });
  if (!propostas.length) return { erro: "nenhuma proposta válida" };
  propostas.sort((a, b) => a.prioridade - b.prioridade);
  const d = (obj && obj.decisao) || {};
  let decisao = { escolha: corta(d.escolha, 320), justificativa: corta(d.justificativa, 600), rever: corta(d.rever, 240) };
  if (copiaLonga(decisao.escolha + " " + decisao.justificativa, livro)) { correcoes.push("decisão copiava ficha de livro, removida"); decisao = { escolha: "", justificativa: "", rever: "" }; }
  return { proposta: { propostas, decisao, limitacoes: textoLista(obj.limitacoes, 240, 5) }, correcoes };
}

/* ---------- prompts ---------- */

const fontesParaPrompt = (fontes) => [...fontes.values()].map((f) => ({
  id: f.id, tipo: f.tipo, titulo: f.titulo, ano: f.ano,
  texto: f.tipo === "livro" ? undefined : corta(f.texto, f.tipo === "novo" ? 1400 : 600),
  resumo_proprio: f.tipo === "livro" ? corta(f.texto, 600) : undefined, citacao: f.tipo === "livro" ? f.citacao : undefined,
  paginas: f.paginas || undefined
}));

const REGRAS_FONTES = [
  "Cite fontes só pelos ids recebidos (F…, L…, J…, N…). Sem fonte, deixe \"fontes\": [] e o item vira hipótese.",
  "Trecho, se houver, é cópia literal do texto da fonte recebida. De ficha de livro (L…) só da citação, com no máximo 15 palavras.",
  "Valor de referência marcado como ilustrativo não sustenta nada.",
  "Português, frases curtas, sem jargão desnecessário."
].map((r) => "- " + r).join("\n");

/* O campo "objetivo" de cada aspecto vai para a tela: se a IA mandar o id do objetivo (ex.: "eficiencia"),
   troca pelo rótulo que veio no pedido. */
export function objetivoPeloRotulo(diagnostico, objetivos) {
  const porId = new Map((objetivos || []).map((o) => [String(o.id).toLowerCase(), o.rotulo]));
  ((diagnostico && diagnostico.aspectos) || []).forEach((a) => {
    const r = a.objetivo && porId.get(String(a.objetivo).trim().toLowerCase());
    if (r) a.objetivo = r;
  });
  return diagnostico;
}

export function mensagensDiagnostico(entrada, fontes) {
  const sistema = "Você é a CAMADA DE DIAGNÓSTICO do BioInsight, um app de ensino de biotecnologia. Recebe o resultado de um experimento (métricas e objetivos da finalidade), o contexto do experimento com a origem de cada dado (informado, exemplo ou referência), as relações avaliadas pelo motor, os veredictos do juiz de fontes, as hipóteses sem fonte e as fontes. " +
    "Diga, aspecto por aspecto e em relação aos objetivos, o que está adequado, o que precisa melhorar e o que é crítico. Você NÃO decide e NÃO recomenda ações: não escreva o que fazer; outra camada fará isso.\n" + REGRAS_FONTES + "\n" + REGRA_ESCRITA + "\n" +
    "Responda só com JSON: {\"aspectos\":[{\"id\":\"A1\",\"titulo\":\"...\",\"situacao\":\"adequado|melhorar|critico|sem-dado\",\"valor\":\"valor medido, com unidade\",\"referencia\":\"meta ou faixa de referência, com unidade\",\"objetivo\":\"rótulo do objetivo ligado\",\"leitura\":\"o que o dado mostra, sem recomendar\",\"fontes\":[{\"id\":\"F12\",\"trecho\":\"opcional\"}],\"confianca\":\"alta|media|baixa\"}],\"conexoes\":[{\"de\":\"A1\",\"para\":\"A2\",\"texto\":\"como um aspecto afeta o outro\"}],\"lacunas\":[\"dado que falta para avaliar\"],\"buscas\":[{\"aspecto\":\"A2\",\"pergunta\":\"o que procurar na literatura\",\"termos\":[\"termos em inglês\"]}]}\n" +
    "No máximo " + MAX_ASPECTOS + " aspectos. Para cada aspecto \"melhorar\" ou \"critico\", uma busca com 2 a 4 termos em inglês, cada termo com 1 a 3 palavras, do jeito que aparecem em títulos de artigos (ex.: \"sodium hypochlorite\", \"explant browning\").";
  // sem as opções do catálogo: o diagnóstico não decide (e não deve ser puxado para uma ação)
  const { fichas, opcoes, assinatura, idAnalise, chaves, termos, ancoras, tipo, versao, forcar, ...resto } = entrada;
  // o veredicto aponta para o id que a camada pode citar (F… ou J…)
  const idDe = (chave) => { for (const [id, f] of fontes) if (id === chave || f.chave === chave) return id; return null; };
  const dados = { ...resto, veredictos: (entrada.veredictos || []).map((v) => ({ afirmacao: v.afirmacao, fonte: idDe(v.fonte), veredito: v.veredito })).filter((v) => v.fonte), fontes: fontesParaPrompt(fontes) };
  return [{ role: "system", content: sistema }, { role: "user", content: JSON.stringify(dados) }];
}

export function mensagensProposta(entrada, diagnostico, fontes) {
  const sistema = "Você é a CAMADA DE PROPOSTA do BioInsight. Recebe o diagnóstico já validado (aspectos A…), as fontes (fichas F…, livros L…, fontes do juiz J… e artigos novos N…, achados pela busca guiada com DOI conferido) e as opções de decisão do catálogo do app (ids), cada uma com o que a disparou. " +
    "Proponha ações ligadas aos aspectos do diagnóstico e tome uma decisão para o próximo ensaio.\n" + REGRAS_FONTES + "\n" + REGRA_ESCRITA + "\n" +
    "- Cada proposta liga a um aspecto (id A…). Prefira as opções do catálogo quando couberem (campo \"opcao\" com o id); ação fora do catálogo é permitida, com \"opcao\": null.\n" +
    "- Diga como conferir o efeito e o risco.\n" +
    "Responda só com JSON: {\"propostas\":[{\"aspecto\":\"A1\",\"acao\":\"...\",\"porque\":\"...\",\"opcao\":\"id do catálogo ou null\",\"fontes\":[{\"id\":\"N1\",\"trecho\":\"opcional\"}],\"prioridade\":1,\"conferir\":\"...\",\"risco\":\"...\"}],\"decisao\":{\"escolha\":\"...\",\"justificativa\":\"...\",\"rever\":\"quando rever\"},\"limitacoes\":[\"...\"]}\n" +
    "No máximo " + MAX_PROPOSTAS + " propostas; prioridade 1 é a primeira a fazer.";
  const dados = { procedimento: entrada.procNome || entrada.procedimento, organismo: entrada.organismo, finalidade: entrada.finalidade, objetivos: entrada.objetivos, diagnostico, opcoes: entrada.opcoes, hipoteses: entrada.hipoteses, fontes: fontesParaPrompt(fontes) };
  return [{ role: "system", content: sistema }, { role: "user", content: JSON.stringify(dados) }];
}

/* ---------- chamadas ---------- */

/* Modelos das camadas: os fortes do juiz de casa e, por último, os leves da triagem (respondem
   quando os fortes gratuitos estão sobrecarregados; o nome do modelo usado aparece na tela).
   CAMADAS_MODELOS no .env troca a lista inteira. */
export function modelosCamadas(env) {
  const lista = String(env.CAMADAS_MODELOS || [env.JUIZ_MODELO_FORTE, env.JUIZ_MODELO_TRIAGEM].filter(Boolean).join(","))
    .split(",").map((s) => s.trim()).filter(Boolean);
  return lista.filter((m, i) => lista.indexOf(m) === i);
}

/* Tenta os modelos em ordem até um devolver JSON que passe na validação. */
export const TENTATIVAS_VAZIA = 2; // modelo grátis às vezes devolve resposta vazia (intermitente): mais uma vez no mesmo modelo
async function pedirJson(deps, mensagens, validar, rotulo) {
  const erros = [];
  for (const modelo of deps.modelos) {
    if (ehGeminiDireto(modelo) && !deps.env.GEMINI_API_KEY) continue;
    if (!ehGeminiDireto(modelo) && !deps.env.OPENROUTER_API_KEY) continue;
    if (deps.cota && !deps.cota.disponivel(modelo)) { erros.push(modelo + ": sem cota agora"); continue; }
    const inicio = deps.agora(), resta = (deps.prazo || Infinity) - inicio;
    if (resta < 20000) { erros.push(modelo + ": sem tempo para outra tentativa"); break; }
    try {
      const chamar = () => {
        const timeoutMs = Math.min(150000, (deps.prazo || Infinity) - deps.agora());
        return chamarModelo(deps.fetch, { chave: deps.env.OPENROUTER_API_KEY, chaveGemini: deps.env.GEMINI_API_KEY, modelo, mensagens, timeoutMs, maxTokens: 5000, raciocinio: "MEDIUM" });
      };
      let r;
      for (let vez = 1; ; vez++) {
        r = deps.cota ? await deps.cota.chamar(modelo, chamar, deps.prazo || Infinity) : await chamar();
        if (String(r.texto || "").trim() || vez >= TENTATIVAS_VAZIA || (deps.prazo || Infinity) - deps.agora() < 60000) break;
      }
      const obj = extrairJson(r.texto);
      if (!obj) { erros.push(modelo + (String(r.texto || "").trim() ? ": resposta sem JSON" : ": resposta vazia")); continue; }
      const v = validar(obj);
      if (v.erro) { erros.push(modelo + ": " + v.erro); continue; }
      return { ...v, modelo: r.modelo || modelo, ms: deps.agora() - inicio };
    } catch (e) {
      erros.push(modelo + ": " + String(e.message || e).slice(0, 140));
    }
  }
  throw new Error(rotulo + " indisponível (" + (erros.join("; ") || "nenhum modelo configurado") + ")");
}

/* Fichas de livro do banco (só com a chave de serviço), pelas chaves de conceito do ensaio. */
async function buscarLivros(deps, entrada) {
  const chaves = (entrada.chaves || []).filter((k) => /^[\w.-]+$/.test(k)).slice(0, 12);
  if (!deps.banco || !chaves.length) return [];
  const ov = "chaves=ov.{" + chaves.map((k) => '"' + k + '"').join(",") + "}";
  const linhas = (await deps.banco.selecionar("fichas_leitura", ov + "&select=id,capitulo,paginas,chaves,resumo_proprio,citacao,fontes(titulo,ano,autores)&limit=6")) || [];
  return linhas.map((l) => ({ titulo: (l.fontes && l.fontes.titulo) || "livro", ano: l.fontes && l.fontes.ano, capitulo: l.capitulo, paginas: l.paginas, resumo_proprio: l.resumo_proprio || "", citacao: contarPalavras(l.citacao) <= MAX_PALAVRAS_LIVRO ? l.citacao || "" : "" }));
}

/* Busca guiada no Europe PMC; DOI novo só fica se o Crossref confirmar.
   Termo do diagnóstico com mais de 3 palavras é encurtado (a consulta procura a frase exata) e
   termo que repete uma âncora sai. As âncoras do procedimento (grupos obrigatórios, vindos do app)
   mantêm a busca na área certa. Por aspecto: primeiro a consulta precisa (os 2 primeiros termos
   juntos); se não achar nada, a ampla (qualquer termo). Os aspectos correm em paralelo, e a etapa
   toda tem um tempo máximo (o Europe PMC às vezes leva 20 s ou mais por consulta). */
export const BUSCA_MAX_MS = 60000;
export const termoCurto = (t) => String(t || "").trim().split(/\s+/).slice(0, 3).join(" ");
const limparTermo = (s) => String(s || "").replace(/["()\[\]:{}^~*?\/]/g, " ").replace(/\s+/g, " ").trim();
const campo = (t) => `(TITLE:"${t}" OR ABSTRACT:"${t}")`;
const algum = (lista) => "(" + lista.map(campo).join(" OR ") + ")";
export function consultasGuiadas(termos, ancoras) {
  const grupos = (Array.isArray(ancoras) ? ancoras : []).map((g) => (Array.isArray(g) ? g : [g]).map(limparTermo).filter((t) => t.length > 1)).filter((g) => g.length).slice(0, 3);
  const deAncora = new Set(grupos.flat().map((t) => t.toLowerCase()));
  const lista = [...new Set(termos.map(limparTermo).filter((t) => t.length > 2 && !deAncora.has(t.toLowerCase())))].slice(0, 4);
  if (!lista.length) return { precisa: null, ampla: null };
  const resto = grupos.map((g) => " AND " + algum(g)).join("") + " AND (SRC:MED OR SRC:PMC)";
  return {
    precisa: lista.length > 1 ? "(" + lista.slice(0, 2).map(campo).join(" AND ") + ")" + resto : null,
    ampla: algum(lista) + resto
  };
}
const rotuloAncora = (ancoras) => (Array.isArray(ancoras) && ancoras.length ? " + " + ancoras.map((g) => (Array.isArray(g) ? g[0] : g)).join(" + ") : "");

async function buscarFocado(deps, termos, entrada, limite) {
  const q = consultasGuiadas(termos, entrada.ancoras), marca = rotuloAncora(entrada.ancoras);
  if (!q.ampla) return { itens: [], foco: "sem termo além das âncoras" };
  const resta = () => limite - deps.agora();
  const pedir = (consulta) => buscarEuropePmc(deps.fetch, consulta, { maximo: 4, timeoutMs: Math.max(1000, Math.min(35000, resta())) });
  let erro = null;
  if (q.precisa) {
    try { const itens = await pedir(q.precisa); if (itens.length) return { itens, foco: "termos juntos" + marca }; } catch (e) { erro = e; }
  }
  if (resta() < 5000) { if (erro) throw erro; return { itens: [], foco: "termos juntos" + marca }; }
  return { itens: await pedir(q.ampla), foco: "qualquer termo" + marca };
}

async function buscarNovos(deps, intencoes, conhecidos, entrada = {}) {
  const limite = deps.agora() + (deps.buscaMaxMs || BUSCA_MAX_MS);
  const porAspecto = await Promise.all(intencoes.map(async (i) => {
    const consulta = { aspecto: i.aspecto, termos: i.termos.map(termoCurto) };
    let achados = [];
    try {
      const r = await buscarFocado(deps, consulta.termos, entrada, limite);
      consulta.foco = r.foco;
      const candidatos = r.itens.filter((it) => it.doi && !conhecidos.has(it.doi)).slice(0, 4);
      const conferidos = await Promise.all(candidatos.map((it) => verificarDoi(deps.fetch, it.doi, it.titulo).catch(() => ({ ok: null }))));
      achados = candidatos.filter((it, k) => conferidos[k].ok === true).slice(0, 2).map((it) => ({ ...it, aspecto: i.aspecto }));
    } catch (e) { consulta.erro = /abort|timeout/i.test(String(e && e.message)) ? "o Europe PMC não respondeu a tempo" : String((e && e.message) || e).slice(0, 120); }
    return { consulta, achados };
  }));
  const novos = [];
  porAspecto.forEach(({ consulta, achados }) => {
    const proprios = achados.filter((n) => !novos.some((x) => x.doi === n.doi)).slice(0, Math.max(0, MAX_NOVOS - novos.length));
    novos.push(...proprios);
    consulta.achados = proprios.length;
  });
  return { novos, consultas: porAspecto.map((x) => x.consulta) };
}

/* Fontes novas da busca guiada (DOI conferido no Crossref): ficam na tabela fontes como
   pendentes de curadoria, como as que o juiz traz, para a próxima análise não buscar de novo.
   Só entra o que o banco ainda não tem: uma fonte já curada nunca volta a "pendente". */
export async function guardarNovos(deps, novos, entrada = {}) {
  if (!deps.banco || !novos.length) return { gravadas: 0, jaTinha: 0 };
  const chaves = [...new Set(novos.map((n) => n.chave_externa).filter(Boolean))];
  if (!chaves.length) return { gravadas: 0, jaTinha: 0 };
  const filtro = "chave_externa=in.(" + chaves.map((c) => encodeURIComponent('"' + String(c).replace(/"/g, "") + '"')).join(",") + ")&select=chave_externa";
  const ja = new Set(((await deps.banco.selecionar("fontes", filtro)) || []).map((x) => x.chave_externa));
  const agora = new Date(deps.agora()).toISOString();
  const linhas = novos.filter((n, i) => n.chave_externa && !ja.has(n.chave_externa) && novos.findIndex((x) => x.chave_externa === n.chave_externa) === i).map((n) => ({
    chave_externa: n.chave_externa, nivel: "artigo", titulo: n.titulo, autores: n.autores || "", ano: n.ano || null, periodico: n.periodico || "",
    doi: n.doi || null, pmid: n.pmid || null, pmcid: n.pmcid || null, url: n.url || null, licenca: n.licenca || null, texto_aberto: !!n.texto_aberto,
    resumo: n.resumo || "", procedimentos: [entrada.procedimento].filter(Boolean), chaves: entrada.chaves || [], status: "aprovada_juiz_pendente", doi_verificado_em: agora
  }));
  if (linhas.length) await deps.banco.inserir("fontes", linhas);
  return { gravadas: linhas.length, jaTinha: ja.size };
}

/* Roda as três etapas. deps: { fetch, env, modelos, cota?, banco?, agora, prazo? }.
   aoProgresso({ etapa, ... }) é chamado ao fim de cada etapa (o programa grava no pedido). */
export async function executarCamadas(deps, entrada, aoProgresso = async () => {}) {
  const t0 = deps.agora(), correcoes = [];
  const conhecidos = new Set((entrada.fichas || []).map((f) => f.doi).filter(Boolean));

  // livros: entram já no diagnóstico (são fichas que o app não tem)
  const tLivros = deps.agora();
  let livros = [], erroLivros = "";
  try { livros = await buscarLivros(deps, entrada); } catch (e) { erroLivros = String(e.message).slice(0, 120); }
  const msLivros = deps.agora() - tLivros;

  // 1. diagnóstico
  await aoProgresso({ etapa: "diagnosticando" });
  let fontes = catalogoDeFontes(entrada, livros, []);
  const d = await pedirJson(deps, mensagensDiagnostico(entrada, fontes), (o) => validarDiagnostico(o, fontes), "diagnóstico");
  correcoes.push(...d.correcoes.map((c) => "diagnóstico · " + c));
  objetivoPeloRotulo(d.diagnostico, entrada.objetivos);
  await aoProgresso({ etapa: "buscando", diagnostico: d.diagnostico });

  // 2. busca guiada pelo diagnóstico
  const intencoes = intencoesDeBusca(d.diagnostico, entrada);
  const tBusca = deps.agora();
  let novos = [], consultas = [], erroBusca = "";
  try { ({ novos, consultas } = await buscarNovos(deps, intencoes, conhecidos, entrada)); } catch (e) { erroBusca = String(e.message).slice(0, 120); }
  const msBusca = deps.agora() - tBusca;
  let guardadas = { gravadas: 0, jaTinha: 0 };
  try { guardadas = await guardarNovos(deps, novos, entrada); } catch (e) { guardadas.erro = String(e.message).slice(0, 120); }
  fontes = catalogoDeFontes(entrada, livros, novos);
  const bases = [
    { base: "Biblioteca do app", achados: (entrada.fichas || []).length, ms: 0 },
    { base: "Fichas de livros", achados: livros.length, ms: msLivros, erro: erroLivros || (deps.banco ? "" : "sem acesso ao banco") },
    { base: "Europe PMC", achados: novos.length, ms: msBusca, erro: erroBusca || [...new Set(consultas.filter((c) => c.erro).map((c) => c.erro))].join("; ") }
  ];
  await aoProgresso({ etapa: "propondo", diagnostico: d.diagnostico, busca: { intencoes, bases } });

  // 3. proposta
  let p = null, erroProposta = "";
  try {
    p = await pedirJson(deps, mensagensProposta(entrada, d.diagnostico, fontes), (o) => validarProposta(o, fontes, d.diagnostico, (entrada.opcoes || []).map((x) => x.id)), "proposta");
    correcoes.push(...p.correcoes.map((c) => "proposta · " + c));
  } catch (e) { erroProposta = e.message; }

  const fontesUsadas = {};
  fontes.forEach((f, id) => { fontesUsadas[id] = { tipo: f.tipo, titulo: f.titulo, ano: f.ano, doi: f.doi, url: f.url, paginas: f.paginas || undefined, capitulo: f.capitulo || undefined, aspecto: f.aspecto || undefined }; });
  return {
    versao: VERSAO_CAMADAS, etapa: "concluido",
    diagnostico: d.diagnostico, busca: { intencoes, consultas, bases, guardadas },
    proposta: p ? p.proposta : null, avisos: erroProposta ? [erroProposta + ": ficou só o diagnóstico."] : [],
    fontes: fontesUsadas, correcoes,
    modelos: { diagnostico: d.modelo, proposta: p ? p.modelo : null },
    tempos: { diagnosticoMs: d.ms, buscaMs: msBusca, propostaMs: p ? p.ms : null, totalMs: deps.agora() - t0 }
  };
}
