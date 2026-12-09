/* BioInsight — o ensaio como dado: a entrada da análise e as condições do experimento.
   Um lugar só para montar o que o app manda ao motor (js/app.js) e o que o pré-julgamento
   do computador de casa repete (programa-casa/exemplos.js). Se os dois montassem cada um
   o seu, o contexto mudaria e o juiz não acharia os veredictos já julgados.
   Funções puras: não tocam no DOM. */

var BioInsight = window.BioInsight || {};

(function () {
  var num = function (v) { var n = BioInsight.procUtil ? BioInsight.procUtil.numero(v) : Number(String(v).replace(",", ".")); return typeof n === "number" && isFinite(n) ? n : undefined; };
  var procDe = function (entrada) { return entrada.procedimento && entrada.procedimento !== "batelada" ? entrada.procedimento : "batelada"; };

  /* Os padrões de um exemplo de um clique, como numa página recém-aberta (sem reino nem
     material escolhidos): dados da tabela, material sugerido e condições do exemplo. */
  var doExemplo = function (id) {
    var P = (BioInsight.PROCEDIMENTOS || {})[id];
    if (!P || !P.exemplo) throw new Error("procedimento sem exemplo: " + id);
    var E = BioInsight.entrada, dados = E.deTexto(id, P.exemplo), esq = E.esquema(id);
    esq.campos.forEach(function (c) { if (c.tipo === "escolha") dados.campos[c.id] = c.padrao || c.opcoes[0]; });
    var org = (BioInsight.ORGANISMOS || []).filter(function (o) { return o.procedimentos.indexOf(id) >= 0; })[0];
    var organismo = org ? org.nome : "";
    var esp = (BioInsight.ESPECIES || []).filter(function (x) { return x.nome.toLowerCase() === organismo.trim().toLowerCase(); })[0];
    var condicoes = {}, ce = (BioInsight.CONDICOES_EXEMPLO || {})[id] || {};
    Object.keys(ce).forEach(function (k) { condicoes[k] = ce[k]; });
    // meio e finalidade do exemplo (cópias: a tela pode editar sem mexer no catálogo)
    var me = (BioInsight.MEIOS_EXEMPLO || {})[id], meio = me ? JSON.parse(JSON.stringify(me)) : null;
    var processo = esp ? esp.processo : BioInsight.finalidades ? BioInsight.finalidades.processoDe(organismo) : null;
    return { id: id, dados: dados, organismo: organismo, substrato: esp ? esp.substrato : "", processo: processo, condicoes: condicoes,
      meio: meio, finalidade: (BioInsight.FINALIDADE_EXEMPLO || {})[id] || null };
  };

  /* A entrada que vai ao motor (BioInsight.executar).
     o = { procedimento, texto, campos, contexto, parametros, organismo, substrato, condicoes, exemplo,
           meio (escolha da etapa Meio e substrato), finalidade (id), objetivosAtivos } */
  var montarEntrada = function (o) {
    var id = o.procedimento, batelada = id === "batelada", ex = o.exemplo || null;
    var P = (BioInsight.PROCEDIMENTOS || {})[id] || {}, org = String(o.organismo || "");
    var condicoes = {}, c = o.condicoes || {};
    Object.keys(c).forEach(function (k) { if (c[k] !== "") condicoes[k] = c[k]; });
    return {
      procedimento: id, texto: o.texto, campos: batelada ? null : (o.campos || {}), contexto: o.contexto, parametros: o.parametros || null,
      organismo: org.trim(), substrato: String(o.substrato || "").trim(), condicoes: condicoes,
      meio: o.meio || null, finalidade: o.finalidade || null, objetivosAtivos: o.objetivosAtivos || null,
      // de onde veio cada dado de contexto ("exemplo"; o resto é informado ou referência) e o nível de detalhe
      origens: o.origens || null, modoDetalhe: o.modoDetalhe || null,
      titulo: ex && ex.titulo ? ex.titulo : (P.nome || id) + (org ? " · " + org.split(" — ")[0] : ""),
      origem: o.parametros ? "parâmetros informados na tela" : ex ? "dados de exemplo" : "dados digitados na tela",
      nomeArquivo: o.parametros ? "sem arquivo" : batelada ? "medidas.csv" : "dados.txt",
      gabarito: ex ? ex.gabarito || null : null, idExemplo: ex ? ex.bateladaId || null : null
    };
  };

  /* Meio escolhido na etapa Meio e substrato, resolvido (js/meios.js), ou null. */
  var meioDe = function (entrada) {
    return entrada.meio && BioInsight.meios ? BioInsight.meios.resolver(procDe(entrada), entrada.meio) : null;
  };

  /* Condições do ensaio como valores (para relações, decisões e o contexto do juiz):
     espécie, substrato, os dados de contexto INFORMADOS (dados/contexto.js; a referência de um
     campo vazio não entra), as variáveis do meio (que valem mais que um campo de mesmo nome) e a
     finalidade; números viram números.
     Na micropropagação, a dose do tratamento indicado vem da métrica doseEscolhida; na
     desinfestação, o agente vem do nome do melhor tratamento (métrica agenteMelhor). */
  var condicoes = function (entrada, metricas) {
    var c = entrada.condicoes || {}, saida = {}, proc = procDe(entrada);
    var org = String(entrada.organismo || "").split(" — ")[0].trim();
    if (org) saida.especie = org;
    if (entrada.substrato) saida.substrato = String(entrada.substrato).trim();
    if (BioInsight.contexto) {
      var cx = BioInsight.contexto.achatar(proc, c);
      Object.keys(cx).forEach(function (k) { saida[k] = cx[k]; });
    }
    var meio = meioDe(entrada);
    if (meio) {
      // com meio escolhido, o que é do meio vem só dele (um "ágar 7 g/L" antigo não sobra com gelana)
      ((BioInsight.VARIAVEIS_MEIO || {})[proc] || []).forEach(function (k) { delete saida[k]; });
      var vm = BioInsight.meios.variaveis(proc, meio);
      Object.keys(vm).forEach(function (k) { saida[k] = vm[k]; });
    }
    if (entrada.finalidade) saida.finalidade = entrada.finalidade;
    if (proc === "micropropagacao" && saida.dose === undefined && metricas && typeof metricas.doseEscolhida === "number") saida.dose = metricas.doseEscolhida;
    // na desinfestação, o agente vem do nome do melhor tratamento ("etanol + hipoclorito de sódio")
    if (proc === "desinfestacao" && saida.agente === undefined && metricas && metricas.agenteMelhor) saida.agente = metricas.agenteMelhor;
    return saida;
  };

  /* Condições derivadas do resultado (não digitadas): a dose do tratamento indicado e o agente
     do melhor tratamento de desinfestação. */
  var DERIVADAS = { micropropagacao: ["dose"], desinfestacao: ["agente"] };

  /* Nomes que podem aparecer depois de "ctx." em relações e decisões deste procedimento. */
  var variaveisConhecidas = function (proc) {
    var lista = ["especie", "substrato", "finalidade"].concat(BioInsight.contexto ? BioInsight.contexto.variaveis(proc) : [], (BioInsight.VARIAVEIS_MEIO || {})[proc] || [], DERIVADAS[proc] || []);
    return lista.filter(function (k, i) { return lista.indexOf(k) === i; });
  };

  BioInsight.ensaio = { doExemplo: doExemplo, montarEntrada: montarEntrada, condicoes: condicoes, meioDe: meioDe, variaveisConhecidas: variaveisConhecidas };
})();

if (typeof module !== "undefined" && module.exports) module.exports = BioInsight.ensaio;
