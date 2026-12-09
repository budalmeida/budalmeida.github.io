// BioInsight — pré-julgamento dos exemplos no computador de casa.
// Julga de antemão as afirmações dos exemplos (as mesmas que o app julga ao abrir o exemplo), com
// raciocínio alto, e grava no registro. Na apresentação, os veredictos abrem na hora, sem gastar cota.
// Quando as cotas gratuitas do dia acabam, espera que voltem (5h e 21h em Brasília) e continua sozinho.
// O que já está no registro não é julgado de novo: pode fechar e abrir quantas vezes quiser.
//
// Uso: clique duas vezes em pre-julgar.cmd (etanol, micropropagação e CIM), ou
//      pre-julgar.cmd cim etanol   (só esses)   |   pre-julgar.cmd todos   (todos os que têm exemplo)

import { pathToFileURL } from "node:url";
import { julgar, PERFIS } from "../supabase/functions/_shared/juiz.js";
import { criarBanco } from "../supabase/functions/_shared/banco.js";
import { criarCota } from "../supabase/functions/_shared/cota.js";
import { carregarEnv } from "./ambiente.js";
import { ambienteCasa } from "./juiz-casa.js";
import { carregarApp, pedidosDoExemplo, procedimentosComExemplo } from "./exemplos.js";

export const PADRAO = ["etanol", "micropropagacao", "cim"];
const hhmm = (ms) => new Date(ms).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

/* Espera até "ate" em pedaços de 1 min: se o computador suspender, a conta segue pelo relógio. */
export async function dormirAte(ate) {
  while (Date.now() < ate) await new Promise((r) => setTimeout(r, Math.min(60000, ate - Date.now())));
}

/* Julga as afirmações dos exemplos, uma de cada vez. Sem cota: dorme até ela voltar (no máximo
   maxEsperas vezes por afirmação; com modelo em pausa por sobrecarga, cada espera é de ~20 min,
   então 80 cobrem mais de um dia). Devolve um resumo por exemplo. */
export async function preJulgar({ B, ids, deps, log, dormir = dormirAte, maxEsperas = 80 }) {
  const resumo = [];
  for (const id of ids) {
    const { titulo, pedidos } = pedidosDoExemplo(B, id);
    log(`${titulo}: ${pedidos.length} afirmações`);
    const r = { id, titulo, total: pedidos.length, registro: 0, julgadas: 0, falhas: [] };
    for (const corpo of pedidos) {
      const aid = corpo.afirmacao.id;
      for (let esperas = 0; ;) {
        const inicio = Date.now();
        try {
          const res = await julgar(deps, corpo, null);
          if (res.doCache) { r.registro++; log(`  ${aid}: já estava no registro`); }
          else if (!res.veredictos.length) {
            // sem fonte candidata ou sem texto legível: nada foi gravado, então não conta como pronta
            const motivo = [res.sintese, ...(res.problemas || []).slice(-2)].filter(Boolean).join("; ") || "nenhum veredicto";
            r.falhas.push(aid + ": " + motivo);
            log(`  ${aid}: sem veredicto (${motivo})`);
          }
          else { r.julgadas++; log(`  ${aid}: ${res.veredictos.length} veredicto(s) em ${Math.round((Date.now() - inicio) / 1000)} s (${(res.modelos || {}).juiz || "-"})`); }
          break;
        } catch (e) {
          if (e.codigo === "cota" && esperas++ < maxEsperas) {
            log(`  cotas gratuitas esgotadas; volto às ${hhmm(e.voltaEm)}. Deixe esta janela aberta e o computador sem suspender.`);
            await dormir(e.voltaEm + 2 * 60000);
            continue;
          }
          r.falhas.push(aid + ": " + e.message);
          log(`  ${aid}: não foi julgada (${e.message})`);
          break;
        }
      }
    }
    resumo.push(r);
  }
  return resumo;
}

async function principal() {
  carregarEnv();
  const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, ""), chave = process.env.SUPABASE_SERVICE_KEY || "";
  if (!url || !chave) { console.error("Faltam SUPABASE_URL e SUPABASE_SERVICE_KEY no .env."); process.exit(1); }
  const log = (...a) => console.log(`[${new Date().toLocaleTimeString("pt-BR")}]`, ...a);
  const B = carregarApp();
  const todos = procedimentosComExemplo(B);
  const args = process.argv.slice(2).map((s) => s.toLowerCase());
  const ids = !args.length ? PADRAO : args.includes("todos") ? todos : args;
  const estranhos = ids.filter((id) => !todos.includes(id));
  if (estranhos.length) { console.error("Sem exemplo: " + estranhos.join(", ") + ". Use: " + todos.join(", ") + " ou todos."); process.exit(1); }

  const env = ambienteCasa(process.env);
  const deps = { fetch, banco: criarBanco(fetch, url, chave), env, agora: () => Date.now(), perfil: PERFIS.casa, cota: criarCota({ log: (m) => log("  " + m) }) };
  log("BioInsight, pré-julgamento: " + ids.join(", "));
  log("modelos: " + env.JUIZ_MODELO_FORTE + (env.GEMINI_API_KEY ? "" : " (sem GEMINI_API_KEY: os gemini-... ficam de fora)"));

  let resumo = await preJulgar({ B, ids, deps, log });
  if (resumo.some((r) => r.falhas.length)) {
    log("algumas falharam; tento de novo daqui a 10 min (as prontas não são julgadas de novo)");
    await dormirAte(Date.now() + 10 * 60000);
    resumo = await preJulgar({ B, ids, deps, log });
  }
  log("resumo:");
  for (const r of resumo) {
    const prontas = r.registro + r.julgadas;
    log(`  ${r.titulo}: ${prontas} de ${r.total} prontas` + (r.falhas.length ? `; faltam ${r.falhas.length}: ${r.falhas.map((f) => f.split(":")[0]).join(", ")}` : ""));
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  principal().catch((e) => { console.error("erro: " + e.message); process.exit(1); });
}
