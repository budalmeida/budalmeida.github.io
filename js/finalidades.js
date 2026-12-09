/* BioInsight — finalidades e objetivos (dados/finalidades.js).
   Diz que finalidades valem para um material ou procedimento, avalia os objetivos contra o
   resultado de um ensaio, deriva a ordem das decisões neste passo (produtividade, ciclo ou
   qualidade) e junta o progresso de um projeto ao longo dos registros.
   Funções puras: não tocam no DOM. */

var BioInsight = window.BioInsight || {};

(function () {
  var F = function () { return BioInsight.FINALIDADES || {}; };
  var ORDENS = ["produtividade", "ciclo", "qualidade"];

  var organismoDe = function (nome) {
    var n = String(nome || "").trim().toLowerCase();
    return (BioInsight.ORGANISMOS || []).filter(function (o) { return o.nome.toLowerCase() === n; })[0] || null;
  };

  /* Finalidades oferecidas: nos ensaios (FINALIDADE_POR = "procedimento"), as do procedimento;
     nos demais, as do material (reino, nível, nome) que servem ao procedimento escolhido. */
  var disponiveis = function (nomeOrganismo, proc) {
    var porProc = proc && (BioInsight.FINALIDADE_POR || {})[proc] === "procedimento";
    var org = organismoDe(nomeOrganismo);
    return Object.keys(F()).filter(function (id) {
      var f = F()[id], a = f.aplica || {};
      if (porProc) return f.origem === "procedimento" && (a.procs || []).indexOf(proc) >= 0;
      if (f.origem !== "material") return false;
      if (proc && a.procs && a.procs.indexOf(proc) < 0) return false;
      if (!org) return false;
      if (a.reinos && a.reinos.indexOf(org.reino) < 0) return false;
      if (a.niveis && a.niveis.indexOf(org.nivel) < 0) return false;
      if (a.organismos && !new RegExp(a.organismos, "i").test(org.nome)) return false;
      return true;
    });
  };

  var obter = function (fid) { return F()[fid] || null; };

  /* Projeto (material primeiro, como no app): as finalidades de um material do catálogo em
     qualquer dos procedimentos em que ele entra, pela mesma regra de disponiveis. Sem material
     (ou fora do catálogo): todas. */
  var paraMaterial = function (nomeOrganismo) {
    var o = organismoDe(nomeOrganismo);
    if (!o) return Object.keys(F());
    var ids = {};
    (o.procedimentos || []).forEach(function (p) { disponiveis(o.nome, p).forEach(function (fid) { ids[fid] = true; }); });
    return Object.keys(F()).filter(function (fid) { return ids[fid]; });
  };
  /* Materiais do catálogo que têm alguma finalidade (os únicos que fazem sentido num projeto). */
  var materiaisComFinalidade = function () {
    return (BioInsight.ORGANISMOS || []).filter(function (o) { return paraMaterial(o.nome).length > 0; });
  };
  /* Área da finalidade, para agrupar a lista: o procedimento, se for um só; senão a família. */
  var areaDe = function (fid) {
    var f = obter(fid), procs = ((f && f.aplica) || {}).procs || [], P = BioInsight.PROCEDIMENTOS || {};
    if (procs.length === 1 && P[procs[0]]) return P[procs[0]].nome;
    var fam = procs.map(function (p) { return P[p] && P[p].familia; }).filter(Boolean)[0];
    return fam || "Outras";
  };

  var objetivos = function (fid, ativos) {
    var f = obter(fid);
    if (!f) return [];
    return f.objetivos.filter(function (o) { return !ativos || ativos.indexOf(o.id) >= 0; });
  };

  /* Situação de cada objetivo neste ensaio: "atingido", "nao-atingido", "sem-medida"
     (a métrica não saiu), "medido" (sem meta prévia: só o valor), "outro-teste" (é medido em
     outro procedimento) ou "manual". */
  var avaliarObjetivos = function (fid, proc, metricas, ctx, ativos) {
    var m = BioInsight.opcoes.juntar(metricas, ctx);
    return objetivos(fid, ativos).map(function (o) {
      var r = { id: o.id, rotulo: o.rotulo, ordena: o.ordena, proc: o.teste ? o.teste.proc : null };
      if (!o.teste) { r.estado = "manual"; return r; }
      if (o.teste.proc !== proc) { r.estado = "outro-teste"; return r; }
      var v = m[o.teste.metrica];
      r.valor = v;
      if (v === undefined || v === null) { r.estado = "sem-medida"; return r; }
      // sem meta prévia (o pesquisador define): mostra o valor, sem julgar
      if (!o.teste.alvo) { r.estado = "medido"; return r; }
      r.estado = BioInsight.opcoes.condicao([o.teste.metrica].concat(o.teste.alvo), m).ok ? "atingido" : "nao-atingido";
      return r;
    });
  };

  /* Último resultado de cada objetivo nos registros (o mais recente vale), com o histórico.
     registros: [{ procedimento, metricas, condicoes, criado_em, manuais: { idObjetivo: true|false } }] */
  var progresso = function (fid, registros, ativos) {
    var lista = (registros || []).slice().sort(function (a, b) { return String(a.criado_em || "").localeCompare(String(b.criado_em || "")); });
    return objetivos(fid, ativos).map(function (o) {
      var historico = [];
      lista.forEach(function (reg) {
        if (!o.teste) {
          if (reg.manuais && typeof reg.manuais[o.id] === "boolean") historico.push({ quando: reg.criado_em, estado: reg.manuais[o.id] ? "atingido" : "nao-atingido" });
          return;
        }
        if (reg.procedimento !== o.teste.proc) return;
        var a = avaliarObjetivos(fid, reg.procedimento, reg.metricas || {}, reg.condicoes || {}, [o.id])[0];
        if (a.estado === "atingido" || a.estado === "nao-atingido" || a.estado === "medido") historico.push({ quando: reg.criado_em, estado: a.estado, valor: a.valor });
      });
      var ultimo = historico[historico.length - 1];
      return { id: o.id, rotulo: o.rotulo, ordena: o.ordena, proc: o.teste ? o.teste.proc : null, estado: ultimo ? ultimo.estado : o.teste ? "pendente" : "manual", historico: historico };
    });
  };

  /* Ordem das decisões neste passo: voto ponderado dos objetivos ainda não atingidos que este
     procedimento mede; empate ou nada pendente: a ordem padrão da finalidade. */
  var objetivoDoPasso = function (fid, proc, registros, ativos) {
    var f = obter(fid);
    if (!f) return null;
    var estado = {};
    progresso(fid, registros, ativos).forEach(function (p) { estado[p.id] = p.estado; });
    var votos = { produtividade: 0, ciclo: 0, qualidade: 0 };
    objetivos(fid, ativos).forEach(function (o) {
      if (!o.teste || o.teste.proc !== proc || estado[o.id] === "atingido" || estado[o.id] === "medido") return;
      votos[o.ordena] += o.peso || 1;
    });
    var max = Math.max(votos.produtividade, votos.ciclo, votos.qualidade);
    if (max === 0) return f.ordenaPadrao;
    var empatados = ORDENS.filter(function (k) { return votos[k] === max; });
    return empatados.indexOf(f.ordenaPadrao) >= 0 ? f.ordenaPadrao : empatados[0];
  };

  /* Conceitos dos objetivos ainda pendentes (para a teia e para dar peso às decisões ligadas a eles). */
  var conceitosPendentes = function (fid, proc, registros, ativos) {
    var estado = {}, saida = [];
    progresso(fid, registros, ativos).forEach(function (p) { estado[p.id] = p.estado; });
    objetivos(fid, ativos).forEach(function (o) {
      if (estado[o.id] === "atingido" || estado[o.id] === "medido" || (o.teste && proc && o.teste.proc !== proc)) return;
      (o.conceitos || []).forEach(function (k) { if (saida.indexOf(k) < 0) saida.push(k); });
    });
    return saida;
  };

  /* Grupo do micro-organismo (bacteria, fungo, levedura) e o "processo" que a Checagem do meio
     e a batelada usam para a composição da biomassa (no lugar do antigo campo "Produto"). */
  var grupoDe = function (nomeOrganismo) {
    var o = organismoDe(nomeOrganismo);
    if (o && o.grupo) return o.grupo;
    var esp = (BioInsight.ESPECIES || []).filter(function (x) { return x.nome.toLowerCase() === String(nomeOrganismo || "").trim().toLowerCase(); })[0];
    return esp ? (esp.processo === "fungo" ? "fungo" : "bacteria") : null;
  };
  var processoDe = function (nomeOrganismo) {
    var g = grupoDe(nomeOrganismo);
    return g === "fungo" || g === "levedura" ? "fungo" : "bacteria";
  };

  BioInsight.finalidades = { disponiveis: disponiveis, paraMaterial: paraMaterial, materiaisComFinalidade: materiaisComFinalidade, areaDe: areaDe, obter: obter, objetivos: objetivos, avaliarObjetivos: avaliarObjetivos, progresso: progresso,
    objetivoDoPasso: objetivoDoPasso, conceitosPendentes: conceitosPendentes, grupoDe: grupoDe, processoDe: processoDe, ORDENS: ORDENS };
})();

if (typeof module !== "undefined" && module.exports) module.exports = BioInsight.finalidades;
