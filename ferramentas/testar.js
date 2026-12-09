/* Roda os testes do núcleo no Node.  Uso: node ferramentas/testar.js [filtro]
   Inclui os testes da função juiz (testes/juiz-servidor.mjs), que são assíncronos. */
var carregar = require("./carregar");
var path = require("path");
var B = carregar(carregar.PADRAO.concat(["testes/instantaneos.js", "testes/nucleo.js", "testes/nucleo-2.js", "testes/juiz.js", "testes/contexto.js", "testes/pops.js", "testes/curadoria.js"]));
var filtro = process.argv[2] ? new RegExp(process.argv[2], "i") : null, ok = 0, falhas = 0;
B.testesNucleo.forEach(function (t) {
  if (filtro && !filtro.test(t.grupo + " " + t.nome)) return;
  try { var extra = t.fn(); ok++; console.log("  ok   " + t.grupo + " · " + t.nome + (extra ? "  (" + extra + ")" : "")); }
  catch (e) { falhas++; console.log("  FALHA " + t.grupo + " · " + t.nome + ": " + e.message); }
});
var modulo = function (nome) { return import("file:///" + path.join(__dirname, "..", "testes", nome).replace(/\\/g, "/")); };
modulo("juiz-servidor.mjs").then(function (m) {
  return m.rodar(filtro);
}).then(function (r) {
  ok += r.ok; falhas += r.falhas;
  return modulo("camadas.mjs").then(function (m) { return m.rodar(filtro); });
}).then(function (r) {
  ok += r.ok; falhas += r.falhas;
  console.log(ok + " passaram, " + falhas + " falharam");
  process.exitCode = falhas ? 1 : 0;
});
