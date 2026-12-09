/* BioInsight — motor de decisão.
   Parte dos parâmetros cinéticos (ajustados ou informados) e do objetivo
   escolhido, simula mudanças de processo com o mesmo modelo e entrega:
     - cenários com ganho quantificado e faixa de incerteza;
     - protocolos com passo de verificação (critério, se passa, se não passa);
     - decisões separadas por nível: operador, supervisor e direção.
   Tudo determinístico: a mesma entrada produz sempre a mesma decisão. */

var BioInsight = window.BioInsight || {};

BioInsight.OBJETIVOS = {
  produtividade: "Aumentar a produtividade",
  ciclo: "Reduzir o tempo de ciclo",
  qualidade: "Garantir o controle de qualidade"
};

BioInsight.PROCESSOS = {
  bacteria: "Inoculante ou biofertilizante bacteriano (batelada)",
  fungo: "Biocontrole fúngico (batelada submersa)",
  outro: "Outro cultivo em batelada"
};

BioInsight.CONTEXTO_PADRAO = { processo: "bacteria", objetivo: "produtividade", volumeL: 100, tempoMortoH: 4, diasAno: 300, precoKg: null };

(function () {
  var f = function (x) { return BioInsight.fmt(x); };
  var meiaHora = function (t) { return Math.max(0.5, Math.round(t * 2) / 2); };
  var copia = function (p, mudancas) {
    var q = {};
    for (var k in p) q[k] = p[k];
    for (var m in mudancas) q[m] = mudancas[m];
    return q;
  };

  /* Ponto de colheita que maximiza a produtividade volumétrica, contando o tempo
     morto entre bateladas (limpeza, esterilização, carga). */
  var colheitaOtima = function (p, horizonte, tm) {
    var c = BioInsight.cinetica.curva(p, 0, horizonte, 600), melhor = null;
    for (var i = 1; i < c.t.length; i++) {
      var pv = (c.X[i] - p.X0) / (c.t[i] + tm);
      if (!melhor || pv > melhor.prod) melhor = { t: c.t[i], X: c.X[i], S: c.S[i], prod: pv, naBorda: i === c.t.length - 1 };
    }
    return melhor;
  };

  /* Refaz o ajuste com μmax preso num valor e os demais parâmetros livres. Serve
     para a faixa de incerteza do ganho: mexer só em μmax, sem reajustar o resto,
     ignoraria a correlação entre os parâmetros e inflaria a faixa. */
  var reajustar = function (serie, p, mu) {
    var C = BioInsight.cinetica, nomes = ["Ks", "Yxs", "X0", "S0"].concat(p.KI ? ["KI"] : []);
    var Xmax = Math.max.apply(null, serie.X), Smax = Math.max.apply(null, serie.S), piso = Xmax * 1e-4;
    var montar = function (th) {
      var q = { mumax: mu };
      nomes.forEach(function (n, i) { q[n] = Math.exp(th[i]); });
      return q;
    };
    var sse = function (th) {
      var q = montar(th), s = 0;
      if (q.Ks > 5 * Smax || q.Yxs > 5) return 1e6;
      var sim = C.simular(q, serie.t);
      for (var j = 0; j < serie.t.length; j++) {
        s += Math.pow(Math.log(Math.max(serie.X[j], piso) / Math.max(sim.X[j], piso)), 2) + Math.pow((serie.S[j] - sim.S[j]) / Smax, 2);
      }
      return isFinite(s) ? s : 1e6;
    };
    var r = C.nelderMead(sse, nomes.map(function (n) { return Math.log(p[n]); }), { passo: 0.1, maxIter: 1500 });
    r = C.nelderMead(sse, r.x, { passo: 0.03, maxIter: 1500 });
    return montar(r.x);
  };

  var noTempo = function (p, t, tm) {
    var s = BioInsight.cinetica.simular(p, [0, t]);
    return { t: t, X: s.X[1], S: s.S[1], prod: (s.X[1] - p.X0) / (t + tm), naBorda: false };
  };

  /* Indicadores de planta para um ponto de colheita. */
  var escala = function (ponto, p, ctx) {
    var ciclo = ponto.t + ctx.tempoMortoH, bateladas = ctx.diasAno * 24 / ciclo;
    return { ciclo: ciclo, bateladasAno: bateladas, kgAno: (ponto.X - p.X0) * ctx.volumeL * bateladas / 1000 };
  };

  /* Receitas de cenário: devolvem os parâmetros modificados. */
  var receitas = function (p, inibicao, duracao, tm) {
    var lista = [{
      id: "colheita", nome: "Colher no ponto ótimo", tipo: "medido",
      mudanca: "Mesma receita; só muda a hora de encerrar a batelada.",
      alterar: function (q) { return q; }
    }, {
      id: "inoculo", nome: "Dobrar o inóculo e colher no ponto ótimo", tipo: "previsao",
      mudanca: "Biomassa inicial de " + f(p.X0) + " para " + f(2 * p.X0) + " g/L.",
      alterar: function (q) { return copia(q, { X0: 2 * q.X0 }); }
    }];
    if (inibicao) {
      // Com inibição, procura a carga inicial (dentro da faixa já testada) de maior produtividade.
      var melhor = null;
      for (var fr = 0.2; fr <= 1.0001; fr += 0.05) {
        var o = colheitaOtima(copia(p, { S0: fr * p.S0 }), 2 * duracao, tm);
        if (!melhor || o.prod > melhor.prod) melhor = { fr: fr, prod: o.prod };
      }
      if (melhor.fr < 0.97) {
        lista.push({
          id: "substrato", nome: "Reduzir o substrato inicial e colher no ponto ótimo", tipo: "medido",
          mudanca: "Substrato inicial de " + f(p.S0) + " para " + f(melhor.fr * p.S0) + " g/L (faixa em que a inibição já foi medida).",
          fracao: melhor.fr,
          alterar: function (q) { return copia(q, { S0: melhor.fr * p.S0 }); }
        });
      }
    } else {
      lista.push({
        id: "substrato", nome: "Aumentar o substrato inicial em 50%", tipo: "extrapolacao",
        mudanca: "Substrato inicial de " + f(p.S0) + " para " + f(1.5 * p.S0) + " g/L, acima do que foi testado: inibição nessa faixa é desconhecida.",
        alterar: function (q) { return copia(q, { S0: 1.5 * q.S0 }); }
      });
    }
    return lista;
  };

  var ROTULO_TIPO = {
    medido: "dentro da faixa medida",
    previsao: "previsão do modelo",
    extrapolacao: "extrapolação: hipótese a testar"
  };

  /* ---------- protocolos com passo de verificação ---------- */

  var protocolos = function (ctx, validacao, analise, plano) {
    var p = analise.escolhido.p, lista = [], avisos = {};
    (validacao.avisos || []).forEach(function (a) { avisos[a.codigo] = true; });
    var add = function (o) { lista.push(o); };

    add({
      fase: "Antes de inocular", titulo: "Limpeza e esterilidade do biorreator", origem: "padrao",
      motivo: "Contaminação invalida a batelada e qualquer conclusão tirada dela.",
      verificar: "Inspecionar vaso, sondas e linhas; conferir o registro do último ciclo de esterilização.",
      criterio: "Sem resíduo visível e ciclo de esterilização registrado conforme o POP da planta.",
      sePassa: "Seguir para a carga do meio.",
      seNaoPassa: "Limpar, esterilizar de novo e repetir a inspeção. Não inocular.",
      escalar: "Segunda reprovação seguida: chamar o supervisor."
    });

    if (avisos.PH_VARIA) {
      add({
        fase: "Antes de inocular", titulo: "Calibração da sonda de pH", origem: "dado",
        motivo: "O pH variou durante a batelada analisada, e o modelo assume pH constante.",
        verificar: "Ler os tampões de pH 4 e 7 com a sonda instalada.",
        criterio: "Leitura a no máximo 0,1 unidade do valor de cada tampão.",
        sePassa: "Manter a sonda e ativar o controle de pH.",
        seNaoPassa: "Limpar a sonda e recalibrar; se continuar fora, trocar a sonda.",
        escalar: "Sem sonda dentro do critério: não iniciar a batelada."
      });
    }
    if (avisos.TEMPERATURA_VARIA) {
      add({
        fase: "Antes de inocular", titulo: "Controle de temperatura", origem: "dado",
        motivo: "A temperatura variou durante a batelada analisada, o que altera a velocidade de crescimento.",
        verificar: "Comparar a leitura do reator com um termômetro de referência por 15 min no ponto de operação.",
        criterio: "Diferença de no máximo 0,5 °C e sem oscilação maior que 1 °C.",
        sePassa: "Iniciar a batelada.",
        seNaoPassa: "Ajustar o controlador ou a camisa e repetir a verificação.",
        escalar: "Persistindo: abrir chamado de manutenção."
      });
    }
    if (analise.inibicao) {
      add({
        fase: "Antes de inocular", titulo: "Carga de substrato", origem: "dado",
        motivo: "Este organismo é inibido por excesso de substrato; um erro de pesagem para mais reduz a velocidade de crescimento.",
        verificar: "Medir a concentração de substrato do meio pronto, antes de inocular.",
        criterio: "No máximo " + f(plano.S0 * 1.05) + " g/L (alvo de " + f(plano.S0) + " g/L).",
        sePassa: "Inocular.",
        seNaoPassa: "Diluir com meio sem substrato até o alvo e medir de novo.",
        escalar: ""
      });
    }

    add({
      fase: "Antes de inocular", titulo: "Qualidade do inóculo", origem: "padrao",
      motivo: "A biomassa inicial define a hora da colheita; inóculo fraco ou contaminado atrasa ou perde o lote.",
      verificar: "Examinar o inóculo ao microscópio e medir sua concentração.",
      criterio: "Sem contaminante visível e biomassa inicial no reator entre " + f(plano.X0 * 0.8) + " e " + f(plano.X0 * 1.2) + " g/L.",
      sePassa: "Inocular e registrar a hora zero.",
      seNaoPassa: "Contaminado: descartar e preparar novo inóculo. Fora da faixa: corrigir o volume inoculado.",
      escalar: ""
    });

    var ruidoso = plano.sigma > 0.05;
    add({
      fase: "A cada amostra", titulo: "Medida de biomassa", origem: ruidoso ? "dado" : "padrao",
      motivo: ruidoso
        ? "As medidas de biomassa desta batelada têm dispersão de cerca de " + f(plano.sigma * 100) + "% em torno da curva, o que alarga a incerteza das conclusões."
        : "Erro de leitura entra direto nos parâmetros e nas decisões.",
      verificar: ctx.processo === "fungo"
        ? "Conferir se o filtro foi seco e tarado antes do uso e medir em duplicata."
        : "Limpar a cubeta, zerar o equipamento com o branco e medir em duplicata.",
      criterio: ctx.processo === "fungo"
        ? "Duplicatas com diferença de no máximo 5%."
        : "Branco lendo zero e duplicatas com diferença de no máximo 5%.",
      sePassa: "Registrar a média.",
      seNaoPassa: ctx.processo === "fungo" ? "Repetir a filtragem e a secagem com novo filtro." : "Limpar a cubeta de novo, refazer o branco e repetir a leitura.",
      escalar: "Três amostras seguidas fora do critério: avisar o supervisor."
    });

    add({
      fase: "Durante a batelada", titulo: "Ponto de controle às " + f(plano.tControle) + " h", origem: "dado",
      motivo: "É cedo o bastante para corrigir: um desvio aqui indica problema antes de o lote ser perdido.",
      verificar: "Medir a biomassa às " + f(plano.tControle) + " h.",
      criterio: "Pelo menos " + f(plano.XControle * (1 - plano.tol)) + " g/L (esperado: " + f(plano.XControle) + " g/L).",
      sePassa: "Seguir sem intervenção.",
      seNaoPassa: "Conferir temperatura, pH e aeração e corrigir o que estiver fora. Medir de novo em 1 h.",
      escalar: "Continuando abaixo do critério: o supervisor decide entre prolongar e encerrar."
    });

    add({
      fase: "Colheita", titulo: "Decisão de colher às " + f(plano.tColheita) + " h", origem: "dado",
      motivo: "Depois deste ponto o tempo de reator não se paga em biomassa.",
      verificar: "Medir o substrato residual às " + f(plano.tColheita) + " h.",
      criterio: "No máximo " + f(plano.SLimite) + " g/L.",
      sePassa: "Colher.",
      seNaoPassa: "Manter por mais 1 h e medir de novo.",
      escalar: "Sem atingir o critério até " + f(plano.tLimite) + " h: chamar o supervisor."
    });
    // ligação com as fichas de fundamentação (chaves de conceito do grafo)
    var APOIO = {
      "Limpeza e esterilidade": ["esterilizacao.validacao"], "Calibração da sonda": ["medida.ph"], "Carga de substrato": ["batelada.modelo", "batelada.alimentada"],
      "Qualidade do inóculo": ["inoculo.estado"], "Medida de biomassa": ["do.linear"], "Ponto de controle": ["batelada.amostragem", "do.lag"], "Decisão de colher": ["batelada.rendimento"]
    };
    lista.forEach(function (p) {
      Object.keys(APOIO).forEach(function (inicio) { if (p.titulo.indexOf(inicio) === 0) p.apoio = APOIO[inicio]; });
    });
    return lista;
  };

  /* ---------- decisão ---------- */

  BioInsight.decidir = function (validacao, analise, interpretacao, contextoBruto) {
    var ctx = copia(BioInsight.CONTEXTO_PADRAO, {});
    for (var k in contextoBruto || {}) if (contextoBruto[k] !== null && contextoBruto[k] !== undefined && contextoBruto[k] !== "") ctx[k] = contextoBruto[k];
    if (!BioInsight.OBJETIVOS[ctx.objetivo]) ctx.objetivo = "produtividade";

    if (!analise || (interpretacao && interpretacao.recusa)) {
      return {
        recusa: true, contexto: ctx,
        motivo: "Sem modelo que descreva o dado não há base para simular mudanças. A decisão possível é repetir a batelada com as verificações de medida."
      };
    }

    var m = analise.escolhido, p = m.p, P = m.parametros, serie = validacao.serie;
    var duracao = serie.t[serie.t.length - 1] - serie.t[0], tm = ctx.tempoMortoH;
    var informado = !!analise.informado;

    // dispersão das medidas de biomassa em torno da curva (escala log)
    var sigma = 0;
    if (!informado) {
      var soma = 0;
      for (var i = 0; i < serie.X.length; i++) {
        if (serie.X[i] > 0 && m.ajustado.X[i] > 0) soma += Math.pow(Math.log(serie.X[i] / m.ajustado.X[i]), 2);
      }
      sigma = Math.sqrt(soma / serie.X.length);
    }
    var tol = Math.min(0.3, Math.max(0.1, 2 * sigma));

    var base = noTempo(p, duracao, tm);
    var avaliar = function (params, receita) {
      var q = receita.alterar(params);
      return { q: q, ponto: colheitaOtima(q, 2 * duracao, tm) };
    };
    var ganhoDe = function (ponto, ref) { return 100 * (ponto.prod - ref.prod) / ref.prod; };

    // os dois ajustes alternativos (μmax em cada limite do IC 95%), feitos uma vez só
    var alternativos = !informado && P.mumax.ic95 ? P.mumax.ic95.map(function (mu) { return reajustar(serie, p, mu); }) : null;

    var cenarios = receitas(p, analise.inibicao, duracao, tm).map(function (r) {
      var a = avaliar(p, r), e = escala(a.ponto, a.q, ctx);
      var c = {
        id: r.id, nome: r.nome, mudanca: r.mudanca, tipo: r.tipo, rotuloTipo: ROTULO_TIPO[r.tipo],
        tColheita: a.ponto.t, biomassa: a.ponto.X, residual: a.ponto.S, produtividade: a.ponto.prod,
        ciclo: e.ciclo, bateladasAno: e.bateladasAno, kgAno: e.kgAno,
        ganhoPct: ganhoDe(a.ponto, base),
        reducaoCicloPct: 100 * (duracao + tm - e.ciclo) / (duracao + tm),
        q: a.q, faixaGanho: null
      };
      if (a.ponto.t > duracao * 1.02 && c.tipo === "medido") { c.tipo = "previsao"; c.rotuloTipo = ROTULO_TIPO.previsao + " (além do tempo medido)"; }
      // faixa do ganho: o mesmo cenário recalculado em cada ajuste alternativo
      if (alternativos) {
        var extremos = alternativos.map(function (pb) {
          return ganhoDe(avaliar(pb, r).ponto, noTempo(pb, duracao, tm));
        });
        c.faixaGanho = [Math.min(extremos[0], extremos[1], c.ganhoPct), Math.max(extremos[0], extremos[1], c.ganhoPct)];
      }
      return c;
    });

    // Métrica do objetivo. Para reduzir ciclo, só valem cenários que mantêm a biomassa por batelada.
    var metrica = function (c) {
      if (ctx.objetivo === "ciclo") return c.biomassa >= 0.95 * base.X ? c.reducaoCicloPct : -Infinity;
      return c.ganhoPct;
    };
    var ordenar = function (lista) { return lista.slice().sort(function (a, b) { return metrica(b) - metrica(a); }); };
    var imediata = ordenar(cenarios.filter(function (c) { return c.tipo === "medido"; }))[0] ||
      ordenar(cenarios.filter(function (c) { return c.tipo !== "extrapolacao"; }))[0];
    var proximo = ordenar(cenarios.filter(function (c) { return c !== imediata; }))[0];
    if (proximo && !(metrica(proximo) > metrica(imediata) + 5)) proximo = null;

    var baseEscala = escala(base, p, ctx);
    var atual = {
      duracao: duracao, biomassa: base.X, residual: base.S, produtividade: base.prod,
      ciclo: baseEscala.ciclo, bateladasAno: baseEscala.bateladasAno, kgAno: baseEscala.kgAno
    };

    // plano de operação do cenário imediato
    var q = imediata.q, tColheita = meiaHora(imediata.tColheita);
    // ponto de controle na metade do tempo: cedo o bastante para ainda corrigir
    var tControle = meiaHora(tColheita / 2);
    var plano = {
      X0: q.X0, S0: q.S0, sigma: sigma, tol: tol,
      tColheita: tColheita, tControle: tControle,
      XControle: BioInsight.cinetica.simular(q, [0, tControle]).X[1],
      XColheita: imediata.biomassa,
      SLimite: Math.max(imediata.residual * 1.5, 0.05 * q.S0),
      tLimite: meiaHora(Math.max(tColheita * 1.25, tColheita + 2))
    };

    var confianca = interpretacao ? interpretacao.confianca.nivel : "baixa";
    var ganhoMin = imediata.faixaGanho ? imediata.faixaGanho[0] : imediata.ganhoPct;
    var faixa = function (c) {
      return c.faixaGanho ? " (entre " + f(c.faixaGanho[0]) + "% e " + f(c.faixaGanho[1]) + "%, pela incerteza do ajuste)" : "";
    };

    /* ----- supervisor ----- */
    var supervisor = {
      recomendacao: imediata.ganhoPct >= 3
        ? imediata.nome + ": produtividade de " + f(atual.produtividade) + " para " + f(imediata.produtividade) + " g/L·h, ganho de " + f(imediata.ganhoPct) + "%" + faixa(imediata) + "."
        : "A batelada já é encerrada perto do ponto ótimo: mudar a hora da colheita não traz ganho relevante (" + f(imediata.ganhoPct) + "%).",
      proximoTeste: proximo
        ? proximo.nome + ": ganho previsto de " + f(proximo.ganhoPct) + "%" + faixa(proximo) + ". " + proximo.mudanca + " Classificação: " + proximo.rotuloTipo + "."
        : "",
      confirmacao: "Rodar 3 bateladas na condição nova. Aceitar a mudança se a produtividade média for de pelo menos " +
        f(atual.produtividade * (1 + Math.max(ganhoMin, 0) / 200)) + " g/L·h (metade do ganho mínimo previsto) e os três lotes passarem nos critérios de liberação.",
      liberacao: [
        "Biomassa na colheita de pelo menos " + f(plano.XColheita * (1 - tol)) + " g/L (esperado: " + f(plano.XColheita) + " g/L).",
        "Substrato residual de no máximo " + f(plano.SLimite) + " g/L.",
        "Ponto de controle das " + f(tControle) + " h cumprido sem intervenção.",
        "Todas as verificações do operador registradas como aprovadas."
      ],
      tolerancia: "Tolerância de " + f(tol * 100) + "%, " + (sigma > 0.05 ? "definida pela dispersão das medidas desta batelada." : "valor mínimo adotado quando a dispersão das medidas é baixa."),
      seReprovar: "Lote fora de qualquer critério: reter, registrar o desvio e investigar pela ordem das verificações do operador antes de liberar ou descartar.",
      alimentada: analise.inibicao
        ? "Como há inibição por substrato, a batelada alimentada (substrato adicionado aos poucos) é o caminho de maior potencial, mas este modelo não a simula: tratar como projeto separado." +
          (cenarios.some(function (c) { return c.id === "substrato"; }) ? "" : " Reduzir a carga inicial na batelada simples foi simulado e não aumenta a produtividade: o crescimento acelera, mas cada lote rende menos biomassa.")
        : ""
    };

    /* ----- direção ----- */
    var deltaKg = imediata.kgAno - atual.kgAno, horasPiloto = 3 * imediata.ciclo;
    var decisao, condicao;
    if (informado) {
      decisao = "Autorizar uma batelada medida antes de mudar o processo";
      condicao = "Os parâmetros foram informados, não medidos nesta planta. O ganho abaixo é uma projeção; uma batelada com amostragem confirma ou derruba a premissa.";
    } else if (confianca === "baixa") {
      decisao = "Não mudar o processo com este dado";
      condicao = "A confiança da interpretação é baixa. Repetir a batelada com as verificações do operador custa uma batelada e evita decidir sobre dado frágil.";
    } else if (ganhoMin >= 10) {
      decisao = "Aprovar o piloto de confirmação (3 bateladas)";
      condicao = "O ganho mínimo previsto, já descontada a incerteza, é de " + f(ganhoMin) + "%. O piloto ocupa cerca de " + f(horasPiloto) + " h de reator.";
    } else if (ganhoMin >= 3) {
      decisao = "Ganho pequeno: decidir pelo custo da mudança";
      condicao = "O ganho mínimo previsto é de " + f(ganhoMin) + "%. Vale se a mudança não exigir investimento, só ajuste de procedimento.";
    } else {
      decisao = "Manter o processo atual";
      condicao = "O ganho previsto na produtividade não é relevante. O valor desta análise está nos critérios de liberação de lote e nas verificações do operador.";
    }
    if (ctx.objetivo === "qualidade" && !informado && confianca !== "baixa") {
      decisao = "Adotar os critérios de liberação de lote e as verificações do operador";
      condicao = "Custo: tempo de verificação por batelada. Benefício: lote fora do padrão é detectado no ponto de controle das " + f(tControle) + " h, não na colheita." +
        (ganhoMin >= 10 ? " Há também ganho de produtividade a confirmar em piloto (mínimo previsto de " + f(ganhoMin) + "%)." : "");
    }
    var direcao = {
      decisao: decisao, condicao: condicao,
      impacto: [
        ["Produção anual por reator de " + f(ctx.volumeL) + " L", f(atual.kgAno) + " kg", f(imediata.kgAno) + " kg"],
        ["Bateladas por ano", f(atual.bateladasAno), f(imediata.bateladasAno)],
        ["Tempo de ciclo (com " + f(tm) + " h entre bateladas)", f(atual.ciclo) + " h", f(imediata.ciclo) + " h"],
        ["Biomassa por batelada", f(atual.biomassa * ctx.volumeL / 1000) + " kg", f(imediata.biomassa * ctx.volumeL / 1000) + " kg"]
      ],
      deltaKg: deltaKg,
      receita: ctx.precoKg > 0 ? deltaKg * ctx.precoKg : null,
      riscos: [
        "Confiança da interpretação: " + confianca + ".",
        informado ? "Projeção feita com parâmetros informados, sem dado medido para conferir." : "Baseado em uma única batelada; o piloto serve para confirmar.",
        "A projeção anual supõe " + f(ctx.diasAno) + " dias de operação e reator sempre ocupado; não inclui custo de meio, energia ou mão de obra."
      ]
    };

    /* ----- manchete ----- */
    var manchete;
    if (ctx.objetivo === "ciclo") {
      manchete = imediata.reducaoCicloPct >= 3
        ? imediata.nome + ": ciclo de " + f(atual.ciclo) + " h para " + f(imediata.ciclo) + " h (" + f(imediata.reducaoCicloPct) + "% menor), com " + Math.round(imediata.bateladasAno - atual.bateladasAno) + " bateladas a mais por ano."
        : "O ciclo atual já está perto do mínimo para esta receita.";
    } else if (ctx.objetivo === "qualidade") {
      manchete = "Lote liberado só com biomassa de pelo menos " + f(plano.XColheita * (1 - tol)) + " g/L na colheita e ponto de controle às " + f(tControle) + " h cumprido.";
    } else {
      manchete = imediata.ganhoPct >= 3
        ? imediata.nome + ": " + f(imediata.ganhoPct) + "% a mais de produtividade" + faixa(imediata) + "."
        : "A produtividade atual já está perto do máximo para esta receita.";
    }

    cenarios.forEach(function (c) { delete c.q; });
    return {
      recusa: false, contexto: ctx, objetivo: BioInsight.OBJETIVOS[ctx.objetivo], manchete: manchete,
      atual: atual, cenarios: cenarios, imediata: imediata.id, proximoTeste: proximo ? proximo.id : null,
      plano: plano,
      // números que o catálogo de decisões (dados/decisoes.js) usa nos gatilhos
      metricas: { ganhoPct: imediata.ganhoPct, ganhoMin: ganhoMin, inibicao: !!analise.inibicao, informado: informado, confiancaBaixa: confianca === "baixa",
        residualFrac: p.S0 > 0 ? atual.residual / p.S0 : 0, sigma: sigma, mumax: P.mumax ? P.mumax.valor : null, Yxs: P.Yxs ? P.Yxs.valor : null,
        proximoTeste: proximo ? proximo.id : "", nPontos: serie.t.length, reducaoCicloPct: imediata.reducaoCicloPct },
      operador: protocolos(ctx, validacao, analise, plano),
      supervisor: supervisor, direcao: direcao
    };
  };
})();
