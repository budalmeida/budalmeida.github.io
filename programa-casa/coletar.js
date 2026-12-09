// Monta a biblioteca local a partir das fontes abertas confirmadas em
// biblioteca/fontes-candidatas.json. Só lê páginas HTML e artigos de acesso
// aberto; nada de PDF. Pode ser rodado de novo: o que já foi guardado é pulado.
//
// Uso:  node coletar.js

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { ingerirPmc, ingerirPagina, carregarBiblioteca } from "./biblioteca.js";

const pasta = dirname(fileURLToPath(import.meta.url));
const catalogo = JSON.parse(readFileSync(join(pasta, "biblioteca", "fontes-candidatas.json"), "utf8"));

// Só estes endereços são lidos, mesmo que o catálogo traga outros.
const PERMITIDOS = ["openstax.org", "chem.libretexts.org", "bio.libretexts.org", "pmc.ncbi.nlm.nih.gov", "www.frontiersin.org", "europepmc.org"];

// Artigos do catálogo que estão no Europe PMC (lidos pelo XML, mais limpo que o HTML).
const PMC_DO_CATALOGO = { "fernandez-martinez-2024-microbial-primer-growth-kinetics": "PMC10924458" };

let ok = 0, falhas = 0;
for (const fonte of catalogo.abertas) {
  try {
    if (PMC_DO_CATALOGO[fonte.id]) {
      const d = await ingerirPmc(PMC_DO_CATALOGO[fonte.id], { titulo: fonte.titulo, autores: fonte.autores, ano: fonte.ano, periodico: fonte.editora_ou_periodico, licenca: fonte.licenca });
      console.log(`ok   ${d.id}: ${d.passagens.length} passagens (${d.licenca})`); ok++;
      continue;
    }
    if (fonte.formato !== "html") { console.log(`pula ${fonte.id}: formato ${fonte.formato}`); continue; }
    const urls = [...new Set((fonte.secoes || []).map((s) => s.url).concat(fonte.url))];
    let i = 0;
    for (const url of urls) {
      const host = new URL(url).host;
      if (!PERMITIDOS.includes(host)) { console.log(`pula ${fonte.id}: ${host} fora da lista de endereços permitidos`); continue; }
      try {
        const d = await ingerirPagina(fonte, url, ++i);
        console.log(`ok   ${d.id}: ${d.passagens.length} passagens (${d.licenca})`); ok++;
      } catch (e) { console.log(`erro ${fonte.id}: ${e.message}`); falhas++; }
    }
  } catch (e) { console.log(`erro ${fonte.id}: ${e.message}`); falhas++; }
}
const b = carregarBiblioteca();
console.log(`\nBiblioteca: ${b.length} documentos, ${b.reduce((s, d) => s + d.passagens.length, 0)} passagens. ${ok} lidos agora, ${falhas} falhas.`);
