// Núcleo do juiz de fontes (sem nada específico do Deno: roda também nos testes do Node).
// deps = { fetch, banco (criarBanco), env: {OPENROUTER_API_KEY, GEMINI_API_KEY, JUIZ_MODELO_TRIAGEM,
//          JUIZ_MODELO_FORTE, JUIZ_SEM_TRIAGEM, JUIZ_ORCAMENTO_DIA, JUIZ_LIMITE_IP}, agora: () => ms }

import { sanearContexto, hashContexto, hashVeredicto, sha256 } from "./contexto.js";
import { passagensRelevantes, verificarDoi } from "./verificar.js";
import { montarConsulta, buscar, porIdentificador, textoCompleto, licencaAberta } from "./europepmc.js";
import { VERSAO_PROMPT, mensagensTriagem, mensagensJuiz, mensagensSintese } from "./prompts.js";
import { validarTriagem, validarJuiz, validarSintese, juntarRelacoes } from "./validar.js";
import { chamarModelo } from "./openrouter.js";
import { lista } from "./banco.js";

export class ErroJuiz extends Error {
  constructor(codigo, mensagem, extra) { super(mensagem); this.codigo = codigo; Object.assign(this, extra || {}); }
}

/* Perfis de julgamento.
   - funcao (Supabase): a instância vive 150 s no plano gratuito. Cada fonte é julgada numa chamada
     própria, todas ao mesmo tempo, com raciocínio baixo, e depois vem a síntese.
   - casa: sem limite de tempo, raciocínio alto e uma chamada só com todas as fontes (emLote), que
     já devolve as relações e a síntese: 1 chamada ao modelo forte por afirmação, em vez de 5 a 7,
     para caber nas cotas gratuitas. Com deps.cota, espera nos limites passageiros (cota.js).
   - minParaJulgar: menos tempo que isto na instância não dá para um julgamento inteiro;
   - aceitaFila: com o computador de casa ligado, o pedido vai para a fila dele. */
export const PERFIS = {
  // na função, terminar vem antes da profundidade: raciocínio baixo e 60 s por modelo, para caber um reserva
  funcao: { nome: "funcao", prazoMs: 110000, minParaJulgar: 60000, maxFinalistas: 4, raciocinio: "LOW", tetoModeloMs: 60000, reservaSinteseMs: 20000, tetoSinteseMs: 30000, raciocinioSintese: "LOW", contarUso: true, aceitaFila: true, tentativasTexto: 1, emLote: false },
  casa: { nome: "casa", prazoMs: 25 * 60000, minParaJulgar: 0, maxFinalistas: 6, raciocinio: "HIGH", tetoModeloMs: 12 * 60000, reservaSinteseMs: 0, tetoSinteseMs: 4 * 60000, raciocinioSintese: "MEDIUM", contarUso: false, aceitaFila: false, tentativasTexto: 3, emLote: true }
};

/* Chamada ao modelo. Com deps.cota (computador de casa), o limite por minuto e a sobrecarga viram
   espera, e um modelo sem cota do dia nem é chamado. */
const chamarIA = (deps, opcoes, prazo) => deps.cota
  ? deps.cota.chamar(opcoes.modelo, () => chamarModelo(deps.fetch, opcoes), prazo)
  : chamarModelo(deps.fetch, opcoes);
const semCota = (deps, modelo) => !!deps.cota && !deps.cota.disponivel(modelo);
/* Nenhum modelo forte com cota: erro "cota", com a hora em que a primeira volta. */
const erroCota = (deps, modelos) => {
  const voltaEm = deps.cota.liberaEm(modelos);
  return new ErroJuiz("cota", "as cotas gratuitas de todos os modelos do juiz acabaram; a primeira volta às " + deps.cota.hora(voltaEm), { voltaEm });
};
const MAX_CANDIDATAS = 12;
// fichas de livro: lê várias do banco, ordena pela afinidade com a afirmação e fica com as melhores
const FICHAS_LIDAS = 40;
const MAX_LIVROS = 3;
// sinal de vida do computador de casa mais velho que isto: ele está desligado
const SINAL_CASA_MS = 45000;
const TIPOS = ["interpretacao", "decisao", "relacao"];
const reId = /^[\w.:-]{3,120}$/;
const reChave = /^[\w.-]{2,60}$/;
const reUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const texto = (s, n) => (typeof s === "string" ? s.normalize("NFKC").replace(/\s+/g, " ").trim().slice(0, n) : "");
const listaModelos = (v, padrao) => String(v || padrao).split(",").map((s) => s.trim()).filter(Boolean).slice(0, 4);

/* ---------- validação dos pedidos ---------- */
function validarAfirmacao(a) {
  if (!a || typeof a !== "object") throw new ErroJuiz("pedido", "afirmação ausente");
  if (!reId.test(String(a.id || ""))) throw new ErroJuiz("pedido", "id de afirmação inválido");
  const t = texto(a.texto, 600);
  if (t.length < 10) throw new ErroJuiz("pedido", "texto da afirmação curto demais");
  return {
    id: a.id,
    tipo: TIPOS.includes(a.tipo) ? a.tipo : "interpretacao",
    texto: t,
    chaves: (Array.isArray(a.chaves) ? a.chaves : []).filter((k) => reChave.test(String(k))).slice(0, 12),
    termos: (Array.isArray(a.termos) ? a.termos : []).map((x) => texto(x, 60)).filter(Boolean).slice(0, 6),
    relacoes: (Array.isArray(a.relacoes) ? a.relacoes : []).slice(0, 6).filter((r) => r && reId.test(String(r.id || "")))
      .map((r) => ({ id: r.id, texto: texto(r.texto, 300), estado: texto(r.estado, 20), condicao: texto(r.condicao, 200) }))
  };
}

export function validarPedido(corpo, modo) {
  if (!corpo || typeof corpo !== "object") throw new ErroJuiz("pedido", "corpo ausente");
  if (!reUuid.test(String(corpo.analiseId || ""))) throw new ErroJuiz("pedido", "analiseId inválido");
  const procedimento = String(corpo.procedimento || "");
  if (!/^[a-z0-9-]{2,40}$/.test(procedimento)) throw new ErroJuiz("pedido", "procedimento inválido");
  const contexto = sanearContexto({ ...(corpo.contexto || {}), procedimento });
  const base = { analiseId: corpo.analiseId, procedimento, contexto, versaoMotor: texto(corpo.versaoMotor, 20) };
  if (modo === "consultar") {
    const afirmacoes = (Array.isArray(corpo.afirmacoes) ? corpo.afirmacoes : []).slice(0, 30)
      .filter((a) => a && reId.test(String(a.id || ""))).map((a) => ({ id: a.id, tipo: TIPOS.includes(a.tipo) ? a.tipo : "interpretacao", texto: texto(a.texto, 600) }));
    return { ...base, afirmacoes };
  }
  return {
    ...base,
    afirmacao: validarAfirmacao(corpo.afirmacao),
    candidatas: (Array.isArray(corpo.candidatas) ? corpo.candidatas : []).filter((c) => /^F\d{1,4}$/.test(String(c))).slice(0, MAX_CANDIDATAS),
    forcar: corpo.forcar === true,
    semCasa: corpo.semCasa === true
  };
}

/* ---------- utilidades ---------- */
const exibirFonte = (f) => f && ({
  chave_externa: f.chave_externa, titulo: f.titulo, autores: f.autores, ano: f.ano, periodico: f.periodico,
  doi: f.doi, pmid: f.pmid, pmcid: f.pmcid, url: f.url, nivel: f.nivel, status: f.status, texto_aberto: !!f.texto_aberto
});

const exibirVeredicto = (v, fonte, papel) => ({
  hash: v.hash, afirmacao_id: v.afirmacao_id, veredito: v.veredito, motivo: v.motivo, conexao: v.conexao,
  trecho: v.trecho, trecho_origem: v.trecho_origem, trecho_verificado: v.trecho_verificado, secao: v.secao,
  contexto: v.contexto, contexto_fonte: v.contexto_fonte, divergencias: v.divergencias || [], relacoes: v.relacoes || [],
  status_curadoria: v.status_curadoria, criado_em: v.criado_em, papel, fonte: exibirFonte(fonte || v.fontes)
});

async function garantirAnalise(banco, p, ctxHash) {
  await banco.gravar("analises", [{ id: p.analiseId, procedimento: p.procedimento, contexto: p.contexto, ctx_hash: ctxHash, versao_motor: p.versaoMotor || null }], "id");
}

/* ---------- modo consultar: só cache ---------- */
export async function consultar(deps, corpo) {
  const p = validarPedido(corpo, "consultar");
  const ctxHash = await hashContexto(p.contexto);
  await garantirAnalise(deps.banco, p, ctxHash);
  const saida = {};
  if (!p.afirmacoes.length) return { ctxHash, porAfirmacao: saida };
  const linhas = await deps.banco.selecionar("veredictos",
    "afirmacao_id=in." + lista(p.afirmacoes.map((a) => a.id)) + "&select=*,fontes(*)&order=criado_em.desc&limit=300");
  const historico = [];
  for (const a of p.afirmacoes) saida[a.id] = { este: [], outros: [] };
  for (const v of linhas || []) {
    const grupo = saida[v.afirmacao_id];
    if (!grupo) continue;
    if (v.ctx_hash === ctxHash && v.versao_prompt === VERSAO_PROMPT) {
      grupo.este.push(exibirVeredicto(v, null, "cache"));
      historico.push({ analise_id: p.analiseId, afirmacao_id: v.afirmacao_id, fonte_id: v.fonte_id, veredicto_hash: v.hash, papel: "cache" });
    } else if (grupo.outros.length < 6) {
      grupo.outros.push(exibirVeredicto(v, null, "outro_contexto"));
    }
  }
  if (historico.length) await deps.banco.inserir("historico", historico);
  return { ctxHash, versaoPrompt: VERSAO_PROMPT, porAfirmacao: saida };
}

/* ---------- computador de casa: sinal de vida e fila ---------- */
export async function casaLigada(deps) {
  try {
    const [c] = (await deps.banco.selecionar("juiz_casa", "id=eq.1&select=ultimo_sinal")) || [];
    return !!(c && c.ultimo_sinal && deps.agora() - Date.parse(c.ultimo_sinal) < SINAL_CASA_MS);
  } catch { return false; }
}

/* modo situacao: como estão os pedidos que foram para a fila do computador de casa.
   Pedido parado com a casa desligada vira "expirado": o app então julga pela função. */
export async function situacao(deps, corpo) {
  const ids = (Array.isArray(corpo && corpo.ids) ? corpo.ids : []).filter((id) => reUuid.test(String(id))).slice(0, 10);
  if (!ids.length) throw new ErroJuiz("pedido", "ids de fila ausentes");
  const linhas = await deps.banco.selecionar("fila_juiz", "id=in." + lista(ids) + "&select=id,status,resultado,erro,criado_em,atualizado_em");
  const ligada = await casaLigada(deps);
  const agora = deps.agora(), itens = {};
  for (const l of linhas || []) {
    let status = l.status, erro = l.erro || null;
    const parado = agora - Date.parse(l.atualizado_em), idade = agora - Date.parse(l.criado_em);
    const abandonado = (status === "pendente" && (!ligada || idade > 20 * 60000)) || (status === "processando" && !ligada && parado > 3 * 60000);
    if (abandonado) {
      erro = "o computador de casa " + (ligada ? "não pegou o pedido a tempo" : "desligou antes de julgar");
      await deps.banco.atualizar("fila_juiz", "id=eq." + l.id + "&status=eq." + status, { status: "expirado", erro, atualizado_em: new Date(agora).toISOString() }).catch(() => null);
      status = "expirado";
    }
    itens[l.id] = { status, erro, resultado: status === "pronto" ? l.resultado : null, idadeMs: idade };
  }
  return { casaLigada: ligada, itens };
}

/* ---------- limites de uso ---------- */
async function conferirLimites(deps, ip) {
  const ipHash = await sha256("bioinsight|" + new Date(deps.agora()).toISOString().slice(0, 10) + "|" + (ip || "desconhecido"));
  const limiteIp = Number(deps.env.JUIZ_LIMITE_IP) || 80;
  const orcamento = Number(deps.env.JUIZ_ORCAMENTO_DIA) || 2;
  const r = await deps.banco.rpc("registrar_uso", { p_ip_hash: ipHash, p_tokens: 0, p_custo: 0, p_conta: true });
  const uso = Array.isArray(r) ? r[0] : r;
  if (uso && uso.chamadas_ip > limiteIp) throw new ErroJuiz("limite", "limite diário de julgamentos deste computador atingido");
  if (uso && Number(uso.custo_dia) >= orcamento) throw new ErroJuiz("pausado", "juiz pausado: o orçamento do dia acabou");
  return ipHash;
}

/* ---------- fichas de leitura (livros com direito autoral) ---------- */
const fatosDaFicha = (l) => (Array.isArray(l.fatos) ? l.fatos : []).filter((x) => x && x.grandeza)
  .map((x) => `${x.grandeza}: ${x.valor}${x.unidade ? " " + x.unidade : ""}${x.condicao ? " (" + x.condicao + ")" : ""}${x.pagina ? ", p. " + x.pagina : ""}`).join("; ");
const ondeNaFicha = (l) => (l.capitulo ? l.capitulo + ", " : "") + "p. " + l.paginas;

/* Ordem das fichas de livro: primeiro as que dividem mais chaves com a afirmação; no empate, as de
   livro ligado ao procedimento; depois, a mais específica (menos chaves fora da afirmação). */
export function ordenarFichas(fichas, chaves, procedimento) {
  const alvo = new Set(chaves || []);
  return (Array.isArray(fichas) ? fichas : []).filter((l) => l && l.fontes).map((l) => {
    const ks = Array.isArray(l.chaves) ? l.chaves : [];
    const comuns = ks.filter((k) => alvo.has(k)).length;
    const doProc = (Array.isArray(l.fontes.procedimentos) ? l.fontes.procedimentos : []).includes(procedimento) ? 1 : 0;
    return { l, comuns, doProc, fora: ks.length - comuns };
  }).sort((x, y) => y.comuns - x.comuns || y.doProc - x.doProc || x.fora - y.fora || String(x.l.id).localeCompare(String(y.l.id)))
    .map((x) => x.l);
}

/* ---------- candidatas ---------- */
async function juntarCandidatas(deps, p, prazo) {
  const { banco } = deps, a = p.afirmacao;
  const candidatas = [], vistos = new Set();
  const por = (f, origem) => {
    const chave = f.chave_externa;
    // várias fichas do mesmo livro têm o mesmo DOI (o do livro): só o id da ficha as distingue
    const doi = f.doi && origem !== "livro" ? String(f.doi).toLowerCase() : null;
    if (vistos.has(chave) || (doi && vistos.has("doi:" + doi))) return null;
    vistos.add(chave); if (doi) vistos.add("doi:" + doi);
    const c = { id: "S" + (candidatas.length + 1), origem, fonte: f, titulo: f.titulo, ano: f.ano, periodico: f.periodico, nivel: f.nivel, resumo: f.resumo, sustenta: f.sustenta };
    candidatas.push(c);
    return c;
  };
  const ov = a.chaves.length ? "chaves=ov.{" + a.chaves.map((k) => '"' + k + '"').join(",") + "}" : null;
  const [sementes, doBanco, livros] = await Promise.all([
    p.candidatas.length ? banco.selecionar("fontes", "chave_externa=in." + lista(p.candidatas) + "&status=neq.rejeitada&select=*") : [],
    ov ? banco.selecionar("fontes", ov + "&status=in.(aprovada,aprovada_juiz_pendente)&nivel=neq.livro_classico&select=*&limit=6") : [],
    ov ? banco.selecionar("fichas_leitura", ov + "&select=*,fontes(*)&limit=" + FICHAS_LIDAS) : []
  ]);
  const ordem = new Map(p.candidatas.map((c, i) => [c, i]));
  (sementes || []).sort((x, y) => (ordem.get(x.chave_externa) ?? 99) - (ordem.get(y.chave_externa) ?? 99)).slice(0, 7).forEach((f) => por(f, "semente"));
  // as fichas de livro vêm logo depois das sementes, para nunca ficarem de fora do limite de candidatas
  ordenarFichas(livros, a.chaves, p.procedimento).slice(0, MAX_LIVROS).forEach((l) => {
    const c = por({ ...l.fontes, chave_externa: l.fontes.chave_externa + "#" + l.id }, "livro");
    if (!c) return;
    c.ficha = l;
    // a triagem lê o resumo próprio e os fatos da ficha (o resumo do livro em fontes fica vazio)
    const fatos = fatosDaFicha(l);
    c.resumo = ondeNaFicha(l) + ": " + l.resumo_proprio + (fatos ? " Fatos: " + fatos + "." : "");
  });
  (doBanco || []).forEach((f) => por(f, "banco"));
  // busca de fontes novas, se ainda houver espaço e tempo
  let consulta = null;
  if (a.termos.length && candidatas.length < MAX_CANDIDATAS && prazo - deps.agora() > 80000) {
    consulta = montarConsulta(a.termos, p.contexto.especie);
    try {
      const achados = await buscar(deps.fetch, consulta, { maximo: 5, timeoutMs: 10000 });
      const dois = achados.map((x) => x.doi).filter(Boolean);
      const existentes = dois.length ? await banco.selecionar("fontes", "doi=in." + lista(dois) + "&select=*") : [];
      const porDoi = new Map((existentes || []).map((f) => [String(f.doi).toLowerCase(), f]));
      achados.forEach((x) => {
        const ja = porDoi.get(x.doi);
        if (ja && ja.status === "rejeitada") return;
        if (ja) por({ ...ja, resumo: ja.resumo || x.resumo }, "banco"); else por(x, "novo");
      });
    } catch (e) {
      consulta += " (busca falhou: " + e.message + ")";
    }
  }
  return { candidatas: candidatas.slice(0, MAX_CANDIDATAS), consulta };
}

/* ---------- texto de cada finalista ---------- */
async function textoDe(deps, c, termos, prazo) {
  const f = c.fonte;
  const restante = () => Math.max(2000, Math.min(8000, prazo - deps.agora() - 45000));
  if (c.ficha) {
    // livro com direito autoral: o juiz lê a ficha (resumo nosso e fatos), mas no veredicto público
    // só pode aparecer um pedaço da citação curta, que vem separada e em primeiro lugar (validar.js)
    const l = c.ficha, onde = ondeNaFicha(l), fatos = fatosDaFicha(l);
    const trechos = [];
    if (l.citacao) trechos.push({ secao: onde + " (citação literal do livro)", texto: l.citacao });
    trechos.push({ secao: onde + " (ficha de leitura: resumo de quem leu, não é texto do livro)", texto: [l.resumo_proprio, fatos ? "Fatos registrados: " + fatos + "." : ""].filter(Boolean).join(" ") });
    return { trechos, origemTexto: "ficha_leitura", aberto: false, citacao: l.citacao || "", secaoFicha: onde };
  }
  // aberto: licença aberta (CC, domínio público), em que o juiz pode citar o parágrafo inteiro
  if (f.id) {
    const ps = await deps.banco.selecionar("passagens", "fonte_id=eq." + f.id + "&select=secao,texto,ordem&order=ordem&limit=150");
    // passagens só são guardadas de textos com licença aberta
    if (ps && ps.length) return { trechos: passagensRelevantes(ps, termos), origemTexto: "passagem", aberto: true };
  }
  let resumo = f.resumo, pmcid = f.pmcid, aberto = f.texto_aberto, licenca = f.licenca;
  c.motivoTexto = "";
  if ((!resumo || !pmcid) && (f.doi || f.pmid)) {
    try {
      const m = await porIdentificador(deps.fetch, { doi: f.doi, pmid: f.pmid }, { timeoutMs: restante() });
      if (m) { resumo = resumo || m.resumo; pmcid = pmcid || m.pmcid; aberto = aberto || m.texto_aberto; licenca = licenca || m.licenca; c.complemento = m; }
    } catch (e) { c.motivoTexto = "Europe PMC: " + e.message; } // segue com o que tem
  }
  if (pmcid && aberto) {
    try {
      const t = await textoCompleto(deps.fetch, pmcid, { timeoutMs: restante() });
      if (t.passagens.length > 2) {
        const aberto = licencaAberta(t.licenca || licenca);
        c.guardarPassagens = aberto ? t.passagens : null;
        return { trechos: passagensRelevantes(t.passagens, termos), origemTexto: "texto_completo", aberto };
      }
    } catch (e) { c.motivoTexto = "texto completo: " + e.message; } // cai para o resumo
  }
  if (resumo) return { trechos: [{ secao: "Abstract", texto: resumo }], origemTexto: "resumo", aberto: false };
  if (!c.motivoTexto) c.motivoTexto = "a fonte não tem resumo nem texto aberto";
  return null;
}

/* ---------- modo julgar ---------- */
export async function julgar(deps, corpo, ip) {
  const perfil = deps.perfil || PERFIS.funcao;
  // a instância da função vive pouco (150 s no plano gratuito) e é reaproveitada entre chamadas:
  // deps.fimDoWorker diz quando ela acaba, e o prazo nunca passa disso
  const inicio = deps.agora();
  const prazo = Math.min(inicio + perfil.prazoMs, deps.fimDoWorker ? deps.fimDoWorker - 6000 : Infinity);
  const p = validarPedido(corpo, "julgar");
  const a = p.afirmacao;
  const ctxHash = await hashContexto(p.contexto);
  // cada segredo pode ter vários modelos separados por vírgula: o próximo entra se o anterior
  // falhar (fora do ar, limite de uso, resposta fora do formato) — útil com modelos gratuitos
  const modelosTriagem = listaModelos(deps.env.JUIZ_MODELO_TRIAGEM, "anthropic/claude-haiku-5.5");
  const modelosFortes = listaModelos(deps.env.JUIZ_MODELO_FORTE, "anthropic/claude-sonnet-5.5");
  const semTriagem = deps.env.JUIZ_SEM_TRIAGEM === "1";
  let modeloTriagem = null;

  // cache: mesma afirmação, mesmo contexto, mesma versão das instruções
  if (!p.forcar) {
    const ja = await deps.banco.selecionar("veredictos", "afirmacao_id=eq." + encodeURIComponent(a.id) + "&ctx_hash=eq." + ctxHash + "&versao_prompt=eq." + VERSAO_PROMPT + "&select=*,fontes(*)");
    if (ja && ja.length) {
      await garantirAnalise(deps.banco, p, ctxHash);
      await deps.banco.inserir("historico", ja.map((v) => ({ analise_id: p.analiseId, afirmacao_id: a.id, fonte_id: v.fonte_id, veredicto_hash: v.hash, papel: "cache" })));
      return { afirmacao_id: a.id, ctxHash, doCache: true, veredictos: ja.map((v) => exibirVeredicto(v, null, "cache")), relacoes: [], sintese: "", descartadas: [], custo: 0 };
    }
  }

  // computador de casa ligado: o pedido vai para a fila dele (raciocínio alto, sem limite de tempo)
  if (perfil.aceitaFila && !p.semCasa && deps.env.JUIZ_CASA !== "0" && await casaLigada(deps)) {
    const ipHashFila = await conferirLimites(deps, ip);
    await garantirAnalise(deps.banco, p, ctxHash);
    const [linha] = await deps.banco.inserir("fila_juiz", [{ pedido: { modo: "julgar", ...p }, ip_hash: ipHashFila }]);
    return { afirmacao_id: a.id, ctxHash, fila: linha.id, onde: "casa" };
  }

  // sem tempo para julgar nesta instância: responde já e diz quando tentar (uma instância nova terá tempo)
  if (prazo - deps.agora() < perfil.minParaJulgar) {
    throw new ErroJuiz("ocupado", "a função está no fim de um ciclo; tente de novo em instantes",
      { tenteEmMs: Math.max(2000, Math.min(60000, deps.fimDoWorker - deps.agora() + 2000)) });
  }
  // sem cota em nenhum modelo forte: nem busca fontes (a triagem gastaria chamadas à toa)
  if (deps.cota && !modelosFortes.some((m) => deps.cota.disponivel(m))) throw erroCota(deps, modelosFortes);
  const ipHash = perfil.contarUso ? await conferirLimites(deps, ip) : null;
  await garantirAnalise(deps.banco, p, ctxHash);
  let custo = 0, tokens = 0;
  const problemas = [];

  const { candidatas, consulta } = await juntarCandidatas(deps, p, prazo);
  if (!candidatas.length) {
    return { afirmacao_id: a.id, ctxHash, veredictos: [], relacoes: [], descartadas: [], custo, consulta,
      sintese: "Nenhuma fonte candidata foi encontrada para esta afirmação neste contexto." };
  }

  // estágio 1: triagem
  let notas = candidatas.map((c, i) => ({ id: c.id, relevancia: c.origem === "semente" ? 2 : 1, motivo: "sem triagem", ordem: i }));
  const maxF = perfil.maxFinalistas;
  if (candidatas.length > maxF && semTriagem) {
    // economia de chamadas: as primeiras sementes (já vêm ordenadas pelo app), 1 vaga para a melhor
    // ficha de livro e 1 para uma fonte nova, quando houver
    const reservadas = [candidatas.find((c) => c.origem === "livro"), candidatas.find((c) => c.origem === "novo")].filter(Boolean);
    const escolhidas = candidatas.filter((c) => c.origem !== "novo" && !reservadas.includes(c)).slice(0, maxF - reservadas.length).concat(reservadas).map((c) => c.id);
    notas = notas.map((n) => ({ ...n, relevancia: escolhidas.includes(n.id) ? 2 : 0, motivo: escolhidas.includes(n.id) ? "sem triagem (modo econômico)" : "fora das primeiras candidatas (modo econômico)" }));
  } else if (candidatas.length > maxF) {
    let feita = false;
    for (const modelo of modelosTriagem) {
      if (feita || prazo - deps.agora() < 85000) break;
      if (semCota(deps, modelo)) { problemas.push("triagem " + modelo + ": cota do dia esgotada"); continue; }
      try {
        const r = await chamarIA(deps, { chave: deps.env.OPENROUTER_API_KEY, chaveGemini: deps.env.GEMINI_API_KEY, modelo, mensagens: mensagensTriagem(a, p.contexto, candidatas), timeoutMs: 25000, maxTokens: 3000, raciocinio: "LOW" }, prazo - 60000);
        custo += r.custo; tokens += r.tokens;
        const v = validarTriagem(r.texto, candidatas.map((c) => c.id));
        if (v.ok && v.notas.length) { notas = v.notas.map((n) => ({ ...n, ordem: candidatas.findIndex((c) => c.id === n.id) })); feita = true; modeloTriagem = r.modelo; }
        else problemas.push("triagem " + modelo + ": resposta fora do formato");
      } catch (e) {
        problemas.push("triagem " + modelo + ": " + e.message);
      }
    }
    if (!feita) problemas.push("triagem indisponível: usada a ordem das sementes");
  }
  notas.sort((x, y) => y.relevancia - x.relevancia || x.ordem - y.ordem);
  // poucas candidatas: todas vão ao juiz; muitas: só as que a triagem aprovou
  let finalistasIds = candidatas.length <= maxF ? notas.map((n) => n.id)
    : notas.filter((n) => n.relevancia >= 2).slice(0, maxF).map((n) => n.id);
  if (finalistasIds.length < 2) finalistasIds = notas.filter((n) => n.relevancia >= 1).slice(0, 2).map((n) => n.id);
  const notaDe = new Map(notas.map((n) => [n.id, n]));

  // textos (em paralelo)
  const termos = [a.texto, ...a.termos];
  const finalistas = [];
  const semTexto = [];
  const lerTextos = (ids) => Promise.all(ids.map(async (id) => {
    const c = candidatas.find((x) => x.id === id);
    try {
      const t = await textoDe(deps, c, termos, prazo);
      return t && t.trechos.length ? { c, t } : { c };
    } catch (e) { c.motivoTexto = e.message; return { c }; }
  }));
  let lidos = await lerTextos(finalistasIds);
  // falha passageira (rede lenta, limite de pedidos do Europe PMC ou do banco): tenta de novo as que faltaram
  for (let n = 1; n <= perfil.tentativasTexto && lidos.some((x) => !x.t) && prazo - deps.agora() > 60000; n++) {
    await new Promise((r) => setTimeout(r, (deps.esperaTextoMs ?? 3000) * n));
    const deNovo = await lerTextos(lidos.filter((x) => !x.t).map((x) => x.c.id));
    lidos = lidos.map((x) => x.t ? x : deNovo.find((y) => y.c.id === x.c.id) || x);
  }
  lidos.forEach((x) => {
    if (x.t) finalistas.push({ ...x.c, ...x.t });
    else { semTexto.push(x.c); problemas.push(x.c.id + ": sem texto (" + (x.c.motivoTexto || "motivo desconhecido") + ")"); }
  });
  finalistas.sort((x, y) => finalistasIds.indexOf(x.id) - finalistasIds.indexOf(y.id));
  if (!finalistas.length) {
    return { afirmacao_id: a.id, ctxHash, veredictos: [], relacoes: [], custo, consulta, problemas,
      descartadas: candidatas.map((c) => ({ titulo: c.titulo, motivo: "sem texto acessível", relevancia: (notaDe.get(c.id) || {}).relevancia })),
      sintese: "As fontes candidatas não têm texto acessível (nem resumo) para o juiz ler." };
  }

  // estágio 2: julgamento em etapas — cada fonte numa chamada própria, todas ao mesmo tempo.
  // Assim cada uma tem todo o tempo (e o raciocínio) do perfil, sem dividir com as outras.
  const textos = Object.fromEntries(finalistas.map((f) => [f.id, { trechos: f.trechos, origemTexto: f.origemTexto, aberto: !!f.aberto, citacao: f.citacao || "", secaoFicha: f.secaoFicha || "" }]));
  const idsRel = a.relacoes.map((x) => x.id);
  // um modelo só (pago): até 2 tentativas; vários (gratuitos): um de cada, na ordem
  const tentativas = modelosFortes.length > 1 ? modelosFortes : [modelosFortes[0], modelosFortes[0]];
  const chaves = { chave: deps.env.OPENROUTER_API_KEY, chaveGemini: deps.env.GEMINI_API_KEY };
  const julgarFonte = async (f) => {
    const so = { [f.id]: textos[f.id] };
    for (const modelo of tentativas) {
      if (semCota(deps, modelo)) { problemas.push("juiz " + modelo + " (" + f.id + "): cota do dia esgotada"); continue; }
      const resta = prazo - deps.agora() - 8000 - perfil.reservaSinteseMs;
      if (resta < 15000) { problemas.push("juiz (" + f.id + "): sem tempo para outro modelo"); break; }
      try {
        const r = await chamarIA(deps, { ...chaves, modelo, mensagens: mensagensJuiz(a, p.contexto, a.relacoes, [f]), timeoutMs: Math.min(perfil.tetoModeloMs, resta), maxTokens: 4000, raciocinio: perfil.raciocinio }, prazo - perfil.reservaSinteseMs);
        custo += r.custo; tokens += r.tokens;
        const v = validarJuiz(r.texto, so, idsRel);
        problemas.push(...v.problemas);
        if (v.ok && v.avaliacoes.length) return { av: v.avaliacoes[0], relacoes: v.relacoes.map(({ id, aplica, porque }) => ({ id, aplica, porque })), modelo: r.modelo, titulo: f.titulo };
        problemas.push("juiz " + modelo + " (" + f.id + "): resposta fora do formato");
      } catch (e) {
        problemas.push("juiz " + modelo + " (" + f.id + "): " + e.message);
      }
    }
    return null;
  };
  /* Em lote (computador de casa): todas as fontes numa chamada só, que já traz relações e síntese. */
  let relacoes = null, sintese = "", modeloSintese = null;
  const julgarEmLote = async () => {
    for (const modelo of tentativas) {
      if (semCota(deps, modelo)) { problemas.push("juiz " + modelo + ": cota do dia esgotada"); continue; }
      const resta = prazo - deps.agora() - 8000;
      if (resta < 15000) { problemas.push("juiz: sem tempo para outro modelo"); break; }
      try {
        // cada fonte pede espaço para motivo, contexto e uma citação de até um parágrafo
        const r = await chamarIA(deps, { ...chaves, modelo, mensagens: mensagensJuiz(a, p.contexto, a.relacoes, finalistas), timeoutMs: Math.min(perfil.tetoModeloMs, resta), maxTokens: 3000 + 1500 * finalistas.length, raciocinio: perfil.raciocinio }, prazo);
        custo += r.custo; tokens += r.tokens;
        const v = validarJuiz(r.texto, textos, idsRel);
        problemas.push(...v.problemas);
        if (v.ok && v.avaliacoes.length) {
          finalistas.filter((f) => !v.avaliacoes.some((x) => x.fonte === f.id)).forEach((f) => problemas.push(f.id + ": o juiz não avaliou esta fonte"));
          relacoes = v.relacoes; sintese = v.sintese; modeloSintese = r.modelo;
          return v.avaliacoes.map((av) => ({
            av, modelo: r.modelo, titulo: (finalistas.find((f) => f.id === av.fonte) || {}).titulo,
            relacoes: v.relacoes.filter((x) => x.fontes.includes(av.fonte)).map(({ id, aplica, porque }) => ({ id, aplica, porque }))
          }));
        }
        problemas.push("juiz " + modelo + ": resposta fora do formato");
      } catch (e) {
        problemas.push("juiz " + modelo + ": " + e.message);
      }
    }
    return [];
  };
  const porFonte = perfil.emLote ? await julgarEmLote() : (await Promise.all(finalistas.map(julgarFonte))).filter(Boolean);
  const registrarUso = () => ipHash ? deps.banco.rpc("registrar_uso", { p_ip_hash: ipHash, p_tokens: tokens, p_custo: custo, p_conta: false }).catch(() => null) : null;
  if (!porFonte.length) {
    await registrarUso();
    // as cotas acabaram no meio do caminho: quem chamou (o pré-julgamento) espera e tenta de novo
    if (deps.cota && !modelosFortes.some((m) => deps.cota.disponivel(m))) throw erroCota(deps, modelosFortes);
    throw new ErroJuiz("modelo", "o juiz não devolveu uma avaliação válida (" + problemas.slice(-4).join("; ") + ")");
  }

  // estágio 3: síntese — combina os veredictos para decidir as relações e resumir o conjunto
  // (em lote, a própria chamada do juiz já trouxe as relações e a síntese)
  for (const modelo of perfil.emLote ? [] : modelosFortes) {
    const resta = prazo - deps.agora() - 8000;
    if (relacoes || resta < 12000) break;
    if (semCota(deps, modelo)) { problemas.push("síntese " + modelo + ": cota do dia esgotada"); continue; }
    try {
      const r = await chamarIA(deps, { ...chaves, modelo, mensagens: mensagensSintese(a, p.contexto, a.relacoes, porFonte), timeoutMs: Math.min(perfil.tetoSinteseMs, resta), maxTokens: 2000, raciocinio: perfil.raciocinioSintese }, prazo);
      custo += r.custo; tokens += r.tokens;
      const v = validarSintese(r.texto, porFonte.map((x) => x.av.fonte), idsRel);
      if (v.ok) { relacoes = v.relacoes; sintese = v.sintese; modeloSintese = r.modelo; }
      else problemas.push("síntese " + modelo + ": resposta fora do formato");
    } catch (e) {
      problemas.push("síntese " + modelo + ": " + e.message);
    }
  }
  if (!relacoes) relacoes = juntarRelacoes(porFonte, idsRel);
  if (!sintese) {
    const conta = (v) => porFonte.filter((x) => x.av.veredito === v).length;
    sintese = porFonte.length + " fonte(s) julgada(s): " + conta("sustenta") + " sustenta(m), " + conta("sustenta_em_parte") + " em parte, " +
      conta("nao_sustenta") + " não sustenta(m) e " + conta("fora_de_contexto") + " fora de contexto. (Síntese automática: o modelo não escreveu a síntese.)";
  }
  await registrarUso();
  const modelosJuiz = [...new Set(porFonte.map((x) => x.modelo))].join(", ");

  // DOI das fontes novas: confere no Crossref antes de gravar
  const porId = new Map(finalistas.map((f) => [f.id, f]));
  const avaliacoes = [];
  for (const x of porFonte) {
    const av = x.av;
    const f = porId.get(av.fonte);
    f.relacoesOpinadas = x.relacoes; f.modeloJuiz = x.modelo;
    if (f.origem === "novo") {
      const ok = await verificarDoi(deps.fetch, f.fonte.doi, f.fonte.titulo, { timeoutMs: 6000 });
      if (ok.ok === false) { problemas.push(f.fonte.titulo.slice(0, 60) + ": " + ok.motivo + " (descartada)"); continue; }
      f.doiVerificado = ok.ok === true;
    }
    avaliacoes.push({ av, f });
  }

  // gravação: fontes novas, passagens abertas, veredictos, propostas, histórico
  const veredictos = [];
  for (const { av, f } of avaliacoes) {
    let fonte = f.fonte;
    if (f.origem === "novo") {
      const [linha] = await deps.banco.gravar("fontes", [{
        chave_externa: fonte.chave_externa, nivel: "artigo", titulo: fonte.titulo, autores: fonte.autores, ano: fonte.ano,
        periodico: fonte.periodico, doi: fonte.doi, pmid: fonte.pmid, pmcid: fonte.pmcid || (f.complemento || {}).pmcid || null,
        url: fonte.url, licenca: fonte.licenca, texto_aberto: !!fonte.texto_aberto, resumo: fonte.resumo,
        procedimentos: [p.procedimento], chaves: a.chaves, contexto: av.contexto_fonte, status: "aprovada_juiz_pendente",
        doi_verificado_em: f.doiVerificado ? new Date(deps.agora()).toISOString() : null
      }], "chave_externa");
      fonte = linha;
      await deps.banco.inserir("propostas", [{ fonte_id: linha.id, analise_id: p.analiseId, consulta, motivo: (notaDe.get(f.id) || {}).motivo || null }]);
    }
    if (f.guardarPassagens && fonte.id) {
      await deps.banco.gravar("passagens", f.guardarPassagens.slice(0, 150).map((x, i) => ({ fonte_id: fonte.id, secao: x.secao, ordem: i, texto: x.texto })), "fonte_id,ordem").catch(() => problemas.push("passagens não gravadas"));
    }
    const chaveFonte = f.ficha ? f.fonte.chave_externa : fonte.chave_externa;
    const hash = await hashVeredicto(chaveFonte, a.id, ctxHash, VERSAO_PROMPT);
    const relacoesDaFonte = f.relacoesOpinadas || [];
    const linhaV = {
      hash, fonte_id: f.ficha ? f.ficha.fonte_id : fonte.id, afirmacao_id: a.id, afirmacao_texto: a.texto, procedimento: p.procedimento,
      contexto: p.contexto, ctx_hash: ctxHash, veredito: av.veredito, motivo: av.motivo, conexao: av.conexao || null,
      trecho: av.trecho || null, trecho_origem: av.origem, secao: av.secao || null, trecho_verificado: av.trecho_verificado,
      contexto_fonte: av.contexto_fonte, divergencias: av.divergencias, relacoes: relacoesDaFonte,
      modelo_triagem: modeloTriagem, modelo_juiz: f.modeloJuiz,
      versao_prompt: VERSAO_PROMPT, custo_usd: Number((custo / Math.max(1, avaliacoes.length)).toFixed(5)), status_curadoria: "pendente"
    };
    await deps.banco.gravar("veredictos", [linhaV], "hash");
    veredictos.push(exibirVeredicto({ ...linhaV, criado_em: new Date(deps.agora()).toISOString() }, f.ficha ? f.ficha.fontes : fonte, "julgada"));
  }
  // todas as linhas com as mesmas colunas: o PostgREST recusa um insert em lote com colunas diferentes
  const historico = veredictos.map((v) => ({ analise_id: p.analiseId, afirmacao_id: a.id, fonte_id: null, veredicto_hash: v.hash, papel: "julgada", nota_triagem: null, motivo_triagem: null }));
  const descartadas = candidatas.filter((c) => !finalistas.some((f) => f.id === c.id) || semTexto.includes(c));
  descartadas.forEach((c) => {
    const n = notaDe.get(c.id) || {};
    if (c.fonte && c.fonte.id) historico.push({ analise_id: p.analiseId, afirmacao_id: a.id, fonte_id: c.fonte.id, veredicto_hash: null, papel: "descartada_triagem", nota_triagem: n.relevancia ?? null, motivo_triagem: semTexto.includes(c) ? "sem texto acessível" : n.motivo || null });
  });
  if (historico.length) await deps.banco.inserir("historico", historico).catch(() => problemas.push("histórico não gravado"));

  return {
    afirmacao_id: a.id, ctxHash, veredictos, relacoes, sintese, consulta, onde: perfil.nome,
    descartadas: descartadas.map((c) => ({ titulo: c.titulo, ano: c.ano, doi: c.fonte && c.fonte.doi, relevancia: (notaDe.get(c.id) || {}).relevancia, motivo: semTexto.includes(c) ? "sem texto acessível" : (notaDe.get(c.id) || {}).motivo })),
    modelos: { triagem: modeloTriagem, juiz: modelosJuiz, sintese: modeloSintese },
    custo: Number(custo.toFixed(5)), tempoMs: deps.agora() - inicio, problemas
  };
}
