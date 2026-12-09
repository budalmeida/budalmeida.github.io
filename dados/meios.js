/* BioInsight — catálogo de meios de cultura e substratos.
   Uma lista só para tudo o que entra no meio: o balanço da "Checagem do meio", a etapa
   "Meio e substrato", a teia de conceitos e o contexto do juiz.

   COMPONENTES: cada ingrediente com
     classe     carbono | sal | bloco | complexo | gelificante | regulador | cation
     unidade    g/L | mg/L | × (bloco: concentração relativa à formulação original)
     elementos  fração em massa (calculada pela fórmula química; nos complexos, valores típicos)
     conceito   chave do conceito na teia (dados/conceitos.js); conceitoPor: troca por procedimento
     aliases    nomes aceitos (sem acento, minúsculos)
   MEIOS_BASE: formulações com componentes [id, concentração na unidade do componente],
     complementos (valores típicos do laboratório, editáveis) e fontes (fichas).
   Concentrações dos meios clássicos: artigos originais (MS: F288; B5: F289); WPM
   (Lloyd e McCown, 1980, sem DOI) pela revisão F137. */

var BioInsight = window.BioInsight || {};

BioInsight.COMPONENTES = {
  // fontes de carbono
  glicose: { rotulo: "Glicose", classe: "carbono", fonteC: true, unidade: "g/L", elementos: { C: 0.400 }, aliases: ["glicose", "glucose", "dextrose"], conceito: "sub.glicose", termoEn: "glucose" },
  sacarose: { rotulo: "Sacarose", classe: "carbono", fonteC: true, unidade: "g/L", elementos: { C: 0.421 }, aliases: ["sacarose", "sucrose", "acucar"], conceito: "sub.sacarose", conceitoPor: { micropropagacao: "sub.sacarose-meio", desinfestacao: "sub.sacarose-meio" }, termoEn: "sucrose" },
  glicerol: { rotulo: "Glicerol", classe: "carbono", fonteC: true, unidade: "g/L", elementos: { C: 0.391 }, aliases: ["glicerol", "glicerina", "glycerol"], conceito: "meio.substratos-alt", termoEn: "glycerol" },
  xilose: { rotulo: "Xilose", classe: "carbono", fonteC: true, unidade: "g/L", elementos: { C: 0.400 }, aliases: ["xilose", "xylose"], conceito: "meio.substratos-alt", termoEn: "xylose" },
  lactose: { rotulo: "Lactose", classe: "carbono", fonteC: true, unidade: "g/L", elementos: { C: 0.421 }, aliases: ["lactose"], conceito: "meio.substratos-alt", termoEn: "lactose" },
  manitol: { rotulo: "Manitol", classe: "carbono", fonteC: true, unidade: "g/L", elementos: { C: 0.396 }, aliases: ["manitol", "mannitol"], conceito: "meio.substratos-alt", termoEn: "mannitol" },
  frutose: { rotulo: "Frutose", classe: "carbono", fonteC: true, unidade: "g/L", elementos: { C: 0.400 }, aliases: ["frutose", "fructose"], conceito: "sub.glicose", termoEn: "fructose" },
  // ART: açúcares redutores totais, como a usina mede caldo e melaço (equivalente em hexose)
  art: { rotulo: "Açúcares redutores totais (ART)", curto: "ART", classe: "carbono", fonteC: true, unidade: "g/L", elementos: { C: 0.400 }, aliases: ["art", "acucares redutores totais", "acucar redutor total"], conceito: "sub.sacarose", termoEn: "total reducing sugars" },

  // sais (frações pela fórmula química)
  "sulfato-amonio": { rotulo: "Sulfato de amônio", classe: "sal", unidade: "g/L", elementos: { N: 0.212, S: 0.243 }, formasN: { NH4: 0.212 }, aliases: ["sulfato de amonio", "(nh4)2so4", "nh42so4", "ammonium sulfate"], conceito: "meio.composicao", conceitoPor: { etanol: "etanol.nutricao" } },
  "cloreto-amonio": { rotulo: "Cloreto de amônio", classe: "sal", unidade: "g/L", elementos: { N: 0.262 }, formasN: { NH4: 0.262 }, aliases: ["cloreto de amonio", "nh4cl"], conceito: "meio.composicao" },
  "nitrato-amonio": { rotulo: "Nitrato de amônio", classe: "sal", unidade: "g/L", elementos: { N: 0.350 }, formasN: { NH4: 0.175, NO3: 0.175 }, aliases: ["nitrato de amonio", "nh4no3"], conceito: "meio.composicao", conceitoPor: { micropropagacao: "planta.meio", desinfestacao: "planta.meio" } },
  ureia: { rotulo: "Ureia", classe: "sal", suplementoN: true, unidade: "g/L", elementos: { N: 0.467, C: 0.200 }, aliases: ["ureia", "urea"], conceito: "meio.composicao", conceitoPor: { etanol: "etanol.nutricao" } },
  "nitrato-potassio": { rotulo: "Nitrato de potássio", classe: "sal", unidade: "g/L", elementos: { N: 0.139, K: 0.387 }, formasN: { NO3: 0.139 }, aliases: ["nitrato de potassio", "kno3"], conceito: "meio.composicao", conceitoPor: { micropropagacao: "planta.meio", desinfestacao: "planta.meio" } },
  "fosfato-monopotassico": { rotulo: "Fosfato monopotássico (KH2PO4)", classe: "sal", unidade: "g/L", elementos: { P: 0.228, K: 0.287 }, aliases: ["kh2po4", "fosfato monopotassico", "fosfato de potassio monobasico"], conceito: "meio.composicao", conceitoPor: { micropropagacao: "planta.meio", desinfestacao: "planta.meio" } },
  "fosfato-dipotassico": { rotulo: "Fosfato dipotássico (K2HPO4)", classe: "sal", unidade: "g/L", elementos: { P: 0.178, K: 0.449 }, aliases: ["k2hpo4", "fosfato dipotassico", "fosfato de potassio dibasico"], conceito: "meio.composicao" },
  // o alias "mgso4" fica no heptaidratado, como sempre esteve na Checagem do meio (o anidro tem o dobro de Mg)
  "sulfato-magnesio": { rotulo: "Sulfato de magnésio heptaidratado", classe: "sal", unidade: "g/L", elementos: { Mg: 0.099, S: 0.130 }, aliases: ["mgso4.7h2o", "mgso47h2o", "mgso4", "sulfato de magnesio"], conceito: "meio.composicao", conceitoPor: { micropropagacao: "planta.meio", desinfestacao: "planta.meio" } },
  "cloreto-sodio": { rotulo: "Cloreto de sódio", classe: "sal", unidade: "g/L", elementos: {}, aliases: ["nacl", "cloreto de sodio"], conceito: "meio.composicao" },
  "cloreto-calcio": { rotulo: "Cloreto de cálcio di-hidratado", classe: "sal", unidade: "g/L", elementos: { Ca: 0.273 }, aliases: ["cacl2", "cloreto de calcio", "cacl2.2h2o", "cacl22h2o"], conceito: "meio.composicao", conceitoPor: { micropropagacao: "planta.meio", desinfestacao: "planta.meio" } },
  "nitrato-calcio": { rotulo: "Nitrato de cálcio tetraidratado", classe: "sal", unidade: "g/L", elementos: { N: 0.119, Ca: 0.170 }, formasN: { NO3: 0.119 }, aliases: ["nitrato de calcio", "ca(no3)2", "ca(no3)2.4h2o", "cano324h2o"], conceito: "planta.meio" },
  "sulfato-potassio": { rotulo: "Sulfato de potássio", classe: "sal", unidade: "g/L", elementos: { K: 0.449, S: 0.184 }, aliases: ["sulfato de potassio", "k2so4"], conceito: "planta.meio" },
  "fosfato-sodio": { rotulo: "Fosfato monossódico mono-hidratado", classe: "sal", unidade: "g/L", elementos: { P: 0.224 }, aliases: ["fosfato monossodico", "nah2po4", "nah2po4.h2o"], conceito: "planta.meio" },

  // blocos: micronutrientes e vitaminas de uma formulação (1 × = como no artigo original)
  "micro-ms": { rotulo: "Micronutrientes e ferro do MS", classe: "bloco", unidade: "×", elementos: {}, aliases: ["micronutrientes ms"], conceito: "meio.micronutrientes", conceitoPor: { micropropagacao: "planta.meio", desinfestacao: "planta.meio" } },
  "vitaminas-ms": { rotulo: "Vitaminas do MS", classe: "bloco", unidade: "×", elementos: {}, aliases: ["vitaminas ms"], conceito: "planta.meio" },
  "micro-b5": { rotulo: "Micronutrientes e ferro do B5", classe: "bloco", unidade: "×", elementos: {}, aliases: ["micronutrientes b5"], conceito: "planta.meio" },
  "vitaminas-b5": { rotulo: "Vitaminas do B5", classe: "bloco", unidade: "×", elementos: {}, aliases: ["vitaminas b5"], conceito: "planta.meio" },
  "micro-wpm": { rotulo: "Micronutrientes e ferro do WPM", classe: "bloco", unidade: "×", elementos: {}, aliases: ["micronutrientes wpm"], conceito: "planta.meio" },
  "mio-inositol": { rotulo: "Mio-inositol", classe: "bloco", unidade: "mg/L", elementos: {}, aliases: ["mio-inositol", "mioinositol", "myo-inositol", "inositol"], conceito: "planta.meio" },

  // complexos (valores típicos; variam por fabricante e lote)
  "extrato-levedura": { rotulo: "Extrato de levedura", classe: "complexo", complexo: true, unidade: "g/L", elementos: { N: 0.10, P: 0.01 }, aliases: ["extrato de levedura", "yeast extract"], conceito: "meio.composicao", termoEn: "yeast extract" },
  peptona: { rotulo: "Peptona", classe: "complexo", complexo: true, unidade: "g/L", elementos: { N: 0.13 }, aliases: ["peptona", "peptone", "triptona", "tryptone"], conceito: "meio.composicao", termoEn: "peptone" },
  "mh-base": { rotulo: "Caldo Mueller-Hinton desidratado", classe: "complexo", complexo: true, unidade: "g/L", elementos: {}, aliases: ["mueller-hinton", "mueller hinton", "caldo mueller-hinton"], conceito: "mat.mueller-hinton", termoEn: "Mueller-Hinton broth" },

  // gelificantes e reguladores
  agar: { rotulo: "Ágar", classe: "gelificante", unidade: "g/L", elementos: {}, aliases: ["agar", "ágar"], conceito: "mat.agar", termoEn: "agar" },
  gelana: { rotulo: "Gelana (Gelrite, Phytagel)", curto: "gelana", classe: "gelificante", unidade: "g/L", elementos: {}, aliases: ["gelana", "gelrite", "phytagel", "goma gelana", "gellan"], conceito: "mat.agar", termoEn: "gellan gum" },
  bap: { rotulo: "BAP (6-benzilaminopurina)", curto: "BAP", classe: "regulador", unidade: "mg/L", elementos: {}, aliases: ["bap", "ba", "6-ba", "benzilaminopurina", "6-benzilaminopurina"], conceito: "mat.bap", termoEn: "6-benzylaminopurine" },
  ana: { rotulo: "ANA (ácido naftalenoacético)", curto: "ANA", classe: "regulador", unidade: "mg/L", elementos: {}, aliases: ["ana", "naa", "acido naftalenoacetico"], conceito: "mat.auxina", termoEn: "naphthaleneacetic acid" },
  aib: { rotulo: "AIB (ácido indolbutírico)", curto: "AIB", classe: "regulador", unidade: "mg/L", elementos: {}, aliases: ["aib", "iba", "acido indolbutirico"], conceito: "mat.auxina", termoEn: "indole-3-butyric acid" },

  // cátions do Mueller-Hinton ajustado (mg/L do íon)
  calcio: { rotulo: "Cálcio (Ca²⁺)", curto: "Ca²⁺", classe: "cation", unidade: "mg/L", elementos: { Ca: 1 }, aliases: ["calcio", "ca2+", "ca++"], conceito: "cim.cations" },
  magnesio: { rotulo: "Magnésio (Mg²⁺)", curto: "Mg²⁺", classe: "cation", unidade: "mg/L", elementos: { Mg: 1 }, aliases: ["magnesio", "mg2+", "mg++"], conceito: "cim.cations" }
};

/* Ordem em que a Checagem do meio procura os ingredientes (a mesma de antes do catálogo). */
BioInsight.INGREDIENTES_BALANCO = ["glicose", "sacarose", "glicerol", "xilose", "lactose", "manitol", "sulfato-amonio", "cloreto-amonio", "nitrato-amonio",
  "ureia", "nitrato-potassio", "fosfato-monopotassico", "fosfato-dipotassico", "sulfato-magnesio", "cloreto-sodio", "cloreto-calcio", "extrato-levedura", "peptona"];

BioInsight.MEIOS_BASE = {
  // cultura de tecidos vegetais
  ms: { rotulo: "MS (Murashige e Skoog)", curto: "MS", procs: ["micropropagacao", "desinfestacao"], ph: 5.8,
    componentes: [["nitrato-amonio", 1.65], ["nitrato-potassio", 1.9], ["cloreto-calcio", 0.44], ["sulfato-magnesio", 0.37], ["fosfato-monopotassico", 0.17], ["micro-ms", 1], ["vitaminas-ms", 1], ["mio-inositol", 100]],
    complementos: [["sacarose", 30], ["agar", 7]], fontes: ["F288", "F137"],
    nota: "Sais nas concentrações do artigo original; sacarose e ágar são os valores típicos do laboratório." },
  "ms-meia": { rotulo: "½ MS (sais pela metade)", curto: "½ MS", procs: ["micropropagacao", "desinfestacao"], deriva: "ms", fatorSais: 0.5, fontes: ["F288", "F137"],
    nota: "Macro e micronutrientes do MS pela metade; vitaminas e mio-inositol inteiros." },
  wpm: { rotulo: "WPM (Woody Plant Medium)", curto: "WPM", procs: ["micropropagacao", "desinfestacao"],
    componentes: [["nitrato-amonio", 0.4], ["nitrato-calcio", 0.556], ["sulfato-potassio", 0.99], ["cloreto-calcio", 0.096], ["sulfato-magnesio", 0.37], ["fosfato-monopotassico", 0.17], ["micro-wpm", 1], ["vitaminas-ms", 1], ["mio-inositol", 100]],
    complementos: [["sacarose", 30], ["agar", 7]], fontes: ["F137"],
    nota: "Formulação de Lloyd e McCown (1980) para lenhosas, com menos nitrogênio e mais sulfato que o MS; citada pela revisão F137." },
  b5: { rotulo: "B5 (Gamborg)", curto: "B5", procs: ["micropropagacao", "desinfestacao"],
    componentes: [["nitrato-potassio", 2.5], ["sulfato-amonio", 0.134], ["sulfato-magnesio", 0.25], ["cloreto-calcio", 0.15], ["fosfato-sodio", 0.15], ["micro-b5", 1], ["vitaminas-b5", 1], ["mio-inositol", 100]],
    complementos: [["sacarose", 30], ["agar", 7]], fontes: ["F289"],
    nota: "Sais do artigo original; pouco amônio e bastante nitrato." },

  // concentração inibitória mínima
  camhb: { rotulo: "Mueller-Hinton ajustado em cátions (CAMHB)", curto: "Mueller-Hinton ajustado em cátions", procs: ["cim"], ph: 7.3,
    componentes: [["mh-base", 22], ["calcio", 22.5], ["magnesio", 11.25]], fontes: ["F99", "F169", "F269"],
    nota: "Ca²⁺ de 20 a 25 mg/L e Mg²⁺ de 10 a 12,5 mg/L; o pó segue o rótulo do fabricante." },
  mh: { rotulo: "Mueller-Hinton comum (sem ajuste de cátions)", curto: "Mueller-Hinton comum", procs: ["cim"], ph: 7.3,
    componentes: [["mh-base", 21]], fontes: ["F268", "F269"],
    nota: "Cálcio e magnésio variam de lote para lote: a CIM de aminoglicosídeos, polimixinas e daptomicina muda com eles." },
  "outro-caldo": { rotulo: "Outro caldo", curto: "outro caldo", procs: ["cim"], componentes: [], fontes: ["F169"],
    nota: "Caldo fora do padrão: a CIM não se compara diretamente com os pontos de corte." },

  // fermentação alcoólica: o açúcar inicial vem da tabela de dados (1ª linha)
  "caldo-cana": { rotulo: "Caldo de cana", curto: "caldo de cana", procs: ["etanol"], baseAcucar: "ART", componentes: [["art", null]], fontes: ["F238", "F188"],
    nota: "Açúcar medido como ART (hexose): rendimento teórico de 0,511 g de etanol por g." },
  melaco: { rotulo: "Melaço diluído", curto: "melaço", procs: ["etanol"], baseAcucar: "ART", componentes: [["art", null]], fontes: ["F238", "F188"],
    nota: "O melaço traz sais e inibidores; a falta de nitrogênio pode parar a fermentação." },
  "mosto-misto": { rotulo: "Mosto misto (caldo + melaço)", curto: "mosto misto", procs: ["etanol"], baseAcucar: "ART", componentes: [["art", null]], fontes: ["F238", "F188"],
    nota: "A mistura mais comum nas destilarias do Brasil." },
  "glicose-sintetica": { rotulo: "Glicose em meio sintético", curto: "glicose sintética", procs: ["etanol"], baseAcucar: "glicose", componentes: [["glicose", null]], fontes: ["F186"],
    nota: "Meio de laboratório: o nitrogênio assimilável é o que você adicionar." }
};

/* Meio padrão de cada procedimento (o app troca pelo do material quando houver). */
BioInsight.MEIO_PADRAO = { micropropagacao: "ms", desinfestacao: "ms", cim: "camhb", etanol: "caldo-cana" };

/* Meio dos exemplos de um clique (fictícios, coerentes com os dados de exemplo). */
BioInsight.MEIOS_EXEMPLO = {
  etanol: { base: "caldo-cana" },
  micropropagacao: { base: "ms" },
  cim: { base: "camhb" },
  desinfestacao: { base: "ms" }
};

/* O que o meio informa às relações, às decisões e ao juiz ("ctx.<variável>"), por procedimento. */
BioInsight.VARIAVEIS_MEIO = {
  etanol: ["meio", "substrato", "baseAcucar", "suplementoN", "nitrogenio"],
  micropropagacao: ["meio", "substrato", "sacarose", "gelificante", "agar", "gelana", "ph"],
  desinfestacao: ["meio", "substrato", "sacarose", "gelificante", "agar", "gelana", "ph"],
  cim: ["meio", "calcio", "magnesio", "ph"]
};

if (typeof module !== "undefined" && module.exports) module.exports = { COMPONENTES: BioInsight.COMPONENTES, MEIOS_BASE: BioInsight.MEIOS_BASE };
