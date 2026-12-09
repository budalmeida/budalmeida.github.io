/* BioInsight — faixas de concentração e de condição, por contexto.
   Cada faixa tem cortes: o valor do experimento cai num corte, e o rótulo do corte
   entra no contexto enviado ao juiz (assim 182 g/L e 190 g/L dão o mesmo contexto e
   reaproveitam o mesmo veredicto). "significado" diz o que aquele corte implica.
   As fontes são fichas da biblioteca (dados/fichas.js). */

var BioInsight = window.BioInsight || {};

BioInsight.FAIXAS = [
  {
    id: "etanol.acucar-inicial", grandeza: "Açúcar inicial do mosto", unidade: "g/L",
    contexto: { proc: "etanol", especie: "Saccharomyces cerevisiae", substrato: "caldo ou melaço (ART)" },
    min: 0, max: 350, tipico: [180, 220],
    cortes: [
      { ate: 100, rotulo: "< 100 g/L", significado: "mosto diluído: pouco estresse osmótico, mas teor alcoólico final baixo" },
      { ate: 150, rotulo: "100–150 g/L", significado: "faixa confortável para a levedura" },
      { ate: 230, rotulo: "150–230 g/L", significado: "faixa usual das usinas brasileiras (cerca de 18% a 22% de açúcares)" },
      { ate: 280, rotulo: "230–280 g/L", significado: "alta concentração: estresse osmótico relevante" }
    ],
    acima: "very high gravity: estresse osmótico e etanólico fortes, pede linhagem tolerante e nutrição",
    fontes: ["F188", "F187"]
  },
  {
    id: "etanol.temperatura", grandeza: "Temperatura da dorna", unidade: "°C",
    contexto: { proc: "etanol", especie: "Saccharomyces cerevisiae" },
    min: 15, max: 45, tipico: [30, 34],
    cortes: [
      { ate: 28, rotulo: "< 28 °C", significado: "fermentação mais lenta" },
      { ate: 34, rotulo: "28–34 °C", significado: "faixa usual das linhagens industriais" },
      { ate: 37, rotulo: "34–37 °C", significado: "estresse térmico começa a somar ao do etanol" }
    ],
    acima: "temperatura alta: perda de viabilidade e risco de fermentação parada",
    fontes: ["F110", "F111"]
  },
  {
    id: "etanol.etanol-final", grandeza: "Etanol final", unidade: "g/L",
    contexto: { proc: "etanol", especie: "Saccharomyces cerevisiae" },
    min: 0, max: 160, tipico: [70, 90],
    cortes: [
      { ate: 60, rotulo: "< 60 g/L", significado: "teor baixo: pouca inibição" },
      { ate: 90, rotulo: "60–90 g/L", significado: "faixa usual (cerca de 8% a 11% v/v)" },
      { ate: 110, rotulo: "90–110 g/L", significado: "teor alto: inibição relevante, depende da linhagem" }
    ],
    acima: "teor muito alto: só linhagens muito tolerantes",
    fontes: ["F110"]
  },
  {
    id: "etanol.bacterias", grandeza: "Bactérias contaminantes", unidade: "UFC/mL",
    contexto: { proc: "etanol" },
    min: 0, max: 1e10,
    cortes: [
      { ate: 1e5, rotulo: "< 10⁵ UFC/mL", significado: "carga baixa" },
      { ate: 1e7, rotulo: "10⁵–10⁷ UFC/mL", significado: "carga moderada: acompanhar" }
    ],
    acima: "carga alta: perda de rendimento provável",
    fontes: ["F108", "F191"]
  },
  {
    id: "micro.bap", grandeza: "BAP no meio de multiplicação", unidade: "mg/L",
    contexto: { proc: "micropropagacao" },
    min: 0, max: 10, tipico: [0.5, 2],
    cortes: [
      { ate: 0.5, rotulo: "< 0,5 mg/L", significado: "dose baixa: menos brotos, mais alongados" },
      { ate: 2.01, rotulo: "0,5–2 mg/L", significado: "faixa usual para muitas espécies" },
      { ate: 5, rotulo: "2–5 mg/L", significado: "dose alta: mais brotos, risco maior de hiperidricidade" }
    ],
    acima: "dose muito alta: anomalias e hiperidricidade frequentes",
    fontes: ["F56", "F58"]
  },
  {
    id: "micro.agar", grandeza: "Ágar no meio", unidade: "g/L",
    contexto: { proc: "micropropagacao", substrato: "ágar" },
    min: 0, max: 15, tipico: [6, 8],
    cortes: [
      { ate: 6, rotulo: "< 6 g/L", significado: "meio mole: mais água disponível" },
      { ate: 8.01, rotulo: "6–8 g/L", significado: "faixa usual" }
    ],
    acima: "meio firme: menos hiperidricidade, mas crescimento pode cair",
    fontes: ["F123"]
  },
  {
    id: "micro.gelana", grandeza: "Gelana no meio", unidade: "g/L",
    contexto: { proc: "micropropagacao", substrato: "gelana" },
    min: 0, max: 6, tipico: [2, 3],
    cortes: [
      { ate: 2, rotulo: "< 2 g/L", significado: "gel mole: mais água disponível" },
      { ate: 3.01, rotulo: "2–3 g/L", significado: "faixa de uso comum" }
    ],
    acima: "gel firme",
    fontes: ["F122", "F221"]
  },
  {
    id: "micro.sacarose", grandeza: "Sacarose no meio de cultura", unidade: "g/L",
    contexto: { proc: "micropropagacao", substrato: "sacarose" },
    min: 0, max: 90, tipico: [20, 30],
    cortes: [
      { ate: 10, rotulo: "< 10 g/L", significado: "pouco açúcar: o broto depende mais da própria fotossíntese" },
      { ate: 20, rotulo: "10–20 g/L", significado: "faixa baixa" },
      { ate: 30.01, rotulo: "20–30 g/L", significado: "faixa usual (2–3%)" },
      { ate: 50, rotulo: "30–50 g/L", significado: "alta: mais reserva, menos fotossíntese" }
    ],
    acima: "muito alta: estresse osmótico",
    fontes: ["F230", "F231"]
  },
  {
    id: "micro.luz", grandeza: "Intensidade de luz", unidade: "µmol m⁻² s⁻¹",
    contexto: { proc: "micropropagacao" },
    min: 0, max: 300, tipico: [25, 60],
    cortes: [
      { ate: 25, rotulo: "< 25 µmol", significado: "luz fraca" },
      { ate: 60, rotulo: "25–60 µmol", significado: "faixa usual de salas de crescimento" }
    ],
    acima: "luz forte para cultivo in vitro: pode reduzir a proliferação",
    fontes: ["F127"]
  },
  {
    id: "cim.inoculo", grandeza: "Inóculo no poço", unidade: "UFC/mL",
    contexto: { proc: "cim" },
    min: 0, max: 1e9, tipico: [2e5, 8e5],
    cortes: [
      { ate: 2e5, rotulo: "< 2 × 10⁵ UFC/mL", significado: "inóculo baixo: CIM pode sair subestimada" },
      { ate: 8e5, rotulo: "2–8 × 10⁵ UFC/mL", significado: "faixa padronizada" },
      { ate: 1e7, rotulo: "8 × 10⁵–10⁷ UFC/mL", significado: "inóculo alto: risco de efeito inóculo" }
    ],
    acima: "inóculo muito alto: CIM não comparável com pontos de corte",
    fontes: ["F100", "F102"]
  },
  {
    id: "cim.tempo", grandeza: "Tempo de incubação", unidade: "h",
    contexto: { proc: "cim" },
    min: 0, max: 72, tipico: [16, 20],
    cortes: [
      { ate: 16, rotulo: "< 16 h", significado: "leitura cedo: crescimento pode não estar visível" },
      { ate: 20.01, rotulo: "16–20 h", significado: "faixa padronizada para a maioria das bactérias" }
    ],
    acima: "leitura tardia: crescimento residual e CIM mais alta",
    fontes: ["F169"]
  },
  {
    id: "cim.temperatura", grandeza: "Temperatura de incubação", unidade: "°C",
    contexto: { proc: "cim" },
    min: 20, max: 45, tipico: [34, 36],
    cortes: [
      { ate: 34, rotulo: "< 34 °C", significado: "abaixo do padrão" },
      { ate: 36.01, rotulo: "34–36 °C", significado: "35 ± 1 °C, padrão" }
    ],
    acima: "acima do padrão",
    fontes: ["F169"]
  },
  {
    id: "cim.ph", grandeza: "pH do caldo", unidade: "pH",
    contexto: { proc: "cim" },
    min: 5, max: 9, tipico: [7.2, 7.4],
    cortes: [
      { ate: 7.2, rotulo: "< 7,2", significado: "ácido: aminoglicosídeos e macrolídeos perdem atividade, a CIM sobe" },
      { ate: 7.41, rotulo: "7,2–7,4", significado: "faixa padronizada do Mueller-Hinton" }
    ],
    acima: "alcalino: alguns agentes ganham atividade, a CIM cai",
    fontes: ["F271", "F99"]
  },
  {
    id: "cim.dmso", grandeza: "DMSO no poço", unidade: "% v/v",
    contexto: { proc: "cim" },
    min: 0, max: 20,
    cortes: [
      { ate: 1.01, rotulo: "≤ 1%", significado: "em geral sem efeito próprio, ainda assim usar controle de solvente" },
      { ate: 2.51, rotulo: "1–2,5%", significado: "pode inibir algumas espécies: controle de solvente obrigatório" }
    ],
    acima: "solvente em concentração que pode inibir por si só",
    fontes: ["F170"]
  },
  {
    id: "desinf.naocl", grandeza: "Hipoclorito de sódio no melhor tratamento", unidade: "% cloro ativo",
    contexto: { proc: "desinfestacao" },
    min: 0, max: 10, tipico: [0.5, 1.5],
    cortes: [
      { ate: 0.5, rotulo: "< 0,5%", significado: "dose branda: serve a tecido tenro e semente pequena, mas deixa fungo em material de campo" },
      { ate: 1.5, rotulo: "0,5–1,5%", significado: "faixa usual para segmentos nodais e sementes: controle de superfície com pouco dano" },
      { ate: 3, rotulo: "1,5–3%", significado: "dose alta: controla mais fungo, e o dano ao tecido começa a pesar" }
    ],
    acima: "dose muito alta: usada em rizoma e material de campo muito contaminado; dano provável em tecido tenro",
    fontes: ["F291", "F294", "F297", "F51"]
  }
];

/* Que faixa vira que campo do contexto do juiz, por procedimento: [idFaixa, origem do valor].
   Origem: nome de métrica do ensaio, ou "ctx.<condição do ensaio ou variável do meio>".
   Um campo pode ter várias candidatas ([[idFaixa, origem], ...]): vale a primeira com valor
   (ex.: o gelificante é ágar ou gelana, cada um com a sua faixa). */
BioInsight.CONTEXTO_FAIXAS = {
  etanol: { faixaSubstrato: ["etanol.acucar-inicial", "acucarInicial"], faixaTemperatura: ["etanol.temperatura", "ctx.temperatura"] },
  micropropagacao: { faixaDose: ["micro.bap", "ctx.dose"], faixaGelificante: [["micro.agar", "ctx.agar"], ["micro.gelana", "ctx.gelana"]], faixaSacarose: ["micro.sacarose", "ctx.sacarose"] },
  cim: { faixaInoculo: ["cim.inoculo", "ctx.inoculo"], faixaTemperatura: ["cim.temperatura", "ctx.temperatura"], faixaPh: ["cim.ph", "ctx.ph"] },
  desinfestacao: { faixaDose: ["desinf.naocl", "naoclMelhor"] }
};
/* As candidatas de um campo, sempre como lista de [idFaixa, origem]. */
BioInsight.candidatasDaFaixa = function (def) { return Array.isArray(def[0]) ? def : [def]; };

if (typeof module !== "undefined" && module.exports) module.exports = BioInsight.FAIXAS;
