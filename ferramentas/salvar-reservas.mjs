// Salva em dados/reservas.js o resultado remoto mais recente (com IA) de cada
// batelada de exemplo, lido do banco. O app usa essas reservas quando o programa
// de casa não responde.
//
// Uso: analise as bateladas de exemplo no app com o programa de casa rodando e depois
//   node ferramentas/salvar-reservas.mjs

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const env = {};
for (const l of readFileSync(join(raiz, "programa-casa", ".env"), "utf8").split(/\r?\n/)) {
  const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
  if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "").trim();
}
const url = env.SUPABASE_URL.replace(/\/+$/, ""), chave = env.SUPABASE_SERVICE_KEY;

// Cada batelada de exemplo é reconhecida pelo organismo e pelo modelo escolhido.
const EXEMPLOS = {
  "trichoderma-ruido": (e) => /trichoderma/i.test(e.organismo),
  "bacillus-limpa": (e) => /bacillus/i.test(e.organismo) && e.modelo === "monod",
  "bacillus-inibicao": (e) => /bacillus/i.test(e.organismo) && e.modelo === "haldane"
};

const r = await fetch(`${url}/rest/v1/pedidos?status=eq.concluido&order=criado_em.desc&limit=60&select=criado_em,entrada,resultado`, {
  headers: { apikey: chave, Authorization: `Bearer ${chave}` }
});
if (!r.ok) { console.log(`banco respondeu ${r.status}`); process.exit(1); }
const pedidos = await r.json();

const reservas = {};
for (const [id, casa] of Object.entries(EXEMPLOS)) {
  const p = pedidos.find((x) => x.entrada && x.resultado?.ia && casa(x.entrada));
  if (!p) { console.log(`${id}: nenhum resultado com IA encontrado no banco`); continue; }
  const res = p.resultado;
  // O resumo dos artigos não é exibido pelo app: fica de fora para o arquivo não crescer.
  res.referencias.itens = res.referencias.itens.map(({ resumo, ...resto }) => resto);
  if (res.ia.tentativas?.length) console.log(`  modelos que falharam antes: ${res.ia.tentativas.join(" | ")}`);
  delete res.ia.tentativas;
  reservas[id] = { salvoEm: p.criado_em, resultado: res };
  console.log(`${id}: salvo (pedido de ${p.criado_em}, ${res.referencias.itens.length} referências, IA ${res.ia.modelo})`);
}

const texto = "/* GERADO por ferramentas/salvar-reservas.mjs - não editar à mão.\n" +
  "   Resultados reais do processamento remoto, guardados para quando ele não responde. */\n" +
  "var BioInsight = window.BioInsight || {};\n" +
  "BioInsight.RESERVAS = " + JSON.stringify(reservas, null, 2) + ";\n";
writeFileSync(join(raiz, "dados", "reservas.js"), texto);
console.log(`dados/reservas.js gravado com ${Object.keys(reservas).length} reserva(s).`);
