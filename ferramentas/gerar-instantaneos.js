/* Grava a saída atual dos exemplos (manchete, decisão da direção e resumo) em
   testes/instantaneos.js. Os testes conferem que refatorações não mudam esses textos.
   Uso: node ferramentas/gerar-instantaneos.js   (rodar só quando a mudança for intencional) */
var fs = require("fs"), path = require("path");
var carregar = require("./carregar");
var B = carregar();
var saida = {};
Object.keys(B.PROCEDIMENTOS).forEach(function (id) {
  var p = B.PROCEDIMENTOS[id];
  if (!p.analisar) return;
  var r = p.analisar(p.exemplo, {}, {});
  saida[id] = { ok: r.ok, manchete: r.decisoes && r.decisoes.manchete, decisao: r.decisoes && r.decisoes.direcao && r.decisoes.direcao.decisao,
    resumo: JSON.stringify(r.resumo || null) };
});
var texto = "/* Gerado por ferramentas/gerar-instantaneos.js: saída dos exemplos antes da v0.5. Não editar à mão. */\n" +
  "window.BioInsight = window.BioInsight || {};\nwindow.BioInsight.INSTANTANEOS = " + JSON.stringify(saida, null, 1) + ";\n";
fs.writeFileSync(path.join(carregar.raiz, "testes", "instantaneos.js"), texto, "utf8");
console.log(Object.keys(saida).length + " instantâneos:", Object.keys(saida).map(function (k) { return k + (saida[k].ok ? "" : "(!)"); }).join(", "));
