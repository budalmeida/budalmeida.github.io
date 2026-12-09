/* Gerado por ferramentas/gerar-demo.mjs. Não editar à mão.
   Projeto de demonstração (dados fictícios): a tela Projetos o mostra sem banco, como reserva da apresentação. */
var BioInsight = window.BioInsight || {};

BioInsight.DEMO_APRESENTACAO = {
 "projeto": {
  "id": "demo",
  "nome": "Mudas de batata — demonstração",
  "finalidade": "planta.mudas-venda",
  "material": "Solanum tuberosum (batata) — segmento nodal",
  "objetivos": [
   "limpos",
   "taxa",
   "hiper",
   "subcultivos",
   "fidelidade"
  ],
  "versao_catalogo": "0.7.0",
  "demo": true
 },
 "registros": [
  {
   "procedimento": "desinfestacao",
   "titulo": "Desinfestação de segmentos nodais",
   "trilha_id": "BI-DEMO-1",
   "hash_dado": null,
   "analise_juiz": null,
   "meio": {
    "base": "ms",
    "componentes": [],
    "variaveis": {}
   },
   "condicoes": {
    "especie": "Solanum tuberosum (batata)",
    "meio": "MS",
    "substrato": "sacarose",
    "sacarose": 30,
    "gelificante": "ágar",
    "agar": 7,
    "ph": 5.8,
    "finalidade": "planta.mudas-venda"
   },
   "metricas": {
    "melhorP": 0.725,
    "melhorIcInf": 0.5716474916687543,
    "empate": true,
    "endofitica": true,
    "fitotoxico": true,
    "oxidacaoMax": 0.3,
    "fungoMax": 0.35,
    "fungoMin": 0.05,
    "bacteriaMin": 0.125,
    "minExplantes": 40,
    "nTrat": 4,
    "coletar": 138
   },
   "objetivos": [
    {
     "id": "limpos",
     "estado": "atingido",
     "valor": 0.725
    },
    {
     "id": "fidelidade",
     "estado": "manual",
     "valor": null
    }
   ],
   "versao_motor": "0.7.0",
   "criado_em": "2026-09-15T14:00:00Z",
   "manuais": null
  },
  {
   "procedimento": "micropropagacao",
   "titulo": "Multiplicação, 1º ciclo",
   "trilha_id": "BI-DEMO-2",
   "hash_dado": null,
   "analise_juiz": null,
   "meio": {
    "base": "ms",
    "componentes": [],
    "variaveis": {}
   },
   "condicoes": {
    "especie": "Solanum tuberosum (batata)",
    "vedacao": "vedado",
    "luz": 40,
    "enraizado": "sim",
    "meio": "MS",
    "substrato": "sacarose",
    "sacarose": 30,
    "gelificante": "ágar",
    "agar": 7,
    "ph": 5.8,
    "finalidade": "planta.mudas-venda",
    "dose": 1
   },
   "metricas": {
    "taxa": 2.3666666666666667,
    "hiper": 0.1125,
    "hiperMax": 0.5833333333333334,
    "limHiper": 0.1,
    "doseEscolhida": 1,
    "taxaMax": 2.3666666666666667,
    "sub": 9,
    "limSub": 8,
    "n0Necessario": 13,
    "maisBrotosVitrifica": true,
    "nTrat": 4,
    "minExplantes": 30,
    "empatados": 2,
    "doseNoExtremo": false
   },
   "objetivos": [
    {
     "id": "taxa",
     "estado": "nao-atingido",
     "valor": 2.3666666666666667
    },
    {
     "id": "hiper",
     "estado": "nao-atingido",
     "valor": 0.1125
    },
    {
     "id": "subcultivos",
     "estado": "nao-atingido",
     "valor": 9
    },
    {
     "id": "fidelidade",
     "estado": "manual",
     "valor": null
    }
   ],
   "versao_motor": "0.7.0",
   "criado_em": "2026-10-13T14:00:00Z",
   "manuais": null
  },
  {
   "procedimento": "micropropagacao",
   "titulo": "Multiplicação, 2º ciclo",
   "trilha_id": "BI-DEMO-3",
   "hash_dado": null,
   "analise_juiz": null,
   "meio": {
    "base": "ms",
    "componentes": [],
    "variaveis": {}
   },
   "condicoes": {
    "especie": "Solanum tuberosum (batata)",
    "vedacao": "vedado",
    "luz": 40,
    "enraizado": "sim",
    "meio": "MS",
    "substrato": "sacarose",
    "sacarose": 30,
    "gelificante": "ágar",
    "agar": 7,
    "ph": 5.8,
    "finalidade": "planta.mudas-venda",
    "dose": 1
   },
   "metricas": {
    "taxa": 3.2333333333333334,
    "hiper": 0.0761904761904762,
    "hiperMax": 0.48,
    "limHiper": 0.1,
    "doseEscolhida": 1,
    "taxaMax": 3.2333333333333334,
    "sub": 7,
    "limSub": 8,
    "n0Necessario": 4,
    "maisBrotosVitrifica": true,
    "nTrat": 4,
    "minExplantes": 30,
    "empatados": 2,
    "doseNoExtremo": false
   },
   "objetivos": [
    {
     "id": "taxa",
     "estado": "atingido",
     "valor": 3.2333333333333334
    },
    {
     "id": "hiper",
     "estado": "atingido",
     "valor": 0.0761904761904762
    },
    {
     "id": "subcultivos",
     "estado": "atingido",
     "valor": 7
    },
    {
     "id": "fidelidade",
     "estado": "manual",
     "valor": null
    }
   ],
   "versao_motor": "0.7.0",
   "criado_em": "2026-11-17T14:00:00Z",
   "manuais": null
  }
 ]
};
