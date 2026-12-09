// BioInsight — programa de casa.
// Observa a fila de pedidos no banco, busca referências, chama a IA e grava o
// resultado. Sem dependências: usa só o que vem no Node.js (versão 20 ou mais nova).
//
// Uso:  clique duas vezes em ligar-juiz.cmd (ou: node index.js, na pasta programa-casa,
//       com o arquivo .env preenchido). Desligar: fechar a janela ou Ctrl+C.

import { buscarReferencias } from "./referencias.js";
import { interpretarComIA } from "./ia.js";
import { buscaAprofundada } from "./biblioteca.js";
import { iniciarJuizCasa, ambienteCasa } from "./juiz-casa.js";
import { carregarEnv } from "./ambiente.js";
import { executarCamadas, modelosCamadas, VERSAO_CAMADAS } from "./camadas.js";
import { criarCota } from "../supabase/functions/_shared/cota.js";
import { criarBanco } from "../supabase/functions/_shared/banco.js";

const VERSAO = "0.7.0";
carregarEnv();

const URL_BANCO = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const CHAVE_BANCO = process.env.SUPABASE_SERVICE_KEY || "";
const CHAVE_IA = process.env.OPENROUTER_API_KEY || "";
const MODELO_IA = process.env.OPENROUTER_MODEL || "";
const INTERVALO = Number(process.env.INTERVALO_MS) || 2000;

if (!URL_BANCO || !CHAVE_BANCO) {
  console.error("Faltam SUPABASE_URL e SUPABASE_SERVICE_KEY. Copie .env.exemplo para .env e preencha.");
  process.exit(1);
}

const hora = () => new Date().toLocaleTimeString("pt-BR");
const log = (...a) => console.log(`[${hora()}]`, ...a);

/* Chamada à API REST do Supabase (PostgREST). */
async function banco(metodo, consulta, corpo) {
  const resposta = await fetch(`${URL_BANCO}/rest/v1/pedidos${consulta}`, {
    method: metodo,
    headers: { apikey: CHAVE_BANCO, Authorization: `Bearer ${CHAVE_BANCO}`, "Content-Type": "application/json", Prefer: "return=representation" },
    body: corpo ? JSON.stringify(corpo) : undefined,
    signal: AbortSignal.timeout(15000)
  });
  if (!resposta.ok) throw new Error(`banco ${metodo} ${resposta.status}: ${(await resposta.text()).slice(0, 200)}`);
  return resposta.json();
}

/* Pega o pedido pendente mais antigo. A troca de status só vale se ele ainda
   estiver pendente, o que impede dois programas de processarem o mesmo pedido. */
// Pedido mais velho que isto já foi abandonado pelo app (que espera 45 s): processá-lo
// só gastaria chamadas do limite gratuito da IA.
const VALIDADE_MS = 90000;

async function pegarPedido() {
  const corte = encodeURIComponent(new Date(Date.now() - VALIDADE_MS).toISOString());
  await banco("PATCH", `?status=eq.pendente&criado_em=lt.${corte}`, { status: "erro", erro: "expirado: o programa de casa não estava rodando", atualizado_em: new Date().toISOString() });
  // pedido que ficou "processando" porque o programa foi fechado no meio do trabalho
  const travado = encodeURIComponent(new Date(Date.now() - 3 * 60000).toISOString());
  await banco("PATCH", `?status=eq.processando&atualizado_em=lt.${travado}`, { status: "erro", erro: "interrompido: o programa de casa foi fechado durante o processamento", atualizado_em: new Date().toISOString() });
  const [proximo] = await banco("GET", "?status=eq.pendente&order=criado_em.asc&limit=1&select=id");
  if (!proximo) return null;
  const [meu] = await banco("PATCH", `?id=eq.${proximo.id}&status=eq.pendente`, { status: "processando", atualizado_em: new Date().toISOString() });
  return meu || null;
}

/* Pedido de referências: feito logo após a seleção de espécie e procedimento,
   antes de qualquer dado. Não usa IA: devolve artigos, trechos literais e fichas. */
async function processarReferencias(pedido) {
  const inicio = Date.now(), entrada = pedido.entrada || {};
  const resultado = await buscaAprofundada(entrada);
  resultado.versaoPrograma = VERSAO;
  resultado.processadoEm = new Date().toISOString();
  resultado.duracaoMs = Date.now() - inicio;
  await banco("PATCH", `?id=eq.${pedido.id}`, { status: "concluido", resultado, atualizado_em: new Date().toISOString() });
  log(`pedido ${pedido.id.slice(0, 8)} (referências) concluído em ${resultado.duracaoMs} ms:`,
    `${resultado.artigos.length} artigo(s), ${resultado.passagens.length} trecho(s), ${resultado.biblioteca.documentos} documento(s) na biblioteca`);
}

/* IA em camadas (camadas.js): diagnóstico, busca guiada e proposta. A cada etapa o progresso vai
   para o pedido (o app mostra a etapa), e um sinal a cada minuto renova o atualizado_em, para o
   pedido não ser dado como interrompido (3 min sem sinal). */
const PRAZO_CAMADAS_MS = 280000; // o app espera até 5 min
let cotaCamadas = null;
async function processarCamadas(pedido) {
  const inicio = Date.now(), entrada = pedido.entrada || {}, curto = pedido.id.slice(0, 8);
  const env = ambienteCasa(process.env);
  // cota própria, com uma só nova tentativa: o app está esperando, então modelo sobrecarregado
  // passa a vez logo para o próximo da lista (o juiz, que não tem pressa, espera mais)
  cotaCamadas = cotaCamadas || criarCota({ tentativas: 1, log: (m) => log("camadas: " + m) });
  const deps = {
    fetch, env, agora: () => Date.now(), prazo: inicio + PRAZO_CAMADAS_MS, cota: cotaCamadas,
    modelos: modelosCamadas(env),
    banco: criarBanco(fetch, URL_BANCO, CHAVE_BANCO)
  };
  const agoraIso = () => new Date().toISOString();
  // mesmo pedido (mesmos dados e contexto, mesma versão das camadas) concluído nos últimos 7 dias:
  // reaproveita o resultado, sem chamar a IA. "Rodar de novo" no app manda forcar e pula isto.
  if (!entrada.forcar && entrada.assinatura) {
    const desde = new Date(inicio - 7 * 86400000).toISOString();
    const [ant] = await banco("GET", `?status=eq.concluido&entrada->>tipo=eq.camadas&entrada->>assinatura=eq.${encodeURIComponent(entrada.assinatura)}` +
      `&atualizado_em=gt.${desde}&id=neq.${pedido.id}&order=atualizado_em.desc&limit=1&select=id,resultado,atualizado_em`).catch(() => []);
    const r = ant && ant.resultado;
    if (r && r.diagnostico && !r.parcial && r.versao === VERSAO_CAMADAS) {
      const resultado = { ...r, reaproveitado: { pedido: ant.id, em: r.processadoEm || ant.atualizado_em }, duracaoMs: Date.now() - inicio };
      await banco("PATCH", `?id=eq.${pedido.id}`, { status: "concluido", resultado, atualizado_em: agoraIso() });
      log(`pedido ${curto} (camadas) reaproveitou o pedido ${ant.id.slice(0, 8)} (mesma assinatura), sem IA`);
      return;
    }
  }
  const sinal = setInterval(() => { banco("PATCH", `?id=eq.${pedido.id}&status=eq.processando`, { atualizado_em: agoraIso() }).catch(() => null); }, 60000);
  try {
    const resultado = await executarCamadas(deps, entrada, async (p) => {
      log(`pedido ${curto} (camadas): ${p.etapa}`);
      await banco("PATCH", `?id=eq.${pedido.id}&status=eq.processando`, { resultado: { parcial: true, ...p }, atualizado_em: agoraIso() }).catch(() => null);
    });
    resultado.versaoPrograma = VERSAO;
    resultado.processadoEm = agoraIso();
    resultado.duracaoMs = Date.now() - inicio;
    await banco("PATCH", `?id=eq.${pedido.id}`, { status: "concluido", resultado, atualizado_em: agoraIso() });
    log(`pedido ${curto} (camadas) concluído em ${Math.round(resultado.duracaoMs / 1000)} s: ${resultado.diagnostico.aspectos.length} aspecto(s), ` +
      `${resultado.proposta ? resultado.proposta.propostas.length + " proposta(s)" : "sem proposta"}, modelos ${resultado.modelos.diagnostico} / ${resultado.modelos.proposta || "-"}`);
  } finally {
    clearInterval(sinal);
  }
}

async function processar(pedido) {
  if (pedido.entrada?.tipo === "referencias") return processarReferencias(pedido);
  if (pedido.entrada?.tipo === "camadas") return processarCamadas(pedido);
  const inicio = Date.now(), entrada = pedido.entrada || {};
  const resultado = { versaoPrograma: VERSAO, processadoEm: new Date().toISOString(), referencias: null, ia: null, avisos: [] };

  try {
    resultado.referencias = await buscarReferencias(entrada.organismo, entrada.substrato);
    if (!resultado.referencias.consulta) resultado.avisos.push("Organismo não informado: nenhuma busca de referências foi feita.");
  } catch (e) {
    resultado.referencias = { consulta: null, base: "Europe PMC", total: 0, itens: [] };
    resultado.avisos.push(`Busca de referências falhou: ${e.message}`);
  }

  const itens = resultado.referencias.itens;
  if (!CHAVE_IA) {
    resultado.avisos.push("IA não configurada no programa de casa: apenas as referências foram entregues.");
  } else if (!itens.length) {
    resultado.avisos.push("Nenhuma referência com resumo e DOI foi encontrada; a IA não foi chamada, para não comparar sem base.");
  } else {
    try {
      resultado.ia = await interpretarComIA({ chave: CHAVE_IA, modelo: MODELO_IA, entrada, referencias: itens });
    } catch (e) {
      resultado.avisos.push(`IA indisponível: ${e.message}`);
    }
  }

  resultado.duracaoMs = Date.now() - inicio;
  await banco("PATCH", `?id=eq.${pedido.id}`, { status: "concluido", resultado, atualizado_em: new Date().toISOString() });
  log(`pedido ${pedido.id.slice(0, 8)} concluído em ${resultado.duracaoMs} ms:`,
    `${itens.length} referência(s),`, resultado.ia ? `IA ${resultado.ia.modelo}` : "sem IA");
}

let rodando = true, encerrando = false, juiz = null;
/* Desligar: Ctrl+C, Ctrl+Break ou fechar a janela (no Windows isso chega como SIGHUP, e o
   Windows dá cerca de 10 s antes de matar o processo). Avisa o banco na hora, para a função
   voltar a julgar sozinha sem esperar os 45 s do sinal de vida. */
async function encerrar(motivo) {
  if (encerrando) return;
  encerrando = true; rodando = false;
  log(`encerrando (${motivo})...`);
  if (juiz) await Promise.race([juiz.encerrar().catch(() => null), new Promise((r) => setTimeout(r, 6000))]);
  log("programa encerrado");
  process.exit(0);
}
process.on("SIGINT", () => encerrar("Ctrl+C"));
process.on("SIGBREAK", () => encerrar("Ctrl+Break"));
process.on("SIGHUP", () => encerrar("janela fechada"));

log(`BioInsight, programa de casa v${VERSAO}`);
log(`banco: ${URL_BANCO} | IA: ${CHAVE_IA ? (MODELO_IA || "modelo gratuito automático") : "não configurada"}`);
// juiz de fontes profundo (raciocínio alto, sem limite de tempo); JUIZ_CASA=0 no .env desliga
juiz = process.env.JUIZ_CASA === "0" ? null
  : iniciarJuizCasa({ url: URL_BANCO, chave: CHAVE_BANCO, env: process.env, log, versao: VERSAO, rodando: () => rodando });
log("aguardando pedidos (para desligar, feche esta janela ou aperte Ctrl+C)");

let falhasSeguidas = 0;
while (rodando) {
  try {
    const pedido = await pegarPedido();
    falhasSeguidas = 0;
    if (pedido) {
      log(`pedido ${pedido.id.slice(0, 8)} recebido (${pedido.entrada?.tipo || "batelada"}): ${pedido.entrada?.organismo || "?"} / ${pedido.entrada?.procNome || pedido.entrada?.substrato || "?"}`);
      try {
        await processar(pedido);
      } catch (e) {
        log(`erro no pedido ${pedido.id.slice(0, 8)}: ${e.message}`);
        await banco("PATCH", `?id=eq.${pedido.id}`, { status: "erro", erro: e.message.slice(0, 500), atualizado_em: new Date().toISOString() }).catch(() => {});
      }
      continue; // pode haver outro na fila
    }
  } catch (e) {
    falhasSeguidas++;
    if (falhasSeguidas === 1 || falhasSeguidas % 15 === 0) log(`sem acesso ao banco (${e.message}); tentando de novo`);
  }
  await new Promise((r) => setTimeout(r, INTERVALO));
}
await encerrar("fim");
