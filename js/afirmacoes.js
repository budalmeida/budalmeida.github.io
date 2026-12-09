/* BioInsight — o que o juiz vai julgar.
   De uma análise pronta saem as afirmações (interpretações, decisões e relações entre
   conceitos que valem neste ensaio) e o contexto exato do experimento, que vai junto
   com cada veredicto. Funções puras: não tocam no DOM. */

var BioInsight = window.BioInsight || {};

(function () {
  var MAX_AFIRMACOES = 8;
  var slug = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40); };

  var procDe = function (u) { return u.tipo === "batelada" ? "batelada" : u.entrada.procedimento; };
  var metricasDe = function (u) { return (u.resultado && u.resultado.metricas) || (u.decisoes && u.decisoes.metricas) || {}; };

  /* Condições do ensaio como valores (para avaliar relações): ver js/ensaio.js. */
  var condicoesDe = function (u) { return BioInsight.ensaio.condicoes(u.entrada, metricasDe(u)); };

  /* Contexto canônico enviado ao juiz (só texto curto; números viram faixas). Entra a finalidade
     (o que se quer entregar) e o meio; o objetivo não entra: ele só ordena as decisões. Cada
     chave nova precisa existir também no servidor (CAMPOS_CONTEXTO em _shared/contexto.js). */
  var contextoDe = function (u) {
    var proc = procDe(u), m = metricasDe(u), cond = condicoesDe(u);
    var ctx = { procedimento: proc };
    if (cond.especie !== undefined) ctx.especie = String(cond.especie);
    if (cond.linhagem !== undefined) ctx.linhagem = String(cond.linhagem);
    var fin = cond.finalidade && BioInsight.finalidades ? BioInsight.finalidades.obter(cond.finalidade) : null;
    if (fin) ctx.finalidade = fin.curto;
    ["meio", "substrato", "agente", "gelificante", "vedacao"].forEach(function (k) {
      if (cond[k] !== undefined) ctx[k] = k === "agente" ? String(cond[k]).trim().toLowerCase() : String(cond[k]);
    });
    // o tipo de explante informado vai como "material" (o servidor já aceita a chave)
    if (cond.explante !== undefined) ctx.material = String(cond.explante);
    var mapa = (BioInsight.CONTEXTO_FAIXAS || {})[proc] || {};
    Object.keys(mapa).forEach(function (campo) {
      BioInsight.candidatasDaFaixa(mapa[campo]).some(function (par) {
        var v = par[1].indexOf("ctx.") === 0 ? cond[par[1].slice(4)] : m[par[1]];
        var d = BioInsight.faixas.discretizar(par[0], v);
        if (d) ctx[campo] = d.rotulo;
        return !!d;
      });
    });
    return ctx;
  };

  var termosDe = function (chaves) {
    var t = [];
    chaves.forEach(function (k) { var c = BioInsight.conceitos.obter(k); (c && c.termos || []).forEach(function (x) { if (t.indexOf(x) < 0) t.push(x); }); });
    return t.slice(0, 6);
  };

  /* Fichas da biblioteca local ligadas às chaves: vão como candidatas ao juiz. */
  /* Fontes do mesmo gênero do material vêm primeiro: o juiz julga por contexto, e uma fonte da
     mesma espécie tem mais chance de valer para este ensaio. */
  var mesmaEspecie = function (fi, genero) {
    if (!genero) return 0;
    var re = new RegExp("\\b" + genero, "i");
    return re.test(((fi.contexto || {}).especie || "") + " " + fi.titulo + " " + (fi.sustenta || "")) ? 1 : 0;
  };
  var candidatasDe = function (chaves, preferidas, genero) {
    var F = BioInsight.FICHAS || [];
    var porId = function (id) { return F.filter(function (x) { return x.id === id; })[0]; };
    // as preferidas (fontes da própria relação) mantêm a ordem, mas as da mesma espécie sobem
    var ids = (preferidas || []).slice().sort(function (a, b) { var fa = porId(a), fb = porId(b); return (fb ? mesmaEspecie(fb, genero) : 0) - (fa ? mesmaEspecie(fa, genero) : 0); });
    F.filter(function (fi) { return fi.chaves.some(function (k) { return chaves.indexOf(k) >= 0; }); })
      .sort(function (a, b) { return mesmaEspecie(b, genero) - mesmaEspecie(a, genero) || (b.doi ? 1 : 0) - (a.doi ? 1 : 0) || (b.ano || 0) - (a.ano || 0); })
      .forEach(function (fi) { if (ids.indexOf(fi.id) < 0) ids.push(fi.id); });
    return ids.slice(0, 7);
  };
  /* Fontes de uma relação, sem repetir (a mesma ficha pode ter dois papéis). */
  var fontesDaRelacao = function (rel) {
    var ids = [];
    (rel.fontes || []).forEach(function (x) { if (ids.indexOf(x.fonte) < 0) ids.push(x.fonte); });
    return ids;
  };

  var paraJuiz = function (r) { return { id: r.rel.id, texto: BioInsight.relacoes.frase(r.rel), estado: r.estado, condicao: r.condicao }; };

  /* Lista de afirmações. avaliadas: saída de relacoes.avaliarTodas (opcional). */
  var afirmacoesDe = function (u, avaliadas) {
    var proc = procDe(u), lista = [];
    avaliadas = avaliadas || BioInsight.relacoes.avaliarTodas(proc, metricasDe(u), condicoesDe(u));
    var ativas = avaliadas.filter(function (r) { return r.estado !== "nao-vale" && r.rel.juiz !== false; });
    var relacoesDas = function (chaves) {
      return ativas.filter(function (r) { return chaves.indexOf(r.rel.de) >= 0 || chaves.indexOf(r.rel.para) >= 0 || (r.rel.chaves || []).some(function (k) { return chaves.indexOf(k) >= 0; }); }).slice(0, 4).map(paraJuiz);
    };
    var genero = (String(u.entrada.organismo || "").match(/^[A-Z][a-z]{2,}/) || [""])[0];
    var add = function (a, preferidas) {
      if (lista.length >= MAX_AFIRMACOES || !a.chaves.length) return;
      a.termos = termosDe(a.chaves);
      a.candidatas = candidatasDe(a.chaves, preferidas, genero);
      lista.push(a);
    };

    // 1. interpretações (até 2), com as chaves dos blocos do supervisor
    var chavesInterp = [];
    ((u.decisoes && u.decisoes.supervisor && u.decisoes.supervisor.blocos) || []).forEach(function (b) {
      if (b.titulo.indexOf("Opções de mudança") === 0) return;
      (b.apoio || []).forEach(function (k) { if (chavesInterp.indexOf(k) < 0) chavesInterp.push(k); });
    });
    ((u.interpretacao && u.interpretacao.conclusoes) || []).slice(0, 2).forEach(function (c) {
      add({ id: proc + ".int." + slug(c.titulo), tipo: "interpretacao", titulo: c.titulo, texto: c.titulo + ": " + c.texto, chaves: chavesInterp.slice(0, 6), relacoes: relacoesDas(chavesInterp) });
    });

    // 2. decisões (as 4 primeiras opções)
    ((u.decisoes && u.decisoes.opcoes) || []).slice(0, 4).forEach(function (o) {
      var tipo = (BioInsight.TIPOS_DECISAO[o.tipo] || {}).rotulo || o.tipo;
      add({ id: proc + ".dec." + o.id, tipo: "decisao", opcaoId: o.id, titulo: tipo, texto: tipo + ": " + o.acaoTexto + (o.porqueTexto ? " Motivo no ensaio: " + o.porqueTexto : ""), chaves: (o.evidencia || []).slice(0, 6), relacoes: relacoesDas(o.evidencia || []) });
    });

    // 3. relações que valem, se invertem ou estão indeterminadas neste ensaio
    ativas.sort(function (a, b) { return ({ invertida: 0, vale: 1, indeterminada: 2 }[a.estado]) - ({ invertida: 0, vale: 1, indeterminada: 2 }[b.estado]); })
      .forEach(function (r) {
        var texto = BioInsight.relacoes.frase(r.rel) + (r.estado === "invertida" ? " Neste ensaio a relação se inverte (" + r.condicao + ")." : r.estado === "vale" ? " Vale neste ensaio (" + r.condicao + ")." : " Não foi possível decidir se vale (" + r.condicao + ").");
        add({ id: proc + ".rel." + r.rel.id, tipo: "relacao", relacaoId: r.rel.id, titulo: "Relação", texto: texto, chaves: [r.rel.de, r.rel.para].concat(r.rel.chaves || []).slice(0, 6), relacoes: [paraJuiz(r)] }, fontesDaRelacao(r.rel));
      });
    return lista;
  };

  var novoId = function () {
    try { if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID(); } catch (e) { /* segue */ }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16); });
  };

  BioInsight.afirmacoes = { de: afirmacoesDe, contextoDe: contextoDe, condicoesDe: condicoesDe, procDe: procDe, metricasDe: metricasDe, novoId: novoId, MAX: MAX_AFIRMACOES };
})();
