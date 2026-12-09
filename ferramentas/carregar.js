/* Carrega os scripts de navegador do BioInsight no Node, para testes e ferramentas.
   Uso: var B = require("./carregar")(["js/procedimentos.js", ...]); */
var fs = require("fs"), path = require("path");
var raiz = path.join(__dirname, "..");

var PADRAO = ["dados/bateladas-geradas.js", "dados/bateladas.js", "dados/fichas.js", "js/validacao.js", "js/cinetica.js",
  "js/interpretacao.js", "js/decisao.js", "js/procedimentos.js", "js/procedimentos-2.js", "dados/meios.js", "js/meios.js", "dados/organismos.js",
  "dados/conceitos.js", "dados/contexto.js", "js/contexto.js", "js/grafo.js", "dados/entradas.js", "js/entrada.js", "js/ensaio.js", "dados/decisoes.js", "js/opcoes.js", "dados/pops.js", "js/pops.js", "dados/finalidades.js", "js/finalidades.js", "dados/protocolos.js", "js/protocolos.js", "js/nucleo.js", "js/curadoria.js",
  "dados/faixas.js", "dados/relacoes.js", "js/relacoes.js", "js/afirmacoes.js", "js/leitura.js", "js/mapa-causal.js", "dados/veredictos-salvos.js", "js/juiz.js", "dados/camadas-salvas.js", "js/camadas.js", "js/auth.js", "js/projetos.js", "js/ui/roteador.js"];

module.exports = function carregar(lista) {
  var janela = { BioInsight: {} };
  (lista || PADRAO).forEach(function (f) {
    var arq = path.join(raiz, f);
    if (!fs.existsSync(arq)) return;
    // scripts de navegador: executam com "window" como escopo global
    new Function("window", "module", "document", fs.readFileSync(arq, "utf8"))(janela, undefined, undefined);
  });
  return janela.BioInsight;
};
module.exports.raiz = raiz;
module.exports.PADRAO = PADRAO;
