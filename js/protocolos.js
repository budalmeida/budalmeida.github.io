/* BioInsight — tratamentos da pesquisa de protocolo (desinfestação).
     espec(texto)   lê o nome de um tratamento: { etanol: {conc, min} | null, agente: {id, conc, min} | null,
                    tween, agitacao ("com" | "sem" | rpm | null), enxagues, material };
     nome(espec)    o inverso: escreve o nome que o analisador lê (o montador de tratamento usa);
     linhas(...)    os tratamentos dos protocolos prontos escolhidos (dados/protocolos.js), sem repetir;
     fatores(T)     efeito de cada fator: os pares de tratamentos que só diferem nele, e os fatores
                    que mudaram sempre junto com outro (o efeito de cada um não se separa).
   Funções puras: não tocam no DOM. */

var BioInsight = window.BioInsight || {};

(function () {
  var SIGLA = { naocl: "NaOCl", caocl: "Ca(OCl)2", nadcc: "NaDCC", h2o2: "H2O2", hgcl2: "HgCl2", "cloro-gasoso": "Cloro gasoso", fungicida: "Fungicida", etanol: "Etanol" };
  var num = function (x) { return String(Math.round(x * 100) / 100).replace(".", ","); };
  var tempo = function (min) { return min == null ? "" : min < 1 ? num(min * 60) + " s" : num(min) + " min"; };
  var parte = function (sigla, conc, min) { return [sigla, conc != null ? num(conc) + "%" : "", tempo(min)].filter(Boolean).join(" "); };

  var nome = function (e) {
    var p = [], extra = [];
    if (e.etanol) p.push(parte("Etanol", e.etanol.conc, e.etanol.min));
    if (e.agente && e.agente.id) p.push(parte(SIGLA[e.agente.id] || e.agente.id, e.agente.conc, e.agente.min));
    if (e.tween) p.push("Tween 20");
    if (e.agitacao === "sem") extra.push("sem agitação");
    else if (typeof e.agitacao === "number") extra.push("agitação " + num(e.agitacao) + " rpm");
    else if (e.agitacao) extra.push("com agitação");
    if (e.enxagues) extra.push(e.enxagues + " enxágue" + (e.enxagues > 1 ? "s" : ""));
    if (e.material) extra.push("em " + e.material);
    return p.join(" + ") + (extra.length ? " · " + extra.join(" · ") : "");
  };

  var espec = function (texto) {
    var l = BioInsight.lerTratamentoDesinf(texto), et = null, ag = null;
    l.partes.forEach(function (x) {
      if (x.agente === "etanol") et = { conc: x.conc, min: x.min };
      else if (x.agente !== "surfactante" && !ag) ag = { id: x.agente, conc: x.conc, min: x.min };
    });
    return { etanol: et, agente: ag, tween: l.partes.some(function (x) { return x.agente === "surfactante"; }),
      agitacao: l.agitacao, enxagues: l.enxagues, material: l.material };
  };

  /* Nome curto do material para o nome do tratamento: o nome comum entre parênteses, ou o gênero. */
  var materialCurto = function (nomeCatalogo) {
    var s = String(nomeCatalogo || "").split(" — ")[0], m = s.match(/\(([^)]+)\)/);
    return m ? m[1] : s.split(/\s+/)[0] || "";
  };

  var de = function (proc) { return (BioInsight.PROTOCOLOS || {})[proc] || null; };
  /* Tratamentos dos desenhos escolhidos, a partir do de partida (o texto da pessoa, se o app o lê). */
  var linhas = function (proc, ids, textoPartida) {
    var P = de(proc); if (!P) return [];
    // cada procedimento pode ter o seu leitor do de partida (P.ler); o padrão é o da desinfestação
    var ler = P.ler || function (t) { var e = espec(t); return e.agente ? e : null; };
    var base = ler(textoPartida || P.partida.texto) || ler(P.partida.texto);
    var saida = [];
    P.desenhos.forEach(function (d) {
      if ((ids || []).indexOf(d.id) < 0) return;
      d.gerar(base).forEach(function (e) { var n = typeof e === "string" ? e : nome(e); if (saida.indexOf(n) < 0) saida.push(n); });
    });
    return saida;
  };

  var FATORES = [
    ["agente", "agente", function (e) { return e.agente ? (SIGLA[e.agente.id] || e.agente.id) : "nenhum"; }],
    ["conc", "concentração", function (e) { return e.agente && e.agente.conc != null ? num(e.agente.conc) + "%" : "não informada"; }],
    ["tempo", "tempo", function (e) { return e.agente && e.agente.min != null ? tempo(e.agente.min) : "não informado"; }],
    ["etanol", "etanol antes", function (e) { return e.etanol ? parte("etanol", e.etanol.conc, e.etanol.min) : "sem"; }],
    ["tween", "Tween 20", function (e) { return e.tween ? "com" : "sem"; }],
    ["agitacao", "agitação", function (e) { return e.agitacao === "sem" ? "sem" : typeof e.agitacao === "number" ? num(e.agitacao) + " rpm" : e.agitacao ? "com" : "a do Contexto"; }],
    ["enxagues", "enxágues", function (e) { return e.enxagues ? String(e.enxagues) : "os do Contexto"; }],
    ["material", "material", function (e) { return e.material || "o do projeto"; }]
  ];
  var pp = function (d) { var v = Math.round(d * 1000) / 10; return (v > 0 ? "+" : v < 0 ? "−" : "") + num(Math.abs(v)) + " pp"; };

  /* T: tratamentos do analisador da desinfestação ({ nome, n, fu, ba, mo, p, ic }). */
  var fatores = function (T) {
    if (!T || T.length < 2) return null;
    var V = T.map(function (t) { var e = espec(t.nome), v = {}; FATORES.forEach(function (F) { v[F[0]] = F[2](e); }); return v; });
    var variam = FATORES.filter(function (F) { return V.some(function (v) { return v[F[0]] !== V[0][F[0]]; }); });
    if (!variam.length) return null;
    var porFator = {}, juntos = {};
    for (var i = 0; i < T.length; i++) for (var j = i + 1; j < T.length; j++) {
      var d = variam.filter(function (F) { return V[i][F[0]] !== V[j][F[0]]; });
      var a = T[i], b = T[j];
      if (d.length === 1) {
        var k = d[0][0], clara = a.ic[1] < b.ic[0] || b.ic[1] < a.ic[0];
        (porFator[k] = porFator[k] || []).push({ a: a.nome, b: b.nome, de: V[i][k], para: V[j][k], dAprov: b.p - a.p, dFungo: b.fu / b.n - a.fu / a.n,
          dBact: b.ba / b.n - a.ba / a.n, dMorte: b.mo / b.n - a.mo / a.n, clara: clara,
          texto: d[0][1].charAt(0).toUpperCase() + d[0][1].slice(1) + " (" + V[i][k] + " → " + V[j][k] + "), de \"" + a.nome + "\" para \"" + b.nome + "\": aproveitáveis " + pp(b.p - a.p) +
            (clara ? " (diferença clara: os intervalos de confiança não se sobrepõem)" : " (dentro da incerteza: os intervalos se sobrepõem)") +
            "; fungo " + pp(b.fu / b.n - a.fu / a.n) + ", bactéria " + pp(b.ba / b.n - a.ba / a.n) + ", morte ou oxidação " + pp(b.mo / b.n - a.mo / a.n) + "." });
      } else if (d.length === 2) {
        var chave = d.map(function (F) { return F[0]; }).join("+");
        (juntos[chave] = juntos[chave] || { fatores: d.map(function (F) { return F[1]; }), pares: [] }).pares.push([a.nome, b.nome]);
      }
    }
    var lista = variam.map(function (F) {
      var niveis = []; V.forEach(function (v) { if (niveis.indexOf(v[F[0]]) < 0) niveis.push(v[F[0]]); });
      return { id: F[0], rotulo: F[1], niveis: niveis, pares: porFator[F[0]] || [] };
    });
    var semPar = lista.filter(function (x) { return !x.pares.length; }).map(function (x) { return x.rotulo; });
    var confundidos = Object.keys(juntos).map(function (c) { return juntos[c]; }).filter(function (c) { return c.fatores.some(function (r) { return semPar.indexOf(r) >= 0; }); });
    confundidos.forEach(function (c) {
      c.texto = c.fatores[0].charAt(0).toUpperCase() + c.fatores[0].slice(1) + " e " + c.fatores[1] + " mudaram juntos (" +
        c.pares.slice(0, 2).map(function (p) { return "\"" + p[0] + "\" e \"" + p[1] + "\""; }).join("; ") + (c.pares.length > 2 ? "…" : "") +
        "): o efeito de cada um não se separa. Para separar, mude um deles e mantenha o outro.";
    });
    return { fatores: lista, confundidos: confundidos, semPar: semPar, comPar: lista.filter(function (x) { return x.pares.length; }).map(function (x) { return x.rotulo; }) };
  };

  BioInsight.protocolos = { espec: espec, nome: nome, linhas: linhas, de: de, fatores: fatores, materialCurto: materialCurto, SIGLA: SIGLA };
})();
