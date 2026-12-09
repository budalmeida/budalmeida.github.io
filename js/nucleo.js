/* BioInsight — núcleo da análise, sem DOM: recebe a entrada, roda o procedimento,
   gera as opções de decisão e devolve tudo num só objeto. A tela (js/app.js) só desenha;
   os testes (testes/nucleo-2.js) chamam estas mesmas funções. */

var BioInsight = window.BioInsight || {};

(function () {
  var f = function (x) { return BioInsight.fmt(x); };
  BioInsight.CAMPOS_PARAMETROS = ["mumax", "Ks", "Yxs", "KI", "X0", "S0", "duracao"];

  /* Sem dado medido: valida os parâmetros e simula a batelada que eles descrevem. */
  var simularInformado = function (par) {
    var erros = [], rotulos = { mumax: "μmax", Ks: "Ks", Yxs: "Yx/s", KI: "KI", X0: "biomassa inicial", S0: "substrato inicial", duracao: "duração" };
    var limites = { mumax: 10, Ks: 600, Yxs: 5, KI: 1e5, X0: 250, S0: 600, duracao: 2000 };
    BioInsight.CAMPOS_PARAMETROS.forEach(function (n) {
      var v = par[n];
      if (n === "KI" && (v === null || v === undefined)) return;
      if (v === null || v === undefined) erros.push({ codigo: "PARAMETRO_AUSENTE", mensagem: "Falta informar " + rotulos[n] + "." });
      else if (!(v > 0) || v > limites[n]) erros.push({ codigo: "PARAMETRO_INVALIDO", mensagem: "Valor fora do limite físico em " + rotulos[n] + " (aceito: maior que zero e até " + f(limites[n]) + ")." });
    });
    var validacao = { ok: !erros.length, informado: true, erros: erros, avisos: [], serie: null };
    if (erros.length) return { validacao: validacao, analise: null };
    var p = { mumax: par.mumax, Ks: par.Ks, Yxs: par.Yxs, X0: par.X0, S0: par.S0 }, tempos = [];
    if (par.KI) p.KI = par.KI;
    for (var i = 0; i <= 12; i++) tempos.push(par.duracao * i / 12);
    var sim = BioInsight.cinetica.simular(p, tempos), parametros = {};
    Object.keys(p).forEach(function (n) { parametros[n] = { valor: p[n], ic95: null, amplitude: Infinity }; });
    validacao.serie = { t: tempos, X: sim.X, S: sim.S, pH: [], T: [] };
    validacao.avisos.push({ codigo: "SEM_DADO_MEDIDO", mensagem: "Nenhuma medida foi enviada: os parâmetros foram informados e não podem ser conferidos contra um experimento." });
    var modelo = { modelo: p.KI ? "haldane" : "monod", parametros: parametros, p: p, r2X: NaN, r2S: NaN, ajustado: sim };
    return { validacao: validacao, analise: { informado: true, monod: modelo, haldane: modelo, deltaAic: NaN, inibicao: !!p.KI, escolhido: modelo } };
  };
  BioInsight.simularInformado = simularInformado;

  /* Cultivo em batelada: CSV (entrada.texto) ou parâmetros informados (entrada.parametros). */
  BioInsight.rodarBatelada = function (entrada) {
    var validacao, analise;
    if (entrada.parametros) {
      var inf = simularInformado(entrada.parametros);
      validacao = inf.validacao; analise = inf.analise;
    } else {
      validacao = BioInsight.validar(BioInsight.lerCsv(entrada.texto));
      analise = validacao.ok ? BioInsight.cinetica.analisarBatelada(validacao.serie) : null;
    }
    var interpretacao = analise ? BioInsight.interpretar(validacao, analise, entrada) : null;
    var decisoes = analise ? BioInsight.decidir(validacao, analise, interpretacao, entrada.contexto) : null;
    var condicoes = BioInsight.ensaio ? BioInsight.ensaio.condicoes(entrada, decisoes && decisoes.metricas) : {};
    if (decisoes && !decisoes.recusa && BioInsight.opcoes) {
      var r = { metricas: decisoes.metricas, confianca: interpretacao && interpretacao.confianca, avisos: validacao.avisos };
      BioInsight.opcoes.anexar(decisoes, BioInsight.opcoes.gerar("batelada", r, (entrada.contexto || {}).objetivo, condicoes, extrasDe(entrada, "batelada")));
    }
    return { tipo: "batelada", entrada: entrada, validacao: validacao, analise: analise, interpretacao: interpretacao, decisoes: decisoes, resultado: null, meio: null, condicoes: condicoes };
  };

  /* O que a finalidade acrescenta à ordenação: os conceitos dos objetivos ainda pendentes
     ganham peso nas opções que tocam neles (js/opcoes.js). */
  var extrasDe = function (entrada, procId, registros) {
    if (!entrada.finalidade || !BioInsight.finalidades) return null;
    return { conceitosPendentes: BioInsight.finalidades.conceitosPendentes(entrada.finalidade, procId, registros || [], entrada.objetivosAtivos) };
  };

  /* Procedimentos do catálogo: texto canônico (ver js/entrada.js) e campos numéricos.
     O meio escolhido (etapa Meio e substrato) vai ao procedimento em contexto.meio, e as condições
     do ensaio (com as variáveis do meio) vão às decisões como "ctx.<variável>". */
  BioInsight.rodarProcedimento = function (entrada) {
    var proc = BioInsight.PROCEDIMENTOS[entrada.procedimento];
    var meio = BioInsight.ensaio ? BioInsight.ensaio.meioDe(entrada) : null;
    var contexto = {}, k;
    for (k in (entrada.contexto || {})) contexto[k] = entrada.contexto[k];
    if (meio) contexto.meio = meio;
    var r = proc.analisar(entrada.texto, contexto, entrada.campos || {});
    var objetivo = (entrada.contexto || {}).objetivo || "produtividade";
    var condicoes = r.ok && BioInsight.ensaio ? BioInsight.ensaio.condicoes(entrada, r.metricas) : {};
    if (r.ok && r.decisoes) {
      if (!r.decisoes.objetivo) r.decisoes.objetivo = (BioInsight.OBJETIVOS || {})[objetivo] || "";
      if (BioInsight.opcoes) BioInsight.opcoes.anexar(r.decisoes, BioInsight.opcoes.gerar(entrada.procedimento, r, objetivo, condicoes, extrasDe(entrada, entrada.procedimento)));
    }
    var validacao = { ok: r.ok, generico: true, erros: r.erros || [], avisos: r.avisos || [], serie: null,
      // curadoria determinística (js/curadoria.js): o que foi conferido no dado, com a base de cada item
      verificacoes: r.ok && BioInsight.curadoria ? BioInsight.curadoria.verificar(entrada.procedimento, r, entrada) : null };
    var interpretacao = r.ok ? { recusa: false, confianca: r.confianca, conclusoes: r.conclusoes, limitacoes: r.limitacoes } : null;
    return { tipo: "procedimento", entrada: entrada, validacao: validacao, analise: null, interpretacao: interpretacao, decisoes: r.ok ? r.decisoes : null, resultado: r.ok ? r : null, meio: meio, condicoes: condicoes };
  };

  BioInsight.executar = function (entrada) {
    return entrada.procedimento && entrada.procedimento !== "batelada" ? BioInsight.rodarProcedimento(entrada) : BioInsight.rodarBatelada(entrada);
  };

  /* Reordena as opções para outro objetivo sem rodar a análise de novo. */
  BioInsight.reordenarOpcoes = function (u, objetivo) {
    if (!u || !u.decisoes || !u.decisoes.opcoes) return;
    var procId = u.tipo === "batelada" ? "batelada" : u.entrada.procedimento;
    var r = u.tipo === "batelada" ? { metricas: u.decisoes.metricas, confianca: u.interpretacao && u.interpretacao.confianca, avisos: u.validacao.avisos } : u.resultado;
    var sup = u.decisoes.supervisor;
    if (sup && sup.blocos) sup.blocos = sup.blocos.filter(function (b) { return b.titulo.indexOf("Opções de mudança") !== 0; });
    var suporte = {};
    u.decisoes.opcoes.forEach(function (o) { if (o.suporte) suporte[o.id] = o.suporte; });
    var lista = BioInsight.opcoes.gerar(procId, r, objetivo, u.condicoes || {}, extrasDe(u.entrada, procId));
    lista.forEach(function (o) { if (suporte[o.id]) o.suporte = suporte[o.id]; });
    BioInsight.opcoes.anexar(u.decisoes, Object.keys(suporte).length ? BioInsight.opcoes.ranquear(lista, objetivo) : lista);
    u.objetivoOpcoes = objetivo;
    return u.decisoes.opcoes;
  };

  /* O juiz respondeu: suporte por opção ("aprovada", "em_parte", "hipotese") e nova ordem.
     Opções sem veredicto ainda ficam como estavam. */
  BioInsight.aplicarSuporte = function (u, mapa) {
    if (!u || !u.decisoes || !u.decisoes.opcoes) return;
    var mudou = false;
    u.decisoes.opcoes.forEach(function (o) { if (mapa[o.id] && o.suporte !== mapa[o.id]) { o.suporte = mapa[o.id]; mudou = true; } });
    if (!mudou) return;
    var objetivo = u.objetivoOpcoes || (u.entrada.contexto || {}).objetivo || "produtividade";
    var sup = u.decisoes.supervisor;
    if (sup && sup.blocos) sup.blocos = sup.blocos.filter(function (b) { return b.titulo.indexOf("Opções de mudança") !== 0; });
    BioInsight.opcoes.anexar(u.decisoes, BioInsight.opcoes.ranquear(u.decisoes.opcoes, objetivo));
  };
})();
