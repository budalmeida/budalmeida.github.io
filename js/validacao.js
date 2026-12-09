/* BioInsight — curadoria de entrada (camada determinística).
   Lê o CSV e decide se o dado pode seguir para o ajuste. Não corrige nada:
   dado inválido é recusado com o motivo, e o usuário corrige na origem. */

var BioInsight = window.BioInsight || {};

BioInsight.COLUNAS = {
  obrigatorias: ["tempo_h", "biomassa_g_L", "substrato_g_L"],
  opcionais: ["pH", "temperatura_C"]
};

/* Limites físicos. Acima deles o valor não é uma medida plausível na unidade declarada. */
BioInsight.LIMITES = {
  biomassa_g_L: 250,   // cultivos de altíssima densidade ficam abaixo disso
  substrato_g_L: 600,  // perto do limite de solubilidade de açúcares em meio de cultivo
  pontosMinimos: 6,
  fracaoAusenteMax: 0.2
};

/* Texto CSV -> { colunas, linhas }. Aceita o formato do Excel em português:
   separador ";" e vírgula decimal. */
BioInsight.lerCsv = function (texto) {
  var linhas = String(texto).replace(/^﻿/, "").replace(/\r/g, "").split("\n")
    .filter(function (l) { return l.trim() !== ""; });
  if (!linhas.length) return { colunas: [], linhas: [], separador: "," };
  var sep = linhas[0].indexOf(";") >= 0 ? ";" : (linhas[0].indexOf("\t") >= 0 ? "\t" : ",");
  var partir = function (l) { return l.split(sep).map(function (c) { return c.trim(); }); };
  return { colunas: partir(linhas[0]), linhas: linhas.slice(1).map(partir), separador: sep };
};

/* "1,5" (com separador ";") e "1.5" viram 1.5; vazio ou texto vira NaN. */
BioInsight.numero = function (texto, separador) {
  if (texto === undefined || texto === null || texto === "") return NaN;
  var t = String(texto);
  if (separador !== ",") t = t.replace(",", ".");
  return /^-?\d+(\.\d+)?([eE][-+]?\d+)?$/.test(t) ? parseFloat(t) : NaN;
};

/* Devolve { ok, erros, avisos, serie }. Cada item: { codigo, mensagem }.
   Com ok === false a série não deve ser ajustada. */
BioInsight.validar = function (dados) {
  var L = BioInsight.LIMITES;
  var erros = [], avisos = [];
  var erro = function (codigo, mensagem) { erros.push({ codigo: codigo, mensagem: mensagem }); };
  var aviso = function (codigo, mensagem) { avisos.push({ codigo: codigo, mensagem: mensagem }); };
  var resultado = function (serie) {
    return { ok: erros.length === 0, erros: erros, avisos: avisos, serie: erros.length ? null : serie };
  };

  // 1. esquema
  var faltando = BioInsight.COLUNAS.obrigatorias.filter(function (c) { return dados.colunas.indexOf(c) < 0; });
  if (faltando.length) {
    erro("COLUNA_AUSENTE", "Faltam colunas obrigatórias: " + faltando.join(", ") +
      ". Esperado: " + BioInsight.COLUNAS.obrigatorias.join(", ") + ".");
    return resultado(null);
  }
  var idx = {};
  BioInsight.COLUNAS.obrigatorias.concat(BioInsight.COLUNAS.opcionais).forEach(function (c) {
    idx[c] = dados.colunas.indexOf(c);
  });

  // 2. tipos e valores ausentes
  var serie = { t: [], X: [], S: [], pH: [], T: [] };
  var descartadas = 0;
  dados.linhas.forEach(function (linha) {
    var v = function (c) { return idx[c] < 0 ? NaN : BioInsight.numero(linha[idx[c]], dados.separador); };
    var t = v("tempo_h"), X = v("biomassa_g_L"), S = v("substrato_g_L");
    if (isNaN(t) || isNaN(X) || isNaN(S)) { descartadas++; return; }
    serie.t.push(t); serie.X.push(X); serie.S.push(S);
    serie.pH.push(v("pH")); serie.T.push(v("temperatura_C"));
  });
  var total = dados.linhas.length;
  if (descartadas > 0) {
    var texto = descartadas + " de " + total + " linhas têm valor ausente ou não numérico em tempo, biomassa ou substrato";
    if (descartadas / total > L.fracaoAusenteMax) erro("AUSENTES_DEMAIS", texto + " (acima de " + (L.fracaoAusenteMax * 100) + "%).");
    else aviso("LINHAS_DESCARTADAS", texto + " e foram desconsideradas.");
  }
  if (serie.t.length < L.pontosMinimos) {
    erro("POUCOS_PONTOS", "Há " + serie.t.length + " pontos válidos; o ajuste exige pelo menos " + L.pontosMinimos + ".");
    return resultado(null);
  }

  // 3. tempo
  for (var i = 1; i < serie.t.length; i++) {
    if (serie.t[i] === serie.t[i - 1]) { erro("TEMPO_DUPLICADO", "O tempo " + serie.t[i] + " h aparece mais de uma vez."); break; }
    if (serie.t[i] < serie.t[i - 1]) { erro("TEMPO_FORA_DE_ORDEM", "O tempo " + serie.t[i] + " h vem depois de " + serie.t[i - 1] + " h."); break; }
  }
  if (serie.t[0] < 0) erro("TEMPO_NEGATIVO", "Há tempo negativo.");

  // 4. limites físicos e unidades
  var max = function (a) { return Math.max.apply(null, a); };
  var min = function (a) { return Math.min.apply(null, a); };
  if (min(serie.X) < 0 || min(serie.S) < 0) erro("VALOR_NEGATIVO", "Biomassa e substrato não podem ser negativos.");
  if (max(serie.S) > L.substrato_g_L) {
    var dica = max(serie.S) / 1000 <= L.substrato_g_L ? " Os valores são compatíveis com mg/L: converta para g/L." : "";
    erro("UNIDADE_SUBSTRATO", "Substrato chega a " + max(serie.S) + " g/L, acima do limite físico de " + L.substrato_g_L + " g/L." + dica);
  }
  if (max(serie.X) > L.biomassa_g_L) {
    erro("UNIDADE_BIOMASSA", "Biomassa chega a " + max(serie.X) + " g/L, acima do limite físico de " + L.biomassa_g_L + " g/L. Confira a unidade.");
  }
  var pHs = serie.pH.filter(function (x) { return !isNaN(x); });
  if (pHs.length && (min(pHs) < 0 || max(pHs) > 14)) erro("PH_INVALIDO", "pH fora da escala de 0 a 14.");
  var Ts = serie.T.filter(function (x) { return !isNaN(x); });
  if (Ts.length && (min(Ts) < 0 || max(Ts) > 100)) erro("TEMPERATURA_INVALIDA", "Temperatura fora de 0 a 100 °C. Confira a unidade.");

  // 5. coerência do experimento (avisos: o ajuste roda, mas a conclusão fica limitada)
  if (erros.length === 0) {
    var n = serie.t.length;
    if (max(serie.X) < 1.5 * Math.max(serie.X[0], 1e-9)) {
      aviso("SEM_CRESCIMENTO", "A biomassa cresce menos de 50% no período; os parâmetros cinéticos ficam mal determinados.");
    }
    if (serie.S[n - 1] > 1.1 * serie.S[0]) {
      aviso("SUBSTRATO_SOBE", "O substrato termina acima do valor inicial, o que não ocorre em batelada sem alimentação.");
    }
    if (serie.S[n - 1] > 0.5 * serie.S[0]) {
      aviso("SUBSTRATO_NAO_ESGOTA", "Menos da metade do substrato foi consumida; Ks e rendimento ficam pouco determinados.");
    }
    if (pHs.length && max(pHs) - min(pHs) > 2) {
      aviso("PH_VARIA", "O pH varia mais de 2 unidades; o modelo assume condições constantes.");
    }
    if (Ts.length && max(Ts) - min(Ts) > 3) {
      aviso("TEMPERATURA_VARIA", "A temperatura varia mais de 3 °C; o modelo assume condições constantes.");
    }
  }

  return resultado(serie);
};
