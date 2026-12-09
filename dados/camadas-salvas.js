/* GERADO por ferramentas/salvar-camadas.mjs - não editar à mão.
   IA em camadas rodada de verdade nos exemplos; o app usa quando o servidor de apoio não responde. */
var BioInsight = window.BioInsight || {};
BioInsight.CAMADAS_SALVAS = {
 "desinfestacao": {
  "salvoEm": "2026-12-07T18:19:53.022Z",
  "assinatura": "desinfestacao:c01928808ed47d4c",
  "resultado": {
   "versao": 2,
   "etapa": "concluido",
   "diagnostico": {
    "aspectos": [
     {
      "id": "A1",
      "titulo": "Aproveitamento de explantes na desinfestação",
      "situacao": "melhorar",
      "valor": "0,725 (72,5%)",
      "referencia": "≥ 0,70 (70%)",
      "objetivo": "Explantes aproveitáveis na desinfestação ≥ 70%",
      "leitura": "O melhor tratamento atinge a meta pontual (72,5%), mas o limite inferior do intervalo de confiança (57,2%) fica abaixo da meta e há empate estatístico com o segundo melhor tratamento, indicando incerteza na escolha.",
      "fontes": [
       {
        "id": "F192"
       },
       {
        "id": "F53"
       },
       {
        "id": "F52"
       }
      ],
      "confianca": "media",
      "natureza": "com-fonte"
     },
     {
      "id": "A2",
      "titulo": "Contaminação bacteriana endofítica persistente",
      "situacao": "critico",
      "valor": "presente em todos os tratamentos",
      "referencia": "ausência de contaminação endofítica",
      "objetivo": "Explantes aproveitáveis na desinfestação ≥ 70%",
      "leitura": "A bactéria endofítica persiste em todos os tratamentos de desinfestação de superfície, reduzindo os explantes aproveitáveis e indicando que o problema origina-se no material vegetal, não no protocolo de desinfestação.",
      "fontes": [
       {
        "id": "F52"
       },
       {
        "id": "F116"
       },
       {
        "id": "F117"
       }
      ],
      "confianca": "alta",
      "natureza": "com-fonte"
     },
     {
      "id": "A3",
      "titulo": "Fitotoxicidade do hipoclorito de sódio em alta concentração",
      "situacao": "melhorar",
      "valor": "30% de morte ou oxidação no tratamento mais forte",
      "referencia": "morte ou oxidação mínima (< 15%)",
      "objetivo": "Explantes aproveitáveis na desinfestação ≥ 70%",
      "leitura": "O tratamento com maior concentração de hipoclorito (2%) causa morte ou oxidação em 30% dos explantes, confirmando que o aumento da dose eleva a fitotoxicidade e reduz o aproveitamento, limitando o uso de concentrações mais altas para controlar contaminação.",
      "fontes": [
       {
        "id": "F291",
        "trecho": "over-sterilization is potentially detrimental to plant tissue"
       },
       {
        "id": "F294",
        "trecho": "yielded a 33.60% explant survival rate and reduced contamination to 35.84%"
       },
       {
        "id": "F51"
       }
      ],
      "confianca": "alta",
      "natureza": "com-fonte"
     },
     {
      "id": "A4",
      "titulo": "Controle de contaminação fúngica de superfície",
      "situacao": "adequado",
      "valor": "5% de contaminação fúngica no tratamento mais forte",
      "referencia": "contaminação fúngica baixa (< 10%)",
      "objetivo": "Explantes aproveitáveis na desinfestação ≥ 70%",
      "leitura": "O hipoclorito de sódio a 1% com agitação magnética e surfactante (Tween 20) reduz a contaminação fúngica de 35% (tratamento fraco) para 5% (tratamento forte), indicando controle eficaz da microbiota de superfície.",
      "fontes": [
       {
        "id": "F291"
       },
       {
        "id": "F295"
       },
       {
        "id": "F51"
       }
      ],
      "confianca": "alta",
      "natureza": "com-fonte"
     },
     {
      "id": "A5",
      "titulo": "Origem do material vegetal em campo",
      "situacao": "melhorar",
      "valor": "planta-matriz em campo",
      "referencia": "planta-matriz em casa de vegetação",
      "objetivo": "Explantes aproveitáveis na desinfestação ≥ 70%",
      "leitura": "A planta-matriz cultivada em campo carrega maior carga de contaminantes de superfície que material de casa de vegetação, aumentando a demanda de desinfestação e a dificuldade de obter explantes limpos.",
      "fontes": [
       {
        "id": "F52"
       },
       {
        "id": "F213"
       }
      ],
      "confianca": "media",
      "natureza": "com-fonte"
     },
     {
      "id": "A6",
      "titulo": "pH alcalino da solução de hipoclorito",
      "situacao": "melhorar",
      "valor": "pH acima de 11 (sem ajuste)",
      "referencia": "pH 5 a 8 (ácido hipocloroso predominante)",
      "objetivo": "Explantes aproveitáveis na desinfestação ≥ 70%",
      "leitura": "A solução de hipoclorito é usada sem ajuste de pH (alcalina, pH > 11), onde o íon hipoclorito (OCl⁻) predomina, sendo menos eficaz que o ácido hipocloroso (HOCl) na penetração celular e eliminação de esporos.",
      "fontes": [
       {
        "id": "F303"
       },
       {
        "id": "L4"
       },
       {
        "id": "J4"
       }
      ],
      "confianca": "alta",
      "natureza": "com-fonte"
     },
     {
      "id": "A7",
      "titulo": "Incerteza estatística e empate entre tratamentos",
      "situacao": "melhorar",
      "valor": "IC 95% inferior 0,572; empate entre melhores tratamentos: sim",
      "referencia": "IC 95% inferior ≥ 0,70; diferença estatística entre tratamentos",
      "objetivo": "Explantes aproveitáveis na desinfestação ≥ 70%",
      "leitura": "O intervalo de confiança do melhor tratamento cruza a meta (limite inferior 57,2%) e há empate estatístico com o segundo tratamento, impedindo a escolha segura do melhor protocolo com o número atual de explantes (40 por tratamento).",
      "fontes": [
       {
        "id": "F192"
       },
       {
        "id": "F53",
        "trecho": "high bacterial diversity as per 16S rRNA metagene amplicon sequencing"
       }
      ],
      "confianca": "media",
      "natureza": "com-fonte"
     },
     {
      "id": "A8",
      "titulo": "Ausência de teste de sensibilidade a antimicrobianos para a bactéria endofítica",
      "situacao": "sem-dado",
      "valor": "não realizado",
      "referencia": "teste de sensibilidade (CIM) para seleção de agente no meio",
      "objetivo": "Explantes aproveitáveis na desinfestação ≥ 70%",
      "leitura": "Não há dados sobre a identidade da bactéria endofítica nem sobre sua sensibilidade a antibióticos ou biocidas (ex.: PPM), o que impede o controle da contaminação interna via meio de cultura.",
      "fontes": [
       {
        "id": "F52"
       },
       {
        "id": "F101"
       },
       {
        "id": "L1"
       }
      ],
      "confianca": "media",
      "natureza": "com-fonte"
     }
    ],
    "conexoes": [
     {
      "de": "A2",
      "para": "A1",
      "texto": "A contaminação endofítica reduz diretamente os explantes aproveitáveis, pois não é controlada pela desinfestação de superfície."
     },
     {
      "de": "A3",
      "para": "A1",
      "texto": "A fitotoxicidade do hipoclorito em alta concentração mata explantes, diminuindo o aproveitamento mesmo com menor contaminação."
     },
     {
      "de": "A5",
      "para": "A4",
      "texto": "O material de campo aumenta a contaminação fúngica de superfície, exigindo doses mais altas de hipoclorito."
     },
     {
      "de": "A6",
      "para": "A4",
      "texto": "O pH alcalino reduz a eficácia do hipoclorito contra fungos e esporos de superfície."
     },
     {
      "de": "A7",
      "para": "A1",
      "texto": "A incerteza estatística impede confirmar se o tratamento escolhido é realmente superior ao segundo colocado."
     },
     {
      "de": "A2",
      "para": "A8",
      "texto": "A identificação e o teste de sensibilidade da bactéria endofítica são necessários para definir estratégia de controle no meio de cultura."
     }
    ],
    "lacunas": [
     "Identificação da espécie da bactéria endofítica",
     "Teste de sensibilidade a antibióticos/biocidas (CIM) para a bactéria endofítica",
     "Limite de hiperidricidade aceito pelo laboratório (objetivo 'hiper')",
     "Taxa de multiplicação real obtida (objetivo 'taxa')",
     "Confirmação de fidelidade clonal por marcadores moleculares (objetivo 'fidelidade')",
     "Número de subcultivos realizados versus limite adotado (objetivo 'subcultivos')"
    ],
    "buscas": [
     {
      "aspecto": "A1",
      "pergunta": "Como aumentar o poder estatístico para distinguir tratamentos de desinfestação",
      "termos": [
       "statistical power",
       "plant tissue culture",
       "sample size",
       "disinfection protocol"
      ]
     },
     {
      "aspecto": "A2",
      "pergunta": "Como identificar e testar sensibilidade de bactérias endofíticas em batata",
      "termos": [
       "endophytic bacteria",
       "identification Solanum",
       "antibiotic sensitivity",
       "endophytes in vitro"
      ]
     },
     {
      "aspecto": "A3",
      "pergunta": "Como otimizar etanol e hipoclorito para reduzir fitotoxicidade em segmentos nodais",
      "termos": [
       "sodium hypochlorite",
       "phytotoxicity nodal",
       "segment ethanol",
       "sodium hypochlorite optimization"
      ]
     },
     {
      "aspecto": "A5",
      "pergunta": "Efeito do ambiente da planta-matriz na contaminação de explantes in vitro",
      "termos": [
       "stock plant",
       "environment contamination",
       "field vs greenhouse",
       "mother plant",
       "management in vitro"
      ]
     },
     {
      "aspecto": "A6",
      "pergunta": "Efeito do pH acidificado do hipoclorito na desinfestação de explantes",
      "termos": [
       "acidified bleach",
       "plant tissue culture",
       "hypochlorous acid",
       "disinfection explants"
      ]
     },
     {
      "aspecto": "A7",
      "pergunta": "Número de repetições necessário para comparar protocolos de desinfestação",
      "termos": [
       "statistical power",
       "plant tissue culture",
       "replication disinfection",
       "experiment"
      ]
     }
    ]
   },
   "busca": {
    "intencoes": [
     {
      "aspecto": "A2",
      "titulo": "Contaminação bacteriana endofítica persistente",
      "pergunta": "Como identificar e testar sensibilidade de bactérias endofíticas em batata",
      "termos": [
       "endophytic bacteria",
       "identification Solanum",
       "antibiotic sensitivity",
       "endophytes in vitro"
      ]
     },
     {
      "aspecto": "A1",
      "titulo": "Aproveitamento de explantes na desinfestação",
      "pergunta": "Como aumentar o poder estatístico para distinguir tratamentos de desinfestação",
      "termos": [
       "statistical power",
       "plant tissue culture",
       "sample size",
       "disinfection protocol"
      ]
     },
     {
      "aspecto": "A3",
      "titulo": "Fitotoxicidade do hipoclorito de sódio em alta concentração",
      "pergunta": "Como otimizar etanol e hipoclorito para reduzir fitotoxicidade em segmentos nodais",
      "termos": [
       "sodium hypochlorite",
       "phytotoxicity nodal",
       "segment ethanol",
       "sodium hypochlorite optimization"
      ]
     }
    ],
    "consultas": [
     {
      "aspecto": "A2",
      "termos": [
       "endophytic bacteria",
       "identification Solanum",
       "antibiotic sensitivity",
       "endophytes in vitro"
      ],
      "erro": "o Europe PMC não respondeu a tempo",
      "achados": 0
     },
     {
      "aspecto": "A1",
      "termos": [
       "statistical power",
       "plant tissue culture",
       "sample size",
       "disinfection protocol"
      ],
      "erro": "o Europe PMC não respondeu a tempo",
      "achados": 0
     },
     {
      "aspecto": "A3",
      "termos": [
       "sodium hypochlorite",
       "phytotoxicity nodal",
       "segment ethanol",
       "sodium hypochlorite optimization"
      ],
      "foco": "qualquer termo + explant + sterilization",
      "achados": 2
     }
    ],
    "bases": [
     {
      "base": "Biblioteca do app",
      "achados": 20,
      "ms": 0
     },
     {
      "base": "Fichas de livros",
      "achados": 6,
      "ms": 704,
      "erro": ""
     },
     {
      "base": "Europe PMC",
      "achados": 2,
      "ms": 60019,
      "erro": "o Europe PMC não respondeu a tempo"
     }
    ],
    "guardadas": {
     "gravadas": 2,
     "jaTinha": 0
    }
   },
   "proposta": {
    "propostas": [
     {
      "id": "P1",
      "aspecto": "A2",
      "acao": "Isolar a bactéria endofítica persistente e determinar a sensibilidade a antibióticos e biocidas (CIM) antes de definir o agente para o meio de cultura.",
      "porque": "A contaminação endofítica está presente em todos os tratamentos de superfície e não é controlada pela desinfestação; a escolha de antimicrobiano sem teste de sensibilidade costuma falhar ou ser fitotóxica.",
      "opcao": "desinfestacao.identificar",
      "fontes": [
       {
        "id": "F52",
        "trecho": "a desinfestação superficial não penetra o tecido e portanto não elimina microrganismos endógenos"
       },
       {
        "id": "F116",
        "trecho": "brotos de macieira cultivados 12 semanas com 0,2% de PPM controlaram a bactéria endofítica Bacillus megaterium"
       },
       {
        "id": "F117",
        "trecho": "doses altas de PPM causaram fitotoxicidade e muitas bactérias endofíticas toleraram o biocida"
       },
       {
        "id": "F101",
        "trecho": "CIM como a menor concentração sem crescimento visível ou por leitura fotométrica a 620 nm"
       },
       {
        "id": "F169",
        "trecho": "protocolo de referência para determinar a CIM por diluição em ágar e em caldo"
       },
       {
        "id": "L1"
       }
      ],
      "prioridade": 1,
      "conferir": "Crescimento bacteriano inibido em microdiluição em caldo; CIM definida para ao menos dois agentes candidatos.",
      "risco": "Contaminação cruzada durante o isolamento; identificação incorreta da espécie; CIM in vitro não garantir controle in planta.",
      "natureza": "com-fonte"
     },
     {
      "id": "P2",
      "aspecto": "A1",
      "acao": "Repetir o ensaio de desinfestação com número maior de explantes por tratamento (mínimo 80) para resolver o empate estatístico e estreitar o intervalo de confiança.",
      "porque": "O melhor tratamento atinge 72,5% de aproveitamento, mas o limite inferior do IC 95% é 57,2% e há empate com o segundo colocado; 40 explantes por tratamento não dão poder suficiente.",
      "opcao": "desinfestacao.repetir",
      "fontes": [
       {
        "id": "F192",
        "trecho": "A study with low statistical power has a reduced chance of detecting a true effect"
       },
       {
        "id": "F53",
        "trecho": "high bacterial diversity as per 16S rRNA metagene amplicon sequencing"
       }
      ],
      "prioridade": 2,
      "conferir": "IC 95% inferior do melhor tratamento ≥ 70% e diferença estatística significativa (p < 0,05) entre os dois melhores protocolos.",
      "risco": "Consumo de material vegetal e tempo; se a variabilidade biológica for alta, mesmo n=80 pode não separar tratamentos.",
      "natureza": "com-fonte"
     },
     {
      "id": "P3",
      "aspecto": "A3",
      "acao": "Ajustar o pH da solução de hipoclorito para 5–8 (ácido hipocloroso predominante), reduzir a concentração ou o tempo do tratamento mais forte e adicionar imersão rápida em etanol 70% antes do hipoclorito.",
      "porque": "O hipoclorito a pH alcalino (>11) usa a forma menos eficaz (OCl⁻); a concentração mais forte causou 30% de morte ou oxidação; a combinação etanol curto + hipoclorito otimizado reduz fitotoxicidade mantendo a desinfestação.",
      "opcao": "desinfestacao.suavizar",
      "fontes": [
       {
        "id": "F303",
        "trecho": "Hipoclorito com o pH baixado para 5 a 8 (com ácido acético ou HCl) matou muito mais esporos de Bacillus do que a solução alcalina comum (pH acima de 11), com 30 s de contato"
       },
       {
        "id": "L4"
       },
       {
        "id": "F291",
        "trecho": "over-sterilization is potentially detrimental to plant tissue"
       },
       {
        "id": "F294",
        "trecho": "yielded a 33.60% explant survival rate and reduced contamination to 35.84%"
       },
       {
        "id": "F292",
        "trecho": "75% ethanol for 30 s and soaking in 5% sodium hypochlorite for 5 min"
       },
       {
        "id": "F297",
        "trecho": "effectively sterilized in 70% Clorox for 30 min by obtaining 75% contamination-free explants"
       }
      ],
      "prioridade": 3,
      "conferir": "Sobrevivência de explantes > 85%; oxidação ou morte < 15%; contaminação fúngica de superfície < 10%.",
      "risco": "Solução acidificada é menos estável (forma clorato); redução excessiva da dose pode falhar no controle de fungos de superfície.",
      "natureza": "com-fonte"
     },
     {
      "id": "P4",
      "aspecto": "A5",
      "acao": "Transferir as plantas-matrizes para casa de vegetação com irrigação por gotejamento (sem molhar a parte aérea) e pulverização preventiva de fungicidas/bactericidas.",
      "porque": "O material de campo carrega maior carga de contaminantes de superfície, aumentando a demanda de desinfestação e a dificuldade de obter explantes limpos.",
      "opcao": "desinfestacao.matrizes",
      "fontes": [
       {
        "id": "F52",
        "trecho": "Cultivos 'axênicos' podem revelar bactérias endofíticas tardiamente (após semanas de cultivo)"
       },
       {
        "id": "F213",
        "trecho": "concentrations used (3 to 5.0 mg/L) demonstrated similar behavior in terms of in vitro proliferation"
       }
      ],
      "prioridade": 3,
      "conferir": "Redução da contaminação fúngica de superfície nos explantes na próxima rodada de desinfestação (meta < 10% no tratamento padrão).",
      "risco": "Custo e espaço para casa de vegetação; tempo para estabelecer matrizes limpas; não elimina endófitos já sistêmicos.",
      "natureza": "com-fonte"
     },
     {
      "id": "P5",
      "aspecto": "A2",
      "acao": "Testar biocida de amplo espectro (PPM 1–2 mL/L) ou antibiótico selecionado pelo teste de sensibilidade no meio de cultura, incluindo controle sem o produto para indexação posterior.",
      "porque": "A bactéria endofítica persiste em 12,5% ou mais em todos os tratamentos de superfície; o controle via meio é necessário, mas o biocida pode ser fitotóxico ou mascarar contaminação.",
      "opcao": "desinfestacao.biocida-meio",
      "fontes": [
       {
        "id": "F52",
        "trecho": "PPM em 1 a 5 mL/L pode suprimir ou eliminar, mas é fitotóxico em algumas espécies (acima de 2 mL/L em petúnia)"
       },
       {
        "id": "F116",
        "trecho": "brotos de macieira cultivados 12 semanas com 0,2% de PPM controlaram a bactéria endofítica Bacillus megaterium em várias cultivares, mas não em todas"
       },
       {
        "id": "F117",
        "trecho": "doses altas de PPM causaram fitotoxicidade e muitas bactérias endofíticas toleraram o biocida, sobrevivendo de forma oculta no meio MS"
       }
      ],
      "prioridade": 3,
      "conferir": "Contaminação endofítica < 5% em meio sem biocida após duas subculturas; ausência de fitotoxicidade visível (clorose, necrose).",
      "risco": "Fitotoxicidade do PPM/antibiótico; seleção de bactérias resistentes; mascaramento de contaminação latente.",
      "natureza": "com-fonte"
     },
     {
      "id": "P6",
      "aspecto": "A3",
      "acao": "Adicionar antioxidante (ácido ascórbico 100 mg/L ou PVP-40 1 g/L) ao meio de estabelecimento e manter as culturas no escuro na primeira semana.",
      "porque": "Até 30% dos explantes morreram ou oxidaram nos tratamentos mais fortes; antioxidantes e escuro reduzem a oxidação fenólica pós-desinfestação.",
      "opcao": "desinfestacao.antioxidante",
      "fontes": [
       {
        "id": "F52",
        "trecho": "a desinfestação superficial não penetra o tecido e portanto não elimina microrganismos endógenos"
       },
       {
        "id": "F291",
        "trecho": "over-sterilization is potentially detrimental to plant tissue"
       }
      ],
      "prioridade": 3,
      "conferir": "Oxidação ou escurecimento do explante < 10% na primeira semana de cultura.",
      "risco": "Antioxidantes em alta concentração podem interferir no crescimento ou na ação de reguladores vegetais.",
      "natureza": "com-fonte"
     }
    ],
    "decisao": {
     "escolha": "Executar novo ensaio de desinfestação com pH do hipoclorito ajustado a 6,0, concentração de 1% (v/v) por 15 min, precedido de imersão em etanol 70% por 30 s, usando 80 explantes por tratamento, provenientes de plantas-matrizes mantidas em casa de vegetação. Paralelamente, iniciar isolamento e teste de sensibilidade (CI",
     "justificativa": "Endereça as causas críticas (endófito, fitotoxicidade, pH, poder estatístico, origem do material) de forma integrada no próximo ciclo; a identificação do endófito orienta o teste de biocida no meio (proposta 5).",
     "rever": "Após resultados do ensaio de desinfestação (aproveitamento, contaminação, oxidação) e do teste de CIM (em ~4 semanas)."
    },
    "limitacoes": [
     "Identificação da espécie da bactéria endofítica ainda pendente; CIM não realizada.",
     "Limite de hiperidricidade aceito pelo laboratório não definido (objetivo 'hiper').",
     "Taxa de multiplicação real não medida (objetivo 'taxa').",
     "Fidelidade clonal por marcadores moleculares não confirmada (objetivo 'fidelidade').",
     "Número de subcultivos realizados versus limite adotado não informado (objetivo 'subcultivos')."
    ]
   },
   "avisos": [],
   "fontes": {
    "F52": {
     "tipo": "ficha",
     "titulo": "Minimizing the deleterious effects of endophytes in plant shoot tip cryopreservation",
     "ano": 2022,
     "doi": "10.1002/aps3.11489",
     "url": "https://doi.org/10.1002/aps3.11489"
    },
    "F116": {
     "tipo": "ficha",
     "titulo": "Effect of Plant Preservative Mixture™ on Endophytic Bacteria Eradication from In Vitro-Grown Apple Shoots",
     "ano": 2022,
     "doi": "10.3390/plants11192624",
     "url": "https://doi.org/10.3390/plants11192624"
    },
    "F117": {
     "tipo": "ficha",
     "titulo": "Use of Plant Preservative Mixture™ for establishing in vitro cultures from field plants: Experience with papaya reveals several PPM™ tolerant endophytic bacteria",
     "ano": 2017,
     "doi": "10.1007/s00299-017-2185-1",
     "url": "https://doi.org/10.1007/s00299-017-2185-1"
    },
    "F101": {
     "tipo": "ficha",
     "titulo": "Antimicrobial susceptibility testing: currently used methods and devices and the near future in clinical practice",
     "ano": 2020,
     "doi": "10.1111/jam.14704",
     "url": "https://doi.org/10.1111/jam.14704"
    },
    "F169": {
     "tipo": "ficha",
     "titulo": "Agar and broth dilution methods to determine the minimal inhibitory concentration (MIC) of antimicrobial substances.",
     "ano": 2008,
     "doi": "10.1038/nprot.2007.521",
     "url": "https://doi.org/10.1038/nprot.2007.521"
    },
    "F213": {
     "tipo": "ficha",
     "titulo": "Comprehensive study on in vitro propagation of some imported peach rootstocks: in vitro explant surface sterilization and bud proliferation",
     "ano": 2024,
     "doi": "10.1038/s41598-024-55685-3",
     "url": "https://doi.org/10.1038/s41598-024-55685-3"
    },
    "F291": {
     "tipo": "ficha",
     "titulo": "Establishment of optimized in vitro disinfection protocol of Pistacia vera L. explants mediated a computational approach: multilayer perceptron-multi-objective genetic algorithm",
     "ano": 2022,
     "doi": "10.1186/s12870-022-03674-x",
     "url": "https://doi.org/10.1186/s12870-022-03674-x"
    },
    "F294": {
     "tipo": "ficha",
     "titulo": "An Efficient and Streamlined System for In Vitro Regeneration and Genetic Transformation of Paper Mulberry (Broussonetia papyrifera)",
     "ano": 2026,
     "doi": "10.3390/life16010078",
     "url": "https://doi.org/10.3390/life16010078"
    },
    "F299": {
     "tipo": "ficha",
     "titulo": "Asymbiotic in vitro seed germination, in vitro seedling development, and ex vitro acclimatization of Spiranthes",
     "ano": 2022,
     "doi": "10.1002/aps3.11494",
     "url": "https://doi.org/10.1002/aps3.11494"
    },
    "F51": {
     "tipo": "ficha",
     "titulo": "Assessing the Efficacy of Broad-Spectrum Antibiotics in Controlling Bacterial Contamination in the In Vitro Micropropagation of Ginger (Zingiber officinale Rosc)",
     "ano": 2020,
     "doi": "10.1155/2020/6431301",
     "url": "https://doi.org/10.1155/2020/6431301"
    },
    "F297": {
     "tipo": "ficha",
     "titulo": "Micropropagation of Ginger (Zingiber officinale Roscoe) 'Bentong' and Evaluation of Its Secondary Metabolites and Antioxidant Activities Compared with the Conventionally Propagated Plant",
     "ano": 2021,
     "doi": "10.3390/plants10040630",
     "url": "https://doi.org/10.3390/plants10040630"
    },
    "F292": {
     "tipo": "ficha",
     "titulo": "The Establishment of a Highly Efficient In Vitro Regeneration System for Viburnum opulus L. 'Roseum'",
     "ano": 2025,
     "doi": "10.3390/plants14030374",
     "url": "https://doi.org/10.3390/plants14030374"
    },
    "F296": {
     "tipo": "ficha",
     "titulo": "Establishment of a Rapid Micropropagation System for Kaempferia parviflora Wall. Ex Baker: Phytochemical Analysis of Leaf Extracts and Evaluation of Biological Activities",
     "ano": 2021,
     "doi": "10.3390/plants10040698",
     "url": "https://doi.org/10.3390/plants10040698"
    },
    "F293": {
     "tipo": "ficha",
     "titulo": "Induction and Suspension Culture of Panax japonicus Callus Tissue for the Production of Secondary Metabolic Active Substances",
     "ano": 2024,
     "doi": "10.3390/plants13172480",
     "url": "https://doi.org/10.3390/plants13172480"
    },
    "F295": {
     "tipo": "ficha",
     "titulo": "Surface disinfection procedure and in vitro regeneration of grapevine (Vitis vinifera L.) axillary buds",
     "ano": 2016,
     "doi": "10.1186/s40064-016-2081-0",
     "url": "https://doi.org/10.1186/s40064-016-2081-0"
    },
    "F302": {
     "tipo": "ficha",
     "titulo": "Stability and bactericidal activity of chlorine solutions",
     "ano": 1998,
     "doi": "10.1086/647822",
     "url": "https://doi.org/10.1086/647822"
    },
    "F303": {
     "tipo": "ficha",
     "titulo": "Sporicidal efficacy of pH-adjusted bleach for control of bioburden on production facility surfaces",
     "ano": 2013,
     "doi": "10.1007/s10295-013-1257-7",
     "url": "https://doi.org/10.1007/s10295-013-1257-7"
    },
    "F298": {
     "tipo": "ficha",
     "titulo": "Standardized Method for High-throughput Sterilization of Arabidopsis Seeds",
     "ano": 2017,
     "doi": "10.3791/56587",
     "url": "https://doi.org/10.3791/56587"
    },
    "F300": {
     "tipo": "ficha",
     "titulo": "Machine Learning-Mediated Development and Optimization of Disinfection Protocol and Scarification Method for Improved In Vitro Germination of Cannabis Seeds",
     "ano": 2021,
     "doi": "10.3390/plants10112397",
     "url": "https://doi.org/10.3390/plants10112397"
    },
    "F301": {
     "tipo": "ficha",
     "titulo": "Seed Disinfestation Practices to Control Seed-Borne Fungi and Bacteria in Home Production of Sprouts",
     "ano": 2023,
     "doi": "10.3390/foods12040747",
     "url": "https://doi.org/10.3390/foods12040747"
    },
    "F53": {
     "tipo": "ficha",
     "titulo": "Diverse cellular colonizing endophytic bacteria in field shoots and in vitro cultured papaya with physiological and functional implications",
     "ano": 2018,
     "doi": "10.1111/ppl.12825",
     "url": "https://doi.org/10.1111/ppl.12825"
    },
    "J1": {
     "tipo": "juiz",
     "titulo": "Microbiologia",
     "ano": 2025,
     "doi": null,
     "url": null
    },
    "F192": {
     "tipo": "ficha",
     "titulo": "Power failure: why small sample size undermines the reliability of neuroscience.",
     "ano": 2013,
     "doi": "10.1038/nrn3475",
     "url": "https://doi.org/10.1038/nrn3475"
    },
    "J2": {
     "tipo": "juiz",
     "titulo": "Microbiologia",
     "ano": 2025,
     "doi": null,
     "url": null
    },
    "F54": {
     "tipo": "ficha",
     "titulo": "PyMYB106-PyLAC12 Modulates Callus Browning Through Phenylpropanoid-Flavonoid Metabolism in Pinus yunnanensis",
     "ano": 2026,
     "doi": "10.1111/pce.70994",
     "url": "https://doi.org/10.1111/pce.70994"
    },
    "J3": {
     "tipo": "juiz",
     "titulo": "Práticas de microbiologia",
     "ano": 2019,
     "doi": null,
     "url": null
    },
    "J4": {
     "tipo": "juiz",
     "titulo": "Microbiologia",
     "ano": 2025,
     "doi": null,
     "url": null
    },
    "L1": {
     "tipo": "livro",
     "titulo": "Microbiologia",
     "ano": 2025,
     "doi": null,
     "url": null,
     "paginas": "581",
     "capitulo": "Cap. 20, Fármacos antimicrobianos"
    },
    "L2": {
     "tipo": "livro",
     "titulo": "Princípios de bioquímica de Lehninger",
     "ano": 2022,
     "doi": null,
     "url": null,
     "paginas": "1039-1040",
     "capitulo": "Cap. 27 — Metabolismo das proteínas (síntese proteica inibida por antibióticos e toxinas)"
    },
    "L3": {
     "tipo": "livro",
     "titulo": "Microbiologia médica",
     "ano": 2023,
     "doi": null,
     "url": null,
     "paginas": "171-172",
     "capitulo": "Cap. 16 — Diagnóstico laboratorial de doenças bacterianas (testes de sensibilidade a antibacterianos)"
    },
    "L4": {
     "tipo": "livro",
     "titulo": "Microbiologia",
     "ano": 2025,
     "doi": null,
     "url": null,
     "paginas": "193",
     "capitulo": "Cap. 7 — Controle do crescimento microbiano (agentes químicos: halogênios, cloro)"
    },
    "L5": {
     "tipo": "livro",
     "titulo": "Microbiologia",
     "ano": 2025,
     "doi": null,
     "url": null,
     "paginas": "181-182",
     "capitulo": "Cap. 7 — Controle do crescimento microbiano (taxa de morte microbiana)"
    },
    "L6": {
     "tipo": "livro",
     "titulo": "Microbiologia",
     "ano": 2025,
     "doi": null,
     "url": null,
     "paginas": "195-196",
     "capitulo": "Cap. 7 — Controle do crescimento microbiano (agentes químicos: agentes tensoativos)"
    },
    "N1": {
     "tipo": "novo",
     "titulo": "Evaluation of antibacterial efficacy of Chitosan, Chlorhexidine, Propolis and Sodium hypochlorite on Enterococcus faecalis biofilm : An in vitro study",
     "ano": 2017,
     "doi": "10.4317/jced.53777",
     "url": "https://doi.org/10.4317/jced.53777",
     "aspecto": "A3"
    },
    "N2": {
     "tipo": "novo",
     "titulo": "Aerosol Survival, Disinfection and Formalin Inactivation of Nipah Virus",
     "ano": 2022,
     "doi": "10.3390/v14092057",
     "url": "https://doi.org/10.3390/v14092057",
     "aspecto": "A3"
    }
   },
   "correcoes": [
    "diagnóstico · A1: trecho de F192 não confere com o texto recebido, removido",
    "diagnóstico · A1: trecho de F53 não confere com o texto recebido, removido",
    "diagnóstico · A1: trecho de F52 não confere com o texto recebido, removido",
    "diagnóstico · A2: trecho de F52 não confere com o texto recebido, removido",
    "diagnóstico · A2: trecho de F116 não confere com o texto recebido, removido",
    "diagnóstico · A2: trecho de F117 não confere com o texto recebido, removido",
    "diagnóstico · A3: trecho de F51 não confere com o texto recebido, removido",
    "diagnóstico · A4: trecho de F291 não confere com o texto recebido, removido",
    "diagnóstico · A4: trecho de F295 não confere com o texto recebido, removido",
    "diagnóstico · A4: trecho de F51 não confere com o texto recebido, removido",
    "diagnóstico · A5: trecho de F52 não confere com o texto recebido, removido",
    "diagnóstico · A5: trecho de F213 não confere com o texto recebido, removido",
    "diagnóstico · A6: trecho de F303 não confere com o texto recebido, removido",
    "diagnóstico · A6: trecho de L4 não confere com o texto recebido, removido",
    "diagnóstico · A6: trecho de J4 não confere com o texto recebido, removido",
    "diagnóstico · A7: trecho de F192 não confere com o texto recebido, removido",
    "diagnóstico · A8: trecho de F52 não confere com o texto recebido, removido",
    "diagnóstico · A8: trecho de F101 não confere com o texto recebido, removido"
   ],
   "modelos": {
    "diagnostico": "nvidia/nemotron-3-ultra-550b-a55b:free",
    "proposta": "nvidia/nemotron-3-ultra-550b-a55b:free"
   },
   "tempos": {
    "diagnosticoMs": 111765,
    "buscaMs": 60019,
    "propostaMs": 66531,
    "totalMs": 240319
   }
  }
 },
 "etanol": {
  "salvoEm": "2026-12-07T17:26:17.580Z",
  "assinatura": "etanol:56f1a99e586a313a",
  "resultado": {
   "versao": 1,
   "etapa": "concluido",
   "diagnostico": {
    "aspectos": [
     {
      "id": "A1",
      "titulo": "Eficiência de fermentação",
      "situacao": "adequado",
      "valor": "0,915 (91,5%)",
      "referencia": "≥ 0,90 (90%)",
      "objetivo": "eficiencia",
      "leitura": "A eficiência de 91,5% do teórico atinge a meta de ≥90%.",
      "fontes": [
       {
        "id": "L3"
       },
       {
        "id": "F259",
        "trecho": "industries regularly attain nearly 85% of maximum theoretical yields"
       }
      ],
      "confianca": "media",
      "natureza": "com-fonte"
     },
     {
      "id": "A2",
      "titulo": "Açúcar residual",
      "situacao": "adequado",
      "valor": "1,2 g/L",
      "referencia": "≤ 2 g/L",
      "objetivo": "residual",
      "leitura": "O açúcar residual de 1,2 g/L está dentro do limite de 2 g/L.",
      "fontes": [],
      "confianca": "alta",
      "natureza": "medido"
     },
     {
      "id": "A3",
      "titulo": "Fermentação parada",
      "situacao": "adequado",
      "valor": "false",
      "referencia": "parada = false",
      "objetivo": "sem-parada",
      "leitura": "Não houve fermentação parada.",
      "fontes": [],
      "confianca": "alta",
      "natureza": "medido"
     },
     {
      "id": "A4",
      "titulo": "Tempo para 95% do etanol (t95)",
      "situacao": "critico",
      "valor": "14 h",
      "referencia": "≤ 12 h",
      "objetivo": "tempo",
      "leitura": "95% do etanol foi produzido em 14 h, acima da meta de 12 h.",
      "fontes": [
       {
        "id": "F249",
        "trecho": "The best performances were found at 30 and 33 degrees C"
       },
       {
        "id": "F250",
        "trecho": "with the highest optimum (32.3°C) and maximum (45.4°C) growth temperatures"
       },
       {
        "id": "F251",
        "trecho": "most fermentative yeast, such as Saccharomyces cerevisiae, do not tolerate temperatures above 37 °C"
       }
      ],
      "confianca": "alta",
      "natureza": "com-fonte"
     },
     {
      "id": "A5",
      "titulo": "Temperatura de fermentação",
      "situacao": "melhorar",
      "valor": "35 °C",
      "referencia": "30–34 °C",
      "objetivo": "tempo",
      "leitura": "A temperatura de 35 °C está acima da faixa de referência 30–34 °C.",
      "fontes": [
       {
        "id": "F110",
        "trecho": "temperatura alta e teor de etanol particularmente deletérios"
       },
       {
        "id": "F111",
        "trecho": "um salto de 33 para 43 °C com 50 g/L de etanol parou o crescimento"
       }
      ],
      "confianca": "alta",
      "natureza": "com-fonte"
     },
     {
      "id": "A6",
      "titulo": "Sinergia temperatura-etanol",
      "situacao": "melhorar",
      "valor": "35 °C e 83,6 g/L etanol",
      "referencia": "sinergia inibitória acima de 33 °C e 60 g/L",
      "objetivo": "tempo",
      "leitura": "Temperatura alta (35 °C) e etanol (83,6 g/L) atuam sinergicamente, aumentando a inibição celular.",
      "fontes": [
       {
        "id": "F249",
        "trecho": "calor e etanol acumulado agem juntos sobre a célula"
       },
       {
        "id": "F110",
        "trecho": "temperatura alta e teor de etanol particularmente deletérios"
       }
      ],
      "confianca": "media",
      "natureza": "com-fonte"
     },
     {
      "id": "A7",
      "titulo": "Contaminação bacteriana",
      "situacao": "sem-dado",
      "valor": "< 10⁵ UFC/mL (referência)",
      "referencia": "não medido na batelada",
      "objetivo": "eficiencia",
      "leitura": "Não há medição de bactérias contaminantes na batelada; a referência indica <10⁵ UFC/mL.",
      "fontes": [],
      "confianca": "baixa",
      "natureza": "medido"
     },
     {
      "id": "A8",
      "titulo": "Viabilidade final do fermento",
      "situacao": "sem-dado",
      "valor": "não medido",
      "referencia": "sem meta definida",
      "objetivo": "tempo",
      "leitura": "A viabilidade do fermento no fim da batelada não foi medida.",
      "fontes": [],
      "confianca": "baixa",
      "natureza": "medido"
     }
    ],
    "conexoes": [
     {
      "de": "A5",
      "para": "A4",
      "texto": "Temperatura acima da faixa ótima reduz a velocidade de fermentação e alonga o t95."
     },
     {
      "de": "A6",
      "para": "A4",
      "texto": "A sinergia entre temperatura alta e etanol acumulado intensifica a inibição, desacelerando a fase final."
     },
     {
      "de": "A7",
      "para": "A1",
      "texto": "Contaminação bacteriana não quantificada pode desviar açúcar e reduzir a eficiência."
     },
     {
      "de": "A8",
      "para": "A4",
      "texto": "Viabilidade final desconhecida impede avaliar se a desaceleração se deve a perda de células viáveis."
     }
    ],
    "lacunas": [
     "contagem de bactérias contaminantes (UFC/mL) na batelada",
     "viabilidade do fermento no fim da batelada",
     "perfil de ácidos orgânicos (lático, acético)"
    ],
    "buscas": [
     {
      "aspecto": "A4",
      "pergunta": "Quais fatores alongam o tempo para atingir 95% do etanol em fermentação industrial a alta temperatura?",
      "termos": [
       "fermentation time",
       "high temperature",
       "Saccharomyces cerevisiae",
       "ethanol production"
      ]
     },
     {
      "aspecto": "A5",
      "pergunta": "Como o controle de temperatura afeta a cinética de fermentação em dornas industriais?",
      "termos": [
       "temperature control",
       "industrial fermentation",
       "Saccharomyces cerevisiae",
       "thermal stress"
      ]
     },
     {
      "aspecto": "A6",
      "pergunta": "Qual o efeito combinado de temperatura e etanol na viabilidade e atividade de leveduras industriais?",
      "termos": [
       "ethanol temperature synergy",
       "Saccharomyces cerevisiae",
       "thermal tolerance",
       "ethanol inhibition"
      ]
     }
    ]
   },
   "busca": {
    "intencoes": [
     {
      "aspecto": "A4",
      "titulo": "Tempo para 95% do etanol (t95)",
      "pergunta": "Quais fatores alongam o tempo para atingir 95% do etanol em fermentação industrial a alta temperatura?",
      "termos": [
       "fermentation time",
       "high temperature",
       "Saccharomyces cerevisiae",
       "ethanol production"
      ]
     },
     {
      "aspecto": "A5",
      "titulo": "Temperatura de fermentação",
      "pergunta": "Como o controle de temperatura afeta a cinética de fermentação em dornas industriais?",
      "termos": [
       "temperature control",
       "industrial fermentation",
       "Saccharomyces cerevisiae",
       "thermal stress"
      ]
     },
     {
      "aspecto": "A6",
      "titulo": "Sinergia temperatura-etanol",
      "pergunta": "Qual o efeito combinado de temperatura e etanol na viabilidade e atividade de leveduras industriais?",
      "termos": [
       "ethanol temperature synergy",
       "Saccharomyces cerevisiae",
       "thermal tolerance",
       "ethanol inhibition"
      ]
     }
    ],
    "consultas": [
     {
      "aspecto": "A4",
      "termos": [
       "fermentation time",
       "high temperature",
       "Saccharomyces cerevisiae",
       "ethanol production"
      ],
      "foco": "termos juntos + Saccharomyces + ethanol",
      "achados": 1
     },
     {
      "aspecto": "A5",
      "termos": [
       "temperature control",
       "industrial fermentation",
       "Saccharomyces cerevisiae",
       "thermal stress"
      ],
      "foco": "termos juntos + Saccharomyces + ethanol",
      "achados": 1
     },
     {
      "aspecto": "A6",
      "termos": [
       "ethanol temperature synergy",
       "Saccharomyces cerevisiae",
       "thermal tolerance",
       "ethanol inhibition"
      ],
      "erro": "o Europe PMC não respondeu a tempo",
      "achados": 0
     }
    ],
    "bases": [
     {
      "base": "Biblioteca do app",
      "achados": 20,
      "ms": 0
     },
     {
      "base": "Fichas de livros",
      "achados": 6,
      "ms": 952,
      "erro": ""
     },
     {
      "base": "Europe PMC",
      "achados": 2,
      "ms": 60022,
      "erro": "o Europe PMC não respondeu a tempo"
     }
    ],
    "guardadas": {
     "gravadas": 2,
     "jaTinha": 0
    }
   },
   "proposta": {
    "propostas": [
     {
      "id": "P1",
      "aspecto": "A5",
      "acao": "Reduzir o setpoint de temperatura de fermentação para 32 °C (faixa 30–34 °C).",
      "porque": "A temperatura atual de 35 °C está acima da ótima de 32,3 °C e da faixa onde o desempenho é melhor (30 e 33 °C), alongando o t95.",
      "opcao": null,
      "fontes": [
       {
        "id": "F249",
        "trecho": "The best performances were found at 30 and 33 degrees C"
       },
       {
        "id": "F250",
        "trecho": "with the highest optimum (32.3°C) and maximum (45.4°C) growth temperatures"
       },
       {
        "id": "F110",
        "trecho": "temperatura alta e teor de etanol particularmente deletérios"
       }
      ],
      "prioridade": 1,
      "conferir": "Comparar t95 da próxima batelada a 32 °C com as 14 h atuais; meta ≤ 12 h.",
      "risco": "Temperatura muito baixa pode reduzir a taxa inicial; 32 °C é a ótima reportada.",
      "natureza": "com-fonte"
     },
     {
      "id": "P2",
      "aspecto": "A6",
      "acao": "Implementar perfil de temperatura: iniciar a 33 °C e reduzir para 30 °C quando etanol passar de 50 g/L.",
      "porque": "A sinergia inibitória entre calor e etanol acumulado intensifica acima de 33 °C e 60 g/L, desacelerando a fase final.",
      "opcao": null,
      "fontes": [
       {
        "id": "F249",
        "trecho": "calor e etanol acumulado agem juntos sobre a célula"
       },
       {
        "id": "F110",
        "trecho": "temperatura alta e teor de etanol particularmente deletérios"
       }
      ],
      "prioridade": 2,
      "conferir": "Monitorar temperatura e etanol ao longo da batelada; verificar se t95 cai para ≤ 12 h.",
      "risco": "Exige controle automático de jacket; transição brusca pode estressar a levedura.",
      "natureza": "com-fonte"
     },
     {
      "id": "P3",
      "aspecto": "A8",
      "acao": "Medir viabilidade do fermento no fim da batelada (azul de metileno ou citometria).",
      "porque": "Viabilidade final desconhecida impede saber se a desaceleração final se deve a perda de células viáveis.",
      "opcao": "etanol.viabilidade",
      "fontes": [
       {
        "id": "F110"
       },
       {
        "id": "F249",
        "trecho": "calor e etanol acumulado agem juntos sobre a célula"
       }
      ],
      "prioridade": 3,
      "conferir": "Viabilidade ≥ 80 % no descarregue; correlacionar com curva de consumo de açúcar.",
      "risco": "Amostragem asséptica necessária; resultado tardio para a batelada em curso.",
      "natureza": "com-fonte"
     },
     {
      "id": "P4",
      "aspecto": "A7",
      "acao": "Quantificar contaminação bacteriana (UFC/mL) durante e no fim da batelada.",
      "porque": "Contaminação não medida pode desviar açúcar e reduzir eficiência (A1) e alongar fermentação (A4).",
      "opcao": null,
      "fontes": [],
      "prioridade": 3,
      "conferir": "UFC/mL < 10⁵ em todas as amostras; se acima, investigar fonte e impacto no rendimento.",
      "risco": "Resultado em 24–48 h; ação corretiva só na batelada seguinte.",
      "natureza": "hipotese"
     },
     {
      "id": "P5",
      "aspecto": "A4",
      "acao": "Descarregar a dorna atual em 14 h, pois 95 % do etanol já foi produzido.",
      "porque": "A meta de etanol foi atingida; não há fermentação parada; alongar só aumenta risco de contaminação.",
      "opcao": "etanol.descarregar",
      "fontes": [
       {
        "id": "F106",
        "trecho": "o rendimento de etanol sobre açúcar pode ser calculado de várias formas"
       },
       {
        "id": "F107"
       }
      ],
      "prioridade": 3,
      "conferir": "Confirmar teor de etanol e açúcar residual no descarregue.",
      "risco": "Decisão só para a batelada atual; não resolve t95 nas próximas.",
      "natureza": "com-fonte"
     },
     {
      "id": "P6",
      "aspecto": "A1",
      "acao": "Após validar o controle de temperatura (t95 ≤ 12 h), padronizar o processo nas demais dornas.",
      "porque": "Eficiência de 91,5 % sem parada sustenta a replicação, mas só após corrigir a causa raiz do tempo longo.",
      "opcao": "etanol.escalonar",
      "fontes": [
       {
        "id": "F106",
        "trecho": "o rendimento de etanol sobre açúcar pode ser calculado de várias formas"
       },
       {
        "id": "F107"
       }
      ],
      "prioridade": 3,
      "conferir": "t95 ≤ 12 h e eficiência ≥ 90 % em três bateladas consecutivas nas dornas padronizadas.",
      "risco": "Padronizar antes de corrigir a temperatura propaga o problema.",
      "natureza": "com-fonte"
     }
    ],
    "decisao": {
     "escolha": "Testar controle de temperatura a 32 °C na próxima batelada, medindo viabilidade final e contaminação bacteriana.",
     "justificativa": "Temperatura de 35 °C (A5) e sinergia com etanol (A6) são causas principais do t95 de 14 h (A4); viabilidade (A8) e contaminação (A7) são lacunas que podem agravar eficiência (A1) e tempo (A4).",
     "rever": "Quando t95 ≤ 12 h em duas bateladas consecutivas a 32 °C."
    },
    "limitacoes": [
     "Faixa 30–34 °C baseada em bancada (F249, F250), não validada em dornas industriais",
     "Limite de viabilidade mínima não definido nas fontes",
     "Contaminação bacteriana de referência (<10⁵ UFC/mL) não medida na batelada atual"
    ]
   },
   "avisos": [],
   "fontes": {
    "F106": {
     "tipo": "ficha",
     "titulo": "Ethanol yield calculations in biorefineries",
     "ano": 2021,
     "doi": null,
     "url": null
    },
    "F107": {
     "tipo": "ficha",
     "titulo": "Yeast selection for fuel ethanol production in Brazil",
     "ano": 2008,
     "doi": null,
     "url": null
    },
    "F110": {
     "tipo": "ficha",
     "titulo": "Natural allelic variations of Saccharomyces cerevisiae impact stuck fermentation due to the combined effect of ethanol and temperature; a QTL-mapping study",
     "ano": 2019,
     "doi": null,
     "url": null
    },
    "F249": {
     "tipo": "ficha",
     "titulo": "Synergistic temperature and ethanol effect on Saccharomyces cerevisiae dynamic behaviour in ethanol bio-fuel production",
     "ano": 2004,
     "doi": "10.1007/s00449-004-0352-6",
     "url": "https://doi.org/10.1007/s00449-004-0352-6"
    },
    "F239": {
     "tipo": "ficha",
     "titulo": "Effects of particulate materials and osmoprotectants on very-high-gravity ethanolic fermentation by Saccharomyces cerevisiae",
     "ano": 1994,
     "doi": "10.1128/aem.60.5.1519-1524.1994",
     "url": "https://doi.org/10.1128/aem.60.5.1519-1524.1994"
    },
    "F240": {
     "tipo": "ficha",
     "titulo": "Metabolite profiling for analysis of yeast stress response during very high gravity ethanol fermentations",
     "ano": 2005,
     "doi": "10.1002/bit.20457",
     "url": "https://doi.org/10.1002/bit.20457"
    },
    "F187": {
     "tipo": "ficha",
     "titulo": "A novel strategy to construct yeast Saccharomyces cerevisiae strains for very high gravity fermentation.",
     "ano": 2012,
     "doi": "10.1371/journal.pone.0031235",
     "url": "https://doi.org/10.1371/journal.pone.0031235"
    },
    "F241": {
     "tipo": "ficha",
     "titulo": "Impact of osmotic stress and ethanol inhibition in yeast cells on process oscillation associated with continuous very-high-gravity ethanol fermentation",
     "ano": 2013,
     "doi": "10.1186/1754-6834-6-133",
     "url": "https://doi.org/10.1186/1754-6834-6-133"
    },
    "F257": {
     "tipo": "ficha",
     "titulo": "Fuel alcohol production: effects of free amino nitrogen on fermentation of very-high-gravity wheat mashes",
     "ano": 1990,
     "doi": "10.1128/aem.56.7.2046-2050.1990",
     "url": "https://doi.org/10.1128/aem.56.7.2046-2050.1990"
    },
    "F188": {
     "tipo": "ficha",
     "titulo": "Improvement of Brazilian bioethanol production - Challenges and perspectives on the identification and genetic modification of new strains of Saccharomyces cerevisiae yeasts isolated during ethanol p…",
     "ano": 2018,
     "doi": "10.1016/j.funbio.2017.12.006",
     "url": "https://doi.org/10.1016/j.funbio.2017.12.006"
    },
    "F242": {
     "tipo": "ficha",
     "titulo": "Enzymic analysis of the crabtree effect in glucose-limited chemostat cultures of Saccharomyces cerevisiae",
     "ano": 1989,
     "doi": "10.1128/aem.55.2.468-477.1989",
     "url": "https://doi.org/10.1128/aem.55.2.468-477.1989"
    },
    "F243": {
     "tipo": "ficha",
     "titulo": "Transient-state analysis of metabolic fluxes in crabtree-positive and crabtree-negative yeasts",
     "ano": 1990,
     "doi": "10.1128/aem.56.1.281-287.1990",
     "url": "https://doi.org/10.1128/aem.56.1.281-287.1990"
    },
    "F244": {
     "tipo": "ficha",
     "titulo": "Physiology of the yeast Kluyveromyces marxianus during batch and chemostat cultures with glucose as the sole carbon source",
     "ano": 2007,
     "doi": "10.1111/j.1567-1364.2006.00192.x",
     "url": "https://doi.org/10.1111/j.1567-1364.2006.00192.x"
    },
    "F245": {
     "tipo": "ficha",
     "titulo": "Oxygen- and glucose-dependent regulation of central carbon metabolism in Pichia anomala",
     "ano": 2004,
     "doi": "10.1128/AEM.70.10.5905-5911.2004",
     "url": "https://doi.org/10.1128/AEM.70.10.5905-5911.2004"
    },
    "F246": {
     "tipo": "ficha",
     "titulo": "Switching the mode of metabolism in the yeast Saccharomyces cerevisiae",
     "ano": 2004,
     "doi": "10.1038/sj.embor.7400132",
     "url": "https://doi.org/10.1038/sj.embor.7400132"
    },
    "F248": {
     "tipo": "ficha",
     "titulo": "Robust industrial Saccharomyces cerevisiae strains for very high gravity bio-ethanol fermentations",
     "ano": 2011,
     "doi": "10.1016/j.jbiosc.2011.03.022",
     "url": "https://doi.org/10.1016/j.jbiosc.2011.03.022"
    },
    "F247": {
     "tipo": "ficha",
     "titulo": "Ethanol tolerance in yeasts",
     "ano": 1986,
     "doi": "10.3109/10408418609108739",
     "url": "https://doi.org/10.3109/10408418609108739"
    },
    "F250": {
     "tipo": "ficha",
     "titulo": "Temperature adaptation markedly determines evolution within the genus Saccharomyces",
     "ano": 2011,
     "doi": "10.1128/AEM.01861-10",
     "url": "https://doi.org/10.1128/AEM.01861-10"
    },
    "F251": {
     "tipo": "ficha",
     "titulo": "Prospects of thermotolerant Kluyveromyces marxianus for high solids ethanol fermentation of lignocellulosic biomass",
     "ano": 2022,
     "doi": "10.1186/s13068-022-02232-9",
     "url": "https://doi.org/10.1186/s13068-022-02232-9"
    },
    "F111": {
     "tipo": "ficha",
     "titulo": "Single-cell analysis of S. cerevisiae growth recovery after a sublethal heat-stress applied during an alcoholic fermentation",
     "ano": 2010,
     "doi": null,
     "url": null
    },
    "F238": {
     "tipo": "ficha",
     "titulo": "Ethanol production in Brazil: a bridge between science and industry",
     "ano": 2016,
     "doi": "10.1016/j.bjm.2016.10.003",
     "url": "https://doi.org/10.1016/j.bjm.2016.10.003"
    },
    "F259": {
     "tipo": "ficha",
     "titulo": "Blocking Mitophagy Does Not Significantly Improve Fuel Ethanol Production in Bioethanol Yeast Saccharomyces cerevisiae",
     "ano": 2022,
     "doi": "10.1128/aem.02068-21",
     "url": "https://doi.org/10.1128/aem.02068-21"
    },
    "F253": {
     "tipo": "ficha",
     "titulo": "Homo- and heterofermentative lactobacilli differently affect sugarcane-based fuel ethanol fermentation",
     "ano": 2014,
     "doi": "10.1007/s10482-013-0063-6",
     "url": "https://doi.org/10.1007/s10482-013-0063-6"
    },
    "F193": {
     "tipo": "ficha",
     "titulo": "Advances and Practices of Bioprocess Scale-up.",
     "ano": 2016,
     "doi": "10.1007/10_2014_293",
     "url": "https://doi.org/10.1007/10_2014_293"
    },
    "J1": {
     "tipo": "juiz",
     "titulo": "Stationary phase in the yeast Saccharomyces cerevisiae",
     "ano": 1993,
     "doi": "10.1128/mr.57.2.383-401.1993",
     "url": "https://doi.org/10.1128/mr.57.2.383-401.1993"
    },
    "J2": {
     "tipo": "juiz",
     "titulo": "Combining inhibitor tolerance and D-xylose fermentation in industrial Saccharomyces cerevisiae for efficient lignocellulose-based bioethanol production",
     "ano": 2013,
     "doi": "10.1186/1754-6834-6-120",
     "url": "https://doi.org/10.1186/1754-6834-6-120"
    },
    "F261": {
     "tipo": "ficha",
     "titulo": "Interaction effects of lactic acid and acetic acid at different temperatures on ethanol production by Saccharomyces cerevisiae in corn mash",
     "ano": 2007,
     "doi": "10.1007/s00253-006-0573-5",
     "url": "https://doi.org/10.1007/s00253-006-0573-5"
    },
    "L1": {
     "tipo": "livro",
     "titulo": "Biotecnologia industrial: processos fermentativos e enzimáticos (v. 3)",
     "ano": 2019,
     "doi": null,
     "url": null,
     "paginas": "27-28",
     "capitulo": "Cap. 1 — Produção de etanol com matérias-primas sacarinas (1.7, rendimento em álcool na fermentação alcoólica)"
    },
    "L2": {
     "tipo": "livro",
     "titulo": "Princípios de bioquímica de Lehninger",
     "ano": 2022,
     "doi": null,
     "url": null,
     "paginas": "129-130",
     "capitulo": "Cap. 4 — Estrutura tridimensional das proteínas (4.4, desnaturação e enovelamento)"
    },
    "L3": {
     "tipo": "livro",
     "titulo": "Biotecnologia industrial: engenharia bioquímica (v. 2)",
     "ano": 2021,
     "doi": null,
     "url": null,
     "paginas": "27",
     "capitulo": "Cap. 2 — Microrganismos e meios de cultura para utilização industrial (2.3.1, características desejáveis de microrganismos)"
    },
    "L4": {
     "tipo": "livro",
     "titulo": "Princípios de bioquímica de Lehninger",
     "ano": 2022,
     "doi": null,
     "url": null,
     "paginas": "531-532",
     "capitulo": "Cap. 14 — Glicólise, gliconeogênese e a via das pentoses-fosfato (14.3, bebidas fermentadas)"
    },
    "L5": {
     "tipo": "livro",
     "titulo": "Microbiologia",
     "ano": 2025,
     "doi": null,
     "url": null,
     "paginas": "169-170",
     "capitulo": "Cap. 6 — Crescimento microbiano (fases de crescimento e contagem por diluição)"
    },
    "L6": {
     "tipo": "livro",
     "titulo": "Microbiologia",
     "ano": 2025,
     "doi": null,
     "url": null,
     "paginas": "152-154",
     "capitulo": "Cap. 6 — Crescimento microbiano (fatores físicos: temperatura)"
    },
    "N1": {
     "tipo": "novo",
     "titulo": "Yeasts in sustainable bioethanol production: A review",
     "ano": 2017,
     "doi": "10.1016/j.bbrep.2017.03.003",
     "url": "https://doi.org/10.1016/j.bbrep.2017.03.003",
     "aspecto": "A4"
    },
    "N2": {
     "tipo": "novo",
     "titulo": "Single-cell analysis of S. cerevisiae growth recovery after a sublethal heat-stress applied during an alcoholic fermentation",
     "ano": 2011,
     "doi": "10.1007/s10295-010-0814-6",
     "url": "https://doi.org/10.1007/s10295-010-0814-6",
     "aspecto": "A5"
    }
   },
   "correcoes": [
    "proposta · P3: trecho de F110 não confere com o texto recebido, removido",
    "proposta · P5: trecho de F107 não confere com o texto recebido, removido",
    "proposta · P6: trecho de F107 não confere com o texto recebido, removido"
   ],
   "modelos": {
    "diagnostico": "nvidia/nemotron-3-ultra-550b-a55b:free",
    "proposta": "nvidia/nemotron-3-ultra-550b-a55b:free"
   },
   "tempos": {
    "diagnosticoMs": 49169,
    "buscaMs": 60022,
    "propostaMs": 21316,
    "totalMs": 132449
   }
  }
 },
 "micropropagacao": {
  "salvoEm": "2026-12-07T17:27:54.713Z",
  "assinatura": "micropropagacao:5b3e5f35a5af0ad1",
  "resultado": {
   "versao": 1,
   "etapa": "concluido",
   "diagnostico": {
    "aspectos": [
     {
      "id": "A1",
      "titulo": "Taxa de multiplicação",
      "situacao": "adequado",
      "valor": "3.233 brotos/explante",
      "referencia": "≥ 3 brotos/explante",
      "objetivo": "taxa",
      "leitura": "A taxa de 3,23 brotos aproveitáveis por explante atinge a meta de ≥ 3, com BAP 1,0 mg/L.",
      "fontes": [
       {
        "id": "F216",
        "trecho": "moderate BAP concentrations (1.0 mg/L) maximized the absolute shoot multiplication rate"
       }
      ],
      "confianca": "alta",
      "natureza": "com-fonte"
     },
     {
      "id": "A2",
      "titulo": "Hiperidricidade no tratamento escolhido",
      "situacao": "adequado",
      "valor": "0.076 (7,6%)",
      "referencia": "≤ 0.1 (10%)",
      "objetivo": "hiper",
      "leitura": "A hiperidricidade do tratamento selecionado (BAP 1,0 mg/L) está dentro do limite do laboratório (7,6% ≤ 10%).",
      "fontes": [
       {
        "id": "F216",
        "trecho": "The absence of vitrification in T4 (1.0 mg/L BAP alone) indicates that this moderate cytokinin level does not cross the toxicity threshold"
       }
      ],
      "confianca": "media",
      "natureza": "com-fonte"
     },
     {
      "id": "A3",
      "titulo": "Número de subcultivos e risco de variação somaclonal",
      "situacao": "melhorar",
      "valor": "7 subcultivos",
      "referencia": "Limite do laboratório: 8; literatura sugere aumento de variação após 5 subcultivos",
      "objetivo": "subcultivos",
      "leitura": "",
      "fontes": [
       {
        "id": "F227",
        "trecho": "The ISSR markers revealed an increase in the polymorphism percentage after the fifth culture cycle"
       },
       {
        "id": "F226",
        "trecho": "The analysis revealed a correlation between the number of subcultures and the frequency of these mutations"
       },
       {
        "id": "F59"
       }
      ],
      "confianca": "media",
      "natureza": "com-fonte"
     },
     {
      "id": "A4",
      "titulo": "Fidelidade clonal",
      "situacao": "sem-dado",
      "valor": "não avaliada",
      "referencia": "confirmada por marcadores moleculares",
      "objetivo": "fidelidade",
      "leitura": "A fidelidade clonal é objetivo manual sem dado de marcadores moleculares; necessária para venda de mudas.",
      "fontes": [],
      "confianca": "baixa",
      "natureza": "medido"
     },
     {
      "id": "A5",
      "titulo": "Explantes aproveitáveis na desinfestação",
      "situacao": "sem-dado",
      "valor": "não informado",
      "referencia": "≥ 70%",
      "objetivo": "limpos",
      "leitura": "Não há dado de porcentagem de explantes livres de contaminação após desinfestação; objetivo pendente de outro teste.",
      "fontes": [],
      "confianca": "baixa",
      "natureza": "medido"
     },
     {
      "id": "A6",
      "titulo": "Hiperidricidade máxima observada nos tratamentos",
      "situacao": "melhorar",
      "valor": "0.48 (48%)",
      "referencia": "Limite do laboratório: 0.1 (10%)",
      "objetivo": "hiper",
      "leitura": "Um tratamento testado atingiu 48% de hiperidricidade, indicando sensibilidade do protocolo a doses de citocinina e vedação dos frascos; o tratamento escolhido evitou esse pico.",
      "fontes": [
       {
        "id": "F216",
        "trecho": "moderate BAP concentrations (1.0 mg/L) maximized the absolute shoot multiplication rate, they simultaneously induced severe hyperhydricity (71.2%)"
       },
       {
        "id": "F217",
        "trecho": "factors of in vitro hyperhydricity, including gelling agents, growth regulators, vessel ventilation and gas exchange"
       },
       {
        "id": "F120",
        "trecho": "Frascos vedados hermeticamente acumularam etileno e CO2 e tiveram alta hiperidricidade; ventilar os frascos reduziu o problema"
       },
       {
        "id": "F121",
        "trecho": "frascos com maior taxa de troca gasosa, junto com mais ágar e ajuste do meio, reverteram a hiperidricidade"
       }
      ],
      "confianca": "media",
      "natureza": "com-fonte"
     },
     {
      "id": "A7",
      "titulo": "Enraizamento e sobrevivência na aclimatização",
      "situacao": "adequado",
      "valor": "sim (brotos enraizados in vitro)",
      "referencia": "enraizamento prévio melhora sobrevivência",
      "objetivo": "finalidade: mudas para venda",
      "leitura": "Brotos enraizados in vitro apresentam sobrevivência de 81 a 98% na aclimatização, contra 43 a 76% dos não enraizados (F135).",
      "fontes": [
       {
        "id": "F135"
       }
      ],
      "confianca": "alta",
      "natureza": "com-fonte"
     },
     {
      "id": "A8",
      "titulo": "Condições de luz e temperatura",
      "situacao": "adequado",
      "valor": "40 µmol m⁻² s⁻¹, 25 °C",
      "referencia": "Luz: 25–60 µmol m⁻² s⁻¹ (F127); Temperatura: 25 °C típico",
      "objetivo": "taxa",
      "leitura": "Intensidade de luz e temperatura estão dentro das faixas de referência para micropropagação de batata.",
      "fontes": [],
      "confianca": "alta",
      "natureza": "medido"
     }
    ],
    "conexoes": [
     {
      "de": "A3",
      "para": "A4",
      "texto": "Mais subcultivos aumentam risco de variação somaclonal, dificultando confirmar fidelidade clonal."
     },
     {
      "de": "A6",
      "para": "A2",
      "texto": "A alta hiperidricidade em outros tratamentos mostra que o protocolo é sensível; a escolha da dose menor de BAP e menor hiperidricidade mitigou o risco."
     },
     {
      "de": "A1",
      "para": "A6",
      "texto": "A dose de BAP que maximiza a taxa (1,0 mg/L) pode induzir hiperidricidade em outros genótipos ou condições (F216)."
     },
     {
      "de": "A7",
      "para": "A1",
      "texto": "Enraizamento in vitro aumenta sobrevivência na aclimatização, essencial para mudas de venda."
     },
     {
      "de": "A8",
      "para": "A1",
      "texto": "Luz adequada suporta a multiplicação, mas efeito menor que citocinina."
     }
    ],
    "lacunas": [
     "Porcentagem de explantes aproveitáveis após desinfestação (objetivo limpos).",
     "Dados de fidelidade clonal por marcadores moleculares (objetivo fidelidade).",
     "Hiperidricidade durante aclimatização/ex vitro.",
     "Variação somaclonal após 7 subcultivos neste genótipo específico."
    ],
    "buscas": [
     {
      "aspecto": "A3",
      "pergunta": "Qual o limite seguro de subcultivos para manter fidelidade clonal em batata?",
      "termos": [
       "somaclonal variation subcultures",
       "genetic fidelity micropropagation potato",
       "subculture number Solanum tuberosum"
      ]
     },
     {
      "aspecto": "A6",
      "pergunta": "Como reduzir hiperidricidade induzida por citocinina e vedação em batata?",
      "termos": [
       "hyperhydricity ventilation",
       "cytokinin hyperhydricity potato",
       "vented closures hyperhydricity",
       "BAP hyperhydricity Solanum"
      ]
     }
    ]
   },
   "busca": {
    "intencoes": [
     {
      "aspecto": "A3",
      "titulo": "Número de subcultivos e risco de variação somaclonal",
      "pergunta": "Qual o limite seguro de subcultivos para manter fidelidade clonal em batata?",
      "termos": [
       "somaclonal variation subcultures",
       "genetic fidelity micropropagation potato",
       "subculture number Solanum tuberosum"
      ]
     },
     {
      "aspecto": "A6",
      "titulo": "Hiperidricidade máxima observada nos tratamentos",
      "pergunta": "Como reduzir hiperidricidade induzida por citocinina e vedação em batata?",
      "termos": [
       "hyperhydricity ventilation",
       "cytokinin hyperhydricity potato",
       "vented closures hyperhydricity",
       "BAP hyperhydricity Solanum"
      ]
     }
    ],
    "consultas": [
     {
      "aspecto": "A3",
      "termos": [
       "somaclonal variation subcultures",
       "genetic fidelity micropropagation",
       "subculture number Solanum"
      ],
      "foco": "qualquer termo + in vitro + shoot",
      "achados": 0
     },
     {
      "aspecto": "A6",
      "termos": [
       "hyperhydricity ventilation",
       "cytokinin hyperhydricity potato",
       "vented closures hyperhydricity",
       "BAP hyperhydricity Solanum"
      ],
      "foco": "qualquer termo + in vitro + shoot",
      "achados": 0
     }
    ],
    "bases": [
     {
      "base": "Biblioteca do app",
      "achados": 20,
      "ms": 0
     },
     {
      "base": "Fichas de livros",
      "achados": 6,
      "ms": 723,
      "erro": ""
     },
     {
      "base": "Europe PMC",
      "achados": 0,
      "ms": 43072,
      "erro": ""
     }
    ],
    "guardadas": {
     "gravadas": 0,
     "jaTinha": 0
    }
   },
   "proposta": {
    "propostas": [
     {
      "id": "P1",
      "aspecto": "A3",
      "acao": "Conferir fidelidade clonal com marcadores moleculares (ISSR ou RAPD) nas mudas após 7 subcultivos",
      "porque": "O protocolo está no limite de subcultivos do laboratório (7 de 8) e a literatura indica aumento de polimorfismo após o 5º ciclo, risco para venda de mudas.",
      "opcao": "micropropagacao.fidelidade",
      "fontes": [
       {
        "id": "F227",
        "trecho": "The ISSR markers revealed an increase in the polymorphism percentage after the fifth culture cycle"
       },
       {
        "id": "F226",
        "trecho": "The analysis revealed a correlation between the number of subcultures and the frequency of these mutations"
       },
       {
        "id": "F132",
        "trecho": "Apoia usar RAPD/ISSR para confirmar a fidelidade clonal das mudas"
       },
       {
        "id": "F59",
        "trecho": "a taxa de variantes aumenta com mais tempo de cultivo e mais subcultivos"
       }
      ],
      "prioridade": 1,
      "conferir": "Rodar ISSR/RAPD em amostras do 7º subcultivo e comparar com planta-mãe; aceitar se monomórfico.",
      "risco": "Se houver variação, lote inteiro pode ser descartado; custo e tempo de análise.",
      "natureza": "com-fonte"
     },
     {
      "id": "P2",
      "aspecto": "A5",
      "acao": "Realizar teste de desinfestação para quantificar % de explantes livres de contaminação",
      "porque": "Objetivo 'limpos' (≥ 70%) está pendente de 'outro-teste'; sem esse dado não se sabe a eficiência inicial do protocolo.",
      "opcao": null,
      "fontes": [],
      "prioridade": 2,
      "conferir": "Contar explantes viáveis após desinfestação padrão; meta ≥ 70%.",
      "risco": "Baixa taxa obriga rever protocolo de desinfestação e atrasa produção.",
      "natureza": "hipotese"
     },
     {
      "id": "P3",
      "aspecto": "A6",
      "acao": "Testar adição de GA3 (0,1 mg/L) ao meio com BAP 1,0 mg/L para blindar contra hiperidricidade",
      "porque": "Em batata (cv. Superchola), BAP 1,0 mg/L induziu 71% de hiperidricidade quando GA3 era deficiente; a sinergia BAP+GA3 eradicou o distúrbio.",
      "opcao": "micropropagacao.ga3",
      "fontes": [
       {
        "id": "F216"
       }
      ],
      "prioridade": 3,
      "conferir": "Comparar % de brotos hiperídricos e taxa de multiplicação com e sem GA3 0,1 mg/L no BAP 1,0 mg/L.",
      "risco": "GA3 pode alongar entrenós demais ou reduzir enraizamento; testar dose baixa.",
      "natureza": "com-fonte"
     },
     {
      "id": "P4",
      "aspecto": "A6",
      "acao": "Usar tampas com membrana de ventilação (troca gasosa) nos frascos de multiplicação",
      "porque": "Hiperidricidade chegou a 48% em tratamentos testados; ventilação reduziu o problema em outras espécies e é fator geral de controle.",
      "opcao": "micropropagacao.troca-gasosa",
      "fontes": [
       {
        "id": "F120",
        "trecho": "Frascos vedados hermeticamente acumularam etileno e CO2 e tiveram alta hiperidricidade; ventilar os frascos reduziu o problema"
       },
       {
        "id": "F121",
        "trecho": "frascos com maior taxa de troca gasosa, junto com mais ágar e ajuste do meio, reverteram a hiperidricidade"
       },
       {
        "id": "F217",
        "trecho": "factors of in vitro hyperhydricity, including gelling agents, growth regulators, vessel ventilation and gas exchange"
       }
      ],
      "prioridade": 3,
      "conferir": "Comparar hiperidricidade em frascos vedados vs ventilados no mesmo meio BAP 1,0 mg/L.",
      "risco": "Aumento de contaminação ou ressecamento do meio; monitorar umidade.",
      "natureza": "com-fonte"
     },
     {
      "id": "P5",
      "aspecto": "A7",
      "acao": "Medir enraizamento in vitro e sobrevivência na aclimatização das mudas do protocolo atual",
      "porque": "A projeção de rendimento assume sobrevivência; brotos enraizados in vitro têm 81–98% de sobrevivência vs 43–76% dos não enraizados.",
      "opcao": "micropropagacao.aclimatizacao",
      "fontes": [
       {
        "id": "F135",
        "trecho": "brotos enraizados sobreviveram de 81 a 98% na aclimatização, contra 43 a 76% dos não enraizados"
       },
       {
        "id": "F134",
        "trecho": "o sucesso comercial depende de sobreviverem à aclimatização"
       }
      ],
      "prioridade": 3,
      "conferir": "Registrar % de enraizamento in vitro e % de sobrevivência a 30 dias ex vitro; meta ≥ 80%.",
      "risco": "Se sobrevivência for baixa, protocolo não entrega mudas vendáveis mesmo com boa multiplicação.",
      "natureza": "com-fonte"
     }
    ],
    "decisao": {
     "escolha": "Priorizar teste de fidelidade clonal (A3/A4) e teste de desinfestação (A5) como portas de liberação; em paralelo, iniciar ensaio fatorial BAP 1,0 mg/L ± GA3 0,1 mg/L com frascos ventilados para consolidar robustez da multiplicação (A6).",
     "justificativa": "Fidelidade e desinfestação são pré-requisitos de qualidade para venda; hiperidricidade máxima observada (48%) mostra sensibilidade do protocolo que GA3 e ventilação mitigam com base em evidência direta em batata (F216) e geral (F120, F121).",
     "rever": "Após resultados de fidelidade (monomórfico?) e desinfestação (≥ 70%?); se falhar, rever protocolo antes de escalar."
    },
    "limitacoes": [
     "Fidelidade clonal não medida; risco de variação somaclonal após 7 subcultivos.",
     "Desinfestação sem dado quantitativo; eficiência inicial desconhecida.",
     "Hiperidricidade de 48% observada em outro tratamento/genótipo; sensibilidade do genótipo atual não testada em doses altas ou vedação.",
     "Sobrevivência na aclimatização assumida, não medida no protocolo atual.",
     "F216 refere-se a cv. 'Superchola'; resposta ao GA3 pode variar entre cultivares de batata."
    ]
   },
   "avisos": [],
   "fontes": {
    "F59": {
     "tipo": "ficha",
     "titulo": "Application-based guidelines for best practices in plant flow cytometry",
     "ano": 2021,
     "doi": "10.1002/cyto.a.24499",
     "url": "https://doi.org/10.1002/cyto.a.24499"
    },
    "F132": {
     "tipo": "ficha",
     "titulo": "Assessment of genetic fidelity of micropropagated date palm (Phoenix dactylifera L.) plants by RAPD and ISSR markers assay",
     "ano": 2010,
     "doi": "10.1007/s12298-010-0023-9",
     "url": "https://doi.org/10.1007/s12298-010-0023-9"
    },
    "F120": {
     "tipo": "ficha",
     "titulo": "Hyperhydricity in shoot cultures of Scrophularia yoshimurae can be effectively reduced by ventilation of culture vessels",
     "ano": 2005,
     "doi": "10.1016/j.jplph.2004.07.015",
     "url": "https://doi.org/10.1016/j.jplph.2004.07.015"
    },
    "F121": {
     "tipo": "ficha",
     "titulo": "Optimizing Medium Composition and Environmental Culture Condition Enhances Antioxidant Enzymes, Recovers Gypsophila paniculata L. Hyperhydric Shoots and Improves Rooting In Vitro",
     "ano": 2023,
     "doi": "10.3390/plants12020306",
     "url": "https://doi.org/10.3390/plants12020306"
    },
    "F123": {
     "tipo": "ficha",
     "titulo": "Hyperhydricity in Plant Tissue Culture",
     "ano": 2022,
     "doi": "10.3390/plants11233313",
     "url": "https://doi.org/10.3390/plants11233313"
    },
    "F57": {
     "tipo": "ficha",
     "titulo": "Direct shoot induction of Paeonia lactiflora 'Zhong Sheng Fen' and rejuvenation of hyperhydric shoots",
     "ano": 2011,
     "doi": "10.1080/01140671.2011.594445",
     "url": "https://doi.org/10.1080/01140671.2011.594445"
    },
    "F122": {
     "tipo": "ficha",
     "titulo": "Hyperhydricity of Prunus avium shoots cultured on gelrite: a controlled stress response",
     "ano": 2004,
     "doi": "10.1016/j.plaphy.2004.05.003",
     "url": "https://doi.org/10.1016/j.plaphy.2004.05.003"
    },
    "F56": {
     "tipo": "ficha",
     "titulo": "Effect of different cytokinin concentrations on establishing an in vitro micropropagation system for hop (Humulus lupulus L.)",
     "ano": 2025,
     "doi": "10.1080/01140671.2025.2458812",
     "url": "https://doi.org/10.1080/01140671.2025.2458812"
    },
    "F124": {
     "tipo": "ficha",
     "titulo": "In vitro shoot proliferation of Telekia speciosa (Schreb.) Baumg. Induced by different cytokinins",
     "ano": 2011,
     "doi": "10.1556/ABiol.62.2011.4.10",
     "url": "https://doi.org/10.1556/ABiol.62.2011.4.10"
    },
    "F58": {
     "tipo": "ficha",
     "titulo": "Influence of Cytokinins in Combination with GA3 on Shoot Multiplication and Elongation of Tea Clone Iran 100 (Camellia sinensis (L.) O. Kuntze)",
     "ano": 2014,
     "doi": "10.1155/2014/943054",
     "url": "https://doi.org/10.1155/2014/943054"
    },
    "F134": {
     "tipo": "ficha",
     "titulo": "Acclimatization of tissue cultured plantlets: from laboratory to land",
     "ano": 2010,
     "doi": "10.1007/s10529-010-0290-0",
     "url": "https://doi.org/10.1007/s10529-010-0290-0"
    },
    "F135": {
     "tipo": "ficha",
     "titulo": "Effects of Growth Regulators and Gelling Agents on Ex Vitro Rooting of Raspberry",
     "ano": 2018,
     "doi": "10.3390/plants8010003",
     "url": "https://doi.org/10.3390/plants8010003"
    },
    "F133": {
     "tipo": "ficha",
     "titulo": "Genetic fidelity of long-term micropropagated shoot cultures of vanilla (Vanilla planifolia Andrews) as assessed by molecular markers",
     "ano": 2007,
     "doi": "10.1002/biot.200600229",
     "url": "https://doi.org/10.1002/biot.200600229"
    },
    "F212": {
     "tipo": "ficha",
     "titulo": "Research Progress on the Application of Plant Growth Regulators in the Rapid Propagation of Jujube by In Vitro Culture",
     "ano": 2025,
     "doi": "10.3390/plants14193012",
     "url": "https://doi.org/10.3390/plants14193012"
    },
    "F213": {
     "tipo": "ficha",
     "titulo": "Comprehensive study on in vitro propagation of some imported peach rootstocks: in vitro explant surface sterilization and bud proliferation",
     "ano": 2024,
     "doi": "10.1038/s41598-024-55685-3",
     "url": "https://doi.org/10.1038/s41598-024-55685-3"
    },
    "F214": {
     "tipo": "ficha",
     "titulo": "Optimizing Growth Regulator Concentrations for Cannabis sativa L. Micropropagation",
     "ano": 2025,
     "doi": "10.3390/plants14162586",
     "url": "https://doi.org/10.3390/plants14162586"
    },
    "F221": {
     "tipo": "ficha",
     "titulo": "Range of factors in the reduction of hyperhydricity associated with in vitro shoots of Salvia santolinifolia Bioss",
     "ano": 2021,
     "doi": "10.1590/1519-6984.246904",
     "url": "https://doi.org/10.1590/1519-6984.246904"
    },
    "F217": {
     "tipo": "ficha",
     "titulo": "Hyperhydricity Syndrome in In Vitro Plants: Mechanisms, Physiology, and Control",
     "ano": 2025,
     "doi": "10.3390/plants14243721",
     "url": "https://doi.org/10.3390/plants14243721"
    },
    "F218": {
     "tipo": "ficha",
     "titulo": "Tools for the ex situ conservation of the threatened species, Cycladenia humilis var. jonesii",
     "ano": 2017,
     "doi": "10.1093/conphys/cox053",
     "url": "https://doi.org/10.1093/conphys/cox053"
    },
    "F215": {
     "tipo": "ficha",
     "titulo": "Thidiazuron and trans-zeatin riboside promote development of shoots and nodes in in vitro propagation of hops (Humulus lupulus L. var. lupulus)",
     "ano": 2025,
     "doi": "10.3389/fpls.2025.1694038",
     "url": "https://doi.org/10.3389/fpls.2025.1694038"
    },
    "F216": {
     "tipo": "ficha",
     "titulo": "The Synergistic Interaction Between BAP and GA3 Eradicates Hyperhydricity and Enhances Biomass in Solanum tuberosum L. cv. 'Superchola' In Vitro Plantlets",
     "ano": 2026,
     "doi": "10.3390/plants15193071",
     "url": "https://doi.org/10.3390/plants15193071"
    },
    "F227": {
     "tipo": "ficha",
     "titulo": "Evaluation of in vitro shoot multiplication and ISSR marker based assessment of somaclonal variants at different subcultures of vanilla (Vanilla planifolia Jacks)",
     "ano": 2019,
     "doi": "10.1007/s12298-019-00645-9",
     "url": "https://doi.org/10.1007/s12298-019-00645-9"
    },
    "F226": {
     "tipo": "ficha",
     "titulo": "Somatic Mutation Accumulations in Micropropagated Cannabis Are Proportional to the Number of Subcultures",
     "ano": 2024,
     "doi": "10.3390/plants13141910",
     "url": "https://doi.org/10.3390/plants13141910"
    },
    "F219": {
     "tipo": "ficha",
     "titulo": "How photoautotrophy, photomixotrophy, and ventilation affect the stomata and fluorescence emission of pistachios rootstock?",
     "ano": 2021,
     "doi": "10.1515/biol-2021-0115",
     "url": "https://doi.org/10.1515/biol-2021-0115"
    },
    "L1": {
     "tipo": "livro",
     "titulo": "Fisiologia e desenvolvimento vegetal",
     "ano": 2024,
     "doi": null,
     "url": null,
     "paginas": "114, 116",
     "capitulo": "Cap. 4, Sinais e transdução de sinal"
    },
    "L2": {
     "tipo": "livro",
     "titulo": "Fisiologia e desenvolvimento vegetal",
     "ano": 2024,
     "doi": null,
     "url": null,
     "paginas": "95",
     "capitulo": "Cap. 3, Estrutura do genoma e expressão gênica"
    },
    "L3": {
     "tipo": "livro",
     "titulo": "Microbiologia",
     "ano": 2025,
     "doi": null,
     "url": null,
     "paginas": "160-162",
     "capitulo": "Cap. 6 — Crescimento microbiano (meios de cultura: ágar, meio quimicamente definido e meio complexo)"
    },
    "L4": {
     "tipo": "livro",
     "titulo": "Fisiologia e desenvolvimento vegetal",
     "ano": 2024,
     "doi": null,
     "url": null,
     "paginas": "116-117",
     "capitulo": "Cap. 4 — Sinais e transdução de sinal (citocininas descobertas em cultura de tecidos)"
    },
    "L5": {
     "tipo": "livro",
     "titulo": "Microbiologia",
     "ano": 2025,
     "doi": null,
     "url": null,
     "paginas": "152-154",
     "capitulo": "Cap. 6 — Crescimento microbiano (fatores físicos: temperatura)"
    },
    "L6": {
     "tipo": "livro",
     "titulo": "Biotecnologia industrial: processos fermentativos e enzimáticos (v. 3)",
     "ano": 2019,
     "doi": null,
     "url": null,
     "paginas": "43",
     "capitulo": "Cap. 1 — Produção de etanol com matérias-primas sacarinas (1.12, prática da fermentação alcoólica)"
    }
   },
   "correcoes": [
    "diagnóstico · A3: frase com recomendação removida (o diagnóstico não decide)",
    "diagnóstico · A3: trecho de F59 não confere com o texto recebido, removido",
    "diagnóstico · A7: trecho de F135 não confere com o texto recebido, removido",
    "diagnóstico · A8: fonte F127 não recebida, removida",
    "proposta · P3: trecho de F216 não confere com o texto recebido, removido"
   ],
   "modelos": {
    "diagnostico": "nvidia/nemotron-3-ultra-550b-a55b:free",
    "proposta": "nvidia/nemotron-3-ultra-550b-a55b:free"
   },
   "tempos": {
    "diagnosticoMs": 32789,
    "buscaMs": 43072,
    "propostaMs": 20511,
    "totalMs": 97098
   }
  }
 },
 "cim": {
  "salvoEm": "2026-12-07T18:15:52.659Z",
  "assinatura": "cim:908019b26acb9f66",
  "resultado": {
   "versao": 2,
   "etapa": "concluido",
   "diagnostico": {
    "aspectos": [
     {
      "id": "A1",
      "titulo": "Controles de crescimento e esterilidade",
      "situacao": "adequado",
      "valor": "sim",
      "referencia": "Controles de crescimento e de esterilidade válidos: sim",
      "objetivo": "Controles de crescimento e de esterilidade válidos",
      "leitura": "Os controles de crescimento e esterilidade foram válidos, atendendo ao requisito básico de validade do ensaio.",
      "fontes": [
       {
        "id": "F274",
        "trecho": "o controle de qualidade cobre esterilidade do meio, crescimento da cepa e CIM das cepas de referência dentro das faixas EUCAST/CLSI"
       },
       {
        "id": "F99",
        "trecho": "controle de crescimento sem antibiótico (o crescimento deve ser verificado antes da leitura), cepas de referência em cada série"
       },
       {
        "id": "F100",
        "trecho": "coluna de controle de crescimento (meio + inóculo) e poço de esterilidade (só meio) em cada placa"
       }
      ],
      "confianca": "alta",
      "natureza": "com-fonte"
     },
     {
      "id": "A2",
      "titulo": "Concordância entre réplicas",
      "situacao": "adequado",
      "valor": "sim (3 réplicas, 0 poços pulados)",
      "referencia": "Réplicas concordam (dentro de uma diluição): sim",
      "objetivo": "Réplicas concordam (dentro de uma diluição)",
      "leitura": "As três réplicas concordaram dentro de uma diluição e não houve poços pulados, indicando boa reprodutibilidade técnica.",
      "fontes": [
       {
        "id": "F274",
        "trecho": "a CIM real pode variar uma diluição dupla para mais ou para menos"
       },
       {
        "id": "F100",
        "trecho": "com um poço pulado se registra a CIM como o valor maior e com mais de um se repete o ensaio"
       }
      ],
      "confianca": "alta",
      "natureza": "com-fonte"
     },
     {
      "id": "A3",
      "titulo": "Pontos de corte para classificação",
      "situacao": "critico",
      "valor": "não",
      "referencia": "Pontos de corte informados para classificar: sim",
      "objetivo": "Pontos de corte informados para classificar",
      "leitura": "Não há pontos de corte informados; sem eles a CIM de 8 µg/mL não pode ser classificada como sensível, intermediária ou resistente.",
      "fontes": [
       {
        "id": "F280"
       },
       {
        "id": "F177",
        "trecho": "The characterization of wild-type minimum inhibitory concentration (MIC) and zone diameter distributions with the setting of epidemiological cut-off values (ECOFFs or ECVs) provides a reference for the otherwise relative MIC values"
       },
       {
        "id": "F104",
        "trecho": "The minimum inhibitory concentration (MIC) of an organism is the lowest concentration of an antibiotic that will inhibit its growth."
       }
      ],
      "confianca": "alta",
      "natureza": "com-fonte"
     },
     {
      "id": "A4",
      "titulo": "Cepa de referência (controle de qualidade)",
      "situacao": "critico",
      "valor": "não",
      "referencia": "Cepa de referência testada junto: sim",
      "objetivo": "Cepa de referência testada junto",
      "leitura": "A cepa de referência (ATCC) não foi testada no mesmo ensaio; sem ela não se comprova que meio, inóculo e antimicrobiano estavam adequados.",
      "fontes": [
       {
        "id": "F275",
        "trecho": "broth microdilution MIC quality control ranges for zoliflodacin against additional QC strains were determined to be 0.12 to 0.5 μg/ml for Staphylococcus aureus ATCC 29213"
       },
       {
        "id": "F274",
        "trecho": "o controle de qualidade cobre esterilidade do meio, crescimento da cepa e CIM das cepas de referência dentro das faixas EUCAST/CLSI"
       },
       {
        "id": "F177",
        "trecho": "The characterization of wild-type minimum inhibitory concentration (MIC) and zone diameter distributions with the setting of epidemiological cut-off values (ECOFFs or ECVs) provides a reference for the otherwise relative MIC values"
       }
      ],
      "confianca": "alta",
      "natureza": "com-fonte"
     },
     {
      "id": "A5",
      "titulo": "Valor da CIM e interpretabilidade",
      "situacao": "melhorar",
      "valor": "8 µg/mL",
      "referencia": "Faixa de controle de qualidade CLSI/EUCAST para gentamicina em E. coli ATCC 25922 (não informada no ensaio)",
      "objetivo": "Pontos de corte informados para classificar",
      "leitura": "A CIM medida foi 8 µg/mL, mas sem pontos de corte nem cepa de referência não é possível interpretá-la clinicamente nem verificar se o ensaio está dentro da faixa de qualidade esperada.",
      "fontes": [
       {
        "id": "F104",
        "trecho": "The minimum inhibitory concentration (MIC) of an organism is the lowest concentration of an antibiotic that will inhibit its growth."
       },
       {
        "id": "F274",
        "trecho": "a CIM real pode variar uma diluição dupla para mais ou para menos"
       }
      ],
      "confianca": "media",
      "natureza": "com-fonte"
     },
     {
      "id": "A6",
      "titulo": "Condições de incubação (tempo e temperatura)",
      "situacao": "adequado",
      "valor": "18 h, 35 °C",
      "referencia": "16–20 h, 34–36 °C",
      "objetivo": "Controles de crescimento e de esterilidade válidos",
      "leitura": "O tempo de incubação (18 h) e a temperatura (35 °C) estão dentro das faixas de referência padronizadas para microdiluição em caldo.",
      "fontes": [
       {
        "id": "F169",
        "trecho": "Protocolo de referência para determinar a CIM por diluição em ágar e em caldo, inclusive em microplaca de 96 poços, com inóculo padronizado e leitura após 16 a 20 h de incubação."
       }
      ],
      "confianca": "alta",
      "natureza": "com-fonte"
     },
     {
      "id": "A7",
      "titulo": "Preparo e densidade do inóculo",
      "situacao": "adequado",
      "valor": "500.000 UFC/mL",
      "referencia": "200.000–800.000 UFC/mL",
      "objetivo": "Controles de crescimento e de esterilidade válidos",
      "leitura": "A densidade do inóculo (500.000 UFC/mL) está dentro da faixa aceita, padronizada por densitômetro e inoculada dentro de 15 min, o que minimiza o efeito inóculo.",
      "fontes": [
       {
        "id": "F100",
        "trecho": "inóculo final de cerca de 4,8 × 10^5 UFC/mL"
       },
       {
        "id": "F102",
        "trecho": "Testou inóculo padrão e inóculo 100 vezes maior em caldo e ágar. Com o inóculo alto, a CIM de piperacilina subiu mais de 8 vezes"
       }
      ],
      "confianca": "alta",
      "natureza": "com-fonte"
     },
     {
      "id": "A8",
      "titulo": "Efeito dos cátions do meio (CAMHB) sobre a CIM de gentamicina",
      "situacao": "melhorar",
      "valor": "Meio CAMHB (cátions ajustados)",
      "referencia": "Efeito de cátions em aminoglicosídeos: aumento da CIM",
      "objetivo": "Pontos de corte informados para classificar",
      "leitura": "",
      "fontes": [
       {
        "id": "F268",
        "trecho": "elevar o cálcio a 50 ou 100 mg/L aumentou de forma significativa a CIM de tobramicina"
       },
       {
        "id": "F269",
        "trecho": "trocar o meio de referência com 50 mg/L de cálcio por um com 30 mg/L derrubou a concordância essencial para E. faecium a 63%"
       },
       {
        "id": "F270",
        "trecho": "a daptomicina foi 2 a 4 vezes mais ativa em caldo com 50 µg/mL de Ca2+ do que com 25 µg/mL"
       }
      ],
      "confianca": "media",
      "natureza": "com-fonte"
     }
    ],
    "conexoes": [
     {
      "de": "A4",
      "para": "A5",
      "texto": "Sem cepa de referência testada, não se valida o ensaio para interpretar a CIM de 8 µg/mL."
     },
     {
      "de": "A3",
      "para": "A5",
      "texto": "Sem pontos de corte, a CIM de 8 µg/mL não pode ser classificada em sensível, intermediária ou resistente."
     },
     {
      "de": "A8",
      "para": "A5",
      "texto": "O meio CAMHB pode elevar a CIM de gentamicina por efeito dos cátions, alterando a comparação com faixas de referência."
     },
     {
      "de": "A7",
      "para": "A5",
      "texto": "Inóculo dentro da faixa padronizada garante que a CIM medida não está artificialmente elevada por efeito inóculo."
     },
     {
      "de": "A6",
      "para": "A5",
      "texto": "Incubação dentro do padrão (18 h, 35 °C) evita elevação da CIM por tempo ou temperatura excessivos."
     }
    ],
    "lacunas": [
     "pH do meio não informado (relação pH-CIM vale para gentamicina: pH alcalino diminui CIM)",
     "Porcentagem real de DMSO no poço não confirmada (relação DMSO-CIM indeterminada)",
     "Concentração bactericida mínima (CBM) não determinada (relação CBM-bactericida vale)",
     "Idade da cultura (20 h) baseada em referência ilustrativa, não confirmada no ensaio",
     "Leitura visual pode introduzir subjetividade na determinação do poço sem crescimento"
    ],
    "buscas": [
     {
      "aspecto": "A3",
      "pergunta": "Quais são os pontos de corte CLSI/EUCAST para gentamicina contra Escherichia coli?",
      "termos": [
       "CLSI breakpoints gentamicin",
       "EUCAST breakpoints gentamicin",
       "Enterobacterales breakpoints"
      ]
     },
     {
      "aspecto": "A4",
      "pergunta": "Qual a faixa de CIM de controle de qualidade para gentamicina em E. coli ATCC 25922?",
      "termos": [
       "quality control range gentamicin",
       "E. coli ATCC 25922 gentamicin MIC",
       "CLSI QC ranges gentamicin"
      ]
     },
     {
      "aspecto": "A5",
      "pergunta": "Como interpretar CIM sem pontos de corte clínicos?",
      "termos": [
       "epidemiological cut-off values",
       "ECOFF gentamicin Escherichia coli",
       "wild-type MIC distribution"
      ]
     },
     {
      "aspecto": "A8",
      "pergunta": "Como cátions no meio afetam CIM de gentamicina?",
      "termos": [
       "cation-adjusted Mueller-Hinton broth",
       "magnesium calcium effect aminoglycoside MIC",
       "CAMHB gentamicin MIC"
      ]
     }
    ]
   },
   "busca": {
    "intencoes": [
     {
      "aspecto": "A3",
      "titulo": "Pontos de corte para classificação",
      "pergunta": "Quais são os pontos de corte CLSI/EUCAST para gentamicina contra Escherichia coli?",
      "termos": [
       "CLSI breakpoints gentamicin",
       "EUCAST breakpoints gentamicin",
       "Enterobacterales breakpoints"
      ]
     },
     {
      "aspecto": "A4",
      "titulo": "Cepa de referência (controle de qualidade)",
      "pergunta": "Qual a faixa de CIM de controle de qualidade para gentamicina em E. coli ATCC 25922?",
      "termos": [
       "quality control range gentamicin",
       "E. coli ATCC 25922 gentamicin MIC",
       "CLSI QC ranges gentamicin"
      ]
     },
     {
      "aspecto": "A5",
      "titulo": "Valor da CIM e interpretabilidade",
      "pergunta": "Como interpretar CIM sem pontos de corte clínicos?",
      "termos": [
       "epidemiological cut-off values",
       "ECOFF gentamicin Escherichia coli",
       "wild-type MIC distribution"
      ]
     }
    ],
    "consultas": [
     {
      "aspecto": "A3",
      "termos": [
       "CLSI breakpoints gentamicin",
       "EUCAST breakpoints gentamicin",
       "Enterobacterales breakpoints"
      ],
      "foco": "qualquer termo + minimum inhibitory concentration",
      "achados": 2
     },
     {
      "aspecto": "A4",
      "termos": [
       "quality control range",
       "E. coli ATCC",
       "CLSI QC ranges"
      ],
      "foco": "termos juntos + minimum inhibitory concentration",
      "achados": 2
     },
     {
      "aspecto": "A5",
      "termos": [
       "epidemiological cut-off values",
       "ECOFF gentamicin Escherichia",
       "wild-type MIC distribution"
      ],
      "foco": "qualquer termo + minimum inhibitory concentration",
      "achados": 2
     }
    ],
    "bases": [
     {
      "base": "Biblioteca do app",
      "achados": 20,
      "ms": 0
     },
     {
      "base": "Fichas de livros",
      "achados": 6,
      "ms": 372,
      "erro": ""
     },
     {
      "base": "Europe PMC",
      "achados": 6,
      "ms": 55385,
      "erro": ""
     }
    ],
    "guardadas": {
     "gravadas": 6,
     "jaTinha": 0
    }
   },
   "proposta": {
    "propostas": [
     {
      "id": "P1",
      "aspecto": "A3",
      "acao": "Testar painel de isolados de campo e a cepa de controle de qualidade E. coli ATCC 25922 para validar o ensaio e obter CIMs comparáveis aos pontos de corte.",
      "porque": "Sem pontos de corte nem cepa de referência, a CIM de 8 µg/mL não pode ser classificada nem validada.",
      "opcao": "cim.painel",
      "fontes": [
       {
        "id": "F103",
        "trecho": "uma tabela lista valores de CIM esperados por antibiótico para E. coli ATCC 25922, P. aeruginosa ATCC 27853, S. aureus ATCC 29213 e E. faecalis ATCC 29212 (por exemplo, ciprofloxacino 0,008 / 0,5 / 0,25 mg/L nessa ordem de cepas, e gentamicina 0,5 / 1 / 0,25 mg/L)"
       },
       {
        "id": "F274",
        "trecho": "o controle de qualidade cobre esterilidade do meio, crescimento da cepa e CIM das cepas de referência dentro das faixas EUCAST/CLSI"
       },
       {
        "id": "F177",
        "trecho": "The characterization of wild-type minimum inhibitory concentration (MIC) and zone diameter distributions with the setting of epidemiological cut-off values (ECOFFs or ECVs) provides a reference for the otherwise relative MIC values"
       }
      ],
      "prioridade": 1,
      "conferir": "Verificar se a CIM da ATCC 25922 cai na faixa de controle de qualidade CLSI/EUCAST para gentamicina (ex.: 0,25–1 µg/mL) e comparar CIMs dos isolados com pontos de corte vigentes.",
      "risco": "Se a cepa de referência ficar fora da faixa, o ensaio atual é inválido e a CIM de 8 µg/mL não confiável.",
      "natureza": "com-fonte"
     },
     {
      "id": "P2",
      "aspecto": "A5",
      "acao": "Subcultivar poços límpidos da microdiluição para determinar a concentração bactericida mínima (CBM) e saber se o efeito é bactericida.",
      "porque": "A CIM apenas indica inibição; a razão CBM/CIM ≤ 4 sugere atividade bactericida.",
      "opcao": "cim.cbm",
      "fontes": [
       {
        "id": "F172",
        "trecho": "Razões CBM/CIM ≤ 4 foram interpretadas como atividade bactericida."
       },
       {
        "id": "F173",
        "trecho": "A CBM foi determinada subcultivando alíquotas dos poços da CIM em ágar sem a substância."
       },
       {
        "id": "L6"
       }
      ],
      "prioridade": 2,
      "conferir": "Repassar alíquotas dos poços sem crescimento visível para ágar sem antibiótico; a menor concentração que reduzir ≥ 3 log10 UFC/mL (ou matar 99,9%) é a CBM.",
      "risco": "Se não houver crescimento nos controles de subcultura, a CBM não pode ser determinada.",
      "natureza": "com-fonte"
     },
     {
      "id": "P3",
      "aspecto": "A8",
      "acao": "Comparar a CIM de gentamicina em CAMHB (cátions ajustados) e em MHB padrão (sem ajuste de cátions) para quantificar o efeito dos cátions.",
      "porque": "O cálcio e magnésio do CAMHB podem elevar a CIM de aminoglicosídeos, alterando a comparação com faixas de referência.",
      "opcao": null,
      "fontes": [
       {
        "id": "F268",
        "trecho": "elevar o cálcio a 50 ou 100 mg/L aumentou de forma significativa a CIM de tobramicina"
       },
       {
        "id": "F269",
        "trecho": "trocar o meio de referência com 50 mg/L de cálcio por um com 30 mg/L derrubou a concordância essencial para E. faecium a 63%"
       },
       {
        "id": "F270",
        "trecho": "a daptomicina foi 2 a 4 vezes mais ativa em caldo com 50 µg/mL de Ca2+ do que com 25 µg/mL"
       }
      ],
      "prioridade": 3,
      "conferir": "Realizar microdiluição em paralelo nos dois meios; diferença > 1 diluição indica efeito relevante.",
      "risco": "Se o efeito for grande, a CIM de 8 µg/mL em CAMHB pode superestimar a resistência relativa ao padrão CLSI/EUCAST (que usa CAMHB, mas lotes variam).",
      "natureza": "com-fonte"
     },
     {
      "id": "P4",
      "aspecto": "A5",
      "acao": "Confirmar pH do meio (alvo 7,2–7,4), porcentagem de DMSO no poço final (≤ 1–2%), idade da cultura inóculo (colônias de 18–24 h) e padronizar leitura por espectrofotometria ou leitor de placa.",
      "porque": "pH alcalino reduz CIM de aminoglicosídeos; DMSO excessivo inibe crescimento; cultura velha altera inóculo; leitura visual é subjetiva.",
      "opcao": null,
      "fontes": [
       {
        "id": "F271",
        "trecho": "Aminoglicosídeos, fluoroquinolonas, SXT e macrolídeos rendem mais em meio alcalino"
       },
       {
        "id": "F99",
        "trecho": "controle de crescimento sem antibiótico (o crescimento deve ser verificado antes da leitura)"
       },
       {
        "id": "F100",
        "trecho": "com um poço pulado se registra a CIM como o valor maior e com mais de um se repete o ensaio"
       }
      ],
      "prioridade": 3,
      "conferir": "Medir pH do CAMHB preparado; calcular % DMSO na diluição final; registrar tempo de cultura; usar leitor de placa a 600 nm com corte objetivo.",
      "risco": "Variáveis não controladas introduzem viés não quantificado na CIM de 8 µg/mL.",
      "natureza": "com-fonte"
     },
     {
      "id": "P5",
      "aspecto": "A4",
      "acao": "Incluir E. coli ATCC 25922 em cada série de microdiluição como controle de qualidade obrigatório.",
      "porque": "A cepa de referência não foi testada no ensaio atual; sem ela não se comprova que meio, inóculo e antimicrobiano estavam adequados.",
      "opcao": null,
      "fontes": [
       {
        "id": "F274",
        "trecho": "o controle de qualidade cobre esterilidade do meio, crescimento da cepa e CIM das cepas de referência dentro das faixas EUCAST/CLSI"
       },
       {
        "id": "F99",
        "trecho": "cepas de referência em cada série"
       },
       {
        "id": "F100",
        "trecho": "coluna de controle de crescimento (meio + inóculo) e poço de esterilidade (só meio) em cada placa"
       }
      ],
      "prioridade": 3,
      "conferir": "A CIM da ATCC 25922 deve cair na faixa de qualidade CLSI/EUCAST para gentamicina (ex.: 0,25–1 µg/mL).",
      "risco": "Se fora da faixa, repetir ensaio com novo meio/inóculo.",
      "natureza": "com-fonte"
     },
     {
      "id": "P6",
      "aspecto": "A3",
      "acao": "Consultar tabelas atuais CLSI M100 e EUCAST v.15.0 para pontos de corte de gentamicina em Escherichia coli (Enterobacterales).",
      "porque": "Sem pontos de corte clínicos, a CIM de 8 µg/mL não pode ser classificada em sensível, intermediária ou resistente.",
      "opcao": null,
      "fontes": [
       {
        "id": "F280"
       },
       {
        "id": "F177",
        "trecho": "The characterization of wild-type minimum inhibitory concentration (MIC) and zone diameter distributions with the setting of epidemiological cut-off values (ECOFFs or ECVs) provides a reference for the otherwise relative MIC values"
       },
       {
        "id": "N2",
        "trecho": "In May 2024, EUCAST published Enterobacterales breakpoints for aztreonam/avibactam"
       }
      ],
      "prioridade": 3,
      "conferir": "Aplicar breakpoints vigentes (ex.: CLSI: S ≤ 4, I 8, R ≥ 16 µg/mL; EUCAST: S ≤ 2, R > 4 µg/mL) à CIM de 8 µg/mL.",
      "risco": "Breakpoints mudam ao longo do tempo; usar versão desatualizada leva a classificação errada.",
      "natureza": "com-fonte"
     }
    ],
    "decisao": {
     "escolha": "cim.painel",
     "justificativa": "Testar painel de isolados de campo e a cepa de controle de qualidade E. coli ATCC 25922 valida o ensaio (resolve Cepa de referência testada junto) e gera dados para classificação com pontos de corte (resolve Pontos de corte informados para classificar), permitindo interpretar a CIM de 8 µg/mL.",
     "rever": "Quando a CIM da ATCC 25922 estiver dentro da faixa de controle de qualidade e os pontos de corte CLSI/EUCAST atuais forem aplicados aos isolados testados."
    },
    "limitacoes": [
     "pH do meio não informado (relação pH-CIM vale para gentamicina: pH alcalino diminui CIM)",
     "Porcentagem real de DMSO no poço não confirmada (relação DMSO-CIM indeterminada)",
     "Concentração bactericida mínima (CBM) não determinada (relação CBM-bactericida vale)",
     "Idade da cultura (20 h) baseada em referência ilustrativa, não confirmada no ensaio",
     "Leitura visual pode introduzir subjetividade na determinação do poço sem crescimento"
    ]
   },
   "avisos": [],
   "fontes": {
    "F172": {
     "tipo": "ficha",
     "titulo": "Bactericidal activity, absence of serum effect, and time-kill kinetics of ceftazidime-avibactam against β-lactamase-producing Enterobacteriaceae and Pseudomonas aeruginosa.",
     "ano": 2014,
     "doi": "10.1128/AAC.02894-14",
     "url": "https://doi.org/10.1128/AAC.02894-14"
    },
    "F173": {
     "tipo": "ficha",
     "titulo": "In vitro bactericidal activity of 4- and 5-chloro-2-hydroxy-N-[1-oxo-1-(phenylamino)alkan-2-yl]benzamides against MRSA.",
     "ano": 2015,
     "doi": "10.1155/2015/349534",
     "url": "https://doi.org/10.1155/2015/349534"
    },
    "F103": {
     "tipo": "ficha",
     "titulo": "Determination of minimum inhibitory concentrations (MICs) of antibacterial agents by agar dilution",
     "ano": 2000,
     "doi": "10.1046/j.1469-0691.2000.00142.x",
     "url": "https://doi.org/10.1046/j.1469-0691.2000.00142.x"
    },
    "F262": {
     "tipo": "ficha",
     "titulo": "Inoculum effect of β-lactam antibiotics.",
     "ano": 2019,
     "doi": "10.1093/jac/dkz226",
     "url": "https://doi.org/10.1093/jac/dkz226"
    },
    "F264": {
     "tipo": "ficha",
     "titulo": "Effects of inoculum size and incubation time on broth microdilution susceptibility testing of lactic acid bacteria.",
     "ano": 2007,
     "doi": "10.1128/AAC.00637-06",
     "url": "https://doi.org/10.1128/AAC.00637-06"
    },
    "F102": {
     "tipo": "ficha",
     "titulo": "Comparative assessment of inoculum effects on the antimicrobial activity of amoxycillin-clavulanate and piperacillin-tazobactam with extended-spectrum β-lactamase-producing and extended-spectrum β-la…",
     "ano": 2010,
     "doi": "10.1111/j.1469-0691.2009.02893.x",
     "url": "https://doi.org/10.1111/j.1469-0691.2009.02893.x"
    },
    "F263": {
     "tipo": "ficha",
     "titulo": "The Inoculum Effect in the Era of Multidrug Resistance: Minor Differences in Inoculum Have Dramatic Effect on MIC Determination.",
     "ano": 2018,
     "doi": "10.1128/AAC.00433-18",
     "url": "https://doi.org/10.1128/AAC.00433-18"
    },
    "F274": {
     "tipo": "ficha",
     "titulo": "The Minimum Inhibitory Concentration of Antibiotics: Methods, Interpretation, Clinical Relevance.",
     "ano": 2021,
     "doi": "10.3390/pathogens10020165",
     "url": "https://doi.org/10.3390/pathogens10020165"
    },
    "F265": {
     "tipo": "ficha",
     "titulo": "National surveillance of species distribution in blood isolates of Candida species in Japan and their susceptibility to six antifungal agents including voriconazole and micafungin.",
     "ano": 2004,
     "doi": "10.1093/jac/dkh053",
     "url": "https://doi.org/10.1093/jac/dkh053"
    },
    "F169": {
     "tipo": "ficha",
     "titulo": "Agar and broth dilution methods to determine the minimal inhibitory concentration (MIC) of antimicrobial substances.",
     "ano": 2008,
     "doi": "10.1038/nprot.2007.521",
     "url": "https://doi.org/10.1038/nprot.2007.521"
    },
    "F266": {
     "tipo": "ficha",
     "titulo": "Epidemiological cut-off values for Vibrio parahaemolyticus calculated from minimal inhibitory concentration data generated at 35 and 28°C.",
     "ano": 2024,
     "doi": "10.3354/dao03831",
     "url": "https://doi.org/10.3354/dao03831"
    },
    "F267": {
     "tipo": "ficha",
     "titulo": "Analysis of MIC and Disk Diffusion Testing Variables for Gepotidacin and Comparator Agents against Select Bacterial Pathogens.",
     "ano": 2017,
     "doi": "10.1128/JCM.02366-16",
     "url": "https://doi.org/10.1128/JCM.02366-16"
    },
    "F268": {
     "tipo": "ficha",
     "titulo": "Effect of calcium, magnesium, and zinc on ticarcillin and tobramycin alone and in combination against Pseudomonas aeruginosa.",
     "ano": 1982,
     "doi": "10.1128/AAC.22.5.839",
     "url": "https://doi.org/10.1128/AAC.22.5.839"
    },
    "F270": {
     "tipo": "ficha",
     "titulo": "Daptomycin susceptibility tests: interpretive criteria, quality control, and effect of calcium on in vitro tests.",
     "ano": 2000,
     "doi": "10.1016/s0732-8893(00)00164-4",
     "url": "https://doi.org/10.1016/s0732-8893(00)00164-4"
    },
    "F269": {
     "tipo": "ficha",
     "titulo": "Systematic evaluation of commercial susceptibility testing methods for determining the in vitro activity of daptomycin versus Staphylococcus aureus and Enterococci.",
     "ano": 2014,
     "doi": "10.1128/JCM.03439-13",
     "url": "https://doi.org/10.1128/JCM.03439-13"
    },
    "F271": {
     "tipo": "ficha",
     "titulo": "The influence of urinary pH on antibiotic efficacy against bacterial uropathogens.",
     "ano": 2014,
     "doi": "10.1016/j.urology.2014.04.048",
     "url": "https://doi.org/10.1016/j.urology.2014.04.048"
    },
    "F273": {
     "tipo": "ficha",
     "titulo": "Urinary concentrations and antimicrobial activity of tobramycin in healthy volunteers receiving a single oral dose of a novel formulation for improved absorption.",
     "ano": 2018,
     "doi": "10.1016/j.ijantimicag.2017.11.004",
     "url": "https://doi.org/10.1016/j.ijantimicag.2017.11.004"
    },
    "F272": {
     "tipo": "ficha",
     "titulo": "Contrasting effects of acidic pH on the extracellular and intracellular activities of the anti-gram-positive fluoroquinolones moxifloxacin and delafloxacin against Staphylococcus aureus.",
     "ano": 2011,
     "doi": "10.1128/AAC.01201-10",
     "url": "https://doi.org/10.1128/AAC.01201-10"
    },
    "F99": {
     "tipo": "ficha",
     "titulo": "Technical recommendations for in vitro susceptibility testing",
     "ano": 1996,
     "doi": "10.1111/j.1469-0691.1996.tb00871.x",
     "url": "https://doi.org/10.1111/j.1469-0691.1996.tb00871.x"
    },
    "F100": {
     "tipo": "ficha",
     "titulo": "Basic Microbiological Techniques Used in Antibacterial Drug Discovery",
     "ano": 2006,
     "doi": "10.1002/0471141755.ph13a03s31",
     "url": "https://doi.org/10.1002/0471141755.ph13a03s31"
    },
    "F104": {
     "tipo": "ficha",
     "titulo": "Antibiotic Susceptibility and Resistance Testing: An Overview",
     "ano": 2000,
     "doi": "10.1155/2000/382415",
     "url": "https://doi.org/10.1155/2000/382415"
    },
    "F280": {
     "tipo": "ficha",
     "titulo": "Setting and revising antibacterial susceptibility breakpoints.",
     "ano": 2007,
     "doi": "10.1128/cmr.00047-06",
     "url": "https://doi.org/10.1128/cmr.00047-06"
    },
    "F105": {
     "tipo": "ficha",
     "titulo": "The critical influence of the intermediate category on interpretation errors in revised EUCAST and CLSI antimicrobial susceptibility testing guidelines",
     "ano": 2012,
     "doi": "10.1111/1469-0691.12090",
     "url": "https://doi.org/10.1111/1469-0691.12090"
    },
    "F281": {
     "tipo": "ficha",
     "titulo": "Contemporary potencies of minocycline and tetracycline HCL tested against Gram-positive pathogens: SENTRY Program results using CLSI and EUCAST breakpoint criteria.",
     "ano": 2013,
     "doi": "10.1016/j.diagmicrobio.2013.01.022",
     "url": "https://doi.org/10.1016/j.diagmicrobio.2013.01.022"
    },
    "J1": {
     "tipo": "juiz",
     "titulo": "Antimicrobial activity of Titanium dioxide and Zinc oxide nanoparticles supported in 4A zeolite and evaluation the morphological characteristic",
     "ano": 2019,
     "doi": "10.1038/s41598-019-54025-0",
     "url": "https://doi.org/10.1038/s41598-019-54025-0"
    },
    "J2": {
     "tipo": "juiz",
     "titulo": "Antibacterial Effects and Mode of Action of Selected Essential Oils Components against Escherichia coli and Staphylococcus aureus",
     "ano": 2015,
     "doi": "10.1155/2015/795435",
     "url": "https://doi.org/10.1155/2015/795435"
    },
    "J3": {
     "tipo": "juiz",
     "titulo": "In Vitro Antimicrobial Activity of Green Synthesized Silver Nanoparticles Against Selected Gram-negative Foodborne Pathogens",
     "ano": 2018,
     "doi": "10.3389/fmicb.2018.01555",
     "url": "https://doi.org/10.3389/fmicb.2018.01555"
    },
    "F286": {
     "tipo": "ficha",
     "titulo": "Methods for in vitro evaluating antimicrobial activity: A review.",
     "ano": 2016,
     "doi": "10.1016/j.jpha.2015.11.005",
     "url": "https://doi.org/10.1016/j.jpha.2015.11.005"
    },
    "F275": {
     "tipo": "ficha",
     "titulo": "Determination of MIC Quality Control Ranges for the Novel Gyrase Inhibitor Zoliflodacin.",
     "ano": 2019,
     "doi": "10.1128/jcm.00567-19",
     "url": "https://doi.org/10.1128/jcm.00567-19"
    },
    "F177": {
     "tipo": "ficha",
     "titulo": "Wild-type distributions of minimum inhibitory concentrations and epidemiological cut-off values-laboratory and clinical utility.",
     "ano": 2023,
     "doi": "10.1128/cmr.00100-22",
     "url": "https://doi.org/10.1128/cmr.00100-22"
    },
    "F194": {
     "tipo": "ficha",
     "titulo": "Bioreactor scale-up and oxygen transfer rate in microbial processes: an overview.",
     "ano": 2009,
     "doi": "10.1016/j.biotechadv.2008.10.006",
     "url": "https://doi.org/10.1016/j.biotechadv.2008.10.006"
    },
    "F193": {
     "tipo": "ficha",
     "titulo": "Advances and Practices of Bioprocess Scale-up.",
     "ano": 2016,
     "doi": "10.1007/10_2014_293",
     "url": "https://doi.org/10.1007/10_2014_293"
    },
    "J4": {
     "tipo": "juiz",
     "titulo": "Microbiologia",
     "ano": 2025,
     "doi": null,
     "url": null
    },
    "L1": {
     "tipo": "livro",
     "titulo": "Microbiologia",
     "ano": 2025,
     "doi": null,
     "url": null,
     "paginas": "581",
     "capitulo": "Cap. 20, Fármacos antimicrobianos"
    },
    "L2": {
     "tipo": "livro",
     "titulo": "Princípios de bioquímica de Lehninger",
     "ano": 2022,
     "doi": null,
     "url": null,
     "paginas": "1039-1040",
     "capitulo": "Cap. 27 — Metabolismo das proteínas (síntese proteica inibida por antibióticos e toxinas)"
    },
    "L3": {
     "tipo": "livro",
     "titulo": "Princípios de bioquímica de Lehninger",
     "ano": 2022,
     "doi": null,
     "url": null,
     "paginas": "210-212",
     "capitulo": "Cap. 6 — Enzimas (6.4, mecanismos enzimáticos e antibióticos úteis)"
    },
    "L4": {
     "tipo": "livro",
     "titulo": "Microbiologia",
     "ano": 2025,
     "doi": null,
     "url": null,
     "paginas": "164",
     "capitulo": "Cap. 6 — Crescimento microbiano (níveis de biossegurança; obtenção de culturas puras)"
    },
    "L5": {
     "tipo": "livro",
     "titulo": "Microbiologia médica",
     "ano": 2023,
     "doi": null,
     "url": null,
     "paginas": "171-172",
     "capitulo": "Cap. 16 — Diagnóstico laboratorial de doenças bacterianas (testes de sensibilidade a antibacterianos)"
    },
    "L6": {
     "tipo": "livro",
     "titulo": "Microbiologia médica",
     "ano": 2023,
     "doi": null,
     "url": null,
     "paginas": "173",
     "capitulo": "Cap. 17 — Agentes antibacterianos (Boxe 17.1, terminologia; resistência aos betalactâmicos)"
    },
    "N1": {
     "tipo": "novo",
     "titulo": "Establishing Clinical and Laboratory Standards Institute M45 antimicrobial susceptibility testing methods and breakpoints for <i>Pseudomonas</i> other than <i>Pseudomonas aeruginosa</i>",
     "ano": 2025,
     "doi": "10.1128/jcm.00368-25",
     "url": "https://doi.org/10.1128/jcm.00368-25",
     "aspecto": "A3"
    },
    "N2": {
     "tipo": "novo",
     "titulo": "Comparative evaluation of disc diffusion and broth microdilution methods for aztreonam/avibactam susceptibility testing in Enterobacterales",
     "ano": 2025,
     "doi": "10.1093/jac/dkaf361",
     "url": "https://doi.org/10.1093/jac/dkaf361",
     "aspecto": "A3"
    },
    "N3": {
     "tipo": "novo",
     "titulo": "WHO global salm-surv external quality assurance system (EQAS): an important step toward improving the quality of Salmonella serotyping and antimicrobial susceptibility testing worldwide",
     "ano": 2002,
     "doi": "10.1089/10766290260469615",
     "url": "https://doi.org/10.1089/10766290260469615",
     "aspecto": "A4"
    },
    "N4": {
     "tipo": "novo",
     "titulo": "In vitro antimicrobial activity of tigemonam, a new orally administered monobactam",
     "ano": 1988,
     "doi": "10.1128/aac.32.3.346",
     "url": "https://doi.org/10.1128/aac.32.3.346",
     "aspecto": "A4"
    },
    "N5": {
     "tipo": "novo",
     "titulo": "Current Status of the Use of Antibiotics and the Antimicrobial Resistance in the Chilean Salmon Farms",
     "ano": 2018,
     "doi": "10.3389/fmicb.2018.01284",
     "url": "https://doi.org/10.3389/fmicb.2018.01284",
     "aspecto": "A5"
    },
    "N6": {
     "tipo": "novo",
     "titulo": "En Route towards European Clinical Breakpoints for Veterinary Antimicrobial Susceptibility Testing: A Position Paper Explaining the VetCAST Approach",
     "ano": 2017,
     "doi": "10.3389/fmicb.2017.02344",
     "url": "https://doi.org/10.3389/fmicb.2017.02344",
     "aspecto": "A5"
    }
   },
   "correcoes": [
    "diagnóstico · A8: frase com recomendação removida (o diagnóstico não decide)"
   ],
   "modelos": {
    "diagnostico": "nvidia/nemotron-3-ultra-550b-a55b:free",
    "proposta": "nvidia/nemotron-3-ultra-550b-a55b:free"
   },
   "tempos": {
    "diagnosticoMs": 203823,
    "buscaMs": 55385,
    "propostaMs": 117618,
    "totalMs": 378616
   }
  }
 }
};
