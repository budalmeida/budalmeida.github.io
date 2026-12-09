/* BioInsight — testes do núcleo (sem DOM). Rodam no navegador (testes/testes.html)
   e no Node (node ferramentas/testar.js). Cada teste é registrado com BioInsight.testesNucleo.push. */
window.BioInsight = window.BioInsight || {};
(function () {
  var B = window.BioInsight, T = B.testesNucleo = [];
  var teste = function (grupo, nome, fn) { T.push({ grupo: grupo, nome: nome, fn: fn }); };
  var afirmar = function (cond, msg) { if (!cond) throw new Error(msg || "falhou"); };
  B.afirmar = afirmar;
  var comExemplo = function (id) { var p = B.PROCEDIMENTOS[id]; return p.analisar(p.exemplo, {}, {}); };
  var genericos = function () { return Object.keys(B.PROCEDIMENTOS).filter(function (id) { return B.PROCEDIMENTOS[id].analisar; }); };

  /* A. Instantâneos: refatorações não podem mudar a saída dos exemplos */
  teste("Instantâneos", "os 14 exemplos mantêm manchete, decisão e resumo", function () {
    var I = B.INSTANTANEOS, dif = [];
    Object.keys(I).forEach(function (id) {
      var r = comExemplo(id), d = r.decisoes || {};
      if (r.ok !== I[id].ok || d.manchete !== I[id].manchete || (d.direcao && d.direcao.decisao) !== I[id].decisao || JSON.stringify(r.resumo || null) !== I[id].resumo) dif.push(id);
    });
    afirmar(!dif.length, "mudaram: " + dif.join(", "));
  });
  teste("Instantâneos", "todo procedimento devolve métricas", function () {
    var sem = genericos().filter(function (id) { var r = comExemplo(id); return !r.metricas || !Object.keys(r.metricas).length; });
    afirmar(!sem.length, "sem métricas: " + sem.join(", "));
  });
  teste("Instantâneos", "todo protocolo do operador tem apoio", function () {
    var sem = [];
    genericos().forEach(function (id) { comExemplo(id).decisoes.operador.forEach(function (p) { if (!p.apoio || !p.apoio.length) sem.push(id + ": " + p.titulo); }); });
    afirmar(!sem.length, sem.join("; "));
  });
})();
