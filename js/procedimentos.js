/* BioInsight — catálogo de procedimentos.
   Cada procedimento declara os dados que espera, traz um exemplo fictício e
   uma função analisar(texto, contexto, campos) que devolve sempre o mesmo formato:
     { ok, erros, avisos, titulo, resumo, tabela, grafico, conclusoes, limitacoes,
       confianca, metodo, decisoes }
   Tudo determinístico. O cultivo em batelada tem fluxo próprio (cinetica.js e
   decisao.js) e aparece aqui só para constar no catálogo. */

var BioInsight = window.BioInsight || {};

(function () {
  var f = function (x) { return BioInsight.fmt(x); };

  /* ---------- utilidades ---------- */

  var semAcento = function (s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim(); };

  var numero = function (t) {
    t = String(t === undefined ? "" : t).trim().replace(/\s/g, "");
    if (t === "") return NaN;
    if (t.indexOf(",") >= 0) t = t.replace(/\./g, "").replace(",", ".");
    return /^-?\d*\.?\d+([eE][-+]?\d+)?$/.test(t) ? parseFloat(t) : NaN;
  };

  /* Texto colado -> linhas de colunas. Aceita ";", tabulação ou espaços. */
  var linhas = function (texto) {
    return String(texto).replace(/\r/g, "").split("\n").map(function (l) { return l.trim(); })
      .filter(function (l) { return l !== ""; })
      .map(function (l) {
        var sep = l.indexOf(";") >= 0 ? ";" : l.indexOf("\t") >= 0 ? "\t" : /\s{2,}/.test(l) ? /\s{2,}/ : /\s+/;
        return l.split(sep).map(function (c) { return c.trim(); });
      });
  };

  /* 4,3 × 10⁸ */
  var sci = function (x) {
    if (!isFinite(x) || x <= 0) return "—";
    var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e), sobrescrito = "⁰¹²³⁴⁵⁶⁷⁸⁹";
    if (Number(m.toFixed(1)) >= 10) { m /= 10; e++; }
    var exp = String(Math.abs(e)).split("").map(function (d) { return sobrescrito[+d]; }).join("");
    return m.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " × 10" + (e < 0 ? "⁻" : "") + exp;
  };

  var protocolo = function (fase, titulo, origem, motivo, verificar, criterio, sePassa, seNaoPassa, escalar) {
    return { fase: fase, titulo: titulo, origem: origem, motivo: motivo, verificar: verificar, criterio: criterio, sePassa: sePassa, seNaoPassa: seNaoPassa, escalar: escalar || "" };
  };

  /* Liga protocolos às fichas de fundamentação: { "início do título": ["chave"] }. */
  var apoiar = function (lista, mapa) {
    lista.forEach(function (p) {
      Object.keys(mapa).forEach(function (inicio) { if (p.titulo.indexOf(inicio) === 0) p.apoio = mapa[inicio]; });
    });
    return lista;
  };

  var recusar = function (erros, avisos) {
    return { ok: false, erros: erros, avisos: avisos || [] };
  };
  var erro = function (codigo, mensagem) { return { codigo: codigo, mensagem: mensagem }; };

  var LIMITACAO_GERAL = "Apoio à interpretação, sujeito a julgamento do especialista. Não é recomendação de dose nem laudo regulatório.";

  /* =====================================================================
     1. Checagem do meio de cultura (balanço elementar)
     ===================================================================== */

  /* Ingredientes do balanço: vêm do catálogo único de meios (dados/meios.js, js/meios.js),
     na mesma ordem de busca de antes. Frações em massa pela fórmula química; nos complexos
     (complexo: true) os valores são típicos e variam por fabricante e lote. */
  var ingredientes = function () { return BioInsight.meios.ingredientesDoBalanco(); };

  /* Composição típica da biomassa seca (fração em massa). Valores de livro-texto,
     arredondados; a composição real varia com a espécie e a condição de cultivo. */
  var BIOMASSA = {
    // bactérias: tabela de composição típica citada na ficha F5 (dados/fichas.js)
    bacteria: { C: 0.50, N: 0.12, P: 0.02, S: 0.01, K: 0.01, Mg: 0.005 },
    // fungos: valores típicos ainda sem ficha de fundamentação
    fungo: { C: 0.48, N: 0.08, P: 0.015, S: 0.003, K: 0.015, Mg: 0.003 }
  };
  var ELEMENTOS = { C: "Carbono", N: "Nitrogênio", P: "Fósforo", S: "Enxofre", K: "Potássio", Mg: "Magnésio" };
  var CORRETIVO = {
    N: ["sulfato de amônio", 0.212], P: ["fosfato monopotássico (KH2PO4)", 0.228],
    S: ["sulfato de magnésio heptaidratado", 0.130], K: ["fosfato monopotássico (KH2PO4)", 0.287], Mg: ["sulfato de magnésio heptaidratado", 0.099]
  };

  var analisarMeio = function (texto, contexto, campos) {
    var avisos = [], itens = [], complexo = false, INGREDIENTES = ingredientes();
    linhas(texto).forEach(function (l) {
      var conc = numero(l[1]);
      if (isNaN(conc)) return; // cabeçalho ou linha sem número
      var chave = semAcento(l[0]).replace(/\s+/g, " ");
      var ing = INGREDIENTES.filter(function (i) { return i.aliases.some(function (a) { return chave === a || chave.replace(/[ .·]/g, "") === a.replace(/[ .·]/g, ""); }); })[0];
      if (!ing) { avisos.push({ codigo: "INGREDIENTE_DESCONHECIDO", mensagem: "\"" + l[0] + "\" não está na tabela de ingredientes e ficou fora do balanço." }); return; }
      if (conc < 0 || conc > 600) { avisos.push({ codigo: "CONCENTRACAO_INVALIDA", mensagem: "Concentração fora do limite físico em \"" + l[0] + "\": linha ignorada." }); return; }
      if (ing.complexo) complexo = true;
      itens.push({ ing: ing, conc: conc });
    });
    if (!itens.length) return recusar([erro("SEM_INGREDIENTES", "Nenhum ingrediente reconhecido. Informe uma linha por ingrediente: nome; concentração em g/L.")], avisos);
    var Yxs = campos.yxs > 0 && campos.yxs <= 1.2 ? campos.yxs : 0.5;
    var fontesC = itens.filter(function (i) { return i.ing.fonteC; });
    if (!fontesC.length) return recusar([erro("SEM_FONTE_DE_CARBONO", "Nenhuma fonte de carbono definida (açúcar ou poliol) foi informada; sem ela não há como calcular a biomassa que o meio sustenta.")], avisos);

    var tipo = contexto.processo === "fungo" ? "fungo" : "bacteria", demanda = BIOMASSA[tipo], total = {};
    Object.keys(ELEMENTOS).forEach(function (e) {
      total[e] = itens.reduce(function (s, i) { return s + i.conc * (i.ing[e] || 0); }, 0);
    });
    var substrato = fontesC.reduce(function (s, i) { return s + i.conc; }, 0), XC = substrato * Yxs;
    var capacidade = { C: XC };
    ["N", "P", "S", "K", "Mg"].forEach(function (e) { capacidade[e] = total[e] > 0 ? total[e] / demanda[e] : null; });

    // Elementos sem fonte declarada: com ingrediente complexo, entram como "não quantificado".
    var ausentes = [], naoQuantificados = [];
    ["N", "P", "S", "K", "Mg"].forEach(function (e) {
      if (capacidade[e] !== null) return;
      (complexo ? naoQuantificados : ausentes).push(e);
    });
    var MARGEM = 1.3, curtos = ["N", "P", "S", "K", "Mg"].filter(function (e) { return capacidade[e] !== null && capacidade[e] < MARGEM * XC; });
    var limitante = "C";
    ["N", "P", "S", "K", "Mg"].forEach(function (e) { if (capacidade[e] !== null && capacidade[e] < capacidade[limitante]) limitante = e; });
    var Xmax = capacidade[limitante], desperdicio = limitante === "C" ? 0 : 1 - Xmax / XC;

    var correcoes = curtos.concat(ausentes).map(function (e) {
      var c = CORRETIVO[e], falta = MARGEM * XC * demanda[e] - total[e];
      return { elemento: e, sal: c[0], gL: falta / c[1] };
    });

    var tabela = {
      cabecalho: ["Elemento", "Fornecido", "Biomassa que sustenta", "Margem sobre o carbono", "Situação"],
      linhas: Object.keys(ELEMENTOS).map(function (e) {
        var cap = capacidade[e], situacao, classe;
        if (e === "C") { situacao = limitante === "C" ? "limitante (como deve ser)" : "sobra"; classe = limitante === "C" ? "bem" : "mal"; }
        else if (cap === null) { situacao = complexo ? "só por ingrediente complexo" : "sem fonte declarada"; classe = complexo ? "razoavel" : "mal"; }
        else if (e === limitante) { situacao = "limitante"; classe = "mal"; }
        else if (cap < MARGEM * XC) { situacao = "margem curta"; classe = "mal"; }
        else { situacao = "suficiente"; classe = "bem"; }
        return [ELEMENTOS[e], f(total[e]) + " g/L", cap === null ? "—" : f(cap) + " g/L", e === "C" || cap === null ? "—" : f(cap / XC) + "×", { selo: situacao, classe: classe }];
      })
    };

    var conclusoes = [];
    if (limitante === "C") {
      conclusoes.push({
        titulo: "O carbono é o nutriente limitante",
        texto: "O meio sustenta cerca de " + f(XC) + " g/L de biomassa, definida pela fonte de carbono (" + f(substrato) + " g/L com rendimento de " + f(Yxs) + " g/g). " +
          "É a situação que os modelos cinéticos de substrato único assumem."
      });
    } else {
      conclusoes.push({
        titulo: ELEMENTOS[limitante] + " acaba antes do carbono",
        texto: "O " + ELEMENTOS[limitante].toLowerCase() + " fornecido sustenta cerca de " + f(Xmax) + " g/L de biomassa, mas o carbono daria para " + f(XC) + " g/L. " +
          "Cerca de " + f(desperdicio * 100) + "% da fonte de carbono não vira biomassa: sobra no caldo ou é desviada para outros produtos."
      });
    }
    if (total.N > 0) {
      conclusoes.push({
        titulo: "Relação carbono:nitrogênio",
        texto: "C:N em massa de " + f(total.C / total.N) + ":1. A biomassa " + (tipo === "fungo" ? "fúngica" : "bacteriana") + " típica tem C:N perto de " + f(demanda.C / demanda.N) +
          ":1; como só parte do carbono vira célula (rendimento de " + f(Yxs) + " g/g), o meio equilibrado fica perto de " + f(demanda.C / demanda.N / (Yxs * demanda.C / fontesC[0].ing.C)) + ":1."
      });
    }
    var outrosCurtos = curtos.filter(function (e) { return e !== limitante; });
    if (outrosCurtos.length) {
      conclusoes.push({
        titulo: "Outros nutrientes com margem curta",
        texto: outrosCurtos.map(function (e) { return ELEMENTOS[e] + " (" + f(capacidade[e] / XC) + "× o carbono)"; }).join(", ") +
          ". Abaixo de " + f(MARGEM) + "× o nutriente passa a limitar assim que o anterior é corrigido."
      });
    }
    if (ausentes.length) {
      conclusoes.push({
        titulo: "Elementos sem fonte declarada",
        texto: ausentes.map(function (e) { return ELEMENTOS[e]; }).join(", ") + ". Sem eles não há crescimento sustentado; confira se a receita informada está completa."
      });
    }

    var limitacoes = [
      "A composição da biomassa usada no balanço é típica de " + (tipo === "fungo" ? "fungos" : "bactérias") + " e varia com a espécie e a condição de cultivo.",
      "O rendimento de " + f(Yxs) + " g/g foi " + (campos.yxs > 0 ? "informado" : "assumido (valor comum para açúcar em cultivo aeróbio)") + "; medir na própria planta muda o resultado."
    ];
    if (complexo) limitacoes.push("Extrato de levedura e peptona entram com teores típicos de nitrogênio e fósforo, que variam por fabricante e lote; o carbono e os micronutrientes que eles trazem não foram contados.");
    if (naoQuantificados.length) limitacoes.push(naoQuantificados.map(function (e) { return ELEMENTOS[e]; }).join(", ") + ": fornecidos só pelo ingrediente complexo, sem quantificação.");
    limitacoes.push("O balanço cobre C, N, P, S, K e Mg. Micronutrientes (Fe, Zn, Mn, Cu, Co, Mo), vitaminas e oxigênio não foram avaliados.");
    limitacoes.push(LIMITACAO_GERAL);

    // o mesmo sal pode corrigir dois elementos: vale a maior das duas quantidades
    var porSal = {};
    correcoes.forEach(function (c) {
      var p = porSal[c.sal] = porSal[c.sal] || { gL: 0, elementos: [] };
      p.gL = Math.max(p.gL, c.gL); p.elementos.push(ELEMENTOS[c.elemento].toLowerCase());
    });
    var textoCorrecoes = Object.keys(porSal).map(function (sal) { return "+" + f(porSal[sal].gL) + " g/L de " + sal + " (" + porSal[sal].elementos.join(" e ") + ")"; });
    var problema = limitante !== "C" || ausentes.length > 0;
    var operador = [
      protocolo("Antes de pesar", "Verificação da balança", "padrao", "Erro de pesagem em sal de nitrogênio ou fósforo muda o nutriente limitante sem ninguém perceber.",
        "Pesar o peso-padrão de verificação na faixa que será usada.", "Leitura dentro da tolerância do POP da balança.",
        "Pesar os ingredientes.", "Limpar o prato, nivelar e repetir; se continuar fora, usar outra balança e registrar.", "Balança reprovada duas vezes: avisar o supervisor."),
      protocolo("Preparo", "Conferência da receita pesada", "dado", "A decisão desta análise depende das quantidades realmente adicionadas.",
        "Conferir cada massa pesada contra a ficha do lote, com segunda pessoa.", "Cada ingrediente a no máximo 2% do valor da ficha.",
        "Dissolver na ordem da ficha.", "Corrigir a massa antes de dissolver; se já dissolvido, descartar e refazer.", ""),
      protocolo("Preparo", "pH antes de esterilizar", "padrao", "pH fora da faixa altera a disponibilidade de fósforo e de amônio.",
        "Medir o pH do meio pronto com sonda calibrada no dia.", "Dentro de 0,2 unidade do alvo da receita.",
        "Seguir para a esterilização.", "Ajustar com ácido ou base e medir de novo.", ""),
      protocolo("Esterilização", "Separação de componentes", "padrao", "Açúcar aquecido junto com fonte de nitrogênio reage e muda a composição do meio; fosfato com amônio e magnésio pode precipitar. O efeito sobre o crescimento depende do organismo: se a planta mudar a forma de esterilizar, comparar as duas antes de adotar.",
        "Conferir se açúcar e sais de magnésio/cálcio foram esterilizados em frascos separados do restante.", "Meio límpido, sem escurecimento e sem precipitado depois de frio e misturado.",
        "Liberar o meio para uso.", "Descartar o lote de meio e refazer com esterilização separada.", "")
    ];
    if (problema) {
      operador.splice(2, 0, protocolo("Preparo", "Adição do corretivo", "dado", "O balanço mostrou nutriente que acaba antes do carbono.",
        "Confirmar com o supervisor a receita corrigida antes de pesar o corretivo.", "Receita corrigida assinada: " + textoCorrecoes.join("; ") + ".",
        "Pesar e adicionar o corretivo.", "Preparar o meio pela receita antiga e registrar que a correção não foi aplicada.", ""));
    }

    apoiar(operador, { "Verificação da balança": ["medida.massa"], "pH antes": ["medida.ph"], "Separação de componentes": ["meio.precipitacao", "meio.esterilizacao", "esterilizacao.validacao"], "Adição do corretivo": ["meio.composicao"], "Conferência da receita": ["meio.composicao"] });

    var supervisor = {
      recomendacao: problema
        ? "Reformular o meio para o carbono voltar a ser o limitante: " + textoCorrecoes.join("; ") + ". As quantidades levam cada nutriente a " + f(MARGEM) + "× a demanda da biomassa que o carbono sustenta."
        : (curtos.length ? "O carbono limita, mas há margem curta: " + textoCorrecoes.join("; ") + "." : "A receita está equilibrada para C, N, P, S, K e Mg: nenhum ajuste necessário por este balanço."),
      blocos: [
        { titulo: "Como confirmar", apoio: ["meio.limite"], texto: "Rodar a receita atual e a corrigida lado a lado, em duplicata, e medir biomassa final e açúcar residual. A correção se confirma se a biomassa subir e o residual cair." },
        { titulo: "Próximo procedimento", texto: "Com o meio corrigido, rodar um cultivo em batelada com amostragem de biomassa e substrato e enviar ao procedimento \"Cultivo em batelada\": ele mede o rendimento real, que substitui o valor " + (campos.yxs > 0 ? "informado" : "assumido") + " aqui." },
      ].concat(tipo === "fungo" && limitante === "N" ? [
        { titulo: "Antes de corrigir: qual é o produto?", apoio: ["meio.fungo"], texto: "Em fungos como Trichoderma, a limitação de nitrogênio pode ser intencional: a literatura relata as maiores produções de conídios com relação C:N muito alta, e meios ótimos de biomassa ricos em carbono com nitrogênio limitante (fichas F28 a F30). Se o produto é esporo, não corrigir o nitrogênio sem testar o efeito sobre a esporulação. Se é biomassa, a correção acima vale." }
      ] : []).concat([
        { titulo: "Substâncias a conferir", itens: ["Teor de nitrogênio do extrato de levedura ou da peptona no laudo do fabricante.", "Grau de hidratação dos sais (MgSO4 anidro tem o dobro de magnésio do heptaidratado).", "Fonte de micronutrientes: se a receita não tem solução de traços nem ingrediente complexo, é o próximo suspeito."] }
      ])
    };
    var direcao = {
      apoio: ["meio.composicao", "meio.limite"],
      decisao: problema ? "Aprovar o teste da receita corrigida" : "Manter a receita",
      condicao: problema
        ? "Hoje cerca de " + f(desperdicio * 100) + "% da fonte de carbono comprada não vira biomassa. O teste custa duas bateladas em paralelo e sais de baixo custo."
        : "O balanço não aponta desperdício de matéria-prima por desequilíbrio de nutrientes.",
      impacto: [
        ["Biomassa que o meio sustenta", f(Xmax) + " g/L", f(XC) + " g/L"],
        ["Fonte de carbono aproveitada", f((1 - desperdicio) * 100) + "%", "100%"],
        ["Biomassa por reator de " + f(contexto.volumeL) + " L, por batelada", f(Xmax * contexto.volumeL / 1000) + " kg", f(XC * contexto.volumeL / 1000) + " kg"]
      ],
      colunas: ["Indicador", "Receita atual", "Receita corrigida"],
      riscos: ["O teto de biomassa é teórico: aeração e pH podem limitar antes.", "Rendimento " + (campos.yxs > 0 ? "informado" : "assumido") + " de " + f(Yxs) + " g/g, não medido nesta planta.", "Composição da biomassa típica de livro-texto, não medida."]
    };

    return {
      ok: true, erros: [], avisos: avisos, titulo: "Balanço elementar",
      resumo: [["Biomassa que o meio sustenta", f(Xmax) + " g/L"], ["Nutriente limitante", ELEMENTOS[limitante]], ["C:N (massa)", total.N > 0 ? f(total.C / total.N) + ":1" : "—"], ["Ingredientes no balanço", String(itens.length)]],
      tabela: tabela, grafico: null, conclusoes: conclusoes, limitacoes: limitacoes,
      confianca: { nivel: complexo || !(campos.yxs > 0) ? "média" : "alta", motivos: [complexo ? "ingrediente complexo com teor típico" : "receita totalmente definida", campos.yxs > 0 ? "rendimento informado" : "rendimento assumido"] },
      metodo: "Balanço de massa elementar: frações calculadas pela fórmula química de cada ingrediente, comparadas à composição típica da biomassa seca",
      pontos: itens.length,
      metricas: { problema: problema, limitante: limitante, carbonoLimita: limitante === "C", desperdicio: desperdicio, ausentes: ausentes.length, margemCurta: curtos.length,
        complexo: complexo, fungo: tipo === "fungo", nLimitaFungo: tipo === "fungo" && limitante === "N", cn: total.N > 0 ? total.C / total.N : null,
        biomassaMax: Xmax, yxsInformado: campos.yxs > 0 },
      decisoes: {
        generico: true, recusa: false,
        manchete: problema ? ELEMENTOS[limitante] + " limita o meio: só " + f((1 - desperdicio) * 100) + "% da fonte de carbono vira biomassa." : "Meio equilibrado: o carbono é o nutriente limitante.",
        operador: operador, supervisor: supervisor, direcao: direcao
      }
    };
  };

  /* =====================================================================
     2. Contagem de viáveis (UFC)
     ===================================================================== */

  var analisarUfc = function (texto, contexto, campos) {
    var avisos = [], placas = [], controle = null;
    linhas(texto).forEach(function (l) {
      var rotulo = semAcento(l[0]), vol = numero(l[1]), col = numero(l[2]);
      if (/^(controle|branco|negativo)/.test(rotulo)) { if (!isNaN(col)) controle = (controle || 0) + col; return; }
      var bruto = l[0].replace(/\s/g, "").replace(",", ".").replace(/^10\^/, "1e").replace(/^1e\^/, "1e"), d = Number(bruto);
      if (isNaN(d) || isNaN(vol) || isNaN(col)) return;
      var fator = d < 0 ? Math.pow(10, d) : d; // "-6" é o expoente; "1e-6" já é o fator
      if (!(fator > 0 && fator <= 1) || !(vol > 0 && vol <= 10) || col < 0) { avisos.push({ codigo: "LINHA_INVALIDA", mensagem: "Linha ignorada (diluição, volume ou contagem fora do esperado): " + l.join("; ") }); return; }
      placas.push({ fator: fator, vol: vol, col: Math.round(col) });
    });
    if (placas.length < 2) return recusar([erro("POUCAS_PLACAS", "Informe ao menos duas placas, uma por linha: diluição (ex.: -6); volume plaqueado em mL; colônias contadas.")], avisos);

    var MIN = 30, MAX = 300, validas = placas.filter(function (p) { return p.col >= MIN && p.col <= MAX; });
    if (!validas.length) {
      var todasAltas = placas.every(function (p) { return p.col > MAX; });
      return recusar([erro("SEM_PLACA_CONTAVEL", "Nenhuma placa ficou entre " + MIN + " e " + MAX + " colônias. " +
        (todasAltas ? "Todas passaram do limite: plaquear diluições maiores." : "Plaquear diluições menores ou volume maior.") + " Nenhuma concentração foi calculada.")], avisos);
    }
    var N = validas.reduce(function (s, p) { return s + p.col; }, 0), Vd = validas.reduce(function (s, p) { return s + p.vol * p.fator; }, 0);
    var ufc = N / Vd, erroRel = 1.96 / Math.sqrt(N), ic = [ufc * (1 - erroRel), ufc * (1 + erroRel)];

    // réplicas por diluição: dispersão observada contra a esperada (Poisson)
    var grupos = {};
    placas.forEach(function (p) { var k = p.fator.toExponential(0) + "|" + p.vol; (grupos[k] = grupos[k] || []).push(p); });
    var dispersas = [], semReplica = 0;
    Object.keys(grupos).forEach(function (k) {
      var g = grupos[k].filter(function (p) { return p.col >= MIN && p.col <= MAX; });
      if (g.length === 1) semReplica++;
      if (g.length < 2) return;
      var media = g.reduce(function (s, p) { return s + p.col; }, 0) / g.length;
      var dp = Math.sqrt(g.reduce(function (s, p) { return s + Math.pow(p.col - media, 2); }, 0) / (g.length - 1));
      if (dp / media > Math.max(0.15, 2 / Math.sqrt(media))) dispersas.push({ fator: g[0].fator, cv: dp / media });
    });
    if (dispersas.length) avisos.push({ codigo: "REPLICAS_DISPERSAS", mensagem: "Réplicas da diluição " + dispersas.map(function (d) { return sci(d.fator) + " (CV de " + f(d.cv * 100) + "%)"; }).join(", ") + " variam mais que o esperado pelo acaso: sinal de homogeneização ou pipetagem irregular." });
    if (controle === null) avisos.push({ codigo: "SEM_CONTROLE", mensagem: "Nenhuma placa de controle negativo (diluente sem amostra) foi informada: não há como excluir contaminação do diluente ou do meio." });
    else if (controle > 0) avisos.push({ codigo: "CONTROLE_CONTAMINADO", mensagem: "O controle negativo teve " + controle + " colônia(s): a contagem pode estar inflada por contaminação." });
    if (validas.length < 2) avisos.push({ codigo: "UMA_PLACA_VALIDA", mensagem: "Só uma placa ficou na faixa contável: o resultado não tem réplica." });

    var spec = campos.especificacao > 0 ? campos.especificacao : 1e9, veredito;
    var comprometido = controle > 0;
    if (comprometido) veredito = "invalido";
    else if (ic[0] >= spec) veredito = "aprovado";
    else if (ic[1] < spec) veredito = "reprovado";
    else veredito = "inconclusivo";
    var ROTULO = { aprovado: "Lote aprovado", reprovado: "Lote reprovado", inconclusivo: "Resultado inconclusivo", invalido: "Ensaio inválido" };

    var tabela = {
      cabecalho: ["Diluição", "Volume", "Colônias", "Situação"],
      linhas: placas.map(function (p) {
        var ok = p.col >= MIN && p.col <= MAX;
        return [sci(p.fator), f(p.vol) + " mL", String(p.col), { selo: ok ? "contável" : p.col > MAX ? "acima de " + MAX : "abaixo de " + MIN, classe: ok ? "bem" : "mal" }];
      })
    };
    var conclusoes = [{
      titulo: "Concentração de células viáveis",
      texto: sci(ufc) + " UFC/mL (IC 95%: " + sci(ic[0]) + " a " + sci(ic[1]) + "), calculada com " + validas.length + " placa(s) na faixa contável e " + N + " colônias no total. " +
        "A incerteza de contagem é de ±" + f(erroRel * 100) + "%."
    }, {
      titulo: "Comparação com a especificação",
      texto: veredito === "aprovado" ? "Todo o intervalo de confiança está acima da especificação de " + sci(spec) + " UFC/mL."
        : veredito === "reprovado" ? "Todo o intervalo de confiança está abaixo da especificação de " + sci(spec) + " UFC/mL: o resultado é " + f(ufc / spec * 100) + "% do mínimo exigido."
        : veredito === "inconclusivo" ? "A especificação de " + sci(spec) + " UFC/mL cai dentro do intervalo de confiança: a contagem não permite aprovar nem reprovar."
        : "O controle negativo contaminado invalida a comparação com a especificação."
    }];
    var faltam = Math.ceil(Math.pow(1.96 / 0.1, 2)); // colônias para ±10%
    var operador = [
      protocolo("Antes de diluir", "Controle negativo", controle > 0 ? "dado" : "padrao", "Sem ele não se distingue célula do produto de contaminante do diluente ou do meio.",
        "Plaquear o diluente puro, mesmo volume, no mesmo lote de meio.", "Zero colônia depois da incubação.",
        "Usar as contagens do ensaio.", "Descartar o ensaio inteiro, trocar diluente e meio e repetir.", "Controle contaminado duas vezes: avisar o supervisor."),
      protocolo("Diluição", "Homogeneização e troca de ponteira", dispersas.length ? "dado" : "padrao", dispersas.length ? "As réplicas deste ensaio variaram mais que o esperado pelo acaso." : "Célula aderida à ponteira ou amostra mal misturada distorce todas as diluições seguintes.",
        "Agitar cada tubo antes de pipetar e usar ponteira nova a cada transferência.", "Cada tubo agitado por tempo fixo do POP e uma ponteira por transferência, registrado na ficha.",
        "Seguir para o plaqueamento.", "Refazer a série de diluição a partir da amostra original.", ""),
      protocolo("Leitura", "Faixa contável", "dado", "Fora de " + MIN + " a " + MAX + " colônias a contagem perde precisão ou as colônias se sobrepõem.",
        "Contar as placas e conferir quantas ficaram na faixa.", "Pelo menos duas placas da mesma diluição entre " + MIN + " e " + MAX + " colônias.",
        "Calcular a concentração.", "Repetir plaqueando a diluição vizinha (este lote: perto de " + sci(validas[0].fator) + ").", ""),
      protocolo("Liberação", "Lote contra a especificação", "dado", "A decisão considera a incerteza da contagem, não só o valor central.",
        "Comparar o intervalo de confiança com a especificação de " + sci(spec) + " UFC/mL.", "Limite inferior do IC 95% igual ou acima da especificação.",
        "Liberar o lote.", veredito === "inconclusivo" ? "Não liberar. Replaquear com mais réplicas e repetir a comparação." : "Reter o lote e chamar o supervisor.", "")
    ];
    apoiar(operador, { "Controle negativo": ["esterilizacao.validacao"], "Homogeneização": ["ufc.tecnica"], "Faixa contável": ["ufc.faixa"], "Lote contra": ["ufc.inoculante"] });
    var supervisor = {
      recomendacao: ROTULO[veredito] + ": " + sci(ufc) + " UFC/mL contra o mínimo de " + sci(spec) + ". " +
        (veredito === "inconclusivo" ? "Para decidir com ±10% são necessárias cerca de " + faltam + " colônias contadas na faixa válida (hoje: " + N + ")."
          : veredito === "reprovado" ? "A diferença é maior que a incerteza de contagem; replaquear não muda o veredito."
          : veredito === "invalido" ? "Repetir o ensaio com diluente e meio novos." : "Margem de " + f(Math.log10(ic[0] / spec)) + " log entre o limite inferior e a especificação."),
      blocos: [
        { titulo: "Qualidade do ensaio", itens: [
          validas.length + " de " + placas.length + " placas na faixa contável.",
          dispersas.length ? "Réplicas mais dispersas que o esperado: revisar homogeneização e pipetagem." : "Dispersão entre réplicas compatível com o acaso da contagem.",
          controle === null ? "Sem controle negativo: incluir no próximo ensaio." : controle > 0 ? "Controle negativo contaminado." : "Controle negativo limpo."
        ] },
        { titulo: "Se o lote reprovar", apoio: ["ufc.validade", "inoculo.estado"], texto: "Investigar pela ordem: viabilidade do inóculo, tempo de cultivo (colheita tardia reduz viáveis), formulação e armazenamento. Contar de novo depois de 7 dias para medir a taxa de queda." },
        { titulo: "Próximo procedimento", texto: "Baixa contagem no fim do cultivo se investiga com \"Curva de crescimento por DO\" (hora certa de colher) e \"Checagem do meio de cultura\" (nutriente que acaba cedo)." }
      ]
    };
    var direcao = {
      apoio: ["ufc.inoculante"],
      decisao: veredito === "aprovado" ? "Liberar o lote" : veredito === "reprovado" ? "Reter o lote: não atende à especificação" : veredito === "invalido" ? "Não decidir: repetir o ensaio" : "Não liberar ainda: repetir a contagem",
      condicao: veredito === "aprovado" ? "A concentração está acima do mínimo mesmo descontada a incerteza de contagem."
        : veredito === "reprovado" ? "A concentração medida é " + f(ufc / spec * 100) + "% do mínimo. Vender abaixo da especificação expõe a empresa a autuação e a falha de campo."
        : "Um novo ensaio custa um dia de incubação e evita liberar ou descartar um lote sem base.",
      colunas: ["Indicador", "Medido", "Exigido"],
      impacto: [["Células viáveis", sci(ufc) + " UFC/mL", sci(spec) + " UFC/mL"], ["Limite inferior (IC 95%)", sci(ic[0]) + " UFC/mL", "≥ " + sci(spec)], ["Incerteza de contagem", "±" + f(erroRel * 100) + "%", "—"]],
      riscos: ["A especificação usada (" + sci(spec) + " UFC/mL) foi " + (campos.especificacao > 0 ? "informada" : "assumida como padrão") + ": confirmar na norma vigente e no registro do produto.",
        "A contagem mede células cultiváveis neste meio e nesta incubação, não pureza nem eficiência agronômica.", "Um único ensaio; a variação entre amostragens do mesmo lote não foi medida."]
    };
    return {
      ok: true, erros: [], avisos: avisos, titulo: "Contagem em placa",
      resumo: [["Concentração", sci(ufc) + " UFC/mL"], ["IC 95%", sci(ic[0]) + " a " + sci(ic[1])], ["Especificação", sci(spec) + " UFC/mL"], ["Veredito", ROTULO[veredito]]],
      tabela: tabela, grafico: null, conclusoes: conclusoes,
      limitacoes: ["Faixa contável adotada: " + MIN + " a " + MAX + " colônias por placa.", "O intervalo de confiança considera só o acaso da contagem (Poisson); erro de diluição e de pipetagem não entra.", LIMITACAO_GERAL],
      confianca: { nivel: comprometido ? "baixa" : validas.length >= 2 && !dispersas.length && controle === 0 ? "alta" : "média",
        motivos: [validas.length + " placa(s) contável(is)", controle === null ? "sem controle negativo" : controle > 0 ? "controle contaminado" : "controle limpo", dispersas.length ? "réplicas dispersas" : "réplicas coerentes"] },
      metodo: "Média ponderada das placas na faixa contável (soma das colônias dividida pela soma de volume × diluição); intervalo de confiança de Poisson",
      pontos: placas.length,
      metricas: { ufc: ufc, especificacao: spec, razaoSpec: ufc / spec, aprovado: veredito === "aprovado", reprovado: veredito === "reprovado", inconclusivo: veredito === "inconclusivo",
        invalido: veredito === "invalido", semControle: controle === null, dispersas: dispersas.length, placasValidas: validas.length, colonias: N, erroRel: erroRel },
      decisoes: { generico: true, recusa: false, manchete: ROTULO[veredito] + ": " + sci(ufc) + " UFC/mL para um mínimo de " + sci(spec) + ".", operador: operador, supervisor: supervisor, direcao: direcao }
    };
  };

  /* =====================================================================
     3. Cinética enzimática (Michaelis-Menten)
     ===================================================================== */

  var analisarEnzima = function (texto, contexto, campos) {
    var S = [], v = [], avisos = [];
    linhas(texto).forEach(function (l) {
      var s = numero(l[0]), vel = numero(l[1]);
      if (isNaN(s) || isNaN(vel)) return;
      if (s <= 0 || vel < 0) { avisos.push({ codigo: "PONTO_INVALIDO", mensagem: "Ponto ignorado (substrato deve ser positivo e velocidade não negativa): " + l.join("; ") }); return; }
      S.push(s); v.push(vel);
    });
    if (S.length < 5) return recusar([erro("POUCOS_PONTOS", "São necessários ao menos 5 pontos: concentração de substrato; velocidade inicial.")], avisos);
    var uS = campos.unidadeS || "mmol/L", uV = campos.unidadeV || "µmol/min";
    var a = BioInsight.cinetica.ajustarMichaelisMenten(S, v), Vm = a.Vmax.valor, Km = a.Km.valor;
    var Smax = Math.max.apply(null, S), Smin = Math.min.apply(null, S), vmaxObs = Math.max.apply(null, v);
    if (!(a.r2 >= 0.9)) return recusar([erro("MODELO_NAO_DESCREVE", "A curva de Michaelis-Menten não descreve estes pontos (R² de " + BioInsight.fmtR2(a.r2) + "). Nenhum Km ou Vmax é emitido. Causas comuns: velocidade não inicial, inibição ou erro de diluição do substrato.")], avisos);

    var ordem = S.map(function (s, i) { return i; }).sort(function (i, j) { return S[i] - S[j]; });
    var ultimo = v[ordem[ordem.length - 1]], inibicao = ultimo < 0.9 * vmaxObs;
    if (inibicao) avisos.push({ codigo: "QUEDA_EM_ALTO_SUBSTRATO", mensagem: "A velocidade no maior substrato é menor que a máxima observada: possível inibição por substrato, que o modelo de Michaelis-Menten não descreve." });
    var saturou = Smax >= 5 * Km, cobreBaixo = Smin <= Km / 2;
    if (!saturou) avisos.push({ codigo: "SEM_SATURACAO", mensagem: "O maior substrato testado (" + f(Smax) + " " + uS + ") é só " + f(Smax / Km) + "× o Km: Vmax é extrapolado, não medido." });
    if (!cobreBaixo) avisos.push({ codigo: "SEM_PONTOS_BAIXOS", mensagem: "Não há ponto abaixo de metade do Km: o Km fica mal determinado." });
    var amp = function (p) { return p.ic95 ? p.ic95[1] / p.ic95[0] : Infinity; };
    var ic = function (p) { return p.ic95 ? f(p.ic95[0]) + " a " + f(p.ic95[1]) : "não calculado"; };

    var curvaS = [], curvaV = [];
    for (var i = 0; i <= 80; i++) { var s = Smax * 1.05 * i / 80; curvaS.push(s); curvaV.push(Vm * s / (Km + s)); }
    var niveis = [0.2, 0.5, 1, 2, 5, 10].map(function (k) { return f(k * Km); }).join("; ");

    var operador = [
      protocolo("Antes do ensaio", "Branco sem enzima", "padrao", "Parte do sinal pode vir do substrato ou do tampão, não da reação.",
        "Rodar um tubo com substrato e tampão, sem enzima, pelo mesmo tempo.", "Sinal do branco abaixo de 5% do menor ponto do ensaio.",
        "Descontar o branco e seguir.", "Preparar substrato e tampão novos e repetir o branco.", ""),
      protocolo("Antes do ensaio", "Temperatura de reação", "padrao", "A velocidade enzimática muda vários por cento por grau.",
        "Medir a temperatura dentro de um tubo de reação depois do tempo de equilíbrio.", "A no máximo 0,5 °C do alvo.",
        "Iniciar as reações.", "Esperar o equilíbrio ou ajustar o banho e medir de novo.", ""),
      protocolo("Cada ponto", "Velocidade inicial de verdade", "dado", "Km e Vmax só valem se a velocidade foi medida no trecho reto do início da reação.",
        "Medir o produto em pelo menos três tempos e conferir a reta.", "Reta com R² de pelo menos 0,98 e menos de 10% do substrato consumido.",
        "Usar a inclinação como velocidade.", "Diluir a enzima ou encurtar o tempo e repetir o ponto.", "Ponto que não fica reto em duas tentativas: avisar o supervisor."),
      protocolo("Rotina", "Substrato do ensaio de atividade", "dado", "Abaixo da saturação, a leitura muda com qualquer erro de pipetagem do substrato.",
        "Conferir a concentração de substrato usada no ensaio de rotina.", "Pelo menos " + f(10 * Km) + " " + uS + " (10× o Km, 91% de Vmax).",
        "Medir a atividade.", "Preparar o substrato na concentração correta antes de medir.", "")
    ];
    apoiar(operador, { "Branco sem enzima": ["enzima.branco"], "Temperatura de reação": ["enzima.temperatura"], "Velocidade inicial": ["enzima.inicial"], "Substrato do ensaio": ["enzima.faixa"] });
    var supervisor = {
      recomendacao: "Km de " + f(Km) + " " + uS + " (IC 95%: " + ic(a.Km) + ") e Vmax de " + f(Vm) + " " + uV + " (IC 95%: " + ic(a.Vmax) + "). " +
        (saturou && cobreBaixo ? "A faixa de substrato cobriu os dois lados do Km: os parâmetros estão medidos, não extrapolados." : "A faixa de substrato não cobriu bem a curva: repetir com os níveis abaixo antes de usar os parâmetros."),
      tabela: { cabecalho: ["Substrato", "Em múltiplos do Km", "Fração de Vmax", "Velocidade prevista"],
        linhas: [1, 3, 10, 20].map(function (k) { return [f(k * Km) + " " + uS, k + "×", f(100 * k / (1 + k)) + "%", f(Vm * k / (1 + k)) + " " + uV]; }) },
      blocos: [
        { titulo: "Níveis de substrato para o próximo ensaio", apoio: ["enzima.faixa"], texto: niveis + " " + uS + " (0,2 a 10× o Km), em duplicata. Essa distribuição determina Km e Vmax com a menor incerteza para o mesmo número de tubos." },
        { titulo: "Substâncias a conferir", itens: ["Pureza e data do substrato: substrato degradado reduz a concentração real e infla o Km.", "Presença do produto ou de sais no extrato enzimático, que podem inibir a reação.", "pH do tampão na temperatura de reação, não na de bancada."] }
      ].concat(inibicao ? [{ titulo: "Possível inibição por substrato", texto: "Testar dois níveis acima de " + f(Smax) + " " + uS + ". Se a velocidade continuar caindo, o ensaio de rotina deve usar o substrato de maior velocidade, não o maior substrato." }] : [])
    };
    var direcao = {
      apoio: ["enzima.inicial", "enzima.faixa"],
      decisao: saturou && cobreBaixo && !inibicao ? "Padronizar o ensaio de atividade em " + f(10 * Km) + " " + uS : "Autorizar a repetição do ensaio com a faixa corrigida",
      condicao: saturou && cobreBaixo && !inibicao
        ? "Com substrato a 10× o Km o ensaio lê 91% da capacidade da enzima e fica pouco sensível a erro de preparo. Lotes passam a ser comparáveis entre si."
        : "Os parâmetros atuais dependem de extrapolação. Um novo ensaio com os níveis recomendados custa uma tarde e evita padronizar o controle de qualidade sobre um valor frágil.",
      colunas: ["Substrato usado", "Capacidade aproveitada", "Substrato gasto (relativo)"],
      impacto: [[f(Km) + " " + uS + " (1× Km)", "50%", "1×"], [f(3 * Km) + " " + uS + " (3× Km)", "75%", "3×"], [f(10 * Km) + " " + uS + " (10× Km)", "91%", "10×"]],
      riscos: ["Parâmetros válidos só para o pH, a temperatura e o lote de enzima deste ensaio.", inibicao ? "Sinal de inibição por substrato, não modelada." : "Sem sinal de inibição na faixa testada; acima dela é desconhecido.", "Um único ensaio, sem repetição em outro dia."]
    };
    return {
      ok: true, erros: [], avisos: avisos, titulo: "Ajuste de Michaelis-Menten",
      resumo: [["Vmax", f(Vm) + " " + uV], ["Km", f(Km) + " " + uS], ["R²", BioInsight.fmtR2(a.r2)], ["Faixa de substrato", f(Smin / Km) + " a " + f(Smax / Km) + "× o Km"]],
      tabela: { cabecalho: ["Parâmetro", "Estimativa", "IC 95%", "Determinação"], linhas: [
        ["Vmax", f(Vm) + " " + uV, ic(a.Vmax), { selo: amp(a.Vmax) <= 1.5 ? "bem determinado" : amp(a.Vmax) <= 3 ? "razoável" : "mal determinado", classe: amp(a.Vmax) <= 1.5 ? "bem" : amp(a.Vmax) <= 3 ? "razoavel" : "mal" }],
        ["Km", f(Km) + " " + uS, ic(a.Km), { selo: amp(a.Km) <= 1.5 ? "bem determinado" : amp(a.Km) <= 3 ? "razoável" : "mal determinado", classe: amp(a.Km) <= 1.5 ? "bem" : amp(a.Km) <= 3 ? "razoavel" : "mal" }]] },
      grafico: { titulo: "Velocidade inicial", unidade: uV, eixoX: "substrato (" + uS + ")", cor: "#0b6b4f", medido: { t: S, y: v }, modelo: { t: curvaS, y: curvaV } },
      conclusoes: [
        { titulo: "Afinidade pelo substrato", texto: "Km de " + f(Km) + " " + uS + ": nessa concentração a enzima trabalha a metade da velocidade máxima." },
        { titulo: "Capacidade catalítica", texto: "Vmax de " + f(Vm) + " " + uV + " para a quantidade de enzima usada no ensaio. " + (saturou ? "A maior velocidade medida chegou a " + f(100 * vmaxObs / Vm) + "% desse valor." : "Valor extrapolado: a maior velocidade medida foi só " + f(100 * vmaxObs / Vm) + "% dele.") }
      ],
      limitacoes: ["O modelo assume velocidade inicial, um único substrato e ausência de inibição.", "Vmax é proporcional à quantidade de enzima: comparar lotes exige a mesma diluição.", LIMITACAO_GERAL],
      confianca: { nivel: saturou && cobreBaixo && !inibicao && a.r2 >= 0.99 ? "alta" : (!saturou && !cobreBaixo) || inibicao ? "baixa" : "média",
        motivos: ["R² de " + BioInsight.fmtR2(a.r2), saturou ? "faixa chega à saturação" : "sem saturação", cobreBaixo ? "há pontos abaixo do Km" : "sem pontos abaixo de Km/2"] },
      metodo: "Mínimos quadrados não linear (Nelder-Mead) sobre v = Vmax·S/(Km + S); intervalos de confiança pela aproximação linear",
      pontos: S.length,
      metricas: { Km: Km, Vmax: Vm, r2: a.r2, saturou: saturou, cobreBaixo: cobreBaixo, inibicao: inibicao, smaxKm: Smax / Km, sminKm: Smin / Km,
        ampKm: isFinite(amp(a.Km)) ? amp(a.Km) : 99, nPontos: S.length },
      decisoes: { generico: true, recusa: false, manchete: "Km de " + f(Km) + " " + uS + ": ensaio de rotina com pelo menos " + f(10 * Km) + " " + uS + " de substrato.", operador: operador, supervisor: supervisor, direcao: direcao }
    };
  };

  /* =====================================================================
     4. Curva de crescimento por densidade óptica
     ===================================================================== */

  var regressao = function (x, y) {
    var n = x.length, mx = 0, my = 0, sxy = 0, sxx = 0, syy = 0;
    for (var i = 0; i < n; i++) { mx += x[i] / n; my += y[i] / n; }
    for (var j = 0; j < n; j++) { sxy += (x[j] - mx) * (y[j] - my); sxx += Math.pow(x[j] - mx, 2); syy += Math.pow(y[j] - my, 2); }
    var b = sxy / sxx;
    return { b: b, a: my - b * mx, r2: syy > 0 ? sxy * sxy / (sxx * syy) : 0 };
  };

  var analisarCrescimento = function (texto, contexto, campos) {
    var t = [], od = [], avisos = [];
    linhas(texto).forEach(function (l) {
      var a = numero(l[0]), b = numero(l[1]);
      if (isNaN(a) || isNaN(b)) return;
      if (b <= 0) { avisos.push({ codigo: "LEITURA_NAO_POSITIVA", mensagem: "Leitura ignorada em " + l[0] + " h (DO deve ser positiva; conferir o branco)." }); return; }
      t.push(a); od.push(b);
    });
    if (t.length < 6) return recusar([erro("POUCOS_PONTOS", "São necessárias ao menos 6 leituras: tempo em horas; densidade óptica.")], avisos);
    for (var i = 1; i < t.length; i++) if (!(t[i] > t[i - 1])) return recusar([erro("TEMPO_FORA_DE_ORDEM", "Os tempos devem estar em ordem crescente e sem repetição.")], avisos);
    var odMax = Math.max.apply(null, od);
    if (odMax < 2 * od[0]) return recusar([erro("SEM_CRESCIMENTO", "A DO não chegou a dobrar no período: não há fase exponencial para medir.")], avisos);

    // janela deslizante sobre ln(DO): a maior inclinação com boa reta é a fase exponencial
    var ln = od.map(Math.log), w = t.length >= 9 ? 4 : 3, melhor = null;
    for (var k = 0; k + w <= t.length; k++) {
      var r = regressao(t.slice(k, k + w), ln.slice(k, k + w));
      if (r.b > 0 && r.r2 >= 0.98 && (!melhor || r.b > melhor.b)) melhor = { b: r.b, a: r.a, r2: r.r2, ini: k, fim: k + w - 1 };
    }
    if (!melhor) return recusar([erro("SEM_FASE_EXPONENCIAL", "Nenhum trecho de " + w + " leituras seguidas forma uma reta em escala logarítmica (R² ≥ 0,98). Amostrar com mais frequência ou conferir as leituras.")], avisos);
    // estende a janela enquanto os pontos vizinhos continuam na mesma reta
    var naReta = function (j) { return Math.abs(ln[j] - (melhor.a + melhor.b * t[j])) < 0.1; };
    while (melhor.ini > 0 && naReta(melhor.ini - 1)) melhor.ini--;
    while (melhor.fim < t.length - 1 && naReta(melhor.fim + 1)) melhor.fim++;
    var rf = regressao(t.slice(melhor.ini, melhor.fim + 1), ln.slice(melhor.ini, melhor.fim + 1));
    var mu = rf.b, td = Math.LN2 / mu, lag = Math.max(0, (ln[0] - rf.a) / mu - t[0]);
    var tIni = t[melhor.ini], tFim = t[melhor.fim], nExp = melhor.fim - melhor.ini + 1;
    var tEstac = null;
    for (var q = 0; q < t.length; q++) if (od[q] >= 0.9 * odMax) { tEstac = t[q]; break; }
    var LIMITE_LINEAR = campos.limiteLinear > 0 ? campos.limiteLinear : 0.8;
    var acima = od.filter(function (x) { return x > LIMITE_LINEAR; }).length, expAcima = od.slice(melhor.ini, melhor.fim + 1).filter(function (x) { return x > LIMITE_LINEAR; }).length;
    if (acima) avisos.push({ codigo: "LEITURA_ACIMA_DA_FAIXA_LINEAR", mensagem: acima + " leitura(s) acima de DO " + f(LIMITE_LINEAR) + ": nessa faixa a DO deixa de ser proporcional à biomassa. Diluir a amostra antes de ler." +
      (expAcima ? " " + expAcima + " delas estão na fase exponencial e subestimam a velocidade." : "") });
    if (od[0] < 0.02) avisos.push({ codigo: "LEITURA_INICIAL_BAIXA", mensagem: "A primeira leitura (" + f(od[0]) + ") está perto do ruído do equipamento: a duração da fase lag fica incerta." });
    var intervalo = (t[t.length - 1] - t[0]) / (t.length - 1);
    if (nExp < 4) avisos.push({ codigo: "POUCOS_PONTOS_NA_FASE_EXPONENCIAL", mensagem: "Só " + nExp + " leituras na fase exponencial: a velocidade tem pouca base." });

    var curvaT = [], curvaY = [];
    for (var c = 0; c <= 40; c++) { var tt = tIni + (tFim - tIni) * c / 40; curvaT.push(tt); curvaY.push(Math.exp(rf.a + rf.b * tt)); }
    var tTransf = [tIni + (tFim - tIni) * 0.4, tFim], amostragem = Math.max(0.25, Math.round(td / 2 * 4) / 4);

    var operador = [
      protocolo("Antes de ler", "Branco do equipamento", "padrao", "Leitura sem branco soma a turbidez do meio à da cultura.",
        "Zerar com meio estéril do mesmo lote, na mesma cubeta ou placa.", "Branco lendo zero, com variação de até 0,005.",
        "Ler as amostras.", "Limpar a cubeta, trocar o meio do branco e zerar de novo.", ""),
      protocolo("Cada leitura", "Diluição acima da faixa linear", acima ? "dado" : "padrao", acima ? "Este ensaio teve " + acima + " leitura(s) acima da faixa linear." : "Acima da faixa linear a DO subestima a biomassa.",
        "Conferir a leitura direta antes de registrar.", "Leitura de até " + f(LIMITE_LINEAR) + ".",
        "Registrar o valor.", "Diluir com meio estéril (1:5 ou 1:10), ler de novo e multiplicar pelo fator.", ""),
      protocolo("Durante", "Frequência de amostragem", intervalo > td / 1.5 ? "dado" : "padrao", "Com tempo de duplicação de " + f(td) + " h, amostras espaçadas demais perdem a fase exponencial.",
        "Conferir o intervalo entre leituras programado.", "Uma leitura a cada " + f(amostragem) + " h ou menos entre " + f(tIni) + " e " + f(tFim) + " h.",
        "Manter o plano.", "Encurtar o intervalo no trecho indicado.", ""),
      protocolo("Transferência", "Hora de usar a cultura como inóculo", "dado", "Inóculo tirado da fase exponencial retoma o crescimento sem nova fase lag.",
        "Ler a DO antes de transferir.", "Entre " + f(tTransf[0]) + " e " + f(tTransf[1]) + " h de cultivo e DO entre " + f(Math.exp(rf.a + rf.b * tTransf[0])) + " e " + f(Math.exp(rf.a + rf.b * tTransf[1])) + ".",
        "Transferir.", "Antes da janela: esperar e ler de novo. Depois da janela: preparar nova pré-cultura.", "")
    ];
    apoiar(operador, { "Branco do equipamento": ["do.branco"], "Frequência de amostragem": ["batelada.amostragem"], "Diluição acima": ["do.linear"], "Hora de usar": ["do.lag"] });
    var supervisor = {
      recomendacao: "Velocidade específica de " + f(mu) + " h⁻¹ (tempo de duplicação de " + f(td) + " h), medida em " + nExp + " leituras entre " + f(tIni) + " e " + f(tFim) + " h (R² " + BioInsight.fmtR2(rf.r2) + "). " +
        "Fase lag de " + f(lag) + " h." + (lag > 2 * td ? " A lag é longa (mais de duas duplicações): revisar idade e condição do inóculo." : ""),
      blocos: [
        { titulo: "Janela de transferência do inóculo", apoio: ["inoculo.estado"], texto: "Entre " + f(tTransf[0]) + " e " + f(tTransf[1]) + " h. Fora dela a cultura ainda está diluída demais ou já saiu da fase exponencial." },
        { titulo: "O que mudar no experimento", apoio: ["batelada.amostragem", "do.linear"], itens: [
          "Amostrar a cada " + f(amostragem) + " h entre " + f(tIni) + " e " + f(tFim) + " h para ter ao menos 6 leituras na fase exponencial.",
          acima ? "Diluir toda amostra acima de DO " + f(LIMITE_LINEAR) + " antes de ler." : "Manter as leituras dentro da faixa linear.",
          "Fazer a curva de calibração DO × peso seco para converter leitura em g/L."
        ] },
        { titulo: "Próximo procedimento", texto: "Com a calibração em g/L e a medida do substrato, enviar ao \"Cultivo em batelada\": ele entrega rendimento, hora ótima de colheita e ganho de produtividade." }
      ]
    };
    var pronto = tTransf[0], direcao = {
      apoio: ["inoculo.estado"],
      decisao: nExp >= 4 && !expAcima ? "Adotar a janela de transferência no POP de preparo de inóculo" : "Repetir a curva antes de padronizar",
      condicao: nExp >= 4 && !expAcima
        ? "A cultura fica pronta para inocular entre " + f(tTransf[0]) + " e " + f(tTransf[1]) + " h. Fixar essa janela elimina a fase lag no reator e torna a duração das bateladas previsível."
        : "A fase exponencial tem poucas leituras ou leituras fora da faixa linear. Uma nova curva custa um dia e dá base para o POP.",
      colunas: ["Indicador", "Valor", "Uso"],
      impacto: [["Tempo até o inóculo ficar pronto", f(pronto) + " h", "programação do turno"], ["Tempo de duplicação", f(td) + " h", "previsão da duração do cultivo"], ["Fim do crescimento", tEstac === null ? "—" : f(tEstac) + " h", "depois disso o reator não rende"]],
      riscos: ["A DO mede turbidez, não célula viva: célula morta e precipitado também contam.", "Válido para este meio, temperatura e agitação.", "Uma única curva, sem réplica biológica."]
    };
    return {
      ok: true, erros: [], avisos: avisos, titulo: "Fases do crescimento",
      resumo: [["Velocidade específica", f(mu) + " h⁻¹"], ["Tempo de duplicação", f(td) + " h"], ["Fase lag", f(lag) + " h"], ["DO máxima", f(odMax)]],
      tabela: { cabecalho: ["Fase", "Período", "Base"], linhas: [
        ["Lag", f(t[0]) + " a " + f(t[0] + lag) + " h", "cruzamento da reta exponencial com a DO inicial"],
        ["Exponencial", f(tIni) + " a " + f(tFim) + " h", nExp + " leituras, R² " + BioInsight.fmtR2(rf.r2)],
        ["Desaceleração e estacionária", tEstac === null ? "—" : "a partir de " + f(tEstac) + " h", "DO acima de 90% da máxima"]] },
      grafico: { titulo: "Densidade óptica", unidade: "DO", eixoX: "tempo (h)", cor: "#0b6b4f", medido: { t: t, y: od }, modelo: { t: curvaT, y: curvaY } },
      conclusoes: [
        { titulo: "Velocidade de crescimento", texto: "Na fase exponencial a cultura cresce a " + f(mu) + " h⁻¹, dobrando a cada " + f(td) + " h." },
        { titulo: "Adaptação inicial", texto: "A fase lag durou cerca de " + f(lag) + " h, o equivalente a " + f(lag / td) + " duplicações perdidas." },
        { titulo: "Fim do crescimento", texto: tEstac === null ? "A cultura não chegou à fase estacionária no período medido." : "A DO atinge 90% do máximo (" + f(odMax) + ") em " + f(tEstac) + " h." }
      ],
      limitacoes: ["A velocidade vem só da DO: sem medida de substrato não há rendimento nem Ks.", "Faixa linear adotada até DO " + f(LIMITE_LINEAR) + "; o limite real depende do equipamento e do organismo.", LIMITACAO_GERAL],
      confianca: { nivel: nExp >= 5 && !expAcima && rf.r2 >= 0.99 ? "alta" : nExp < 4 || expAcima ? "baixa" : "média",
        motivos: [nExp + " leituras na fase exponencial", "R² de " + BioInsight.fmtR2(rf.r2), expAcima ? "leituras exponenciais acima da faixa linear" : "fase exponencial dentro da faixa linear"] },
      metodo: "Regressão linear de ln(DO) contra o tempo em janela deslizante; fase exponencial = trecho de maior inclinação com R² ≥ 0,98; lag pelo cruzamento da reta com a DO inicial",
      pontos: t.length,
      metricas: { mu: mu, td: td, lag: lag, lagLonga: lag > 2 * td, nExp: nExp, expAcima: expAcima, acimaLinear: acima, odMax: odMax, odInicialBaixa: od[0] < 0.02,
        amostragemEspacada: intervalo > td / 1.5, estacionaria: tEstac !== null, r2: rf.r2 },
      decisoes: { generico: true, recusa: false, manchete: "Inóculo pronto entre " + f(tTransf[0]) + " e " + f(tTransf[1]) + " h; a cultura dobra a cada " + f(td) + " h.", operador: operador, supervisor: supervisor, direcao: direcao }
    };
  };

  /* ---------- catálogo ---------- */

  BioInsight.PROCEDIMENTOS = {
    batelada: {
      nome: "Cultivo em batelada", descricao: "Biomassa e substrato ao longo do tempo: ajusta o modelo cinético, simula cenários e indica a hora de colheita.",
      temas: ["batch fermentation kinetics", "Monod", "specific growth rate", "biomass yield", "volumetric productivity"]
    },
    meio: {
      nome: "Checagem do meio de cultura", descricao: "Balanço de carbono, nitrogênio, fósforo, enxofre, potássio e magnésio da receita: qual nutriente acaba primeiro e quanta biomassa o meio sustenta.",
      colunas: "ingrediente; concentração (g/L)",
      campos: [{ id: "yxs", rotulo: "Rendimento esperado Yx/s (g/g, opcional)", dica: "em branco: 0,5" }],
      exemplo: "glicose; 40\nsulfato de amônio; 2\nKH2PO4; 1\nMgSO4.7H2O; 0,5\nextrato de levedura; 1",
      analisar: analisarMeio,
      temas: ["culture medium formulation", "elemental composition of biomass", "carbon nitrogen ratio", "limiting nutrient", "medium sterilization"]
    },
    ufc: {
      nome: "Contagem de viáveis (UFC)", descricao: "Diluição seriada e contagem em placa: concentração de células viáveis com intervalo de confiança e veredito do lote contra a especificação.",
      colunas: "diluição (ex.: -6); volume plaqueado (mL); colônias — e uma linha \"controle; volume; colônias\"",
      campos: [{ id: "especificacao", rotulo: "Especificação mínima (UFC/mL)", dica: "em branco: 1e9" }],
      exemplo: "controle; 0,1; 0\n-5; 0,1; 412\n-5; 0,1; 389\n-6; 0,1; 47\n-6; 0,1; 39\n-6; 0,1; 44\n-7; 0,1; 5\n-7; 0,1; 3",
      analisar: analisarUfc,
      temas: ["viable plate count", "colony forming units", "serial dilution", "inoculant quality control", "countable range"]
    },
    enzima: {
      nome: "Cinética enzimática", descricao: "Velocidade inicial por concentração de substrato: Km e Vmax (Michaelis-Menten), qualidade da faixa testada e substrato para o ensaio de rotina.",
      colunas: "substrato; velocidade inicial",
      campos: [{ id: "unidadeS", rotulo: "Unidade do substrato", dica: "mmol/L", texto: true }, { id: "unidadeV", rotulo: "Unidade da velocidade", dica: "µmol/min", texto: true }],
      exemplo: "0,25; 5,4\n0,5; 10,3\n1; 16,2\n2; 25,6\n4; 32,9\n8; 40,6\n16; 43,9",
      analisar: analisarEnzima,
      temas: ["Michaelis-Menten kinetics", "enzyme assay", "initial rate", "Km Vmax determination", "substrate inhibition"]
    },
    crescimento: {
      nome: "Curva de crescimento por DO", descricao: "Densidade óptica ao longo do tempo: fase lag, velocidade específica, tempo de duplicação e janela para usar a cultura como inóculo.",
      colunas: "tempo (h); densidade óptica",
      campos: [{ id: "limiteLinear", rotulo: "Limite da faixa linear de DO (opcional)", dica: "em branco: 0,8" }],
      exemplo: "0; 0,05\n1; 0,05\n2; 0,06\n3; 0,10\n4; 0,18\n5; 0,33\n6; 0,58\n7; 0,95\n8; 1,35\n9; 1,62\n10; 1,75\n11; 1,80\n12; 1,81",
      analisar: analisarCrescimento,
      temas: ["bacterial growth curve", "optical density", "lag phase", "doubling time", "inoculum preparation"]
    }
  };

  Object.keys(BioInsight.PROCEDIMENTOS).forEach(function (id) { BioInsight.PROCEDIMENTOS[id].familia = "Bioprocessos e microbiologia"; });

  BioInsight.procedimentoNumero = numero;
  // utilidades compartilhadas com js/procedimentos-2.js
  BioInsight.procUtil = { numero: numero, linhas: linhas, sci: sci, protocolo: protocolo, apoiar: apoiar, recusar: recusar,
    erro: erro, semAcento: semAcento, regressao: regressao, LIMITACAO_GERAL: LIMITACAO_GERAL };
})();
