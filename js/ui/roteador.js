/* BioInsight — roteador por hash: "#/tela/subaba".
   Cada tela é um <section class="tela" data-tela="...">; a ativa ganha a classe
   .tela-ativa (nunca o atributo hidden, para o PDF poder mostrar todas).
   Navegar nunca refaz a análise: só mostra e desenha. */

var BioInsight = window.BioInsight || {};

(function () {
  var TELAS = ["procedimento", "material", "meio", "contexto", "dados", "resultado", "decisoes", "relatorio", "conceitos", "projetos", "curadoria"];
  var EXIGE_ANALISE = { resultado: true, decisoes: true, relatorio: true };

  /* "#/decisoes/supervisor" -> { tela: "decisoes", sub: "supervisor" }; inválido -> procedimento
     (a primeira etapa: escolher o procedimento, depois a espécie compatível). */
  var ler = function (hash) {
    var partes = String(hash || "").replace(/^#\/?/, "").split("/");
    var tela = TELAS.indexOf(partes[0]) >= 0 ? partes[0] : "procedimento";
    return { tela: tela, sub: partes[1] || "" };
  };

  var rotas = {
    TELAS: TELAS, ler: ler, atual: { tela: "procedimento", sub: "" }, aoMudar: [],
    exige: function (tela) { return !!EXIGE_ANALISE[tela]; },
    /* Troca de tela entra no histórico; troca de subaba substitui (não polui o voltar). */
    ir: function (tela, sub) {
      var alvo = "#/" + tela + (sub ? "/" + sub : "");
      if (typeof location === "undefined" || location.hash === alvo) { aplicar(); return; }
      if (tela === rotas.atual.tela && typeof history !== "undefined" && history.replaceState) { history.replaceState(null, "", alvo); aplicar(); }
      else location.hash = alvo;
    },
    iniciar: function () {
      window.addEventListener("hashchange", aplicar);
      aplicar();
    }
  };

  var aplicar = function () {
    var r = ler(location.hash);
    if (EXIGE_ANALISE[r.tela] && !(BioInsight.estado && BioInsight.estado.ultimaAnalise)) {
      r = { tela: BioInsight.estado && BioInsight.estado.procedimento ? "dados" : "procedimento", sub: "", bloqueado: true };
      if (history.replaceState) history.replaceState(null, "", "#/" + r.tela);
    }
    rotas.atual = r;
    var telas = document.querySelectorAll(".tela");
    for (var i = 0; i < telas.length; i++) telas[i].classList.toggle("tela-ativa", telas[i].getAttribute("data-tela") === r.tela);
    rotas.aoMudar.forEach(function (fn) { fn(r); });
    var palco = document.getElementById("palco");
    if (palco) palco.scrollTop = 0;
  };

  BioInsight.rotas = rotas;
})();
