/* BioInsight — motor de opções de decisão.
   Lê o catálogo declarativo (dados/decisoes.js), avalia os gatilhos contra as métricas
   que cada procedimento devolve e ordena as opções pelo objetivo escolhido.
   Funções puras: não tocam no DOM. */

var BioInsight = window.BioInsight || {};

(function () {
  var f = function (x) { return BioInsight.fmt ? BioInsight.fmt(x) : String(x); };
  var sci = function (x) { return BioInsight.procUtil ? BioInsight.procUtil.sci(x) : String(x); };

  BioInsight.TIPOS_DECISAO = {
    dose: { rotulo: "Ajustar dose ou concentração", cor: "azul" },
    agente: { rotulo: "Trocar ou introduzir agente biológico", cor: "roxo" },
    meio: { rotulo: "Trocar substrato, meio ou reagente", cor: "ambar" },
    bioativo: { rotulo: "Outro bioativo ou regulador", cor: "rosa" },
    ambiente: { rotulo: "Mudar o ambiente", cor: "ciano" },
    operacao: { rotulo: "Mudar a operação ou o tempo", cor: "verde" },
    teste: { rotulo: "Pedir teste complementar", cor: "azul" },
    repetir: { rotulo: "Repetir o ensaio", cor: "cinza" },
    parar: { rotulo: "Parar ou descartar", cor: "vermelho" },
    escalonar: { rotulo: "Escalonar ou liberar", cor: "verde" }
  };
  BioInsight.SUBTIPOS_AMBIENTE = { temperatura: "temperatura", luz: "luz", fotoperiodo: "fotoperíodo", ph: "pH", o2: "oxigênio", agitacao: "agitação", trocaGasosa: "troca gasosa", umidade: "umidade" };

  // peso de cada tipo de decisão por objetivo
  var PESOS = {
    produtividade: { operacao: 3, dose: 2, meio: 2, ambiente: 2, bioativo: 2, agente: 2, escalonar: 3, teste: 1, repetir: 1, parar: 1 },
    ciclo: { operacao: 3, ambiente: 2, dose: 2, meio: 1, bioativo: 1, agente: 1, escalonar: 2, teste: 0.5, repetir: 0.5, parar: 1 },
    qualidade: { teste: 3, repetir: 3, parar: 2, escalonar: 1, ambiente: 2, meio: 2, dose: 1, bioativo: 1, agente: 1, operacao: 1 }
  };
  BioInsight.PESOS_DECISAO = PESOS;

  /* Uma condição: [métrica, operador, valor, fator?]. Valor "@outra" lê outra métrica
     (multiplicada pelo fator, se houver). Métrica ausente: condição falsa. */
  var valorDe = function (v, m, fator) {
    if (typeof v === "string" && v.charAt(0) === "@") { var x = m[v.slice(1)]; return x === undefined || x === null ? undefined : (fator ? x * fator : x); }
    return v;
  };
  var condicao = function (c, m) {
    var a = m[c[0]], b = valorDe(c[2], m, c[3]), op = c[1];
    if (a === undefined || a === null || b === undefined) return { ok: false, forca: 0 };
    // "in": valor numa lista; "~": texto contém o padrão (sem diferenciar maiúsculas), ex. espécie
    var ok = op === ">" ? a > b : op === ">=" ? a >= b : op === "<" ? a < b : op === "<=" ? a <= b : op === "=" ? a === b : op === "!=" ? a !== b
      : op === "in" ? (b || []).indexOf(a) >= 0 : op === "~" ? new RegExp(b, "i").test(String(a)) : false;
    if (op === "in" || op === "~") return { ok: ok, forca: 1 };
    var forca = 1;
    if (ok && typeof a === "number" && typeof b === "number" && op !== "=" && op !== "!=") forca = Math.min(1, Math.abs(a - b) / Math.max(Math.abs(b), 1e-9));
    return { ok: ok, forca: forca };
  };

  /* Gatilho: { se: [cond...] } (todas), { ou: [cond...] } (alguma), ambos combinados com E,
     { nao: [cond...] } (nenhuma). Gatilho vazio: sempre. */
  var avaliar = function (g, m) {
    g = g || {};
    var forcas = [], ok = true;
    (g.se || []).forEach(function (c) { var r = condicao(c, m); if (!r.ok) ok = false; else forcas.push(r.forca); });
    if (ok && g.ou && g.ou.length) {
      var algum = g.ou.map(function (c) { return condicao(c, m); }).filter(function (r) { return r.ok; });
      if (!algum.length) ok = false; else forcas.push(Math.max.apply(null, algum.map(function (r) { return r.forca; })));
    }
    if (ok && g.nao && g.nao.some(function (c) { return condicao(c, m).ok; })) ok = false;
    return { disparou: ok, forca: forcas.length ? forcas.reduce(function (s, x) { return s + x; }, 0) / forcas.length : 0.5 };
  };

  /* Metricas citadas por um gatilho (para os testes de integridade). */
  var metricasDoGatilho = function (g) {
    var lista = [];
    ["se", "ou", "nao"].forEach(function (k) {
      (g && g[k] || []).forEach(function (c) { lista.push(c[0]); if (typeof c[2] === "string" && c[2].charAt(0) === "@") lista.push(c[2].slice(1)); });
    });
    return lista;
  };

  /* Métricas do resultado + condições do ensaio como "ctx.<campo>" (vazias ficam de fora). */
  var juntar = function (metricas, ctx) {
    var m = {}, k;
    for (k in (metricas || {})) m[k] = metricas[k];
    for (k in (ctx || {})) if (ctx[k] !== undefined && ctx[k] !== null && ctx[k] !== "") m["ctx." + k] = ctx[k];
    return m;
  };

  /* "{residual|f} g/L" -> número formatado com o valor da métrica; "{ctx.meio}" -> condição do ensaio */
  var preencher = function (texto, m) {
    return String(texto || "").replace(/\{([\w.]+)(?:\|(\w+))?\}/g, function (_, k, fmt) {
      var v = m[k];
      if (v === undefined || v === null) return "—";
      if (typeof v !== "number") return String(v);
      return fmt === "pct" ? f(v * 100) + "%" : fmt === "sci" ? sci(v) : fmt === "int" ? String(Math.round(v)) : f(v);
    });
  };

  var temFonte = function (chaves) {
    var F = BioInsight.FICHAS || [];
    return (chaves || []).some(function (k) { return F.some(function (fi) { return fi.chaves.indexOf(k) >= 0; }); });
  };

  /* Métricas comuns a todos os procedimentos, vindas do resultado. */
  var comuns = function (r) {
    return { confianca: r.confianca ? r.confianca.nivel : "média", nAvisos: (r.avisos || []).length };
  };

  var pontuar = function (o, objetivo) {
    var pesoTipo = (PESOS[objetivo] || PESOS.produtividade)[o.tipo] || 1;
    var peso = o.pesos && o.pesos[objetivo] !== undefined ? o.pesos[objetivo] : pesoTipo;
    // depois que o juiz responde, o suporte dele substitui a regra "tem ficha ligada"
    var desconto = o.suporte ? { aprovada: 0, em_parte: 0.5, hipotese: 2 }[o.suporte] || 0 : (o.intensidade === "rota" && !o.temFonte ? 1 : 0);
    // bonus: a opção toca num conceito de objetivo da finalidade ainda pendente
    return (o.bloqueia ? 100 : 0) + 3 * peso + 2 * o.forca - ((o.custo || 1) - 1) - desconto + (o.bonus || 0);
  };

  var ranquear = function (lista, objetivo) {
    lista.forEach(function (o) { o.pontos = pontuar(o, objetivo); });
    return lista.slice().sort(function (a, b) { return b.pontos - a.pontos; });
  };

  /* Gera a lista de opções de um resultado. procId "batelada" usa as métricas de decidir().
     ctx: condições do ensaio e variáveis do meio (gatilhos leem "ctx.<variável>").
     extras.conceitosPendentes: conceitos dos objetivos da finalidade ainda não atingidos. */
  var gerar = function (procId, resultado, objetivo, ctx, extras) {
    var CAT = BioInsight.CATALOGO_DECISOES || {};
    var m = {}, k;
    var base = comuns(resultado || {});
    for (k in base) m[k] = base[k];
    var proprias = (resultado && resultado.metricas) || {};
    for (k in proprias) m[k] = proprias[k];
    m = juntar(m, ctx);
    var pendentes = (extras && extras.conceitosPendentes) || [];
    var disparadas = [];
    (CAT[procId] || []).concat((CAT["*"] || []).filter(function (o) { return !o.so || o.so.indexOf(procId) >= 0; })).forEach(function (o) {
      var a = avaliar(o.gatilho, m);
      if (!a.disparou) return;
      var c = {}; for (var x in o) c[x] = o[x];
      c.forca = a.forca; c.porqueTexto = preencher(o.porque, m); c.acaoTexto = preencher(o.acao, m); c.conferirTexto = preencher(o.conferir, m);
      c.temFonte = temFonte(o.evidencia);
      if (pendentes.length && (o.evidencia || []).some(function (e) { return pendentes.indexOf(e) >= 0; })) c.bonus = 1.5;
      disparadas.push(c);
    });
    // uma opção que bloqueia suprime as que exigem ensaio válido
    if (disparadas.some(function (o) { return o.bloqueia; })) disparadas = disparadas.filter(function (o) { return o.bloqueia || !o.exigeValido; });
    var lista = ranquear(disparadas, objetivo || "produtividade");
    // conflitos: a de maior pontuação exclui as listadas em "exclui"
    var fora = {};
    lista.forEach(function (o) { if (!fora[o.id]) (o.exclui || []).forEach(function (e) { fora[e] = true; }); });
    return lista.filter(function (o) { return !fora[o.id]; });
  };

  /* Acrescenta as opções aos níveis existentes, sem mudar o que já havia. */
  var anexar = function (decisoes, lista) {
    if (!decisoes || !lista) return decisoes;
    decisoes.opcoes = lista;
    if (!lista.length) return decisoes;
    var sup = decisoes.supervisor;
    if (sup && sup.blocos) {
      var evid = [];
      lista.slice(0, 6).forEach(function (o) { (o.evidencia || []).forEach(function (e) { if (evid.indexOf(e) < 0) evid.push(e); }); });
      sup.blocos.push({ titulo: "Opções de mudança, ordenadas pelo objetivo", apoio: evid,
        itens: lista.slice(0, 6).map(function (o) { return BioInsight.TIPOS_DECISAO[o.tipo].rotulo + ": " + o.acaoTexto + (o.porqueTexto ? " — " + o.porqueTexto : ""); }) });
    }
    var rotas = lista.filter(function (o) { return o.intensidade === "rota" || o.tipo === "parar" || o.tipo === "escalonar"; }).slice(0, 3);
    if (decisoes.direcao && rotas.length) decisoes.direcao.alternativas = rotas.map(function (o) { return { tipo: o.tipo, acao: o.acaoTexto, porque: o.porqueTexto, fonte: o.temFonte }; });
    return decisoes;
  };

  BioInsight.opcoes = { avaliar: avaliar, condicao: condicao, gerar: gerar, ranquear: ranquear, anexar: anexar, preencher: preencher, juntar: juntar, metricasDoGatilho: metricasDoGatilho, temFonte: temFonte, pontuar: pontuar };
})();
