// Banco simulado para teste local: imita o pedaço da API do Supabase que o BioInsight usa,
// guardando tudo em memória.
//   /rest/v1/pedidos              fila do programa de casa
//   /functions/v1/juiz            função juiz (núcleo real, com modelo e rede FALSOS)
//   /rest/v1/{fontes,veredictos,curadoria,curadores}, /rest/v1/rpc/curar, /auth/v1/token
//   /auth/v1/signup, /rest/v1/{projetos,registros}   (autocadastro e registro de projetos)
// Uso:  node ferramentas/banco-simulado.js      -> http://localhost:8124
//       e abrir o app com ?banco=http://localhost:8124
// Conta de curador de teste: curador@teste.local, senha "teste-local" (só existe aqui).
// ATRASO_MS (padrão 1500) simula a demora de cada julgamento; FALHAR=1 faz o juiz falhar.

import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { julgar, consultar, situacao, ErroJuiz } from "../supabase/functions/_shared/juiz.js";
import { bancoFalso, redeFalsa } from "../testes/juiz-servidor.mjs";

const PORTA = Number(process.env.PORTA) || 8124;
const ATRASO = Number(process.env.ATRASO_MS ?? 1500);
const pedidos = [];

// sementes: as fichas da biblioteca local viram a tabela "fontes"
const requerer = createRequire(import.meta.url);
const B = requerer("./carregar.js")(["dados/fichas.js"]);
const banco = bancoFalso({
  fontes: B.FICHAS.map((f, i) => ({
    id: "00000000-0000-4000-9000-" + String(i).padStart(12, "0"), chave_externa: f.id, nivel: "artigo", titulo: f.titulo, autores: f.autores,
    ano: f.ano, periodico: f.periodico, doi: f.doi || null, pmid: f.pmid || null, pmcid: f.pmcid || null, url: f.url || null,
    texto_aberto: !!f.pmcid, licenca: f.pmcid ? "CC BY" : null,
    resumo: (f.trecho ? f.trecho + ". " : "") + "Resumo simulado para teste local: o texto real do artigo não é consultado no banco simulado.",
    procedimentos: [f.procedimento], chaves: f.chaves, status: "semente"
  }))
});
banco.tabelas.curadoria = [];
const rede = redeFalsa({ juizQuebrado: process.env.FALHAR === "1" });
const deps = { fetch: rede.fetch, banco, env: { OPENROUTER_API_KEY: "simulado", JUIZ_MODELO_TRIAGEM: "simulado/triagem", JUIZ_MODELO_FORTE: "simulado/juiz", JUIZ_LIMITE_IP: "100000", JUIZ_ORCAMENTO_DIA: "1000" }, agora: () => Date.now() };
const CURADOR = { id: "11111111-1111-4111-8111-111111111111", email: "curador@teste.local", nome: "Curador de teste" };
// contas (o curador de teste e as criadas pelo autocadastro) e sessões abertas: token -> id da conta
const usuarios = new Map([[CURADOR.email, { id: CURADOR.id, senha: "teste-local" }]]);
const sessoes = new Map();
const projetos = [], registros = [];
const abrirSessao = (id, email) => { const t = randomUUID(); sessoes.set(t, id); return { access_token: t, refresh_token: randomUUID(), expires_in: 3600, user: { id, email } }; };

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
  "Access-Control-Allow-Headers": "apikey,authorization,content-type,prefer,x-client-info"
};
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

function filtrar(parametros) {
  let linhas = pedidos;
  for (const campo of ["id", "status"]) {
    const v = parametros.get(campo);
    if (v && v.startsWith("eq.")) linhas = linhas.filter((p) => p[campo] === v.slice(3));
  }
  for (const campo of ["criado_em", "atualizado_em"]) {
    const antes = parametros.get(campo);
    if (antes && antes.startsWith("lt.")) linhas = linhas.filter((p) => (p[campo] || p.criado_em) < antes.slice(3));
  }
  const limite = Number(parametros.get("limit"));
  return limite ? linhas.slice(0, limite) : linhas;
}

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORTA}`);
  const responder = (status, corpo) => {
    res.writeHead(status, { ...cors, "Content-Type": "application/json" });
    res.end(corpo === undefined ? "" : JSON.stringify(corpo));
  };
  if (req.method === "OPTIONS") return responder(204);
  let texto = "";
  for await (const pedaco of req) texto += pedaco;
  const corpo = texto ? JSON.parse(texto) : {};
  const token = (req.headers.authorization || "").replace(/^Bearer /, "");

  // ---- função juiz ----
  if (url.pathname === "/functions/v1/juiz") {
    try {
      if (corpo.modo === "consultar") return responder(200, await consultar(deps, corpo));
      if (corpo.modo === "julgar") { await esperar(ATRASO); const r = await julgar(deps, corpo, "127.0.0.1"); console.log(`juiz: ${corpo.afirmacao.id} -> ${r.veredictos.length} veredictos${r.doCache ? " (cache)" : ""}`); return responder(200, r); }
      if (corpo.modo === "situacao") return responder(200, await situacao(deps, corpo));
      return responder(400, { erro: "modo inválido", codigo: "pedido" });
    } catch (e) {
      if (e instanceof ErroJuiz) return responder({ pedido: 400, limite: 429, pausado: 503, modelo: 502 }[e.codigo] || 500, { erro: e.message, codigo: e.codigo });
      console.error(e); return responder(500, { erro: "falha interna", codigo: "interno" });
    }
  }

  // ---- autenticação de teste ----
  const conta = sessoes.get(token) || null;
  if (url.pathname === "/auth/v1/token") {
    const u = usuarios.get(corpo.email);
    if (url.searchParams.get("grant_type") === "password" && u && u.senha === corpo.password) return responder(200, abrirSessao(u.id, corpo.email));
    return responder(400, { error_description: "e-mail ou senha inválidos" });
  }
  // autocadastro: aqui a conta já entra (no Supabase, com "Confirm email", só depois de confirmar)
  if (url.pathname === "/auth/v1/signup") {
    if (!corpo.email || String(corpo.password || "").length < 8) return responder(422, { msg: "e-mail e senha de pelo menos 8 caracteres" });
    if (usuarios.has(corpo.email)) return responder(422, { msg: "User already registered" });
    const id = randomUUID(); usuarios.set(corpo.email, { id, senha: corpo.password });
    return responder(200, abrirSessao(id, corpo.email));
  }
  if (url.pathname === "/auth/v1/logout") { sessoes.delete(token); return responder(204); }
  if (url.pathname === "/rest/v1/curadores") return responder(200, conta === CURADOR.id ? [{ nome: CURADOR.nome }] : []);
  // ---- projetos e registros: cada conta só vê os seus (como a RLS de supabase/esquema-projetos.sql) ----
  if (url.pathname === "/rest/v1/projetos" || url.pathname === "/rest/v1/registros") {
    if (!conta) return responder(401, { message: "entre com a sua conta" });
    const ehProjeto = url.pathname.endsWith("projetos"), lista = ehProjeto ? projetos : registros;
    if (req.method === "GET") {
      let linhas = lista.filter((l) => l.dono === conta);
      const pid = url.searchParams.get("projeto_id");
      if (pid && pid.startsWith("eq.")) linhas = linhas.filter((l) => l.projeto_id === pid.slice(3));
      return responder(200, ehProjeto ? linhas.slice().sort((a, b) => b.atualizado_em.localeCompare(a.atualizado_em)) : linhas);
    }
    if (req.method === "POST") {
      const agora = new Date().toISOString();
      if (!ehProjeto) {
        const p = projetos.find((x) => x.id === corpo.projeto_id && x.dono === conta);
        if (!p) return responder(403, { message: "o projeto é de outra conta" });
        p.atualizado_em = agora;
      } else if (!/^[a-z0-9.-]{3,60}$/.test(corpo.finalidade || "")) return responder(400, { message: "finalidade inválida" });
      const novo = { ...corpo, id: randomUUID(), dono: conta, criado_em: agora, ...(ehProjeto ? { atualizado_em: agora, arquivado: false } : {}) };
      lista.push(novo);
      return responder(201, [novo]);
    }
    return responder(405, { message: "método não aceito" });
  }
  if (url.pathname === "/rest/v1/rpc/curar") {
    if (conta !== CURADOR.id) return responder(403, { message: "apenas curadores cadastrados podem curar" });
    const { alvo_tipo, alvo_id, acao, nota } = corpo;
    const lista = alvo_tipo === "fonte" ? banco.tabelas.fontes : banco.tabelas.veredictos;
    const alvo = lista.find((x) => (alvo_tipo === "fonte" ? x.id : x.hash) === alvo_id);
    if (!alvo) return responder(404, { message: "alvo não encontrado" });
    const anterior = alvo_tipo === "fonte" ? alvo.status : alvo.status_curadoria;
    const novo = alvo_tipo === "fonte" ? (acao === "aprovar" ? "aprovada" : "rejeitada") : (acao === "aprovar" ? "aprovado" : "rejeitado");
    if (alvo_tipo === "fonte") alvo.status = novo; else { alvo.status_curadoria = novo; alvo.curado_em = new Date().toISOString(); }
    banco.tabelas.curadoria.unshift({ id: banco.tabelas.curadoria.length + 1, alvo_tipo, alvo_id, acao, status_anterior: anterior, status_novo: novo, curador: CURADOR.id, curador_nome: CURADOR.nome, nota: nota || null, em: new Date().toISOString() });
    return responder(200, { status_anterior: anterior, status_novo: novo });
  }
  // ---- leitura pública das tabelas do juiz ----
  const tabela = url.pathname.replace("/rest/v1/", "");
  if (["fontes", "veredictos", "curadoria", "historico"].includes(tabela) && req.method === "GET") {
    const consulta = url.search.slice(1);
    const sel = url.searchParams.get("select") || "";
    const params = new URLSearchParams(consulta);
    params.delete("order");
    const linhas = tabela === "curadoria" ? banco.tabelas.curadoria.slice(0, 60) : await banco.selecionar(tabela, params.toString().replace("fontes%28", "fontes(") + (sel.includes("fontes(") ? "&select=fontes(*)" : ""));
    return responder(200, linhas.slice().reverse());
  }

  // ---- fila do programa de casa ----
  if (url.pathname !== "/rest/v1/pedidos") return responder(404, { message: "rota desconhecida" });
  if (req.method === "POST") {
    const agora = new Date().toISOString();
    const novo = { id: randomUUID(), criado_em: agora, atualizado_em: agora, status: "pendente", entrada: corpo.entrada, resultado: null, erro: null };
    pedidos.push(novo);
    console.log(`+ pedido ${novo.id.slice(0, 8)} (${pedidos.length} no total)`);
    return responder(201, [novo]);
  }
  if (req.method === "GET") return responder(200, filtrar(url.searchParams));
  if (req.method === "PATCH") {
    const alvo = filtrar(url.searchParams);
    alvo.forEach((p) => Object.assign(p, corpo));
    return responder(200, alvo);
  }
  responder(405, { message: "método não suportado" });
}).listen(PORTA, () => console.log(`banco simulado em http://localhost:${PORTA} (juiz simulado, atraso ${ATRASO} ms)`));
