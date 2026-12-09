/* BioInsight — curadoria dos procedimentos (camada determinística, sem IA).
   Depois que o analisador lê o dado, a curadoria confere o que torna o resultado confiável:
   coerência do dado, tamanho da amostra, tratamentos e controles, contexto informado e origem.
   Cada verificação diz o que foi conferido, com os números deste ensaio, e em que se apoia
   (ficha da biblioteca, norma, boa prática ou estatística). Não corrige nada: só mostra.

   verificar(proc, r, entrada) -> { itens: [{ grupo, titulo, situacao, detalhe, base }], resumo, total }
     situacao: "ok" | "aviso" | "erro" | "sem-dado"
     base: { fichas: ["F52"] } | { tipo: "estatistica" | "boa-pratica" | "norma", texto }
   O analisador entrega os dados lidos em r.dados (fora de r.metricas, para não mudar o que vai ao juiz). */

var BioInsight = window.BioInsight || {};

(function () {
  var f = function (x) { return BioInsight.fmt ? BioInsight.fmt(x) : String(x); };
  var pct = function (p) { return f(p * 100) + "%"; };
  var pp = function (p) { return f(Math.round(p * 1000) / 10) + " pp"; };
  var lista = function (l) { return l.length <= 1 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1]; };

  var GRUPOS = [
    ["coerencia", "Coerência do dado"],
    ["amostra", "Tamanho da amostra e precisão"],
    ["tratamentos", "Tratamentos e controles"],
    ["contexto", "Contexto e referência"],
    ["rastreio", "Origem e rastreabilidade"]
  ];

  /* Avisos do analisador que são achados biológicos, não defeito do dado: vão para a leitura do motor. */
  var ACHADOS = ["BACTERIA_PERSISTENTE", "FITOTOXICIDADE", "HIPERIDRICIDADE", "SUBCULTIVOS_DEMAIS", "FERMENTACAO_PARADA"];

  var ESTAT = { tipo: "estatistica", texto: "estatística" };
  var PRATICA = { tipo: "boa-pratica", texto: "boa prática de laboratório" };
  var fichas = function () { return { fichas: Array.prototype.slice.call(arguments) }; };

  var item = function (grupo, titulo, situacao, detalhe, base) {
    return { grupo: grupo, titulo: titulo, situacao: situacao, detalhe: detalhe, base: base || null };
  };

  /* Explantes (ou unidades) por grupo para separar duas proporções, teste bilateral com
     α = 5% e poder de 80% (aproximação normal). Infinity quando as proporções são iguais. */
  var nNecessario = function (p1, p2) {
    if (Math.abs(p1 - p2) < 1e-9) return Infinity;
    var za = 1.959964, zb = 0.841621, pm = (p1 + p2) / 2;
    var num = za * Math.sqrt(2 * pm * (1 - pm)) + zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2));
    return Math.ceil(num * num / ((p1 - p2) * (p1 - p2)));
  };

  var faixaDe = function (id) { return (BioInsight.FAIXAS || []).filter(function (x) { return x.id === id; })[0] || null; };

  /* ---------------------------------------------------------------- comuns */
  var comuns = function (proc, r, entrada) {
    var C = BioInsight.contexto, saida = [], valores = entrada.condicoes || {};
    if (C && C.temCatalogo && C.temCatalogo(proc)) {
      var faltam = C.faltando(proc, valores);
      saida.push(faltam.length
        ? item("contexto", "Fatores fundamentais do contexto", "aviso", "Ficaram na referência, sem valor informado: " + lista(faltam.map(function (x) { return x.rotulo.toLowerCase(); })) + ". A leitura assume a condição de referência, que pode não ser a do seu laboratório.", PRATICA)
        : item("contexto", "Fatores fundamentais do contexto", "ok", "Todos os fatores fundamentais deste procedimento foram informados.", PRATICA));
      var prov = C.proveniencia(proc, valores, entrada.origens), inf = prov.filter(function (x) { return x.origem !== "referência"; });
      var ilustr = prov.filter(function (x) { return x.origem === "referência" && x.referencia && x.referencia.ilustrativo; });
      var desvios = prov.filter(function (x) { return x.origem !== "referência" && x.difere; });
      saida.push(item("contexto", "Fatores de contexto informados", inf.length >= Math.ceil(prov.length / 3) ? "ok" : "aviso",
        inf.length + " de " + prov.length + " informados" + (desvios.length ? "; " + desvios.length + (desvios.length === 1 ? " difere" : " diferem") + " da referência (" + lista(desvios.slice(0, 4).map(function (x) { return x.rotulo.toLowerCase(); })) + (desvios.length > 4 ? "…" : "") + ")" : "") + "." +
        (ilustr.length ? " " + ilustr.length + " dos que ficaram na referência usam um valor ilustrativo, sem fonte: não sustentam decisão." : ""), PRATICA));
    }
    var exemplo = /exemplo/.test(entrada.origem || "");
    saida.push(exemplo
      ? item("rastreio", "Origem do dado", "aviso", "Dados fictícios de exemplo, montados para demonstrar a análise. Não descrevem um ensaio real.", null)
      : item("rastreio", "Origem do dado", "ok", "Dados digitados na tela pelo usuário (" + (entrada.nomeArquivo || "dados.txt") + ").", null));
    var meio = entrada.meio, fin = entrada.finalidade;
    saida.push(item("rastreio", "Meio e finalidade registrados", meio && fin ? "ok" : "sem-dado",
      (meio ? "Meio registrado" : "Meio não registrado") + "; " + (fin ? "finalidade registrada" : "finalidade não registrada") + ". Os dois entram no relatório e no contexto que o juiz de fontes recebe.", null));
    return saida;
  };

  /* -------------------------------------------------------- desinfestação */
  var desinfestacao = function (r, entrada) {
    var d = r.dados || {}, T = d.tratamentos || [], m = r.metricas || {}, saida = [];
    if (!T.length) return saida;
    var ignoradas = d.ignoradas || 0;
    saida.push(item("coerencia", "Perdas dentro do total de explantes", ignoradas ? "aviso" : "ok",
      ignoradas ? ignoradas + " linha(s) ignorada(s) porque fungo + bactéria + morte passam do número de explantes."
        : "Em todos os " + T.length + " tratamentos, fungo + bactéria + morte cabem no total de explantes. Cada explante perdido conta numa só categoria.", PRATICA));
    var ilegiveis = T.filter(function (t) { return !t.lido || !t.lido.partes.length || !t.lido.partes.some(function (p) { return p.conc !== null || p.min !== null; }); });
    saida.push(item("coerencia", "Agente, concentração e tempo lidos do nome", ilegiveis.length ? "aviso" : "ok",
      ilegiveis.length ? "Não consegui ler agente, concentração ou tempo em: " + lista(ilegiveis.map(function (t) { return "\"" + t.nome + "\""; })) + ". Esses tratamentos ficam fora da análise de dose. Escreva como \"NaOCl 1% 15 min\"."
        : "Todos os nomes trazem agente, concentração e tempo (ex.: \"" + T[0].nome + "\"): a leitura do motor relaciona a dose com as perdas.", null));

    var ns = T.map(function (t) { return t.n; }), nMin = Math.min.apply(null, ns), nMax = Math.max.apply(null, ns);
    saida.push(item("amostra", "Explantes por tratamento", nMin >= 30 ? "ok" : "aviso",
      (nMin === nMax ? nMin + " explantes em cada tratamento" : "De " + nMin + " a " + nMax + " explantes por tratamento") + ". " +
      (nMin >= 30 ? "Com 30 ou mais, a porcentagem de aproveitáveis tem incerteza aceitável para comparar tratamentos." : "Abaixo de 30 por tratamento, a incerteza das porcentagens fica larga."), ESTAT));
    saida.push(item("amostra", "Equilíbrio entre tratamentos", nMax / nMin <= 1.5 ? "ok" : "aviso",
      nMax / nMin <= 1.5 ? "Os tratamentos têm tamanhos parecidos: as comparações têm a mesma precisão." : "O maior tratamento tem " + f(nMax / nMin) + " vezes o menor: o menor decide a precisão da comparação.", ESTAT));
    var ord = T.slice().sort(function (a, b) { return b.p - a.p; }), a = ord[0], b = ord[1];
    var meia = (a.ic[1] - a.ic[0]) / 2;
    saida.push(item("amostra", "Precisão do melhor resultado", meia <= 0.12 ? "ok" : "aviso",
      "\"" + a.nome + "\": " + pct(a.p) + " aproveitáveis, com intervalo de " + pct(a.ic[0]) + " a " + pct(a.ic[1]) + " (cerca de ± " + pp(meia) + ", Wilson 95%).", ESTAT));
    var nSep = nNecessario(a.p, b.p);
    saida.push(item("amostra", "Separação entre o 1º e o 2º colocados", m.empate ? "aviso" : "ok",
      m.empate
        ? pct(a.p) + " (\"" + a.nome + "\") e " + pct(b.p) + " (\"" + b.nome + "\") não se separam com " + nMin + " explantes. " +
          (isFinite(nSep) ? "Para separar uma diferença desse tamanho seriam precisos cerca de " + nSep + " explantes por tratamento (poder de 80%, α de 5%)." : "Os dois deram o mesmo resultado.")
        : "A diferença entre \"" + a.nome + "\" (" + pct(a.p) + ") e \"" + b.nome + "\" (" + pct(b.p) + ") é maior que a incerteza.", ESTAT));

    var semAgente = T.filter(function (t) { return t.lido && !t.lido.partes.filter(function (p) { return p.agente !== "surfactante"; }).length; });
    var controle = T.filter(function (t) { return /controle|[aá]gua|sem agente|testemunha/i.test(t.nome); }).concat(semAgente);
    saida.push(item("tratamentos", "Tratamento de comparação (controle)", controle.length ? "ok" : "aviso",
      controle.length ? "Há tratamento sem agente (\"" + controle[0].nome + "\"): dá para medir quanto cada agente reduz a contaminação."
        : "Nenhum tratamento sem agente (só água estéril). O ensaio compara os agentes entre si, mas não mede quanto cada um reduz a contaminação em relação a não tratar.", fichas("F51")));
    var concs = [], tempos = [];
    T.forEach(function (t) { if (t.lido && t.lido.naocl !== null && concs.indexOf(t.lido.naocl) < 0) concs.push(t.lido.naocl); if (t.lido && t.lido.naoclMin !== null && tempos.indexOf(t.lido.naoclMin) < 0) tempos.push(t.lido.naoclMin); });
    concs.sort(function (x, y) { return x - y; }); tempos.sort(function (x, y) { return x - y; });
    saida.push(item("tratamentos", "Variação da dose de hipoclorito", concs.length + tempos.length >= 3 ? "ok" : concs.length ? "aviso" : "sem-dado",
      concs.length ? "O ensaio usa " + lista(concs.map(function (c) { return f(c) + "%"; })) + " de NaOCl" + (tempos.length ? ", por " + lista(tempos.map(function (t) { return f(t) + " min"; })) : "") + ". " +
        (concs.length > 1 && tempos.length > 1 ? "Concentração e tempo mudam juntos: o efeito é da dose (concentração × tempo), não de um dos dois isolado." : "")
        : "Nenhum tratamento com hipoclorito legível no nome.", null));
    var fx = faixaDe("desinf.naocl");
    if (fx && concs.length) {
      var acima = concs.filter(function (c) { return c > fx.tipico[1]; }), abaixo = concs.filter(function (c) { return c < fx.tipico[0]; });
      saida.push(item("tratamentos", "Concentrações na faixa da literatura", acima.length || abaixo.length ? "aviso" : "ok",
        "Faixa usual de NaOCl na desinfestação: " + f(fx.tipico[0]) + "% a " + f(fx.tipico[1]) + "% de cloro ativo. " +
        (acima.length ? "Acima dela: " + lista(acima.map(function (c) { return f(c) + "%"; })) + ", com risco de dano ao tecido. " : "") +
        (abaixo.length ? "Abaixo dela: " + lista(abaixo.map(function (c) { return f(c) + "%"; })) + ", que pode não controlar fungo de material de campo." : "") +
        (acima.length || abaixo.length ? "" : "Todas as concentrações do ensaio estão dentro dela."), { fichas: fx.fontes || [] }));
    }
    saida.push(item("contexto", "Dia da leitura", "sem-dado",
      "O dado não diz em que dia as perdas foram contadas. Bactéria de dentro do tecido pode aparecer só depois de semanas ou subcultivos: registrar a leitura aos 7 e aos 14 dias e acompanhar até a multiplicação.", fichas("F52", "F53")));
    return saida;
  };

  /* -------------------------------------------------------- multiplicação */
  var micropropagacao = function (r, entrada) {
    var d = r.dados || {}, T = d.tratamentos || [], saida = [];
    if (!T.length) return saida;
    saida.push(item("coerencia", "Brotos hiperídricos dentro do total", d.ignoradas ? "aviso" : "ok",
      d.ignoradas ? d.ignoradas + " linha(s) ignorada(s): hiperídricos acima do total de brotos." : "Em todos os tratamentos os brotos hiperídricos estão contidos no total de brotos.", PRATICA));
    var doses = T.map(function (t) { var x = String(t.nome).match(/(\d+(?:[.,]\d+)?)\s*(mg|µm|um|μm)/i); return x ? x[1] : null; });
    var semDose = T.filter(function (t, i) { return doses[i] === null && !/controle|sem|0\s*mg/i.test(t.nome); });
    saida.push(item("coerencia", "Dose do regulador lida do nome", semDose.length ? "aviso" : "ok",
      semDose.length ? "Sem dose legível em: " + lista(semDose.map(function (t) { return "\"" + t.nome + "\""; })) + ". Escreva como \"BAP 1 mg/L\"." : "Todos os tratamentos trazem a dose (ex.: \"" + T[0].nome + "\").", null));
    var ns = T.map(function (t) { return t.n; }), nMin = Math.min.apply(null, ns), nMax = Math.max.apply(null, ns);
    saida.push(item("amostra", "Explantes por tratamento", nMin >= 15 ? "ok" : "aviso",
      (nMin === nMax ? nMin + " explantes em cada tratamento" : "De " + nMin + " a " + nMax + " explantes por tratamento") + ". " +
      (nMin >= 15 ? "Suficiente para comparar a taxa média de brotos." : "Com menos de 15, a taxa de brotos por explante varia muito de um ensaio para outro."), ESTAT));
    saida.push(item("amostra", "Equilíbrio entre tratamentos", nMax / nMin <= 1.5 ? "ok" : "aviso",
      nMax / nMin <= 1.5 ? "Os tratamentos têm tamanhos parecidos." : "O maior tratamento tem " + f(nMax / nMin) + " vezes o menor.", ESTAT));
    var topo = T.slice().sort(function (a, b) { return b.taxa - a.taxa; })[0];
    var rel = topo.taxa ? (topo.ic[1] - topo.ic[0]) / 2 / topo.taxa : 1;
    saida.push(item("amostra", "Precisão da taxa de multiplicação", rel <= 0.25 ? "ok" : "aviso",
      "\"" + topo.nome + "\": " + f(topo.taxa) + " brotos aproveitáveis por explante, de " + f(topo.ic[0]) + " a " + f(topo.ic[1]) + " (± " + f(Math.round(rel * 100)) + "%, aproximação de Poisson).", ESTAT));
    var controle = T.filter(function (t, i) { return /controle|sem regulador|testemunha/i.test(t.nome) || (doses[i] !== null && Number(String(doses[i]).replace(",", ".")) === 0); });
    saida.push(item("tratamentos", "Tratamento sem regulador (controle)", controle.length ? "ok" : "aviso",
      controle.length ? "Há controle (\"" + controle[0].nome + "\"): dá para medir o efeito do regulador." : "Sem tratamento sem regulador: o ensaio compara doses entre si, mas não mede o ganho de usar o regulador.", PRATICA));
    var meio = d.meio;
    if (meio) {
      saida.push(item("contexto", "pH do meio", isNaN(d.ph) ? "sem-dado" : d.ph >= 5.5 && d.ph <= 5.9 ? "ok" : "aviso",
        isNaN(d.ph) ? "O pH do meio não foi registrado na etapa Meio." : "pH " + f(d.ph) + " (meio " + meio.curto + "). " + (d.ph >= 5.5 && d.ph <= 5.9 ? "Na faixa usual de 5,5 a 5,9 antes da autoclave." : "Fora da faixa usual de 5,5 a 5,9: muda a firmeza do gel e a absorção de nutrientes."), PRATICA));
      var gel = d.gel, fxg = gel ? faixaDe(gel.id === "gelana" ? "micro.gelana" : "micro.agar") : null;
      var dose = gel ? Number(typeof gel.gL === "number" ? gel.gL : gel.valor) : NaN;
      saida.push(item("contexto", "Gelificante do meio", !gel ? "sem-dado" : fxg && !isNaN(dose) && (dose < fxg.tipico[0] || dose > fxg.tipico[1]) ? "aviso" : "ok",
        !gel ? "O meio não registra gelificante." : (gel.rotulo || "gelificante") + (isNaN(dose) ? "" : " " + f(dose) + " g/L") + (fxg ? ". Faixa usual: " + f(fxg.tipico[0]) + " a " + f(fxg.tipico[1]) + " g/L; gel mole aumenta a hiperidricidade." : "."),
        fxg && fxg.fontes ? { fichas: fxg.fontes } : PRATICA));
    }
    return saida;
  };

  /* ------------------------------------------------------------------ CIM */
  var cim = function (r, entrada) {
    var d = r.dados || {}, m = r.metricas || {}, saida = [], C = d.conc || [];
    if (!C.length) return saida;
    var razoes = [];
    for (var i = 0; i < C.length - 1; i++) razoes.push(C[i].c / C[i + 1].c);
    var base2 = razoes.every(function (x) { return Math.abs(x - 2) < 0.15; });
    saida.push(item("coerencia", "Série de diluições", base2 ? "ok" : "aviso",
      C.length + " concentrações, de " + f(C[C.length - 1].c) + " a " + f(C[0].c) + " " + (d.unidade || "µg/mL") + ". " +
      (base2 ? "Diluições de 2 em 2, como pede o método de referência." : "A série não é de 2 em 2: a CIM só pode ser lida nos degraus testados."), fichas("F103")));
    saida.push(item("coerencia", "Poço pulado", m.pulos ? "aviso" : "ok",
      m.pulos ? m.pulos + " réplica(s) com crescimento acima de um poço limpo: erro de pipetagem ou contaminação; a leitura dessa réplica é duvidosa." : "Nenhuma réplica cresce acima de um poço limpo.", fichas("F278")));
    saida.push(item("amostra", "Réplicas", m.nRep >= 3 ? "ok" : "aviso",
      m.nRep + " réplica(s). " + (m.nRep >= 3 ? "Com 3 ou mais, a mediana resiste a uma réplica fora." : "Com menos de 3, uma réplica fora muda a CIM."), fichas("F274")));
    saida.push(item("amostra", "Concordância das réplicas", m.concorda ? "ok" : "aviso",
      m.concorda ? "As réplicas ficam a até uma diluição da mediana, a variação esperada do método." : "As réplicas diferem mais de uma diluição: repetir antes de usar a CIM.", fichas("F274", "F276")));
    var inv = d.invalido || [];
    saida.push(item("tratamentos", "Controle de crescimento", inv.some(function (x) { return /crescimento/.test(x); }) ? "erro" : "ok",
      inv.some(function (x) { return /crescimento/.test(x); }) ? "Sem crescimento no controle (ou ausente): a ausência de crescimento nos poços não prova efeito do composto." : "Cresceu em todas as réplicas: o inóculo estava viável.", fichas("F103")));
    saida.push(item("tratamentos", "Controle de esterilidade", inv.some(function (x) { return /esterilidade/.test(x); }) ? "erro" : "ok",
      inv.some(function (x) { return /esterilidade/.test(x); }) ? "Turvo (ou ausente): o caldo estava contaminado e qualquer leitura é suspeita." : "Limpo: o caldo e a placa não estavam contaminados.", fichas("F103")));
    saida.push(item("tratamentos", "Cepa de controle de qualidade", d.ref ? "ok" : "sem-dado",
      d.ref ? "CIM de referência informada (" + f(d.ref) + " " + (d.unidade || "µg/mL") + "): dá para conferir se a corrida está dentro da faixa." : "Sem CIM da cepa de controle (ex.: ATCC 25922 ou 29213). Sem ela, não dá para dizer se a corrida em si estava calibrada.", fichas("F103", "F277")));
    saida.push(item("tratamentos", "Faixa testada", m.tudoAcima || m.tudoAbaixo ? "aviso" : "ok",
      m.tudoAcima ? "Cresceu até na maior concentração: a CIM está acima da faixa testada." : m.tudoAbaixo ? "Não cresceu nem na menor: a CIM está abaixo da faixa testada." : "A CIM caiu dentro da faixa, com concentrações dos dois lados.", null));
    saida.push(item("tratamentos", "Pontos de corte", m.temPontosCorte ? "ok" : "sem-dado",
      m.temPontosCorte ? "Pontos de corte informados: a CIM vira categoria (sensível, intermediário ou resistente)." : "Sem pontos de corte: a CIM é um número, sem categoria clínica. Para composto novo, comparar com antimicrobiano de referência no mesmo ensaio.", fichas("F177", "F280")));
    return saida;
  };

  /* ---------------------------------------------------------------- etanol */
  var etanol = function (r, entrada) {
    var d = r.dados || {}, m = r.metricas || {}, saida = [], t = d.t || [], S = d.S || [], P = d.P || [];
    if (!t.length) return saida;
    var emOrdem = t.every(function (x, i) { return i === 0 || x > t[i - 1]; });
    saida.push(item("coerencia", "Tempos em ordem", emOrdem ? "ok" : "erro", emOrdem ? t.length + " leituras, de " + f(t[0]) + " a " + f(t[t.length - 1]) + " h, em ordem crescente." : "Os tempos não estão em ordem crescente.", null));
    var sobe = 0; for (var i = 1; i < S.length; i++) if (S[i] > S[i - 1] * 1.03 + 0.5) sobe++;
    saida.push(item("coerencia", "Açúcar só diminui", sobe ? "aviso" : "ok", sobe ? "Em " + sobe + " leitura(s) o açúcar sobe: erro de amostragem, diluição ou análise." : "O açúcar cai ou se mantém de uma leitura para a outra.", PRATICA));
    var cai = 0; for (var j = 1; j < P.length; j++) if (P[j] < P[j - 1] * 0.97 - 0.5) cai++;
    saida.push(item("coerencia", "Etanol só aumenta", cai ? "aviso" : "ok", cai ? "Em " + cai + " leitura(s) o etanol cai: evaporação, perda na amostra ou erro de análise." : "O etanol sobe ou se mantém.", PRATICA));
    saida.push(item("coerencia", "Balanço de massa", m.efic > 1.02 ? "erro" : "ok",
      "Rendimento de " + f(m.rendimento) + " g/g contra o máximo teórico de " + f(d.TEO) + " g/g (" + pct(m.efic) + " de eficiência). " +
      (m.efic > 1.02 ? "Acima do teórico é impossível: conferir as análises de açúcar e de etanol." : "Dentro do possível."), fichas("F106", "F107")));
    var gaps = []; for (var k = 1; k < t.length; k++) gaps.push(t[k] - t[k - 1]);
    var maxGap = Math.max.apply(null, gaps), dur = t[t.length - 1] - t[0];
    saida.push(item("amostra", "Pontos da curva", t.length >= 6 ? "ok" : "aviso",
      t.length + " leituras. " + (t.length >= 6 ? "Suficiente para ver a fase rápida e o fim do consumo." : "Com menos de 6, a velocidade máxima e o fim da fermentação ficam pouco definidos."), ESTAT));
    saida.push(item("amostra", "Intervalo entre leituras", maxGap <= dur / 3 ? "ok" : "aviso",
      "Maior intervalo: " + f(maxGap) + " h em " + f(dur) + " h de fermentação. " + (maxGap <= dur / 3 ? "As leituras cobrem bem a curva." : "Um intervalo longo pode esconder quando o consumo parou."), ESTAT));
    saida.push(item("contexto", "Base em que o açúcar foi medido", d.baseAcucar ? "ok" : "sem-dado",
      d.baseAcucar ? "Açúcar medido como " + d.baseAcucar + ": rendimento teórico de " + f(d.TEO) + " g/g." : "A base do açúcar (ART em hexose ou sacarose) não foi registrada no meio: o app assume ART (" + f(d.TEO) + " g/g).", fichas("F106")));
    return saida;
  };

  var POR = { desinfestacao: desinfestacao, micropropagacao: micropropagacao, cim: cim, etanol: etanol };

  var verificar = function (proc, r, entrada) {
    if (!r || !r.ok) return null;
    entrada = entrada || {};
    var itens = (POR[proc] ? POR[proc](r, entrada) : []);
    // avisos do analisador que não viraram verificação própria (ex.: linha inválida em procedimento sem curadoria)
    var cobertos = { desinfestacao: ["LINHA_INVALIDA"], micropropagacao: ["LINHA_INVALIDA"], cim: ["POCO_PULADO", "REPLICAS_DISCORDANTES"], etanol: ["RENDIMENTO_IMPOSSIVEL"] }[proc] || [];
    (r.avisos || []).forEach(function (a) {
      if (ACHADOS.indexOf(a.codigo) >= 0 || cobertos.indexOf(a.codigo) >= 0) return;
      itens.push(item(/POUCOS|POUCAS/.test(a.codigo) ? "amostra" : "coerencia", a.mensagem.split(/[:.]/)[0], "aviso", a.mensagem, null));
    });
    itens = itens.concat(comuns(proc, r, entrada));
    var resumo = { ok: 0, aviso: 0, erro: 0, "sem-dado": 0 };
    itens.forEach(function (x) { resumo[x.situacao]++; });
    return { itens: itens, resumo: resumo, total: itens.length };
  };

  /* Os avisos que são achados (vão para a leitura do motor), separados dos de qualidade do dado. */
  var achados = function (avisos) { return (avisos || []).filter(function (a) { return ACHADOS.indexOf(a.codigo) >= 0; }); };

  BioInsight.curadoria = { verificar: verificar, achados: achados, nNecessario: nNecessario, GRUPOS: GRUPOS, ACHADOS: ACHADOS };
})();
