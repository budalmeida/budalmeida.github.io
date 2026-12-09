/* BioInsight — mapa causal da tela Conceitos: Meio e condições → Fenômenos → Resultados
   medidos → Objetivos da finalidade. Monta nós e arestas a partir das relações do procedimento
   (dados/relacoes.js), dos componentes do meio e dos objetivos; ordena as colunas para cruzar
   menos linhas e quebra os rótulos em até 2 linhas. Funções puras: não tocam no DOM. */

var BioInsight = window.BioInsight || {};

(function () {
  var f = function (x) { return BioInsight.fmt ? BioInsight.fmt(x) : String(x); };
  var COLUNAS = ["Meio e condições", "Fenômenos", "Resultados medidos", "Objetivos da finalidade"];

  /* Texto em até maxLinhas linhas de largura ~n caracteres, quebrando entre palavras. */
  var quebrarRotulo = function (t, n, maxLinhas) {
    n = n || 24; maxLinhas = maxLinhas || 2;
    var palavras = String(t || "").split(/\s+/), linhas = [""];
    palavras.forEach(function (p) {
      var atual = linhas[linhas.length - 1];
      if (!atual) linhas[linhas.length - 1] = p;
      else if ((atual + " " + p).length <= n) linhas[linhas.length - 1] = atual + " " + p;
      else linhas.push(p);
    });
    if (linhas.length > maxLinhas) { linhas = linhas.slice(0, maxLinhas); linhas[maxLinhas - 1] = linhas[maxLinhas - 1].replace(/\s*\S*$/, "") + " …"; }
    return linhas;
  };

  /* Valor do experimento num conceito (ex.: "ágar 7 g/L", "taxa 3,23"), ou "". */
  var valorDe = function (proc, k, metricas, ctx) {
    var def = ((BioInsight.VALORES_CONCEITO || {})[proc] || {})[k];
    if (!def) return "";
    var v, nome;
    if (def.metrica) v = (metricas || {})[def.metrica];
    else [].concat(def.variavel).some(function (x) { if ((ctx || {})[x] !== undefined) { v = ctx[x]; nome = x; return true; } return false; });
    if (v === undefined || v === null || v === "") return "";
    var txt = def.formato === "pct" && typeof v === "number" ? f(v * 100) + "%" : def.formato === "sim" ? (v ? def.rotulos[0] : def.rotulos[1])
      : typeof v === "number" ? (Math.abs(v) >= 1e5 ? v.toExponential(0).replace("e+", " × 10^") : f(v)) : String(v);
    if (def.comGelificante) txt = (nome === "gelana" ? "gelana " : "ágar ") + txt;
    // "1 %" vira "1%", como se escreve em português
    return [def.prefixo, txt, def.unidade].filter(Boolean).join(" ").replace(/(\d) %/, "$1%");
  };

  /* Nós e arestas do procedimento. o = { u: análise deste procedimento (opcional), vars: condições do
     ensaio e do meio (ctx), meio: meio resolvido (js/meios.js), finalidade, registros: análises do
     projeto (para o estado dos objetivos) }. */
  var montar = function (proc, o) {
    o = o || {};
    var u = o.u || null, fid = o.finalidade, registros = o.registros;
    var C = BioInsight.conceitos, metricas = u ? BioInsight.afirmacoes.metricasDe(u) : {}, ctx = o.vars || {};
    var aval = u ? (function () { var m = {}; BioInsight.relacoes.avaliarTodas(proc, metricas, ctx).forEach(function (a) { m[a.rel.id] = a; }); return m; })() : null;
    var rels = BioInsight.relacoes.doProcedimento(proc).filter(function (r) { return C.obter(r.de) && C.obter(r.para); });
    var nos = {}, arestas = [];
    var no = function (k) { if (!nos[k]) { var c = C.obter(k); nos[k] = { id: k, conceito: k, rotulo: c.rotulo, tipo: c.tipo, entra: 0, sai: 0 }; } return nos[k]; };
    rels.forEach(function (r) {
      no(r.de).sai++; no(r.para).entra++;
      var e = aval && aval[r.id];
      arestas.push({ de: r.de, para: r.para, relacao: r.id, sinal: r.sinal, condicional: !!(r.valeQuando || r.naoValeQuando || r.inverteQuando), estado: e ? e.estado : null, condicao: e ? e.condicao : "" });
    });
    // componentes do meio escolhido: sempre aparecem (mesmo sem relação ainda)
    var meio = o.meio || null;
    (meio && meio.componentes || []).forEach(function (c) { if (c.conceito && C.obter(c.conceito)) no(c.conceito).doMeio = true; });
    // objetivos da finalidade e as ligações conceito → objetivo
    var objetivos = [];
    if (fid && BioInsight.finalidades && BioInsight.finalidades.obter(fid)) {
      var est = {};
      BioInsight.finalidades.progresso(fid, (registros || []).concat(u ? [{ procedimento: proc, metricas: metricas, condicoes: ctx, criado_em: "9999" }] : [])).forEach(function (p) { est[p.id] = p.estado; });
      BioInsight.finalidades.objetivos(fid).forEach(function (ob) {
        var aqui = ob.teste && ob.teste.proc === proc;
        var id = "obj:" + ob.id;
        nos[id] = { id: id, objetivo: ob.id, rotulo: ob.rotulo, tipo: "objetivo", coluna: 3, entra: 0, sai: 0, estado: aqui || !ob.teste ? est[ob.id] : "outro-teste", proc: ob.teste ? ob.teste.proc : null };
        objetivos.push(nos[id]);
        (ob.conceitos || []).forEach(function (k) {
          if (!C.obter(k)) return;
          if (!nos[k] && !aqui) return; // conceito de outro procedimento: o objetivo aparece, sem ligação
          no(k).sai++; nos[id].entra++;
          arestas.push({ de: k, para: id, objetivo: true, estado: nos[id].estado });
        });
      });
    }
    // colunas: sem entrada = meio e condições; sem saída e não fenômeno = resultado; o resto, fenômeno
    Object.keys(nos).forEach(function (k) {
      var n = nos[k];
      if (n.coluna === 3) return;
      var saiRel = arestas.some(function (a) { return a.de === k && !a.objetivo; });
      n.coluna = !n.entra ? 0 : !saiRel && n.tipo !== "fenomeno" ? 2 : 1;
      if (n.doMeio && !n.entra) n.coluna = 0;
      n.valor = valorDe(proc, k, metricas, ctx);
      n.isolado = !n.entra && !n.sai;
    });
    return { proc: proc, nos: nos, arestas: arestas, objetivos: objetivos };
  };

  var porColuna = function (m) {
    var cols = [[], [], [], []];
    Object.keys(m.nos).forEach(function (k) { var n = m.nos[k]; if (!n.isolado || n.doMeio || n.coluna === 3) cols[n.coluna].push(k); });
    return cols;
  };

  /* Cruzamentos entre arestas de colunas vizinhas (para medir a ordenação). */
  var cruzamentos = function (m, cols) {
    var pos = {}; cols.forEach(function (c) { c.forEach(function (k, i) { pos[k] = i; }); });
    var col = function (k) { return m.nos[k].coluna; };
    var arestas = m.arestas.filter(function (a) { return pos[a.de] !== undefined && pos[a.para] !== undefined && col(a.para) - col(a.de) === 1; });
    var n = 0;
    for (var i = 0; i < arestas.length; i++) for (var j = i + 1; j < arestas.length; j++) {
      var a = arestas[i], b = arestas[j];
      if (col(a.de) !== col(b.de)) continue;
      if ((pos[a.de] - pos[b.de]) * (pos[a.para] - pos[b.para]) < 0) n++;
    }
    return n;
  };

  /* Ordena cada coluna pelo baricentro das ligações (4 passadas, ida e volta) e fica com a
     ordem de menos cruzamentos que apareceu (nunca pior que a de partida). */
  var ordenar = function (m, cols) {
    var pos = function () { var p = {}; cols.forEach(function (c) { c.forEach(function (k, i) { p[k] = i; }); }); return p; };
    var media = function (lista) { return lista.length ? lista.reduce(function (s, x) { return s + x; }, 0) / lista.length : null; };
    var copia = function (c) { return c.map(function (x) { return x.slice(); }); };
    var melhor = copia(cols), menos = cruzamentos(m, cols);
    for (var passe = 0; passe < 4; passe++) {
      var desce = passe % 2 === 0;
      var ordemCols = desce ? [1, 2, 3, 0] : [2, 1, 0, 3];
      ordemCols.forEach(function (ci) {
        var p = pos();
        var bary = {};
        cols[ci].forEach(function (k, i) {
          var viz = m.arestas.filter(function (a) { return desce ? a.para === k : a.de === k; }).map(function (a) { return p[desce ? a.de : a.para]; }).filter(function (x) { return x !== undefined; });
          var b = media(viz); bary[k] = b === null ? i : b;
        });
        cols[ci] = cols[ci].slice().sort(function (a, b) { return bary[a] - bary[b] || cols[ci].indexOf(a) - cols[ci].indexOf(b); });
      });
      var c = cruzamentos(m, cols);
      if (c < menos) { menos = c; melhor = copia(cols); }
    }
    return melhor;
  };

  /* Cadeias para telas estreitas: do meio até o fim (máx. 4 passos). */
  var cadeias = function (m) {
    var saida = [], vistos = {};
    var seguir = function (caminho) {
      var ult = caminho[caminho.length - 1];
      var prox = m.arestas.filter(function (a) { return a.de === ult && caminho.indexOf(a.para) < 0; });
      if (!prox.length || caminho.length >= 5) { var ch = caminho.join(">"); if (caminho.length > 1 && !vistos[ch]) { vistos[ch] = true; saida.push(caminho.slice()); } return; }
      prox.forEach(function (a) { seguir(caminho.concat([a.para])); });
    };
    Object.keys(m.nos).filter(function (k) { return m.nos[k].coluna === 0 && !m.nos[k].isolado; }).forEach(function (k) { seguir([k]); });
    return saida.slice(0, 16);
  };

  BioInsight.mapaCausal = { COLUNAS: COLUNAS, montar: montar, porColuna: porColuna, ordenar: ordenar, cruzamentos: cruzamentos, cadeias: cadeias, quebrarRotulo: quebrarRotulo, valorDe: valorDe };
})();

if (typeof module !== "undefined" && module.exports) module.exports = BioInsight.mapaCausal;
