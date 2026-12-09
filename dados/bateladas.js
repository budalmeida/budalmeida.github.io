/* Textos das bateladas de exemplo. Os números (CSV e gabarito) vêm de
   bateladas-geradas.js, produzido por ferramentas/gerar-bateladas.ps1.
   Fontes dos parâmetros: docs/parametros-literatura.md */

var BioInsight = window.BioInsight || {};

/* Valores de partida para o modo "Informar parâmetros". Mesmas fontes e mesmas
   ressalvas de docs/parametros-literatura.md: vêm de resumos, não do texto completo.
   Biomassa inicial, substrato inicial e duração são só sugestões de preenchimento. */
BioInsight.ESPECIES = [
  { nome: "Bacillus subtilis", substrato: "glicose", processo: "bacteria", mumax: 0.325, Ks: 10.53, Yxs: 0.183, X0: 0.1, S0: 40, duracao: 30,
    fonte: "Panda et al., Chem. Eng. Commun. 205(2). Unidade de μmax assumida como h⁻¹." },
  { nome: "Trichoderma reesei", substrato: "xilose", processo: "fungo", mumax: 0.091, Ks: 0.469, Yxs: 0.47, X0: 0.2, S0: 10, duracao: 60,
    fonte: "Schafner e Toledo, Biotechnol. Bioeng. 39(8), 1992 (cultura contínua)." },
  { nome: "Bradyrhizobium japonicum", substrato: "glicerol", processo: "bacteria", mumax: 0.05, Ks: 0.5, Yxs: 0.4, X0: 0.05, S0: 10, duracao: 120,
    fonte: "μmax de dissertação da USP (estirpe SEMIA 587); Ks e Yx/s são premissas, sem fonte." }
];

BioInsight.BATELADAS = [
  {
    id: "bacillus-limpa",
    titulo: "Bacillus subtilis em glicose",
    resumo: "Batelada bem amostrada, com pouco ruído. Caso de referência.",
    selo: "Dado limpo",
    fonte: "Panda et al., Chem. Eng. Commun. 205(2)"
  },
  {
    id: "trichoderma-ruido",
    titulo: "Trichoderma reesei em xilose",
    resumo: "Medidas com 8% de ruído. O Ks fica mal determinado, e o relatório precisa dizer isso.",
    selo: "Com ruído",
    fonte: "Schafner e Toledo, Biotechnol. Bioeng. 39(8), 1992"
  },
  {
    id: "bradyrhizobium-unidade",
    titulo: "Bradyrhizobium japonicum em glicerol",
    resumo: "Substrato gravado em mg/L sob um cabeçalho que diz g/L.",
    selo: "Erro de unidade",
    fonte: "Dissertação USP, estirpe SEMIA 587"
  },
  {
    id: "bacillus-inibicao",
    titulo: "Bacillus subtilis, glicose a 160 g/L",
    resumo: "Excesso de substrato inibe o crescimento. O modelo de Monod não deve se sustentar.",
    selo: "Inibição",
    fonte: "Panda et al., Chem. Eng. Commun. 205(2)"
  }
].map(function (b) {
  var contexto = {
    "bacillus-limpa": ["Bacillus subtilis", "glicose"],
    "trichoderma-ruido": ["Trichoderma reesei", "xilose"],
    "bradyrhizobium-unidade": ["Bradyrhizobium japonicum", "glicerol"],
    "bacillus-inibicao": ["Bacillus subtilis", "glicose"]
  }[b.id];
  b.organismo = contexto[0];
  b.substrato = contexto[1];
  var g = (BioInsight.BATELADAS_GERADAS || {})[b.id] || {};
  b.csv = g.csv || "";
  b.gabarito = g.gabarito || null;
  b.arquivo = "dados/" + b.id + ".csv";
  return b;
});
