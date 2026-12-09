/* BioInsight — interpretação por regras.
   Transforma o resultado numérico do ajuste em conclusões, nível de confiança
   e limitações declaradas. Tudo aqui é determinístico: a mesma entrada produz
   sempre o mesmo texto. A camada de IA (fase 4) só enriquece o que sai daqui. */

var BioInsight = window.BioInsight || {};

/* 3 algarismos significativos, no formato brasileiro. */
BioInsight.fmt = function (x) {
  if (x === null || x === undefined || !isFinite(x)) return "—";
  return Number(x).toLocaleString("pt-BR", { maximumSignificantDigits: 3 });
};

/* R² com 4 casas: com 3 algarismos, 0,9996 viraria "1". */
BioInsight.fmtR2 = function (x) {
  return isFinite(x) ? Number(x).toLocaleString("pt-BR", { minimumFractionDigits: 4, maximumFractionDigits: 4 }) : "—";
};

/* Quão bem o dado determina um parâmetro, pela razão entre os limites do IC de 95%. */
BioInsight.determinacao = function (param) {
  if (!param.ic95 || !isFinite(param.amplitude)) return { nivel: "nao", rotulo: "não identificável" };
  if (param.amplitude <= 1.5) return { nivel: "bem", rotulo: "bem determinado" };
  if (param.amplitude <= 3) return { nivel: "razoavel", rotulo: "razoável" };
  return { nivel: "mal", rotulo: "mal determinado" };
};

BioInsight.interpretar = function (validacao, analise, contexto) {
  var f = BioInsight.fmt, C = BioInsight.cinetica;
  var m = analise.escolhido, P = m.parametros, p = m.p, serie = validacao.serie;
  var substrato = (contexto && contexto.substrato) || "substrato";
  var ic = function (par) { return par.ic95 ? f(par.ic95[0]) + " a " + f(par.ic95[1]) : "não calculado"; };

  // Projeção com parâmetros informados: não há dado medido, logo não há R² nem intervalo.
  var informado = !!analise.informado;
  var r2min = informado ? 1 : Math.min(m.r2X, m.r2S);
  var saida = { recusa: false, motivoRecusa: "", conclusoes: [], limitacoes: [], indicadores: {}, confianca: null };

  // Recusa: se o modelo não descreve o dado, não se emite conclusão cinética.
  if (!(r2min >= 0.9)) {
    saida.recusa = true;
    saida.motivoRecusa = "O modelo não descreve este dado (R² de " + BioInsight.fmtR2(r2min) +
      "). Nenhuma conclusão cinética é emitida. Causas comuns: mais de uma fase de crescimento, " +
      "limitação por outro nutriente ou erro de medida.";
    saida.confianca = { nivel: "recusado", motivos: ["R² abaixo de 0,90"] };
    return saida;
  }

  // Indicadores derivados da curva ajustada
  var t0 = serie.t[0], tf = serie.t[serie.t.length - 1];
  var curva = C.curva(p, t0, tf, 400), tEsg = null;
  for (var i = 0; i < curva.t.length; i++) {
    if (curva.S[i] < 0.05 * p.S0) { tEsg = curva.t[i]; break; }
  }
  var iFim = tEsg === null ? curva.t.length - 1 : curva.t.indexOf(tEsg);
  var Xfim = curva.X[iFim], tFim = curva.t[iFim];
  saida.indicadores = {
    tempoDuplicacao: Math.LN2 / p.mumax,
    tempoEsgotamento: tEsg,
    biomassaFinal: Xfim,
    produtividade: tFim > t0 ? (Xfim - p.X0) / (tFim - t0) : NaN
  };

  var dMu = BioInsight.determinacao(P.mumax), dKs = BioInsight.determinacao(P.Ks), dY = BioInsight.determinacao(P.Yxs);

  // 1. modelo
  if (informado) {
    saida.conclusoes.push({
      titulo: "Projeção com parâmetros informados",
      texto: "Nenhum dado medido foi enviado. A curva é a simulação do modelo de " + (analise.inibicao ? "Haldane (com inibição por substrato)" : "Monod") +
        " com os valores digitados, e vale tanto quanto esses valores valem para esta planta.",
      decisao: "Rodar uma batelada com amostragem e enviar as medidas, para trocar a projeção por um ajuste."
    });
  } else if (analise.inibicao) {
    var sOtimo = Math.sqrt(p.Ks * p.KI), muPico = C.mu(sOtimo, p), muInicio = C.mu(p.S0, p);
    saida.conclusoes.push({
      titulo: "Há inibição por excesso de substrato",
      texto: "O modelo de Monod não se sustenta neste dado; o modelo com inibição (Haldane) descreve melhor a curva " +
        "(diferença de AIC de " + f(analise.deltaAic) + "). Na concentração inicial de " + f(p.S0) + " g/L, a velocidade de crescimento " +
        "é de " + f(muInicio) + " h⁻¹; perto de " + f(sOtimo) + " g/L ela chega a " + f(muPico) + " h⁻¹.",
      decisao: "Avaliar o início com menos " + substrato + " ou a alimentação gradual (batelada alimentada)."
    });
  } else {
    saida.conclusoes.push({
      titulo: "O modelo de Monod descreve o crescimento",
      texto: "O ajuste reproduz a biomassa (R² " + BioInsight.fmtR2(m.r2X) + ") e o substrato (R² " + BioInsight.fmtR2(m.r2S) +
        "), sem sinal de inibição por substrato na faixa medida.",
      decisao: ""
    });
  }

  // 2. velocidade
  if (analise.inibicao) {
    // Com inibição, μmax é um teto teórico que a cultura nunca atinge; o que vale
    // na prática é a velocidade no ponto ótimo de substrato.
    var pico = C.mu(Math.sqrt(p.Ks * p.KI), p);
    saida.indicadores.tempoDuplicacao = Math.LN2 / pico;
    saida.conclusoes.push({
      titulo: "Velocidade de crescimento",
      texto: "A maior velocidade que a cultura atinge é de " + f(pico) + " h⁻¹, o que equivale a um tempo mínimo de duplicação de " +
        f(Math.LN2 / pico) + " h. O μmax do modelo (" + f(p.mumax) + " h⁻¹; IC 95%: " + ic(P.mumax) +
        ") é um teto teórico, não alcançado por causa da inibição.",
      decisao: ""
    });
  } else {
    saida.conclusoes.push({
      titulo: "Velocidade de crescimento",
      texto: "μmax estimado em " + f(p.mumax) + " h⁻¹ (IC 95%: " + ic(P.mumax) + "), o que equivale a um tempo mínimo de duplicação de " +
        f(saida.indicadores.tempoDuplicacao) + " h.",
      decisao: ""
    });
  }

  // 3. rendimento
  saida.conclusoes.push({
    titulo: "Rendimento em biomassa",
    texto: "Cada grama de " + substrato + " consumido gerou " + f(p.Yxs) + " g de biomassa (IC 95%: " + ic(P.Yxs) + ").",
    decisao: "Usar este rendimento para dimensionar a carga de " + substrato + " em função da biomassa desejada."
  });

  // 4. duração
  if (tEsg !== null) {
    saida.conclusoes.push({
      titulo: "Duração útil da batelada",
      texto: "O substrato (" + substrato + ") se esgota por volta de " + f(tEsg) + " h, com biomassa de " + f(Xfim) + " g/L. " +
        "A produtividade até esse ponto é de " + f(saida.indicadores.produtividade) + " g/L·h.",
      decisao: tf > tEsg * 1.15 ? "Encerrar a batelada perto de " + f(tEsg) + " h: o tempo restante (até " + f(tf) + " h) não acrescenta biomassa." : ""
    });
  } else {
    saida.limitacoes.push("O substrato (" + substrato + ") não se esgotou no período medido; a duração útil da batelada não pode ser estimada.");
  }

  // limitações específicas do dado
  if (!informado && (dKs.nivel === "mal" || dKs.nivel === "nao")) {
    saida.limitacoes.push("O Ks não pode ser afirmado com este dado (IC 95%: " + ic(P.Ks) +
      "). Dados de batelada com ruído raramente o determinam; para medi-lo, amostre com mais frequência no fim do crescimento ou use batelada alimentada.");
  }
  if (!informado && analise.inibicao && BioInsight.determinacao(P.KI).nivel !== "bem") {
    saida.limitacoes.push("A constante de inibição KI tem incerteza alta (IC 95%: " + ic(P.KI) + " g/L).");
  }
  validacao.avisos.forEach(function (a) { saida.limitacoes.push(a.mensagem); });

  // limitações que valem para toda análise
  if (informado) {
    saida.limitacoes.push("Modelo não estruturado, que assume pH, temperatura e aeração constantes.");
    saida.limitacoes.push("Apoio à interpretação, sujeito a julgamento do especialista. Não é recomendação de dose nem laudo regulatório.");
    saida.confianca = { nivel: "baixa", motivos: ["parâmetros informados, sem dado medido para conferir"] };
    return saida;
  }
  saida.limitacoes.push("Uma única batelada: os parâmetros descrevem este experimento e não foram confirmados por repetição.");
  saida.limitacoes.push("Modelo não estruturado, que assume pH, temperatura e aeração constantes.");
  saida.limitacoes.push("Apoio à interpretação, sujeito a julgamento do especialista. Não é recomendação de dose nem laudo regulatório.");

  // confiança
  var motivos = [], nivel = "alta";
  if (r2min < 0.99) { nivel = "média"; motivos.push("R² mínimo de " + BioInsight.fmtR2(r2min)); }
  if (dMu.nivel !== "bem" || dY.nivel !== "bem") { nivel = "média"; motivos.push("μmax ou rendimento com intervalo largo"); }
  if (validacao.avisos.length) { nivel = "média"; motivos.push(validacao.avisos.length + " aviso(s) da curadoria"); }
  if (r2min < 0.95 || dMu.nivel === "mal" || dMu.nivel === "nao") { nivel = "baixa"; }
  if (!motivos.length) motivos.push("R² acima de 0,99 e μmax e rendimento bem determinados");
  saida.confianca = { nivel: nivel, motivos: motivos };

  return saida;
};
