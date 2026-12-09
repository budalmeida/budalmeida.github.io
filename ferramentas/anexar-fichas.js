/* Anexa fichas novas (arquivos JSON) ao fim de dados/fichas.js, renumerando os ids.
   Uso: node ferramentas/anexar-fichas.js arquivo1.json arquivo2.json ...
   Aceita uma lista de fichas ou um objeto { fichas: [...], relacoes: [...] }.
   Fichas com DOI já presente na biblioteca não entram de novo.
   Para cada arquivo grava <arquivo>.ids.json: posição na lista -> id atribuído. */
var fs = require("fs"), path = require("path");
var alvo = path.join(__dirname, "..", "dados", "fichas.js"), texto = fs.readFileSync(alvo, "utf8");
var ids = (texto.match(/"id":\s*"F(\d+)"/g) || []).map(function (s) { return +s.match(/\d+/)[0]; });
var doisExistentes = {};
(texto.match(/"id":\s*"F\d+"[^\n]*?"doi":\s*"[^"]+"/g) || []).forEach(function (s) {
  doisExistentes[s.match(/"doi":\s*"([^"]+)"/)[1].toLowerCase()] = s.match(/"id":\s*"(F\d+)"/)[1];
});
var proximo = Math.max.apply(null, ids) + 1, novas = [];
var ORDEM = ["id", "procedimento", "chaves", "aberto", "origem", "autores", "ano", "titulo", "periodico", "doi", "pmid", "pmcid", "url",
  "sustenta", "trecho", "trechoOrigem", "contexto", "naoSustenta"];
process.argv.slice(2).forEach(function (arq) {
  var dados = JSON.parse(fs.readFileSync(arq, "utf8"));
  var lista = Array.isArray(dados) ? dados : dados.fichas, mapa = {};
  lista.forEach(function (f, i) {
    var doi = f.doi ? String(f.doi).toLowerCase() : null;
    if (doi && doisExistentes[doi]) { mapa[i] = doisExistentes[doi]; return; }
    var o = {}; f.id = "F" + proximo++;
    ORDEM.forEach(function (k) { if (f[k] !== undefined && f[k] !== null && f[k] !== "") o[k] = f[k]; });
    novas.push("  " + JSON.stringify(o));
    mapa[i] = f.id;
    if (doi) doisExistentes[doi] = f.id;
  });
  fs.writeFileSync(arq.replace(/\.json$/, ".ids.json"), JSON.stringify(mapa, null, 1), "utf8");
});
var fim = texto.lastIndexOf("];");
var antes = texto.slice(0, fim).replace(/\s*$/, "");
var rotulo = process.env.ROTULO || "fichas novas.";
texto = antes + ",\n\n  /* Fichas de " + new Date().toISOString().slice(0, 10) + ": " + rotulo + " */\n" + novas.join(",\n") + "\n" + texto.slice(fim);
fs.writeFileSync(alvo, texto, "utf8");
console.log("anexadas:", novas.length, "último id: F" + (proximo - 1));
