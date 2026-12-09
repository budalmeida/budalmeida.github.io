/* BioInsight — relações entre conceitos, avaliadas no contexto do experimento.
   Uma relação não é uma regra geral: ela diz QUANDO vale (valeQuando), quando NÃO vale
   (naoValeQuando) e quando se INVERTE (inverteQuando). As condições usam a mesma
   linguagem dos gatilhos de decisão (js/opcoes.js): {se, ou, nao} com [métrica, op, valor].
   Métricas do ensaio entram pelo nome (ex.: "acucarInicial"); condições do ensaio
   entram como "ctx.<campo>" (ex.: "ctx.temperatura", "ctx.especie").
   Funções puras: não tocam no DOM. */

var BioInsight = window.BioInsight || {};

(function () {
  var f = function (x) { return BioInsight.fmt ? BioInsight.fmt(x) : String(x); };

  /* ---------- faixas de concentração ---------- */
  var faixa = function (id) { return (BioInsight.FAIXAS || []).filter(function (x) { return x.id === id; })[0]; };

  /* Em que corte da faixa o valor cai: { rotulo, significado, id } ou null. */
  var discretizar = function (idFaixa, valor) {
    var fx = faixa(idFaixa);
    if (!fx || typeof valor !== "number" || !isFinite(valor)) return null;
    var cortes = fx.cortes || [];
    for (var i = 0; i < cortes.length; i++) {
      if (valor < cortes[i].ate) return { id: fx.id, rotulo: cortes[i].rotulo, significado: cortes[i].significado, unidade: fx.unidade, valor: valor };
    }
    var ult = cortes[cortes.length - 1];
    return ult ? { id: fx.id, rotulo: "≥ " + f(ult.ate) + " " + fx.unidade, significado: fx.acima || "", unidade: fx.unidade, valor: valor } : null;
  };

  /* ---------- avaliação de uma relação ---------- */
  // métricas + condições do ensaio como "ctx.<campo>": o mesmo junte das decisões (js/opcoes.js)
  var juntar = function (metricas, ctx) { return BioInsight.opcoes.juntar(metricas, ctx); };

  var temCondicao = function (g) { return g && ((g.se && g.se.length) || (g.ou && g.ou.length) || (g.nao && g.nao.length)); };

  /* Que métricas a condição pede e que não estão disponíveis (para dizer "indeterminada: falta X"). */
  var faltando = function (g, m) {
    var lista = [];
    ["se", "ou"].forEach(function (k) { (g && g[k] || []).forEach(function (c) { if (m[c[0]] === undefined || m[c[0]] === null) lista.push(c[0]); }); });
    return lista.filter(function (x, i) { return lista.indexOf(x) === i; });
  };

  var ROTULO_METRICA = {
    acucarInicial: "açúcar inicial (g/L)", etanolFinal: "etanol final (g/L)", residual: "açúcar residual (g/L)",
    "ctx.temperatura": "temperatura (°C)", "ctx.especie": "espécie", "ctx.linhagem": "linhagem", "ctx.ph": "pH",
    "ctx.bacterias": "bactérias contaminantes (UFC/mL)", "ctx.nitrogenio": "nitrogênio assimilável (mg/L)",
    hiper: "hiperidricidade", taxa: "taxa de multiplicação", sub: "subcultivos", "ctx.dose": "dose de citocinina (mg/L)",
    "ctx.vedacao": "vedação do frasco", "ctx.gelificante": "gelificante", "ctx.agar": "ágar (g/L)", "ctx.sacarose": "sacarose (g/L)",
    "ctx.luz": "luz (µmol m⁻² s⁻¹)", "ctx.enraizado": "brotos enraizados in vitro",
    "ctx.inoculo": "inóculo (UFC/mL)", "ctx.tempo": "tempo de incubação (h)", "ctx.meio": "meio", "ctx.agente": "agente antimicrobiano",
    "ctx.dmso": "DMSO no poço (%)", invalido: "controles inválidos", pulos: "poços pulados", nRep: "réplicas", mediana: "CIM mediana",
    nTrat: "tratamentos comparados", maisBrotosVitrifica: "o tratamento com mais brotos vitrifica", hiperMax: "maior hiperidricidade (fração)",
    parada: "fermentação parada", concorda: "réplicas concordam", temPontosCorte: "há ponto de corte informado", "ctx.aeracao": "aeração",
    "ctx.gelana": "gelana (g/L)", "ctx.calcio": "cálcio no meio (mg/L)", "ctx.magnesio": "magnésio no meio (mg/L)", "ctx.baseAcucar": "base do açúcar medido",
    "ctx.suplementoN": "mosto suplementado com nitrogênio", "ctx.finalidade": "finalidade", "ctx.substrato": "substrato",
    // desinfestação
    fungoMax: "fungo no tratamento mais fraco", fungoMin: "fungo no tratamento mais forte", fitotoxico: "o agente mais forte mata o tecido",
    oxidacaoMax: "maior morte ou oxidação", endofitica: "bactéria persistente (endofítica)", bacteriaMin: "menor contaminação bacteriana",
    naoclMax: "maior hipoclorito testado (%)", naoclMelhor: "hipoclorito do melhor tratamento (%)", etanolMelhor: "etanol no melhor tratamento",
    "ctx.explante": "explante", "ctx.tegumento": "tegumento", "ctx.agitacao": "agitação", "ctx.origemMatriz": "origem da planta-matriz",
    "ctx.idadeSolucao": "solução de cloro", "ctx.acidificacao": "pH do hipoclorito", "ctx.cloroGasoso": "cloro gasoso", "ctx.surfactante": "surfactante no agente"
  };
  var rotulo = function (k) { return ROTULO_METRICA[k] || k.replace(/^ctx\./, ""); };

  /* Frase curta da condição que decidiu, com o valor do experimento. */
  var descrever = function (g, m) {
    var partes = [];
    ["se", "ou"].forEach(function (k) {
      (g && g[k] || []).forEach(function (c) {
        var v = m[c[0]];
        if (v === undefined || v === null) return;
        if (!BioInsight.opcoes.condicao(c, m).ok) return;
        // sim/não e listas: só o valor do ensaio; números: valor e limite
        if (typeof v === "boolean") { partes.push(rotulo(c[0]) + ": " + (v ? "sim" : "não")); return; }
        if (c[1] === "in" || c[1] === "~" || c[1] === "=" || c[1] === "!=") { partes.push(rotulo(c[0]) + ": " + v); return; }
        var op = { ">": ">", ">=": "≥", "<": "<", "<=": "≤" }[c[1]] || c[1];
        var alvo = typeof c[2] === "number" ? (Math.abs(c[2]) >= 1e5 ? c[2].toExponential(0).replace("e+", " × 10^") : f(c[2])) : String(c[2]).replace(/^@/, "");
        partes.push(rotulo(c[0]) + " " + (typeof v === "number" ? (Math.abs(v) >= 1e5 ? v.toExponential(1).replace("e+", " × 10^") : f(v)) : v) + " " + op + " " + alvo);
      });
    });
    return partes.join("; ");
  };

  /* Estado da relação neste experimento:
       "invertida"      inverteQuando disparou;
       "nao-vale"       naoValeQuando disparou, ou valeQuando tem os dados e não disparou;
       "vale"           valeQuando disparou (ou não tem condição);
       "indeterminada"  falta dado para decidir.
     Devolve { estado, condicao, faltam }. */
  var avaliar = function (rel, metricas, ctx) {
    var m = juntar(metricas, ctx), A = BioInsight.opcoes.avaliar;
    if (temCondicao(rel.inverteQuando) && A(rel.inverteQuando, m).disparou) return { estado: "invertida", condicao: descrever(rel.inverteQuando, m), faltam: [] };
    if (temCondicao(rel.naoValeQuando) && A(rel.naoValeQuando, m).disparou) return { estado: "nao-vale", condicao: descrever(rel.naoValeQuando, m), faltam: [] };
    if (!temCondicao(rel.valeQuando)) return { estado: "vale", condicao: "vale em qualquer condição registrada", faltam: [] };
    if (A(rel.valeQuando, m).disparou) return { estado: "vale", condicao: descrever(rel.valeQuando, m), faltam: [] };
    var falta = faltando(rel.valeQuando, m);
    if (falta.length) return { estado: "indeterminada", condicao: "falta: " + falta.map(rotulo).join(", "), faltam: falta };
    return { estado: "nao-vale", condicao: "a condição em que a relação vale não ocorreu neste ensaio", faltam: [] };
  };

  var doProcedimento = function (procId) {
    return (BioInsight.RELACOES || []).filter(function (r) { return r.procedimentos.indexOf(procId) >= 0; });
  };

  /* Todas as relações do procedimento avaliadas: [{ rel, estado, condicao, faltam }]. */
  var avaliarTodas = function (procId, metricas, ctx) {
    return doProcedimento(procId).map(function (rel) { var a = avaliar(rel, metricas, ctx); a.rel = rel; return a; });
  };

  var SINAL = { "+": "aumenta", "-": "diminui", "nao-monotonico": "muda de sentido conforme a faixa" };
  var frase = function (rel) {
    var C = BioInsight.conceitos;
    return C.rotulo(rel.de) + " → " + C.rotulo(rel.para) + ": " + SINAL[rel.sinal] + ". " + rel.mecanismo;
  };

  BioInsight.relacoes = { avaliar: avaliar, avaliarTodas: avaliarTodas, doProcedimento: doProcedimento, frase: frase, SINAL: SINAL, rotuloMetrica: rotulo };
  BioInsight.faixas = { obter: faixa, discretizar: discretizar };
})();
