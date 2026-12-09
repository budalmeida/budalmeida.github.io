/* BioInsight — testes dos POPs, dos equipamentos e da lista de bancada (dados/pops.js e js/pops.js).
   Sem DOM e sem rede. Rodam no navegador e no Node. */
window.BioInsight = window.BioInsight || {};
(function () {
  var B = window.BioInsight, T = B.testesNucleo = B.testesNucleo || [];
  var teste = function (grupo, nome, fn) { T.push({ grupo: grupo, nome: nome, fn: fn }); };
  var afirmar = function (cond, msg) { if (!cond) throw new Error(msg || "falhou"); };
  var PROCS = ["etanol", "micropropagacao", "cim", "desinfestacao"];

  teste("POPs", "ids de opção, fichas, equipamentos e número com fonte (ou ilustrativo) em todos os POPs", function () {
    var erros = B.pops.problemas();
    afirmar(!erros.length, erros.slice(0, 8).join(" | ") + (erros.length > 8 ? " … e mais " + (erros.length - 8) : ""));
    var n = Object.keys(B.POPS || {}).length, total = 0, com = 0;
    PROCS.forEach(function (p) { var c = B.pops.cobertura(p); total += c.total; com += c.com.length; });
    return n + " POPs; " + com + " de " + total + " opções dos 4 procedimentos com POP";
  });

  teste("POPs", "livro entra só como referência: campo de citação é recusado", function () {
    var antes = B.POPS["desinfestacao.solucao-nova"].livros;
    B.POPS["desinfestacao.solucao-nova"].livros = [{ titulo: "Livro", paginas: "12", citacao: "texto copiado do livro" }];
    try { afirmar(B.pops.problemas().some(function (e) { return /citação/.test(e); }), "citação de livro passou"); }
    finally { B.POPS["desinfestacao.solucao-nova"].livros = antes; }
  });

  teste("POPs", "passo com número e sem fonte é recusado", function () {
    var pop = B.POPS["desinfestacao.solucao-nova"], antes = pop.passos;
    pop.passos = antes.concat([{ texto: "Imergir em etanol 70% por 1 min." }]);
    try { afirmar(B.pops.problemas().some(function (e) { return /número sem fonte/.test(e); }), "número sem fonte passou"); }
    finally { pop.passos = antes; }
  });

  teste("POPs", "lista de bancada dos 4 procedimentos sai do catálogo (espécies, contexto, meio)", function () {
    var resumo = [];
    PROCS.forEach(function (p) {
      var b = B.pops.bancada(p);
      afirmar(b.especies.length, p + ": sem espécies");
      afirmar(b.material.length, p + ": sem material biológico");
      afirmar(b.ferramentas.length, p + ": sem ferramentas");
      afirmar(b.meio && b.meio.componentes.length, p + ": sem meio");
      resumo.push(p + " " + (b.material.length + b.ferramentas.length + b.preparo.length + b.ambiente.length + b.epi.length) + " itens");
    });
    return resumo.join(", ");
  });
})();
