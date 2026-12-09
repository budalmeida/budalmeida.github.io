/* BioInsight — trilha de auditoria: o que foi analisado, quando, com qual
   método e qual versão do motor. */

var BioInsight = window.BioInsight || {};

BioInsight.METODO = "Mínimos quadrados não linear (Nelder-Mead) sobre o sistema de equações diferenciais, integrado por Runge-Kutta de 4ª ordem; intervalos de confiança pela aproximação linear";

/* SHA-256 do conteúdo do arquivo, em hexadecimal. Onde o navegador não oferece
   a API de criptografia, cai num hash simples (FNV-1a) e avisa qual foi usado. */
BioInsight.hashTexto = function (texto) {
  var fnv = function () {
    var h = 0x811c9dc5;
    for (var i = 0; i < texto.length; i++) { h ^= texto.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return { algoritmo: "FNV-1a (32 bits)", valor: ("0000000" + h.toString(16)).slice(-8) };
  };
  if (!(window.crypto && window.crypto.subtle && window.TextEncoder)) return Promise.resolve(fnv());
  return window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto)).then(function (buf) {
    var hex = Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    return { algoritmo: "SHA-256", valor: hex };
  }).catch(fnv);
};

/* Contexto do experimento em texto: informados e do exemplo com o valor; os que ficaram na
   referência, só contados (e marcados quando a referência é ilustrativa). */
BioInsight.auditoria = {
  textoContexto: function (entrada) {
    var X = BioInsight.contexto, p = X.proveniencia(entrada.procedimento, entrada.condicoes || {}, entrada.origens || {});
    var ditos = p.filter(function (x) { return x.origem !== "referência"; }), ref = p.filter(function (x) { return x.origem === "referência"; });
    var ilustr = ref.filter(function (x) { return x.referencia && x.referencia.ilustrativo; }).length;
    return (ditos.length ? ditos.map(function (x) { return x.rotulo + ": " + x.texto + (x.origem === "exemplo" ? " (exemplo)" : "") + (x.difere ? " [fora da referência]" : ""); }).join("; ") : "nenhum dado informado") +
      (ref.length ? ". Na referência: " + ref.length + " (" + (ref.length - ilustr) + " com fonte, " + ilustr + " ilustrativos, sem fonte)" : "") + ". Catálogo v" + BioInsight.VERSAO_CONTEXTO;
  }
};

BioInsight.montarTrilha = function (entrada, hash, validacao, analise) {
  var agora = new Date(), dois = function (n) { return ("0" + n).slice(-2); };
  var data = agora.getFullYear() + dois(agora.getMonth() + 1) + dois(agora.getDate());
  return {
    id: "BI-" + data + "-" + hash.valor.slice(0, 8).toUpperCase(),
    dataHora: agora.toISOString(),
    arquivo: entrada.nomeArquivo,
    origem: entrada.origem,
    hash: hash,
    linhas: validacao.serie ? validacao.serie.t.length : 0,
    organismo: entrada.organismo || "não informado",
    substrato: entrada.substrato || "não informado",
    // finalidade e meio (etapa Meio e substrato): entram na trilha para o relatório ser auditável
    finalidade: entrada.finalidade && BioInsight.finalidades && BioInsight.finalidades.obter(entrada.finalidade) ? BioInsight.finalidades.obter(entrada.finalidade).rotulo : "não informada",
    meio: entrada.meio && BioInsight.telasMeio ? BioInsight.telasMeio.resumoCurto(entrada.procedimento, entrada.meio) || "não informado" : "não informado",
    // dados de contexto com a origem de cada valor (informado, do exemplo ou referência)
    nivelDetalhe: entrada.modoDetalhe === "rapido" ? "modo rápido (condição de referência)" : entrada.modoDetalhe === "detalhado" ? "montagem detalhada" : "não escolhido",
    contexto: BioInsight.contexto && BioInsight.contexto.temCatalogo(entrada.procedimento) ? BioInsight.auditoria.textoContexto(entrada) : "sem catálogo de contexto para este procedimento",
    curadoria: validacao.ok ? "aprovado, " + validacao.avisos.length + " aviso(s)" : "recusado: " + validacao.erros.map(function (e) { return e.codigo; }).join(", "),
    modelo: analise ? (analise.inibicao ? "Haldane (inibição por substrato)" : "Monod") + (analise.informado ? ", parâmetros informados" : "") : "não ajustado",
    metodo: !analise ? "não aplicado" : analise.informado ? "Simulação com parâmetros informados (Runge-Kutta de 4ª ordem), sem ajuste a dado medido" : BioInsight.METODO,
    procedimento: (BioInsight.PROCEDIMENTOS[entrada.procedimento || "batelada"] || {}).nome || "não informado",
    objetivo: BioInsight.OBJETIVOS[(entrada.contexto || {}).objetivo] || "não informado",
    versaoMotor: BioInsight.VERSAO_MOTOR,
    ia: "não utilizada nesta análise",
    referencias: "não consultadas nesta análise",
    workspace: BioInsight.estado.modo === "b2b" ? "Agtech Demonstração Ltda." : "conta gratuita",
    responsavel: BioInsight.estado.modo === "b2b" ? "Gestor de P&D" : "usuário individual"
  };
};
