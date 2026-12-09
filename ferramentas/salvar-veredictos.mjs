// BioInsight — salva no app os veredictos já julgados dos exemplos (reserva para a apresentação).
//
// Uso (depois do pré-julgamento):  node ferramentas/salvar-veredictos.mjs [etanol micropropagacao cim]
//
// Faz à função juiz o mesmo pedido "consultar" que o app faz ao abrir cada exemplo (só cache,
// com a chave PÚBLICA de js/config.js), e grava dados/veredictos-salvos.js. Não julga nada e não
// gasta cota. Se o juiz estiver fora do ar na hora da apresentação, o app mostra estes veredictos,
// e só para o mesmo procedimento e o mesmo contexto.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join, resolve } from "node:path";
import { carregarApp, pedidosDoExemplo } from "../programa-casa/exemplos.js";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
export const PADRAO = ["etanol", "micropropagacao", "cim"];

export function lerConfig(texto) {
  const url = /bancoUrl:\s*"([^"]+)"/.exec(texto), chave = /bancoChavePublica:\s*"([^"]+)"/.exec(texto);
  if (!url || !chave) throw new Error("js/config.js sem bancoUrl ou bancoChavePublica");
  return { url: url[1].replace(/\/+$/, ""), chave: chave[1] };
}

export async function salvarVeredictos({ B, ids, cfg, fetch, agora = Date.now }) {
  const analises = [], resumo = [];
  let versaoPrompt = null;
  for (const id of ids) {
    const { titulo, contexto, pedidos } = pedidosDoExemplo(B, id);
    const base = pedidos[0];
    const corpo = {
      modo: "consultar", analiseId: base.analiseId, procedimento: base.procedimento, contexto, versaoMotor: base.versaoMotor,
      afirmacoes: pedidos.map((p) => ({ id: p.afirmacao.id, tipo: p.afirmacao.tipo, texto: p.afirmacao.texto }))
    };
    const r = await fetch(cfg.url + "/functions/v1/juiz", {
      method: "POST",
      headers: { apikey: cfg.chave, Authorization: "Bearer " + cfg.chave, "Content-Type": "application/json" },
      body: JSON.stringify(corpo)
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(id + ": a função respondeu " + r.status + (d.erro ? " (" + d.erro + ")" : ""));
    versaoPrompt = d.versaoPrompt || versaoPrompt;
    const porAfirmacao = {};
    for (const p of pedidos) {
      const este = ((d.porAfirmacao || {})[p.afirmacao.id] || {}).este || [];
      if (este.length) porAfirmacao[p.afirmacao.id] = este;
    }
    analises.push({ procedimento: base.procedimento, titulo, contexto, porAfirmacao });
    resumo.push({ id, julgadas: Object.keys(porAfirmacao).length, total: pedidos.length, faltam: pedidos.map((p) => p.afirmacao.id).filter((a) => !porAfirmacao[a]) });
  }
  return { dados: { geradoEm: new Date(agora()).toISOString(), versaoPrompt, analises }, resumo };
}

export function arquivo(dados) {
  return "/* BioInsight — veredictos salvos no próprio app (reserva para quando o juiz está fora do ar).\n" +
    "   Gerado por ferramentas/salvar-veredictos.mjs depois do pré-julgamento. Não editar à mão. */\n\n" +
    "var BioInsight = window.BioInsight || {};\n\n" +
    "BioInsight.VEREDICTOS_SALVOS = " + JSON.stringify(dados, null, 1) + ";\n";
}

async function principal() {
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : PADRAO;
  const cfg = lerConfig(readFileSync(join(raiz, "js", "config.js"), "utf8"));
  const { dados, resumo } = await salvarVeredictos({ B: carregarApp(), ids, cfg, fetch: globalThis.fetch });
  writeFileSync(join(raiz, "dados", "veredictos-salvos.js"), arquivo(dados), "utf8");
  console.log("Prompt do juiz: " + (dados.versaoPrompt || "?"));
  let faltando = 0;
  resumo.forEach((r) => {
    console.log("  " + r.id + ": " + r.julgadas + " de " + r.total + " afirmações com veredicto salvo" + (r.faltam.length ? " (faltam: " + r.faltam.join(", ") + ")" : ""));
    faltando += r.faltam.length;
  });
  console.log("Gravado em dados/veredictos-salvos.js. " + (faltando ? "Há afirmações sem veredicto: rode o pré-julgamento de novo e depois este programa." : "Tudo salvo."));
  if (faltando) process.exitCode = 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  principal().catch((e) => { console.error("Falhou: " + e.message); process.exitCode = 1; });
}
