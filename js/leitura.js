/* BioInsight — leitura do motor (camada determinística, sem IA).
   Junta ao resultado do analisador o que o catálogo sabe sobre ele:
     condicao   em que condições as conclusões valem (espécie, explante e o contexto informado);
     achados    o que o dado mostra de biológico (bactéria persistente, fitotoxicidade...), com o conceito e a ficha;
     dose       desinfestação: exposição ao cloro (% × min) contra fungo, bactéria e morte, e a janela útil;
     fatores    desinfestação: efeito de cada fator (pares de tratamentos que só diferem nele; js/protocolos.js);
     areas      as relações que valem neste ensaio, agrupadas por área do saber, cada uma com o número deste ensaio;
     naoValem   as relações que não valem aqui, e em que condição valeriam;
     podeMudar  o que mudaria o resultado: regras com fonte, dados que faltam e hipóteses sem fonte.
   Não muda métricas nem conclusões (o que vai ao juiz continua igual). Funções puras: não tocam no DOM. */

var BioInsight = window.BioInsight || {};

(function () {
  var f = function (x) { return BioInsight.fmt ? BioInsight.fmt(x) : String(x); };
  var pct = function (p) { return f(Math.round(p * 1000) / 10) + "%"; };
  var pp = function (d) { return (d > 0 ? "+" : d < 0 ? "−" : "") + f(Math.abs(Math.round(d * 1000) / 10)) + " pp"; };
  var unicos = function (l) { return l.filter(function (x, i) { return x && l.indexOf(x) === i; }); };

  /* Áreas do saber (rótulos desta tela; as cores são as do mapa de conceitos). */
  var AREAS = [
    ["quim", "Química"], ["bioq", "Bioquímica"], ["micro", "Microbiologia"], ["veg", "Fisiologia e cultura vegetal"],
    ["cel", "Biologia celular"], ["mol", "Genética e biologia molecular"], ["eng", "Engenharia e processo"],
    ["metro", "Estatística e metrologia"], ["reg", "Normas e qualidade"]
  ];
  /* Área de cada relação pelo mecanismo que ela descreve (o campo do conceito de origem é o padrão). */
  var AREA_REL = {
    "naocl-contaminacao": "quim", "naocl-fitotoxicidade": "bioq", "etanol-contaminacao": "quim", "surfactante-contaminacao": "quim",
    "agitacao-contaminacao": "eng", "solucao-contaminacao": "quim", "acidificacao-contaminacao": "quim", "tegumento-fitotoxicidade": "veg",
    "matriz-contaminacao": "micro", "endofitico-aproveitaveis": "micro", "contaminacao-aproveitaveis": "veg", "fitotoxicidade-aproveitaveis": "veg",
    "bap-multiplicacao": "veg", "citocinina-hiperidricidade": "veg", "vedacao-hiperidricidade": "eng", "gelificante-hiperidricidade": "quim",
    "auxina-citocinina-organogenese": "cel", "subcultivos-somaclonal": "mol", "sacarose-fotossintese": "bioq", "luz-proliferacao": "veg",
    "enraizamento-sobrevivencia": "veg",
    "acucar-estresse-osmotico": "cel", "glicose-crabtree": "bioq", "etanol-viabilidade": "cel", "temperatura-viabilidade": "cel",
    "temperatura-etanol-sinergia": "cel", "contaminacao-rendimento": "micro", "tratamento-acido-contaminacao": "micro",
    "nitrogenio-parada": "bioq", "estresses-parada": "micro", "estequiometria-rendimento": "bioq"
  };
  var areaDe = function (rel) {
    if (AREA_REL[rel.id]) return AREA_REL[rel.id];
    var c = BioInsight.conceitos && BioInsight.conceitos.obter(rel.de);
    return c && c.campo || "veg";
  };
  var rotuloConceito = function (k) { return BioInsight.conceitos ? BioInsight.conceitos.rotulo(k) : k; };

  /* Achado biológico (aviso do analisador) → conceito que o explica. */
  var ACHADO = {
    BACTERIA_PERSISTENTE: ["Bactéria persistente, provavelmente endofítica", "planta.endofitico"],
    FITOTOXICIDADE: ["O agente mata o tecido", "fen.fitotoxicidade"],
    HIPERIDRICIDADE: ["Hiperidricidade", "planta.hiperidricidade"],
    SUBCULTIVOS_DEMAIS: ["Subcultivos demais", "planta.somaclonal"],
    FERMENTACAO_PARADA: ["Fermentação parada", "etanol.parada"]
  };

  /* ---------------------------------------------------------------- condição */
  var condicao = function (u, proc) {
    var C = BioInsight.contexto, valores = u.entrada.condicoes || {}, partes = [];
    var org = String(u.entrada.organismo || "").split(" — ");
    if (org[0]) partes.push(org[0]);
    if (org[1]) partes.push(org[1]);
    var cond = u.condicoes || {};
    if (cond.meio) partes.push("meio " + cond.meio);
    var naRef = [], faltamFund = [];
    if (C && C.temCatalogo && C.temCatalogo(proc)) {
      C.proveniencia(proc, valores, u.entrada.origens).forEach(function (x) {
        var v = valores[x.id];
        if (x.origem === "referência" || v === undefined || v === "") { naRef.push(x.rotulo); return; }
        if (typeof v === "object") return; // etapas: ficam na tela de contexto
        var txt = String(v);
        if (org[1] && txt === org[1]) return; // o explante já está no nome
        partes.push(x.rotulo.charAt(0).toLowerCase() + x.rotulo.slice(1) + ": " + txt);
      });
      faltamFund = C.faltando(proc, valores).map(function (x) { return x.rotulo; });
    }
    return { partes: unicos(partes), naReferencia: naRef, faltamFundamentais: faltamFund,
      texto: "As conclusões valem para " + unicos(partes).join(" · ") + "." +
        (naRef.length ? " Os outros " + naRef.length + " fatores de contexto não foram informados: a leitura assume a condição de referência." : "") };
  };

  /* ---------------------------------------------------------------- achados */
  var achados = function (u) {
    var lista = BioInsight.curadoria ? BioInsight.curadoria.achados(u.validacao && u.validacao.avisos) : [], porCodigo = {};
    lista.forEach(function (a) {
      var def = ACHADO[a.codigo]; if (!def) return;
      if (!porCodigo[a.codigo]) {
        var c = BioInsight.conceitos && BioInsight.conceitos.obter(def[1]);
        porCodigo[a.codigo] = { codigo: a.codigo, titulo: def[0], mensagens: [], conceito: def[1],
          explica: c ? c.explica : "", importa: c ? c.porQueImporta || "" : "", fichas: c ? (c.fontes || []).slice() : [] };
      }
      porCodigo[a.codigo].mensagens.push(a.mensagem);
    });
    return Object.keys(porCodigo).map(function (k) { return porCodigo[k]; });
  };

  /* ---------------------------------------------------------------- dose × efeito (desinfestação) */
  var LIMITE_JANELA = 0.10; // critério do app: até 10% de fungo e até 10% de morte

  // valor em que a série (x crescente) cruza o limite, por interpolação linear; null se não cruza
  var cruza = function (xs, ys, alvo, descendo) {
    for (var i = 0; i < xs.length; i++) {
      var ok = descendo ? ys[i] <= alvo : ys[i] > alvo;
      if (!ok) continue;
      if (i === 0) return xs[0];
      var x0 = xs[i - 1], x1 = xs[i], y0 = ys[i - 1], y1 = ys[i];
      return y1 === y0 ? x1 : x0 + (alvo - y0) * (x1 - x0) / (y1 - y0);
    }
    return null;
  };

  var dose = function (u) {
    var T = u.resultado && u.resultado.dados && u.resultado.dados.tratamentos;
    if (!T) return null;
    var pts = T.filter(function (t) { return typeof t.lido.naocl === "number" && typeof t.lido.naoclMin === "number"; }).map(function (t) {
      return { nome: t.nome, naocl: t.lido.naocl, min: t.lido.naoclMin, exp: t.lido.naocl * t.lido.naoclMin, etanol: t.lido.etanol,
        fu: t.fu / t.n, ba: t.ba / t.n, mo: t.mo / t.n, p: t.p, n: t.n };
    }).sort(function (a, b) { return a.exp - b.exp || (a.etanol ? 1 : 0) - (b.etanol ? 1 : 0); });
    var so = pts.filter(function (x) { return !x.etanol; });
    if (pts.length < 2) return null;
    var frases = [];
    // série só com hipoclorito: passo a passo
    var passos = [];
    for (var i = 1; i < so.length; i++) {
      var a = so[i - 1], b = so[i], dx = b.exp - a.exp;
      if (dx <= 0) continue;
      var dFu = b.fu - a.fu, dMo = b.mo - a.mo, dBa = b.ba - a.ba;
      passos.push({ de: a.exp, ate: b.exp, dFu: dFu, dBa: dBa, dMo: dMo, troca: dMo > 0.001 ? -dFu / dMo : null,
        texto: "De " + f(a.exp) + " para " + f(b.exp) + " %·min: fungo " + pp(dFu) + ", bactéria " + pp(dBa) + ", morte " + pp(dMo) +
          (dMo > 0.001 && dFu < 0 ? " (" + f(Math.round(-dFu / dMo * 10) / 10) + " pp de fungo a menos para cada 1 pp de morte a mais)." : ".") });
    }
    if (so.length >= 2) {
      var p0 = so[0], p1 = so[so.length - 1];
      frases.push("Só com hipoclorito, de " + f(p0.exp) + " a " + f(p1.exp) + " %·min, o fungo vai de " + pct(p0.fu) + " a " + pct(p1.fu) +
        ", a morte de " + pct(p0.mo) + " a " + pct(p1.mo) + " e a bactéria de " + pct(p0.ba) + " a " + pct(p1.ba) + ".");
    }
    var retorno = passos.length >= 2 && passos[0].troca !== null && passos[passos.length - 1].troca !== null && passos[passos.length - 1].troca < passos[0].troca / 2;
    if (retorno) frases.push("Retorno decrescente: cada aumento de exposição tira menos fungo e mata mais tecido que o anterior.");
    var bacFixa = so.length >= 2 && Math.abs(so[so.length - 1].ba - so[0].ba) <= 0.05 && so[0].ba >= 0.1;
    if (bacFixa) frases.push("A bactéria quase não responde à exposição: o cloro não chega até ela.");
    // etanol: mesma exposição ao cloro, com e sem etanol
    var etanol = null;
    pts.filter(function (x) { return x.etanol; }).forEach(function (e) {
      var par = so.filter(function (x) { return Math.abs(x.exp - e.exp) < 1e-9; })[0];
      if (par && !etanol) {
        etanol = { com: e, sem: par, dFu: e.fu - par.fu, dMo: e.mo - par.mo, dBa: e.ba - par.ba };
        frases.push("Com a mesma exposição ao cloro (" + f(e.exp) + " %·min), o etanol antes mudou o fungo em " + pp(etanol.dFu) + " e a morte em " + pp(etanol.dMo) + ".");
      }
    });
    // janela útil: fungo e morte abaixo do limite ao mesmo tempo
    var janela = null;
    if (so.length >= 2) {
      var xs = so.map(function (x) { return x.exp; });
      var fuOk = cruza(xs, so.map(function (x) { return x.fu; }), LIMITE_JANELA, true);
      var moMau = cruza(xs, so.map(function (x) { return x.mo; }), LIMITE_JANELA, false);
      var ini = fuOk, fim = moMau === null ? xs[xs.length - 1] : moMau;
      var dentro = pts.filter(function (x) { return x.fu <= LIMITE_JANELA && x.mo <= LIMITE_JANELA; }).map(function (x) { return x.nome; });
      janela = { inicio: ini, fim: fim, existe: ini !== null && ini < fim, tratamentosDentro: dentro, limite: LIMITE_JANELA, faixaTestada: [xs[0], xs[xs.length - 1]] };
      janela.texto = janela.existe
        ? "Só com hipoclorito, a janela útil vai de cerca de " + f(Math.round(ini)) + " a " + f(Math.round(fim)) + " %·min: abaixo disso sobra fungo, acima a morte passa de " + pct(LIMITE_JANELA) + "."
        : ini === null
          ? "Nenhuma exposição testada só com hipoclorito baixou o fungo a " + pct(LIMITE_JANELA) + " ou menos."
          : "Só com hipoclorito não há janela: o fungo só cai a " + pct(LIMITE_JANELA) + " perto de " + f(Math.round(ini)) + " %·min, e a morte passa de " + pct(LIMITE_JANELA) + " já perto de " + f(Math.round(fim)) + " %·min.";
      if (dentro.length) janela.texto += " Dentro dos dois limites: " + dentro.map(function (n) { return "\"" + n + "\""; }).join(", ") + ".";
    }
    return { pontos: pts, passos: passos, etanol: etanol, janela: janela, frases: frases, retornoDecrescente: retorno, bacteriaFixa: bacFixa,
      nota: "Exposição = % de cloro ativo × minutos, um índice do app para ordenar os tratamentos (não é dose absorvida). Entre os pontos testados, a janela é interpolada em linha reta; fora da faixa testada (" +
        (so.length ? f(so[0].exp) + " a " + f(so[so.length - 1].exp) : "") + " %·min) não se extrapola. O limite de " + pct(LIMITE_JANELA) + " para fungo e para morte é um critério do app, não da literatura." };
  };

  /* ---------------------------------------------------------------- frases aplicadas a este ensaio */
  var APLICADO = {
    desinfestacao: function (id, u) {
      var T = (u.resultado.dados || {}).tratamentos || [];
      if (!T.length) return "";
      var by = function (k, maior) { return T.reduce(function (m, t) { return (maior ? t[k] / t.n > m[k] / m.n : t[k] / t.n < m[k] / m.n) ? t : m; }); };
      var q = function (t, k) { return pct(t[k] / t.n) + " em \"" + t.nome + "\""; };
      var fuMax = by("fu", true), fuMin = by("fu", false), moMax = by("mo", true), baMin = by("ba", false), baMax = by("ba", true);
      var cond = u.condicoes || {};
      switch (id) {
        case "naocl-contaminacao": return "O fungo vai de " + q(fuMax, "fu") + " a " + q(fuMin, "fu") + ".";
        case "naocl-fitotoxicidade": return "A morte ou oxidação chega a " + q(moMax, "mo") + ".";
        case "etanol-contaminacao": var d = dose(u); return d && d.etanol ? "Mesma exposição ao cloro, com etanol antes: fungo " + pp(d.etanol.dFu) + ", morte " + pp(d.etanol.dMo) + "." : "O melhor tratamento usa etanol antes do hipoclorito.";
        case "agitacao-contaminacao": return cond.agitacao ? "Agitação informada: " + cond.agitacao + "." : "";
        case "matriz-contaminacao": return cond.origemMatriz ? "Planta-matriz: " + cond.origemMatriz + "." : "";
        case "endofitico-aproveitaveis": return "A bactéria fica entre " + pct(baMin.ba / baMin.n) + " e " + pct(baMax.ba / baMax.n) + " em todos os tratamentos.";
        case "contaminacao-aproveitaveis": return "Fungo e bactéria somam de " + pct(Math.min.apply(null, T.map(function (t) { return (t.fu + t.ba) / t.n; }))) + " a " + pct(Math.max.apply(null, T.map(function (t) { return (t.fu + t.ba) / t.n; }))) + " de perda.";
        case "fitotoxicidade-aproveitaveis": return "\"" + moMax.nome + "\" perde " + pct(moMax.mo / moMax.n) + " por morte e " + pct(moMax.fu / moMax.n) + " por fungo.";
      }
      return "";
    }
  };

  /* ---------------------------------------------------------------- condições em palavras */
  // fragmentos de expressão regular das relações ("gentamic|tobramic", "pe-?2") em palavras inteiras
  var PALAVRA = { gentamic: "gentamicina", tobramic: "tobramicina", amicac: "amicacina", polimix: "polimixina", colist: "colistina",
    ciproflox: "ciprofloxacino", levoflox: "levofloxacino", moxiflox: "moxifloxacino", vancomic: "vancomicina", imipen: "imipenem",
    clindamic: "clindamicina", oxacil: "oxacilina", sulfamet: "sulfametoxazol", tetracic: "tetraciclina", doxicic: "doxiciclina",
    nitrofur: "nitrofurantoína", delaflox: "delafloxacino", ampicil: "ampicilina", amoxicil: "amoxicilina", penicil: "penicilina",
    cef: "cefalosporinas", daptomic: "daptomicina", avibactam: "ceftazidima-avibactam", escarific: "escarificado", "pe-2": "PE-2", "ca-1185": "CA1185", "cat-1": "CAT-1",
    kluyveromyces: "Kluyveromyces", pichia: "Pichia", cyberlindnera: "Cyberlindnera", scheffersomyces: "Scheffersomyces", saccharomyces: "Saccharomyces" };
  var trecho = function (s) {
    return String(s).split("|").map(function (x) {
      x = x.replace(/-\?/g, "-").replace(/\\/g, "");
      return PALAVRA[x.toLowerCase()] || x;
    }).join(" ou ");
  };
  // rótulo de uma variável: o das relações; senão o do fator de contexto; senão o da etapa de preparo
  var SUFIXO = { Conc: "concentração", Tempo: "tempo", Vezes: "número de vezes", Agitacao: "agitação" };
  var rotuloVar = function (k, proc) {
    var R = BioInsight.relacoes, r = R ? R.rotuloMetrica(k) : k, nome = String(k).replace(/^ctx\./, "");
    if (r !== nome) return r;
    var fa = ((BioInsight.FATORES || {})[proc] || []).filter(function (x) { return x.id === nome; })[0];
    if (fa) return fa.rotulo.charAt(0).toLowerCase() + fa.rotulo.slice(1);
    var m = /^([a-z]+)(Conc|Tempo|Vezes|Agitacao)$/.exec(nome), E = BioInsight.ETAPAS_PREPARO || {};
    if (m && E[m[1]]) return SUFIXO[m[2]] + " (" + E[m[1]].rotulo.toLowerCase() + ")";
    return nome;
  };
  var procAtual = "";
  var umaCondicao = function (c) {
    var k = c[0], op = c[1], v = c[2], rot = rotuloVar(k, procAtual);
    if (typeof v === "boolean") return rot + ": " + (v ? "sim" : "não");
    if (op === "~") return rot + ": " + trecho(v);
    if (op === "=") return rot + ": " + v;
    if (op === "!=") return rot + " diferente de " + v;
    if (op === "in") return rot + ": " + [].concat(v).join(" ou ");
    var sim = { ">": ">", ">=": "≥", "<": "<", "<=": "≤" }[op] || op;
    var num = typeof v === "number" ? (Math.abs(v) >= 1e5 ? v.toExponential(0).replace("e+", " × 10^") : f(v)) : String(v);
    return rot + " " + sim + " " + num;
  };
  var emPalavras = function (g) {
    if (!g) return "";
    var se = (g.se || []).map(umaCondicao).join(" e "), ou = (g.ou || []).map(umaCondicao).join(" ou ");
    return [se, ou].filter(Boolean).join("; ");
  };
  var usaCtx = function (g) { return !!g && ["se", "ou"].some(function (k) { return (g[k] || []).some(function (c) { return String(c[0]).indexOf("ctx.") === 0; }); }); };
  var soCtx = function (g) { return !!g && ["se", "ou"].every(function (k) { return (g[k] || []).every(function (c) { return String(c[0]).indexOf("ctx.") === 0; }); }) && usaCtx(g); };
  var fontesPorPapel = function (rel, papeis) {
    return unicos((rel.fontes || []).filter(function (x) { return papeis.indexOf(x.papel) >= 0; }).map(function (x) { return x.fonte; }));
  };
  var tituloRel = function (rel) {
    var R = BioInsight.relacoes;
    return rotuloConceito(rel.de) + " → " + rotuloConceito(rel.para) + (R && R.SINAL[rel.sinal] ? ": " + R.SINAL[rel.sinal] : "");
  };

  /* ---------------------------------------------------------------- montagem */
  var montar = function (u) {
    if (!u || !u.resultado || u.tipo !== "procedimento") return null;
    var proc = u.entrada.procedimento, R = BioInsight.relacoes;
    procAtual = proc;
    var saida = { procedimento: proc, condicao: condicao(u, proc), achados: achados(u), dose: proc === "desinfestacao" ? dose(u) : null,
      fatores: proc === "desinfestacao" && BioInsight.protocolos ? BioInsight.protocolos.fatores((u.resultado.dados || {}).tratamentos) : null,
      areas: [], naoValem: [], podeMudar: [], relacoes: 0, fichas: [] };
    var avaliadas = R ? R.avaliarTodas(proc, u.resultado.metricas || {}, u.condicoes || {}) : [];
    saida.relacoes = avaliadas.length;
    var porArea = {}, todasFichas = [];

    avaliadas.forEach(function (a) {
      var rel = a.rel, vale = a.estado === "vale" || a.estado === "invertida";
      var aplic = APLICADO[proc] ? APLICADO[proc](rel.id, u) : "";
      if (vale) {
        var ar = areaDe(rel);
        (porArea[ar] = porArea[ar] || []).push({ id: rel.id, titulo: tituloRel(rel), estado: a.estado, mecanismo: rel.mecanismo,
          aqui: aplic || (a.estado === "invertida" ? "Neste ensaio a relação se inverte: " + a.condicao + "." : a.condicao && a.condicao.indexOf("qualquer condição") < 0 ? "Neste ensaio: " + a.condicao + "." : ""),
          fichas: fontesPorPapel(rel, ["vale", "faixa"]), confianca: rel.confianca || "" });
        todasFichas = todasFichas.concat(fontesPorPapel(rel, ["vale", "faixa"]));
        // o que pode mudar uma relação que vale aqui: deixa de valer, inverte, limites conhecidos
        var quando = [];
        if (usaCtx(rel.naoValeQuando)) quando.push("Deixa de valer com " + emPalavras(rel.naoValeQuando) + ".");
        if (usaCtx(rel.inverteQuando) && a.estado !== "invertida") quando.push("Inverte com " + emPalavras(rel.inverteQuando) + ".");
        if (quando.length || (rel.limites && !/por definição/.test(rel.limites))) {
          var fl = fontesPorPapel(rel, ["nao-vale", "inverte", "limite"]);
          saida.podeMudar.push({ tipo: "regra", titulo: tituloRel(rel), quando: quando.join(" "), texto: rel.limites || "",
            fichas: fl.length ? fl : fontesPorPapel(rel, ["vale"]).slice(0, 2) });
        }
      } else if (a.estado === "indeterminada") {
        saida.podeMudar.push({ tipo: "falta", titulo: tituloRel(rel), quando: "Falta informar " + (a.faltam || []).map(function (k) { return rotuloVar(k, proc); }).join(", ") + ". Vale com " + emPalavras(rel.valeQuando) + ".",
          texto: rel.mecanismo, fichas: fontesPorPapel(rel, ["vale"]) });
      } else {
        saida.naoValem.push({ id: rel.id, titulo: tituloRel(rel), porque: a.condicao, valeria: emPalavras(rel.valeQuando), mecanismo: rel.mecanismo,
          fichas: fontesPorPapel(rel, ["vale"]) });
        // relação que não vale por causa de uma condição que o laboratório controla: mudaria se a condição mudasse
        if (soCtx(rel.valeQuando)) saida.podeMudar.push({ tipo: "regra", titulo: tituloRel(rel), quando: "Passaria a valer com " + emPalavras(rel.valeQuando) + ".",
          texto: rel.mecanismo, fichas: fontesPorPapel(rel, ["vale"]) });
      }
    });

    // estatística da comparação (desinfestação e micropropagação: tratamentos com proporções)
    var T = (u.resultado.dados || {}).tratamentos;
    if (proc === "desinfestacao" && T && T.length >= 2 && BioInsight.curadoria) {
      var ord = T.slice().sort(function (a, b) { return b.p - a.p; }), m1 = ord[0], m2 = ord[1];
      var nn = BioInsight.curadoria.nNecessario(m1.p, m2.p);
      (porArea.metro = porArea.metro || []).push({ id: "estat.comparacao", titulo: "Tamanho da amostra → certeza da escolha", estado: "vale",
        mecanismo: "Com poucos explantes, a diferença entre dois tratamentos pode ser só acaso: o intervalo de confiança mostra até onde o resultado pode variar.",
        aqui: "\"" + m1.nome + "\" " + pct(m1.p) + " (IC 95% " + pct(m1.ic[0]) + " a " + pct(m1.ic[1]) + ") contra \"" + m2.nome + "\" " + pct(m2.p) + ". " +
          (isFinite(nn) ? "Separar os dois com 80% de poder pediria cerca de " + nn + " explantes por tratamento (há " + Math.min(m1.n, m2.n) + ")." : "Os dois têm a mesma proporção."),
        fichas: [], base: "estatística (intervalo de Wilson; duas proporções, α 5%)" });
    }

    AREAS.forEach(function (x) { if (porArea[x[0]]) saida.areas.push({ campo: x[0], rotulo: x[1], itens: porArea[x[0]] }); });

    // hipóteses sem fonte dos fatores de contexto
    var C = BioInsight.contexto;
    if (C && C.temCatalogo && C.temCatalogo(proc)) {
      var m = BioInsight.opcoes.juntar(u.resultado.metricas || {}, u.condicoes || {});
      var disparadas = C.hipoteses(proc, m), ids = disparadas.map(function (h) { return h.fator; });
      disparadas.forEach(function (h) {
        saida.podeMudar.push({ tipo: "hipotese", titulo: h.rotulo, quando: "Disparada pelo contexto informado.", texto: h.texto, testar: h.testar, fichas: [] });
      });
      var valores = u.entrada.condicoes || {};
      ((BioInsight.FATORES || {})[proc] || []).forEach(function (fa) {
        if (ids.indexOf(fa.id) >= 0 || (valores[fa.id] !== undefined && valores[fa.id] !== "")) return; // informado e não disparou: não se aplica
        (fa.hipoteses || []).forEach(function (h) {
          saida.podeMudar.push({ tipo: "hipotese", titulo: fa.rotulo, quando: "Se " + emPalavras(h.quando) + " (não informado).", texto: h.texto, testar: h.testar || "", fichas: [] });
        });
      });
    }
    var ordem = { regra: 0, falta: 1, hipotese: 2 };
    saida.podeMudar.sort(function (a, b) { return ordem[a.tipo] - ordem[b.tipo]; });
    saida.achados.forEach(function (x) { todasFichas = todasFichas.concat(x.fichas); });
    saida.fichas = unicos(todasFichas);
    return saida;
  };

  BioInsight.leitura = { montar: montar, dose: dose, AREAS: AREAS, emPalavras: emPalavras, LIMITE_JANELA: LIMITE_JANELA };
})();

if (typeof module !== "undefined" && module.exports) module.exports = BioInsight.leitura;
