// BioInsight — salva em dados/camadas-salvas.js a IA em camadas (diagnóstico, busca guiada e
// proposta) rodada de verdade nos exemplos de um clique. O app mostra esse resultado, com o selo
// "resultado salvo em …", quando o programa de casa não responde e os dados são os do exemplo.
//
// Uso (no notebook, com o programa-casa/.env):
//   node ferramentas/salvar-camadas.mjs                       os 4 exemplos
//   node ferramentas/salvar-camadas.mjs desinfestacao cim     só estes
// Um exemplo que falhar mantém o resultado salvo antes (se houver); um que só trouxer o diagnóstico
// (a proposta não saiu) também não substitui um salvo completo.
//
// O pedido é o mesmo que o app monta (js/camadas.js) depois do juiz: os veredictos salvos do
// exemplo (dados/veredictos-salvos.js) entram como no app. De fichas de livro, o arquivo guarda
// só a referência (título e página), nunca a citação.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join, resolve } from "node:path";
import { carregarApp, entradaDoExemplo } from "../programa-casa/exemplos.js";
import { executarCamadas, modelosCamadas } from "../programa-casa/camadas.js";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
export const arquivo = join(raiz, "dados", "camadas-salvas.js");
export const PADRAO = ["etanol", "micropropagacao", "cim", "desinfestacao"];

/* O resultado (u) que o app teria depois de abrir o exemplo e o juiz responder com os veredictos salvos. */
export function analiseDoExemplo(B, id) {
  const u = B.executar(entradaDoExemplo(B, id));
  if (!u.resultado) throw new Error(id + ": o exemplo não gerou resultado");
  const X = B.contexto;
  u.hipoteses = X.temCatalogo(id) ? X.hipoteses(id, B.opcoes.juntar(B.afirmacoes.metricasDe(u), u.condicoes || {})) : [];
  B.juiz.preparar(u);
  const s = B.juiz.salvosDe(u);
  if (s) u.juiz.afirmacoes.forEach((i) => { const vs = s.porAfirmacao[i.a.id]; if (vs && vs.length) { i.estado = "pronto"; i.veredictos = vs; } });
  return u;
}

/* Tira do resultado o que não pode ir ao repositório público: citação de ficha de livro. */
export function semCitacaoDeLivro(resultado) {
  const livro = new Set(Object.entries(resultado.fontes || {}).filter(([, f]) => f.tipo === "livro").map(([id]) => id));
  const limpar = (lista) => (lista || []).map((c) => (livro.has(c.id) ? { id: c.id } : c));
  const r = structuredClone(resultado);
  (r.diagnostico ? r.diagnostico.aspectos : []).forEach((a) => { a.fontes = limpar(a.fontes); });
  (r.proposta ? r.proposta.propostas : []).forEach((p) => { p.fontes = limpar(p.fontes); });
  return r;
}

/* Resultado com diagnóstico e proposta (a proposta é o que mais falta quando o modelo grátis falha). */
export const completo = (r) => !!(r && r.diagnostico && r.proposta && r.proposta.propostas && r.proposta.propostas.length);

export function lerSalvas() {
  if (!existsSync(arquivo)) return {};
  const m = /BioInsight\.CAMADAS_SALVAS = ([\s\S]*);\s*$/.exec(readFileSync(arquivo, "utf8"));
  return m ? JSON.parse(m[1]) : {};
}

export function escrever(dados) {
  writeFileSync(arquivo, "/* GERADO por ferramentas/salvar-camadas.mjs - não editar à mão.\n" +
    "   IA em camadas rodada de verdade nos exemplos; o app usa quando o servidor de apoio não responde. */\n" +
    "var BioInsight = window.BioInsight || {};\n" +
    "BioInsight.CAMADAS_SALVAS = " + JSON.stringify(dados, null, 1) + ";\n", "utf8");
}

/* Roda as camadas nos exemplos. deps: os de executarCamadas ({ fetch, env, modelos, cota, banco, agora }). */
export async function salvarCamadas({ B, ids = PADRAO, deps, log = console.log, anteriores = {} }) {
  const dados = { ...anteriores }, resumo = [];
  for (const id of ids) {
    try {
      const u = analiseDoExemplo(B, id);
      const pedido = B.camadas.montarEntrada(u);
      const r = await executarCamadas(deps, pedido, async (p) => log("  " + id + ": " + p.etapa));
      // só o diagnóstico (a proposta não saiu) não substitui um resultado salvo completo
      if (!completo(r) && anteriores[id] && completo(anteriores[id].resultado)) {
        log(id + ": não salvo (só o diagnóstico: " + String((r.avisos || [])[0] || "proposta indisponível").slice(0, 160) + "); fica o completo de " + anteriores[id].salvoEm);
        resumo.push({ id, ok: false, erro: "proposta indisponível" });
        continue;
      }
      dados[id] = { salvoEm: new Date(deps.agora()).toISOString(), assinatura: pedido.assinatura, resultado: semCitacaoDeLivro(r) };
      const asp = r.diagnostico.aspectos.length, prop = r.proposta ? r.proposta.propostas.length : 0;
      log(id + ": salvo (" + asp + " aspectos, " + prop + " propostas, " + Math.round(r.tempos.totalMs / 1000) + " s)");
      resumo.push({ id, ok: true, aspectos: asp, propostas: prop });
    } catch (e) {
      log(id + ": não salvo (" + e.message + ")" + (anteriores[id] ? "; fica o de " + anteriores[id].salvoEm : ""));
      resumo.push({ id, ok: false, erro: e.message });
    }
  }
  return { dados, resumo };
}

async function principal() {
  const { carregarEnv } = await import("../programa-casa/ambiente.js");
  const { ambienteCasa } = await import("../programa-casa/juiz-casa.js");
  const { criarCota } = await import("../supabase/functions/_shared/cota.js");
  const { criarBanco } = await import("../supabase/functions/_shared/banco.js");
  carregarEnv();
  const env = ambienteCasa(process.env);
  const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, ""), chave = process.env.SUPABASE_SERVICE_KEY || "";
  const deps = {
    // sem pressa, mas sem passar 20 min num modelo sobrecarregado: 2 novas tentativas e o próximo
    fetch, env, agora: () => Date.now(), modelos: modelosCamadas(env),
    cota: criarCota({ tentativas: 2, log: (m) => console.log("  cota: " + m) }), banco: url && chave ? criarBanco(fetch, url, chave) : null
  };
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : PADRAO;
  const { dados, resumo } = await salvarCamadas({ B: carregarApp(), ids, deps, anteriores: lerSalvas() });
  escrever(dados);
  console.log("dados/camadas-salvas.js gravado: " + Object.keys(dados).length + " exemplo(s); nesta rodada " + resumo.filter((r) => r.ok).length + " de " + resumo.length + ".");
  if (resumo.some((r) => !r.ok)) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  principal().catch((e) => { console.error("Falhou: " + e.message); process.exitCode = 1; });
}
