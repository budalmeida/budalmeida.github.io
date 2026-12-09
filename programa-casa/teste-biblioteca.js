// Teste manual da busca aprofundada, sem banco e sem IA.
// Uso:  node teste-biblioteca.js "Bacillus subtilis" glicose meio

import { buscaAprofundada } from "./biblioteca.js";

const [organismo = "Bacillus subtilis", substrato = "glicose", procedimento = "batelada"] = process.argv.slice(2);
const inicio = Date.now();
const r = await buscaAprofundada({ organismo, substrato, procedimento });
console.log(`${r.procedimento} / ${r.organismo}: ${r.artigos.length} artigos, ${r.passagens.length} trechos, ${r.livros.length} fichas de livros, em ${Date.now() - inicio} ms`);
for (const c of r.consultas) console.log(`  consulta "${c.rotulo}": ${c.total} resultados`);
console.log(`  biblioteca: ${r.biblioteca.documentos} documentos, ${r.biblioteca.passagens} passagens, ${r.biblioteca.lidosAgora} lidos agora`);
for (const a of r.artigos) console.log(`  ${a.id} [${a.grupo}] ${a.ano} ${a.titulo.slice(0, 70)} | ${a.licenca || "sem licença aberta"}${a.textoLido ? " | texto lido" : ""}`);
for (const p of r.passagens.slice(0, 5)) console.log(`\n  ${p.id} (${p.pontos}) ${p.fonte.slice(0, 60)} — ${p.secao} [${p.licenca}]\n     "${p.trecho.slice(0, 300)}"`);
console.log(`  fichas curadas: ${r.fichas.map((f) => f.id).join(", ")}`);
for (const a of r.avisos) console.log(`  aviso: ${a}`);
