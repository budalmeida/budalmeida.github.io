/* BioInsight — testes da curadoria (js/curadoria.js) e da leitura do motor (js/leitura.js).
   Sem DOM e sem rede. Rodam no navegador e no Node. */
window.BioInsight = window.BioInsight || {};
(function () {
  var B = window.BioInsight, T = B.testesNucleo = B.testesNucleo || [];
  var teste = function (grupo, nome, fn) { T.push({ grupo: grupo, nome: nome, fn: fn }); };
  var afirmar = function (cond, msg) { if (!cond) throw new Error(msg || "falhou"); };
  var PROCS = ["etanol", "micropropagacao", "cim", "desinfestacao"];

  /* Roda o exemplo do procedimento como o app roda (entrada montada pelo ensaio). */
  var rodarExemplo = function (p, mexer) {
    var ex = B.ensaio.doExemplo(p), dados = JSON.parse(JSON.stringify(ex.dados));
    if (mexer) mexer(dados);
    return B.executar(B.ensaio.montarEntrada({ procedimento: p, texto: B.entrada.paraTexto(p, dados), campos: dados.campos || {}, contexto: {},
      condicoes: ex.condicoes || (B.CONDICOES_EXEMPLO || {})[p] || {}, meio: ex.meio, finalidade: ex.finalidade, exemplo: ex, organismo: ex.organismo }));
  };
  B.testesRodarExemplo = rodarExemplo;

  teste("Curadoria", "os 4 procedimentos têm verificações nos 5 grupos, e toda ficha citada existe", function () {
    var ids = {}; (B.FICHAS || []).forEach(function (f) { ids[f.id] = true; });
    var resumo = [];
    PROCS.forEach(function (p) {
      var v = rodarExemplo(p).validacao.verificacoes;
      afirmar(v && v.itens.length >= 10, p + ": poucas verificações (" + (v ? v.itens.length : 0) + ")");
      afirmar(v.resumo.ok + v.resumo.aviso + v.resumo.erro + v.resumo["sem-dado"] === v.total, p + ": resumo não fecha");
      ["coerencia", "amostra", "tratamentos", "contexto", "rastreio"].forEach(function (g) {
        if (p === "etanol" && g === "tratamentos") return; // etanol: uma curva, sem tratamentos
        afirmar(v.itens.some(function (x) { return x.grupo === g; }), p + ": grupo " + g + " vazio");
      });
      v.itens.forEach(function (x) {
        afirmar(x.detalhe && x.titulo, p + ": verificação sem texto");
        ((x.base && x.base.fichas) || []).forEach(function (id) { afirmar(ids[id], p + ": ficha " + id + " não existe"); });
      });
      resumo.push(p + " " + v.total);
    });
    return resumo.join(", ");
  });

  teste("Curadoria", "achados biológicos não viram verificação (vão para a leitura do motor)", function () {
    var u = rodarExemplo("desinfestacao");
    afirmar(u.validacao.avisos.some(function (a) { return a.codigo === "BACTERIA_PERSISTENTE"; }), "o exemplo deveria ter bactéria persistente");
    afirmar(!u.validacao.verificacoes.itens.some(function (x) { return /bactéria endofítica|persist/i.test(x.titulo); }), "achado entrou na curadoria");
    afirmar(B.curadoria.achados(u.validacao.avisos).length >= 1, "achados() não separou");
  });

  teste("Curadoria", "n para separar duas proporções (α 5%, poder 80%)", function () {
    // referência de livro-texto: 50% contra 65% pede cerca de 170 por grupo
    var n = B.curadoria.nNecessario(0.5, 0.65);
    afirmar(n >= 160 && n <= 180, "n = " + n);
    afirmar(B.curadoria.nNecessario(0.7, 0.7) === Infinity, "proporções iguais");
    return "50% × 65%: " + n + " por grupo";
  });

  teste("Curadoria", "desinfestação: empate vira aviso com o n necessário; perdas acima do total viram aviso", function () {
    var v = rodarExemplo("desinfestacao").validacao.verificacoes;
    var sep = v.itens.filter(function (x) { return /Separação/.test(x.titulo); })[0];
    afirmar(sep && sep.situacao === "aviso" && /seriam precisos cerca de \d+/.test(sep.detalhe), "separação: " + (sep && sep.detalhe));
    var v2 = rodarExemplo("desinfestacao", function (d) { d.tabelas.tratamentos.linhas.push(["NaOCl 3% 5 min", "10", "8", "5", "2"]); }).validacao.verificacoes;
    var perdas = v2.itens.filter(function (x) { return /Perdas dentro/.test(x.titulo); })[0];
    afirmar(perdas.situacao === "aviso", "linha inválida não virou aviso");
  });

  teste("Curadoria", "CIM: controle de crescimento sem crescimento vira erro", function () {
    var v = rodarExemplo("cim", function (d) {
      d.tabelas.controles.linhas.forEach(function (linha) { if (/crescimento/i.test(linha[0])) for (var i = 1; i < linha.length; i++) linha[i] = "-"; });
    }).validacao.verificacoes;
    var c = v.itens.filter(function (x) { return x.titulo === "Controle de crescimento"; })[0];
    afirmar(c && c.situacao === "erro", "controle: " + (c && c.situacao));
  });

  /* ---------------------------------------------------------------- leitura do motor */
  teste("Leitura do motor", "os 4 procedimentos têm condição, conceitos em 2 ou mais áreas e só fichas que existem", function () {
    var ids = {}; (B.FICHAS || []).forEach(function (f) { ids[f.id] = true; });
    PROCS.forEach(function (p) {
      var L = B.leitura.montar(rodarExemplo(p));
      afirmar(L && /As conclusões valem para/.test(L.condicao.texto), p + ": sem condição");
      afirmar(L.areas.length >= 2, p + ": " + L.areas.length + " área(s)");
      L.fichas.forEach(function (id) { afirmar(ids[id], p + ": ficha inexistente " + id); });
      L.podeMudar.forEach(function (x) { (x.fichas || []).forEach(function (id) { afirmar(ids[id], p + ": ficha inexistente " + id); }); });
    });
  });

  teste("Leitura do motor", "o que pode mudar: regra e falta com ficha; hipótese sem ficha", function () {
    PROCS.forEach(function (p) {
      B.leitura.montar(rodarExemplo(p)).podeMudar.forEach(function (x) {
        if (x.tipo === "hipotese") afirmar(!x.fichas.length, p + ": hipótese com ficha (" + x.titulo + ")");
        else afirmar(x.fichas.length > 0, p + ": " + x.tipo + " sem ficha (" + x.titulo + ")");
      });
    });
  });

  teste("Leitura do motor", "desinfestação: dose × efeito, retorno decrescente e janela só com etanol", function () {
    var L = B.leitura.montar(rodarExemplo("desinfestacao")), d = L.dose;
    afirmar(d && d.pontos.length === 4, "pontos: " + (d && d.pontos.length));
    afirmar(d.passos.length === 2 && d.passos[0].troca > d.passos[1].troca, "passos");
    afirmar(d.retornoDecrescente && d.bacteriaFixa, "retorno/bactéria");
    afirmar(d.etanol && Math.abs(d.etanol.dFu + 0.075) < 1e-9, "etanol: " + (d.etanol && d.etanol.dFu));
    afirmar(!d.janela.existe && d.janela.tratamentosDentro.length === 1 && /Etanol/.test(d.janela.tratamentosDentro[0]), "janela: " + JSON.stringify(d.janela));
    afirmar(L.achados.length === 2 && L.achados.every(function (a) { return a.fichas.length; }), "achados");
  });

  teste("Leitura do motor", "não muda métricas nem conclusões (o que vai ao juiz)", function () {
    PROCS.forEach(function (p) {
      var u = rodarExemplo(p), antes = JSON.stringify([u.resultado.metricas, u.interpretacao.conclusoes, u.condicoes]);
      B.leitura.montar(u);
      afirmar(JSON.stringify([u.resultado.metricas, u.interpretacao.conclusoes, u.condicoes]) === antes, p + ": a leitura mexeu no resultado");
    });
  });
})();
