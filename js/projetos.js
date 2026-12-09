/* BioInsight — projetos: a finalidade escolhida e as análises registradas até alcançá-la.
   Ficam no Supabase (supabase/esquema-projetos.sql), cada conta só vê os próprios (RLS).
   O progresso é calculado aqui (js/finalidades.js, progresso): vale o último resultado de
   cada objetivo, com o histórico. */

var BioInsight = window.BioInsight || {};

(function () {
  var P = {};
  var A = function () { return BioInsight.auth; };
  var REPRESENTACAO = { Prefer: "return=representation" };

  /* Só números, sim/não e textos curtos (≤ 80): nada de texto livre longo nem objetos. */
  var limpar = function (o, max) {
    var saida = {}, n = 0;
    Object.keys(o || {}).forEach(function (k) {
      var v = o[k];
      if (n >= (max || 60) || !/^[\w.-]{1,60}$/.test(k)) return;
      if (typeof v === "number" && isFinite(v)) { saida[k] = v; n++; }
      else if (typeof v === "boolean") { saida[k] = v; n++; }
      else if (typeof v === "string" && v.length <= 80) { saida[k] = v; n++; }
    });
    return saida;
  };

  /* O que vai para o registro de uma análise (sem dados pessoais: o dono é a conta logada). */
  P.montarRegistro = function (u, trilha) {
    var proc = BioInsight.afirmacoes.procDe(u), e = u.entrada || {};
    var objetivos = e.finalidade && BioInsight.finalidades.obter(e.finalidade)
      ? BioInsight.finalidades.avaliarObjetivos(e.finalidade, proc, BioInsight.afirmacoes.metricasDe(u), u.condicoes || {}, e.objetivosAtivos)
        .filter(function (o) { return o.estado !== "outro-teste"; }).map(function (o) { return { id: o.id, estado: o.estado, valor: typeof o.valor === "number" ? o.valor : null }; })
      : null;
    var meio = e.meio ? { base: String(e.meio.base || "").slice(0, 40), componentes: (e.meio.componentes || []).slice(0, 30).map(function (c) { return [String(c[0]).slice(0, 40), typeof c[1] === "number" ? c[1] : String(c[1] || "").slice(0, 12)]; }), variaveis: limpar(e.meio.variaveis, 10) } : null;
    return {
      procedimento: proc,
      titulo: String(e.titulo || "").slice(0, 160),
      trilha_id: trilha && trilha.id ? String(trilha.id).slice(0, 40) : null,
      hash_dado: trilha && trilha.hash ? String(trilha.hash.valor || "").slice(0, 80) : null,
      analise_juiz: u.juiz && u.juiz.analiseId ? u.juiz.analiseId : null,
      meio: meio,
      condicoes: limpar(u.condicoes, 40),
      metricas: limpar(BioInsight.afirmacoes.metricasDe(u), 60),
      objetivos: objetivos,
      versao_motor: BioInsight.VERSAO_MOTOR || null
    };
  };

  P.listar = function () {
    return A().pedirAutenticado("GET", "/rest/v1/projetos?arquivado=eq.false&select=*&order=atualizado_em.desc&limit=50");
  };
  P.criar = function (dados) {
    var f = BioInsight.finalidades.obter(dados.finalidade);
    if (!f) return Promise.reject(new Error("escolha uma finalidade"));
    var linha = { nome: String(dados.nome || "").trim().slice(0, 120) || f.curto, finalidade: dados.finalidade, material: String(dados.material || "").slice(0, 120) || null,
      objetivos: (dados.objetivosAtivos || f.objetivos.map(function (o) { return o.id; })).slice(0, 30), versao_catalogo: BioInsight.VERSAO_MOTOR || null };
    return A().pedirAutenticado("POST", "/rest/v1/projetos", linha, REPRESENTACAO).then(function (l) { return l && l[0]; });
  };
  P.registrar = function (projetoId, u, trilha) {
    var r = P.montarRegistro(u, trilha); r.projeto_id = projetoId;
    return A().pedirAutenticado("POST", "/rest/v1/registros", r, REPRESENTACAO).then(function (l) { return l && l[0]; });
  };
  P.registros = function (projetoId) {
    return A().pedirAutenticado("GET", "/rest/v1/registros?projeto_id=eq." + encodeURIComponent(projetoId) + "&select=*&order=criado_em.asc&limit=500");
  };

  /* Progresso de um projeto: último resultado de cada objetivo, com o histórico. */
  P.progresso = function (projeto, registros) {
    return BioInsight.finalidades.progresso(projeto.finalidade, (registros || []).map(function (r) {
      return { procedimento: r.procedimento, metricas: r.metricas || {}, condicoes: r.condicoes || {}, criado_em: r.criado_em, manuais: r.manuais || null };
    }), projeto.objetivos && projeto.objetivos.length ? projeto.objetivos : null);
  };

  /* Próximo ensaio sugerido: o procedimento do primeiro objetivo ainda não alcançado (os sem meta
     prévia, "medido", já têm o que mostrar). */
  P.proximoEnsaio = function (progresso) {
    var p = (progresso || []).filter(function (o) { return o.proc && o.estado !== "atingido" && o.estado !== "medido"; })[0];
    return p ? p.proc : null;
  };

  BioInsight.projetos = P;
})();

if (typeof module !== "undefined" && module.exports) module.exports = BioInsight.projetos;
