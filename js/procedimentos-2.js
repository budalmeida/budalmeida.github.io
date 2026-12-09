/* BioInsight — procedimentos de cultura vegetal, cultura de células animais,
   biologia molecular e microbiologia aplicada.
   Mesmo formato de js/procedimentos.js: analisar(texto, contexto, campos) devolve
   { ok, erros, avisos, titulo, resumo, tabela, grafico, conclusoes, limitacoes,
     confianca, metodo, pontos, decisoes }.
   Os limites numéricos (por exemplo, viabilidade de 90%) são padrões do app,
   editáveis nos campos; a fundamentação de cada POP fica nas fichas. */

var BioInsight = window.BioInsight || {};

(function () {
  var U = BioInsight.procUtil, f = function (x) { return BioInsight.fmt(x); };
  var numero = U.numero, linhas = U.linhas, sci = U.sci, protocolo = U.protocolo, apoiar = U.apoiar;
  var recusar = U.recusar, erro = U.erro, semAcento = U.semAcento, regressao = U.regressao, LIMITACAO_GERAL = U.LIMITACAO_GERAL;
  var pct = function (p) { return f(p * 100) + "%"; };
  var soma = function (a) { return a.reduce(function (s, x) { return s + x; }, 0); };
  var media = function (a) { return soma(a) / a.length; };
  var dp = function (a) { var m = media(a); return a.length > 1 ? Math.sqrt(soma(a.map(function (x) { return (x - m) * (x - m); })) / (a.length - 1)) : 0; };
  var selo = function (texto, bom) { return { selo: texto, classe: bom === true ? "bem" : bom === false ? "mal" : "razoavel" }; };
  var campo = function (v, padrao) { return v > 0 ? v : padrao; };

  /* Intervalo de Wilson para proporções: não sai de 0–100% com amostras pequenas. */
  var wilson = function (x, n) {
    if (!n) return [0, 1];
    var z = 1.96, p = x / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d;
    var m = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d;
    return [Math.max(0, c - m), Math.min(1, c + m)];
  };
  var faixa = function (ic) { return pct(ic[0]) + " a " + pct(ic[1]); };

  /* =====================================================================
     Desinfestação de explantes
     ===================================================================== */

  /* Agente, concentração e tempo lidos do nome do tratamento, como já se faz com a dose de BAP:
     "Etanol 70% 1 min + NaOCl 1% 15 min" → etanol 70% por 1 min, depois hipoclorito 1% por 15 min.
     As partes se separam por "+" ou " e "; o tempo vira minutos. A ordem dos agentes importa:
     o primeiro que casar vence (cloro gasoso antes de hipoclorito; cálcio antes de sódio). */
  var AGENTES_DESINF = [
    { id: "cloro-gasoso", nome: "cloro gasoso", re: /cloro gasoso|g[aá]s cloro|\bcl2\b/ },
    { id: "caocl", nome: "hipoclorito de cálcio", re: /ca\(ocl\)2|hipoclorito de c[aá]lcio/ },
    { id: "nadcc", nome: "dicloroisocianurato de sódio", re: /nadcc|dicloroisocianurato/ },
    { id: "naocl", nome: "hipoclorito de sódio", re: /naocl|naclo|hipoclorito|[aá]gua sanit[aá]ria|clorox|alvejante|bleach/ },
    { id: "hgcl2", nome: "cloreto de mercúrio", re: /hgcl|merc[uú]rio/ },
    { id: "h2o2", nome: "peróxido de hidrogênio", re: /h2o2|per[oó]xido/ },
    { id: "etanol", nome: "etanol", re: /etanol|[aá]lcool|ethanol/ },
    { id: "fungicida", nome: "fungicida", re: /fungicida|benomil|carbendazim|captan/ },
    { id: "surfactante", nome: "surfactante", re: /tween|triton|detergente|surfactante/ }
  ];
  var lerTratamento = function (nome) {
    var partes = [];
    String(nome || "").toLowerCase().split(/\s*\+\s*|\s+e\s+/).forEach(function (p) {
      var ag = AGENTES_DESINF.filter(function (a) { return a.re.test(p); })[0];
      if (!ag) return;
      var c = p.match(/(\d+(?:[.,]\d+)?)\s*%/), t = p.match(/(\d+(?:[.,]\d+)?)\s*(min|minutos?|h|horas?|s|seg|segundos?)\b/);
      var min = t ? numero(t[1]) * (/^h/.test(t[2]) ? 60 : /^s/.test(t[2]) ? 1 / 60 : 1) : null;
      partes.push({ agente: ag.id, nome: ag.nome, conc: c ? numero(c[1]) : null, min: min });
    });
    var de = function (id) { return partes.filter(function (x) { return x.agente === id; })[0] || null; };
    var cloro = de("naocl");
    // o que vem depois de " · " (o montador de tratamento escreve assim): agitação, enxágues e material
    var s = String(nome || "").toLowerCase(), rpm = s.match(/agita[çc][aã]o\D{0,12}?(\d+(?:[.,]\d+)?)\s*rpm/);
    var agitacao = /sem agita/.test(s) ? "sem" : rpm ? numero(rpm[1]) : /agita/.test(s) ? "com" : null;
    var enx = s.match(/(\d+)\s*enx[aá]gu/), mat = String(nome || "").match(/·\s*em\s+([^·]+)/);
    return { partes: partes, agentes: partes.filter(function (x) { return x.agente !== "surfactante"; }).map(function (x) { return x.nome; }).join(" + "),
      naocl: cloro ? cloro.conc : null, naoclMin: cloro ? cloro.min : null, etanol: !!de("etanol"),
      agitacao: agitacao, enxagues: enx ? parseInt(enx[1], 10) : null, material: mat ? mat[1].trim() : null };
  };

  var analisarDesinfestacao = function (texto, contexto, campos) {
    var avisos = [], T = [];
    linhas(texto).forEach(function (l) {
      var n = numero(l[1]), fu = numero(l[2]), ba = numero(l[3]), mo = numero(l[4]);
      if (isNaN(n)) return;
      fu = isNaN(fu) ? 0 : fu; ba = isNaN(ba) ? 0 : ba; mo = isNaN(mo) ? 0 : mo;
      if (n <= 0 || fu + ba + mo > n) { avisos.push({ codigo: "LINHA_INVALIDA", mensagem: "Linha ignorada (perdas somam mais que os explantes): " + l.join("; ") }); return; }
      var bons = n - fu - ba - mo;
      T.push({ nome: l[0], n: n, fu: fu, ba: ba, mo: mo, bons: bons, p: bons / n, ic: wilson(bons, n), lido: lerTratamento(l[0]) });
    });
    if (T.length < 2) return recusar([erro("POUCOS_TRATAMENTOS", "Informe ao menos dois tratamentos, um por linha: tratamento; explantes; contaminados por fungo; contaminados por bactéria; mortos ou oxidados.")], avisos);
    if (T.some(function (t) { return t.n < 20; })) avisos.push({ codigo: "POUCOS_EXPLANTES", mensagem: "Há tratamento com menos de 20 explantes: as porcentagens têm intervalo de confiança largo." });

    var ord = T.slice().sort(function (a, b) { return b.p - a.p; }), melhor = ord[0], seg = ord[1];
    var empate = seg.ic[1] >= melhor.ic[0];
    // bactéria que não cai com o tratamento mais forte: sinal de contaminação endofítica
    var porBact = T.slice().sort(function (a, b) { return a.ba / a.n - b.ba / b.n; });
    var fracaFu = T.reduce(function (m, t) { return t.fu / t.n > m.fu / m.n ? t : m; }), forteFu = T.reduce(function (m, t) { return t.fu / t.n < m.fu / m.n ? t : m; });
    var endofitica = porBact[0].ba / porBact[0].n >= 0.1 && porBact[0].ba / porBact[0].n >= 0.5 * (porBact[porBact.length - 1].ba / porBact[porBact.length - 1].n);
    var maisMorte = T.reduce(function (m, t) { return t.mo / t.n > m.mo / m.n ? t : m; });
    var fitotoxico = maisMorte.mo / maisMorte.n >= 0.2 && maisMorte.fu / maisMorte.n <= fracaFu.fu / fracaFu.n / 2;
    if (endofitica) avisos.push({ codigo: "BACTERIA_PERSISTENTE", mensagem: "A contaminação bacteriana fica em " + pct(porBact[0].ba / porBact[0].n) + " ou mais em todos os tratamentos: a desinfestação de superfície não está alcançando a fonte, provavelmente bactéria endofítica." });
    if (fitotoxico) avisos.push({ codigo: "FITOTOXICIDADE", mensagem: "\"" + maisMorte.nome + "\" controla fungo, mas mata " + pct(maisMorte.mo / maisMorte.n) + " dos explantes: o agente está agressivo demais para o tecido." });

    var meta = campo(campos.meta, 100), coletar = Math.ceil(meta / melhor.p);
    var operador = [
      protocolo("Antes de começar", "Capela de fluxo laminar", "padrao", "A contaminação que entra na manipulação não depende do tratamento e mascara a comparação.",
        "Ligar o fluxo 15 min antes, limpar a bancada com etanol 70% e conferir o indicador de pressão ou a data do teste do filtro.", "Fluxo ligado, bancada limpa e filtro dentro da validade.",
        "Iniciar a desinfestação.", "Não usar a capela: limpar de novo e chamar a manutenção se o indicador estiver fora.", "Filtro vencido: avisar o supervisor."),
      protocolo("Preparo", "Solução de hipoclorito", "padrao", "O cloro ativo cai com o tempo e com a luz; uma solução velha desinfesta menos do que o rótulo diz.",
        "Conferir a data de preparo da solução e o teor de cloro ativo do frasco de origem.", "Solução preparada no dia, a partir de produto com teor declarado.",
        "Usar a solução.", "Descartar e preparar solução nova.", ""),
      protocolo("Desinfestação", "Protocolo escolhido", "dado", "Comparação feita neste ensaio.",
        "Aplicar \"" + melhor.nome + "\" com agitação e tempo cronometrados, seguido de três enxágues em água estéril.", "Tempo cronometrado e três enxágues registrados.",
        "Inocular os explantes.", "Repetir com novo material: tempo fora do protocolo invalida a comparação.", ""),
      protocolo("Leitura", "Tipo de contaminação", endofitica ? "dado" : "padrao", "Fungo aparece em poucos dias na superfície; bactéria que surge tarde, na base do explante, costuma vir de dentro do tecido.",
        "Registrar aos 7 e aos 14 dias se a contaminação é fúngica ou bacteriana e onde começou.", "Registro feito para cada frasco contaminado.",
        "Descartar os contaminados em autoclave.", "Sem registro não há como separar falha de desinfestação de bactéria endofítica.", "Mais de 20% de bactéria tardia: avisar o supervisor."),
      protocolo("Tecido", "Oxidação fenólica", maisMorte.mo / maisMorte.n >= 0.15 ? "dado" : "padrao", "Explante que escurece libera fenóis oxidados que matam o tecido e escurecem o meio.",
        "Observar escurecimento do explante e do meio nas primeiras 48 h.", "Sem halo escuro no meio ao redor do explante.",
        "Manter o protocolo.", "Transferir para meio novo e incluir antioxidante (ácido ascórbico ou cítrico) ou carvão ativado; manter no escuro na primeira semana.", "")
    ];
    apoiar(operador, { "Capela de fluxo": ["planta.assepsia"], "Solução de hipoclorito": ["planta.desinfestacao"], "Protocolo escolhido": ["planta.desinfestacao"], "Tipo de contaminação": ["planta.endofitico"], "Oxidação fenólica": ["planta.oxidacao"] });

    var supervisor = {
      recomendacao: "\"" + melhor.nome + "\" deu " + pct(melhor.p) + " de explantes aproveitáveis (IC 95%: " + faixa(melhor.ic) + ")." +
        (empate ? " Não difere de \"" + seg.nome + "\" (" + pct(seg.p) + ") com este número de explantes: escolher o mais barato ou o menos agressivo." : " A diferença para o segundo colocado é maior que a incerteza."),
      blocos: [
        { titulo: "Diagnóstico das perdas", itens: [
          "Fungo: de " + pct(fracaFu.fu / fracaFu.n) + " (\"" + fracaFu.nome + "\") a " + pct(forteFu.fu / forteFu.n) + " (\"" + forteFu.nome + "\"). Responde ao agente: é contaminação de superfície.",
          "Bactéria: de " + pct(porBact[0].ba / porBact[0].n) + " a " + pct(porBact[porBact.length - 1].ba / porBact[porBact.length - 1].n) + (endofitica ? ". Quase não responde ao agente: indica origem interna." : ". Responde ao agente."),
          "Morte ou oxidação no tratamento mais agressivo: " + pct(maisMorte.mo / maisMorte.n) + (fitotoxico ? " — custo do tratamento maior que o benefício." : ".")
        ] }
      ].concat(endofitica ? [{ titulo: "O que mudar no experimento", apoio: ["planta.endofitico", "planta.planta-matriz"], itens: [
          "Aumentar o agente desinfestante não resolve bactéria endofítica e só aumenta a morte do tecido.",
          "Tratar as plantas-matrizes: cultivo em casa de vegetação, regas sem molhar a folha e pulverização prévia com fungicida ou bactericida.",
          "Usar explantes menores (ápice ou meristema), que carregam menos bactéria interna.",
          "Testar antibiótico ou biocida no meio, sempre com controle sem o produto, porque alguns são fitotóxicos."
        ] }] : []).concat([{ titulo: "Próximo procedimento", texto: "Com explantes limpos, a fase seguinte é a \"Taxa de multiplicação in vitro\", que define o regulador de crescimento e quantos subcultivos atingem a meta de mudas." }])
    };
    var direcao = {
      apoio: ["planta.desinfestacao"],
      decisao: "Adotar \"" + melhor.nome + "\" como padrão" + (endofitica ? " e investir no manejo das plantas-matrizes" : ""),
      condicao: "Para " + meta + " explantes limpos é preciso coletar cerca de " + coletar + " explantes com o protocolo escolhido, contra " + Math.ceil(meta / Math.max(0.01, ord[ord.length - 1].p)) + " com o pior." +
        (endofitica ? " A perda bacteriana não cai com nenhum tratamento; enquanto a origem não for tratada, ela é um custo fixo do laboratório." : ""),
      colunas: ["Tratamento", "Aproveitáveis", "Explantes a coletar para " + meta],
      impacto: ord.map(function (t) { return [t.nome, pct(t.p), String(Math.ceil(meta / Math.max(0.01, t.p)))]; }),
      riscos: ["Um único ensaio, com " + T[0].n + " explantes por tratamento.", "A contaminação endofítica pode aparecer depois de vários subcultivos; acompanhar até a fase de multiplicação.", "Resultado válido para esta espécie, este tecido e esta época de coleta."]
    };
    return {
      ok: true, erros: [], avisos: avisos, titulo: "Desinfestação de explantes",
      resumo: [["Melhor tratamento", melhor.nome], ["Aproveitáveis", pct(melhor.p)], ["IC 95%", faixa(melhor.ic)], ["Bactéria persistente", endofitica ? "sim" : "não"]],
      tabela: { cabecalho: ["Tratamento", "Explantes", "Fungo", "Bactéria", "Morte/oxidação", "Aproveitáveis (IC 95%)"],
        linhas: T.map(function (t) { return [t.nome, String(t.n), pct(t.fu / t.n), pct(t.ba / t.n), pct(t.mo / t.n), selo(pct(t.p) + " (" + faixa(t.ic) + ")", t === melhor ? true : t.ic[1] < melhor.ic[0] ? false : undefined)]; }) },
      grafico: null,
      conclusoes: [
        { titulo: "Tratamento escolhido", texto: "\"" + melhor.nome + "\" aproveita " + pct(melhor.p) + " dos explantes." + (empate ? " O segundo colocado está dentro da incerteza." : "") },
        { titulo: "Origem da contaminação", texto: endofitica ? "A contaminação bacteriana persiste em todos os tratamentos: o problema está no material vegetal, não na desinfestação." : "As contaminações caem com o tratamento: a desinfestação de superfície é a variável certa a ajustar." }
      ],
      limitacoes: ["As categorias de perda são tratadas como exclusivas: explante com fungo e bactéria deve ser registrado só em uma.", "Intervalo de confiança de Wilson para proporções, sem correção para comparações múltiplas.", LIMITACAO_GERAL],
      confianca: { nivel: T.every(function (t) { return t.n >= 30; }) && !empate ? "alta" : T.some(function (t) { return t.n < 20; }) ? "baixa" : "média",
        motivos: [T.length + " tratamentos", "mínimo de " + Math.min.apply(null, T.map(function (t) { return t.n; })) + " explantes por tratamento", empate ? "melhor e segundo empatados" : "melhor tratamento separado dos demais"] },
      metodo: "Proporção de explantes sem contaminação e sem morte por tratamento, com intervalo de Wilson; contaminação bacteriana que não cai com o agente é tratada como sinal de origem endofítica",
      pontos: T.length,
      // dados lidos, para a curadoria e a leitura do motor (fora das métricas: não mudam o contexto do juiz)
      dados: { tratamentos: T, ignoradas: avisos.filter(function (a) { return a.codigo === "LINHA_INVALIDA"; }).length },
      metricas: { melhorP: melhor.p, melhorIcInf: melhor.ic[0], empate: empate, endofitica: endofitica, fitotoxico: fitotoxico,
        oxidacaoMax: maisMorte.mo / maisMorte.n, fungoMax: fracaFu.fu / fracaFu.n, fungoMin: forteFu.fu / forteFu.n, bacteriaMin: porBact[0].ba / porBact[0].n,
        minExplantes: Math.min.apply(null, T.map(function (t) { return t.n; })), nTrat: T.length, coletar: coletar,
        // lidos do nome do melhor tratamento (null quando o nome não diz)
        agenteMelhor: melhor.lido.agentes || null, naoclMelhor: melhor.lido.naocl, tempoMelhor: melhor.lido.naoclMin, etanolMelhor: melhor.lido.etanol,
        naoclMax: (function () { var v = T.map(function (t) { return t.lido.naocl; }).filter(function (x) { return typeof x === "number"; }); return v.length ? Math.max.apply(null, v) : null; })() },
      decisoes: { generico: true, recusa: false, manchete: "\"" + melhor.nome + "\": " + pct(melhor.p) + " de explantes aproveitáveis" + (endofitica ? "; a bactéria vem de dentro do tecido." : "."), operador: operador, supervisor: supervisor, direcao: direcao }
    };
  };

  /* =====================================================================
     Taxa de multiplicação in vitro
     ===================================================================== */

  var analisarMultiplicacao = function (texto, contexto, campos) {
    var avisos = [], T = [];
    linhas(texto).forEach(function (l) {
      var n = numero(l[1]), b = numero(l[2]), h = numero(l[3]);
      if (isNaN(n) || isNaN(b)) return;
      h = isNaN(h) ? 0 : h;
      if (n <= 0 || b < 0 || h > b) { avisos.push({ codigo: "LINHA_INVALIDA", mensagem: "Linha ignorada: " + l.join("; ") }); return; }
      var util = b - h, taxa = util / n, ep = Math.sqrt(Math.max(util, 1)) / n;
      T.push({ nome: l[0], n: n, b: b, h: h, util: util, bruta: b / n, taxa: taxa, ic: [Math.max(0, taxa - 1.96 * ep), taxa + 1.96 * ep], hiper: b ? h / b : 0 });
    });
    if (T.length < 2) return recusar([erro("POUCOS_TRATAMENTOS", "Informe ao menos dois tratamentos: tratamento (ex.: BAP 1 mg/L); explantes; brotos totais; brotos hiperídricos.")], avisos);
    var LIM_HIPER = campo(campos.limiteHiper, 10) / 100;
    var ord = T.slice().sort(function (a, b) { return b.taxa - a.taxa; }), topo = ord[0];
    // entre os que empatam com o melhor, fica o de menor hiperidricidade
    var empatados = T.filter(function (t) { return t.ic[1] >= topo.ic[0] && t.taxa >= 0.9 * topo.taxa; });
    var escolha = empatados.slice().sort(function (a, b) { return a.hiper - b.hiper; })[0];
    var maisBrotos = T.reduce(function (m, t) { return t.bruta > m.bruta ? t : m; });
    T.forEach(function (t) { if (t.hiper > LIM_HIPER) avisos.push({ codigo: "HIPERIDRICIDADE", mensagem: "\"" + t.nome + "\": " + pct(t.hiper) + " dos brotos hiperídricos (vitrificados), acima do limite de " + pct(LIM_HIPER) + "." }); });

    var N0 = campo(campos.explantes, 10), meta = campo(campos.meta, 10000), dias = campo(campos.dias, 30), acl = campo(campos.aclimatizacao, 80) / 100, limSub = campo(campos.limiteSub, 8);
    var r = escolha.taxa, sub = r > 1 ? Math.ceil(Math.log(meta / (N0 * acl)) / Math.log(r)) : Infinity;
    var subBruto = maisBrotos.bruta > 1 ? Math.ceil(Math.log(meta / (N0 * acl)) / Math.log(maisBrotos.bruta)) : Infinity;
    var projecao = [];
    for (var k = 1; k <= Math.min(Math.max(sub, 3), 12); k++) projecao.push({ k: k, mudas: N0 * Math.pow(r, k) * acl });
    if (sub > limSub) avisos.push({ codigo: "SUBCULTIVOS_DEMAIS", mensagem: "A meta exige " + sub + " subcultivos, acima do limite de " + limSub + " adotado para reduzir o risco de variação somaclonal: começar com mais explantes." });
    var N0necessario = Math.ceil(meta / (acl * Math.pow(r, Math.min(sub, limSub))));
    var meioEsc = contexto.meio || null, phMeio = meioEsc && meioEsc.variaveis ? numero(meioEsc.variaveis.ph) : NaN;
    var gelMeio = meioEsc ? meioEsc.componentes.filter(function (c) { return c.classe === "gelificante"; })[0] : null;
    var gelNome = gelMeio && gelMeio.id === "gelana" ? "gelificante (gelana)" : "ágar";
    var phAlvo = meioEsc && !isNaN(phMeio) ? "pH " + f(phMeio) + " ± 0,1 (meio " + meioEsc.curto + ")." : meioEsc ? "pH do POP para o meio " + meioEsc.curto + "." : "pH de 5,7 a 5,8 (meio MS).";

    var operador = [
      protocolo("Preparo do meio", "Regulador de crescimento", "dado", "A concentração de citocinina decide quantos brotos saem e quantos ficam vitrificados.",
        "Conferir na ficha do lote de meio a concentração de " + escolha.nome + " e a pesagem do regulador.", "Concentração registrada igual à do POP e pesagem em balança verificada.",
        "Distribuir o meio.", "Não usar o lote: refazer o meio com nova pesagem.", ""),
      // meio e pH vêm da etapa Meio e substrato; sem ela, o MS de sempre
      protocolo("Preparo do meio", "pH e agente gelificante", "padrao", "pH fora da faixa muda a firmeza do gel e a disponibilidade de nutrientes.",
        "Medir o pH antes de adicionar o " + gelNome + " e autoclavar.", phAlvo,
        "Adicionar o " + gelNome + " e autoclavar.", "Ajustar com NaOH ou HCl diluídos e medir de novo.", ""),
      protocolo("Subcultivo", "Brotos hiperídricos", escolha.hiper > LIM_HIPER ? "dado" : "padrao", "Broto vitrificado não enraíza nem sobrevive à aclimatização; se for repicado, espalha o problema.",
        "Separar e contar os brotos translúcidos ou encharcados antes de repicar.", "No máximo " + pct(LIM_HIPER) + " dos brotos do frasco.",
        "Repicar só os brotos normais.", "Descartar os vitrificados e, no próximo lote, reduzir a citocinina ou usar tampa com troca gasosa.", "Mais de 20% em dois subcultivos: avisar o supervisor."),
      protocolo("Registro", "Número do subcultivo", "dado", "Muitos subcultivos aumentam o risco de variação somaclonal.",
        "Conferir na etiqueta o número do subcultivo do frasco.", "Até " + limSub + " subcultivos desde o explante inicial.",
        "Seguir a multiplicação.", "Não repicar mais: enviar para enraizamento ou descartar.", "")
    ];
    apoiar(operador, { "Regulador de crescimento": ["planta.citocinina", "medida.massa"], "pH e agente": ["planta.meio", "medida.ph"], "Brotos hiperídricos": ["planta.hiperidricidade"], "Número do subcultivo": ["planta.somaclonal"] });

    var supervisor = {
      recomendacao: "Usar \"" + escolha.nome + "\": " + f(escolha.taxa) + " brotos aproveitáveis por explante (IC 95%: " + f(escolha.ic[0]) + " a " + f(escolha.ic[1]) + "), com " + pct(escolha.hiper) + " de hiperidricidade." +
        (maisBrotos !== escolha ? " \"" + maisBrotos.nome + "\" dá mais brotos (" + f(maisBrotos.bruta) + " por explante), mas " + pct(maisBrotos.hiper) + " deles vitrificam: rende " + f(maisBrotos.taxa) + " aproveitáveis." : ""),
      tabela: { cabecalho: ["Subcultivo", "Mudas aclimatizadas previstas", "Dias acumulados"], linhas: projecao.map(function (p) { return [String(p.k), f(p.mudas), String(p.k * dias)]; }) },
      blocos: [
        { titulo: "Por que não o tratamento com mais brotos", apoio: ["planta.hiperidricidade", "planta.citocinina"], texto: "Excesso de citocinina aumenta a brotação e a hiperidricidade ao mesmo tempo. O que importa para a produção é o broto que enraíza e sobrevive à aclimatização." },
        { titulo: "O que mudar no experimento", itens: [
          "Testar concentrações intermediárias perto de \"" + escolha.nome + "\" para refinar o ótimo.",
          "Medir também enraizamento e sobrevivência na aclimatização: a taxa de " + pct(acl) + " usada na projeção é premissa.",
          "Registrar o número do subcultivo em todos os frascos."
        ] },
        { titulo: "Próximo procedimento", texto: "Se a contaminação reaparecer nos subcultivos, voltar à \"Desinfestação de explantes\". Para conferir a identidade clonal, \"Qualidade de DNA\" seguida de marcadores moleculares." }
      ]
    };
    var direcao = {
      apoio: ["planta.somaclonal"],
      decisao: sub <= limSub ? "Planejar a produção com " + sub + " subcultivos a partir de " + N0 + " explantes" : "Iniciar com " + N0necessario + " explantes para ficar dentro de " + limSub + " subcultivos",
      condicao: "Meta de " + f(meta) + " mudas com " + pct(acl) + " de sobrevivência na aclimatização. Com \"" + escolha.nome + "\" são " + (isFinite(sub) ? sub + " subcultivos (" + sub * dias + " dias)" : "subcultivos sem fim") +
        (isFinite(subBruto) && maisBrotos !== escolha ? ". Contando todos os brotos de \"" + maisBrotos.nome + "\" o plano pareceria ter " + subBruto + " subcultivos, mas " + pct(maisBrotos.hiper) + " desses brotos vitrificam e não chegam ao campo." : "."),
      colunas: ["Plano", "Subcultivos", "Prazo"],
      impacto: [["Com " + N0 + " explantes", isFinite(sub) ? String(sub) : "—", isFinite(sub) ? sub * dias + " dias" : "—"], ["Com " + N0necessario + " explantes", String(Math.min(sub, limSub)), Math.min(sub, limSub) * dias + " dias"]],
      riscos: ["Sobrevivência na aclimatização assumida (" + pct(acl) + ").", "A taxa de multiplicação costuma cair ao longo dos subcultivos; a projeção usa a taxa deste ensaio.", "Limite de " + limSub + " subcultivos adotado pelo app; conferir o recomendado para a espécie."]
    };
    return {
      ok: true, erros: [], avisos: avisos, titulo: "Taxa de multiplicação in vitro",
      resumo: [["Tratamento indicado", escolha.nome], ["Brotos aproveitáveis por explante", f(escolha.taxa)], ["Hiperidricidade", pct(escolha.hiper)], ["Subcultivos até a meta", isFinite(sub) ? String(sub) : "—"]],
      tabela: { cabecalho: ["Tratamento", "Brotos por explante", "Hiperídricos", "Aproveitáveis por explante (IC 95%)"],
        linhas: T.map(function (t) { return [t.nome, f(t.bruta), selo(pct(t.hiper), t.hiper <= LIM_HIPER), selo(f(t.taxa) + " (" + f(t.ic[0]) + " a " + f(t.ic[1]) + ")", t === escolha ? true : t.ic[1] < topo.ic[0] ? false : undefined)]; }) },
      grafico: null,
      conclusoes: [
        { titulo: "Tratamento indicado", texto: "\"" + escolha.nome + "\" dá " + f(escolha.taxa) + " brotos aproveitáveis por explante." + (empatados.length > 1 ? " Empata com " + (empatados.length - 1) + " outro(s) tratamento(s); foi escolhido o de menor hiperidricidade." : "") },
        { titulo: "Plano de produção", texto: "De " + N0 + " explantes a " + f(meta) + " mudas: " + (isFinite(sub) ? sub + " subcultivos de " + dias + " dias." : "a taxa não passa de 1, não há multiplicação.") }
      ],
      limitacoes: ["Incerteza da taxa por aproximação de Poisson sobre a contagem de brotos.", "A projeção é geométrica e assume taxa constante.", LIMITACAO_GERAL],
      confianca: { nivel: T.every(function (t) { return t.n >= 20; }) ? "média" : "baixa", motivos: [T.length + " tratamentos", "sem dado de enraizamento e aclimatização"] },
      metodo: "Brotos aproveitáveis (totais menos hiperídricos) por explante, com IC de Poisson; entre tratamentos empatados com o melhor, fica o de menor hiperidricidade; projeção geométrica por subcultivo",
      pontos: T.length,
      dados: { tratamentos: T, ignoradas: avisos.filter(function (a) { return a.codigo === "LINHA_INVALIDA"; }).length, meio: meioEsc, ph: phMeio, gel: gelMeio },
      metricas: (function () {
        // dose lida do nome do tratamento ("BAP 1 mg/L"): a escolha no extremo da faixa sugere ótimo fora dela
        // outra citocinina (TDZ, meta-topolina, cinetina, zeatina): o número dela não é dose de BAP
        var dose = function (t) { if (/tdz|topolina|cinetina|zeatina/i.test(t.nome)) return NaN; var m = String(t.nome).match(/(\d+(?:[.,]\d+)?)/); return m ? numero(m[1]) : NaN; };
        var ds = T.map(dose).filter(function (x) { return !isNaN(x); }), de = dose(escolha);
        // doseEscolhida: a dose do tratamento indicado, a mesma que entra nas condições do ensaio (js/ensaio.js)
        return { taxa: escolha.taxa, hiper: escolha.hiper, hiperMax: Math.max.apply(null, T.map(function (t) { return t.hiper; })), limHiper: LIM_HIPER,
          doseEscolhida: isNaN(de) ? undefined : de,
          taxaMax: topo.taxa, sub: isFinite(sub) ? sub : 99, limSub: limSub, n0Necessario: N0necessario, maisBrotosVitrifica: maisBrotos !== escolha,
          nTrat: T.length, minExplantes: Math.min.apply(null, T.map(function (t) { return t.n; })), empatados: empatados.length,
          doseNoExtremo: ds.length === T.length && !isNaN(de) && (de === Math.max.apply(null, ds) || de === Math.min.apply(null, ds)) };
      })(),
      decisoes: { generico: true, recusa: false, manchete: "\"" + escolha.nome + "\" rende mais mudas" + (maisBrotos !== escolha ? " que \"" + maisBrotos.nome + "\", que dá mais brotos" : "") + ": meta em " + (isFinite(sub) ? sub + " subcultivos." : "—"), operador: operador, supervisor: supervisor, direcao: direcao }
    };
  };

  /* =====================================================================
     Teste de germinação
     ===================================================================== */

  var analisarGerminacao = function (texto, contexto, campos) {
    var avisos = [], dias = [], reps = null;
    linhas(texto).forEach(function (l) {
      var d = numero(l[0]); if (isNaN(d)) return;
      var v = l.slice(1).map(numero).filter(function (x) { return !isNaN(x); });
      if (!v.length) return;
      if (reps === null) reps = v.map(function () { return []; });
      if (v.length !== reps.length) { avisos.push({ codigo: "LINHA_INVALIDA", mensagem: "Linha com número de repetições diferente ignorada: " + l.join("; ") }); return; }
      dias.push(d); v.forEach(function (x, i) { reps[i].push(x); });
    });
    var n = campo(campos.sementes, 50);
    if (dias.length < 2 || !reps) return recusar([erro("POUCOS_DADOS", "Informe ao menos duas contagens: dia; germinadas acumuladas na repetição 1; repetição 2; ...")], avisos);
    for (var i = 1; i < dias.length; i++) if (!(dias[i] > dias[i - 1])) return recusar([erro("DIAS_FORA_DE_ORDEM", "Os dias devem estar em ordem crescente.")], avisos);
    var bad = reps.some(function (r) { return r.some(function (x, j) { return x > n || (j && x < r[j - 1]); }); });
    if (bad) return recusar([erro("CONTAGEM_INCOERENTE", "As contagens devem ser acumuladas (nunca diminuem) e não podem passar de " + n + " sementes por repetição.")], avisos);

    var finais = reps.map(function (r) { return r[r.length - 1]; }), totalG = soma(finais), totalN = n * reps.length;
    var p = totalG / totalN, ic = wilson(totalG, totalN);
    // tolerância entre repetições: amplitude esperada pelo acaso binomial (aproximação)
    var sd = Math.sqrt(n * p * (1 - p)), amplitude = Math.max.apply(null, finais) - Math.min.apply(null, finais), tolerancia = Math.ceil(3.5 * sd);
    var repsOk = amplitude <= tolerancia;
    if (!repsOk) avisos.push({ codigo: "REPETICOES_DISCREPANTES", mensagem: "Entre as repetições, a diferença de " + amplitude + " sementes passa da tolerância aproximada de " + tolerancia + ": repetir o teste antes de emitir o resultado." });
    // IVG (Maguire): soma de germinadas no dia / dia
    var novos = dias.map(function (d, j) { return media(reps.map(function (r) { return r[j] - (j ? r[j - 1] : 0); })); });
    var ivg = soma(novos.map(function (g, j) { return g / dias[j]; })), tmg = soma(novos.map(function (g, j) { return g * dias[j]; })) / soma(novos);
    var acum = dias.map(function (d, j) { return media(reps.map(function (r) { return r[j]; })) / n; });
    var t50 = null;
    for (var j = 0; j < acum.length; j++) if (acum[j] >= p / 2) { t50 = j === 0 ? dias[0] : dias[j - 1] + (dias[j] - dias[j - 1]) * (p / 2 - acum[j - 1]) / (acum[j] - acum[j - 1]); break; }
    var ultimoIncremento = acum[acum.length - 1] - acum[acum.length - 2];
    if (ultimoIncremento > 0.02) avisos.push({ codigo: "AINDA_GERMINANDO", mensagem: "Entre as duas últimas contagens a germinação subiu " + pct(ultimoIncremento) + ": o teste pode ter sido encerrado cedo." });

    var padrao = campo(campos.padrao, 80) / 100, veredito = ic[0] >= padrao ? "aprovado" : ic[1] < padrao ? "reprovado" : "limite";
    var alvo = campo(campos.alvo, 12), sementesM = alvo / p;
    var ROT = { aprovado: "Lote acima do padrão", reprovado: "Lote abaixo do padrão", limite: "Lote no limite do padrão" };

    var operador = [
      protocolo("Antes de semear", "Substrato e germinador", "padrao", "Temperatura e umidade fora do especificado mudam a germinação e a velocidade.",
        "Conferir a temperatura do germinador com termômetro de referência e a umidade do papel ou da areia.", "Temperatura dentro de ±1 °C da indicada para a espécie e substrato úmido sem lâmina de água.",
        "Semear.", "Ajustar o germinador ou trocar o substrato e conferir de novo.", ""),
      protocolo("Semeadura", "Amostra de trabalho", "padrao", "Repetições tiradas de uma amostra mal homogeneizada dão resultados diferentes entre si.",
        "Homogeneizar a amostra e contar as sementes de cada repetição ao acaso, sem escolher.", reps.length + " repetições de " + n + " sementes puras.",
        "Distribuir as sementes.", "Refazer a amostragem.", ""),
      protocolo("Contagens", "Critério de plântula normal", "padrao", "Só conta como germinada a plântula com as estruturas essenciais.",
        "Avaliar cada plântula pelo critério de normal e anormal da espécie.", "Anormais, mortas e duras registradas à parte.",
        "Registrar a contagem.", "Revisar com o supervisor as plântulas duvidosas.", ""),
      protocolo("Resultado", "Tolerância entre repetições", repsOk ? "padrao" : "dado", "Diferença grande entre repetições indica erro de amostragem ou de condução, não variação do lote.",
        "Comparar a maior e a menor repetição.", "Diferença de até " + tolerancia + " sementes (tolerância aproximada para " + pct(p) + ").",
        "Emitir o resultado.", "Repetir o teste com nova amostra.", "")
    ];
    apoiar(operador, { "Substrato e germinador": ["semente.germinacao", "enzima.temperatura"], "Amostra de trabalho": ["semente.germinacao"], "Critério de plântula": ["semente.germinacao"], "Tolerância entre": ["semente.germinacao", "estat.proporcao"] });

    var supervisor = {
      recomendacao: ROT[veredito] + ": " + pct(p) + " de germinação (IC 95%: " + faixa(ic) + ") contra o mínimo de " + pct(padrao) + ". IVG de " + f(ivg) + " e metade da germinação em " + (t50 === null ? "—" : f(t50) + " dias") + ".",
      blocos: [
        { titulo: "Vigor além da germinação", apoio: ["semente.vigor"], texto: "Dois lotes com a mesma germinação podem emergir em ritmos diferentes no campo. O índice de velocidade (IVG " + f(ivg) + ") e o tempo médio (" + f(tmg) + " dias) servem para comparar lotes; para decidir sobre vigor, fazer um teste de vigor (envelhecimento acelerado ou frio)." },
        { titulo: "Ajuste da semeadura", texto: "Para " + f(alvo) + " plantas por metro com " + pct(p) + " de germinação: " + f(sementesM) + " sementes por metro, antes de descontar perdas de campo." },
        { titulo: "Próximo procedimento", texto: "Se a germinação for baixa por contaminação das sementes, a \"Desinfestação de explantes\" ajuda a testar tratamentos de superfície." }
      ]
    };
    var direcao = {
      apoio: ["semente.germinacao"],
      decisao: veredito === "aprovado" ? "Liberar o lote para venda ou semeadura" : veredito === "reprovado" ? "Não comercializar o lote como semente" : "Repetir o teste antes de liberar",
      condicao: veredito === "limite" ? "O padrão de " + pct(padrao) + " está dentro da incerteza do resultado." : "A germinação medida e sua incerteza estão " + (veredito === "aprovado" ? "acima" : "abaixo") + " do padrão de " + pct(padrao) + ".",
      colunas: ["Indicador", "Medido", "Referência"],
      impacto: [["Germinação", pct(p), "≥ " + pct(padrao)], ["Limite inferior (IC 95%)", pct(ic[0]), "≥ " + pct(padrao)], ["Sementes por metro para " + f(alvo) + " plantas", f(sementesM), "—"]],
      riscos: ["Padrão mínimo " + (campos.padrao > 0 ? "informado" : "assumido em 80%") + ": conferir o da espécie e da categoria de semente na norma vigente.", "Germinação em laboratório supera a emergência no campo.", "Tolerância entre repetições calculada por aproximação binomial, não pela tabela oficial."]
    };
    var grafT = dias.slice(), grafY = acum.map(function (a) { return a * 100; });
    return {
      ok: true, erros: [], avisos: avisos, titulo: "Teste de germinação",
      resumo: [["Germinação", pct(p)], ["IC 95%", faixa(ic)], ["IVG", f(ivg)], ["Veredito", ROT[veredito]]],
      tabela: { cabecalho: ["Repetição", "Germinadas", "Germinação"], linhas: finais.map(function (g, k) { return ["R" + (k + 1), g + " de " + n, pct(g / n)]; }) },
      grafico: { titulo: "Germinação acumulada", unidade: "%", eixoX: "dias", cor: "#0b6b4f", medido: { t: grafT, y: grafY }, modelo: { t: grafT, y: grafY } },
      conclusoes: [
        { titulo: "Germinação do lote", texto: pct(p) + " (IC 95%: " + faixa(ic) + "), " + reps.length + " repetições de " + n + " sementes." },
        { titulo: "Velocidade", texto: "Metade da germinação final em " + (t50 === null ? "—" : f(t50) + " dias") + "; tempo médio de " + f(tmg) + " dias." }
      ],
      limitacoes: ["IVG calculado com a média das repetições.", "Tolerância entre repetições aproximada (3,5 desvios binomiais); a regra oficial usa tabela própria.", LIMITACAO_GERAL],
      confianca: { nivel: repsOk && ultimoIncremento <= 0.02 && totalN >= 200 ? "alta" : repsOk ? "média" : "baixa", motivos: [totalN + " sementes", repsOk ? "repetições coerentes" : "repetições discrepantes"] },
      metodo: "Proporção de germinadas com IC de Wilson; IVG de Maguire; T50 por interpolação linear da curva acumulada",
      pontos: dias.length,
      metricas: { germinacao: p, icInf: ic[0], icSup: ic[1], padrao: padrao, aprovado: veredito === "aprovado", reprovado: veredito === "reprovado", limite: veredito === "limite",
        repsOk: repsOk, ivg: ivg, tmg: tmg, t50: t50, aindaGerminando: ultimoIncremento > 0.02, totalSementes: totalN, sementesMetro: sementesM },
      decisoes: { generico: true, recusa: false, manchete: ROT[veredito] + ": " + pct(p) + " de germinação para um mínimo de " + pct(padrao) + ".", operador: operador, supervisor: supervisor, direcao: direcao }
    };
  };

  /* =====================================================================
     Contagem e viabilidade celular (câmara de Neubauer, azul de tripano)
     ===================================================================== */

  var analisarViabilidade = function (texto, contexto, campos) {
    var avisos = [], Q = [];
    linhas(texto).forEach(function (l) {
      var v = numero(l[1]), m = numero(l[2]);
      if (isNaN(v)) return;
      m = isNaN(m) ? 0 : m;
      if (v < 0 || m < 0) return;
      Q.push({ nome: l[0], v: v, m: m });
    });
    if (Q.length < 2) return recusar([erro("POUCOS_QUADRANTES", "Informe ao menos dois quadrantes grandes: quadrante; células vivas (não coradas); células mortas (azuis).")], avisos);
    var dil = campo(campos.diluicao, 2), vol = campo(campos.volume, 10), dens = campo(campos.densidade, 10000), area = campo(campos.area, 75), minViab = campo(campos.viabilidade, 90) / 100;
    var vivas = Q.map(function (q) { return q.v; }), totV = soma(vivas), totM = soma(Q.map(function (q) { return q.m; }));
    var conc = media(vivas) * dil * 1e4, viab = totV / (totV + totM), icV = wilson(totV, totV + totM);
    var cvContagem = 1 / Math.sqrt(Math.max(totV, 1)), mv = media(vivas), qui = soma(vivas.map(function (x) { return (x - mv) * (x - mv) / Math.max(mv, 1); }));
    var limiteQui = [0, 3.84, 5.99, 7.81, 9.49, 11.07, 12.59, 14.07, 15.51][Math.min(Q.length - 1, 8)];
    var desigual = qui > limiteQui;
    if (desigual) avisos.push({ codigo: "DISTRIBUICAO_DESIGUAL", mensagem: "As contagens entre quadrantes variam mais que o acaso: suspensão mal homogeneizada, grumos ou câmara mal preenchida." });
    if (totV < 100) avisos.push({ codigo: "POUCAS_CELULAS", mensagem: "Só " + totV + " células vivas contadas: incerteza de ±" + pct(1.96 * cvContagem) + ". Contar mais quadrantes ou concentrar a suspensão." });
    if (mv > 150) avisos.push({ codigo: "DENSO_DEMAIS", mensagem: "Mais de 150 células por quadrante: células se sobrepõem e a contagem subestima. Diluir mais." });
    var totalViaveis = conc * vol, volSemear = dens * area / conc, frascos = Math.floor(totalViaveis / (dens * area));
    var apta = viab >= minViab;

    var operador = [
      protocolo("Antes de contar", "Câmara e lamínula", "padrao", "Câmara suja ou lamínula mal assentada muda o volume sob o retículo.",
        "Limpar câmara e lamínula com etanol 70%, secar e assentar a lamínula até ver os anéis de Newton.", "Lamínula firme, sem bolha e sem transbordar para os canais.",
        "Carregar a amostra.", "Limpar e montar de novo.", ""),
      protocolo("Coloração", "Tempo com azul de tripano", "padrao", "Exposição longa ao corante faz células vivas começarem a se corar e reduz a viabilidade aparente.",
        "Misturar a suspensão com o tripano na proporção do POP e contar logo em seguida.", "Contagem iniciada em até 5 minutos.",
        "Contar.", "Preparar nova mistura.", ""),
      protocolo("Contagem", "Homogeneidade entre quadrantes", desigual ? "dado" : "padrao", desigual ? "Os quadrantes deste ensaio variaram mais que o acaso." : "Grumos e sedimentação concentram células em parte da câmara.",
        "Ressuspender com pipeta antes de carregar e contar os quatro quadrantes grandes.", "Diferença entre quadrantes compatível com o acaso (o app confere).",
        "Calcular a concentração.", "Desagregar a suspensão, carregar a câmara de novo e recontar.", ""),
      protocolo("Liberação", "Viabilidade mínima", "dado", "Células com viabilidade baixa demoram a aderir e dão crescimento irregular.",
        "Conferir a viabilidade calculada.", "Pelo menos " + pct(minViab) + ".",
        "Semear " + f(volSemear) + " mL por frasco de " + f(area) + " cm².", "Não semear para experimento; avisar o supervisor.", "")
    ];
    apoiar(operador, { "Câmara e lamínula": ["celula.hemocitometro"], "Tempo com azul": ["celula.tripano"], "Homogeneidade entre": ["celula.hemocitometro"], "Viabilidade mínima": ["celula.tripano", "celula.semeadura"] });

    var supervisor = {
      recomendacao: sci(conc) + " células vivas por mL, viabilidade de " + pct(viab) + " (IC 95%: " + faixa(icV) + "). " + (apta ? "Apta para semeadura." : "Abaixo do mínimo de " + pct(minViab) + ": investigar antes de semear."),
      blocos: [
        { titulo: "Plano de semeadura", apoio: ["celula.semeadura"], itens: [
          "Densidade alvo: " + sci(dens) + " células/cm² em frasco de " + f(area) + " cm².",
          "Volume de suspensão por frasco: " + f(volSemear) + " mL.",
          "Frascos possíveis com a suspensão atual: " + frascos + "."
        ] },
        apta ? { titulo: "Qualidade da contagem", texto: "Incerteza de contagem de ±" + pct(1.96 * cvContagem) + " com " + totV + " células vivas contadas." + (desigual ? " Distribuição desigual entre quadrantes: repetir a contagem." : "") }
          : { titulo: "Causas comuns de viabilidade baixa", apoio: ["celula.tripano", "celula.micoplasma"], itens: ["Tripsinização longa ou centrifugação forte.", "Cultura colhida depois da confluência.", "Contaminação, inclusive por micoplasma, que não turva o meio.", "Meio ou soro vencidos."] },
        { titulo: "Próximo procedimento", texto: "Registrar semeadas e colhidas em cada passagem e usar \"Tempo de duplicação e passagens\" para saber até quando a linhagem mantém o crescimento." }
      ]
    };
    var direcao = {
      apoio: ["celula.tripano"],
      decisao: apta ? "Liberar as células para o experimento ou para o banco" : "Não usar este lote em experimento nem congelar para banco",
      condicao: apta ? "Viabilidade acima do mínimo e " + frascos + " frascos possíveis." : "Congelar células com viabilidade baixa perpetua o problema no banco.",
      colunas: ["Indicador", "Medido", "Referência"],
      impacto: [["Viabilidade", pct(viab), "≥ " + pct(minViab)], ["Células vivas totais", sci(totalViaveis), "—"], ["Frascos de " + f(area) + " cm²", String(frascos), "—"]],
      riscos: ["O azul de tripano não detecta células em apoptose inicial com membrana íntegra.", "Viabilidade mínima " + (campos.viabilidade > 0 ? "informada" : "assumida em 90%") + ".", "Contagem manual tem variação entre operadores."]
    };
    return {
      ok: true, erros: [], avisos: avisos, titulo: "Contagem e viabilidade celular",
      resumo: [["Células vivas", sci(conc) + " /mL"], ["Viabilidade", pct(viab)], ["Volume por frasco", f(volSemear) + " mL"], ["Situação", apta ? "Apta" : "Abaixo do mínimo"]],
      tabela: { cabecalho: ["Quadrante", "Vivas", "Mortas", "Viabilidade"], linhas: Q.map(function (q) { return [q.nome, String(q.v), String(q.m), pct(q.v / Math.max(1, q.v + q.m))]; }) },
      grafico: null,
      conclusoes: [
        { titulo: "Concentração", texto: sci(conc) + " células vivas/mL (média de " + Q.length + " quadrantes × diluição " + f(dil) + " × 10⁴)." },
        { titulo: "Viabilidade", texto: pct(viab) + " das células excluem o corante." }
      ],
      limitacoes: ["Fator de 10⁴ válido para o quadrante grande da câmara de Neubauer (0,1 µL).", "Intervalo de confiança da viabilidade pelo método de Wilson.", LIMITACAO_GERAL],
      confianca: { nivel: totV >= 200 && !desigual ? "alta" : totV < 100 || desigual ? "baixa" : "média", motivos: [totV + " células vivas contadas", desigual ? "quadrantes desiguais" : "quadrantes coerentes"] },
      metodo: "Média de células vivas por quadrante grande × diluição × 10⁴; homogeneidade pelo teste de dispersão de Poisson (qui-quadrado)",
      pontos: Q.length,
      metricas: { viabilidade: viab, minViab: minViab, apta: apta, concentracao: conc, desigual: desigual, vivasContadas: totV, densoDemais: mv > 150, frascos: frascos },
      decisoes: { generico: true, recusa: false, manchete: (apta ? "Apta para semear: " : "Viabilidade baixa: ") + pct(viab) + " de viabilidade, " + f(volSemear) + " mL por frasco.", operador: operador, supervisor: supervisor, direcao: direcao }
    };
  };

  /* =====================================================================
     Tempo de duplicação e passagens
     ===================================================================== */

  var analisarDuplicacao = function (texto, contexto, campos) {
    var avisos = [], P = [];
    linhas(texto).forEach(function (l) {
      var p = numero(l[0]), s = numero(l[1]), c = numero(l[2]), h = numero(l[3]);
      if ([p, s, c, h].some(isNaN)) return;
      if (s <= 0 || c <= 0 || h <= 0) return;
      var pd = Math.log(c / s) / Math.LN2;
      P.push({ p: p, s: s, c: c, h: h, pd: pd, pdt: pd > 0 ? h / pd : Infinity });
    });
    if (P.length < 3) return recusar([erro("POUCAS_PASSAGENS", "Informe ao menos três passagens: passagem; células semeadas; células colhidas; horas em cultura.")], avisos);
    if (P.some(function (x) { return x.pd <= 0; })) avisos.push({ codigo: "SEM_CRESCIMENTO", mensagem: "Há passagem em que as células não aumentaram: tempo de duplicação indefinido nessa passagem." });
    var acum = 0; P.forEach(function (x) { acum += Math.max(0, x.pd); x.acum = acum; });
    var base = media(P.slice(0, 3).map(function (x) { return x.pdt; })), fator = campo(campos.fator, 1.5);
    var lenta = P.filter(function (x) { return x.pdt > fator * base; })[0] || null;
    var ult = P[P.length - 1], ultimaBoa = lenta ? P[P.indexOf(lenta) - 1] : ult;
    var reg = regressao(P.map(function (x) { return x.p; }), P.map(function (x) { return isFinite(x.pdt) ? x.pdt : 1000; }));
    if (lenta) avisos.push({ codigo: "CRESCIMENTO_DESACELERA", mensagem: "Na passagem " + lenta.p + " o tempo de duplicação (" + f(lenta.pdt) + " h) passou de " + f(fator) + "× o das primeiras passagens (" + f(base) + " h)." });
    var alvo = campo(campos.alvo, 1e8), atual = ult.c, pdMedio = media(P.slice(-3).map(function (x) { return Math.max(0.01, x.pd); }));
    var dupNec = Math.max(0, Math.log(alvo / atual) / Math.LN2), passNec = Math.ceil(dupNec / pdMedio);

    var operador = [
      protocolo("Cada passagem", "Confluência na colheita", "padrao", "Colher depois da confluência freia o crescimento e seleciona células diferentes.",
        "Observar ao microscópio a ocupação do frasco antes de tripsinizar.", "Entre 70% e 90% de confluência (ou o indicado para a linhagem).",
        "Tripsinizar e contar.", "Antes de 70%: esperar. Acima de 90%: colher já e registrar o desvio.", ""),
      protocolo("Cada passagem", "Contagem de semeadas e colhidas", "padrao", "O tempo de duplicação depende das duas contagens; erro numa delas vira erro no cálculo.",
        "Contar as células semeadas e as colhidas com o mesmo método e registrar com a hora.", "As duas contagens e as horas registradas na ficha da passagem.",
        "Registrar a passagem.", "Sem contagem, a passagem não entra no cálculo.", ""),
      protocolo("Rotina", "Teste de micoplasma", "padrao", "Micoplasma não turva o meio e reduz o crescimento aos poucos.",
        "Conferir a data do último teste de micoplasma do lote.", "Teste negativo há menos de um mês (ou conforme o POP do banco).",
        "Seguir a expansão.", "Isolar os frascos e testar antes de nova passagem.", "Teste positivo: avisar o supervisor e descartar o lote."),
      protocolo("Limite", "Passagem máxima", lenta ? "dado" : "padrao", lenta ? "Neste lote o crescimento desacelerou na passagem " + lenta.p + "." : "Com o número de passagens, linhagens primárias perdem capacidade de dividir.",
        "Conferir o número da passagem na etiqueta.", "Até a passagem " + ultimaBoa.p + " para experimentos.",
        "Usar as células.", "Não usar em experimento; descongelar um frasco de passagem menor.", "")
    ];
    apoiar(operador, { "Confluência na": ["celula.semeadura"], "Contagem de semeadas": ["celula.duplicacao", "celula.hemocitometro"], "Teste de micoplasma": ["celula.micoplasma"], "Passagem máxima": ["celula.senescencia"] });

    var supervisor = {
      recomendacao: "Tempo de duplicação de " + f(base) + " h nas primeiras passagens" + (lenta ? ", subindo para " + f(lenta.pdt) + " h na passagem " + lenta.p + ". Usar até a passagem " + ultimaBoa.p + "." : "; sem desaceleração até a passagem " + ult.p + ".") +
        " Duplicações acumuladas: " + f(ult.acum) + ".",
      blocos: [
        { titulo: "Tendência", apoio: ["celula.duplicacao"], texto: "O tempo de duplicação muda " + f(reg.b) + " h por passagem (R² " + BioInsight.fmtR2(reg.r2) + ")." },
        { titulo: "Plano de expansão", texto: "Para chegar a " + sci(alvo) + " células a partir das " + sci(atual) + " atuais: " + f(dupNec) + " duplicações, cerca de " + passNec + " passagem(ns) no ritmo das últimas três." +
          (lenta && ult.p + passNec > ultimaBoa.p ? " Isso ultrapassa a passagem limite: expandir a partir de um frasco de passagem menor do banco." : "") },
        { titulo: "Se o crescimento desacelerou", apoio: ["celula.senescencia", "celula.micoplasma"], itens: ["Testar micoplasma.", "Conferir lote de soro e de meio.", "Para células primárias, é o esperado: senescência replicativa. Congelar mais frascos de passagens baixas."] }
      ]
    };
    var direcao = {
      apoio: ["celula.senescencia"],
      decisao: lenta ? "Fixar a passagem " + ultimaBoa.p + " como limite e ampliar o banco de passagens baixas" : "Manter o plano de expansão atual",
      condicao: lenta ? "Depois da passagem " + ultimaBoa.p + " cada passagem rende menos células e as células podem mudar de comportamento: resultados de experimentos deixam de ser comparáveis." : "O crescimento está estável nas passagens registradas.",
      colunas: ["Passagem", "Tempo de duplicação", "Duplicações acumuladas"],
      impacto: P.map(function (x) { return ["P" + x.p, isFinite(x.pdt) ? f(x.pdt) + " h" : "—", f(x.acum)]; }),
      riscos: ["Duplicações calculadas pelas células colhidas, sem descontar as que não aderiram.", "Limite de desaceleração de " + f(fator) + "× adotado pelo app.", "Um único lote acompanhado."]
    };
    return {
      ok: true, erros: [], avisos: avisos, titulo: "Tempo de duplicação e passagens",
      resumo: [["Duplicação inicial", f(base) + " h"], ["Última passagem", "P" + ult.p + " (" + (isFinite(ult.pdt) ? f(ult.pdt) + " h" : "—") + ")"], ["Duplicações acumuladas", f(ult.acum)], ["Passagem limite", "P" + ultimaBoa.p]],
      tabela: { cabecalho: ["Passagem", "Semeadas", "Colhidas", "Duplicações", "Tempo de duplicação"], linhas: P.map(function (x) { return ["P" + x.p, sci(x.s), sci(x.c), f(x.pd), selo(isFinite(x.pdt) ? f(x.pdt) + " h" : "—", !(x.pdt > fator * base))]; }) },
      grafico: { titulo: "Tempo de duplicação por passagem", unidade: "h", eixoX: "passagem", cor: "#0b6b4f",
        medido: { t: P.map(function (x) { return x.p; }), y: P.map(function (x) { return isFinite(x.pdt) ? x.pdt : 0; }) },
        modelo: { t: [P[0].p, ult.p], y: [reg.a + reg.b * P[0].p, reg.a + reg.b * ult.p] } },
      conclusoes: [
        { titulo: "Ritmo de crescimento", texto: "Duplicação a cada " + f(base) + " h nas primeiras passagens." },
        { titulo: "Envelhecimento da cultura", texto: lenta ? "Desaceleração a partir da passagem " + lenta.p + "." : "Sem desaceleração nas passagens medidas." }
      ],
      limitacoes: ["PD = log2(colhidas/semeadas); tempo de duplicação = horas / PD.", "Tendência por regressão linear simples.", LIMITACAO_GERAL],
      confianca: { nivel: P.length >= 5 ? "média" : "baixa", motivos: [P.length + " passagens", "sem réplica de frascos"] },
      metodo: "Duplicações populacionais por passagem e acumuladas; desaceleração quando o tempo de duplicação passa de " + f(fator) + "× a média das três primeiras passagens",
      pontos: P.length,
      metricas: { pdtBase: base, desacelera: !!lenta, passagemLimite: ultimaBoa.p, ultimaPassagem: ult.p, tendencia: reg.b, semCrescimento: P.some(function (x) { return x.pd <= 0; }),
        passagensNecessarias: passNec, ultrapassaLimite: !!lenta && ult.p + passNec > ultimaBoa.p, nPassagens: P.length, duplicacoes: ult.acum },
      decisoes: { generico: true, recusa: false, manchete: lenta ? "Crescimento desacelera na P" + lenta.p + ": usar até a P" + ultimaBoa.p + "." : "Crescimento estável até a P" + ult.p + ".", operador: operador, supervisor: supervisor, direcao: direcao }
    };
  };

  /* =====================================================================
     Qualidade de DNA e RNA por espectrofotometria
     ===================================================================== */

  var analisarAcidos = function (texto, contexto, campos) {
    var avisos = [], A = [];
    var rna = semAcento(campos.tipo || "DNA").indexOf("rna") >= 0, fatorC = rna ? 40 : 50, alvo280 = rna ? 2.0 : 1.8;
    var dil = campo(campos.diluicao, 1), massa = campo(campos.massa, 50);
    linhas(texto).forEach(function (l) {
      var a260 = numero(l[1]), a280 = numero(l[2]), a230 = numero(l[3]);
      if (isNaN(a260) || isNaN(a280)) return;
      if (a260 <= 0 || a280 <= 0) { avisos.push({ codigo: "LEITURA_INVALIDA", mensagem: "Amostra ignorada (absorbância não positiva): " + l[0] }); return; }
      var r1 = a260 / a280, r2 = a230 > 0 ? a260 / a230 : null, conc = a260 * fatorC * dil;
      var prob = [];
      if (a260 < 0.1) prob.push("baixa");
      if (r1 < alvo280 - 0.15) prob.push("proteina");
      if (r1 > alvo280 + 0.25) prob.push("razao-alta");
      if (r2 !== null && r2 < 1.8) prob.push("sal");
      var sit = prob.indexOf("baixa") >= 0 ? "requantificar" : prob.length ? "repurificar" : "apta";
      A.push({ nome: l[0], a260: a260, r1: r1, r2: r2, conc: conc, prob: prob, sit: sit, vol: massa / conc });
    });
    if (!A.length) return recusar([erro("SEM_AMOSTRAS", "Informe uma amostra por linha: amostra; A260; A280; A230 (opcional).")], avisos);
    var aptas = A.filter(function (a) { return a.sit === "apta"; }), repur = A.filter(function (a) { return a.sit === "repurificar"; }), req = A.filter(function (a) { return a.sit === "requantificar"; });
    var temSal = A.some(function (a) { return a.prob.indexOf("sal") >= 0; }), temProt = A.some(function (a) { return a.prob.indexOf("proteina") >= 0; });
    var SIT = { apta: "apta", repurificar: "repurificar", requantificar: "requantificar" };
    var DESC = { baixa: "A260 abaixo de 0,1", proteina: "260/280 baixa", "razao-alta": "260/280 alta", sal: "260/230 baixa" };

    var operador = [
      protocolo("Antes de ler", "Branco do espectrofotômetro", "padrao", "O branco precisa ser o mesmo tampão em que o ácido nucleico está.",
        "Zerar com o tampão de eluição usado na extração.", "Leitura do branco em zero e pedestal ou cubeta limpos.",
        "Ler as amostras.", "Limpar, trocar o branco e zerar de novo.", ""),
      protocolo("Leitura", "Faixa confiável de absorbância", req.length ? "dado" : "padrao", "Abaixo de A260 de 0,1 o ruído do aparelho pesa nas razões.",
        "Conferir a A260 de cada amostra.", "A260 de pelo menos 0,1.",
        "Usar as razões de pureza.", "Concentrar a amostra ou quantificar por fluorescência.", ""),
      protocolo("Pureza", "Razão 260/280", temProt ? "dado" : "padrao", "Valor baixo indica proteína ou fenol residual.",
        "Calcular A260/A280.", "Próxima de " + f(alvo280) + " (" + (rna ? "RNA" : "DNA") + ").",
        "Seguir.", "Refazer a etapa de clorofórmio ou de proteinase e reprecipitar.", ""),
      protocolo("Pureza", "Razão 260/230", temSal ? "dado" : "padrao", "Valor baixo indica sal caotrópico, carboidrato ou fenol, que inibem a PCR.",
        "Calcular A260/A230.", "Entre 1,8 e 2,2.",
        "Liberar a amostra.", "Lavar de novo com etanol 70% e secar bem; em plantas, usar protocolo com CTAB ou PVP para polissacarídeos e fenóis.", "")
    ];
    apoiar(operador, { "Branco do espectrofotômetro": ["do.branco", "dna.espectro"], "Faixa confiável": ["dna.espectro"], "Razão 260/280": ["dna.pureza"], "Razão 260/230": ["dna.pureza", "dna.planta"] });

    var supervisor = {
      recomendacao: aptas.length + " de " + A.length + " amostra(s) aptas. " + (repur.length ? repur.length + " para repurificar. " : "") + (req.length ? req.length + " com leitura baixa demais para confiar." : ""),
      tabela: { cabecalho: ["Amostra", "Concentração", "Volume para " + f(massa) + " ng"], linhas: aptas.map(function (a) { return [a.nome, f(a.conc) + " ng/µL", f(a.vol) + " µL"]; }) },
      blocos: [
        temSal ? { titulo: "260/230 baixa", apoio: ["dna.planta"], texto: "Em tecido vegetal, polissacarídeos e fenóis são a causa mais comum. Ajustar a extração (CTAB, PVP, lavagem extra) antes de repetir; diluir o DNA na PCR é uma saída temporária." } : null,
        { titulo: "Quando confirmar por outro método", apoio: ["dna.espectro"], texto: "A absorbância soma DNA, RNA e nucleotídeos livres. Para baixas concentrações ou para normalizar bibliotecas, quantificar por fluorescência." },
        { titulo: "Próximo procedimento", texto: "Amostras aptas seguem para a \"Curva padrão de qPCR\", que confirma se há inibição na reação." }
      ].filter(Boolean)
    };
    var direcao = {
      apoio: ["dna.pureza"],
      decisao: aptas.length === A.length ? "Liberar o lote de amostras" : aptas.length / A.length >= 0.75 ? "Liberar as aptas e refazer as demais" : "Revisar o protocolo de extração antes do próximo lote",
      condicao: pct(aptas.length / A.length) + " de aproveitamento neste lote." + (aptas.length / A.length < 0.75 ? " Aproveitamento baixo de forma repetida custa mais que uma revisão do método." : ""),
      colunas: ["Situação", "Amostras", "Fração"],
      impacto: [["Aptas", String(aptas.length), pct(aptas.length / A.length)], ["Repurificar", String(repur.length), pct(repur.length / A.length)], ["Requantificar", String(req.length), pct(req.length / A.length)]],
      riscos: ["Razões de pureza não detectam DNA degradado: conferir integridade em gel.", "Fator de " + fatorC + " ng/µL por unidade de A260 para " + (rna ? "RNA" : "DNA dupla fita") + ".", "Limites de razão adotados pelo app; o kit de extração pode indicar outros."]
    };
    return {
      ok: true, erros: [], avisos: avisos, titulo: "Qualidade de " + (rna ? "RNA" : "DNA"),
      resumo: [["Amostras", String(A.length)], ["Aptas", String(aptas.length)], ["Repurificar", String(repur.length)], ["Requantificar", String(req.length)]],
      tabela: { cabecalho: ["Amostra", "Concentração", "260/280", "260/230", "Situação"],
        linhas: A.map(function (a) { return [a.nome, f(a.conc) + " ng/µL", f(a.r1), a.r2 === null ? "—" : f(a.r2), selo(SIT[a.sit] + (a.prob.length ? " (" + a.prob.map(function (p) { return DESC[p]; }).join(", ") + ")" : ""), a.sit === "apta")]; }) },
      grafico: null,
      conclusoes: [{ titulo: "Aproveitamento", texto: aptas.length + " de " + A.length + " amostras com concentração e pureza adequadas." },
        { titulo: "Contaminante principal", texto: temSal ? "Sal, carboidrato ou fenol (260/230 baixa)." : temProt ? "Proteína ou fenol (260/280 baixa)." : "Nenhum contaminante indicado pelas razões." }],
      limitacoes: ["Concentração = A260 × " + fatorC + " × diluição, caminho óptico de 1 cm.", LIMITACAO_GERAL],
      confianca: { nivel: req.length ? "média" : "alta", motivos: [A.length + " amostras", req.length ? "há leituras abaixo de 0,1" : "leituras na faixa confiável"] },
      metodo: "Lei de Beer com fator de " + fatorC + " ng/µL por A260; pureza por A260/A280 e A260/A230",
      pontos: A.length,
      metricas: { nAmostras: A.length, fracaoAptas: aptas.length / A.length, repurificar: repur.length, requantificar: req.length, temSal: temSal, temProteina: temProt,
        razaoAlta: A.some(function (a) { return a.prob.indexOf("razao-alta") >= 0; }), rna: rna },
      decisoes: { generico: true, recusa: false, manchete: aptas.length + " de " + A.length + " amostras aptas" + (temSal ? "; a principal contaminação é de sal ou polissacarídeo." : "."), operador: operador, supervisor: supervisor, direcao: direcao }
    };
  };

  /* =====================================================================
     Curva padrão de qPCR
     ===================================================================== */

  var analisarQpcr = function (texto, contexto, campos) {
    var avisos = [], P = [], ntc = [], amostras = [];
    var cts = function (l) { return l.slice(1).map(function (c) { var x = numero(c); return isNaN(x) ? null : x; }); };
    linhas(texto).forEach(function (l) {
      var q = numero(l[0]), r = semAcento(l[0]);
      if (!isNaN(q) && q > 0) { var v = cts(l).filter(function (x) { return x !== null; }); if (v.length) P.push({ q: q, lq: Math.log10(q), ct: v, m: media(v), sd: dp(v), falhas: l.length - 1 - v.length }); }
      else if (/^(ntc|branco|controle negativo|sem template)/.test(r)) ntc = ntc.concat(cts(l));
      else if (l.length > 1) { var w = cts(l).filter(function (x) { return x !== null; }); if (w.length) amostras.push({ nome: l[0], m: media(w), sd: dp(w), ct: w }); }
    });
    if (P.length < 4) return recusar([erro("POUCOS_PADROES", "Informe ao menos 4 pontos da curva padrão: quantidade (cópias ou ng); Ct da réplica 1; réplica 2; ... — e, se houver, linhas \"NTC; ...\" e \"nome da amostra; Ct; ...\".")], avisos);
    P.sort(function (a, b) { return b.q - a.q; });
    var r = regressao(P.map(function (p) { return p.lq; }), P.map(function (p) { return p.m; }));
    var E = Math.pow(10, -1 / r.b) - 1, eMin = campo(campos.eMin, 90) / 100, eMax = campo(campos.eMax, 110) / 100, r2Min = campo(campos.r2Min, 0.98), sdMax = campo(campos.sdMax, 0.3);
    var eficOk = E >= eMin && E <= eMax, r2Ok = r.r2 >= r2Min;
    var dispersos = P.filter(function (p) { return p.sd > sdMax; });
    if (dispersos.length) avisos.push({ codigo: "REPLICAS_DISPERSAS", mensagem: "Desvio entre réplicas acima de " + f(sdMax) + " ciclo em " + dispersos.map(function (p) { return sci(p.q); }).join(", ") + ": pipetagem ou limite de detecção." });
    var ntcDet = ntc.filter(function (x) { return x !== null; }), ctMaior = Math.max.apply(null, P.map(function (p) { return p.m; }));
    var ntcRisco = ntcDet.some(function (x) { return x < ctMaior + 5; });
    if (!ntc.length) avisos.push({ codigo: "SEM_NTC", mensagem: "Nenhum controle sem template (NTC) informado: não há como excluir contaminação ou dímero de primer." });
    else if (ntcDet.length) avisos.push({ codigo: "NTC_AMPLIFICOU", mensagem: "O NTC amplificou em " + ntcDet.length + " de " + ntc.length + " poços (Ct " + ntcDet.map(f).join(", ") + ")" + (ntcRisco ? ", a menos de 5 ciclos do padrão mais diluído: contaminação compromete os pontos baixos." : ". Conferir a curva de dissociação.") });
    var lqMin = P[P.length - 1].lq, lqMax = P[0].lq;
    amostras.forEach(function (a) { a.lq = (a.m - r.a) / r.b; a.q = Math.pow(10, a.lq); a.fora = a.lq < lqMin - 0.05 || a.lq > lqMax + 0.05; });
    var curvaOk = eficOk && r2Ok && !ntcRisco;

    var operador = [
      protocolo("Antes de montar", "Área limpa e separação de etapas", ntcDet.length ? "dado" : "padrao", "Produto de PCR no ambiente contamina as reações seguintes e aparece no NTC.",
        "Montar a reação em área separada da área de análise de produto, com pipetas e ponteiras com filtro próprias.", "Reagentes e pipetas de pré-PCR sem contato com produto amplificado.",
        "Montar a placa.", "Limpar a área com hipoclorito diluído e trocar alíquotas de reagentes.", "NTC positivo em duas corridas: avisar o supervisor."),
      protocolo("Montagem", "Diluição seriada dos padrões", dispersos.length ? "dado" : "padrao", "Cada erro de diluição desloca um ponto da curva e muda a eficiência calculada.",
        "Preparar a série de diluições com ponteira nova e mistura completa a cada passo.", "Diluições registradas e réplicas com desvio de até " + f(sdMax) + " ciclo.",
        "Usar a curva.", "Preparar nova série a partir do estoque.", ""),
      protocolo("Controles", "NTC em toda corrida", "padrao", "Sem NTC não se separa amplificação real de contaminação ou dímero de primer.",
        "Incluir pelo menos dois poços com água no lugar do template.", "NTC sem amplificação ou com Ct a mais de 5 ciclos do padrão mais diluído.",
        "Aceitar a corrida.", "Rejeitar os resultados próximos do limite e repetir.", ""),
      protocolo("Aceite", "Eficiência e linearidade", "dado", "Eficiência fora da faixa indica inibição, primer ruim ou erro de diluição.",
        "Conferir eficiência e R² da curva.", "Eficiência de " + pct(eMin) + " a " + pct(eMax) + " e R² de pelo menos " + f(r2Min) + ".",
        "Quantificar as amostras.", "Não quantificar: revisar primers, diluições e inibidores.", "")
    ];
    apoiar(operador, { "Área limpa": ["pcr.contaminacao"], "Diluição seriada": ["pcr.eficiencia"], "NTC em toda": ["pcr.contaminacao", "pcr.miqe"], "Eficiência e": ["pcr.eficiencia", "pcr.miqe"] });

    var supervisor = {
      recomendacao: "Eficiência de " + pct(E) + " (inclinação " + f(r.b) + ") e R² de " + BioInsight.fmtR2(r.r2) + ". " + (curvaOk ? "Curva aceita." : "Curva não aceita: " + [!eficOk ? "eficiência fora da faixa" : "", !r2Ok ? "linearidade baixa" : "", ntcRisco ? "NTC próximo dos padrões" : ""].filter(Boolean).join(", ") + "."),
      tabela: amostras.length ? { cabecalho: ["Amostra", "Ct médio", "Quantidade estimada", "Situação"], linhas: amostras.map(function (a) { return [a.nome, f(a.m), sci(a.q), selo(a.fora ? "fora da curva" : curvaOk ? "quantificada" : "curva não aceita", !a.fora && curvaOk)]; }) } : undefined,
      blocos: [
        { titulo: "Faixa dinâmica", apoio: ["pcr.eficiencia"], texto: "De " + sci(P[P.length - 1].q) + " a " + sci(P[0].q) + " (" + f(lqMax - lqMin) + " logs). Amostra fora dessa faixa é extrapolação: diluir as concentradas e repetir as diluídas com mais template." },
        E < eMin ? { titulo: "Eficiência baixa", apoio: ["pcr.inibicao"], itens: ["Inibidor na amostra ou no padrão: testar diluição 1:10 da amostra.", "Primers com estrutura secundária ou dímero: conferir a curva de dissociação.", "Concentração de Mg²⁺ ou de primer fora do ótimo."] }
          : E > eMax ? { titulo: "Eficiência acima de 110%", apoio: ["pcr.inibicao"], itens: ["Inibição nos pontos mais concentrados achata a curva.", "Dímero de primer somando sinal nos pontos diluídos.", "Erro de pipetagem na série."] } : null,
        { titulo: "Próximo procedimento", texto: "Amostras com 260/230 baixa costumam inibir a reação: conferir em \"Qualidade de DNA e RNA\"." }
      ].filter(Boolean)
    };
    var direcao = {
      apoio: ["pcr.miqe"],
      decisao: curvaOk ? "Aceitar a corrida e liberar os resultados dentro da faixa" : "Não liberar resultados desta corrida",
      condicao: curvaOk ? amostras.filter(function (a) { return !a.fora; }).length + " amostra(s) quantificadas dentro da faixa." : "Liberar quantidades de uma curva fora dos critérios expõe o laboratório a resultados que não se reproduzem.",
      colunas: ["Critério", "Medido", "Exigido"],
      impacto: [["Eficiência", pct(E), pct(eMin) + " a " + pct(eMax)], ["R²", BioInsight.fmtR2(r.r2), "≥ " + f(r2Min)], ["NTC", ntc.length ? (ntcDet.length ? "amplificou" : "limpo") : "não feito", "limpo"]],
      riscos: ["Critérios de aceite adotados pelo app; o POP do laboratório pode exigir outros.", "Quantificação absoluta depende da exatidão da concentração do padrão.", "Curva de uma única corrida."]
    };
    return {
      ok: true, erros: [], avisos: avisos, titulo: "Curva padrão de qPCR",
      resumo: [["Eficiência", pct(E)], ["Inclinação", f(r.b)], ["R²", BioInsight.fmtR2(r.r2)], ["Curva", curvaOk ? "aceita" : "não aceita"]],
      tabela: { cabecalho: ["Padrão", "Ct médio", "Desvio", "Réplicas"], linhas: P.map(function (p) { return [sci(p.q), f(p.m), selo(f(p.sd), p.sd <= sdMax), p.ct.length + (p.falhas ? " (" + p.falhas + " sem sinal)" : "")]; }) },
      grafico: { titulo: "Ct contra log da quantidade", unidade: "Ct", eixoX: "log10 da quantidade", cor: "#0b6b4f", medido: { t: P.map(function (p) { return p.lq; }), y: P.map(function (p) { return p.m; }) },
        modelo: { t: [lqMin, lqMax], y: [r.a + r.b * lqMin, r.a + r.b * lqMax] } },
      conclusoes: [{ titulo: "Eficiência da reação", texto: pct(E) + " de eficiência: a cada ciclo o produto é multiplicado por " + f(1 + E) + "." },
        { titulo: "Controles", texto: !ntc.length ? "Sem NTC." : ntcDet.length ? "NTC amplificou." : "NTC sem amplificação." }],
      limitacoes: ["Eficiência = 10^(−1/inclinação) − 1.", "Quantificação válida só dentro da faixa dos padrões.", LIMITACAO_GERAL],
      confianca: { nivel: curvaOk && !dispersos.length && ntc.length ? "alta" : curvaOk ? "média" : "baixa", motivos: [P.length + " pontos na curva", dispersos.length ? "réplicas dispersas" : "réplicas coerentes", ntc.length ? (ntcDet.length ? "NTC amplificou" : "NTC limpo") : "sem NTC"] },
      metodo: "Regressão linear do Ct médio contra log10 da quantidade; eficiência pela inclinação",
      pontos: P.length,
      metricas: { eficiencia: E, eMin: eMin, eMax: eMax, r2: r.r2, eficOk: eficOk, r2Ok: r2Ok, curvaOk: curvaOk, dispersos: dispersos.length, semNtc: !ntc.length,
        ntcAmplificou: ntcDet.length > 0, ntcRisco: ntcRisco, amostrasFora: amostras.filter(function (a) { return a.fora; }).length, nAmostras: amostras.length,
        faixaLogs: lqMax - lqMin, nPadroes: P.length },
      decisoes: { generico: true, recusa: false, manchete: (curvaOk ? "Curva aceita: " : "Curva não aceita: ") + "eficiência de " + pct(E) + ", R² " + BioInsight.fmtR2(r.r2) + ".", operador: operador, supervisor: supervisor, direcao: direcao }
    };
  };

  /* =====================================================================
     Concentração inibitória mínima (microdiluição em caldo)
     ===================================================================== */

  var analisarCim = function (texto, contexto, campos) {
    var avisos = [], C = [], cresc = null, ester = null;
    var leitura = function (c) { c = semAcento(c); return /^(\+|1|sim|s|turvo|cresceu)$/.test(c) ? 1 : /^(-|0|nao|n|limpo)$/.test(c) ? 0 : null; };
    linhas(texto).forEach(function (l) {
      var r = semAcento(l[0]), v = l.slice(1).map(leitura).filter(function (x) { return x !== null; });
      if (/^controle de cresc|^cresc/.test(r)) { cresc = v; return; }
      if (/^controle de ester|^ester/.test(r)) { ester = v; return; }
      var c = numero(l[0]); if (isNaN(c) || c <= 0 || !v.length) return;
      C.push({ c: c, v: v });
    });
    if (C.length < 4) return recusar([erro("POUCAS_CONCENTRACOES", "Informe ao menos 4 concentrações: concentração; crescimento na réplica 1 (+ ou −); réplica 2; ... — e as linhas \"controle de crescimento\" e \"controle de esterilidade\".")], avisos);
    C.sort(function (a, b) { return b.c - a.c; });
    var nRep = Math.min.apply(null, C.map(function (x) { return x.v.length; }));
    var invalido = [];
    if (!cresc || cresc.some(function (x) { return x === 0; })) invalido.push("controle de crescimento sem crescimento ou ausente");
    if (!ester || ester.some(function (x) { return x === 1; })) invalido.push("controle de esterilidade turvo ou ausente");
    var cims = [], pulos = 0;
    for (var k = 0; k < nRep; k++) {
      var cim = null, viuCresc = false;
      for (var i = C.length - 1; i >= 0; i--) {
        if (C[i].v[k] === 1) { viuCresc = true; }
      }
      // CIM: menor concentração sem crescimento acima da qual nada cresce
      for (var j = 0; j < C.length; j++) { if (C[j].v[k] === 0) cim = C[j].c; else break; }
      for (var q = 0; q < C.length - 1; q++) if (C[q].v[k] === 1 && C.slice(q + 1).some(function (x) { return x.v[k] === 0; })) { pulos++; break; }
      cims.push(cim === null ? { acima: true, c: C[0].c } : viuCresc ? { c: cim } : { abaixo: true, c: C[C.length - 1].c });
    }
    if (pulos) avisos.push({ codigo: "POCO_PULADO", mensagem: pulos + " réplica(s) com crescimento numa concentração maior que um poço limpo: erro de pipetagem ou contaminação. Ler com cautela." });
    var valores = cims.filter(function (x) { return !x.acima && !x.abaixo; }).map(function (x) { return x.c; }).sort(function (a, b) { return a - b; });
    var mediana = valores.length ? valores[Math.floor((valores.length - 1) / 2)] : null;
    var concorda = valores.every(function (v) { return mediana && Math.abs(Math.log2(v / mediana)) <= 1.01; });
    if (!concorda) avisos.push({ codigo: "REPLICAS_DISCORDANTES", mensagem: "As réplicas diferem mais de uma diluição: repetir o ensaio." });
    var S = campos.s > 0 ? campos.s : null, R = campos.r > 0 ? campos.r : null, ref = campos.referencia > 0 ? campos.referencia : null;
    var categoria = mediana === null ? null : S !== null && mediana <= S ? "sensível" : R !== null && mediana > R ? "resistente" : S !== null && R !== null ? "intermediário" : null;
    var u = campos.unidade || "µg/mL";
    var tudoAcima = cims.every(function (x) { return x.acima; }), tudoAbaixo = cims.every(function (x) { return x.abaixo; });

    var operador = [
      protocolo("Antes de inocular", "Densidade do inóculo", "padrao", "Inóculo mais denso eleva a CIM; mais fraco a reduz. É a principal fonte de variação do ensaio.",
        "Ajustar a suspensão à turbidez padrão 0,5 de McFarland e diluir conforme o POP; plaquear uma alíquota do controle de crescimento para conferir.", "Contagem do inóculo dentro da faixa do POP (cerca de 5 × 10⁵ UFC/mL no poço).",
        "Inocular a placa.", "Reajustar a suspensão e conferir de novo.", ""),
      protocolo("Antes de inocular", "Cepa de controle de qualidade", ref ? "dado" : "padrao", "A cepa de referência mostra se meio, antimicrobiano e incubação estão corretos.",
        "Rodar a cepa de referência na mesma placa.", "CIM da cepa de referência dentro da faixa publicada para ela.",
        "Aceitar a placa.", "Rejeitar a placa: conferir validade do antimicrobiano e do meio.", ""),
      protocolo("Leitura", "Controles da placa", invalido.length ? "dado" : "padrao", "Sem crescimento no controle o organismo não cresceu; turvo na esterilidade, o meio está contaminado.",
        "Ler primeiro os poços de controle.", "Crescimento no controle de crescimento e meio límpido no de esterilidade.",
        "Ler os poços do ensaio.", "Ensaio inválido: repetir.", ""),
      protocolo("Leitura", "Poço pulado", pulos ? "dado" : "padrao", "Crescimento depois de um poço limpo não tem explicação biológica.",
        "Conferir cada linha de concentrações em ordem.", "Nenhum poço turvo acima do primeiro poço limpo.",
        "Registrar a CIM.", "Repetir a réplica afetada.", "")
    ];
    apoiar(operador, { "Densidade do inóculo": ["cim.inoculo"], "Cepa de controle": ["cim.qualidade"], "Controles da placa": ["cim.microdiluicao", "esterilizacao.validacao"], "Poço pulado": ["cim.microdiluicao"] });

    var txtCim = tudoAcima ? "acima de " + f(C[0].c) + " " + u : tudoAbaixo ? "até " + f(C[C.length - 1].c) + " " + u : mediana === null ? "indeterminada" : f(mediana) + " " + u;
    var supervisor = {
      recomendacao: invalido.length ? "Ensaio inválido: " + invalido.join("; ") + "." : "CIM " + txtCim + (categoria ? " — categoria " + categoria : "") + ". " + (concorda ? "Réplicas concordam dentro de uma diluição." : "Réplicas discordantes."),
      tabela: { cabecalho: ["Réplica", "CIM"], linhas: cims.map(function (x, k) { return ["R" + (k + 1), x.acima ? "> " + f(x.c) + " " + u : x.abaixo ? "≤ " + f(x.c) + " " + u : f(x.c) + " " + u]; }) },
      blocos: [
        { titulo: "Interpretação", apoio: ["cim.ponto-de-corte"], texto: S === null && R === null ? "Sem pontos de corte informados: a CIM serve para comparar compostos ou lotes, não para classificar o organismo. Para antimicrobianos clínicos ou veterinários, usar os pontos de corte vigentes do comitê de referência." : "Pontos de corte usados: sensível ≤ " + (S === null ? "—" : f(S)) + ", resistente > " + (R === null ? "—" : f(R)) + " " + u + "." },
        ref && mediana ? { titulo: "Comparação com a referência", texto: "CIM " + (mediana <= ref ? "igual ou menor" : "maior") + " que a do composto de referência (" + f(ref) + " " + u + "): " + f(Math.log2(mediana / ref)) + " diluição(ões) de diferença." } : null,
        tudoAcima ? { titulo: "Faixa testada", texto: "Cresceu em todas as concentrações: ampliar a faixa para cima." } : tudoAbaixo ? { titulo: "Faixa testada", texto: "Inibiu em todas as concentrações: ampliar a faixa para baixo." } : null
      ].filter(Boolean)
    };
    var direcao = {
      apoio: ["cim.ponto-de-corte"],
      decisao: invalido.length ? "Não decidir: repetir o ensaio" : categoria === "resistente" ? "Não usar este antimicrobiano para este organismo" : categoria === "sensível" ? "Antimicrobiano adequado na faixa de uso" : "Prosseguir para os testes seguintes com a CIM como referência de dose",
      condicao: invalido.length ? "Controles falharam." : "CIM " + txtCim + ". Para produtos em desenvolvimento, a CIM orienta a menor dose a testar nos ensaios seguintes, não a dose de campo.",
      colunas: ["Indicador", "Valor", "Referência"],
      impacto: [["CIM (mediana)", txtCim, ref ? f(ref) + " " + u + " (referência)" : "—"], ["Réplicas concordantes", concorda ? "sim" : "não", "dentro de 1 diluição"], ["Categoria", categoria || "sem pontos de corte", "—"]],
      riscos: ["CIM in vitro não prevê sozinha o efeito em planta, animal ou paciente.", "Leitura visual de turbidez.", "Pontos de corte informados pelo usuário, se houver; confirmar a versão vigente."]
    };
    return {
      ok: true, erros: [], avisos: avisos, titulo: "Concentração inibitória mínima",
      resumo: [["CIM", txtCim], ["Réplicas", String(nRep)], ["Concordância", concorda ? "dentro de 1 diluição" : "discordantes"], ["Controles", invalido.length ? "falharam" : "válidos"]],
      tabela: { cabecalho: ["Concentração"].concat(cims.map(function (x, k) { return "R" + (k + 1); })), linhas: C.map(function (x) { return [f(x.c) + " " + u].concat(x.v.slice(0, nRep).map(function (g) { return g ? "turvo" : "límpido"; })); }) },
      grafico: null,
      conclusoes: [{ titulo: "CIM", texto: "Menor concentração sem crescimento visível: " + txtCim + "." }],
      limitacoes: ["CIM pela mediana das réplicas; diluições em base 2 esperadas.", LIMITACAO_GERAL],
      confianca: { nivel: invalido.length ? "baixa" : concorda && !pulos && nRep >= 3 ? "alta" : "média", motivos: [nRep + " réplica(s)", invalido.length ? "controles falharam" : "controles válidos", pulos ? "poço pulado" : "sem poço pulado"] },
      metodo: "Microdiluição em caldo: CIM = menor concentração sem crescimento visível, mediana das réplicas",
      pontos: C.length,
      dados: { conc: C, invalido: invalido, ref: ref, unidade: u, nRep: nRep },
      metricas: { invalido: invalido.length > 0, concorda: concorda, pulos: pulos, nRep: nRep, mediana: mediana, categoria: categoria || "sem", tudoAcima: tudoAcima, tudoAbaixo: tudoAbaixo,
        temPontosCorte: S !== null || R !== null, temReferencia: ref !== null, razaoRef: ref && mediana ? Math.log2(mediana / ref) : null },
      decisoes: { generico: true, recusa: false, manchete: invalido.length ? "Ensaio inválido: repetir." : "CIM " + txtCim + (categoria ? ", " + categoria : "") + ".", operador: operador, supervisor: supervisor, direcao: direcao }
    };
  };

  /* =====================================================================
     Fermentação alcoólica
     ===================================================================== */

  var analisarEtanol = function (texto, contexto, campos) {
    var avisos = [], t = [], S = [], P = [];
    linhas(texto).forEach(function (l) {
      var a = numero(l[0]), b = numero(l[1]), c = numero(l[2]);
      if (isNaN(a) || isNaN(b) || isNaN(c)) return;
      t.push(a); S.push(b); P.push(c);
    });
    if (t.length < 4) return recusar([erro("POUCOS_PONTOS", "Informe ao menos 4 tempos: tempo (h); açúcares (g/L); etanol (g/L).")], avisos);
    // rendimento teórico pela base em que o açúcar foi medido (etapa Meio e substrato): a usina mede
    // ART, em hexose (0,511 g/g); medido como sacarose, o máximo é 0,538 g/g (a hidrólise ganha água)
    var baseAcucar = contexto.meio && contexto.meio.variaveis ? contexto.meio.variaveis.baseAcucar : null;
    var TEO = baseAcucar === "sacarose" ? 0.538 : 0.511, TEOtxt = TEO === 0.538 ? "0,538" : "0,511", TEObase = TEO === 0.538 ? "sacarose" : "hexose";
    var consumido = S[0] - S[S.length - 1], prod = P[P.length - 1] - P[0];
    if (consumido <= 0) return recusar([erro("SEM_CONSUMO", "O açúcar não diminuiu: não há fermentação a avaliar.")], avisos);
    var Y = prod / consumido, efic = Y / TEO;
    if (efic > 1.02) avisos.push({ codigo: "RENDIMENTO_IMPOSSIVEL", mensagem: "Rendimento acima do teórico: conferir a análise de açúcares (açúcares não redutores?) ou de etanol." });
    var t95 = null; for (var i = 0; i < t.length; i++) if (P[i] - P[0] >= 0.95 * prod) { t95 = t[i]; break; }
    var taxas = []; for (var j = 1; j < t.length; j++) taxas.push((S[j - 1] - S[j]) / (t[j] - t[j - 1]));
    var taxaMax = Math.max.apply(null, taxas), taxaFim = taxas[taxas.length - 1], residual = S[S.length - 1], limRes = campo(campos.residual, 2);
    var parada = residual > limRes && taxaFim < 0.1 * taxaMax;
    if (parada) avisos.push({ codigo: "FERMENTACAO_PARADA", mensagem: "Sobraram " + f(residual) + " g/L de açúcar e o consumo praticamente parou: fermentação parada (estresse por etanol, temperatura ou contaminação)." });
    var prodVol = (P[i < t.length ? i : t.length - 1] - P[0]) / (t95 - t[0]);
    var vol = campo(campos.volume, 100), bat = campo(campos.bateladas, 300), perdaPonto = 0.01 * TEO * consumido * vol * bat / 789; // m³ de etanol por ponto percentual
    var perdaEfic = Math.max(0, 0.92 - efic);
    var curvaT = t.slice(), curvaY = S.map(function (s) { return P[0] + TEO * (S[0] - s); });

    var operador = [
      protocolo("Antes de inocular", "Assepsia da dorna e das linhas", "padrao", "Bactérias contaminantes consomem açúcar e produzem ácidos, reduzindo o rendimento.",
        "Conferir o registro de limpeza e sanitização da dorna e das tubulações.", "Limpeza registrada desde a última batelada.",
        "Encher a dorna.", "Limpar e sanitizar antes de encher.", ""),
      protocolo("Inóculo", "Viabilidade do fermento", "padrao", "Fermento com viabilidade baixa demora a fermentar e deixa açúcar residual.",
        "Medir a viabilidade do fermento (azul de metileno ou tripano) antes de inocular.", "Viabilidade de pelo menos 80% (ou a do POP).",
        "Inocular.", "Tratar ou trocar o fermento; não inocular com fermento abaixo do limite.", ""),
      protocolo("Durante", "Temperatura da dorna", parada ? "dado" : "padrao", "Temperatura alta somada ao etanol estressa a levedura e pode parar a fermentação.",
        "Ler a temperatura da dorna a cada amostragem.", "Dentro da faixa do POP (tipicamente 32 a 34 °C na indústria brasileira).",
        "Seguir.", "Acionar o resfriamento e avisar o supervisor.", ""),
      protocolo("Fim", "Hora de descarregar", "dado", "Depois de produzir 95% do etanol, a dorna fica ocupada sem render.",
        "Conferir o açúcar residual e a produção de etanol.", "Açúcar residual de até " + f(limRes) + " g/L e etanol estável entre duas leituras.",
        "Encerrar a batelada e enviar à centrífuga ou à destilação.", "Esperar a próxima leitura; se o açúcar não cair em duas leituras, tratar como fermentação parada.", "")
    ];
    apoiar(operador, { "Assepsia da dorna": ["etanol.contaminacao", "esterilizacao.validacao"], "Viabilidade do fermento": ["celula.tripano", "inoculo.estado"], "Temperatura da dorna": ["etanol.estresse", "enzima.temperatura"], "Hora de descarregar": ["etanol.rendimento"] });

    var supervisor = {
      recomendacao: "Rendimento de " + f(Y) + " g/g, " + pct(efic) + " do teórico (" + TEOtxt + " g/g). " + pct(0.95) + " do etanol em " + f(t95) + " h; produtividade de " + f(prodVol) + " g/L·h." + (parada ? " Fermentação parada com " + f(residual) + " g/L de açúcar." : ""),
      blocos: [
        { titulo: "Para onde foi o açúcar", apoio: ["etanol.rendimento"], texto: "Das " + f(consumido) + " g/L consumidas, " + f(TEO * consumido) + " g/L poderiam virar etanol; viraram " + f(prod) + " g/L. A diferença vai para crescimento de levedura, glicerol, ácidos orgânicos e, se houver contaminação, ácido lático e acético." },
        efic < 0.88 ? { titulo: "Rendimento baixo: o que medir", apoio: ["etanol.contaminacao"], itens: ["Contagem de bactérias no vinho e acidez total.", "Glicerol no vinho: valores altos indicam estresse.", "Perda de etanol por evaporação em dorna aberta."] } : null,
        parada ? { titulo: "Fermentação parada", apoio: ["etanol.estresse"], itens: ["Conferir temperatura máxima atingida.", "Concentração de etanol perto do limite de tolerância da linhagem.", "Viabilidade do fermento no fim."] } : null,
        { titulo: "Próximo procedimento", texto: "Contaminação se confirma com \"Contagem de viáveis (UFC)\" em meio seletivo; a viabilidade do fermento, com \"Contagem e viabilidade celular\"." }
      ].filter(Boolean)
    };
    var direcao = {
      apoio: ["etanol.rendimento"],
      decisao: parada ? "Investigar a parada antes da próxima batelada" : efic >= 0.9 ? "Manter o processo e descarregar em " + f(t95) + " h" : "Atacar a perda de rendimento",
      condicao: "Cada ponto percentual de eficiência equivale a cerca de " + f(perdaPonto) + " m³ de etanol por ano (" + f(vol) + " m³ de mosto × " + bat + " bateladas)." +
        (perdaEfic > 0 ? " Recuperar até 92% de eficiência renderia cerca de " + f(perdaEfic * 100 * perdaPonto) + " m³ a mais por ano." : ""),
      colunas: ["Indicador", "Medido", "Referência"],
      impacto: [["Eficiência", pct(efic), "100% = " + TEOtxt + " g/g"], ["Açúcar residual", f(residual) + " g/L", "≤ " + f(limRes) + " g/L"], ["Tempo para 95% do etanol", f(t95) + " h", "—"]],
      riscos: ["Rendimento teórico de Gay-Lussac (" + TEOtxt + " g/g de " + TEObase + "); açúcares não fermentáveis no mosto reduzem o máximo real.", "Massa específica do etanol de 789 kg/m³ para converter em volume.", "Uma batelada."]
    };
    return {
      ok: true, erros: [], avisos: avisos, titulo: "Fermentação alcoólica",
      resumo: [["Rendimento", f(Y) + " g/g"], ["Eficiência", pct(efic)], ["Produtividade", f(prodVol) + " g/L·h"], ["Açúcar residual", f(residual) + " g/L"]],
      tabela: { cabecalho: ["Tempo", "Açúcares", "Etanol", "Eficiência acumulada"], linhas: t.map(function (x, k) { return [f(x) + " h", f(S[k]) + " g/L", f(P[k]) + " g/L", k ? pct((P[k] - P[0]) / (TEO * (S[0] - S[k]))) : "—"]; }) },
      grafico: { titulo: "Etanol medido e máximo teórico pelo açúcar consumido", unidade: "g/L", eixoX: "tempo (h)", cor: "#0b6b4f", medido: { t: t, y: P }, modelo: { t: curvaT, y: curvaY } },
      conclusoes: [{ titulo: "Rendimento", texto: pct(efic) + " do máximo teórico." }, { titulo: "Fim da fermentação", texto: parada ? "A fermentação parou antes de consumir o açúcar." : "95% do etanol em " + f(t95) + " h." }],
      limitacoes: ["A linha de \"modelo\" é o etanol que o açúcar consumido daria a " + TEOtxt + " g/g, não um ajuste.", LIMITACAO_GERAL],
      confianca: { nivel: t.length >= 6 && efic <= 1.02 ? "média" : "baixa", motivos: [t.length + " amostragens", "sem medida de biomassa e subprodutos"] },
      metodo: "Rendimento Yp/s pelo açúcar consumido e etanol produzido; eficiência contra " + TEOtxt + " g/g; parada quando o consumo final cai abaixo de 10% do máximo com açúcar residual",
      pontos: t.length,
      dados: { t: t, S: S, P: P, TEO: TEO, baseAcucar: baseAcucar },
      metricas: { rendimento: Y, efic: efic, teorico: TEO, t95: t95, prodVol: prodVol, residual: residual, limRes: limRes, parada: parada, acucarInicial: S[0], etanolFinal: P[P.length - 1],
        quedaTaxa: taxaFim / taxaMax, nPontos: t.length, rendimentoImpossivel: efic > 1.02, perdaPonto: perdaPonto },
      decisoes: { generico: true, recusa: false, manchete: pct(efic) + " de eficiência" + (parada ? "; fermentação parada com " + f(residual) + " g/L de açúcar." : "; descarregar em " + f(t95) + " h."), operador: operador, supervisor: supervisor, direcao: direcao }
    };
  };

  /* =====================================================================
     Proteína total (Bradford)
     ===================================================================== */

  var analisarBradford = function (texto, contexto, campos) {
    var avisos = [], P = [], A = [];
    linhas(texto).forEach(function (l) {
      var c = numero(l[0]), a = numero(l[1]);
      if (isNaN(a)) return;
      if (!isNaN(c)) P.push({ c: c, a: a }); else A.push({ nome: l[0], a: a, d: campo(numero(l[2]), 1) });
    });
    if (P.length < 4) return recusar([erro("POUCOS_PADROES", "Informe ao menos 4 padrões: concentração (µg/mL); absorbância — e as amostras: nome; absorbância; fator de diluição.")], avisos);
    P.sort(function (a, b) { return a.c - b.c; });
    // faixa linear: maior conjunto a partir do menor padrão com R² >= 0,99 e resíduo do último ponto < 5%
    var fim = P.length;
    while (fim > 3) {
      var rr = regressao(P.slice(0, fim).map(function (p) { return p.c; }), P.slice(0, fim).map(function (p) { return p.a; }));
      var ult = P[fim - 1], prev = rr.a + rr.b * ult.c;
      if (rr.r2 >= 0.99 && Math.abs(ult.a - prev) / ult.a < 0.05) break;
      fim--;
    }
    var lin = P.slice(0, fim), r = regressao(lin.map(function (p) { return p.c; }), lin.map(function (p) { return p.a; }));
    var cMax = lin[lin.length - 1].c, aMax = lin[lin.length - 1].a, cMin = lin.filter(function (p) { return p.c > 0; })[0] ? lin.filter(function (p) { return p.c > 0; })[0].c : lin[1].c, aMin = r.a + r.b * cMin;
    if (fim < P.length) avisos.push({ codigo: "CURVA_SATURA", mensagem: "Acima de " + f(cMax) + " µg/mL a resposta deixa de ser linear (característica do Bradford): " + (P.length - fim) + " padrão(ões) fora do ajuste." });
    A.forEach(function (s) { s.cPoco = (s.a - r.a) / r.b; s.c = s.cPoco * s.d; s.sit = s.a > aMax ? "acima" : s.a < aMin ? "abaixo" : "ok"; });
    var foraA = A.filter(function (s) { return s.sit === "acima"; }), foraB = A.filter(function (s) { return s.sit === "abaixo"; });

    var operador = [
      protocolo("Antes de ler", "Reagente e temperatura", "padrao", "Reagente frio ou velho muda a cor desenvolvida.",
        "Deixar o reagente chegar à temperatura ambiente e conferir a validade.", "Reagente na validade, à temperatura ambiente, sem precipitado.",
        "Pipetar.", "Filtrar ou trocar o reagente.", ""),
      protocolo("Curva", "Padrões no mesmo tampão", "padrao", "Detergentes e alguns tampões alteram a cor; padrão em água e amostra em tampão não se comparam.",
        "Preparar os padrões de BSA no mesmo tampão das amostras.", "Tampão dos padrões igual ao das amostras.",
        "Ler a curva.", "Refazer os padrões no tampão correto.", ""),
      protocolo("Leitura", "Tempo de leitura", "padrao", "A cor muda com o tempo; padrões e amostras devem ser lidos na mesma janela.",
        "Ler entre 5 e 60 minutos depois da mistura, todos na mesma sequência.", "Leituras dentro da janela.",
        "Registrar.", "Refazer a placa.", ""),
      protocolo("Amostras", "Faixa linear", foraA.length || foraB.length ? "dado" : "padrao", "Fora da faixa linear a concentração calculada é extrapolada.",
        "Comparar a absorbância de cada amostra com a da curva.", "Entre " + f(aMin) + " e " + f(aMax) + ".",
        "Calcular a concentração.", "Diluir as acima da faixa; para as abaixo, usar mais amostra ou um método mais sensível.", "")
    ];
    apoiar(operador, { "Reagente e temperatura": ["proteina.bradford"], "Padrões no mesmo": ["proteina.interferentes"], "Tempo de leitura": ["proteina.bradford"], "Faixa linear": ["proteina.curva"] });

    var supervisor = {
      recomendacao: "Curva linear de 0 a " + f(cMax) + " µg/mL (R² " + BioInsight.fmtR2(r.r2) + ", inclinação " + f(r.b * 1000) + " por mg/mL). " + (A.length - foraA.length - foraB.length) + " de " + A.length + " amostra(s) dentro da faixa.",
      tabela: A.length ? { cabecalho: ["Amostra", "Concentração", "Situação"], linhas: A.map(function (s) { return [s.nome, s.sit === "ok" ? f(s.c) + " µg/mL" : "—", selo(s.sit === "ok" ? "na faixa" : s.sit === "acima" ? "diluir " + Math.ceil(s.a / aMax * 2) + "×" : "abaixo do limite", s.sit === "ok")]; }) } : undefined,
      blocos: [
        { titulo: "Interferentes a conferir", apoio: ["proteina.interferentes"], itens: ["Detergentes (SDS, Triton) no tampão de lise.", "Tampões básicos fortes.", "Proteínas com composição de aminoácidos muito diferente da BSA respondem diferente: o resultado é \"equivalente em BSA\"."] },
        { titulo: "Próximo procedimento", texto: "Com a proteína total, a atividade específica da enzima (atividade por mg de proteína) sai da \"Cinética enzimática\"." }
      ]
    };
    var direcao = {
      apoio: ["proteina.curva"],
      decisao: foraA.length || foraB.length ? "Refazer as amostras fora da faixa antes de liberar" : "Liberar os resultados",
      condicao: "Resultados fora da faixa linear não sustentam decisões de rendimento de purificação ou de dose.",
      colunas: ["Indicador", "Valor", "Uso"],
      impacto: [["Faixa linear", "0 a " + f(cMax) + " µg/mL", "planejar diluições"], ["Amostras na faixa", String(A.length - foraA.length - foraB.length) + " de " + A.length, "—"], ["R² da curva", BioInsight.fmtR2(r.r2), "≥ 0,99"]],
      riscos: ["Resultado relativo à BSA.", "Curva de uma única placa.", "Faixa linear determinada pelo app por R² e resíduo."]
    };
    var curvaC = [0, cMax], curvaA = [r.a, r.a + r.b * cMax];
    return {
      ok: true, erros: [], avisos: avisos, titulo: "Proteína total (Bradford)",
      resumo: [["Faixa linear", "0 a " + f(cMax) + " µg/mL"], ["R²", BioInsight.fmtR2(r.r2)], ["Amostras na faixa", (A.length - foraA.length - foraB.length) + " de " + A.length], ["Padrões fora", String(P.length - fim)]],
      tabela: { cabecalho: ["Padrão", "Absorbância", "No ajuste"], linhas: P.map(function (p, k) { return [f(p.c) + " µg/mL", f(p.a), selo(k < fim ? "sim" : "não (saturação)", k < fim)]; }) },
      grafico: { titulo: "Curva padrão", unidade: "abs", eixoX: "proteína (µg/mL)", cor: "#0b6b4f", medido: { t: P.map(function (p) { return p.c; }), y: P.map(function (p) { return p.a; }) }, modelo: { t: curvaC, y: curvaA } },
      conclusoes: [{ titulo: "Curva", texto: "Linear até " + f(cMax) + " µg/mL." }, { titulo: "Amostras", texto: foraA.length + " acima e " + foraB.length + " abaixo da faixa." }],
      limitacoes: ["Ajuste linear só no trecho linear; o Bradford satura em concentrações altas.", LIMITACAO_GERAL],
      confianca: { nivel: r.r2 >= 0.995 && lin.length >= 5 ? "alta" : "média", motivos: [lin.length + " padrões no ajuste", "R² " + BioInsight.fmtR2(r.r2)] },
      metodo: "Regressão linear da absorbância contra a concentração no trecho linear (R² ≥ 0,99 e resíduo do último padrão < 5%)",
      pontos: P.length,
      metricas: { r2: r.r2, faixaMax: cMax, padroesFora: P.length - fim, satura: fim < P.length, acimaFaixa: foraA.length, abaixoFaixa: foraB.length, nAmostras: A.length, nPadroesAjuste: lin.length },
      decisoes: { generico: true, recusa: false, manchete: (A.length - foraA.length - foraB.length) + " de " + A.length + " amostras na faixa linear" + (foraA.length ? "; " + foraA.length + " a diluir." : "."), operador: operador, supervisor: supervisor, direcao: direcao }
    };
  };

  /* ---------- catálogo ---------- */

  var NOVOS = {
    desinfestacao: {
      familia: "Cultura de tecidos vegetais e sementes", nome: "Desinfestação de explantes",
      descricao: "Compara tratamentos de desinfestação: explantes aproveitáveis, contaminação fúngica e bacteriana, oxidação e sinal de bactéria endofítica.",
      colunas: "tratamento; explantes; contaminados por fungo; contaminados por bactéria; mortos ou oxidados",
      campos: [{ id: "meta", rotulo: "Explantes limpos necessários", dica: "em branco: 100" }],
      exemplo: "NaOCl 0,5% 10 min; 40; 14; 6; 1\nNaOCl 1% 15 min; 40; 5; 5; 3\nEtanol 70% 1 min + NaOCl 1% 15 min; 40; 2; 5; 4\nNaOCl 2% 20 min; 40; 2; 5; 12",
      analisar: analisarDesinfestacao,
      temas: ["explant surface sterilization", "sodium hypochlorite disinfection explants", "endophytic bacteria plant tissue culture", "phenolic browning explants"]
    },
    micropropagacao: {
      familia: "Cultura de tecidos vegetais e sementes", nome: "Taxa de multiplicação in vitro",
      descricao: "Brotos por explante em cada concentração de regulador, hiperidricidade, tratamento que rende mais mudas e número de subcultivos até a meta.",
      colunas: "tratamento; explantes; brotos totais; brotos hiperídricos",
      campos: [{ id: "explantes", rotulo: "Explantes iniciais", dica: "10" }, { id: "meta", rotulo: "Meta de mudas", dica: "10000" }, { id: "dias", rotulo: "Dias por subcultivo", dica: "30" },
        { id: "aclimatizacao", rotulo: "Sobrevivência na aclimatização (%)", dica: "80" }, { id: "limiteHiper", rotulo: "Hiperidricidade máxima (%)", dica: "10" }, { id: "limiteSub", rotulo: "Subcultivos máximos", dica: "8" }],
      exemplo: "BAP 0,5 mg/L; 30; 66; 2\nBAP 1,0 mg/L; 30; 105; 8\nBAP 2,0 mg/L; 30; 138; 41\nBAP 4,0 mg/L; 30; 150; 72",
      analisar: analisarMultiplicacao,
      temas: ["micropropagation multiplication rate", "benzylaminopurine shoot proliferation", "hyperhydricity", "somaclonal variation subculture"]
    },
    germinacao: {
      familia: "Cultura de tecidos vegetais e sementes", nome: "Teste de germinação",
      descricao: "Contagens acumuladas por repetição: germinação com intervalo de confiança, velocidade (IVG, T50), tolerância entre repetições e veredito do lote.",
      colunas: "dia; germinadas acumuladas na repetição 1; repetição 2; ...",
      campos: [{ id: "sementes", rotulo: "Sementes por repetição", dica: "50" }, { id: "padrao", rotulo: "Germinação mínima (%)", dica: "80" }, { id: "alvo", rotulo: "Plantas desejadas por metro", dica: "12" }],
      exemplo: "3; 5; 3; 6; 4\n4; 18; 15; 20; 16\n5; 30; 28; 33; 27\n7; 38; 37; 39; 36\n10; 41; 40; 42; 39\n14; 42; 41; 43; 40",
      analisar: analisarGerminacao,
      temas: ["seed germination test", "germination speed index", "seed vigor", "seed testing rules"]
    },
    viabilidade: {
      familia: "Cultura de células animais", nome: "Contagem e viabilidade celular",
      descricao: "Câmara de Neubauer com azul de tripano: células vivas por mL, viabilidade, homogeneidade da contagem e volume para semear na densidade alvo.",
      colunas: "quadrante; células vivas; células mortas (azuis)",
      campos: [{ id: "diluicao", rotulo: "Fator de diluição total", dica: "2 (tripano 1:1)" }, { id: "volume", rotulo: "Volume da suspensão (mL)", dica: "10" },
        { id: "densidade", rotulo: "Densidade alvo (células/cm²)", dica: "10000" }, { id: "area", rotulo: "Área do frasco (cm²)", dica: "75" }, { id: "viabilidade", rotulo: "Viabilidade mínima (%)", dica: "90" }],
      exemplo: "Q1; 62; 5\nQ2; 55; 7\nQ3; 70; 4\nQ4; 58; 6",
      analisar: analisarViabilidade,
      temas: ["trypan blue exclusion viability", "hemocytometer cell counting", "cell seeding density", "cell culture quality control"]
    },
    duplicacao: {
      familia: "Cultura de células animais", nome: "Tempo de duplicação e passagens",
      descricao: "Células semeadas e colhidas por passagem: duplicações acumuladas, tempo de duplicação, passagem em que o crescimento desacelera e plano de expansão.",
      colunas: "passagem; células semeadas; células colhidas; horas em cultura",
      campos: [{ id: "alvo", rotulo: "Células necessárias", dica: "1e8" }, { id: "fator", rotulo: "Desaceleração que marca o limite (×)", dica: "1,5" }],
      exemplo: "2; 5e5; 4,1e6; 96\n3; 5e5; 3,9e6; 96\n4; 5e5; 3,6e6; 96\n5; 5e5; 3,0e6; 96\n6; 5e5; 2,3e6; 96\n7; 5e5; 1,6e6; 96",
      analisar: analisarDuplicacao,
      temas: ["population doubling time", "cell passage number", "replicative senescence", "mycoplasma contamination cell culture"]
    },
    acidos: {
      familia: "Biologia molecular", nome: "Qualidade de DNA e RNA",
      descricao: "Espectrofotometria: concentração, razões 260/280 e 260/230, contaminante provável, amostras aptas e volume para a reação.",
      colunas: "amostra; A260; A280; A230",
      campos: [{ id: "tipo", rotulo: "Ácido nucleico (DNA ou RNA)", dica: "DNA", texto: true }, { id: "diluicao", rotulo: "Fator de diluição", dica: "1" }, { id: "massa", rotulo: "Massa por reação (ng)", dica: "50" }],
      exemplo: "Folha 1; 0,412; 0,221; 0,198\nFolha 2; 0,388; 0,212; 0,310\nFolha 3; 0,085; 0,049; 0,051\nFolha 4; 0,520; 0,325; 0,270",
      analisar: analisarAcidos,
      temas: ["nucleic acid purity A260/A280", "A260/A230 ratio contaminants", "plant DNA extraction polysaccharides", "DNA quantification spectrophotometry"]
    },
    qpcr: {
      familia: "Biologia molecular", nome: "Curva padrão de qPCR",
      descricao: "Ct por quantidade: eficiência, linearidade, réplicas, controle sem template e quantificação das amostras dentro da faixa.",
      colunas: "quantidade; Ct réplica 1; réplica 2; ... — linhas \"NTC; ...\" e \"amostra; Ct; ...\"",
      campos: [{ id: "eMin", rotulo: "Eficiência mínima (%)", dica: "90" }, { id: "eMax", rotulo: "Eficiência máxima (%)", dica: "110" }, { id: "r2Min", rotulo: "R² mínimo", dica: "0,98" }, { id: "sdMax", rotulo: "Desvio máximo entre réplicas (ciclos)", dica: "0,3" }],
      exemplo: "1e7; 15,1; 15,2; 15,0\n1e6; 18,5; 18,4; 18,6\n1e5; 21,8; 21,9; 21,8\n1e4; 25,5; 25,4; 25,6\n1e3; 28,6; 28,4; 28,9\n1e2; 31,8; 32,6; 31,5\nNTC; indet; 38,4; indet\nAmostra A; 23,4; 23,5; 23,3\nAmostra B; 33,9; 34,2; 33,7",
      analisar: analisarQpcr,
      temas: ["qPCR standard curve efficiency", "MIQE guidelines", "no template control contamination", "PCR inhibition"]
    },
    cim: {
      familia: "Microbiologia aplicada e bioquímica", nome: "Concentração inibitória mínima",
      descricao: "Microdiluição em caldo: CIM por réplica, concordância, poço pulado, controles e categoria pelos pontos de corte informados.",
      colunas: "concentração; crescimento na réplica 1 (+ ou −); réplica 2; ... — e \"controle de crescimento\", \"controle de esterilidade\"",
      campos: [{ id: "unidade", rotulo: "Unidade", dica: "µg/mL", texto: true }, { id: "s", rotulo: "Ponto de corte sensível (≤)", dica: "opcional" }, { id: "r", rotulo: "Ponto de corte resistente (>)", dica: "opcional" }, { id: "referencia", rotulo: "CIM do composto de referência", dica: "opcional" }],
      exemplo: "64; -; -; -\n32; -; -; -\n16; -; -; -\n8; -; -; +\n4; +; -; +\n2; +; +; +\n1; +; +; +\n0,5; +; +; +\ncontrole de crescimento; +; +; +\ncontrole de esterilidade; -; -; -",
      analisar: analisarCim,
      temas: ["broth microdilution minimum inhibitory concentration", "inoculum density MIC", "quality control strains antimicrobial susceptibility", "clinical breakpoints"]
    },
    etanol: {
      familia: "Microbiologia aplicada e bioquímica", nome: "Fermentação alcoólica",
      descricao: "Açúcar e etanol ao longo do tempo: rendimento contra o teórico, produtividade, hora de descarregar, fermentação parada e ganho anual por ponto de eficiência.",
      colunas: "tempo (h); açúcares (g/L); etanol (g/L)",
      campos: [{ id: "volume", rotulo: "Mosto por batelada (m³)", dica: "100" }, { id: "bateladas", rotulo: "Bateladas por ano", dica: "300" }, { id: "residual", rotulo: "Açúcar residual máximo (g/L)", dica: "2" }],
      exemplo: "0; 180; 0\n2; 165; 7\n4; 135; 21\n6; 98; 39\n8; 62; 56\n10; 31; 70\n12; 12; 79\n14; 3; 83\n16; 1,2; 83,6",
      analisar: analisarEtanol,
      temas: ["ethanol fermentation yield Saccharomyces", "bacterial contamination fuel ethanol", "stuck fermentation ethanol stress", "fermentation efficiency"]
    },
    bradford: {
      familia: "Microbiologia aplicada e bioquímica", nome: "Proteína total (Bradford)",
      descricao: "Curva padrão de BSA: trecho linear, saturação, concentração das amostras e diluição das que ficam fora da faixa.",
      colunas: "padrão (µg/mL); absorbância — e \"amostra; absorbância; fator de diluição\"",
      campos: [],
      exemplo: "0; 0\n125; 0,105\n250; 0,205\n500; 0,390\n750; 0,545\n1000; 0,672\n1500; 0,840\nExtrato A; 0,312; 5\nExtrato B; 0,905; 5\nExtrato C; 0,048; 1",
      analisar: analisarBradford,
      temas: ["Bradford protein assay linear range", "Coomassie dye binding interference", "protein standard curve BSA"]
    }
  };
  Object.keys(NOVOS).forEach(function (id) { BioInsight.PROCEDIMENTOS[id] = NOVOS[id]; });
  BioInsight.lerTratamentoDesinf = lerTratamento;
})();
