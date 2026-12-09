/* BioInsight — testes dos dados de contexto do experimento (dados/contexto.js e js/contexto.js).
   Sem DOM e sem rede. Rodam no navegador e no Node. */
window.BioInsight = window.BioInsight || {};
(function () {
  var B = window.BioInsight, T = B.testesNucleo = B.testesNucleo || [];
  var teste = function (grupo, nome, fn) { T.push({ grupo: grupo, nome: nome, fn: fn }); };
  var afirmar = function (cond, msg) { if (!cond) throw new Error(msg || "falhou"); };
  var ficha = function (id) { return (B.FICHAS || []).filter(function (f) { return f.id === id; })[0]; };
  var PROCS = ["etanol", "micropropagacao", "cim", "desinfestacao"];
  var TIPOS = ["numero", "escolha", "simnao", "texto", "etapas"];

  teste("Contexto", "catálogo: áreas, tipos, opções, conceitos e referências válidos nos 4 procedimentos", function () {
    var erros = [], areas = (B.AREAS_CONTEXTO || []).map(function (a) { return a.id; }), n = 0;
    PROCS.forEach(function (p) {
      var ids = {};
      afirmar(B.contexto.fatores(p).length, p + ": sem fatores");
      B.contexto.fatores(p).forEach(function (fa) {
        n++;
        var nome = p + "." + fa.id;
        if (ids[fa.id]) erros.push(nome + ": id repetido"); ids[fa.id] = true;
        if (areas.indexOf(fa.area) < 0) erros.push(nome + ": área " + fa.area);
        if (TIPOS.indexOf(fa.tipo) < 0) erros.push(nome + ": tipo " + fa.tipo);
        if (fa.tipo === "escolha" && !(fa.opcoes || []).length) erros.push(nome + ": sem opções");
        (fa.afeta || []).forEach(function (k) { if (!B.conceitos.obter(k)) erros.push(nome + ": conceito " + k); });
        var ref = B.contexto.referencia(fa);
        if (!ref) erros.push(nome + ": sem referência");
        else if (!ref.ilustrativo) {
          if (!ref.fontes.length) erros.push(nome + ": referência com fonte mas sem ficha");
          ref.fontes.forEach(function (id) {
            var fi = ficha(id);
            if (!fi) erros.push(nome + ": ficha " + id);
            else if (!fi.doi) erros.push(nome + ": ficha " + id + " sem DOI");
          });
        }
        (fa.hipoteses || []).forEach(function (h, i) {
          if (!h.texto || !h.quando) erros.push(nome + ": hipótese " + (i + 1) + " incompleta");
        });
      });
    });
    afirmar(!erros.length, erros.join("; "));
    return n + " fatores";
  });

  teste("Contexto", "hipóteses e decisões só leem variáveis de contexto que existem", function () {
    var erros = [];
    PROCS.forEach(function (p) {
      var conhecidas = B.ensaio.variaveisConhecidas(p);
      var checar = function (onde, g) {
        B.opcoes.metricasDoGatilho(g).forEach(function (nome) {
          if (nome.indexOf("ctx.") === 0 && conhecidas.indexOf(nome.slice(4)) < 0) erros.push(onde + ": " + nome);
        });
      };
      B.contexto.fatores(p).forEach(function (fa) { (fa.hipoteses || []).forEach(function (h) { checar(p + "." + fa.id, h.quando); }); });
      (B.CATALOGO_DECISOES[p] || []).forEach(function (o) { checar(o.id, o.gatilho); });
    });
    afirmar(!erros.length, erros.join("; "));
  });

  teste("Contexto", "cada procedimento tem dados fundamentais e as 5 áreas aparecem no conjunto", function () {
    var areas = {};
    PROCS.forEach(function (p) {
      var f = B.contexto.fatores(p).filter(function (x) { return x.fundamental; });
      afirmar(f.length >= 1, p + ": nenhum fundamental");
      B.contexto.fatores(p).forEach(function (x) { areas[x.area] = true; });
    });
    afirmar(Object.keys(areas).length === 5, "áreas usadas: " + Object.keys(areas).join(", "));
  });

  teste("Contexto", "só valor informado vira ctx: vazio, 'não sei' e 'não se aplica' ficam de fora", function () {
    var ctx = B.contexto.achatar("cim", { agente: "gentamicina", inoculo: "500000", tempo: "", temperatura: B.CONTEXTO_NAO_SEI, atmosfera: B.CONTEXTO_NAO_SE_APLICA });
    afirmar(ctx.agente === "gentamicina" && ctx.inoculo === 500000, JSON.stringify(ctx));
    afirmar(!("tempo" in ctx) && !("temperatura" in ctx) && !("atmosfera" in ctx), JSON.stringify(ctx));
    afirmar(!Object.keys(B.contexto.achatar("desinfestacao", {})).length, "referência entrou no ctx");
  });

  teste("Contexto", "etapas de preparo viram variáveis por tipo, na ordem do protocolo", function () {
    var ctx = B.contexto.achatar("desinfestacao", { etapas: [{ tipo: "lavagem", tempo: "10" }, { tipo: "etanol", conc: "70", tempo: "1" }, { tipo: "naocl", conc: "1,5", tempo: "15", agitacao: "agitador magnético" }, { tipo: "enxague", vezes: 2 }, { tipo: "enxague", vezes: 1 }, { tipo: "inexistente" }] });
    afirmar(ctx.etapas === "lavagem>etanol>naocl>enxague>enxague", ctx.etapas);
    afirmar(ctx.naocl === true && ctx.naoclConc === 1.5 && ctx.naoclTempo === 15 && ctx.naoclAgitacao === "agitador magnético", JSON.stringify(ctx));
    afirmar(ctx.enxagueVezes === 3 && ctx.etanolConc === 70, JSON.stringify(ctx));
    var txt = B.contexto.textoValor(B.contexto.fator("desinfestacao", "etapas"), [{ tipo: "naocl", conc: 1, tempo: 15 }, { tipo: "enxague", vezes: 3 }]);
    afirmar(/NaOCl/.test(txt) && /15 min/.test(txt) && /3×/.test(txt), txt);
  });

  teste("Contexto", "exemplos: as condições de sempre continuam as mesmas no ctx", function () {
    var ex = B.ensaio.doExemplo("etanol"), c = B.ensaio.condicoes(B.ensaio.montarEntrada({ procedimento: "etanol", condicoes: ex.condicoes, organismo: ex.organismo, meio: ex.meio }), {});
    afirmar(c.temperatura === 35 && c.linhagem === "PE-2" && c.aeracao === "sem aeração", JSON.stringify(c));
    var exc = B.ensaio.doExemplo("cim"), cc = B.ensaio.condicoes(B.ensaio.montarEntrada({ procedimento: "cim", condicoes: exc.condicoes, organismo: exc.organismo, meio: exc.meio }), {});
    afirmar(cc.inoculo === 500000 && cc.tempo === 18 && cc.agente === "gentamicina", JSON.stringify(cc));
  });

  teste("Contexto", "desvios: fora do intervalo típico conta, dentro não", function () {
    var d = B.contexto.desvios("cim", { tempo: "24", temperatura: "35", agente: "gentamicina" }).map(function (x) { return x.id; });
    afirmar(d.indexOf("tempo") >= 0 && d.indexOf("temperatura") < 0, d.join(","));
    var ref = B.contexto.referencia(B.contexto.fator("cim", "tempo"));
    afirmar(!ref.ilustrativo && ref.fontes.length && /16–20/.test(ref.texto), JSON.stringify(ref));
    afirmar(B.contexto.referencia(B.contexto.fator("desinfestacao", "pinca")).ilustrativo, "pinça deveria ser ilustrativa");
  });

  teste("Contexto", "hipóteses sem fonte: pinça afiada em semente dispara; o tegumento ferido, que tem fonte, vira relação", function () {
    var m = function (v) { return B.opcoes.juntar({}, B.contexto.achatar("desinfestacao", v)); };
    var h1 = B.contexto.hipoteses("desinfestacao", m({ explante: "semente", pinca: "ponta fina e afiada", tegumento: "ferido na manipulação" }));
    afirmar(h1.length === 1 && h1[0].fator === "pinca" && h1[0].natureza === "hipotese", JSON.stringify(h1));
    afirmar(B.contexto.efeitos("desinfestacao", "tegumento").relacoes.indexOf("tegumento-fitotoxicidade") >= 0, "tegumento com fonte vira relação");
    var h2 = B.contexto.hipoteses("desinfestacao", m({ explante: "semente", pinca: "ponta romba", tegumento: "intacto" }));
    afirmar(!h2.length, JSON.stringify(h2));
  });

  teste("Contexto", "efeitos com fonte são achados nas relações e decisões que leem o fator", function () {
    afirmar(B.contexto.efeitos("micropropagacao", "vedacao").relacoes.indexOf("vedacao-hiperidricidade") >= 0, "vedação");
    afirmar(B.contexto.efeitos("cim", "agente").decisoes.indexOf("cim.meio-ajustado") >= 0, "agente");
    afirmar(B.contexto.mudaInterpretacao("desinfestacao", "tegumento"), "tegumento muda a interpretação (relação e decisão com fonte)");
    afirmar(!B.contexto.mudaInterpretacao("etanol", "epiAcido"), "EPI do ácido não muda a interpretação");
  });

  teste("Contexto", "proveniência: informado, exemplo e referência", function () {
    var p = B.contexto.proveniencia("micropropagacao", { vedacao: "vedado", luz: "40" }, { vedacao: "exemplo" });
    var por = {}; p.forEach(function (x) { por[x.id] = x; });
    afirmar(por.vedacao.origem === "exemplo" && por.luz.origem === "informado" && por.explante.origem === "referência", JSON.stringify(por.explante));
    afirmar(por.explante.texto === "segmento nodal" && !por.explante.referencia.ilustrativo && por.explante.referencia.fontes.indexOf("F308") >= 0, "referência do explante (com ficha)");
    afirmar(por.subcultivo.origem === "referência" && por.subcultivo.referencia.ilustrativo, "subcultivo segue ilustrativo, sem fonte");
    afirmar(por.vedacao.referencia.valor === "com filtro ou ventilado" && !por.vedacao.referencia.ilustrativo && por.vedacao.difere, "vedação: a referência é o frasco ventilado (com fonte) e o 'vedado' do exemplo difere dela");
    afirmar(B.contexto.faltando("micropropagacao", { vedacao: "vedado" }).map(function (x) { return x.id; }).indexOf("explante") >= 0, "explante fundamental faltando");
  });
})();
