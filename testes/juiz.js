/* BioInsight — testes da camada de conhecimento (conceitos, faixas, relações) e das
   afirmações enviadas ao juiz. Sem DOM e sem rede. Rodam no navegador e no Node. */
window.BioInsight = window.BioInsight || {};
(function () {
  var B = window.BioInsight, T = B.testesNucleo = B.testesNucleo || [];
  var teste = function (grupo, nome, fn) { T.push({ grupo: grupo, nome: nome, fn: fn }); };
  var afirmar = function (cond, msg) { if (!cond) throw new Error(msg || "falhou"); };
  var ficha = function (id) { return (B.FICHAS || []).filter(function (f) { return f.id === id; })[0]; };
  var PRIORITARIOS = ["etanol", "micropropagacao", "cim", "desinfestacao"];
  var exemplo = function (proc, organismo, condicoes) {
    var P = B.PROCEDIMENTOS[proc];
    return B.executar({ procedimento: proc, texto: P.exemplo, campos: {}, contexto: { objetivo: "produtividade" }, organismo: organismo || "", substrato: "", condicoes: condicoes || {} });
  };

  /* ---------- integridade ---------- */
  teste("Conhecimento", "toda relação liga conceitos existentes e cita fichas que existem", function () {
    var erros = [];
    (B.RELACOES || []).forEach(function (r) {
      if (!B.conceitos.obter(r.de)) erros.push(r.id + ": de " + r.de);
      if (!B.conceitos.obter(r.para)) erros.push(r.id + ": para " + r.para);
      (r.fontes || []).forEach(function (x) { if (!ficha(x.fonte)) erros.push(r.id + ": ficha " + x.fonte); });
      if (!(r.fontes || []).some(function (x) { return x.papel === "vale" || x.papel === "faixa"; })) erros.push(r.id + ": sem fonte que sustente");
      if (["+", "-", "nao-monotonico"].indexOf(r.sinal) < 0) erros.push(r.id + ": sinal");
    });
    afirmar(!erros.length, erros.join("; "));
    return (B.RELACOES || []).length + " relações";
  });
  teste("Conhecimento", "condições das relações usam métricas e campos que existem", function () {
    var erros = [];
    (B.RELACOES || []).forEach(function (r) {
      r.procedimentos.forEach(function (proc) {
        var m = exemplo(proc).resultado.metricas;
        var campos = B.ensaio.variaveisConhecidas(proc);
        ["valeQuando", "naoValeQuando", "inverteQuando"].forEach(function (k) {
          B.opcoes.metricasDoGatilho(r[k]).forEach(function (nome) {
            if (nome.indexOf("ctx.") === 0) { if (campos.indexOf(nome.slice(4)) < 0) erros.push(r.id + ": " + nome); }
            else if (!(nome in m)) erros.push(r.id + ": métrica " + nome);
          });
        });
      });
    });
    afirmar(!erros.length, erros.join("; "));
  });
  teste("Conhecimento", "faixas: limites coerentes, cortes crescentes e fontes existentes", function () {
    var erros = [];
    (B.FAIXAS || []).forEach(function (f) {
      if (!(f.min < f.max)) erros.push(f.id + ": min/max");
      for (var i = 1; i < f.cortes.length; i++) if (!(f.cortes[i].ate > f.cortes[i - 1].ate)) erros.push(f.id + ": cortes");
      (f.fontes || []).forEach(function (id) { if (!ficha(id)) erros.push(f.id + ": " + id); });
      if (!(f.fontes || []).length) erros.push(f.id + ": sem fonte");
    });
    Object.keys(B.CONTEXTO_FAIXAS).forEach(function (p) {
      Object.keys(B.CONTEXTO_FAIXAS[p]).forEach(function (c) {
        B.candidatasDaFaixa(B.CONTEXTO_FAIXAS[p][c]).forEach(function (par) {
          if (!B.faixas.obter(par[0])) erros.push(p + "." + c + ": faixa " + par[0]);
          if (par[1].indexOf("ctx.") === 0 && B.ensaio.variaveisConhecidas(p).indexOf(par[1].slice(4)) < 0) erros.push(p + "." + c + ": " + par[1]);
        });
      });
    });
    afirmar(!erros.length, erros.join("; "));
  });
  teste("Conhecimento", "conceitos dos 3 procedimentos têm texto e pelo menos uma fonte", function () {
    var erros = [];
    PRIORITARIOS.forEach(function (p) {
      B.ETAPAS_PROCEDIMENTO[p].forEach(function (e) {
        e.conceitos.forEach(function (k) {
          var c = B.conceitos.obter(k);
          if (!c) { erros.push(p + "/" + e.id + ": " + k + " não existe"); return; }
          if (!c.explica) erros.push(k + ": sem explicação");
          if (!B.conceitos.fontes(k).length) erros.push(k + ": sem fonte");
        });
      });
    });
    Object.keys(B.CONCEITOS_TEXTO).forEach(function (k) {
      (B.CONCEITOS_TEXTO[k].fontes || []).forEach(function (ref) { if (!/^doi:/.test(ref) && !ficha(ref)) erros.push(k + ": " + ref); });
      if (!B.CONCEITOS_GRAFO[k]) erros.push(k + ": fora do grafo");
    });
    afirmar(!erros.length, erros.join("; "));
  });
  teste("Conhecimento", "trechos literais das fichas têm no máximo 15 palavras", function () {
    var longos = (B.FICHAS || []).filter(function (f) { return f.trecho && f.trecho.trim().split(/\s+/).length > 15; }).map(function (f) { return f.id; });
    afirmar(!longos.length, longos.join(", "));
  });

  /* ---------- meio de cultura (dados/meios.js, js/meios.js) ---------- */
  teste("Meio", "todo componente aponta para um conceito da teia que tem fonte", function () {
    var erros = [];
    Object.keys(B.COMPONENTES).forEach(function (id) {
      var c = B.COMPONENTES[id], chaves = [c.conceito].concat(Object.keys(c.conceitoPor || {}).map(function (p) { return c.conceitoPor[p]; }));
      chaves.forEach(function (k) {
        if (!B.conceitos.obter(k)) erros.push(id + ": conceito " + k + " não existe");
        else if (!B.conceitos.fontes(k).length) erros.push(id + ": conceito " + k + " sem fonte");
      });
      if (["g/L", "mg/L", "×"].indexOf(c.unidade) < 0) erros.push(id + ": unidade " + c.unidade);
    });
    afirmar(!erros.length, erros.join("; "));
    return Object.keys(B.COMPONENTES).length + " componentes";
  });
  teste("Meio", "meios-base: fontes existentes, componentes do catálogo e procedimentos válidos", function () {
    var erros = [];
    Object.keys(B.MEIOS_BASE).forEach(function (id) {
      var b = B.meios.base(id);
      if (!(b.fontes || []).length) erros.push(id + ": sem fonte");
      (b.fontes || []).forEach(function (f) { if (!ficha(f)) erros.push(id + ": ficha " + f); });
      (b.componentes || []).concat(b.complementos || []).forEach(function (c) { if (!B.COMPONENTES[c[0]]) erros.push(id + ": componente " + c[0]); });
      (b.procs || []).forEach(function (p) { if (!B.PROCEDIMENTOS[p]) erros.push(id + ": procedimento " + p); });
    });
    Object.keys(B.MEIO_PADRAO).concat(Object.keys(B.MEIOS_EXEMPLO)).forEach(function (p) {
      var id = B.MEIO_PADRAO[p] || B.MEIOS_EXEMPLO[p].base;
      if (!B.MEIOS_BASE[id] || B.meios.base(id).procs.indexOf(p) < 0) erros.push(p + ": meio " + id);
    });
    afirmar(!erros.length, erros.join("; "));
  });
  teste("Meio", "nomes aceitos (aliases) não se repetem entre componentes", function () {
    var visto = {}, erros = [];
    Object.keys(B.COMPONENTES).forEach(function (id) {
      (B.COMPONENTES[id].aliases || []).forEach(function (a) { var k = a.replace(/[ .·]/g, ""); if (visto[k] && visto[k] !== id) erros.push(a + ": " + visto[k] + " e " + id); visto[k] = id; });
    });
    afirmar(!erros.length, erros.join("; "));
  });
  teste("Meio", "texto livre vira componente; o MS tem cerca de 840 mg/L de N (60 mM)", function () {
    var M = B.meios;
    afirmar(M.normalizar(" Sacarose ") === "sacarose" && M.normalizar("KNO3") === "nitrato-potassio" && M.normalizar("Gelrite") === "gelana" && M.normalizar("MgSO4.7H2O") === "sulfato-magnesio", "normalizar");
    afirmar(M.normalizar("pó de pirlimpimpim") === null, "desconhecido deveria dar null");
    var ms = M.analisar(M.resolver("micropropagacao", { base: "ms" }), "micropropagacao");
    afirmar(Math.abs(ms.mgL.N - 841) < 5, "N do MS: " + ms.mgL.N);
    afirmar(Math.abs(ms.NH4 * 1000 - 289) < 3 && Math.abs(ms.NO3 * 1000 - 552) < 5, "NH4/NO3: " + ms.NH4 + " / " + ms.NO3);
    var meia = M.analisar(M.resolver("micropropagacao", { base: "ms-meia" }), "micropropagacao");
    afirmar(Math.abs(meia.mgL.N - ms.mgL.N / 2) < 1, "½ MS: N pela metade");
    afirmar(M.base("ms-meia").componentes.filter(function (c) { return c[0] === "mio-inositol"; })[0][1] === 100, "½ MS: mio-inositol inteiro");
    var ca = M.resolver("cim", { base: "camhb" }).componentes;
    var v = function (id) { return ca.filter(function (c) { return c.id === id; })[0].valor; };
    afirmar(v("calcio") >= 20 && v("calcio") <= 25 && v("magnesio") >= 10 && v("magnesio") <= 12.5, "cátions do CAMHB");
  });
  teste("Meio", "o meio informa ao ensaio: gelificante, ágar, sacarose, cátions, base do açúcar", function () {
    var M = B.meios;
    var micro = M.variaveis("micropropagacao", M.resolver("micropropagacao", { base: "ms" }));
    afirmar(JSON.stringify(micro) === JSON.stringify({ meio: "MS", substrato: "sacarose", sacarose: 30, gelificante: "ágar", agar: 7, ph: 5.8 }), JSON.stringify(micro));
    var gel = M.variaveis("micropropagacao", M.resolver("micropropagacao", { base: "ms", componentes: [["nitrato-amonio", 1.65], ["sacarose", 30], ["gelana", 2.5]] }));
    afirmar(gel.gelificante === "gelana" && gel.gelana === 2.5 && gel.agar === undefined, JSON.stringify(gel));
    var cim = M.variaveis("cim", M.resolver("cim", { base: "camhb" }));
    afirmar(JSON.stringify(cim) === JSON.stringify({ meio: "Mueller-Hinton ajustado em cátions", calcio: 22.5, magnesio: 11.25, ph: 7.3 }), JSON.stringify(cim));
    var et = M.variaveis("etanol", M.resolver("etanol", { base: "caldo-cana" }));
    afirmar(et.meio === "caldo de cana" && et.baseAcucar === "ART" && et.suplementoN === false && et.substrato === "ART (caldo de cana)", JSON.stringify(et));
    var comN = M.variaveis("etanol", M.resolver("etanol", { base: "melaco", componentes: [["art", null], ["ureia", 0.5]] }));
    afirmar(comN.suplementoN === true && comN.nitrogenio === 234, JSON.stringify(comN));
    var trat = M.efetivo(M.resolver("micropropagacao", { base: "ms" }), "BAP 1,0 mg/L");
    afirmar(trat.componentes.some(function (c) { return c.id === "bap" && c.valor === 1 && c.doTratamento; }), "regulador do tratamento");
  });

  /* ---------- decisões que leem o meio (dados/decisoes.js com ctx.*) ---------- */
  var comMeio = function (proc, extra) {
    var ex = B.ensaio.doExemplo(proc), E = B.entrada, o = { procedimento: proc, texto: E.paraTexto(proc, ex.dados), campos: E.paraCampos(proc, ex.dados), contexto: { objetivo: "produtividade" }, organismo: ex.organismo, condicoes: ex.condicoes, exemplo: { id: proc } };
    for (var k in (extra || {})) o[k] = extra[k];
    return B.executar(B.ensaio.montarEntrada(o));
  };
  var ids = function (u) { return u.decisoes.opcoes.map(function (o) { return o.id; }); };
  teste("Meio", "decisões dos 3 exemplos fixadas (o meio novo não muda o que já existia; GA3 entra com a hiperidricidade)", function () {
    afirmar(ids(comMeio("etanol")).join() === "etanol.descarregar,etanol.escalonar,etanol.viabilidade", ids(comMeio("etanol")).join());
    afirmar(ids(comMeio("micropropagacao")).join() === "micropropagacao.escalonar,micropropagacao.refinar-dose,micropropagacao.troca-gasosa,micropropagacao.gelificante,micropropagacao.ga3,micropropagacao.aclimatizacao,micropropagacao.fidelidade", ids(comMeio("micropropagacao")).join());
    afirmar(ids(comMeio("cim")).join() === "cim.escalonar,cim.painel,cim.cbm", ids(comMeio("cim")).join());
  });
  teste("Meio", "gelana com hiperidricidade pede ágar; com ágar, não", function () {
    var gel = comMeio("micropropagacao", { meio: { base: "ms", componentes: [["nitrato-amonio", 1.65], ["sacarose", 30], ["gelana", 2.5]] } });
    afirmar(ids(gel).indexOf("micropropagacao.trocar-gelana") >= 0 && ids(gel).indexOf("micropropagacao.gelificante") < 0, ids(gel).join());
    afirmar(gel.condicoes.gelificante === "gelana" && gel.condicoes.agar === undefined, "ágar antigo não pode sobrar: " + JSON.stringify(gel.condicoes));
    var agar = comMeio("micropropagacao", { meio: { base: "ms" } });
    afirmar(ids(agar).indexOf("micropropagacao.trocar-gelana") < 0, "com ágar não dispara");
  });
  teste("Meio", "CIM de aminoglicosídeo em Mueller-Hinton comum pede o meio ajustado; ajustado ou vancomicina, não", function () {
    afirmar(ids(comMeio("cim", { meio: { base: "mh" } })).indexOf("cim.meio-ajustado") >= 0, "MH comum + gentamicina");
    afirmar(ids(comMeio("cim", { meio: { base: "camhb" } })).indexOf("cim.meio-ajustado") < 0, "CAMHB");
    afirmar(ids(comMeio("cim", { meio: { base: "mh" }, condicoes: { agente: "vancomicina" } })).indexOf("cim.meio-ajustado") < 0, "vancomicina");
    var u = comMeio("cim", { meio: { base: "mh" } }), o = u.decisoes.opcoes.filter(function (x) { return x.id === "cim.meio-ajustado"; })[0];
    afirmar(/gentamicina em Mueller-Hinton comum/.test(o.porqueTexto), o.porqueTexto);
  });
  teste("Meio", "melaço sem nitrogênio com consumo caindo pede suplemento; caldo ou melaço com ureia, não", function () {
    afirmar(ids(comMeio("etanol", { meio: { base: "melaco" } })).indexOf("etanol.suplementar-n") >= 0, "melaço sem N");
    afirmar(ids(comMeio("etanol", { meio: { base: "caldo-cana" } })).indexOf("etanol.suplementar-n") < 0, "caldo");
    afirmar(ids(comMeio("etanol", { meio: { base: "melaco", componentes: [["art", null], ["ureia", 0.5]] } })).indexOf("etanol.suplementar-n") < 0, "melaço com ureia");
  });
  teste("Meio", "açúcar medido como sacarose usa 0,538; ART (padrão) mantém 0,511", function () {
    var art = comMeio("etanol", { meio: { base: "caldo-cana" } }).resultado.metricas, sac = comMeio("etanol", { meio: { base: "caldo-cana", variaveis: { baseAcucar: "sacarose" } } }).resultado.metricas;
    afirmar(art.teorico === 0.511 && Math.abs(art.efic - 0.915) < 0.001, "ART: " + art.efic);
    afirmar(sac.teorico === 0.538 && Math.abs(sac.efic - art.efic * 0.511 / 0.538) < 1e-9, "sacarose: " + sac.efic);
  });
  teste("Meio", "a finalidade dá peso às decisões ligadas aos objetivos pendentes", function () {
    var u = comMeio("micropropagacao", { finalidade: "planta.limpeza-clonal" });
    var comBonus = u.decisoes.opcoes.filter(function (o) { return o.bonus; }).map(function (o) { return o.id; });
    afirmar(comBonus.indexOf("micropropagacao.fidelidade") >= 0, comBonus.join());
    afirmar(u.condicoes.finalidade === "planta.limpeza-clonal", "finalidade nas condições");
  });

  /* ---------- mapa causal (js/mapa-causal.js) ---------- */
  var mapaDoExemplo = function (proc) {
    var ex = B.ensaio.doExemplo(proc), u = comMeio(proc, { meio: ex.meio, finalidade: ex.finalidade });
    return B.mapaCausal.montar(proc, { u: u, vars: u.condicoes, meio: u.meio, finalidade: ex.finalidade, registros: [] });
  };
  teste("Mapa", "ordenar não aumenta os cruzamentos; toda relação do procedimento é desenhada", function () {
    var erros = [];
    PRIORITARIOS.forEach(function (p) {
      var m = mapaDoExemplo(p), antes = B.mapaCausal.porColuna(m), c0 = B.mapaCausal.cruzamentos(m, antes);
      var depois = B.mapaCausal.ordenar(m, B.mapaCausal.porColuna(m)), c1 = B.mapaCausal.cruzamentos(m, depois);
      if (c1 > c0) erros.push(p + ": " + c0 + " → " + c1 + " cruzamentos");
      var visiveis = {}; depois.forEach(function (col) { col.forEach(function (k) { visiveis[k] = true; }); });
      B.relacoes.doProcedimento(p).forEach(function (r) {
        if (!m.arestas.some(function (a) { return a.relacao === r.id; })) erros.push(p + ": relação " + r.id + " fora do mapa");
        else if (!visiveis[r.de] || !visiveis[r.para]) erros.push(p + ": ponta de " + r.id + " escondida");
      });
    });
    afirmar(!erros.length, erros.join("; "));
  });
  teste("Mapa", "rótulos cabem inteiros (até 3 linhas) e o valor do experimento aparece", function () {
    var erros = [];
    PRIORITARIOS.forEach(function (p) {
      var m = mapaDoExemplo(p);
      Object.keys(m.nos).forEach(function (k) {
        var n = m.nos[k], linhas = B.mapaCausal.quebrarRotulo(n.rotulo, 25, 3);
        if (/…$/.test(linhas[linhas.length - 1])) erros.push(p + ": " + n.rotulo);
      });
    });
    var mi = mapaDoExemplo("micropropagacao").nos;
    afirmar(mi["mat.agar"].valor === "ágar 7 g/L" && mi["micro.taxa-multiplicacao"].valor === "taxa 3,23", mi["mat.agar"].valor + " | " + mi["micro.taxa-multiplicacao"].valor);
    afirmar(mapaDoExemplo("cim").nos["cim.cations"].valor === "22,5 mg/L Ca²⁺", mapaDoExemplo("cim").nos["cim.cations"].valor);
    afirmar(!erros.length, erros.join("; "));
  });
  teste("Mapa", "cada exemplo tem uma cadeia que chega a um objetivo da finalidade", function () {
    PRIORITARIOS.forEach(function (p) {
      var m = mapaDoExemplo(p), ch = B.mapaCausal.cadeias(m);
      afirmar(ch.some(function (c) { return /^obj:/.test(c[c.length - 1]); }), p + ": " + ch.map(function (c) { return c.join(">"); }).join(" | "));
    });
    var gel = mapaDoExemplo("micropropagacao");
    afirmar(gel.arestas.some(function (a) { return a.de === "planta.hiperidricidade" && a.para === "obj:hiper" && a.estado === "atingido"; }), "hiperidricidade → objetivo atingido");
  });

  /* ---------- finalidades e objetivos (dados/finalidades.js, js/finalidades.js) ---------- */
  teste("Finalidade", "todo objetivo usa um procedimento e uma métrica que o exemplo devolve", function () {
    var erros = [], metricas = {};
    Object.keys(B.FINALIDADES).forEach(function (fid) {
      B.FINALIDADES[fid].objetivos.forEach(function (o) {
        if (!o.teste) return;
        var p = o.teste.proc;
        if (!B.PROCEDIMENTOS[p]) { erros.push(fid + "/" + o.id + ": procedimento " + p); return; }
        var m = metricas[p] || (metricas[p] = exemplo(p).resultado.metricas);
        var nome = o.teste.metrica, alvo = o.teste.alvo && o.teste.alvo[1];
        if (nome.indexOf("ctx.") === 0) { if (B.ensaio.variaveisConhecidas(p).indexOf(nome.slice(4)) < 0) erros.push(fid + "/" + o.id + ": " + nome); }
        else if (!(nome in m)) erros.push(fid + "/" + o.id + ": métrica " + nome);
        if (typeof alvo === "string" && alvo.charAt(0) === "@" && !(alvo.slice(1) in m)) erros.push(fid + "/" + o.id + ": alvo " + alvo);
        if (B.finalidades.ORDENS.indexOf(o.ordena) < 0) erros.push(fid + "/" + o.id + ": ordena " + o.ordena);
      });
    });
    afirmar(!erros.length, erros.join("; "));
  });
  teste("Finalidade", "finalidades e objetivos têm fonte (ou meta do laboratório, ou nenhuma prévia: do pesquisador) e conceitos que existem", function () {
    var erros = [];
    Object.keys(B.FINALIDADES).forEach(function (fid) {
      var f = B.FINALIDADES[fid];
      if (!(f.fontes || []).length) erros.push(fid + ": sem fonte");
      (f.fontes || []).forEach(function (id) { if (!ficha(id)) erros.push(fid + ": ficha " + id); });
      if (B.finalidades.ORDENS.indexOf(f.ordenaPadrao) < 0) erros.push(fid + ": ordenaPadrao");
      f.objetivos.forEach(function (o) {
        if (!(o.fontes || []).length && o.origemAlvo !== "laboratorio" && !(o.origemAlvo === "pesquisador" && o.teste && !o.teste.alvo)) erros.push(fid + "/" + o.id + ": sem fonte nem meta (do laboratório ou do pesquisador)");
        (o.fontes || []).forEach(function (id) { if (!ficha(id)) erros.push(fid + "/" + o.id + ": ficha " + id); });
        (o.conceitos || []).forEach(function (k) { if (!B.conceitos.obter(k)) erros.push(fid + "/" + o.id + ": conceito " + k); });
      });
    });
    Object.keys(B.FINALIDADE_EXEMPLO).forEach(function (p) { if (!B.FINALIDADES[B.FINALIDADE_EXEMPLO[p]]) erros.push("exemplo " + p); });
    afirmar(!erros.length, erros.join("; "));
  });
  teste("Finalidade", "bananeira (ápice caulinar) recebe as 5 de planta; a CIM, as do procedimento; o etanol, as da levedura", function () {
    var F = B.finalidades, banana = "Musa spp. (bananeira) — ápice caulinar";
    var planta = ["planta.mudas-venda", "planta.limpeza-clonal", "planta.conservacao", "planta.pesquisa-protocolo", "planta.melhoramento"];
    afirmar(F.disponiveis(banana, "micropropagacao").join() === planta.join(), F.disponiveis(banana, "micropropagacao").join());
    afirmar(F.disponiveis(banana, null).join() === planta.join(), "sem procedimento escolhido");
    afirmar(F.disponiveis("Escherichia coli", "cim").join() === "cim.sensibilidade,cim.triagem,cim.vigilancia", F.disponiveis("Escherichia coli", "cim").join());
    afirmar(F.disponiveis("Staphylococcus aureus ATCC 29213 (cepa de controle)", "cim").length === 3, "CIM independe do organismo");
    afirmar(F.disponiveis("Saccharomyces cerevisiae", "etanol").join() === "etanol.combustivel,etanol.linhagem", "etanol");
    afirmar(F.disponiveis("Escherichia coli", "etanol").length === 0, "E. coli não tem finalidade de etanol");
  });
  teste("Finalidade", "projeto: material primeiro (só os do catálogo com finalidade), depois as finalidades dele pela regra do app, agrupadas por área", function () {
    var F = B.finalidades, planta = ["planta.mudas-venda", "planta.limpeza-clonal", "planta.conservacao", "planta.pesquisa-protocolo", "planta.melhoramento"];
    afirmar(F.paraMaterial("Musa spp. (bananeira) — ápice caulinar").join() === planta.join(), "bananeira: as 5 de planta");
    afirmar(F.paraMaterial("Saccharomyces cerevisiae").join() === "etanol.combustivel,etanol.linhagem", F.paraMaterial("Saccharomyces cerevisiae").join());
    afirmar(F.paraMaterial("Escherichia coli").join() === "cim.sensibilidade,cim.triagem,cim.vigilancia", "E. coli: as da CIM");
    afirmar(F.paraMaterial("Células Vero (rim de macaco-verde-africano)").length === 0, "célula animal: nenhuma ainda");
    afirmar(F.paraMaterial("").length === Object.keys(B.FINALIDADES).length && F.paraMaterial("texto livre antigo").length === Object.keys(B.FINALIDADES).length, "sem material: todas");
    var erros = [];
    F.materiaisComFinalidade().forEach(function (o) {
      F.paraMaterial(o.nome).forEach(function (fid) {
        if (!o.procedimentos.some(function (p) { return F.disponiveis(o.nome, p).indexOf(fid) >= 0; })) erros.push(o.nome + " → " + fid);
      });
    });
    afirmar(!erros.length && F.materiaisComFinalidade().length >= 13, erros.join("; ") || "materiais com finalidade: " + F.materiaisComFinalidade().length);
    afirmar(F.materiaisComFinalidade().every(function (o) { return F.paraMaterial(o.nome).length > 0; }), "lista sem material sem finalidade");
    afirmar(F.areaDe("planta.pesquisa-protocolo") === "Cultura de tecidos vegetais e sementes" && F.areaDe("cim.triagem") === "Concentração inibitória mínima" && F.areaDe("etanol.linhagem") === "Fermentação alcoólica",
      [F.areaDe("planta.pesquisa-protocolo"), F.areaDe("cim.triagem"), F.areaDe("etanol.linhagem")].join(" | "));
  });
  teste("Finalidade", "objetivos no exemplo de micropropagação; ordem do passo; último resultado vale", function () {
    var F = B.finalidades, m = exemplo("micropropagacao").resultado.metricas;
    var a = F.avaliarObjetivos("planta.mudas-venda", "micropropagacao", m, {});
    var est = {}; a.forEach(function (x) { est[x.id] = x.estado; });
    afirmar(est.taxa === "atingido" && est.hiper === "atingido" && est.subcultivos === "atingido" && est.limpos === "outro-teste" && est.fidelidade === "manual", JSON.stringify(est));
    afirmar(F.objetivoDoPasso("planta.mudas-venda", "micropropagacao", []) === "produtividade", "mudas: produtividade");
    afirmar(F.objetivoDoPasso("planta.limpeza-clonal", "micropropagacao", []) === "qualidade", "limpeza: qualidade");
    var marco = { procedimento: "micropropagacao", metricas: { taxa: 3.2, hiper: 0.05, limHiper: 0.1, sub: 6, limSub: 8 }, criado_em: "2026-03-10" };
    afirmar(F.objetivoDoPasso("planta.mudas-venda", "micropropagacao", [marco]) === "produtividade", "tudo atingido: ordem padrão");
    var abril = { procedimento: "micropropagacao", metricas: { taxa: 2.5, hiper: 0.05, limHiper: 0.1, sub: 9, limSub: 8 }, criado_em: "2026-04-10" };
    var p = F.progresso("planta.mudas-venda", [abril, marco]);
    var taxa = p.filter(function (x) { return x.id === "taxa"; })[0];
    afirmar(taxa.estado === "nao-atingido" && taxa.historico.length === 2 && taxa.historico[0].estado === "atingido", JSON.stringify(taxa));
    afirmar(F.objetivoDoPasso("planta.mudas-venda", "micropropagacao", [marco, abril]) === "produtividade", "taxa caiu: volta a pesar");
  });
  teste("Finalidade", "pesquisa de protocolo: sem meta prévia nos números (o pesquisador define); o app mostra o valor e não julga", function () {
    var F = B.finalidades, f = F.obter("planta.pesquisa-protocolo"), por = {};
    f.objetivos.forEach(function (o) { por[o.id] = o; });
    ["tratamentos", "repeticoes", "desinf-trat"].forEach(function (id) {
      afirmar(por[id].teste && por[id].teste.alvo === null && por[id].origemAlvo === "pesquisador" && !/[0-9]/.test(por[id].rotulo), id + ": " + JSON.stringify(por[id]));
    });
    afirmar(por["otimo-dentro"].teste.alvo && por["otimo-dentro"].origemAlvo === "laboratorio", "o critério de sim/não fica");
    var a = F.avaliarObjetivos("planta.pesquisa-protocolo", "micropropagacao", { nTrat: 2, minExplantes: 8, doseNoExtremo: false }, {}), est = {};
    a.forEach(function (x) { est[x.id] = x; });
    afirmar(est.tratamentos.estado === "medido" && est.tratamentos.valor === 2 && est.repeticoes.estado === "medido" && est.repeticoes.valor === 8, JSON.stringify(a));
    afirmar(est["otimo-dentro"].estado === "atingido" && est["desinf-trat"].estado === "outro-teste", JSON.stringify(a));
    var micro = { procedimento: "micropropagacao", metricas: { nTrat: 2, minExplantes: 8, doseNoExtremo: false }, criado_em: "2026-12-01" };
    var prog = F.progresso("planta.pesquisa-protocolo", [micro]), pe = {};
    prog.forEach(function (x) { pe[x.id] = x; });
    afirmar(pe.tratamentos.estado === "medido" && pe.tratamentos.historico.length === 1 && pe.tratamentos.historico[0].valor === 2, JSON.stringify(pe.tratamentos));
    afirmar(pe["desinf-trat"].estado === "pendente", "desinfestação ainda sem registro");
    afirmar(B.projetos.proximoEnsaio(prog) === "desinfestacao", "o medido não pede outro ensaio; falta a desinfestação");
    var desinf = { procedimento: "desinfestacao", metricas: { nTrat: 4 }, criado_em: "2026-12-02" };
    afirmar(B.projetos.proximoEnsaio(F.progresso("planta.pesquisa-protocolo", [micro, desinf])) === null, "tudo medido ou alcançado: nada a sugerir");
  });
  teste("Protocolo", "montador: o nome que ele escreve é lido de volta igual (agente, etanol, Tween, agitação, enxágues, material)", function () {
    var Pr = B.protocolos;
    var e = { etanol: { conc: 70, min: 0.5 }, agente: { id: "caocl", conc: 2.5, min: 12 }, tween: true, agitacao: 150, enxagues: 3, material: "morango" };
    var n = Pr.nome(e);
    afirmar(n === "Etanol 70% 30 s + Ca(OCl)2 2,5% 12 min + Tween 20 · agitação 150 rpm · 3 enxágues · em morango", n);
    afirmar(JSON.stringify(Pr.espec(n)) === JSON.stringify(e), JSON.stringify(Pr.espec(n)));
    var l = B.lerTratamentoDesinf("NaOCl 1% 20 min · sem agitação");
    afirmar(l.naocl === 1 && l.naoclMin === 20 && l.agitacao === "sem" && l.enxagues === null && l.material === null, JSON.stringify(l));
    afirmar(B.lerTratamentoDesinf("Etanol 70% 1 min + NaOCl 1% 15 min").agitacao === null, "sem menção: agitação não informada");
    afirmar(Pr.materialCurto("Fragaria × ananassa (morango) — meristema") === "morango" && Pr.materialCurto("Eucalyptus grandis — segmento nodal") === "Eucalyptus", "material curto");
  });
  teste("Protocolo", "protocolos prontos: tirados de POPs que existem, com fichas que existem; o de partida entra uma vez só, como controle comum", function () {
    var Pr = B.protocolos, P = B.PROTOCOLOS.desinfestacao, erros = [];
    P.partida.fontes.forEach(function (id) { if (!ficha(id)) erros.push("partida: " + id); });
    P.desenhos.forEach(function (d) {
      if (!B.POPS[d.pop]) erros.push(d.id + ": POP " + d.pop);
      d.fontes.forEach(function (id) { if (!ficha(id)) erros.push(d.id + ": " + id); });
      var ns = Pr.linhas("desinfestacao", [d.id]);
      if (ns.length < 2) erros.push(d.id + ": menos de 2 tratamentos");
      ns.forEach(function (n) { if (!B.lerTratamentoDesinf(n).partes.length) erros.push(d.id + ": o app não lê " + n); });
    });
    afirmar(!erros.length, erros.join("; "));
    var todos = Pr.linhas("desinfestacao", P.desenhos.map(function (d) { return d.id; }));
    afirmar(todos.filter(function (n) { return n === "NaOCl 1% 20 min"; }).length === 1, JSON.stringify(todos));
    afirmar(Pr.linhas("desinfestacao", ["tempo"], "NaOCl 2% 15 min").join(" | ") === "NaOCl 2% 10 min | NaOCl 2% 20 min | NaOCl 2% 30 min", "parte do tratamento da pessoa");
    afirmar(Pr.linhas("desinfestacao", ["tempo"], "texto que o app não lê")[0] === "NaOCl 1% 10 min", "sem agente lido: volta ao de partida");
    afirmar(Pr.linhas("germinacao", ["tempo"]).length === 0, "sem protocolos prontos: nada");
  });
  teste("Protocolo", "multiplicação: protocolos prontos dos POPs, com fichas; o analisador lê todos e só toma como dose de BAP o número do BAP", function () {
    var Pr = B.protocolos, P = B.PROTOCOLOS.micropropagacao, erros = [], proc = B.PROCEDIMENTOS.micropropagacao;
    P.partida.fontes.forEach(function (id) { if (!ficha(id)) erros.push("partida: " + id); });
    P.desenhos.forEach(function (d) {
      if (!B.POPS[d.pop]) erros.push(d.id + ": POP " + d.pop);
      d.fontes.forEach(function (id) { if (!ficha(id)) erros.push(d.id + ": " + id); });
      var ns = Pr.linhas("micropropagacao", [d.id]);
      if (ns.length < 2) erros.push(d.id + ": menos de 2 tratamentos");
      var r = proc.analisar(ns.map(function (n) { return n + "; 30; 60; 3"; }).join("\n"), {}, {});
      if (!r || r.recusado || r.recusa) erros.push(d.id + ": o analisador recusou");
    });
    afirmar(!erros.length, erros.join("; "));
    afirmar(Pr.linhas("micropropagacao", ["refinar-dose"], "BAP 2 mg/L").join(" | ") === "BAP 1,5 mg/L | BAP 2 mg/L | BAP 2,5 mg/L", Pr.linhas("micropropagacao", ["refinar-dose"], "BAP 2 mg/L").join(" | "));
    afirmar(Pr.linhas("micropropagacao", ["ga3", "troca-gasosa"]).join(" | ") === "BAP 1 mg/L | BAP 1 mg/L + GA3 0,1 mg/L | BAP 1 mg/L · tampa ventilada", "o de partida uma vez só");
    var r = proc.analisar("BAP 1 mg/L; 30; 40; 2\nTDZ 0,005 mg/L; 30; 90; 2\nMeta-topolina 2 µM; 30; 50; 2", {}, {});
    afirmar(r.metricas.doseEscolhida === undefined && r.metricas.doseNoExtremo === false, JSON.stringify(r.metricas));
  });
  teste("Protocolo", "CIM e etanol: protocolos prontos dos POPs, com fichas; a série da CIM desce em dobro e os analisadores leem o que vai para a tabela", function () {
    var Pr = B.protocolos, erros = [];
    ["cim", "etanol"].forEach(function (proc) {
      var P = B.PROTOCOLOS[proc];
      if (!P.sempre) erros.push(proc + ": devia aparecer com qualquer finalidade");
      P.partida.fontes.forEach(function (id) { if (!ficha(id)) erros.push(proc + " partida: " + id); });
      P.desenhos.forEach(function (d) {
        if (!B.POPS[d.pop]) erros.push(proc + "/" + d.id + ": POP " + d.pop);
        d.fontes.forEach(function (id) { if (!ficha(id)) erros.push(proc + "/" + d.id + ": " + id); });
        if (Pr.linhas(proc, [d.id]).length < 2) erros.push(proc + "/" + d.id + ": menos de 2 linhas");
      });
    });
    afirmar(!erros.length, erros.join("; "));
    // CIM: de 4× a mais alta até 1/512 dela, sem repetir, da maior para a menor
    var c = Pr.paraTabela("cim", ["serie", "ampliar-acima", "ampliar-abaixo"]);
    afirmar(c.join(" | ") === "256 | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 | 0,5 | 0,25 | 0,125", c.join(" | "));
    afirmar(Pr.paraTabela("cim", ["serie"], "128")[0] === "128" && Pr.paraTabela("cim", ["serie"], "128").length === 8, "o de partida da pessoa vale");
    var txt = c.map(function (v, i) { return v + "; " + (i < 4 ? "-; -; -" : "+; +; +"); }).join("\n") + "\ncontrole de crescimento; +; +; +\ncontrole de esterilidade; -; -; -";
    var r = B.PROCEDIMENTOS.cim.analisar(txt, {}, {});
    afirmar(r.ok && r.metricas.mediana === 32, "CIM lida: " + (r.metricas && r.metricas.mediana));
    // etanol: a tabela recebe os tempos do plano de coleta; os desenhos dizem que bateladas rodar
    var t = Pr.paraTabela("etanol", ["temperatura"]);
    afirmar(t[0] === "0" && t.length === 11, t.join(", "));
    afirmar(Pr.linhas("etanol", ["temperatura"]).join(" | ") === "Batelada a 30 °C | Batelada a 33 °C | Batelada a 36 °C", Pr.linhas("etanol", ["temperatura"]).join(" | "));
    var ac = [180, 170, 150, 120, 90, 60, 35, 25, 15, 8, 4], et = [0, 5, 15, 30, 45, 60, 72, 77, 82, 85, 87];
    var e = B.PROCEDIMENTOS.etanol.analisar(t.map(function (x, i) { return x + "; " + ac[i] + "; " + et[i]; }).join("\n"), {}, {});
    afirmar(e.ok && e.metricas.efic > 0.9 && e.metricas.efic < 1, "etanol lido: " + (e.metricas && e.metricas.efic));
  });
  teste("Protocolo", "efeito de cada fator: só entre tratamentos que diferem nele; concentração e tempo juntos não se separam", function () {
    var T = exemplo("desinfestacao").resultado.dados.tratamentos, fx = B.protocolos.fatores(T);
    var por = {}; fx.fatores.forEach(function (x) { por[x.id] = x; });
    afirmar(por.etanol && por.etanol.pares.length === 1 && /NaOCl 1% 15 min/.test(por.etanol.pares[0].a) && /Etanol/.test(por.etanol.pares[0].b), JSON.stringify(por.etanol));
    afirmar(por.conc && !por.conc.pares.length && por.tempo && !por.tempo.pares.length, "conc e tempo sem par");
    afirmar(fx.confundidos.length === 1 && /Concentração e tempo mudaram juntos/.test(fx.confundidos[0].texto), JSON.stringify(fx.confundidos));
    var mk = function (nome, n, fu, ba, mo) { var bons = n - fu - ba - mo; return { nome: nome, n: n, fu: fu, ba: ba, mo: mo, p: bons / n, ic: [Math.max(0, bons / n - 0.15), Math.min(1, bons / n + 0.15)] }; };
    var f2 = B.protocolos.fatores([mk("NaOCl 1% 20 min · com agitação", 40, 2, 2, 2), mk("NaOCl 1% 20 min · sem agitação", 40, 20, 4, 2), mk("NaOCl 1% 20 min · com agitação · em morango", 40, 6, 2, 8)]);
    var ag = f2.fatores.filter(function (x) { return x.id === "agitacao"; })[0], mat = f2.fatores.filter(function (x) { return x.id === "material"; })[0];
    afirmar(ag.pares.length === 1 && Math.abs(ag.pares[0].dAprov + 0.5) < 1e-9 && ag.pares[0].clara, JSON.stringify(ag.pares[0]));
    afirmar(mat.pares.length === 1 && mat.pares[0].para === "morango" && mat.pares[0].de === "o do projeto", JSON.stringify(mat.pares[0]));
    afirmar(B.protocolos.fatores([mk("NaOCl 1% 20 min", 40, 2, 2, 2), mk("NaOCl 1% 20 min", 40, 3, 2, 2)]) === null, "nada varia: sem leitura de fator");
  });
  teste("Finalidade", "grupo do micro-organismo decide a biomassa (no lugar do antigo \"Produto\")", function () {
    var F = B.finalidades;
    afirmar(F.grupoDe("Aspergillus niger") === "fungo" && F.processoDe("Aspergillus niger") === "fungo", "Aspergillus");
    afirmar(F.grupoDe("Saccharomyces cerevisiae") === "levedura" && F.processoDe("Saccharomyces cerevisiae") === "fungo", "levedura");
    afirmar(F.processoDe("Escherichia coli") === "bacteria" && F.processoDe("Trichoderma reesei") === "fungo" && F.processoDe("") === "bacteria", "bactérias e padrão");
  });

  /* ---------- relações no contexto ---------- */
  var rel = function (id) { return B.RELACOES.filter(function (r) { return r.id === id; })[0]; };
  teste("Relações", "açúcar alto vale; mosto diluído não vale; faixa intermediária não dispara", function () {
    var r = rel("acucar-estresse-osmotico");
    afirmar(B.relacoes.avaliar(r, { acucarInicial: 300 }, {}).estado === "vale");
    afirmar(B.relacoes.avaliar(r, { acucarInicial: 80 }, {}).estado === "nao-vale");
    afirmar(B.relacoes.avaliar(r, {}, {}).estado === "indeterminada");
  });
  teste("Relações", "Crabtree depende da espécie; sem espécie fica indeterminada", function () {
    var r = rel("glicose-crabtree");
    afirmar(B.relacoes.avaliar(r, {}, { especie: "Saccharomyces cerevisiae" }).estado === "vale");
    afirmar(B.relacoes.avaliar(r, {}, { especie: "Kluyveromyces marxianus" }).estado === "nao-vale");
    var ind = B.relacoes.avaliar(r, {}, {});
    afirmar(ind.estado === "indeterminada" && /espécie/.test(ind.condicao), ind.condicao);
  });
  teste("Relações", "linhagem industrial tolera mais etanol que a de laboratório", function () {
    var r = rel("etanol-viabilidade");
    afirmar(B.relacoes.avaliar(r, { etanolFinal: 100 }, {}).estado === "vale");
    afirmar(B.relacoes.avaliar(r, { etanolFinal: 100 }, { linhagem: "PE-2" }).estado === "nao-vale");
    afirmar(B.relacoes.avaliar(r, { etanolFinal: 150 }, { linhagem: "PE-2" }).estado === "vale");
  });
  teste("Relações", "sacarose alta sob luz forte inverte; condição escrita com o valor", function () {
    var a = B.relacoes.avaliar(rel("sacarose-fotossintese"), {}, { sacarose: 50, luz: 380 });
    afirmar(a.estado === "invertida", a.estado);
    afirmar(/50/.test(a.condicao) && /380/.test(a.condicao), a.condicao);
    afirmar(B.relacoes.avaliar(rel("sacarose-fotossintese"), {}, { sacarose: 30, luz: 50 }).estado === "vale");
  });
  teste("Relações", "frasco ventilado: a relação de vedação não se aplica", function () {
    afirmar(B.relacoes.avaliar(rel("vedacao-hiperidricidade"), {}, { vedacao: "com filtro ou ventilado" }).estado === "nao-vale");
    afirmar(B.relacoes.avaliar(rel("vedacao-hiperidricidade"), {}, { vedacao: "vedado" }).estado === "vale");
  });
  teste("Relações", "faixas discretizam o valor do ensaio", function () {
    afirmar(B.faixas.discretizar("etanol.acucar-inicial", 182).rotulo === "150–230 g/L");
    afirmar(/≥ 280/.test(B.faixas.discretizar("etanol.acucar-inicial", 400).rotulo));
    afirmar(B.faixas.discretizar("cim.inoculo", 5e5).rotulo === "2–8 × 10⁵ UFC/mL");
    afirmar(B.faixas.discretizar("micro.bap", undefined) === null);
  });

  /* ---------- desinfestação: nome do tratamento, relações, decisões e contexto do juiz ---------- */
  var desinf = function (texto, condicoes) {
    return B.executar({ procedimento: "desinfestacao", texto: texto || B.PROCEDIMENTOS.desinfestacao.exemplo, campos: {}, contexto: { objetivo: "qualidade" }, organismo: "", substrato: "", condicoes: condicoes || {} });
  };
  var estadoRel = function (u, id) {
    var r = B.relacoes.avaliarTodas("desinfestacao", B.afirmacoes.metricasDe(u), B.afirmacoes.condicoesDe(u)).filter(function (a) { return a.rel.id === id; })[0];
    return r ? r.estado : "ausente";
  };
  var opcoesDe = function (u) { return ((u.decisoes && u.decisoes.opcoes) || []).map(function (o) { return o.id; }); };
  teste("Desinfestação", "o nome do tratamento vira agente, % e tempo", function () {
    var L = B.lerTratamentoDesinf;
    var a = L("Etanol 70% 1 min + NaOCl 1% 15 min");
    afirmar(a.agentes === "etanol + hipoclorito de sódio" && a.naocl === 1 && a.naoclMin === 15 && a.etanol === true, JSON.stringify(a));
    var b = L("Água sanitária 2,5% 30 s");
    afirmar(b.naocl === 2.5 && Math.abs(b.naoclMin - 0.5) < 1e-9 && !b.etanol, JSON.stringify(b));
    var c = L("HgCl2 0,1% 5 min");
    afirmar(c.agentes === "cloreto de mercúrio" && c.naocl === null, JSON.stringify(c));
    afirmar(L("Cloro gasoso 4 h").agentes === "cloro gasoso" && L("Tratamento A").agentes === "", "cloro gasoso e nome sem agente");
  });
  teste("Desinfestação", "métricas do exemplo trazem o melhor tratamento lido do nome", function () {
    var m = desinf().resultado.metricas;
    afirmar(m.agenteMelhor === "etanol + hipoclorito de sódio" && m.naoclMelhor === 1 && m.tempoMelhor === 15 && m.etanolMelhor === true && m.naoclMax === 2, JSON.stringify(m));
  });
  teste("Desinfestação", "contexto do juiz leva agente, material e faixa de hipoclorito", function () {
    var c = B.afirmacoes.contextoDe(desinf(null, { explante: "segmento nodal" }));
    afirmar(c.agente === "etanol + hipoclorito de sódio" && c.material === "segmento nodal" && c.faixaDose === "0,5–1,5%", JSON.stringify(c));
    afirmar(B.afirmacoes.contextoDe(desinf()).material === undefined, "sem explante informado, sem material");
  });
  teste("Desinfestação", "relações mudam com o contexto: rizoma, tegumento e matriz", function () {
    var u = desinf(null, { origemMatriz: "campo" });
    ["naocl-contaminacao", "naocl-fitotoxicidade", "etanol-contaminacao", "endofitico-aproveitaveis", "matriz-contaminacao"].forEach(function (id) { afirmar(estadoRel(u, id) === "vale", id + ": " + estadoRel(u, id)); });
    afirmar(estadoRel(desinf(null, { explante: "gema de rizoma" }), "naocl-contaminacao") === "nao-vale", "rizoma: o hipoclorito não basta");
    afirmar(estadoRel(desinf(null, { tegumento: "ferido na manipulação" }), "tegumento-fitotoxicidade") === "vale", "tegumento ferido");
    afirmar(estadoRel(desinf(null, { tegumento: "intacto" }), "tegumento-fitotoxicidade") === "nao-vale", "tegumento intacto");
    afirmar(estadoRel(desinf(null, {}), "tegumento-fitotoxicidade") === "indeterminada", "sem tegumento informado");
  });
  teste("Desinfestação", "decisões que leem o contexto disparam só com o dado certo", function () {
    var muitoFungo = ["NaOCl 1% 10 min; 40; 12; 2; 1", "NaOCl 2% 15 min; 40; 6; 2; 3"].join("\n");
    var base = opcoesDe(desinf(muitoFungo, {}));
    ["desinfestacao.agitar", "desinfestacao.cloro-gasoso", "desinfestacao.solucao-nova", "desinfestacao.tegumento-ferido"].forEach(function (id) { afirmar(base.indexOf(id) < 0, "sem contexto, " + id + " não dispara"); });
    var com = opcoesDe(desinf(muitoFungo, { agitacao: "sem agitação", explante: "semente", idadeSolucao: "guardada em frasco claro ou aberto" }));
    ["desinfestacao.agitar", "desinfestacao.cloro-gasoso", "desinfestacao.solucao-nova"].forEach(function (id) { afirmar(com.indexOf(id) >= 0, id + " deveria disparar: " + com.join(", ")); });
    afirmar(opcoesDe(desinf(null, { tegumento: "ferido na manipulação" })).indexOf("desinfestacao.tegumento-ferido") >= 0, "tegumento ferido com morte alta");
    var gas = (B.CATALOGO_DECISOES.desinfestacao || []).filter(function (o) { return o.id === "desinfestacao.cloro-gasoso"; })[0];
    afirmar(gas && gas.alerta === "seguranca-quimica", "cloro gasoso leva o alerta de capela de exaustão");
  });

  /* ---------- afirmações e contexto ---------- */
  teste("Afirmações", "os 3 procedimentos geram até 8 afirmações, com ids únicos e estáveis", function () {
    var total = [];
    PRIORITARIOS.forEach(function (p) {
      var u1 = exemplo(p, p === "etanol" ? "Saccharomyces cerevisiae" : ""), u2 = exemplo(p, p === "etanol" ? "Saccharomyces cerevisiae" : "");
      var a1 = B.afirmacoes.de(u1), a2 = B.afirmacoes.de(u2);
      afirmar(a1.length > 0 && a1.length <= B.afirmacoes.MAX, p + ": " + a1.length);
      var ids = a1.map(function (a) { return a.id; });
      afirmar(ids.filter(function (x, i) { return ids.indexOf(x) !== i; }).length === 0, p + ": ids repetidos");
      afirmar(JSON.stringify(ids) === JSON.stringify(a2.map(function (a) { return a.id; })), p + ": ids instáveis");
      a1.forEach(function (a) {
        afirmar(a.texto.length >= 10 && a.texto.length <= 600, a.id + ": tamanho do texto");
        a.candidatas.forEach(function (id) { afirmar(ficha(id), a.id + ": " + id); });
      });
      total.push(p + " " + a1.length);
    });
    return total.join(", ");
  });
  teste("Afirmações", "contexto do etanol leva espécie e faixa do açúcar; muda com a temperatura", function () {
    var u = exemplo("etanol", "Saccharomyces cerevisiae", { temperatura: "38" });
    var c = B.afirmacoes.contextoDe(u);
    afirmar(c.procedimento === "etanol" && c.especie === "Saccharomyces cerevisiae", JSON.stringify(c));
    afirmar(c.faixaSubstrato === "150–230 g/L", c.faixaSubstrato);
    afirmar(/≥ 37/.test(c.faixaTemperatura), c.faixaTemperatura);
    var u2 = exemplo("etanol", "Saccharomyces cerevisiae", { temperatura: "31" });
    afirmar(B.afirmacoes.contextoDe(u2).faixaTemperatura === "28–34 °C");
  });
  teste("Afirmações", "relação de temperatura só entra no juiz quando a dorna está quente", function () {
    var quente = B.afirmacoes.de(exemplo("etanol", "Saccharomyces cerevisiae", { temperatura: "38" })).map(function (a) { return a.id; });
    var fria = B.afirmacoes.de(exemplo("etanol", "Saccharomyces cerevisiae", { temperatura: "30" })).map(function (a) { return a.id; });
    afirmar(quente.indexOf("etanol.rel.temperatura-viabilidade") >= 0, quente.join());
    afirmar(fria.indexOf("etanol.rel.temperatura-viabilidade") < 0, fria.join());
  });
  teste("Afirmações", "fontes da mesma espécie do material vêm primeiro entre as candidatas", function () {
    var u = exemplo("micropropagacao", "Solanum tuberosum (batata) — segmento nodal");
    var dose = B.afirmacoes.de(u).filter(function (a) { return a.opcaoId === "micropropagacao.refinar-dose"; })[0];
    afirmar(dose, "sem afirmação de dose");
    afirmar(dose.candidatas[0] === "F216", "primeira: " + dose.candidatas.join(","));
  });
  teste("Afirmações", "dose da micropropagação vem do nome do tratamento indicado", function () {
    var u = exemplo("micropropagacao");
    afirmar(B.afirmacoes.condicoesDe(u).dose === 1, JSON.stringify(B.afirmacoes.condicoesDe(u)));
    afirmar(B.afirmacoes.contextoDe(u).faixaDose === "0,5–2 mg/L", B.afirmacoes.contextoDe(u).faixaDose);
  });

  /* ---------- suporte do juiz na ordem das opções ---------- */
  teste("Juiz", "decisão sem fonte aprovada vira hipótese e desce na ordem", function () {
    var u = exemplo("etanol", "Saccharomyces cerevisiae");
    var lista = u.decisoes.opcoes;
    afirmar(lista.length >= 2, "poucas opções");
    var primeira = lista[0].id, mapa = {};
    mapa[primeira] = "hipotese";
    lista.slice(1).forEach(function (o) { mapa[o.id] = "aprovada"; });
    B.aplicarSuporte(u, mapa);
    afirmar(u.decisoes.opcoes[0].id !== primeira || lista.length === 1, "não desceu");
    afirmar(u.decisoes.opcoes.filter(function (o) { return o.id === primeira; })[0].suporte === "hipotese");
    B.reordenarOpcoes(u, "qualidade");
    afirmar(u.decisoes.opcoes.filter(function (o) { return o.id === primeira; })[0].suporte === "hipotese", "suporte perdido ao trocar o objetivo");
  });
  teste("Juiz", "suporte das opções segue os veredictos", function () {
    var juiz = { afirmacoes: [
      { a: { tipo: "decisao", opcaoId: "a" }, estado: "pronto", veredictos: [{ veredito: "sustenta", trecho_verificado: true }] },
      { a: { tipo: "decisao", opcaoId: "b" }, estado: "pronto", veredictos: [{ veredito: "sustenta", trecho_verificado: false }, { veredito: "nao_sustenta" }] },
      { a: { tipo: "decisao", opcaoId: "c" }, estado: "pronto", veredictos: [{ veredito: "fora_de_contexto" }] },
      { a: { tipo: "decisao", opcaoId: "d" }, estado: "julgando", veredictos: [] }] };
    var m = B.juiz.suporteDasOpcoes(juiz);
    afirmar(m.a === "aprovada" && m.b === "em_parte" && m.c === "hipotese" && !m.d, JSON.stringify(m));
    afirmar(B.juiz.resumo(juiz.afirmacoes[1]) === "1 sustenta · 1 não sustenta", B.juiz.resumo(juiz.afirmacoes[1]));
  });
})();
