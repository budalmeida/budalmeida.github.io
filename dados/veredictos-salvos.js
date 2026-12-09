/* BioInsight — veredictos salvos no próprio app (reserva para quando o juiz está fora do ar).
   Gerado por ferramentas/salvar-veredictos.mjs depois do pré-julgamento. Não editar à mão. */

var BioInsight = window.BioInsight || {};

BioInsight.VEREDICTOS_SALVOS = {
 "geradoEm": "2026-12-07T15:01:50.975Z",
 "versaoPrompt": "juiz-2026-11-v4",
 "analises": [
  {
   "procedimento": "etanol",
   "titulo": "Fermentação alcoólica · Saccharomyces cerevisiae",
   "contexto": {
    "procedimento": "etanol",
    "especie": "Saccharomyces cerevisiae",
    "linhagem": "PE-2",
    "finalidade": "etanol combustível",
    "meio": "caldo de cana",
    "substrato": "ART (caldo de cana)",
    "faixaSubstrato": "150–230 g/L",
    "faixaTemperatura": "34–37 °C"
   },
   "porAfirmacao": {
    "etanol.int.rendimento": [
     {
      "hash": "4bf7dd31c2f55c3d40d76ae378f392a239d7d5e37ba00096c7b05e096068b342",
      "afirmacao_id": "etanol.int.rendimento",
      "veredito": "nao_sustenta",
      "motivo": "O resumo não apresenta dados quantitativos de rendimento etanólico nem valores de referência para a cepa PE-2 em caldo de cana.",
      "conexao": "A fonte discute avanços gerais na indústria brasileira de etanol, mas não fornece evidência numérica para validar o rendimento de 91,5%.",
      "trecho": "Nowadays, new technologies are available to produce ethanol from sugarcane, corn and other feedstocks, reducing the off-season period. Better control of fermentation conditions can reduce the stress conditions for yeast cells and contamination by bacteria and wild yeasts.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "não especificada",
       "condicoes": "fermentação de primeira e segunda geração no Brasil",
       "substrato": "cana-de-açúcar, milho"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "não especificada",
        "experimento": "Saccharomyces cerevisiae PE-2"
       },
       {
        "campo": "dados_quantitativos",
        "fonte": "ausentes no resumo",
        "experimento": "rendimento 91,5% do teórico"
       }
      ],
      "relacoes": [
       {
        "id": "contaminacao-rendimento",
        "aplica": "indeterminada",
        "porque": "O experimento não relata dados de contaminação bacteriana (UFC/mL), impossibilitando avaliar o impacto no rendimento; as fontes mencionam controle de contaminação (S4) mas não quantificam sua relação com rendimento neste contexto."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T01:08:15.944135+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F238",
       "titulo": "Ethanol production in Brazil: a bridge between science and industry",
       "autores": "Lopes, M.L.; Paulillo, S.C.; Godoy, A.; Cherubin, R.A.; Lorenzi, M.S.; Giometti, F.H.; Bernardino, C.D.; Amorim Neto, H.B.; Amorim, H.V.",
       "ano": 2016,
       "periodico": "Brazilian Journal of Microbiology, 47(Suppl 1), 64-76",
       "doi": "10.1016/j.bjm.2016.10.003",
       "pmid": "27818090",
       "pmcid": "PMC5156502",
       "url": "https://doi.org/10.1016/j.bjm.2016.10.003",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "b148aed8f65ac15f69866467977d4141b1f41a327a6409d92af64b473f902233",
      "afirmacao_id": "etanol.int.rendimento",
      "veredito": "sustenta_em_parte",
      "motivo": "A fonte relata que indústrias atingem regularmente cerca de 85% do rendimento teórico máximo, o que torna 91,5% um valor plausível embora superior à média citada.",
      "conexao": "A fonte contextualiza o rendimento típico da indústria brasileira com a cepa PE-2, permitindo avaliar que 91,5% é um resultado acima da média reportada.",
      "trecho": "industries regularly attain nearly 85% of maximum theoretical yields",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "Saccharomyces cerevisiae",
       "condicoes": "fermentação etanólica industrial brasileira, reciclagem celular, tratamento ácido, cinco ciclos",
       "substrato": "melaço e meio sintético"
      },
      "divergencias": [
       {
        "campo": "substrato",
        "fonte": "melaço e meio sintético completo",
        "experimento": "caldo de cana (ART) 150–230 g/L"
       },
       {
        "campo": "condicoes",
        "fonte": "processo industrial simulado com reciclagem e tratamento ácido",
        "experimento": "34–37 °C, sem menção a reciclagem/tratamento ácido"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T01:08:15.216372+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F259",
       "titulo": "Blocking Mitophagy Does Not Significantly Improve Fuel Ethanol Production in Bioethanol Yeast Saccharomyces cerevisiae",
       "autores": "Eliodório, K.P.; de Gois e Cunha, G.C.; White, B.A.; Patel, D.H.M.; Zhang, F.; Hettema, E.H.; Basso, T.O.; Gombert, A.K.; Raghavendran, V.",
       "ano": 2022,
       "periodico": "Applied and Environmental Microbiology, 88(5), e0206821",
       "doi": "10.1128/aem.02068-21",
       "pmid": "35044803",
       "pmcid": "PMC8904057",
       "url": "https://doi.org/10.1128/aem.02068-21",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "etanol.int.fim-da-fermentacao": [
     {
      "hash": "e71ad4029feb0711ece4ccc26043254b070213d93aeaa953f150bc8a9c3faab2",
      "afirmacao_id": "etanol.int.fim-da-fermentacao",
      "veredito": "nao_sustenta",
      "motivo": "O resumo aborda efeito de contaminação por Lactobacillus (homo e heterofermentativos) sobre viabilidade, rendimento e produção de glicerol em levedura CAT-1, sem citar tempo de fermentação nem porcentagem de etanol em 14 h para a cepa PE-2.",
      "conexao": "A fonte valida a relação 'contaminação → queda de rendimento' em condições industriais brasileiras (alta densidade celular, tempo curto), mas não traz evidência sobre a cinética de 95% em 14 h da afirmação principal.",
      "trecho": "when simulating industrial fuel ethanol conditions, as conducted in Brazil where high yeast cell densities and short fermentation time prevail, the heterofermentative strain was more deleterious than the homofermentative type, causing lower ethanol yield and out competing yeast cells during cell recycle.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "não informada no resumo",
       "especie": "Saccharomyces cerevisiae CAT-1 (levedura) e Lactobacillus plantarum / L. fermentum (bactérias)",
       "condicoes": "co-inoculação em números iguais e simulação de reciclagem celular industrial brasileira",
       "substrato": "baseado em cana-de-açúcar"
      },
      "divergencias": [
       {
        "campo": "linhagem",
        "fonte": "CAT-1",
        "experimento": "PE-2"
       },
       {
        "campo": "objetivo",
        "fonte": "efeito de contaminação bacteriana sobre rendimento e viabilidade",
        "experimento": "cinética de 95% etanol em 14 h"
       }
      ],
      "relacoes": [
       {
        "id": "contaminacao-rendimento",
        "aplica": "sim",
        "porque": "S5 demonstra que, em condições industriais brasileiras de alta densidade celular e tempo curto, bactérias láticas (homo e heterofermentativas) reduzem rendimento de etanol e viabilidade da levedura, desviando carbono e competindo na reciclagem."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:06:04.757019+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F253",
       "titulo": "Homo- and heterofermentative lactobacilli differently affect sugarcane-based fuel ethanol fermentation",
       "autores": "Basso, T.O.; Gomes, F.S.; Lopes, M.L.; de Amorim, H.V.; Eggleston, G.; Basso, L.C.",
       "ano": 2014,
       "periodico": "Antonie van Leeuwenhoek, 105(1), 169-177",
       "doi": "10.1007/s10482-013-0063-6",
       "pmid": "24198118",
       "pmcid": null,
       "url": "https://doi.org/10.1007/s10482-013-0063-6",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "ea60f0b7ce5883a9d260598fce472354d7a72e002e36f68e611b7dcf526e6a5e",
      "afirmacao_id": "etanol.int.fim-da-fermentacao",
      "veredito": "nao_sustenta",
      "motivo": "O resumo não menciona cinética de fermentação (tempo para atingir 95% do etanol), apenas rendimento final próximo a 85% do teórico e ausência de efeito da deleção de ATG32 em titulos finais de etanol e viabilidade após cinco ciclos com reciclagem e tratamento ácido.",
      "conexao": "A fonte contextualiza o processo industrial brasileiro (PE-2, cana-de-açúcar, reciclagem celular) e cita o rendimento teórico usual (~85%), mas não fornece dado de tempo para 95% de conversão.",
      "trecho": "industries regularly attain nearly 85% of maximum theoretical yields. However, because of the volume of fuel produced, even a small improvement will have huge economic benefits.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "não informada no resumo",
       "especie": "Saccharomyces cerevisiae",
       "condicoes": "fermentação etanólica com reciclagem celular e tratamento ácido (5 ciclos), condições óxicas e restrição de oxigênio",
       "substrato": "melaço de cana e meio sintético completo"
      },
      "divergencias": [
       {
        "campo": "substrato",
        "fonte": "melaço ou meio sintético",
        "experimento": "caldo de cana (ART) 150–230 g/L"
       },
       {
        "campo": "processo",
        "fonte": "cinco ciclos com reciclagem e tratamento ácido",
        "experimento": "fermentação única (batch) até 95% em 14 h"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:06:04.052298+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F259",
       "titulo": "Blocking Mitophagy Does Not Significantly Improve Fuel Ethanol Production in Bioethanol Yeast Saccharomyces cerevisiae",
       "autores": "Eliodório, K.P.; de Gois e Cunha, G.C.; White, B.A.; Patel, D.H.M.; Zhang, F.; Hettema, E.H.; Basso, T.O.; Gombert, A.K.; Raghavendran, V.",
       "ano": 2022,
       "periodico": "Applied and Environmental Microbiology, 88(5), e0206821",
       "doi": "10.1128/aem.02068-21",
       "pmid": "35044803",
       "pmcid": "PMC8904057",
       "url": "https://doi.org/10.1128/aem.02068-21",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "etanol.dec.etanol.descarregar": [
     {
      "hash": "6b35759d95268f3232c52c8d081f7916c09f2aac03532fe0000111ae7b4f328c",
      "afirmacao_id": "etanol.dec.etanol.descarregar",
      "veredito": "nao_sustenta",
      "motivo": "O resumo da revisão discute avanços gerais da indústria etanoleira brasileira e cita o controle de contaminação como fator de melhoria, mas não apresenta dados cinéticos de fermentação (tempo para atingir 95% do etalon, curva de produção), nem critérios de descarga de dornas, nem desempenho da linhagem PE-2 em caldo de cana a 150–230 g/L e 34–37 °C.",
      "conexao": "A fonte apenas contextualiza a importância do controle de contaminação no setor, não autorizando concluir sobre o tempo de 14 h nem sobre a regra de decisão baseada em porcentagem de etanol produzido.",
      "trecho": "Better control of fermentation conditions can reduce the stress conditions for yeast cells and contamination by bacteria and wild yeasts.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "Saccharomyces cerevisiae (geral, indústria)",
       "condicoes": "revisão de processos de primeira e segunda geração no Brasil",
       "substrato": "cana-de-açúcar, milho (matérias-primas gerais)"
      },
      "divergencias": [
       {
        "campo": "linhagem",
        "fonte": "não especificada (visão geral da indústria)",
        "experimento": "PE-2"
       },
       {
        "campo": "substrato_e_faixa",
        "fonte": "cana-de-açúcar e milho, sem faixa de concentração",
        "experimento": "ART (caldo de cana) 150–230 g/L"
       },
       {
        "campo": "temperatura",
        "fonte": "não especificada",
        "experimento": "34–37 °C"
       },
       {
        "campo": "dado_cinetico_decisao",
        "fonte": "ausente (texto não traz cinética nem critério de descarga)",
        "experimento": "95% do etanol em 14 h → descarga"
       }
      ],
      "relacoes": [
       {
        "id": "contaminacao-rendimento",
        "aplica": "indeterminada",
        "porque": "A fonte afirma que o controle de contaminação reduz estresse e melhora a fermentação, mas não detalha o mecanismo de desvio de açúcar para ácidos lático/acético, floculação da levedura ou quantificação da queda de rendimento por carga bacteriana nas condições do ensaio (PE-2, ART, 34–37 °C)."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T01:09:49.628735+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F238",
       "titulo": "Ethanol production in Brazil: a bridge between science and industry",
       "autores": "Lopes, M.L.; Paulillo, S.C.; Godoy, A.; Cherubin, R.A.; Lorenzi, M.S.; Giometti, F.H.; Bernardino, C.D.; Amorim Neto, H.B.; Amorim, H.V.",
       "ano": 2016,
       "periodico": "Brazilian Journal of Microbiology, 47(Suppl 1), 64-76",
       "doi": "10.1016/j.bjm.2016.10.003",
       "pmid": "27818090",
       "pmcid": "PMC5156502",
       "url": "https://doi.org/10.1016/j.bjm.2016.10.003",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "etanol.dec.etanol.escalonar": [
     {
      "hash": "3d64182d863098b5c7ed0359ca22e92cd02b2579d70b34e55c80989462de86bb",
      "afirmacao_id": "etanol.dec.etanol.escalonar",
      "veredito": "nao_sustenta",
      "motivo": "O artigo avalia a deleção do gene ATG32 (mitofagia) em PE-2 e outras linhagens em melaço e meio sintético com reciclagem celular e tratamento ácido (5 ciclos), concluindo que não há ganho de desempenho; menciona que a indústria atinge 'quase 85% do rendimento teórico máximo', valor inferior aos 91,5% declarados, e não aborda critérios de liberação ou padronização de processo.",
      "conexao": "A fonte traz dado de rendimento industrial típico (≈85% do teórico) que torna 91,5% plausível apenas se referido a outra base, mas não fornece regra de decisão para escalonamento nem evidencia a eficiência reportada no ensaio.",
      "trecho": "industries regularly attain nearly 85% of maximum theoretical yields",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "não detalhada no resumo",
       "especie": "Saccharomyces cerevisiae PE-2, Ethanol Red, BY",
       "condicoes": "5 ciclos de fermentação com reciclagem de células e tratamento ácido, condições óxicas e restrição de oxigênio, simulação de processo industrial brasileiro",
       "substrato": "melaço de cana e meio sintético completo"
      },
      "divergencias": [
       {
        "campo": "substrato",
        "fonte": "melaço ou meio sintético",
        "experimento": "caldo de cana (ART) 150–230 g/L"
       },
       {
        "campo": "condicoes",
        "fonte": "5 ciclos com reciclagem e tratamento ácido, foco em mitofagia, rendimento teórico ~85%",
        "experimento": "fermentação única, 34–37 °C, eficiência 91,5% sem parada"
       },
       {
        "campo": "objetivo",
        "fonte": "teste de melhoria genética (deleção ATG32) sem efeito significativo",
        "experimento": "decisão de padronização baseada em eficiência"
       }
      ],
      "relacoes": [
       {
        "id": "contaminacao-rendimento",
        "aplica": "indeterminada",
        "porque": "O experimento não informa contagem de bactérias contaminantes (UFC/mL) nem sinais de desvio metabólico; a fonte S1 cita tratamento ácido como prática industrial de controle, mas não quantifica impacto de contaminação no rendimento."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:09:48.006041+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F259",
       "titulo": "Blocking Mitophagy Does Not Significantly Improve Fuel Ethanol Production in Bioethanol Yeast Saccharomyces cerevisiae",
       "autores": "Eliodório, K.P.; de Gois e Cunha, G.C.; White, B.A.; Patel, D.H.M.; Zhang, F.; Hettema, E.H.; Basso, T.O.; Gombert, A.K.; Raghavendran, V.",
       "ano": 2022,
       "periodico": "Applied and Environmental Microbiology, 88(5), e0206821",
       "doi": "10.1128/aem.02068-21",
       "pmid": "35044803",
       "pmcid": "PMC8904057",
       "url": "https://doi.org/10.1128/aem.02068-21",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "355f34734f0e09537b8872963651095c7b456c0ab951527a24d28174e31f1cda",
      "afirmacao_id": "etanol.dec.etanol.escalonar",
      "veredito": "sustenta_em_parte",
      "motivo": "O resumo descreve metodologias gerais de escalonamento (integração de dinâmica de fluidos com bioquímica, estratégias de scale-down), mas não apresenta critérios de eficiência, limites de validação ou dados de processo com Saccharomyces cerevisiae PE-2 em caldo de cana que justifiquem a decisão de padronizar com base em 91,5% de eficiência.",
      "conexao": "A fonte contextualiza a etapa de escalonamento como prática de engenharia, mas não autoriza concluir que 91,5% de eficiência em uma única dornas seja critério suficiente para liberação geral.",
      "trecho": "Furthermore, the methodology for process optimization and bioreactor scale-up by integrating fluid dynamics with biokinetics is highlighted.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "não especificada (revisão geral)",
       "condicoes": "bioreatores de grande escala, ambiente heterogêneo, modelagem matemática e scale-down",
       "substrato": "não especificado"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "não especificada",
        "experimento": "Saccharomyces cerevisiae PE-2"
       },
       {
        "campo": "substrato",
        "fonte": "não especificado",
        "experimento": "caldo de cana (ART) 150–230 g/L"
       },
       {
        "campo": "condicoes",
        "fonte": "revisão teórica de escalonamento, sem dados de eficiência ou validação de lote",
        "experimento": "34–37 °C, fermentação única, eficiência 91,5% sem parada"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:09:47.286663+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F193",
       "titulo": "Advances and Practices of Bioprocess Scale-up.",
       "autores": "Xia, J.; Wang, G.; Lin, J.; et al.",
       "ano": 2016,
       "periodico": "Advances in Biochemical Engineering/Biotechnology, 152, 137-151",
       "doi": "10.1007/10_2014_293",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1007/10_2014_293",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     }
    ],
    "etanol.dec.etanol.viabilidade": [
     {
      "hash": "a22bf5cf12cb69a32a6b72e3f5af9011b7f33fb3481307f40b8360c601686e80",
      "afirmacao_id": "etanol.dec.etanol.viabilidade",
      "veredito": "nao_sustenta",
      "motivo": "O resumo descreve a fisiologia da fase estacionária (espessamento de parede, acúmulo de carboidratos, termotolerância, viabilidade na ausência de nutrientes) mas não relaciona taxa de consumo de açúcar a decisões de teste de viabilidade nem aborda condições de fermentação alcoólica em alta temperatura.",
      "conexao": "A fonte explica que células em fase estacionária mantêm viabilidade sem nutrientes adicionais, o que torna a medição de viabilidade ao final da batelada biologicamente relevante, porém não sustenta o critério quantitativo de 4,86% de consumo residual como gatilho.",
      "trecho": "We propose that cell cycle arrest coordinated with the ability to remain viable in the absence of additional nutrients provides a good operational definition of starvation-induced stationary phase.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "Saccharomyces cerevisiae",
       "condicoes": "revisão sobre fase estacionária induzida por fome; temperatura padrão de laboratório (geralmente 30 °C)",
       "substrato": "meio de cultura laboratorial (não especificado no resumo)"
      },
      "divergencias": [
       {
        "campo": "finalidade",
        "fonte": "definição conceitual de fase estacionária por fome",
        "experimento": "decisão baseada em queda de consumo de açúcar em fermentação industrial"
       },
       {
        "campo": "condição fisiológica",
        "fonte": "fase estacionária por exaustão de nutrientes em condições não especificadas",
        "experimento": "fermentação etanólica a 34–37 °C com alto etanol (83,6 g/L)"
       },
       {
        "campo": "gatilho da decisão",
        "fonte": "não menciona taxa de consumo de açúcar como indicador",
        "experimento": "consumo de açúcar caiu para 4,86% do máximo"
       }
      ],
      "relacoes": [
       {
        "id": "temperatura-viabilidade",
        "aplica": "indeterminada",
        "porque": "S5 menciona temperatura como fator que influencia tolerância, mas não descreve curva de viabilidade/atividade com ótimo a 32 °C e queda acima; S8 cita aquisição de termotolerância na fase estacionária, não o efeito da temperatura de fermentação sobre a viabilidade."
       },
       {
        "id": "temperatura-etanol-sinergia",
        "aplica": "indeterminada",
        "porque": "S5 lista temperatura e concentração de substrato como fatores que afetam a tolerância ao etanol, mas não afirma explicitamente sinergia tóxica entre alta temperatura e alto etanol; S8 não aborda inibição por etanol."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:11:45.131194+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "doi:10.1128/mr.57.2.383-401.1993",
       "titulo": "Stationary phase in the yeast Saccharomyces cerevisiae",
       "autores": "Werner-Washburne M, Braun E, Johnston GC, Singer RA.",
       "ano": 1993,
       "periodico": "Microbiological reviews",
       "doi": "10.1128/mr.57.2.383-401.1993",
       "pmid": "8393130",
       "pmcid": "PMC372915",
       "url": "https://doi.org/10.1128/mr.57.2.383-401.1993",
       "nivel": "artigo",
       "status": "aprovada_juiz_pendente",
       "texto_aberto": false
      }
     },
     {
      "hash": "b7a981be88f956b943efd9915e9777fe942a532a576ac85c8e280fea9fa8a9b0",
      "afirmacao_id": "etanol.dec.etanol.viabilidade",
      "veredito": "nao_sustenta",
      "motivo": "O resumo discute fatores que influenciam a tolerância ao etanol em leveduras (temperatura, nutrição, pressão osmótica) mas não estabelece critério, método ou regra para solicitar teste de viabilidade baseado em queda do consumo de açúcar para 4,86% do máximo.",
      "conexao": "A fonte contextualiza que a tolerância ao etanol depende de múltiplos fatores, o que fundamenta a necessidade de monitorar a fisiologia da levedura, mas não valida o gatilho numérico específico nem a decisão de medir viabilidade ao final da batelada.",
      "trecho": "This property, although a genetic determinant, is clearly influenced by many factors (carbohydrate level, wort nutrition, temperature, osmotic pressure/water activity, and substrate concentration), and each yeast strain reacts to each factor differently.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "não especificada no resumo",
       "especie": "Saccharomyces spp. (geral)",
       "condicoes": "revisão de literatura; fermentações batelada e alimentada; temperaturas variadas (menciona 10-14 °C para vinho)",
       "substrato": "mostos de cerveja, vinho, saquê, destilaria (variados)"
      },
      "divergencias": [
       {
        "campo": "finalidade",
        "fonte": "discussão geral sobre fatores de tolerância ao etanol",
        "experimento": "decisão pedagógica: pedir teste de viabilidade por queda de consumo de açúcar (4,86% do máx.)"
       },
       {
        "campo": "linhagem",
        "fonte": "diversas cepas de Saccharomyces",
        "experimento": "PE-2"
       },
       {
        "campo": "substrato",
        "fonte": "mostos variados (cevada, uva, arroz, melaço)",
        "experimento": "caldo de cana (ART) 150–230 g/L"
       },
       {
        "campo": "temperatura",
        "fonte": "menciona 10–14 °C para vinho; demais não especificadas",
        "experimento": "34–37 °C"
       }
      ],
      "relacoes": [
       {
        "id": "temperatura-viabilidade",
        "aplica": "indeterminada",
        "porque": "S5 menciona temperatura como fator que influencia tolerância, mas não descreve curva de viabilidade/atividade com ótimo a 32 °C e queda acima; S8 cita aquisição de termotolerância na fase estacionária, não o efeito da temperatura de fermentação sobre a viabilidade."
       },
       {
        "id": "temperatura-etanol-sinergia",
        "aplica": "indeterminada",
        "porque": "S5 lista temperatura e concentração de substrato como fatores que afetam a tolerância ao etanol, mas não afirma explicitamente sinergia tóxica entre alta temperatura e alto etanol; S8 não aborda inibição por etanol."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:11:44.456836+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F247",
       "titulo": "Ethanol tolerance in yeasts",
       "autores": "Casey, G.P.; Ingledew, W.M.",
       "ano": 1986,
       "periodico": "Critical Reviews in Microbiology, 13(3), 219-280",
       "doi": "10.3109/10408418609108739",
       "pmid": "3533426",
       "pmcid": null,
       "url": "https://doi.org/10.3109/10408418609108739",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     }
    ],
    "etanol.rel.glicose-crabtree": [
     {
      "hash": "9c75d5ce2815084949221edb7840757b29e8783deee041c36a014dc37c1a7dea",
      "afirmacao_id": "etanol.rel.glicose-crabtree",
      "veredito": "nao_sustenta",
      "motivo": "O resumo descreve melhoria de tolerância a inibidores e fermentação de xilose em fundo genético Ethanol Red com hidrolisado de spruce, sem mencionar o efeito Crabtree ou a cinética de captação de glicose em caldo de cana.",
      "conexao": "A fonte trata de outra cepa (Ethanol Red), outro substrato (hidrolisado lignocelulósico) e outro objetivo (xilose/inibidores), não se aplicando à relação glicose–Crabtree no ensaio com PE-2 em ART.",
      "trecho": "The three superior strains exhibited significantly improved tolerance to inhibitors in spruce hydrolysate, higher glucose consumption rates, higher aerobic growth rates and higher maximal ethanol accumulation capacity in very-high gravity fermentation, compared to GS1.11-26.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "very-high gravity (não quantificada)",
       "especie": "Saccharomyces cerevisiae (fundo Ethanol Red)",
       "condicoes": "fermentação em batelada, aeróbica/anaeróbica, temperatura não especificada",
       "substrato": "hidrolisado de spruce pré-tratado / meio complexo"
      },
      "divergencias": [
       {
        "campo": "espécie/cepa",
        "fonte": "Ethanol Red / GS1.11-26",
        "experimento": "PE-2"
       },
       {
        "campo": "substrato",
        "fonte": "hidrolisado de spruce pré-tratado",
        "experimento": "caldo de cana (ART)"
       },
       {
        "campo": "objetivo",
        "fonte": "fermentação de xilose e tolerância a inibidores",
        "experimento": "etanol combustível a partir de glicose"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:14:46.878614+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "doi:10.1186/1754-6834-6-120",
       "titulo": "Combining inhibitor tolerance and D-xylose fermentation in industrial Saccharomyces cerevisiae for efficient lignocellulose-based bioethanol production",
       "autores": "Demeke MM, Dumortier F, Li Y, Broeckx T, Foulquié-Moreno MR, Thevelein JM.",
       "ano": 2013,
       "periodico": "Biotechnology for biofuels",
       "doi": "10.1186/1754-6834-6-120",
       "pmid": "23971950",
       "pmcid": "PMC3765968",
       "url": "https://doi.org/10.1186/1754-6834-6-120",
       "nivel": "artigo",
       "status": "aprovada_juiz_pendente",
       "texto_aberto": true
      }
     },
     {
      "hash": "15c50d2683b6057cd8e5bc3f0a87a78610a3a020c7c69a2e1400187eebe80802",
      "afirmacao_id": "etanol.rel.glicose-crabtree",
      "veredito": "nao_sustenta",
      "motivo": "O resumo avalia a deleção de ATG32 (mitofagia) na cepa PE-2 em fermentação industrial de cana-de-açúcar, mas não aborda o efeito Crabtree nem a cinética de captação de glicose.",
      "conexao": "A fonte confirma o contexto industrial (cepa PE-2, caldo de cana, reciclagem celular), mas não fornece evidência sobre a relação glicose–efeito Crabtree.",
      "trecho": "Conditions that mimic the industrial fermentation process indeed induce Atg32-dependent mitophagy in cells of S. cerevisiae PE-2, a strain frequently used in the industry. However, after blocking mitophagy, no significant differences in CO 2 production, final ethanol titers, or cell viability were observed after five rounds of ethanol fermentation, cell recycling, and acid treatment, which is commonly performed in sugarcane …",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "Saccharomyces cerevisiae PE-2",
       "condicoes": "fermentação etanólica industrial simulada, reciclagem celular, tratamento ácido, oxic e restrição de oxigênio",
       "substrato": "melaço de cana / meio sintético"
      },
      "divergencias": [
       {
        "campo": "fenômeno estudado",
        "fonte": "mitofagia e desempenho fermentativo",
        "experimento": "efeito Crabtree (captação de glicose vs respiração)"
       },
       {
        "campo": "substrato",
        "fonte": "melaço de cana / meio sintético",
        "experimento": "caldo de cana (ART)"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:14:46.276666+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F259",
       "titulo": "Blocking Mitophagy Does Not Significantly Improve Fuel Ethanol Production in Bioethanol Yeast Saccharomyces cerevisiae",
       "autores": "Eliodório, K.P.; de Gois e Cunha, G.C.; White, B.A.; Patel, D.H.M.; Zhang, F.; Hettema, E.H.; Basso, T.O.; Gombert, A.K.; Raghavendran, V.",
       "ano": 2022,
       "periodico": "Applied and Environmental Microbiology, 88(5), e0206821",
       "doi": "10.1128/aem.02068-21",
       "pmid": "35044803",
       "pmcid": "PMC8904057",
       "url": "https://doi.org/10.1128/aem.02068-21",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "0726249a03e6c8d51a7395f4598a8a9f74572f7292666f302a813e428dfa2ae3",
      "afirmacao_id": "etanol.rel.glicose-crabtree",
      "veredito": "sustenta_em_parte",
      "motivo": "O resumo confirma o mecanismo do efeito Crabtree em S. cerevisiae (captação rápida de glicose supera capacidade respiratória, fermentação alcoólica imediata mesmo em aerobiose), mas o estudo usa pulso de glicose em quimiostato limitado, não caldo de cana a 150–230 g/L e 34–37 °C.",
      "conexao": "A fonte valida a regra geral de que o gatilho é a velocidade de captação de glicose, não uma concentração fixa, o que fundamenta a interpretação no ensaio industrial.",
      "trecho": "In bakers' yeast, an immediate alcoholic fermentation begins when a glucose pulse is added to glucose-limited, aerobically grown cells. ... Thus, a limited respiratory capacity is not the primary cause of the Crabtree effect in yeasts.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "não especificada (pulso de excesso de glicose)",
       "especie": "Saccharomyces cerevisiae (bakers' yeast)",
       "condicoes": "aerobiose, temperatura não especificada, cultura em estado estacionário limitado por glicose",
       "substrato": "glicose em meio definido (pulso em quimiostato limitado)"
      },
      "divergencias": [
       {
        "campo": "substrato",
        "fonte": "glicose em meio definido",
        "experimento": "caldo de cana (ART)"
       },
       {
        "campo": "faixa de concentração",
        "fonte": "pulso de excesso de glicose (não quantificado)",
        "experimento": "150–230 g/L"
       },
       {
        "campo": "temperatura",
        "fonte": "não especificada",
        "experimento": "34–37 °C"
       },
       {
        "campo": "modo de cultura",
        "fonte": "quimiostato limitado por glicose com pulso",
        "experimento": "batelada industrial com reciclagem"
       }
      ],
      "relacoes": [
       {
        "id": "glicose-crabtree",
        "aplica": "sim",
        "porque": "A cepa PE-2 é S. cerevisiae (Crabtree-positiva) e a alta concentração de glicose no caldo de cana (150–230 g/L) garante que a velocidade de captação supere a capacidade respiratória, disparando fermentação alcoólica mesmo na presença de oxigênio, conforme mecanismo geral descrito em S3."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:14:45.98439+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F243",
       "titulo": "Transient-state analysis of metabolic fluxes in crabtree-positive and crabtree-negative yeasts",
       "autores": "Van Urk, H.; Voll, W.S.; Scheffers, W.A.; Van Dijken, J.P.",
       "ano": 1990,
       "periodico": "Applied and Environmental Microbiology, 56(1), 281-287",
       "doi": "10.1128/aem.56.1.281-287.1990",
       "pmid": "16348101",
       "pmcid": "PMC183316",
       "url": "https://doi.org/10.1128/aem.56.1.281-287.1990",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "etanol.rel.temperatura-viabilidade": [
     {
      "hash": "189011206e2ed7070333a1210d3f1b7e0a300ad31677050e5be4e310145037e1",
      "afirmacao_id": "etanol.rel.temperatura-viabilidade",
      "veredito": "sustenta_em_parte",
      "motivo": "O estudo mostra que a produção de etanol cai ao elevar a temperatura de 30 para 34 e 37 °C, especialmente com ácidos inibidores, mas não testa 33 °C nem isola o efeito da temperatura sem inibidores, nem discute ótimo fermentativo.",
      "conexao": "Indica que temperaturas elevadas (34–37 °C) reduzem a taxa e o teor final de etanol em relação a 30 °C, consistente com a fase descendente da curva bifásica, mas não confirma o ótimo em 30–33 °C nem o mecanismo de sinergia calor-etanol.",
      "trecho": null,
      "trecho_origem": "resumo",
      "trecho_verificado": false,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "Temperaturas: 30, 34, 37 °C",
       "especie": "Saccharomyces cerevisiae",
       "condicoes": "Experimentos fatoriais duplicados avaliando interação de ácidos lático e acético na produção de etanol",
       "substrato": "mosto de milho (corn mash) 30% sólidos secos, pH 4, com adição de ácido lático e acético"
      },
      "divergencias": [
       {
        "campo": "substrato",
        "fonte": "mosto de milho com ácidos lático e acético adicionados",
        "experimento": "caldo de cana (ART) sem ácidos adicionados"
       },
       {
        "campo": "inibidores",
        "fonte": "presença de ácidos lático e acético como variáveis",
        "experimento": "não mencionado"
       },
       {
        "campo": "faixaTemperatura",
        "fonte": "30, 34, 37 °C",
        "experimento": "34–37 °C"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:17:49.73301+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F261",
       "titulo": "Interaction effects of lactic acid and acetic acid at different temperatures on ethanol production by Saccharomyces cerevisiae in corn mash",
       "autores": "Graves, T.; Narendranath, N.V.; Dawson, K.; Power, R.",
       "ano": 2007,
       "periodico": "Applied Microbiology and Biotechnology, 73(5), 1190-1196",
       "doi": "10.1007/s00253-006-0573-5",
       "pmid": "17058076",
       "pmcid": null,
       "url": "https://doi.org/10.1007/s00253-006-0573-5",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "a151a8e835d975e7daa2a2cee937d1e7e1c28d56cf25b48fb3131d0e14eb9312",
      "afirmacao_id": "etanol.rel.temperatura-viabilidade",
      "veredito": "nao_sustenta",
      "motivo": "O artigo foca na termotolerância de Kluyveromyces marxianus e menciona apenas que S. cerevisiae não tolera temperaturas acima de 37 °C, sem detalhar a relação bifásica de viabilidade/atividade nem o ótimo fermentativo.",
      "conexao": "Apenas corrobora o limite superior de tolerância térmica (~37 °C), mas não sustenta o ótimo em 30–33 °C nem a queda por sinergia calor-etanol.",
      "trecho": "whereas most fermentative yeast, such as Saccharomyces cerevisiae, do not tolerate temperatures above 37 °C.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "Temperaturas até 43 °C para K. marxianus; S. cerevisiae limitado a ≤37 °C",
       "especie": "Kluyveromyces marxianus CBS 6556 e Saccharomyces cerevisiae D5A",
       "condicoes": "Sacarificação e fermentação simultânea (SSF) de alta carga de sólidos (20% insolúveis)",
       "substrato": "sólidos pré-tratados de madeira (poplar) enriquecidos em celulose"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "foco em K. marxianus; S. cerevisiae D5A apenas como comparador",
        "experimento": "Saccharomyces cerevisiae PE-2"
       },
       {
        "campo": "substrato",
        "fonte": "biomassa lignocelulósica pré-tratada",
        "experimento": "caldo de cana (ART)"
       },
       {
        "campo": "processo",
        "fonte": "SSF com enzimas fúngicas",
        "experimento": "fermentação etanólica batch/alimentada"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:17:49.091472+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F251",
       "titulo": "Prospects of thermotolerant Kluyveromyces marxianus for high solids ethanol fermentation of lignocellulosic biomass",
       "autores": "Sengupta, P.; Mohan, R.; Wheeldon, I.; Kisailus, D.; Wyman, C.E.; Cai, C.M.",
       "ano": 2022,
       "periodico": "Biotechnology for Biofuels and Bioproducts, 15(1), 134",
       "doi": "10.1186/s13068-022-02232-9",
       "pmid": "36474296",
       "pmcid": "PMC9724321",
       "url": "https://doi.org/10.1186/s13068-022-02232-9",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "318b59ec73710baeb789e2c0934f02d34f6a4cf13ea3b73af49260b649769d64",
      "afirmacao_id": "etanol.rel.temperatura-viabilidade",
      "veredito": "sustenta",
      "motivo": "O estudo mostra diretamente que o melhor desempenho fermentativo (produção de etanol) ocorre a 30 e 33 °C, com desacoplamento do crescimento e formação de glicerol a 36 e 39 °C, indicando estresse térmico combinado com etanol.",
      "conexao": "Demonstra que a fermentação ótima está em 30–33 °C e que acima disso (36–39 °C) ocorre declínio com sinais de estresse térmico-etanólico, validando a relação bifásica no contexto de bioetanol.",
      "trecho": "The best performances were found at 30 and 33 degrees C around 120 g l(-1) ethanol produced in 30 h with a slight benefit for growth at 30 degrees C and for ethanol production at 33 degrees C. Glycerol formation, enhanced with increasing temperatures, was coupled with growth for all fermentations;",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "Temperaturas testadas: 30, 33, 36, 39 °C; etanol ~120 g/L",
       "especie": "Saccharomyces cerevisiae",
       "condicoes": "Processo alimentado-isotérmico (fed-batch) para produção de bioetanol",
       "substrato": "não especificado (processo alimentado-isotérmico para bioetanol)"
      },
      "divergencias": [
       {
        "campo": "substrato",
        "fonte": "meio de alimentação não definido (provavelmente glicose sintética)",
        "experimento": "caldo de cana (ART) 150–230 g/L açúcares"
       },
       {
        "campo": "faixaTemperatura",
        "fonte": "30, 33, 36, 39 °C",
        "experimento": "34–37 °C"
       }
      ],
      "relacoes": [
       {
        "id": "temperatura-viabilidade",
        "aplica": "sim",
        "porque": "O ensaio opera a 34–37 °C, acima do ótimo fermentativo de 30–33 °C reportado por S2 (melhor produção a 30 e 33 °C, desacoplamento a 36–39 °C) e do ótimo de crescimento de 32,3 °C em S1; nessa faixa supra-ótima, o calor soma-se ao estresse etanólico, reduzindo viabilidade e atividade."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:17:48.757005+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F249",
       "titulo": "Synergistic temperature and ethanol effect on Saccharomyces cerevisiae dynamic behaviour in ethanol bio-fuel production",
       "autores": "Aldiguier, A.S.; Alfenore, S.; Cameleyre, X.; Goma, G.; Uribelarrea, J.L.; Guillouet, S.E.; Molina-Jouve, C.",
       "ano": 2004,
       "periodico": "Bioprocess and Biosystems Engineering, 26(4), 217-222",
       "doi": "10.1007/s00449-004-0352-6",
       "pmid": "15098119",
       "pmcid": null,
       "url": "https://doi.org/10.1007/s00449-004-0352-6",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "2c5bd65253c4e0037f574b962decb6d9ebf6f40f1c73cf3e42df49d29e84f02d",
      "afirmacao_id": "etanol.rel.temperatura-viabilidade",
      "veredito": "sustenta_em_parte",
      "motivo": "O estudo reporta temperatura ótima de crescimento para S. cerevisiae em 32,3 °C, alinhada com o ótimo citado na afirmação (~32 °C), mas não aborda desempenho fermentativo nem sinergia com estresse etanólico.",
      "conexao": "Confirma o ótimo de crescimento em ~32 °C, mas não valida a queda da atividade fermentativa acima desse ponto por estresse combinado calor-etanol.",
      "trecho": "S. cerevisiae was the yeast best adapted to grow at high temperatures within the Saccharomyces genus, with the highest optimum (32.3°C) and maximum (45.4°C) growth temperatures.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "Temperaturas cardinais: Tmin, Topt (32,3 °C), Tmax (45,4 °C)",
       "especie": "Saccharomyces cerevisiae (entre 27 cepas de Saccharomyces e não-Saccharomyces)",
       "condicoes": "Abordagem matemático-empírica para estimar parâmetros cardinais de temperatura de crescimento",
       "substrato": "não especificado (meio de laboratório padrão para determinação de parâmetros cardinais)"
      },
      "divergencias": [
       {
        "campo": "substrato",
        "fonte": "meio de laboratório não definido",
        "experimento": "caldo de cana (ART) 150–230 g/L açúcares"
       },
       {
        "campo": "finalidade",
        "fonte": "determinação de parâmetros de crescimento (não fermentação)",
        "experimento": "produção de etanol combustível (fermentação)"
       },
       {
        "campo": "faixaTemperatura",
        "fonte": "parâmetros cardinais até 45,4 °C",
        "experimento": "34–37 °C"
       }
      ],
      "relacoes": [
       {
        "id": "temperatura-viabilidade",
        "aplica": "sim",
        "porque": "O ensaio opera a 34–37 °C, acima do ótimo fermentativo de 30–33 °C reportado por S2 (melhor produção a 30 e 33 °C, desacoplamento a 36–39 °C) e do ótimo de crescimento de 32,3 °C em S1; nessa faixa supra-ótima, o calor soma-se ao estresse etanólico, reduzindo viabilidade e atividade."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:17:48.474648+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F250",
       "titulo": "Temperature adaptation markedly determines evolution within the genus Saccharomyces",
       "autores": "Salvadó, Z.; Arroyo-López, F.N.; Guillamón, J.M.; Salazar, G.; Querol, A.; Barrio, E.",
       "ano": 2011,
       "periodico": "Applied and Environmental Microbiology, 77(7), 2292-2302",
       "doi": "10.1128/aem.01861-10",
       "pmid": "21317255",
       "pmcid": "PMC3067424",
       "url": "https://doi.org/10.1128/AEM.01861-10",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "etanol.rel.temperatura-etanol-sinergia": [
     {
      "hash": "35980a74de8022c51a3221644aa7cdec607f4aa6958171d59703a4fc90c34d05",
      "afirmacao_id": "etanol.rel.temperatura-etanol-sinergia",
      "veredito": "nao_sustenta",
      "motivo": "O resumo descreve parâmetros cardinais de temperatura para crescimento de espécies de Saccharomyces, mostrando que S. cerevisiae tem ótimo a 32,3 °C e máximo a 45,4 °C, mas não aborda inibição por etanol nem sinergia com ácidos orgânicos.",
      "conexao": "Indica que 35 °C está acima da temperatura ótima de crescimento, o que pode adicionar estresse térmico, mas não sustenta a relação de sinergia proposta.",
      "trecho": "S. cerevisiae was the yeast best adapted to grow at high temperatures within the Saccharomyces genus, with the highest optimum (32.3°C) and maximum (45.4°C) growth temperatures.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "parâmetros cardinais de temperatura",
       "especie": "Saccharomyces cerevisiae (entre outras)",
       "condicoes": "abordagem matemático-empírica com 27 cepas",
       "substrato": "meio de cultura não especificado"
      },
      "divergencias": [
       {
        "campo": "objetivo",
        "fonte": "adaptação térmica e filogenia",
        "experimento": "sinergia inibição etanol/temperatura e ácidos/temperatura"
       }
      ],
      "relacoes": [
       {
        "id": "temperatura-etanol-sinergia",
        "aplica": "indeterminada",
        "porque": "A sinergia entre temperatura e inibição pelo etanol não é demonstrada diretamente para a cepa PE-2 a 35 °C e 83,6 g/L de etanol; S1 sugere desacoplamento a ≥36 °C, mas não quantifica a interação. A sinergia entre temperatura e inibição por ácidos lático/acético é apoiada por S3 (mais inibição a 37 °C), porém o substrato difere (corn mash vs. caldo de cana). S4 mostra que PE-2 tolera até ~140 g/L de etanol, mas sem variar temperatura. S5 indica que 35 °C está acima do ótimo de crescimento (32,3 °"
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:20:46.108285+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F250",
       "titulo": "Temperature adaptation markedly determines evolution within the genus Saccharomyces",
       "autores": "Salvadó, Z.; Arroyo-López, F.N.; Guillamón, J.M.; Salazar, G.; Querol, A.; Barrio, E.",
       "ano": 2011,
       "periodico": "Applied and Environmental Microbiology, 77(7), 2292-2302",
       "doi": "10.1128/aem.01861-10",
       "pmid": "21317255",
       "pmcid": "PMC3067424",
       "url": "https://doi.org/10.1128/AEM.01861-10",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "314a07bd8b22172d6ae91b85e1934690b2d09fcf213436295c7646eba8e36644",
      "afirmacao_id": "etanol.rel.temperatura-etanol-sinergia",
      "veredito": "nao_sustenta",
      "motivo": "O resumo relata concentrações críticas de etanol para perda de viabilidade (90 g/L para cepa de laboratório, 140 g/L para cepas industriais PE-2 e CA1185), mas não menciona interação com temperatura nem sinergia etanol-temperatura.",
      "conexao": "Fornece limite de tolerância ao etanol para a cepa PE-2, mas não autoriza conclusão sobre sinergia com temperatura.",
      "trecho": "For laboratory and industrial strains, a sharp decrease in the viability and trehalose concentration was observed above 90 g l⁻¹ and 140 g l⁻¹ ethanol, respectively. PE-2 and CA1185 industrial strains presented important physiological differences relatively to CEN.PK113-7D strain and showed to be more prepared to cope with VHG stresses.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "etanol >19% v/v (~150 g/L); temperaturas não especificadas no resumo",
       "especie": "Saccharomyces cerevisiae",
       "condicoes": "fermentações VHG mimetizando condições industriais",
       "substrato": "VHG (Very High Gravity) laboratorial"
      },
      "divergencias": [
       {
        "campo": "temperatura",
        "fonte": "não especificada",
        "experimento": "34–37 °C"
       },
       {
        "campo": "interacao",
        "fonte": "não abordada",
        "experimento": "sinergia etanol-temperatura"
       }
      ],
      "relacoes": [
       {
        "id": "temperatura-etanol-sinergia",
        "aplica": "indeterminada",
        "porque": "A sinergia entre temperatura e inibição pelo etanol não é demonstrada diretamente para a cepa PE-2 a 35 °C e 83,6 g/L de etanol; S1 sugere desacoplamento a ≥36 °C, mas não quantifica a interação. A sinergia entre temperatura e inibição por ácidos lático/acético é apoiada por S3 (mais inibição a 37 °C), porém o substrato difere (corn mash vs. caldo de cana). S4 mostra que PE-2 tolera até ~140 g/L de etanol, mas sem variar temperatura. S5 indica que 35 °C está acima do ótimo de crescimento (32,3 °"
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:20:45.807831+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F248",
       "titulo": "Robust industrial Saccharomyces cerevisiae strains for very high gravity bio-ethanol fermentations",
       "autores": "Pereira, F.B.; Guimarães, P.M.; Teixeira, J.A.; Domingues, L.",
       "ano": 2011,
       "periodico": "Journal of Bioscience and Bioengineering, 112(2), 130-136",
       "doi": "10.1016/j.jbiosc.2011.03.022",
       "pmid": "21543257",
       "pmcid": null,
       "url": "https://doi.org/10.1016/j.jbiosc.2011.03.022",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "e05e131e2389307bd97468a90db28b412db8919777cb090252a8125ded173498",
      "afirmacao_id": "etanol.rel.temperatura-etanol-sinergia",
      "veredito": "sustenta_em_parte",
      "motivo": "O resumo afirma que os efeitos inibitórios combinados dos ácidos lático e acético são mais aparentes em temperaturas elevadas (37 °C), o que apoia a parte da afirmação sobre ácidos orgânicos, mas não aborda a sinergia entre temperatura e inibição pelo etanol.",
      "conexao": "Confirma que a inibição por ácidos lático e acético aumenta com a temperatura, mas não trata da inibição pelo etanol.",
      "trecho": null,
      "trecho_origem": "resumo",
      "trecho_verificado": false,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "temperaturas: 30, 34, 37 °C; concentrações de ácidos variadas",
       "especie": "Saccharomyces cerevisiae",
       "condicoes": "batelada, duplicata, fatorial completo",
       "substrato": "corn mash (30% sólidos secos, pH 4)"
      },
      "divergencias": [
       {
        "campo": "substrato",
        "fonte": "corn mash",
        "experimento": "caldo de cana (ART)"
       },
       {
        "campo": "faixaTemperatura",
        "fonte": "30, 34, 37 °C",
        "experimento": "34–37 °C"
       },
       {
        "campo": "finalidade",
        "fonte": "produção de etanol em corn mash",
        "experimento": "etanol combustível"
       }
      ],
      "relacoes": [
       {
        "id": "temperatura-etanol-sinergia",
        "aplica": "indeterminada",
        "porque": "A sinergia entre temperatura e inibição pelo etanol não é demonstrada diretamente para a cepa PE-2 a 35 °C e 83,6 g/L de etanol; S1 sugere desacoplamento a ≥36 °C, mas não quantifica a interação. A sinergia entre temperatura e inibição por ácidos lático/acético é apoiada por S3 (mais inibição a 37 °C), porém o substrato difere (corn mash vs. caldo de cana). S4 mostra que PE-2 tolera até ~140 g/L de etanol, mas sem variar temperatura. S5 indica que 35 °C está acima do ótimo de crescimento (32,3 °"
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:20:45.517794+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F261",
       "titulo": "Interaction effects of lactic acid and acetic acid at different temperatures on ethanol production by Saccharomyces cerevisiae in corn mash",
       "autores": "Graves, T.; Narendranath, N.V.; Dawson, K.; Power, R.",
       "ano": 2007,
       "periodico": "Applied Microbiology and Biotechnology, 73(5), 1190-1196",
       "doi": "10.1007/s00253-006-0573-5",
       "pmid": "17058076",
       "pmcid": null,
       "url": "https://doi.org/10.1007/s00253-006-0573-5",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "d88b2530e8397eace2667fe10ac0ee717a0aecd1bcc262af14f0afa47e65e2f6",
      "afirmacao_id": "etanol.rel.temperatura-etanol-sinergia",
      "veredito": "sustenta_em_parte",
      "motivo": "O resumo indica que os melhores desempenhos ocorreram a 30 e 33 °C, com fenômeno de desacoplamento a 36 e 39 °C, sugerindo que temperaturas mais altas prejudicam a fermentação, mas não demonstra explicitamente que o etanol se torna mais tóxico a temperaturas elevadas (sinergia).",
      "conexao": "A fonte mostra que a temperatura afeta a dinâmica da levedura e a produção de glicerol, mas não quantifica a interação etanol-temperatura neste contexto.",
      "trecho": "The best performances were found at 30 and 33 degrees C around 120 g l(-1) ethanol produced in 30 h with a slight benefit for growth at 30 degrees C and for ethanol production at 33 degrees C. Glycerol formation, enhanced with increasing temperatures, was coupled with growth for all fermentations;",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "caldo de cana",
       "especie": "Saccharomyces cerevisiae",
       "linhagem": "PE-2",
       "substrato": "ART (caldo de cana)",
       "finalidade": "etanol combustível",
       "procedimento": "etanol",
       "faixaSubstrato": "150–230 g/L",
       "faixaTemperatura": "34–37 °C"
      },
      "contexto_fonte": {
       "faixa": "temperaturas testadas: 30, 33, 36, 39 °C; etanol até ~120 g/L",
       "especie": "Saccharomyces cerevisiae",
       "condicoes": "processo alimentado-isotérmico em batelada",
       "substrato": "meio de cultura não especificado no resumo (processo alimentado-isotérmico)"
      },
      "divergencias": [
       {
        "campo": "substrato",
        "fonte": "não especificado",
        "experimento": "caldo de cana (ART)"
       },
       {
        "campo": "faixaTemperatura",
        "fonte": "30, 33, 36, 39 °C",
        "experimento": "34–37 °C"
       },
       {
        "campo": "linhagem",
        "fonte": "não especificada",
        "experimento": "PE-2"
       }
      ],
      "relacoes": [
       {
        "id": "temperatura-etanol-sinergia",
        "aplica": "indeterminada",
        "porque": "A sinergia entre temperatura e inibição pelo etanol não é demonstrada diretamente para a cepa PE-2 a 35 °C e 83,6 g/L de etanol; S1 sugere desacoplamento a ≥36 °C, mas não quantifica a interação. A sinergia entre temperatura e inibição por ácidos lático/acético é apoiada por S3 (mais inibição a 37 °C), porém o substrato difere (corn mash vs. caldo de cana). S4 mostra que PE-2 tolera até ~140 g/L de etanol, mas sem variar temperatura. S5 indica que 35 °C está acima do ótimo de crescimento (32,3 °"
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:20:45.090204+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F249",
       "titulo": "Synergistic temperature and ethanol effect on Saccharomyces cerevisiae dynamic behaviour in ethanol bio-fuel production",
       "autores": "Aldiguier, A.S.; Alfenore, S.; Cameleyre, X.; Goma, G.; Uribelarrea, J.L.; Guillouet, S.E.; Molina-Jouve, C.",
       "ano": 2004,
       "periodico": "Bioprocess and Biosystems Engineering, 26(4), 217-222",
       "doi": "10.1007/s00449-004-0352-6",
       "pmid": "15098119",
       "pmcid": null,
       "url": "https://doi.org/10.1007/s00449-004-0352-6",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     }
    ]
   }
  },
  {
   "procedimento": "micropropagacao",
   "titulo": "Taxa de multiplicação in vitro · Solanum tuberosum (batata)",
   "contexto": {
    "procedimento": "micropropagacao",
    "especie": "Solanum tuberosum (batata)",
    "finalidade": "mudas para venda",
    "meio": "MS",
    "substrato": "sacarose",
    "gelificante": "ágar",
    "vedacao": "vedado",
    "faixaDose": "0,5–2 mg/L",
    "faixaGelificante": "6–8 g/L",
    "faixaSacarose": "20–30 g/L"
   },
   "porAfirmacao": {
    "micropropagacao.int.tratamento-indicado": [
     {
      "hash": "a1e42b7dac28bc434b8dd0a9f96eda5285c565d8f0beafe4e1881ced276d867e",
      "afirmacao_id": "micropropagacao.int.tratamento-indicado",
      "veredito": "sustenta_em_parte",
      "motivo": "A revisão confirma que altas concentrações de citocinina e frascos vedados aumentam a hiperidricidade, e que reduzi-la é desejável, mas não traz dados de multiplicação de batata nem o valor 3,23 brotos/explante.",
      "conexao": "A fonte fundamenta o critério de evitar hiperidricidade e a influência da vedação, mas não aborda a decisão específica entre tratamentos empatados.",
      "trecho": "Several factors induce hyperhydricity, such as the addition of high concentrations of cytokinins [22], gelrite concentration enhancement, and changes in agar and sucrose concentrations [16, 23, 24]. Increased humidity, temperature, and light intensity can also induce hyperhydricity [16, 23]. Hyperhydricity can cause substantial damage to plantlets and hinder their acclimatization during transfer to ex vitro circumstances [15].",
      "trecho_origem": "passagem",
      "trecho_verificado": true,
      "secao": "1. Introduction",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "revisão geral (>200 espécies)",
       "condicoes": "revisão de literatura sobre fatores e controle de hiperidricidade",
       "substrato": "diversos meios e gelificantes"
      },
      "divergencias": [
       {
        "campo": "espécie e protocolo",
        "fonte": "visão geral multi-espécies, sem dados específicos de Solanum tuberosum",
        "experimento": "batata, MS, ágar, vedado, BAP 0,5–2 mg/L"
       }
      ],
      "relacoes": [
       {
        "id": "citocinina-hiperidricidade",
        "aplica": "sim",
        "porque": "Tanto S1 (hiperidricidade >70% em razões desbalanceadas de BAP/GA3) quanto S6 (citocininas altas induzem hiperidricidade) apoiam que doses altas de BAP em frascos vedados aumentam a vitrificação."
       },
       {
        "id": "vedacao-hiperidricidade",
        "aplica": "sim",
        "porque": "A revisão S6 lista a ventilação de frascos e a umidade aumentada como fatores que influenciam a hiperidricidade, e o experimento usa frascos vedados, condição que favorece o distúrbio."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:23:51.300057+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F217",
       "titulo": "Hyperhydricity Syndrome in In Vitro Plants: Mechanisms, Physiology, and Control",
       "autores": "Barua, R.; Igamberdiev, A. U.; Debnath, S. C.",
       "ano": 2025,
       "periodico": "Plants (Basel), 14(24), 3721",
       "doi": "10.3390/plants14243721",
       "pmid": "41470605",
       "pmcid": "PMC12736854",
       "url": "https://doi.org/10.3390/plants14243721",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "bce8ca556ed6b4c99a98636db30ece70370803f306901fdbfeb5460228fa0948",
      "afirmacao_id": "micropropagacao.int.tratamento-indicado",
      "veredito": "sustenta_em_parte",
      "motivo": "O artigo mostra que 1,0 mg/L de BAP maximiza a taxa de multiplicação absoluta em 'Superchola', mas relata hiperidricidade severa (71,2%) quando GA3 está ausente no resumo, enquanto a discussão afirma que T4 (1,0 mg/L BAP sozinho) não apresenta vitrificação. Não há o valor 3,23 brotos/explante nem empate entre tratamentos. O princípio de escolher menor hiperidricidade é compatível.",
      "conexao": "A fonte apoia que BAP 1,0 mg/L dá alta multiplicação e que a hiperidricidade é critério de seleção, mas não confirma o valor numérico nem o empate do experimento do usuário.",
      "trecho": "while moderate BAP concentrations (1.0 mg/L) maximized the absolute shoot multiplication rate, they simultaneously induced severe hyperhydricity (71.2%) and basal callogenesis (80.0%) when GA3 was deficient. … The absence of vitrification in T4 (1.0 mg/L BAP alone) indicates that this moderate cytokinin level does not cross the toxicity threshold",
      "trecho_origem": "passagem",
      "trecho_verificado": true,
      "secao": "Abstract e 3.2. Suppression of Physiological Disorders",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "BAP 0,5–2,0 mg/L; GA3 0,0–0,25 mg/L",
       "especie": "Solanum tuberosum cv. Superchola",
       "condicoes": "28 dias, delineamento fatorial 3x3, frascos fechados",
       "substrato": "MS"
      },
      "divergencias": [
       {
        "campo": "cultivar",
        "fonte": "cv. Superchola",
        "experimento": "Solanum tuberosum (não especificado)"
       },
       {
        "campo": "reguladores",
        "fonte": "BAP + GA3 fatorial",
        "experimento": "apenas BAP (0,5–2 mg/L)"
       },
       {
        "campo": "hiperidricidade a 1,0 mg/L BAP",
        "fonte": "resumo: 71,2% com GA3 deficiente; discussão: 0% em T4 (BAP sozinho)",
        "experimento": "tratamento escolhido por menor hiperidricidade"
       }
      ],
      "relacoes": [
       {
        "id": "bap-multiplicacao",
        "aplica": "sim",
        "porque": "O artigo S1 demonstra que 1,0 mg/L de BAP maximiza a taxa de multiplicação absoluta em batata, e que a supersaturação de citocinina degrada a qualidade dos brotos, consistente com a relação de ótimo de dose."
       },
       {
        "id": "citocinina-hiperidricidade",
        "aplica": "sim",
        "porque": "Tanto S1 (hiperidricidade >70% em razões desbalanceadas de BAP/GA3) quanto S6 (citocininas altas induzem hiperidricidade) apoiam que doses altas de BAP em frascos vedados aumentam a vitrificação."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:23:50.991409+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F216",
       "titulo": "The Synergistic Interaction Between BAP and GA3 Eradicates Hyperhydricity and Enhances Biomass in Solanum tuberosum L. cv. 'Superchola' In Vitro Plantlets",
       "autores": "Jácome Sarchi, G. A.; De la Cruz Sarchi, S. A.; Mina Ortega, J. I.; et al.",
       "ano": 2026,
       "periodico": "Plants (Basel), 15(19), 3071",
       "doi": "10.3390/plants15193071",
       "pmid": "42884935",
       "pmcid": "PMC13666994",
       "url": "https://doi.org/10.3390/plants15193071",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "micropropagacao.int.plano-de-producao": [
     {
      "hash": "839960c55d7f261f52699d0e08866a85ea53d8bad5d007600b743c8658f4d9ed",
      "afirmacao_id": "micropropagacao.int.plano-de-producao",
      "veredito": "nao_sustenta",
      "motivo": "A revisão aborda mecanismos e fatores gerais de hiperidricidade (citocininas, ventilação, gelificante) mas não apresenta dados de multiplicação de batata nem protocolos de escalonamento para 10.000 mudas, não fornecendo evidência para o plano de produção específico.",
      "conexao": "A fonte fundamenta as relações de causa-efeito entre citocinina/vedação e hiperidricidade citadas no contexto, mas não sustenta o plano numérico de produção.",
      "trecho": null,
      "trecho_origem": "passagem",
      "trecho_verificado": false,
      "secao": "Abstract e 1. Introduction",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "diversas (revisão geral, >200 variedades)",
       "condicoes": "revisão de literatura, condições variadas",
       "substrato": "variados"
      },
      "divergencias": [
       {
        "campo": "tipo_estudo",
        "fonte": "revisão geral de hiperidricidade em múltiplas espécies",
        "experimento": "plano de produção experimental em batata"
       },
       {
        "campo": "especie",
        "fonte": "não específica",
        "experimento": "Solanum tuberosum"
       },
       {
        "campo": "meio",
        "fonte": "variados",
        "experimento": "MS, ágar 6–8 g/L, sacarose 20–30 g/L, vedado"
       },
       {
        "campo": "dados_multiplicacao",
        "fonte": "ausente",
        "experimento": "taxa numérica para escalonamento 10→10.000 em 7 ciclos"
       }
      ],
      "relacoes": [
       {
        "id": "citocinina-hiperidricidade",
        "aplica": "sim",
        "porque": "S1 relata que BAP 1,0 mg/L sozinho induz 71,2% de hiperidricidade e razões desbalanceadas (T3, T5) superam 70% de vitrificação; S6 lista 'adição de altas concentrações de citocininas' como fator indutor de hiperidricidade."
       },
       {
        "id": "vedacao-hiperidricidade",
        "aplica": "sim",
        "porque": "S1 identifica 'ambientes fechados' (closed environments) como gatilho frequente de hiperidricidade por saturação de citocinina; S6 inclui 'vessel ventilation and gas exchange' entre os fatores que influenciam a hiperidricidade e menciona estratégias de ventilação."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:26:08.353857+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F217",
       "titulo": "Hyperhydricity Syndrome in In Vitro Plants: Mechanisms, Physiology, and Control",
       "autores": "Barua, R.; Igamberdiev, A. U.; Debnath, S. C.",
       "ano": 2025,
       "periodico": "Plants (Basel), 14(24), 3721",
       "doi": "10.3390/plants14243721",
       "pmid": "41470605",
       "pmcid": "PMC12736854",
       "url": "https://doi.org/10.3390/plants14243721",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "852aaa4c2f7c47fa6d77c2ded81a44abe1313d6c57c0a0dc740d49163afa3346",
      "afirmacao_id": "micropropagacao.int.plano-de-producao",
      "veredito": "sustenta_em_parte",
      "motivo": "O artigo demonstra que em 'Superchola' (S. tuberosum) com MS e BAP 0,5–2,0 mg/L em 28 dias é possível obter alta multiplicação com zero hiperidricidade usando 2,0 mg/L BAP + 0,1 mg/L GA3, mas não fornece a taxa de multiplicação numérica necessária para validar o cálculo de 10 para 10.000 em 7 subcultivos de 30 dias.",
      "conexao": "A fonte confirma a viabilidade de alta multiplicação com controle de hiperidricidade no mesmo cultivar e meio, suportando a plausibilidade do plano, mas não sustenta os números exatos de ciclos e ganho por ciclo.",
      "trecho": "Abstract The mass propagation of pre-basic seed potatoes ( Solanum tuberosum L.) is frequently bottlenecked by the physiological degradation of in vitro plantlets, largely driven by cytokinin oversaturation. This study evaluated the morphogenic and physiological effects of the synergistic interaction between 6-Benzylaminopurine (BAP) and Gibberellic Acid (GA3) on the Andean cultivar ‘Superchola’. Using a completely randomized 3 × 3 factorial design, nodal segments were cultured on Murashige and Skoog (MS) medium supplemented with BAP (0.5, 1.0, 2.0 mg/L) and GA3 (0.0, 0.1, 0.25 mg/L) for 28 days. The results demonstrated that while moderate BAP concentrations (1.0 mg/L) maximized the absolute shoot multiplication rate, they simultaneously induced severe hyperhydricity (71.2%) and basal callogenesis (80.0%) when GA3 was deficient. Conversely, a strict synergistic interaction comprising 2.0 mg/L BAP and 0.1 mg/L GA3 completely eradicated hyperhydricity (0.0%), restricted callogenesis (5.0%), and yielded plantlets with the highest Morphological Vigor Index (81.2% elite classification). Furthermore, this specific hormonal balance maximized structural dry biomass accumulation (95 mg/explant) and normalized the fresh-to-dry weight ratio, proving the elimination of deceptive water retention. These findings confirm that an optimum BAP/GA3 combination is critical to suppressing physiological disorders during the in vitro multiplication phase.",
      "trecho_origem": "passagem",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "BAP 0,5–2,0 mg/L; GA3 0,0–0,25 mg/L",
       "especie": "Solanum tuberosum cv. Superchola",
       "condicoes": "MS, 28 dias, frascos vedados (ambiente fechado), ágar (implícito)",
       "substrato": "sacarose (implícito, meio MS)"
      },
      "divergencias": [
       {
        "campo": "regulador",
        "fonte": "BAP 0,5–2,0 mg/L + GA3 0,0–0,25 mg/L",
        "experimento": "apenas BAP 0,5–2 mg/L"
       },
       {
        "campo": "tempo_subcultivo",
        "fonte": "28 dias",
        "experimento": "30 dias"
       },
       {
        "campo": "cultivar",
        "fonte": "cv. Superchola (Andino)",
        "experimento": "Solanum tuberosum (genérico)"
       },
       {
        "campo": "gelificante_concentracao",
        "fonte": "não especificado",
        "experimento": "ágar 6–8 g/L"
       },
       {
        "campo": "sacarose_concentracao",
        "fonte": "não especificado",
        "experimento": "20–30 g/L"
       }
      ],
      "relacoes": [
       {
        "id": "bap-multiplicacao",
        "aplica": "sim",
        "porque": "S1 mostra que a taxa de multiplicação absoluta é maximizada em 1,0 mg/L BAP sozinho, mas com hiperidricidade severa (71,2%); a combinação 2,0 mg/L BAP + 0,1 mg/L GA3 elimina a hiperidricidade (0%) e mantém taxa 'altamente competitiva', confirmando que doses altas de citocinina sem equilíbrio reduzem a taxa aproveitável por vitrificação."
       },
       {
        "id": "citocinina-hiperidricidade",
        "aplica": "sim",
        "porque": "S1 relata que BAP 1,0 mg/L sozinho induz 71,2% de hiperidricidade e razões desbalanceadas (T3, T5) superam 70% de vitrificação; S6 lista 'adição de altas concentrações de citocininas' como fator indutor de hiperidricidade."
       },
       {
        "id": "vedacao-hiperidricidade",
        "aplica": "sim",
        "porque": "S1 identifica 'ambientes fechados' (closed environments) como gatilho frequente de hiperidricidade por saturação de citocinina; S6 inclui 'vessel ventilation and gas exchange' entre os fatores que influenciam a hiperidricidade e menciona estratégias de ventilação."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:26:07.662551+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F216",
       "titulo": "The Synergistic Interaction Between BAP and GA3 Eradicates Hyperhydricity and Enhances Biomass in Solanum tuberosum L. cv. 'Superchola' In Vitro Plantlets",
       "autores": "Jácome Sarchi, G. A.; De la Cruz Sarchi, S. A.; Mina Ortega, J. I.; et al.",
       "ano": 2026,
       "periodico": "Plants (Basel), 15(19), 3071",
       "doi": "10.3390/plants15193071",
       "pmid": "42884935",
       "pmcid": "PMC13666994",
       "url": "https://doi.org/10.3390/plants15193071",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "micropropagacao.dec.micropropagacao.escalonar": [
     {
      "hash": "e20e1d6ff6e0c1b694b7948fd67e9794d469b33a41b69630f1cf69930c13b4d0",
      "afirmacao_id": "micropropagacao.dec.micropropagacao.escalonar",
      "veredito": "sustenta_em_parte",
      "motivo": "O estudo em baunilha (Vanilla planifolia) com BAP 8,86 µM (~2 mg/L) em meio MS mostra que o polimorfismo ISSR aumenta após o 5º subcultivo e a taxa de multiplicação aumenta até o 5º subcultivo; isso se relaciona ao risco de variação somaclonal em 7 subcultivos, mas não aborda hiperidricidade, taxa de 3,23 nem critérios de liberação para batata.",
      "conexao": "A fonte apoia a relação de que subcultivos aumentam variação somaclonal, sugerindo que 7 subcultivos podem exceder um limite seguro (baseado no 5º ciclo), o que contraria parcialmente o motivo 'subcultivos dentro dos limites' se o limite for ≤5; não sustenta a decisão de liberar baseada em taxa e hiperidricidade.",
      "trecho": "The ISSR markers revealed an increase in the polymorphism percentage after the fifth culture cycle. The dendrogram showed the formation of two groups. The first group, with less genetic variability, is the donor plant and subcultures 1-5; the second group has greater genetic distance and is formed by subcultures 6-10.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "10 ciclos de subcultivo",
       "especie": "Vanilla planifolia",
       "condicoes": "segmentos nodais 2 cm, 45 dias por ciclo, marcadores ISSR",
       "substrato": "MS com 8,86 µM BAP"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Vanilla planifolia",
        "experimento": "Solanum tuberosum"
       },
       {
        "campo": "substrato",
        "fonte": "MS com 8,86 µM BAP (~2 mg/L), gelificante não especificado",
        "experimento": "MS, ágar 6-8 g/L, sacarose 20-30 g/L, regulador 0,5-2 mg/L"
       },
       {
        "campo": "faixa",
        "fonte": "1-10 subcultivos, aumento de polimorfismo após 5º",
        "experimento": "subcultivos 7"
       },
       {
        "campo": "condicoes",
        "fonte": "avaliação de variação somaclonal por ISSR",
        "experimento": "decisão de liberar protocolo para produção"
       }
      ],
      "relacoes": [
       {
        "id": "subcultivos-somaclonal",
        "aplica": "sim",
        "porque": "A relação se aplica pois o experimento realiza 7 subcultivos (≥6) e as fontes S3 e S5 mostram que o número de subcultivos correlaciona-se com aumento de variação somaclonal em diferentes espécies, indicando risco potencial para fidelidade genética em mudas para venda."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:28:23.532015+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F227",
       "titulo": "Evaluation of in vitro shoot multiplication and ISSR marker based assessment of somaclonal variants at different subcultures of vanilla (Vanilla planifolia Jacks)",
       "autores": "Pastelín Solano, M. C.; Salinas Ruíz, J.; González Arnao, M. T.; et al.",
       "ano": 2019,
       "periodico": "Physiology and Molecular Biology of Plants, 25(2), 561-567",
       "doi": "10.1007/s12298-019-00645-9",
       "pmid": "30956436",
       "pmcid": "PMC6419708",
       "url": "https://doi.org/10.1007/s12298-019-00645-9",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "fc88e711fc23c0247c755566999725ee0ef6482fbfca8b26f27dbc1cd6a30bdc",
      "afirmacao_id": "micropropagacao.dec.micropropagacao.escalonar",
      "veredito": "nao_sustenta",
      "motivo": "O artigo trata de diretrizes para citometria de fluxo em plantas, sem abordar micropropagação, hiperidricidade, taxa de multiplicação ou limites de subcultivos para liberação de protocolo.",
      "conexao": "A fonte não se conecta à decisão de liberar protocolo de micropropagação de batata; é irrelevante para a afirmação.",
      "trecho": "Flow cytometry (FCM) is currently the most widely-used method to establish nuclear DNA content in plants.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "não aplicável",
       "especie": "plantas em geral",
       "condicoes": "revisão de boas práticas em citometria de fluxo",
       "substrato": "não aplicável"
      },
      "divergencias": [
       {
        "campo": "finalidade",
        "fonte": "diretrizes de citometria de fluxo",
        "experimento": "liberar protocolo de micropropagação para mudas de batata"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:28:22.868062+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F59",
       "titulo": "Application-based guidelines for best practices in plant flow cytometry",
       "autores": "Sliwinska, E.; Loureiro, J.; Leitch, I. J.; et al.",
       "ano": 2021,
       "periodico": "Cytometry Part A, 101(9), 749-781",
       "doi": "10.1002/cyto.a.24499",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1002/cyto.a.24499",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "201c81aac3f5519aaea0e71251264b0256bbd7e2f436e177a687e47f80a2b3a2",
      "afirmacao_id": "micropropagacao.dec.micropropagacao.escalonar",
      "veredito": "fora_de_contexto",
      "motivo": "O estudo avalia acúmulo de mutações somáticas em Cannabis após 6-11 subcultivos, espécie e sistema de regulação diferentes da batata (Solanum tuberosum) em MS com ágar; os resultados não se transferem diretamente para a decisão de liberar protocolo de micropropagação de batata.",
      "conexao": "A fonte ilustra o princípio geral de que subcultivos sucessivos aumentam variação somaclonal, mas não fornece critérios para liberação de protocolo de batata nem dados de hiperidricidade ou taxa de multiplicação.",
      "trecho": "The analysis revealed a correlation between the number of subcultures and the frequency of these mutations, revealing that genetic changes accumulate over successive subcultures despite clones sharing the same chronological age.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "6-11 subcultivos",
       "especie": "Cannabis",
       "condicoes": "genotyping-by-sequencing, 70 clones",
       "substrato": "não especificado no resumo"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Cannabis",
        "experimento": "Solanum tuberosum"
       },
       {
        "campo": "substrato",
        "fonte": "não especificado no resumo",
        "experimento": "MS com ágar 6-8 g/L, sacarose 20-30 g/L"
       },
       {
        "campo": "faixa",
        "fonte": "6-11 subcultivos",
        "experimento": "subcultivos 7 (≥6)"
       },
       {
        "campo": "condicoes",
        "fonte": "análise de mutações por sequenciamento",
        "experimento": "micropropagação para mudas de venda, vedado"
       }
      ],
      "relacoes": [
       {
        "id": "subcultivos-somaclonal",
        "aplica": "sim",
        "porque": "A relação se aplica pois o experimento realiza 7 subcultivos (≥6) e as fontes S3 e S5 mostram que o número de subcultivos correlaciona-se com aumento de variação somaclonal em diferentes espécies, indicando risco potencial para fidelidade genética em mudas para venda."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:28:22.175143+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F226",
       "titulo": "Somatic Mutation Accumulations in Micropropagated Cannabis Are Proportional to the Number of Subcultures",
       "autores": "Adamek, K.; Jones, A. M. P.; Torkamaneh, D.",
       "ano": 2024,
       "periodico": "Plants (Basel), 13(14), 1910",
       "doi": "10.3390/plants13141910",
       "pmid": "39065436",
       "pmcid": "PMC11279941",
       "url": "https://doi.org/10.3390/plants13141910",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "micropropagacao.dec.micropropagacao.troca-gasosa": [
     {
      "hash": "88ff2ec92254db80e793b018930a62a217ef0b8c8274b823fcdbee666182e1fb",
      "afirmacao_id": "micropropagacao.dec.micropropagacao.troca-gasosa",
      "veredito": "sustenta_em_parte",
      "motivo": "O estudo demonstra que ventilação ativa (filtros microporosos com ventiladores) melhora parâmetros estomáticos, reduz alta umidade relativa e aumenta crescimento em porta-enxertos de pistache, apoiando o princípio de que troca gasosa reduz defeitos associados à hiperidricidade; porém, a espécie, o sistema de ventilação ativa e a ausência de medida direta de hiperidricidade limitam a extrapolação para batata com tampas passivas.",
      "conexao": "A fonte fornece evidência mecânica de que ventilação melhora função estomática e reduz alta UR, fatores ligados à hiperidricidade, mas não testa diretamente hiperidricidade em batata nem tampas passivas.",
      "trecho": "Several researches have provided evidence that micropropagated shoots grown in jars with high RH have shown many abnormalities, such as stomata malfunctioning with wide pore aperture [12, 13]. It has also been demonstrated that exposing the vessels to high RH conditions can induce stomatal defects [14]. Based on our results, the highest stomatal density, stomatal index, and epidermal cell density were obtained in tissue-cultured unventilated plants. Furthermore, the current study results revealed that with ventilation stomata cell parameters showed more similarity to GP, and there was no significant difference between FV plants and greenhouse ones. … In close vessel condition, control condition with no ventilation, low evapo-transpiration rate would result in less plant ability to produce abscisic acid (ABA) phytohormone, leading to less growth and photosynthetic ability of control plants in comparison with ventilated plants. Moreover, because of high RH in closed in vitro vessels (more than 95%), the in vitro plants have never been exposed to evapo-transpiration condition to induce s...",
      "trecho_origem": "passagem",
      "trecho_verificado": true,
      "secao": "Discussion",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "sacarose 0-30 g/L",
       "especie": "Pistacia vera (porta-enxertos Qazvini e UCB1)",
       "condicoes": "sistemas de ventilação ativa (FV, HV, NV) com microfiltros de polipropileno 50 µm, ventiladores, container de ar com UV, câmara 25±2°C, 16/8h luz/escuro",
       "substrato": "MS com sacarose 0, 10, 15, 30 g/L, ágar/agarose"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Pistacia vera",
        "experimento": "Solanum tuberosum"
       },
       {
        "campo": "sistema_ventilacao",
        "fonte": "ventilação ativa com ventiladores e microfiltros (FV/HV)",
        "experimento": "tampa com membrana passiva"
       },
       {
        "campo": "variavel_resposta",
        "fonte": "parâmetros estomáticos, crescimento de raiz, fluorescência, não hiperidricidade direta",
        "experimento": "hiperidricidade (vitrificação)"
       }
      ],
      "relacoes": [
       {
        "id": "vedacao-hiperidricidade",
        "aplica": "sim",
        "porque": "S6 mostra que alta troca gasosa (ventilação) reverte hiperidricidade em Gypsophila, e S7 demonstra que ventilação reduz alta UR e melhora função estomática em pistache, apoiando o princípio geral de que ventilação reduz hiperidricidade; a condição 'vedação do frasco: vedado' corresponde ao sistema atual selado, então adicionar ventilação prevê redução de hiperidricidade."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:30:41.209303+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F219",
       "titulo": "How photoautotrophy, photomixotrophy, and ventilation affect the stomata and fluorescence emission of pistachios rootstock?",
       "autores": "Meimand, M. J. M.; Shamshiri, M. H.; Malekzadeh, K.; Dehghani, M. R.",
       "ano": 2021,
       "periodico": "Open Life Sciences, 16(1), 1151-1163",
       "doi": "10.1515/biol-2021-0115",
       "pmid": "34722887",
       "pmcid": "PMC8542649",
       "url": "https://doi.org/10.1515/biol-2021-0115",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "4aeb6e6ebd65de9745d73ea6df3727c1fe983bdfce57403dcc24f65de933a094",
      "afirmacao_id": "micropropagacao.dec.micropropagacao.troca-gasosa",
      "veredito": "nao_sustenta",
      "motivo": "O estudo avalia interação hormonal (BAP/GA3) para erradicar hiperidricidade em batata, mas não testa nem menciona ventilação dos frascos; as condições de incubação descrevem frascos vedados padrão, não fornecendo evidência para uso de tampas ventiladas.",
      "conexao": "A fonte demonstra que equilíbrio hormonal pode eliminar hiperidricidade em batata, mas não autoriza a mudança ambiental para tampas com membrana.",
      "trecho": null,
      "trecho_origem": "passagem",
      "trecho_verificado": false,
      "secao": "4.4. Incubation Conditions and Morphophysiological Assessments",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "BAP 0,5-2 mg/L, GA3 0-0,25 mg/L",
       "especie": "Solanum tuberosum cv. Superchola",
       "condicoes": "câmara de crescimento 20-22°C, 16/8h luz/escuro, PPFD 35-45 µmol m-2 s-1, frascos vedados (implícito)",
       "substrato": "MS com BAP 0,5-2 mg/L, GA3 0-0,25 mg/L, ágar (concentração não especificada no trecho), sacarose (não especificada)"
      },
      "divergencias": [
       {
        "campo": "intervencao_testada",
        "fonte": "apenas manipulação hormonal (BAP/GA3), sem teste de ventilação",
        "experimento": "tampa com membrana de ventilação"
       }
      ],
      "relacoes": [
       {
        "id": "citocinina-hiperidricidade",
        "aplica": "sim",
        "porque": "S1 mostra que BAP moderado (1,0 mg/L) sem GA3 induz hiperidricidade severa (71,2%) em batata, e S5 lista altas concentrações de citocinina como fator indutor de hiperidricidade; a condição 'o tratamento com mais brotos vitrifica: sim' alinha-se ao contexto onde alto BAP aumenta hiperidricidade."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:30:40.552076+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F216",
       "titulo": "The Synergistic Interaction Between BAP and GA3 Eradicates Hyperhydricity and Enhances Biomass in Solanum tuberosum L. cv. 'Superchola' In Vitro Plantlets",
       "autores": "Jácome Sarchi, G. A.; De la Cruz Sarchi, S. A.; Mina Ortega, J. I.; et al.",
       "ano": 2026,
       "periodico": "Plants (Basel), 15(19), 3071",
       "doi": "10.3390/plants15193071",
       "pmid": "42884935",
       "pmcid": "PMC13666994",
       "url": "https://doi.org/10.3390/plants15193071",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "07ecdada21fe2f82bb276584c1048598f5e053be1f1a3379701b53268783a035",
      "afirmacao_id": "micropropagacao.dec.micropropagacao.troca-gasosa",
      "veredito": "sustenta_em_parte",
      "motivo": "O estudo mostra que caixas Magenta com alta taxa de troca gasosa (62,87 trocas/dia), combinadas com modificações no meio (paclobutrazol, ágar 9 g/L), reverteram hiperidricidade em Gypsophila, atribuindo a melhora à boa ventilação; porém, a espécie, o sistema de ventilação ativa e os aditivos no meio diferem do contexto de batata com tampas passivas.",
      "conexao": "A fonte apoia que maior troca gasosa pode reverter hiperidricidade, mas as condições específicas (espécie, ventilação ativa, aditivos) limitam a transferência direta para batata com tampas ventiladas.",
      "trecho": null,
      "trecho_origem": "resumo",
      "trecho_verificado": false,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "gas exchange 62.87/day",
       "especie": "Gypsophila paniculata",
       "condicoes": "Magenta boxes com ventilação ativa, densidade de luz 60 µmol m-2 s-1",
       "substrato": "MS com 30 g/L sacarose, 6 g/L ágar (hiperidrico) e depois 9 g/L ágar, paclobutrazol 2 mg/L"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Gypsophila paniculata",
        "experimento": "Solanum tuberosum"
       },
       {
        "campo": "sistema_ventilacao",
        "fonte": "Magenta boxes com taxa de troca gasosa ativa de 62.87/day",
        "experimento": "tampa com membrana passiva"
       },
       {
        "campo": "meio",
        "fonte": "MS com paclobutrazol 2 mg/L, ágar 9 g/L, nitrato de potássio e amônio em concentração total",
        "experimento": "MS com BAP 0,5-2 mg/L, ágar 6-8 g/L"
       }
      ],
      "relacoes": [
       {
        "id": "vedacao-hiperidricidade",
        "aplica": "sim",
        "porque": "S6 mostra que alta troca gasosa (ventilação) reverte hiperidricidade em Gypsophila, e S7 demonstra que ventilação reduz alta UR e melhora função estomática em pistache, apoiando o princípio geral de que ventilação reduz hiperidricidade; a condição 'vedação do frasco: vedado' corresponde ao sistema atual selado, então adicionar ventilação prevê redução de hiperidricidade."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:30:39.915545+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F121",
       "titulo": "Optimizing Medium Composition and Environmental Culture Condition Enhances Antioxidant Enzymes, Recovers Gypsophila paniculata L. Hyperhydric Shoots and Improves Rooting In Vitro",
       "autores": "Mohamed, S. M.; El-Mahrouk, M. E.; El-Banna, A. N.; et al.",
       "ano": 2023,
       "periodico": "Plants (Basel), 12(2), 306",
       "doi": "10.3390/plants12020306",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.3390/plants12020306",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "e6c38565f9cf3c95e192ad7f962257517d668651e1c3b07c31ee579b69e331de",
      "afirmacao_id": "micropropagacao.dec.micropropagacao.troca-gasosa",
      "veredito": "nao_sustenta",
      "motivo": "A revisão lista ventilação como fator que influencia hiperidricidade, mas os trechos fornecidos não apresentam evidência de que aumentar a ventilação reduza a hiperidricidade; as medidas preventivas citadas são redução de citocinina e manipuladores de etileno, não ventilação.",
      "conexao": "A fonte reconhece ventilação como fator, mas não autoriza concluir que tampas com membrana reduzirão a hiperidricidade neste sistema de batata.",
      "trecho": "First, we summarize the factors of in vitro hyperhydricity, including gelling agents, growth regulators, vessel ventilation and gas exchange, light, and osmotic conditions. … The addition of thidiazuron (TDZ) decreases the frequency of hyperhydricity. As a result, reducing the level of cytokinins in the medium could be an additional method for lowering hyperhydricity. Several recovery strategies were followed using ethylene absorbers, ethylene biosynthesis inhibitors, and free radical scavengers on explants.",
      "trecho_origem": "passagem",
      "trecho_verificado": true,
      "secao": "Abstract e 7. Preventive Measures for Hyperhydricity",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "variadas",
       "especie": "revisão de múltiplas espécies",
       "condicoes": "revisão bibliográfica",
       "substrato": "variados"
      },
      "divergencias": [
       {
        "campo": "intervencao",
        "fonte": "revisão não testou ventilação como medida preventiva; medidas preventivas citadas são redução de citocinina e manipulado",
        "experimento": "tampa com membrana de ventilação"
       }
      ],
      "relacoes": [
       {
        "id": "citocinina-hiperidricidade",
        "aplica": "sim",
        "porque": "S1 mostra que BAP moderado (1,0 mg/L) sem GA3 induz hiperidricidade severa (71,2%) em batata, e S5 lista altas concentrações de citocinina como fator indutor de hiperidricidade; a condição 'o tratamento com mais brotos vitrifica: sim' alinha-se ao contexto onde alto BAP aumenta hiperidricidade."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:30:39.253007+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F217",
       "titulo": "Hyperhydricity Syndrome in In Vitro Plants: Mechanisms, Physiology, and Control",
       "autores": "Barua, R.; Igamberdiev, A. U.; Debnath, S. C.",
       "ano": 2025,
       "periodico": "Plants (Basel), 14(24), 3721",
       "doi": "10.3390/plants14243721",
       "pmid": "41470605",
       "pmcid": "PMC12736854",
       "url": "https://doi.org/10.3390/plants14243721",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "micropropagacao.dec.micropropagacao.gelificante": [
     {
      "hash": "265edd7b5adb37bf69029e52452d99a85053ea0535dd4e642a670235841a6aee",
      "afirmacao_id": "micropropagacao.dec.micropropagacao.gelificante",
      "veredito": "sustenta_em_parte",
      "motivo": "(Trecho não confirmado no texto da fonte.) A revisão lista explicitamente alterar a concentração de ágar e modificar a razão NH4+/NO3- como estratégias para reduzir hiperidricidade, aplicáveis a plantas in vitro incluindo batata.",
      "conexao": "Apoia diretamente as duas ações propostas na decisão: aumentar ágar (ou trocar gelificante) e testar meio com amônio reduzido.",
      "trecho": null,
      "trecho_origem": "passagem",
      "trecho_verificado": false,
      "secao": "7. Preventive Measures for Hyperhydricity",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "diversas (revisão, inclui batata)",
       "condicoes": "cultivo in vitro",
       "substrato": "variados"
      },
      "divergencias": [
       {
        "campo": "especificidade",
        "fonte": "revisão geral sem detalhes de concentração ótima para batata",
        "experimento": "batata, MS, ágar 6-8 g/L, vedado"
       }
      ],
      "relacoes": [
       {
        "id": "citocinina-hiperidricidade",
        "aplica": "sim",
        "porque": "Fontes S6, S1 e S5 confirmam que altas doses de citocinina (BAP) aumentam hiperidricidade, especialmente em frascos vedados; o experimento usa BAP até 2 mg/L e frascos vedados, condição em que a relação se aplica."
       },
       {
        "id": "vedacao-hiperidricidade",
        "aplica": "sim",
        "porque": "S6 e S5 indicam que vedação acumula umidade e etileno, promovendo hiperidricidade; o experimento usa frascos vedados, então a relação se aplica e a ventilação a reduziria."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:33:02.072468+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F217",
       "titulo": "Hyperhydricity Syndrome in In Vitro Plants: Mechanisms, Physiology, and Control",
       "autores": "Barua, R.; Igamberdiev, A. U.; Debnath, S. C.",
       "ano": 2025,
       "periodico": "Plants (Basel), 14(24), 3721",
       "doi": "10.3390/plants14243721",
       "pmid": "41470605",
       "pmcid": "PMC12736854",
       "url": "https://doi.org/10.3390/plants14243721",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "467679f1c9a08458f7a70c7df968279d6d38611ec04285dd2f615916ed1ed9c5",
      "afirmacao_id": "micropropagacao.dec.micropropagacao.gelificante",
      "veredito": "nao_sustenta",
      "motivo": "O estudo testa interação BAP/GA3 em batata e mostra que equilíbrio hormonal elimina hiperidricidade, mas não avalia concentração de ágar nem redução de amônio.",
      "conexao": "Confirma que hiperidricidade ocorre em micropropagação de batata por supersaturação de citocinina, mas não apoia a decisão de trocar ágar ou amônio.",
      "trecho": "The synergistic calibration of high cytokinin levels (2.0 mg/L BAP) with low-dose gibberellins (0.1 mg/L GA3) establishes an optimal morphogenic environment. This specific interaction not only ensures a highly competitive multiplication rate but also maximizes dry biomass accumulation and completely eradicates vitrification.",
      "trecho_origem": "passagem",
      "trecho_verificado": true,
      "secao": "5. Conclusions",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "BAP 0,5-2,0 mg/L; GA3 0-0,25 mg/L",
       "especie": "Solanum tuberosum cv. Superchola",
       "condicoes": "28 dias, delineamento fatorial 3x3",
       "substrato": "MS"
      },
      "divergencias": [
       {
        "campo": "intervencao",
        "fonte": "ajuste hormonal BAP/GA3",
        "experimento": "aumentar ágar e reduzir amônio"
       },
       {
        "campo": "gelificante",
        "fonte": "não especificado",
        "experimento": "ágar 6-8 g/L"
       }
      ],
      "relacoes": [
       {
        "id": "citocinina-hiperidricidade",
        "aplica": "sim",
        "porque": "Fontes S6, S1 e S5 confirmam que altas doses de citocinina (BAP) aumentam hiperidricidade, especialmente em frascos vedados; o experimento usa BAP até 2 mg/L e frascos vedados, condição em que a relação se aplica."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:33:01.388727+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F216",
       "titulo": "The Synergistic Interaction Between BAP and GA3 Eradicates Hyperhydricity and Enhances Biomass in Solanum tuberosum L. cv. 'Superchola' In Vitro Plantlets",
       "autores": "Jácome Sarchi, G. A.; De la Cruz Sarchi, S. A.; Mina Ortega, J. I.; et al.",
       "ano": 2026,
       "periodico": "Plants (Basel), 15(19), 3071",
       "doi": "10.3390/plants15193071",
       "pmid": "42884935",
       "pmcid": "PMC13666994",
       "url": "https://doi.org/10.3390/plants15193071",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "14ec09dbb357080eb01d2d9ac7fd4e3a75bf0cc9870b2a4b5986dd182f351f9f",
      "afirmacao_id": "micropropagacao.dec.micropropagacao.gelificante",
      "veredito": "sustenta_em_parte",
      "motivo": "O resumo mostra que maior concentração de ágar (0,8% vs 0,4%) e modificação de NH4NO3/KNO3 reduziram hiperidricidade em Salvia, mas a espécie e condições diferem do experimento com batata.",
      "conexao": "Fornece evidência de que ambos os fatores (ágar e nitrogênio) afetam hiperidricidade, mas em espécie e faixa de citocinina diferentes.",
      "trecho": "hyperhydricity percentage at decreased (0.4%) and at increased (0.8%) levels of agar were 72.37% and 39.08%, respectively. MS medium modification with NH4NO3 (412 mg/l), KNO3 (475 mg/l) and CaCl2.2H2O (880 mg/l) was found the best medium to reduced hyperhydricity (23.6%).",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "ágar 0,4% vs 0,8%; NH4NO3 412 mg/L, KNO3 475 mg/L",
       "especie": "Salvia santolinifolia",
       "condicoes": "frascos de cultura, 30 dias",
       "substrato": "MS com BA 4 mg/L"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Salvia santolinifolia",
        "experimento": "Solanum tuberosum"
       },
       {
        "campo": "citocinina",
        "fonte": "BA 4 mg/L",
        "experimento": "BAP 0,5-2 mg/L"
       },
       {
        "campo": "tipo_fonte",
        "fonte": "apenas resumo",
        "experimento": "artigo completo"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:33:00.7697+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F221",
       "titulo": "Range of factors in the reduction of hyperhydricity associated with in vitro shoots of Salvia santolinifolia Bioss",
       "autores": "Jan, T.; Gul, S.; Khan, A.; et al.",
       "ano": 2021,
       "periodico": "Brazilian Journal of Biology, 83, e246904",
       "doi": "10.1590/1519-6984.246904",
       "pmid": "34706025",
       "pmcid": null,
       "url": "https://doi.org/10.1590/1519-6984.246904",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "b96cba9158c996009ddb9d30fedcb4a93984f29842aaa5615bc8af7e1d47e65f",
      "afirmacao_id": "micropropagacao.dec.micropropagacao.gelificante",
      "veredito": "sustenta_em_parte",
      "motivo": "A fonte confirma que aumentar a concentração de ágar é medida eficaz para eliminar hiperidricidade em muitas espécies, mas não aborda a redução de amônio como estratégia.",
      "conexao": "Sustenta a parte da decisão sobre aumentar ágar; a parte sobre amônio reduzido não é tratada.",
      "trecho": "Increasing the concentration of agar in the medium is an effective measure for eliminating hyperhydricity in vitro in many species [ 6 , 15 , 19 , 87 ]. But the efficiency of clonal micropropagation can be reduced since the availability of various components of the medium, in particular cytokinins, decreases.",
      "trecho_origem": "texto_completo",
      "trecho_verificado": true,
      "secao": "4.4. Effect of Gelling Agents",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "concentração de ágar aumentada",
       "especie": "diversas (revisão)",
       "condicoes": "cultivo in vitro",
       "substrato": "variados"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "diversas espécies",
        "experimento": "Solanum tuberosum"
       },
       {
        "campo": "meio",
        "fonte": "não especificado",
        "experimento": "MS com ágar 6-8 g/L"
       },
       {
        "campo": "alerta",
        "fonte": "não menciona redução de amônio",
        "experimento": "decisão inclui testar amônio reduzido"
       }
      ],
      "relacoes": [
       {
        "id": "citocinina-hiperidricidade",
        "aplica": "sim",
        "porque": "Fontes S6, S1 e S5 confirmam que altas doses de citocinina (BAP) aumentam hiperidricidade, especialmente em frascos vedados; o experimento usa BAP até 2 mg/L e frascos vedados, condição em que a relação se aplica."
       },
       {
        "id": "vedacao-hiperidricidade",
        "aplica": "sim",
        "porque": "S6 e S5 indicam que vedação acumula umidade e etileno, promovendo hiperidricidade; o experimento usa frascos vedados, então a relação se aplica e a ventilação a reduziria."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:33:00.133995+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F123",
       "titulo": "Hyperhydricity in Plant Tissue Culture",
       "autores": "Polivanova, O. B.; Bedarev, V. A.",
       "ano": 2022,
       "periodico": "Plants (Basel), 11(23), 3313",
       "doi": "10.3390/plants11233313",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.3390/plants11233313",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "micropropagacao.dec.micropropagacao.ga3": [
     {
      "hash": "f6b454e35ea843bc84b6fbcb3c970e2599a06582fb32ed88bb09d98584b00fa1",
      "afirmacao_id": "micropropagacao.dec.micropropagacao.ga3",
      "veredito": "sustenta_em_parte",
      "motivo": "A revisão confirma que altas concentrações de citocininas induzem hiperidricidade e que tratamentos hormonais podem mitigá-la, mas não testou nem relatou a combinação específica de BAP 2,0 mg/L com GA3 0,1 mg/L em batata, nem fornece dados de dose-resposta para essa interação.",
      "conexao": "A fonte apoia o mecanismo geral (citocinina alta → hiperidricidade) que justifica a preocupação do ensaio, mas não autoriza a escolha da dose de GA3 nem garante a erradicação da vitrificação nesse contexto.",
      "trecho": "Several factors induce hyperhydricity, such as the addition of high concentrations of cytokinins [ 22 ], gelrite concentration enhancement, and changes in agar and sucrose concentrations [ 16 , 23 , 24 ]. ... Numerous strategies have been suggested to lessen hyperhydricity, including ... hormone treatments [ 7 , 24 , 27 , 28 , 29 ] to reduce hyperhydricity.",
      "trecho_origem": "passagem",
      "trecho_verificado": true,
      "secao": "1. Introduction",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "não especificado",
       "especie": "diversas (mais de 200 variedades)",
       "condicoes": "revisão de literatura",
       "substrato": "não especificado"
      },
      "divergencias": [
       {
        "campo": "espécie",
        "fonte": "generalista (200+ espécies)",
        "experimento": "Solanum tuberosum"
       },
       {
        "campo": "combinação hormonal",
        "fonte": "não testada",
        "experimento": "BAP 2 mg/L + GA3 0,1 mg/L"
       },
       {
        "campo": "gelificante",
        "fonte": "menciona gelrite e ágar como fatores",
        "experimento": "ágar 6–8 g/L"
       }
      ],
      "relacoes": [
       {
        "id": "citocinina-hiperidricidade",
        "aplica": "sim",
        "porque": "S1 demonstra que BAP 1,0 mg/L sem GA3 causa 71,2% de hiperidricidade, e S6 lista altas concentrações de citocinina como fator indutor; no experimento, o tratamento com mais brotos (alta BAP) vitrifica se não houver GA3, validando a relação."
       },
       {
        "id": "vedacao-hiperidricidade",
        "aplica": "sim",
        "porque": "S6 identifica a ventilação do frasco como fator que reduz hiperidricidade, e o experimento usa frascos vedados, condição que favorece o distúrbio; a relação se aplica, embora a solução proposta seja hormonal (GA3) e não de ventilação."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:35:04.077862+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F217",
       "titulo": "Hyperhydricity Syndrome in In Vitro Plants: Mechanisms, Physiology, and Control",
       "autores": "Barua, R.; Igamberdiev, A. U.; Debnath, S. C.",
       "ano": 2025,
       "periodico": "Plants (Basel), 14(24), 3721",
       "doi": "10.3390/plants14243721",
       "pmid": "41470605",
       "pmcid": "PMC12736854",
       "url": "https://doi.org/10.3390/plants14243721",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "d8f8117823c935ae5e24f960f7a327decf387783a96d7f2411a2aaf3ff5f8f48",
      "afirmacao_id": "micropropagacao.dec.micropropagacao.ga3",
      "veredito": "sustenta",
      "motivo": "O artigo demonstra que a combinação de 2,0 mg/L de BAP com 0,1 mg/L de GA3 em meio MS para Solanum tuberosum 'Superchola' erradica completamente a hiperidricidade (0,0%), enquanto BAP sozinho em doses moderadas causa vitrificação severa (71,2%), validando a decisão de testar GA3 0,1 mg/L com BAP alto.",
      "conexao": "A fonte confirma que o excesso de citocinina sem giberelina vitrifica os brotos e que a adição precisa de GA3 0,1 mg/L na dose alta de BAP suprime a hiperidricidade e mantém alta multiplicação, apoiando diretamente a ação proposta.",
      "trecho": "Conversely, a strict synergistic interaction comprising 2.0 mg/L BAP and 0.1 mg/L GA3 completely eradicated hyperhydricity (0.0%), restricted callogenesis (5.0%), and yielded plantlets with the highest Morphological Vigor Index (81.2% elite classification). ... Notably, the elevation of BAP to 2.0 mg/L, when strictly paired with 0.1 mg/L GA3 (T8), completely eradicated hyperhydricity (0.0%).",
      "trecho_origem": "passagem",
      "trecho_verificado": true,
      "secao": "Abstract e 3.2. Suppression of Physiological Disorders",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "BAP 0,5; 1,0; 2,0 mg/L e GA3 0,0; 0,1; 0,25 mg/L",
       "especie": "Solanum tuberosum L. cv. 'Superchola'",
       "condicoes": "delineamento fatorial 3x3, 28 dias de cultivo",
       "substrato": "meio MS"
      },
      "divergencias": [
       {
        "campo": "cultivar",
        "fonte": "cv. 'Superchola' (Andina)",
        "experimento": "Solanum tuberosum (batata) geral"
       },
       {
        "campo": "gelificante",
        "fonte": "não especificado no trecho",
        "experimento": "ágar 6–8 g/L"
       }
      ],
      "relacoes": [
       {
        "id": "bap-multiplicacao",
        "aplica": "sim",
        "porque": "S1 mostra que a taxa de multiplicação absoluta é maximizada em 1,0 mg/L BAP sem GA3, mas a combinação 2,0 mg/L BAP + 0,1 mg/L GA3 mantém alta multiplicação com vigor morfológico superior, confirmando que a resposta ao BAP muda de sentido conforme a faixa e o equilíbrio com giberelina."
       },
       {
        "id": "citocinina-hiperidricidade",
        "aplica": "sim",
        "porque": "S1 demonstra que BAP 1,0 mg/L sem GA3 causa 71,2% de hiperidricidade, e S6 lista altas concentrações de citocinina como fator indutor; no experimento, o tratamento com mais brotos (alta BAP) vitrifica se não houver GA3, validando a relação."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:35:03.773451+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F216",
       "titulo": "The Synergistic Interaction Between BAP and GA3 Eradicates Hyperhydricity and Enhances Biomass in Solanum tuberosum L. cv. 'Superchola' In Vitro Plantlets",
       "autores": "Jácome Sarchi, G. A.; De la Cruz Sarchi, S. A.; Mina Ortega, J. I.; et al.",
       "ano": 2026,
       "periodico": "Plants (Basel), 15(19), 3071",
       "doi": "10.3390/plants15193071",
       "pmid": "42884935",
       "pmcid": "PMC13666994",
       "url": "https://doi.org/10.3390/plants15193071",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "micropropagacao.rel.bap-multiplicacao": [
     {
      "hash": "93ff1a722212c777d16003b3286e80d13812072bc6f5f1f1e336bf0f90c90f3d",
      "afirmacao_id": "micropropagacao.rel.bap-multiplicacao",
      "veredito": "fora_de_contexto",
      "motivo": "Espécie diferente (Telekia speciosa), citocinina testada como benziladenina (BA) em μM, não BAP em mg/L; embora mostre hiperidricidade em alta concentração, o contexto botânico e de meio não garante transferência para batata.",
      "conexao": "Ilustra o princípio geral de ótimo de citocinina e hiperidricidade, mas não valida a relação específica para Solanum tuberosum nas condições do ensaio.",
      "trecho": "The highest proliferation rate (13.17) was obtained on medium supplemented with 5.0 μM benzyladenine, however, the leaves were hyperhydrated at this concentration of benzyladenine, therefore for shoot multiplication lower (1.0 μM BA) concentration of benzyladenine is suggested.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "BA 1,0–5,0 μM",
       "especie": "Telekia speciosa",
       "condicoes": "teste de citocininas, avaliação de hiperidricidade",
       "substrato": "não especificado no resumo"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Telekia speciosa",
        "experimento": "Solanum tuberosum"
       },
       {
        "campo": "substancia",
        "fonte": "benziladenina (BA)",
        "experimento": "BAP (6-benzilaminopurina)"
       },
       {
        "campo": "unidade_concentracao",
        "fonte": "μM",
        "experimento": "mg/L"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:38:01.112627+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F124",
       "titulo": "In vitro shoot proliferation of Telekia speciosa (Schreb.) Baumg. Induced by different cytokinins",
       "autores": "Csabai, J.; Nagy, Z.; Mándy, A. T.",
       "ano": 2011,
       "periodico": "Acta Biologica Hungarica, 62(4), 453-462",
       "doi": "10.1556/abiol.62.2011.4.10",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1556/ABiol.62.2011.4.10",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "93a2afb49f73649df490a4d85f981e6047d28e09c3e97b006ba3dd80cb54b026",
      "afirmacao_id": "micropropagacao.rel.bap-multiplicacao",
      "veredito": "fora_de_contexto",
      "motivo": "Estudo em porta-enxertos de pessegueiro (Prunus), com BAP 3–5 mg/L, faixa superior à do ensaio (0,5–2 mg/L), e espécie diferente; não há menção a hiperidricidade ou inversão de sentido da taxa.",
      "conexao": "Não se transfere para batata; a fonte mostra efeito genótipo-dependente e sinergia com IBA, mas em condições e espécie distintas.",
      "trecho": "The 6-benzylaminopurine (BAP) concentrations used (3 to 5.0 mg/L) demonstrated similar behavior in terms of in vitro proliferation, with rates of 3.77 to 6.11, 4.33 to 8.88, and 3.33 to 7.44 shoot numbers per explant for the Okinawa, Nemared, and Garnem peach rootstocks, respectively, indicating that the number of shoot proliferations is genotype-dependent.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "BAP 3–5 mg/L",
       "especie": "Prunus persica (Okinawa, Nemared, Garnem)",
       "condicoes": "micropropagação de porta-enxertos, 0,2 mg/L IBA combinado",
       "substrato": "MS"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Prunus spp.",
        "experimento": "Solanum tuberosum"
       },
       {
        "campo": "faixa_BAP",
        "fonte": "3–5 mg/L",
        "experimento": "0,5–2 mg/L"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:38:00.856425+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F213",
       "titulo": "Comprehensive study on in vitro propagation of some imported peach rootstocks: in vitro explant surface sterilization and bud proliferation",
       "autores": "Eliwa, G. I.; El-Dengawy, E. F.; Gawish, M. S.; Yamany, M. M.",
       "ano": 2024,
       "periodico": "Scientific Reports, 14(1), 5586",
       "doi": "10.1038/s41598-024-55685-3",
       "pmid": "38454056",
       "pmcid": "PMC10920619",
       "url": "https://doi.org/10.1038/s41598-024-55685-3",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "409995057251b03995f56d4799d494284900963b907f91b1058dcea1e2a2c5c1",
      "afirmacao_id": "micropropagacao.rel.bap-multiplicacao",
      "veredito": "fora_de_contexto",
      "motivo": "A fonte é um resumo sobre jujuba (Ziziphus jujuba), espécie diferente da batata, e apenas recomenda faixas de concentração sem apresentar dados de curva de resposta ou hiperidricidade.",
      "conexao": "Não se aplica ao ensaio de batata; a fonte não fornece evidência sobre o comportamento da taxa de multiplicação em Solanum tuberosum.",
      "trecho": null,
      "trecho_origem": "resumo",
      "trecho_verificado": false,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "6-BA 0,5–2,5 mg/L",
       "especie": "Ziziphus jujuba Mill.",
       "condicoes": "revisão de literatura, não experimento próprio",
       "substrato": "MS"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Ziziphus jujuba",
        "experimento": "Solanum tuberosum"
       },
       {
        "campo": "tipo_fonte",
        "fonte": "resumo de revisão",
        "experimento": "artigo original com dados"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:38:00.195207+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F212",
       "titulo": "Research Progress on the Application of Plant Growth Regulators in the Rapid Propagation of Jujube by In Vitro Culture",
       "autores": "Yang, B.; Luo, Z.; Zhu, X.; et al.",
       "ano": 2025,
       "periodico": "Plants (Basel), 14(19), 3012",
       "doi": "10.3390/plants14193012",
       "pmid": "41095154",
       "pmcid": "PMC12526198",
       "url": "https://doi.org/10.3390/plants14193012",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "a06cd80753e07c976622819ea089861a943af7b6e098b3391cd0a1c8fd759a6b",
      "afirmacao_id": "micropropagacao.rel.bap-multiplicacao",
      "veredito": "sustenta_em_parte",
      "motivo": "O artigo mostra que em batata (cv. Superchola) BAP 1,0 mg/L maximiza a multiplicação absoluta, mas causa hiperidricidade severa (71,2%) sem GA3; 2,0 mg/L BAP com 0,1 mg/L GA3 elimina a hiperidricidade e mantém alta multiplicação. A afirmação descreve o padrão de BAP sozinho, mas a fonte inclui interação com GA3, o que modula o resultado.",
      "conexao": "A fonte confirma que a taxa de multiplicação responde à dose de BAP com um ótimo e que acima dele há degradação morfológica (hiperidricidade), apoiando a relação, mas alerta que a adição de GA3 altera o padrão.",
      "trecho": "The results demonstrated that while moderate BAP concentrations (1.0 mg/L) maximized the absolute shoot multiplication rate, they simultaneously induced severe hyperhydricity (71.2%) and basal callogenesis (80.0%) when GA3 was deficient. Conversely, a strict synergistic interaction comprising 2.0 mg/L BAP and 0.1 mg/L GA3 completely eradicated hyperhydricity (0.0%), restricted callogenesis (5.0%), and yielded plantlets with the highest Morphological Vigor Index (81.2% elite classification).",
      "trecho_origem": "passagem",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "BAP 0,5, 1,0, 2,0 mg/L; GA3 0, 0,1, 0,25 mg/L",
       "especie": "Solanum tuberosum L. cv. 'Superchola'",
       "condicoes": "28 dias, delineamento fatorial 3x3, segmentos nodais",
       "substrato": "MS"
      },
      "divergencias": [
       {
        "campo": "regulador_adicional",
        "fonte": "BAP combinado com GA3 (0, 0,1, 0,25 mg/L)",
        "experimento": "apenas BAP (0,5–2 mg/L)"
       },
       {
        "campo": "cultivar",
        "fonte": "cv. 'Superchola' (Andino)",
        "experimento": "Solanum tuberosum (genérico)"
       }
      ],
      "relacoes": [
       {
        "id": "bap-multiplicacao",
        "aplica": "sim",
        "porque": "O artigo S6 em batata demonstra que a multiplicação absoluta aumenta com BAP até 1,0 mg/L, mas acompanhada de hiperidricidade severa; sem GA3, doses maiores suprimem a proliferação. Isso confirma que a taxa aproveitável (sem defeitos) tem um ótimo e para de subir, validando a relação no ensaio (BAP 0,5–2 mg/L, sem GA3)."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:37:59.503312+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F216",
       "titulo": "The Synergistic Interaction Between BAP and GA3 Eradicates Hyperhydricity and Enhances Biomass in Solanum tuberosum L. cv. 'Superchola' In Vitro Plantlets",
       "autores": "Jácome Sarchi, G. A.; De la Cruz Sarchi, S. A.; Mina Ortega, J. I.; et al.",
       "ano": 2026,
       "periodico": "Plants (Basel), 15(19), 3071",
       "doi": "10.3390/plants15193071",
       "pmid": "42884935",
       "pmcid": "PMC13666994",
       "url": "https://doi.org/10.3390/plants15193071",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "micropropagacao.rel.citocinina-hiperidricidade": [
     {
      "hash": "ae32a333c118b490a309ae11ca05f58671bb676ae0da5a475ec81c787b1034a2",
      "afirmacao_id": "micropropagacao.rel.citocinina-hiperidricidade",
      "veredito": "fora_de_contexto",
      "motivo": "O estudo foca em Cycladenia humilis var. jonesii, espécie de ambiente árido com fenótipo hiperidrático extremo em frascos não vedados, e discute ventilação e auxina na recuperação, não a relação BAP-hiperidricidade em batata.",
      "conexao": "A fonte menciona que altas concentrações de citocinina no meio são fontes potenciais de estresse hiperidrático, mas em contexto e espécie totalmente diversos, não sustentando a afirmação para o ensaio.",
      "trecho": "Other potential sources of stress resulting in hyperhydricity include high water availability from the medium, as contributed by gel compared with agar, high levels of nitrogen and high concentrations of cytokinin in the medium ( Gaspar et al. , 2000 , 1995 ; Franck et al. , 2004 ; Kevers et al. , 2004 ; Ivanova and Van Staden, 2011 ).",
      "trecho_origem": "texto_completo",
      "trecho_verificado": true,
      "secao": "Discussion",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "não especificada para citocinina",
       "especie": "Cycladenia humilis var. jonesii",
       "condicoes": "cultivo in vitro, ventilação, criopreservação",
       "substrato": "meio MM em recipientes não vedados"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Cycladenia humilis",
        "experimento": "Solanum tuberosum"
       },
       {
        "campo": "vedacao",
        "fonte": "não vedado (unvented) para induzir hiperidricidade",
        "experimento": "vedado"
       },
       {
        "campo": "finalidade",
        "fonte": "conservação ex situ",
        "experimento": "mudas para venda"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:41:12.5556+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F218",
       "titulo": "Tools for the ex situ conservation of the threatened species, Cycladenia humilis var. jonesii",
       "autores": "Pence, V. C.; Finke, L. R.; Chaiken, M. F.",
       "ano": 2017,
       "periodico": "Conservation Physiology, 5(1), cox053",
       "doi": "10.1093/conphys/cox053",
       "pmid": "28959449",
       "pmcid": "PMC5610583",
       "url": "https://doi.org/10.1093/conphys/cox053",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "c03c66cfe5507f7ded8416e93eee19ffb914d6e907ad46cf7165a43a78b73166",
      "afirmacao_id": "micropropagacao.rel.citocinina-hiperidricidade",
      "veredito": "sustenta_em_parte",
      "motivo": "A revisão afirma genericamente que 'adição de altas concentrações de citocininas' induz hiperidricidade e menciona frascos vedados e gelificantes como fatores, mas não apresenta dados primários de Solanum tuberosum nem quantifica o efeito de BAP nas faixas do ensaio.",
      "conexao": "A fonte corrobora o mecanismo geral (citocinina + vedação + gelificante → hiperidricidade), servindo como base teórica, mas não substitui evidência direta no contexto.",
      "trecho": "Several factors induce hyperhydricity, such as the addition of high concentrations of cytokinins [ 22 ], gelrite concentration enhancement, and changes in agar and sucrose concentrations [ 16 , 23 , 24 ]. Increased humidity, temperature, and light intensity can also induce hyperhydricity [ 16 , 23 ].",
      "trecho_origem": "passagem",
      "trecho_verificado": true,
      "secao": "1. Introduction",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "altas concentrações de citocininas (não quantificadas)",
       "especie": "revisão geral (mais de 200 variedades)",
       "condicoes": "revisão de literatura sobre fatores indutores",
       "substrato": "não especificado"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "revisão multi-espécie",
        "experimento": "Solanum tuberosum"
       },
       {
        "campo": "dose_BAP",
        "fonte": "não quantificada",
        "experimento": "0,5-2 mg/L"
       },
       {
        "campo": "gelificante",
        "fonte": "menciona gelrite e mudanças em ágar",
        "experimento": "ágar 6-8 g/L"
       }
      ],
      "relacoes": [
       {
        "id": "citocinina-hiperidricidade",
        "aplica": "sim",
        "porque": "A relação se aplica porque S1 demonstra em Solanum tuberosum que BAP em doses moderadas (1,0 mg/L) induz hiperidricidade severa (71,2%) em ausência de GA3, e que a supersaturação de citocinina em ambientes fechados é gatilho conhecido; S4 corrobora o mecanismo geral de citocininas, vedação e gelificante."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:41:10.79031+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F217",
       "titulo": "Hyperhydricity Syndrome in In Vitro Plants: Mechanisms, Physiology, and Control",
       "autores": "Barua, R.; Igamberdiev, A. U.; Debnath, S. C.",
       "ano": 2025,
       "periodico": "Plants (Basel), 14(24), 3721",
       "doi": "10.3390/plants14243721",
       "pmid": "41470605",
       "pmcid": "PMC12736854",
       "url": "https://doi.org/10.3390/plants14243721",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "4d850e2956b4214b448f9264587cf695fe7e968d7d6fea80d4ae8d5b83222452",
      "afirmacao_id": "micropropagacao.rel.citocinina-hiperidricidade",
      "veredito": "fora_de_contexto",
      "motivo": "O estudo usa Cannabis sativa e meta-Topolin (citocinina distinta de BAP) em meio DKW, não havendo dados sobre BAP em batata; a hiperidricidade observada em 5,0 µM mT não se transfere para o contexto de Solanum tuberosum com BAP.",
      "conexao": "A fonte apenas exemplifica que citocininas em alta dose podem causar hiperidricidade em outra espécie, sem valor probante para o ensaio.",
      "trecho": "Cultures grown on medium containing 5.0 μM meta-Topolin exhibited hyperhydricity, where shoots appeared translucent and pale green in color; were characterized by water-soaked lesions; and leaves appeared curled and brittle in contrast to healthy looking cultures.",
      "trecho_origem": "passagem",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "meta-Topolin 0,5-5,0 µM",
       "especie": "Cannabis sativa L. cv. 'Cherry Soda' e 'Purple'",
       "condicoes": "16-20 semanas, sub-culturas, meristemas apicais",
       "substrato": "DKW medium"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Cannabis sativa",
        "experimento": "Solanum tuberosum"
       },
       {
        "campo": "regulador",
        "fonte": "meta-Topolin",
        "experimento": "BAP"
       },
       {
        "campo": "meio",
        "fonte": "DKW",
        "experimento": "MS"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:41:10.114363+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F214",
       "titulo": "Optimizing Growth Regulator Concentrations for Cannabis sativa L. Micropropagation",
       "autores": "Johnson, G. A.; Jackson, C. L.; Timoteo, A.; et al.",
       "ano": 2025,
       "periodico": "Plants (Basel), 14(16), 2586",
       "doi": "10.3390/plants14162586",
       "pmid": "40872210",
       "pmcid": "PMC12389575",
       "url": "https://doi.org/10.3390/plants14162586",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "f27a0bad102be80e14842699974bde7b0fdedb4ac80440c9f0a7f3744d566ae4",
      "afirmacao_id": "micropropagacao.rel.citocinina-hiperidricidade",
      "veredito": "fora_de_contexto",
      "motivo": "O estudo avalia Salvia santolinifolia, espécie fisiologicamente distinta de Solanum tuberosum, e utiliza BA e 2iP em concentrações e condições de meio não diretamente transferíveis para batata; a resposta de hiperidricidade a citocininas é dependente de genótipo.",
      "conexao": "A fonte ilustra o princípio geral de que citocininas podem induzir hiperidricidade, mas não autoriza conclusão sobre BAP em batata nas condições do ensaio.",
      "trecho": "In the tissue cultures of S. santolinifolia BA and 2iP induced severe hyperhydricity, when other factors i.e. culture vessels magnitude and a suitable concentration of agar, ammonium nitrate (NH4NO3), potassium nitrate (KNO3) & calcium chloride (CaCl2.2H2O) were not optimized.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "BA 4.0 mg/L para indução de calo; 2iP 1.0-1.5 mg/L para avaliação de hiperidricidade",
       "especie": "Salvia santolinifolia",
       "condicoes": "30 dias de cultura, volume de frascos e concentração de ágar variados",
       "substrato": "MS medium"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Salvia santolinifolia",
        "experimento": "Solanum tuberosum"
       },
       {
        "campo": "citocininas",
        "fonte": "BA 4,0 mg/L e 2iP 1,0-1,5 mg/L",
        "experimento": "BAP 0,5-2 mg/L"
       },
       {
        "campo": "meio",
        "fonte": "MS modificado com NH4NO3, KNO3, CaCl2 variados",
        "experimento": "MS com sacarose 20-30 g/L, ágar 6-8 g/L"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:41:09.468181+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F221",
       "titulo": "Range of factors in the reduction of hyperhydricity associated with in vitro shoots of Salvia santolinifolia Bioss",
       "autores": "Jan, T.; Gul, S.; Khan, A.; et al.",
       "ano": 2021,
       "periodico": "Brazilian Journal of Biology, 83, e246904",
       "doi": "10.1590/1519-6984.246904",
       "pmid": "34706025",
       "pmcid": null,
       "url": "https://doi.org/10.1590/1519-6984.246904",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "7fd294a94df08944f3384c9d242d1f76c4275e3b966e67aa1d5eefbd014c11f6",
      "afirmacao_id": "micropropagacao.rel.citocinina-hiperidricidade",
      "veredito": "sustenta",
      "motivo": "O artigo demonstra que concentrações moderadas de BAP (1,0 mg/L) induzem hiperidricidade severa (71,2%) em Solanum tuberosum cv. Superchola quando GA3 está ausente, e que a supersaturação de citocinina em ambientes fechados gatilha o distúrbio, confirmando a relação no contexto de micropropagação de batata em frascos vedados.",
      "conexao": "A fonte valida que BAP em doses altas aumenta a hiperidricidade em batata, e que o efeito é exacerbado em recipientes fechados, apoiando a decisão de que o tratamento com mais brotos vitrifica.",
      "trecho": "Hyperhydricity is a severe physiological disorder driven by oxidative stress, impaired stomatal function, and excessive water retention, frequently triggered by cytokinin oversaturation in closed environments",
      "trecho_origem": "passagem",
      "trecho_verificado": true,
      "secao": "3.2. Suppression of Physiological Disorders",
      "contexto": {
       "meio": "MS",
       "especie": "Solanum tuberosum (batata)",
       "vedacao": "vedado",
       "faixaDose": "0,5–2 mg/L",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "micropropagacao",
       "faixaSacarose": "20–30 g/L",
       "faixaGelificante": "6–8 g/L"
      },
      "contexto_fonte": {
       "faixa": "BAP 0.5, 1.0, 2.0 mg/L; GA3 0.0, 0.1, 0.25 mg/L",
       "especie": "Solanum tuberosum L. cv. 'Superchola'",
       "condicoes": "28 days, completely randomized 3x3 factorial design, nodal segments",
       "substrato": "MS medium"
      },
      "divergencias": [
       {
        "campo": "regulador_adicional",
        "fonte": "inclui GA3 como fator (0, 0.1, 0.25 mg/L)",
        "experimento": "não utiliza GA3"
       },
       {
        "campo": "cultivar",
        "fonte": "cv. 'Superchola' (Andino)",
        "experimento": "Solanum tuberosum (genérico)"
       },
       {
        "campo": "gelificante",
        "fonte": "não especificado (presume-se ágar padrão)",
        "experimento": "ágar 6-8 g/L"
       }
      ],
      "relacoes": [
       {
        "id": "citocinina-hiperidricidade",
        "aplica": "sim",
        "porque": "A relação se aplica porque S1 demonstra em Solanum tuberosum que BAP em doses moderadas (1,0 mg/L) induz hiperidricidade severa (71,2%) em ausência de GA3, e que a supersaturação de citocinina em ambientes fechados é gatilho conhecido; S4 corrobora o mecanismo geral de citocininas, vedação e gelificante."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:41:08.805805+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F216",
       "titulo": "The Synergistic Interaction Between BAP and GA3 Eradicates Hyperhydricity and Enhances Biomass in Solanum tuberosum L. cv. 'Superchola' In Vitro Plantlets",
       "autores": "Jácome Sarchi, G. A.; De la Cruz Sarchi, S. A.; Mina Ortega, J. I.; et al.",
       "ano": 2026,
       "periodico": "Plants (Basel), 15(19), 3071",
       "doi": "10.3390/plants15193071",
       "pmid": "42884935",
       "pmcid": "PMC13666994",
       "url": "https://doi.org/10.3390/plants15193071",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ]
   }
  },
  {
   "procedimento": "cim",
   "titulo": "Concentração inibitória mínima · Escherichia coli",
   "contexto": {
    "procedimento": "cim",
    "especie": "Escherichia coli",
    "finalidade": "sensibilidade do isolado",
    "meio": "Mueller-Hinton ajustado em cátions",
    "agente": "gentamicina",
    "faixaInoculo": "2–8 × 10⁵ UFC/mL",
    "faixaTemperatura": "34–36 °C",
    "faixaPh": "7,2–7,4"
   },
   "porAfirmacao": {
    "cim.int.cim": [
     {
      "hash": "1a9a2b8ea3d56ad5408e2ba1d560955387db5c0491ec17f202de0ac060e64928",
      "afirmacao_id": "cim.int.cim",
      "veredito": "sustenta_em_parte",
      "motivo": "O resumo define explicitamente CIM como \"a menor concentração de um antibiótico que inibirá seu crescimento\" e menciona a necessidade de seguir padrões NCCLS/CLSI para meio, temperatura, inóculo e controle de qualidade, o que corrobora o critério usado; porém, não fornece faixa de CIM para gentamicina em E. coli para avaliar a plausibilidade de 8 μg/mL.",
      "conexao": "A fonte valida a definição operacional de CIM (\"menor concentração sem crescimento visível\") e a padronização das condições (meio Mueller-Hinton, inóculo 2–8×10^5, temperatura 34–36 °C), suportando a metodologia do experimento.",
      "trecho": "The minimum inhibitory concentration (MIC) of an organism is the lowest concentration of an antibiotic that will inhibit its growth.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "inóculo padronizado NCCLS",
       "especie": "não especificada (visão geral)",
       "condicoes": "meio padrão, temperatura e atmosfera de incubação, parâmetros de controle de qualidade",
       "substrato": "caldo, ágar, tira de gradiente (E-test)"
      },
      "divergencias": [
       {
        "campo": "agente",
        "fonte": "não especificado",
        "experimento": "gentamicina"
       },
       {
        "campo": "especie",
        "fonte": "não especificada",
        "experimento": "Escherichia coli"
       },
       {
        "campo": "valor_CIM",
        "fonte": "não informado",
        "experimento": "8 μg/mL"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:43:07.323033+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F104",
       "titulo": "Antibiotic Susceptibility and Resistance Testing: An Overview",
       "autores": "Smaill, F.",
       "ano": 2000,
       "periodico": "Canadian Journal of Gastroenterology and Hepatology, 14(10), 871-875",
       "doi": "10.1155/2000/382415",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1155/2000/382415",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "eb9e40e460cedb1a54ac476179c42a35cb6ec188e5cc935e7b27eab767bf1a18",
      "afirmacao_id": "cim.int.cim",
      "veredito": "nao_sustenta",
      "motivo": "O resumo discute o processo de estabelecimento e revisão de breakpoints clínicos (integração de distribuição wild-type, PK/PD, desfecho clínico), não o critério laboratorial de leitura de CIM (menor concentração sem crescimento visível).",
      "conexao": "A fonte aborda a etapa posterior à determinação da CIM (definição de pontos de corte), não o método ou critério de obtenção do valor de 8 μg/mL.",
      "trecho": null,
      "trecho_origem": "resumo",
      "trecho_verificado": false,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "não especificada",
       "condicoes": "estabelecimento/revisão de breakpoints clínicos",
       "substrato": "não especificado"
      },
      "divergencias": [
       {
        "campo": "finalidade",
        "fonte": "definição de breakpoints clínicos",
        "experimento": "leitura de CIM (critério visual)"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:43:06.641207+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F280",
       "titulo": "Setting and revising antibacterial susceptibility breakpoints.",
       "autores": "Turnidge, J.; Paterson, D.L.",
       "ano": 2007,
       "periodico": "Clinical Microbiology Reviews, 20(3), 391-408",
       "doi": "10.1128/cmr.00047-06",
       "pmid": "17630331",
       "pmcid": "PMC1932754",
       "url": "https://doi.org/10.1128/CMR.00047-06",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "002573db5f15402d5f5fda62939ea26026c49b83d6ba1d1727e04e96b6c8c917",
      "afirmacao_id": "cim.int.cim",
      "veredito": "fora_de_contexto",
      "motivo": "O estudo analisa erros de interpretação em difusão em disco e o impacto da categoria \"intermediário\" em breakpoints, não a determinação de CIM por microdiluição nem o critério de menor concentração sem crescimento.",
      "conexao": "A fonte trata de categorização clínica (S/I/R) e precisão de halos, não da definição ou leitura de CIM em caldo.",
      "trecho": "The rate of major errors (ME) and very major errors (vME) is dependent on: (i) the precision/standard deviation (σ) of the antibiotic susceptibility testing (AST) method...",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "não aplicável",
       "especie": "10.341 isolados clínicos não duplicados",
       "condicoes": "diretrizes EUCAST/CLSI, categorias de interpretação",
       "substrato": "difusão em disco"
      },
      "divergencias": [
       {
        "campo": "procedimento",
        "fonte": "difusão em disco",
        "experimento": "CIM (microdiluição/caldo)"
       },
       {
        "campo": "finalidade",
        "fonte": "análise de erros de categorização S/I/R",
        "experimento": "definição de CIM (menor conc. sem crescimento)"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:43:06.024174+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F105",
       "titulo": "The critical influence of the intermediate category on interpretation errors in revised EUCAST and CLSI antimicrobial susceptibility testing guidelines",
       "autores": "Hombach, M.; Böttger, E. C.; Roos, M.; et al.",
       "ano": 2012,
       "periodico": "Clinical Microbiology and Infection, 19(2), E59-E71",
       "doi": "10.1111/1469-0691.12090",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1111/1469-0691.12090",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "737c24fdcef336a614fa4a4dacf5708eda45e02eef807b014c96c935ca68f838",
      "afirmacao_id": "cim.int.cim",
      "veredito": "fora_de_contexto",
      "motivo": "O artigo compara minociclina e tetraciclina contra patógenos Gram-positivos (S. aureus, estreptococos), enquanto o experimento usa gentamicina contra E. coli (Gram-negativo).",
      "conexao": "A fonte não oferece evidência para CIM de aminoglicosídeos em bacilos Gram-negativos.",
      "trecho": "We have assessed the impact of these differences for tetracycline HCL and minocycline when tested against contemporary Gram-positive pathogens.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "Staphylococcus aureus, Streptococcus pneumoniae, S. pyogenes, S. agalactiae",
       "condicoes": "programa SENTRY 2011, breakpoints CLSI/EUCAST",
       "substrato": "método de referência (M07-A9)"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Gram-positivos (S. aureus, estreptococos)",
        "experimento": "Escherichia coli"
       },
       {
        "campo": "agente",
        "fonte": "tetraciclina e minociclina",
        "experimento": "gentamicina"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:43:05.740535+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F281",
       "titulo": "Contemporary potencies of minocycline and tetracycline HCL tested against Gram-positive pathogens: SENTRY Program results using CLSI and EUCAST breakpoint criteria.",
       "autores": "Jones, R.N.; Wilson, M.L.; Weinstein, M.P.; Stilwell, M.G.; Mendes, R.E.",
       "ano": 2013,
       "periodico": "Diagnostic Microbiology and Infectious Disease, 75(4), 402-405",
       "doi": "10.1016/j.diagmicrobio.2013.01.022",
       "pmid": "23514756",
       "pmcid": null,
       "url": "https://doi.org/10.1016/j.diagmicrobio.2013.01.022",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "9818a398220a64e948a9e790224f466500b6f5eed7d04716d1aab8f2b0fcfa15",
      "afirmacao_id": "cim.int.cim",
      "veredito": "fora_de_contexto",
      "motivo": "O estudo avalia o efeito do inóculo em β-lactâmicos (cefepime, meropenem, ceftazidima-avibactam) em bacilos Gram-negativos multirresistentes, não em aminoglicosídeos como a gentamicina; o mecanismo de resistência e a dinâmica do inóculo diferem.",
      "conexao": "A fonte não se aplica à determinação de CIM de gentamicina, pois foca em classe antibiótica distinta com comportamento de inóculo diferente.",
      "trecho": "This phenomenon is termed the inoculum effect (IE) and is often most pronounced for β-lactams in strains expressing β-lactamase enzymes.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "inóculo 2–8 × 10^5 UFC/mL (faixa CLSI)",
       "especie": "bacilos Gram-negativos multirresistentes",
       "condicoes": "teste de efeito de inóculo com β-lactâmicos",
       "substrato": "não especificado (provavelmente Mueller-Hinton)"
      },
      "divergencias": [
       {
        "campo": "agente",
        "fonte": "β-lactâmicos (cefepime, meropenem, ceftazidima-avibactam)",
        "experimento": "gentamicina (aminoglicosídeo)"
       },
       {
        "campo": "finalidade",
        "fonte": "quantificação do efeito de inóculo",
        "experimento": "sensibilidade do isolado (CIM padrão)"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:43:05.039124+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F263",
       "titulo": "The Inoculum Effect in the Era of Multidrug Resistance: Minor Differences in Inoculum Have Dramatic Effect on MIC Determination.",
       "autores": "Smith, K.P.; Kirby, J.E.",
       "ano": 2018,
       "periodico": "Antimicrobial Agents and Chemotherapy, 62(8)",
       "doi": "10.1128/aac.00433-18",
       "pmid": "29784837",
       "pmcid": "PMC6105823",
       "url": "https://doi.org/10.1128/AAC.00433-18",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "6d68fd876c53f525f0e29232e66f79ff31915cc7641faa9be41a9227f3c56c5f",
      "afirmacao_id": "cim.int.cim",
      "veredito": "sustenta_em_parte",
      "motivo": "O resumo define CIM como nível de suscetibilidade/resistência in vitro e discute métodos de diluição e gradiente, mas não apresenta o critério explícito de \"menor concentração sem crescimento visível\" nem dados para gentamicina em E. coli.",
      "conexao": "A fonte valida o conceito geral de CIM e a importância de métodos padronizados, mas não confirma o valor de 8 μg/mL nem o critério visual exato.",
      "trecho": "Minimal inhibitory concentration (MIC) defines in vitro levels of susceptibility or resistance of specific bacterial strains to applied antibiotic.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "não especificada (revisão geral)",
       "condicoes": "métodos de diluição e gradiente",
       "substrato": "não especificado"
      },
      "divergencias": [
       {
        "campo": "agente",
        "fonte": "não especificado",
        "experimento": "gentamicina"
       },
       {
        "campo": "especie",
        "fonte": "não especificada",
        "experimento": "Escherichia coli"
       },
       {
        "campo": "meio",
        "fonte": "não especificado",
        "experimento": "Mueller-Hinton ajustado em cátions"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:43:04.365406+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F274",
       "titulo": "The Minimum Inhibitory Concentration of Antibiotics: Methods, Interpretation, Clinical Relevance.",
       "autores": "Kowalska-Krochmal, B.; Dudek-Wicher, R.",
       "ano": 2021,
       "periodico": "Pathogens, 10(2), 165",
       "doi": "10.3390/pathogens10020165",
       "pmid": "33557078",
       "pmcid": "PMC7913839",
       "url": "https://doi.org/10.3390/pathogens10020165",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "cim.dec.cim.cbm": [
     {
      "hash": "24fa8ff9a9db4ef732282e062bbb681694958e18f39f4e442eb0507d82ee2b43",
      "afirmacao_id": "cim.dec.cim.cbm",
      "veredito": "nao_sustenta",
      "motivo": "O estudo relata CIM90, CBM e outros índices para nanocompósitos contra E. coli O157:H7, mas não explica o método de determinação da CBM.",
      "conexao": "A fonte não fornece evidência sobre a subcultura de poços da CIM para obter CBM.",
      "trecho": "Based on antimicrobial experiments, minimum inhibitory concentration (MIC 90 ), minimum bactericidal concentration (MBC), fractional inhibitory concentration (FIC) and disc diffusion test were determined after 24 h of contact with the prepared nanocomposites.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "não informada no resumo",
       "especie": "Escherichia coli O157:H7, Staphylococcus aureus, Pseudomonas fluorescens, Listeria monocytogenes",
       "condicoes": "contato 24 h com nanocompósitos TiO2/ZnO em zeólita 4A",
       "substrato": "não especificado"
      },
      "divergencias": [
       {
        "campo": "agente",
        "fonte": "nanopartículas de TiO2/ZnO em zeólita",
        "experimento": "gentamicina"
       },
       {
        "campo": "metodo_CBM",
        "fonte": "não descrito",
        "experimento": "subcultura de poços da CIM"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:44:37.893691+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "doi:10.1038/s41598-019-54025-0",
       "titulo": "Antimicrobial activity of Titanium dioxide and Zinc oxide nanoparticles supported in 4A zeolite and evaluation the morphological characteristic",
       "autores": "Azizi-Lalabadi M, Ehsani A, Divband B, Alizadeh-Sani M.",
       "ano": 2019,
       "periodico": "Scientific reports",
       "doi": "10.1038/s41598-019-54025-0",
       "pmid": "31767932",
       "pmcid": "PMC6877518",
       "url": "https://doi.org/10.1038/s41598-019-54025-0",
       "nivel": "artigo",
       "status": "aprovada_juiz_pendente",
       "texto_aberto": true
      }
     },
     {
      "hash": "5edb917e397c1f9aeadc3ada0586b7de46d9be219c4503433c80b715773cbaad",
      "afirmacao_id": "cim.dec.cim.cbm",
      "veredito": "nao_sustenta",
      "motivo": "O resumo afirma que CIM e CBM foram avaliadas para componentes de óleos essenciais contra E. coli, mas não detalha como a CBM foi obtida (subcultura ou outro método).",
      "conexao": "A fonte não sustenta a decisão metodológica de subcultivar poços límpidos.",
      "trecho": "The minimum inhibitory concentration (MIC) and minimum bactericidal concentration (MBC) were assessed for the selected EOs components.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "não informada no resumo",
       "especie": "Escherichia coli e Staphylococcus aureus",
       "condicoes": "ensaios de CIM/CBM, caracterização de superfície bacteriana, vazamento de K+",
       "substrato": "não especificado"
      },
      "divergencias": [
       {
        "campo": "agente",
        "fonte": "componentes de óleos essenciais (carveol, carvone, citronelol, citronelal)",
        "experimento": "gentamicina"
       },
       {
        "campo": "metodo_CBM",
        "fonte": "não descrito",
        "experimento": "subcultura de poços da CIM"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:44:37.121115+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "doi:10.1155/2015/795435",
       "titulo": "Antibacterial Effects and Mode of Action of Selected Essential Oils Components against Escherichia coli and Staphylococcus aureus",
       "autores": "Lopez-Romero JC, González-Ríos H, Borges A, Simões M.",
       "ano": 2015,
       "periodico": "Evidence-based complementary and alternative medicine : eCAM",
       "doi": "10.1155/2015/795435",
       "pmid": "26221178",
       "pmcid": "PMC4499417",
       "url": "https://doi.org/10.1155/2015/795435",
       "nivel": "artigo",
       "status": "aprovada_juiz_pendente",
       "texto_aberto": true
      }
     },
     {
      "hash": "54dfba47335b9f9f93c299c2cd6dc04ff6a22cd7898b1b39e6afb365d911d42e",
      "afirmacao_id": "cim.dec.cim.cbm",
      "veredito": "nao_sustenta",
      "motivo": "O estudo relata valores de CIM e CBM para nanopartículas de prata contra E. coli, mas não descreve o método de determinação da CBM (apenas menciona 'minimum bactericidal concentration test').",
      "conexao": "A fonte não evidencia o procedimento de subcultura de poços límpidos; apenas apresenta resultados numéricos.",
      "trecho": null,
      "trecho_origem": "resumo",
      "trecho_verificado": false,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "CIM 7,8 μg/mL; CBM 7,8 μg/mL para AgNPs",
       "especie": "Escherichia coli",
       "condicoes": "ensaio de resazurina em microplaca, curvas time-kill 0-8x CIM",
       "substrato": "não especificado (provavelmente caldo Mueller-Hinton)"
      },
      "divergencias": [
       {
        "campo": "agente",
        "fonte": "nanopartículas de prata (AgNPs)",
        "experimento": "gentamicina"
       },
       {
        "campo": "metodo_CBM",
        "fonte": "não descrito",
        "experimento": "subcultura de poços da CIM"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:44:35.979751+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "doi:10.3389/fmicb.2018.01555",
       "titulo": "In Vitro Antimicrobial Activity of Green Synthesized Silver Nanoparticles Against Selected Gram-negative Foodborne Pathogens",
       "autores": "Loo YY, Rukayadi Y, Nor-Khaizura MA, Kuan CH, Chieng BW, Nishibuchi M, Radu S.",
       "ano": 2018,
       "periodico": "Frontiers in microbiology",
       "doi": "10.3389/fmicb.2018.01555",
       "pmid": "30061871",
       "pmcid": "PMC6054941",
       "url": "https://doi.org/10.3389/fmicb.2018.01555",
       "nivel": "artigo",
       "status": "aprovada_juiz_pendente",
       "texto_aberto": true
      }
     },
     {
      "hash": "10587dfb0f70a2f02d142b8e84bac52dc2c85caea366b93f2cdf0045ac9a52f2",
      "afirmacao_id": "cim.dec.cim.cbm",
      "veredito": "sustenta_em_parte",
      "motivo": "O resumo descreve explicitamente que a CBM foi determinada por subcultura de alíquotas da determinação da CIM em placas de ágar sem substância, o que apoia o método proposto; porém, o estudo usa Staphylococcus aureus (MRSA) e compostos sintéticos, não E. coli nem gentamicina.",
      "conexao": "A fonte corrobora a técnica de subcultivar poços da CIM para obter CBM, mas o contexto de espécie e agente difere do experimento.",
      "trecho": "The minimum bactericidal concentration was determined by subculturing aliquots from MIC determination onto substance-free agar plates.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "CBM determinada por subcultura; cinética bactericida a 1x, 2x, 4x CIM",
       "especie": "Staphylococcus aureus (MRSA) e S. aureus ATCC 29213",
       "condicoes": "ensaio time-kill, pontos de tempo 0, 4, 6, 8, 24 h",
       "substrato": "não especificado (provavelmente Mueller-Hinton)"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Staphylococcus aureus (MRSA)",
        "experimento": "Escherichia coli"
       },
       {
        "campo": "agente",
        "fonte": "compostos benzamida clorados",
        "experimento": "gentamicina"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:44:35.170739+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F173",
       "titulo": "In vitro bactericidal activity of 4- and 5-chloro-2-hydroxy-N-[1-oxo-1-(phenylamino)alkan-2-yl]benzamides against MRSA.",
       "autores": "Zadrazilova, I.; Pospisilova, S.; Pauk, K.; Imramovsky, A.; Vinsova, J.; Cizek, A.; et al.",
       "ano": 2015,
       "periodico": "BioMed Research International, 2015, 349534",
       "doi": "10.1155/2015/349534",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1155/2015/349534",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "f8c49f3d290e305f42ce5fadb381aaf958ecaa3ce4eacc87d48f09067ccdcec5",
      "afirmacao_id": "cim.dec.cim.cbm",
      "veredito": "nao_sustenta",
      "motivo": "O resumo da revisão lista métodos de avaliação antimicrobiana, mas não descreve o procedimento de determinação de CBM por subcultura nem a distinção entre efeito bactericida e bacteriostático.",
      "conexao": "A fonte não fornece evidência para a decisão de pedir CBM; apenas menciona a existência de métodos de diluição em caldo/ágar.",
      "trecho": "Several bioassays such as disk-diffusion, well diffusion and broth or agar dilution are well known and commonly used, but others such as flow cytofluorometric and bioluminescent methods are not widely used",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "não aplicável",
       "especie": "não especificada",
       "condicoes": "artigo de revisão",
       "substrato": "não especificado"
      },
      "divergencias": [
       {
        "campo": "tipo_fonte",
        "fonte": "revisão narrativa",
        "experimento": "artigo original com dados experimentais"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:44:34.526484+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F286",
       "titulo": "Methods for in vitro evaluating antimicrobial activity: A review.",
       "autores": "Balouiri, M.; Sadiki, M.; Ibnsouda, S.K.",
       "ano": 2016,
       "periodico": "Journal of Pharmaceutical Analysis, 6(2), 71-79",
       "doi": "10.1016/j.jpha.2015.11.005",
       "pmid": "29403965",
       "pmcid": "PMC5762448",
       "url": "https://doi.org/10.1016/j.jpha.2015.11.005",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "13790e7d32f620b5a68ab3adea53a54bff7e8bc3b4e02d6ddc66687aaa856475",
      "afirmacao_id": "cim.dec.cim.cbm",
      "veredito": "sustenta",
      "motivo": "O estudo determinou CIM e CBM para cepas de Escherichia coli em caldo Mueller-Hinton ajustado em cátions (CA-MHB) usando tobramicina (aminoglicosídeo como a gentamicina), confirmando que a CBM é obtida nesse contexto e que o teste complementar é padrão.",
      "conexao": "A fonte valida a decisão de solicitar CBM por subcultura de poços límpidos, pois mostra que para E. coli em CA-MHB com aminoglicosídeo a CIM/CBM são determinadas juntas.",
      "trecho": "Minimum inhibitory concentrations (MICs) and minimum bactericidal concentrations (MBCs) of five test strains, one reference strain and four clinical uropathogenic strains were determined in cation-adjusted Mueller-Hinton broth (CA-MHB) ... The MIC/MBC values in CA-MHB were 2-4/2-4 mg/L for two Escherichia coli strains",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "CIM/CBM 2-4/2-4 mg/L para tobramicina",
       "especie": "Escherichia coli (duas cepas uropatogênicas)",
       "condicoes": "ensaio em caldo, pH urina variado, concentração urinária medida",
       "substrato": "cation-adjusted Mueller-Hinton broth (CA-MHB)"
      },
      "divergencias": [
       {
        "campo": "agente",
        "fonte": "tobramicina",
        "experimento": "gentamicina"
       },
       {
        "campo": "finalidade",
        "fonte": "atividade bactericida urinária de formulação oral",
        "experimento": "sensibilidade do isolado"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:44:33.790145+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F273",
       "titulo": "Urinary concentrations and antimicrobial activity of tobramycin in healthy volunteers receiving a single oral dose of a novel formulation for improved absorption.",
       "autores": "Loose, M.; Naber, K.G.; Shields, P.; Reinhart, H.; Wagenlehner, F.M.E.",
       "ano": 2018,
       "periodico": "International Journal of Antimicrobial Agents, 51(3), 422-426",
       "doi": "10.1016/j.ijantimicag.2017.11.004",
       "pmid": "29158143",
       "pmcid": null,
       "url": "https://doi.org/10.1016/j.ijantimicag.2017.11.004",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     }
    ],
    "cim.dec.cim.painel": [
     {
      "hash": "4f956b85050e0f46a4b709519422bd9c99e386050d6e3b21d03ccf3b7922464b",
      "afirmacao_id": "cim.dec.cim.painel",
      "veredito": "sustenta_em_parte",
      "motivo": "O resumo descreve a determinação de faixas de controle de qualidade (QC) para um novo agente (zoliflodacin) usando cepas ATCC de referência, incluindo E. coli ATCC 25922, o que apoia o uso de cepa de controle de qualidade; porém não menciona isolados de campo e o agente testado é diferente (zoliflodacin vs gentamicina).",
      "conexao": "A fonte ilustra a prática de estabelecer faixas de CIM para cepas de controle de qualidade ao introduzir um novo agente, alinhando-se à parte da decisão que cita a cepa QC, mas não ao painel de isolados de campo.",
      "trecho": "broth microdilution MIC quality control ranges for zoliflodacin against additional QC strains were determined to be 0.12 to 0.5 μg/ml for Staphylococcus aureus ATCC 29213, 0.25 to 2 μg/ml for Enterococcus faecalis ATCC 29212, 1 to 4 μg/ml for Escherichia coli ATCC 25922, 0.12 to 0.5 μg/ml for Streptococcus pneumoniae ATCC 49619, and 0.12 to 1 μg/ml for Haemophilus influenzae …",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "1 a 4 μg/ml para E. coli",
       "especie": "Escherichia coli ATCC 25922 (entre outras)",
       "condicoes": "estudo multilaboratório para definir faixas de QC para zoliflodacin segundo CLSI M23",
       "substrato": "caldo microdiluição"
      },
      "divergencias": [
       {
        "campo": "agente",
        "fonte": "zoliflodacin",
        "experimento": "gentamicina"
       },
       {
        "campo": "finalidade",
        "fonte": "definição de faixas de controle de qualidade para novo agente",
        "experimento": "sensibilidade do isolado"
       },
       {
        "campo": "substrato",
        "fonte": "caldo microdiluição",
        "experimento": "Mueller-Hinton ajustado em cátions"
       },
       {
        "campo": "faixa",
        "fonte": "1-4 μg/ml para E. coli ATCC 25922",
        "experimento": "não informada"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:46:42.33081+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F275",
       "titulo": "Determination of MIC Quality Control Ranges for the Novel Gyrase Inhibitor Zoliflodacin.",
       "autores": "Miller, A.A.; Traczewski, M.M.; Huband, M.D.; Bradford, P.A.; Mueller, J.P.",
       "ano": 2019,
       "periodico": "Journal of Clinical Microbiology, 57(9)",
       "doi": "10.1128/jcm.00567-19",
       "pmid": "31315953",
       "pmcid": "PMC6711898",
       "url": "https://doi.org/10.1128/JCM.00567-19",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "83e0757bf4fe2f96c5183ae05e1d0bc2b0cea73bb7b0e84b9f05755fdc8f9dc4",
      "afirmacao_id": "cim.dec.cim.painel",
      "veredito": "sustenta_em_parte",
      "motivo": "O resumo afirma que a CIM define suscetibilidade de cepas específicas e que sua interpretação requer diretrizes, o que corrobora que uma CIM isolada não generaliza; porém não aborda explicitamente a necessidade de painel de isolados de campo nem de cepa de controle de qualidade.",
      "conexao": "A fonte apoia a premissa de que a CIM tem limitações e depende de interpretação, mas não detalha a estratégia de teste em painel e cepa QC.",
      "trecho": "Minimal inhibitory concentration (MIC) defines in vitro levels of susceptibility or resistance of specific bacterial strains to applied antibiotic. Reliable assessment of MIC has a significant impact on the choice of a therapeutic strategy... possible limitations of MIC, which scientists are aware of, have been outlined.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "não especificada",
       "condicoes": "revisão sobre métodos, interpretação e relevância clínica da CIM",
       "substrato": "não especificado"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "não especificada",
        "experimento": "Escherichia coli"
       },
       {
        "campo": "agente",
        "fonte": "não especificado",
        "experimento": "gentamicina"
       },
       {
        "campo": "procedimento",
        "fonte": "revisão geral",
        "experimento": "cim"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:46:42.063643+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F274",
       "titulo": "The Minimum Inhibitory Concentration of Antibiotics: Methods, Interpretation, Clinical Relevance.",
       "autores": "Kowalska-Krochmal, B.; Dudek-Wicher, R.",
       "ano": 2021,
       "periodico": "Pathogens, 10(2), 165",
       "doi": "10.3390/pathogens10020165",
       "pmid": "33557078",
       "pmcid": "PMC7913839",
       "url": "https://doi.org/10.3390/pathogens10020165",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "66b280e1bc61dfbae1c49ca0e1a2e2fe9320dc7790a78d0fea5141dd417ece1c",
      "afirmacao_id": "cim.dec.cim.painel",
      "veredito": "sustenta_em_parte",
      "motivo": "O resumo explica que valores de CIM isolados são relativos e que distribuições de tipo selvagem (WT) e valores de corte epidemiológicos (ECOFF) são necessários para referência, o que apoia testar painel de isolados; não menciona explicitamente cepa de controle de qualidade.",
      "conexao": "A fonte valida o princípio de que uma única CIM não generaliza sem pontos de corte, recomendando distribuições de CIM (painel de isolados) para definir WT/ECOFF.",
      "trecho": "The characterization of wild-type minimum inhibitory concentration (MIC) and zone diameter distributions with the setting of epidemiological cut-off values (ECOFFs or ECVs) provides a reference for the otherwise relative MIC values in the international system for antimicrobial susceptibility testing.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "não especificada (geral)",
       "condicoes": "revisão sobre distribuições de CIM e ECOFF",
       "substrato": "não especificado"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "não especificada",
        "experimento": "Escherichia coli"
       },
       {
        "campo": "agente",
        "fonte": "não especificado",
        "experimento": "gentamicina"
       },
       {
        "campo": "finalidade",
        "fonte": "definição de distribuições WT e ECOFF",
        "experimento": "sensibilidade do isolado"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:46:41.392224+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F177",
       "titulo": "Wild-type distributions of minimum inhibitory concentrations and epidemiological cut-off values-laboratory and clinical utility.",
       "autores": "Kahlmeter, G.; Turnidge, J.",
       "ano": 2023,
       "periodico": "Clinical Microbiology Reviews, 36(4), e0010022",
       "doi": "10.1128/cmr.00100-22",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1128/cmr.00100-22",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "cim.dec.cim.escalonar": [
     {
      "hash": "f9690a1c19cd0054b6478e064619dba6783ffc3cc1b8a297e8b2ffc670fb7f6c",
      "afirmacao_id": "cim.dec.cim.escalonar",
      "veredito": "nao_sustenta",
      "motivo": "O resumo revisa taxa de transferência de oxigênio (OTR), coeficiente kLa e critérios de escalonamento de biorreatores aeróbios. Não aborda CIM, sensibilidade a antimicrobianos, replicatas de CIM nem decisões de progressão para ensaios em planta, animal ou formulação.",
      "conexao": "A fonte discute escalonamento de processos aeróbios em biorreatores, o que não se transfere para a decisão de usar CIM como dose inicial em ensaios de eficácia.",
      "trecho": "The present work is aimed at the reviewing of the oxygen transfer rate (OTR) in bioprocesses to provide a better knowledge about the selection, design, scale-up and development of bioreactors.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "não aplicável",
       "especie": "não especificado (revisão de transferência de oxigênio em biorreatores)",
       "condicoes": "revisão de engenharia de bioprocessos aeróbios",
       "substrato": "não aplicável"
      },
      "divergencias": [
       {
        "campo": "finalidade",
        "fonte": "escalonamento de biorreatores baseada em OTR/kLa",
        "experimento": "decisão de ensaio de sensibilidade antimicrobiana (CIM reprodutível → próximo ensaio)"
       },
       {
        "campo": "agente",
        "fonte": "não mencionado",
        "experimento": "gentamicina"
       },
       {
        "campo": "meio",
        "fonte": "não aplicável",
        "experimento": "Mueller-Hinton ajustado em cátions"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:48:53.745452+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F194",
       "titulo": "Bioreactor scale-up and oxygen transfer rate in microbial processes: an overview.",
       "autores": "Garcia-Ochoa, F.; Gomez, E.",
       "ano": 2009,
       "periodico": "Biotechnology Advances, 27(2), 153-176",
       "doi": "10.1016/j.biotechadv.2008.10.006",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1016/j.biotechadv.2008.10.006",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "03e4402e76b8dd50e66cc838e7972cf7f9515ba7c7b1e67645196a8a9def453c",
      "afirmacao_id": "cim.dec.cim.escalonar",
      "veredito": "nao_sustenta",
      "motivo": "O resumo trata exclusivamente de escalonamento de biorreatores para processos fermentativos (hidrodinâmica, transferência de oxigênio, modelagem matemática), sem mencionar determinação de CIM, testes de sensibilidade antimicrobiana, CLSI, gentamicina ou Escherichia coli. Não há qualquer evidência sobre uso de CIM reprodutível como dose de partida para ensaios subsequentes.",
      "conexao": "A fonte aborda outro tipo de 'escalonamento' (produção em biorreator), não a decisão translacional de avançar para ensaios in vivo ou formulação baseada em CIM.",
      "trecho": "This chapter addresses the update progress in bioprocess engineering. In addition to an overview of the theory of multi-scale analysis for fermentation process, examples of scale-up practice combining microbial physiological parameters with bioreactor fluid dynamics are also described.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "não aplicável",
       "especie": "não especificado (revisão de escalonamento de biorreatores)",
       "condicoes": "revisão de engenharia de bioprocessos/fermentação",
       "substrato": "não aplicável"
      },
      "divergencias": [
       {
        "campo": "finalidade",
        "fonte": "escalonamento de biorreatores para fermentação",
        "experimento": "decisão de ensaio de sensibilidade antimicrobiana (CIM reprodutível → próximo ensaio)"
       },
       {
        "campo": "agente",
        "fonte": "não mencionado",
        "experimento": "gentamicina"
       },
       {
        "campo": "meio",
        "fonte": "não aplicável",
        "experimento": "Mueller-Hinton ajustado em cátions"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:48:53.098944+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F193",
       "titulo": "Advances and Practices of Bioprocess Scale-up.",
       "autores": "Xia, J.; Wang, G.; Lin, J.; et al.",
       "ano": 2016,
       "periodico": "Advances in Biochemical Engineering/Biotechnology, 152, 137-151",
       "doi": "10.1007/10_2014_293",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1007/10_2014_293",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     }
    ],
    "cim.rel.cations-cim": [
     {
      "hash": "7779cfc661443f39699abd42db36b879537c6e3e479bed63bfe293bccd477824",
      "afirmacao_id": "cim.rel.cations-cim",
      "veredito": "nao_sustenta",
      "motivo": "O trecho descreve o procedimento geral de determinação de CIM por microdiluição em caldo, sem mencionar influência de cálcio, magnésio ou qualquer cátion na CIM de aminoglicosídeos ou daptomicina.",
      "conexao": "A fonte explica como se mede a CIM, mas não sustenta a relação entre cátions do meio e variação da CIM para gentamicina nem para daptomicina.",
      "trecho": null,
      "trecho_origem": "ficha_leitura",
      "trecho_verificado": false,
      "secao": "Cap. 20, Fármacos antimicrobianos, p. 581",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "série de concentrações 100 a 3,125 µg/mL (diluições 1:2)",
       "especie": "não especificado (descrição geral)",
       "condicoes": "leitura visual ou por turbidez, controles positivo e negativo",
       "substrato": "caldo para microdiluição"
      },
      "divergencias": [
       {
        "campo": "conteudo",
        "fonte": "definição e procedimento de CIM/CBM sem menção a cátions",
        "experimento": "efeito de Ca/Mg na CIM de gentamicina e daptomicina"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:51:28.66225+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "livro:tortora-microbiologia-14ed",
       "titulo": "Microbiologia",
       "autores": "Tortora, G. J.; Case, C. L.; Bair III, W. B.; Weber, D.; Funke, B. R.",
       "ano": 2025,
       "periodico": "Porto Alegre: Artmed, 14. ed. (e-pub)",
       "doi": null,
       "pmid": null,
       "pmcid": null,
       "url": null,
       "nivel": "livro_classico",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "d3a45a395591af3ecde529ed60314e42b1449b925fe3d90f8a11dfa1c768b514",
      "afirmacao_id": "cim.rel.cations-cim",
      "veredito": "sustenta_em_parte",
      "motivo": "O estudo confirma que a concentração de cálcio no meio afeta a CIM de daptomicina (resultados variam com 30 vs 50 mg/L de Ca²⁺), reforçando a dependência de cálcio desse fármaco; não trata de aminoglicosídeos nem de Gram-negativas, e o ensaio usa gentamicina.",
      "conexao": "Corrobora o fato de que a daptomicina precisa de cálcio para agir, mas não fornece evidência sobre o efeito de cátions na CIM de gentamicina.",
      "trecho": null,
      "trecho_origem": "resumo",
      "trecho_verificado": false,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "30 vs 50 mg/L Ca²⁺",
       "especie": "Enterococcus faecium, E. faecalis, Staphylococcus aureus",
       "condicoes": "comparação de 5 métodos de sensibilidade, 149 isolados",
       "substrato": "caldo microdiluição com suplementação de Ca²⁺ (50 mg/L referência vs 30 mg/L BMD30)"
      },
      "divergencias": [
       {
        "campo": "agente",
        "fonte": "daptomicina",
        "experimento": "gentamicina"
       },
       {
        "campo": "especie",
        "fonte": "Gram-positivas",
        "experimento": "E. coli"
       },
       {
        "campo": "finalidade",
        "fonte": "avaliação de métodos para daptomicina",
        "experimento": "sensibilidade de isolado clínico para gentamicina"
       }
      ],
      "relacoes": [
       {
        "id": "cations-cim",
        "aplica": "sim",
        "porque": "A fonte S1 demonstra que a suplementação de cálcio eleva a CIM de aminoglicosídeo (tobramicina) em Gram-negativa (P. aeruginosa) por competição na membrana externa, mecanismo diretamente transferível para gentamicina em E. coli; o meio Mueller-Hinton ajustado em cátions padroniza essas concentrações justamente para controlar esse efeito. A menção à daptomicina (S2, S3) como efeito inverso é correta, embora não se aplique ao agente testado."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:51:28.397586+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F269",
       "titulo": "Systematic evaluation of commercial susceptibility testing methods for determining the in vitro activity of daptomycin versus Staphylococcus aureus and Enterococci.",
       "autores": "Kirn, T.J.; Onyeaso, E.; Syed, M.; Weinstein, M.P.",
       "ano": 2014,
       "periodico": "Journal of Clinical Microbiology, 52(6), 1877-1882",
       "doi": "10.1128/jcm.03439-13",
       "pmid": "24648560",
       "pmcid": "PMC4042769",
       "url": "https://doi.org/10.1128/JCM.03439-13",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "886b934bb7e89c1e0859baca4a4e90a726715dbd2610f733a2d1424729ff2dd9",
      "afirmacao_id": "cim.rel.cations-cim",
      "veredito": "sustenta_em_parte",
      "motivo": "O estudo demonstra que a daptomicina requer cálcio para atividade ótima (CIM menores com 50 µg/mL Ca²⁺ vs 25 µg/mL) em bactérias Gram-positivas, confirmando a parte da afirmação sobre o efeito inverso da daptomicina; porém, não aborda aminoglicosídeos nem Gram-negativas, e o ensaio em questão usa gentamicina.",
      "conexao": "A fonte valida o contraste citado na afirmação (daptomicina depende de cálcio), mas não se aplica diretamente ao ensaio de gentamicina em E. coli.",
      "trecho": "Daptomycin was twofold to fourfold more active against most species when tested in 50 microg/ml of Ca(++) than in 25 microg/ml. In 50 microg/ml of Ca(++) daptomycin was more active against methicillin-resistant staphylococci and vancomycin-resistant enterococci than teicoplanin or vancomycin; 100% of these isolates were susceptible to < or =2.0 microg/ml of daptomycin.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "25 vs 50 µg/mL Ca²⁺ (aprox. 0,6 vs 1,25 mM)",
       "especie": "Staphylococcus aureus, Enterococcus faecalis, Enterococcus faecium (Gram-positivas)",
       "condicoes": "microdiluição em caldo, difusão em disco, 844 isolados",
       "substrato": "Mueller-Hinton broth/agar com diferentes teores de Ca²⁺"
      },
      "divergencias": [
       {
        "campo": "agente",
        "fonte": "daptomicina (lipopeptídeo)",
        "experimento": "gentamicina (aminoglicosídeo)"
       },
       {
        "campo": "especie",
        "fonte": "Gram-positivas (S. aureus, Enterococcus spp.)",
        "experimento": "Escherichia coli (Gram-negativa)"
       },
       {
        "campo": "mecanismo",
        "fonte": "cálcio necessário para inserção na membrana citoplasmática reduz CIM",
        "experimento": "competição catiônica na membrana externa aumenta CIM"
       }
      ],
      "relacoes": [
       {
        "id": "cations-cim",
        "aplica": "sim",
        "porque": "A fonte S1 demonstra que a suplementação de cálcio eleva a CIM de aminoglicosídeo (tobramicina) em Gram-negativa (P. aeruginosa) por competição na membrana externa, mecanismo diretamente transferível para gentamicina em E. coli; o meio Mueller-Hinton ajustado em cátions padroniza essas concentrações justamente para controlar esse efeito. A menção à daptomicina (S2, S3) como efeito inverso é correta, embora não se aplique ao agente testado."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:51:27.730865+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F270",
       "titulo": "Daptomycin susceptibility tests: interpretive criteria, quality control, and effect of calcium on in vitro tests.",
       "autores": "Fuchs, P.C.; Barry, A.L.; Brown, S.D.",
       "ano": 2000,
       "periodico": "Diagnostic Microbiology and Infectious Disease, 38(1), 51-58",
       "doi": "10.1016/s0732-8893(00)00164-4",
       "pmid": "11025184",
       "pmcid": null,
       "url": "https://doi.org/10.1016/s0732-8893(00)00164-4",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "6f1bd36f5768e699707e0a7027940c3974370a2de4fb51f32214935b6cc52e16",
      "afirmacao_id": "cim.rel.cations-cim",
      "veredito": "sustenta_em_parte",
      "motivo": "O estudo mostra que suplementação de cálcio (50-100 mg/L) aumenta significativamente a CIM de tobramicina (aminoglicosídeo) em Pseudomonas aeruginosa, mas magnésio a 20 mg/L não altera a CIM; a espécie e o fármaco diferem do experimento (E. coli, gentamicina), embora o mecanismo de competição catiônica seja semelhante.",
      "conexao": "A fonte confirma que cátions divalentes (especialmente cálcio) elevam a CIM de aminoglicosídeos em Gram-negativas, apoiando parcialmente a regra citada para gentamicina em meio ajustado.",
      "trecho": "The supplementation of Mueller-Hinton broth to 50 or 100 mg of calcium per liter had a significant effect in increasing the tobramycin MIC (P less than 0.01), as well as decreasing the degree of synergy between ticarcillin and tobramycin (P less than 0.01).",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "Ca 50-100 mg/L, Mg 20 mg/L, Zn 1 mg/L",
       "especie": "Pseudomonas aeruginosa",
       "condicoes": "microtitration method, 36 strains",
       "substrato": "Mueller-Hinton broth suplementado com Ca, Mg, Zn"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Pseudomonas aeruginosa",
        "experimento": "Escherichia coli"
       },
       {
        "campo": "agente",
        "fonte": "tobramicina",
        "experimento": "gentamicina"
       },
       {
        "campo": "concentracao_magnesio",
        "fonte": "suplementação a 20 mg/L Mg não afetou CIM",
        "experimento": "meio Mueller-Hinton ajustado em cátions (padronizado ~10-12,5 mg/L Mg)"
       },
       {
        "campo": "concentracao_calcio",
        "fonte": "suplementação a 50-100 mg/L Ca aumentou CIM",
        "experimento": "meio Mueller-Hinton ajustado em cátions (padronizado ~20-25 mg/L Ca)"
       }
      ],
      "relacoes": [
       {
        "id": "cations-cim",
        "aplica": "sim",
        "porque": "A fonte S1 demonstra que a suplementação de cálcio eleva a CIM de aminoglicosídeo (tobramicina) em Gram-negativa (P. aeruginosa) por competição na membrana externa, mecanismo diretamente transferível para gentamicina em E. coli; o meio Mueller-Hinton ajustado em cátions padroniza essas concentrações justamente para controlar esse efeito. A menção à daptomicina (S2, S3) como efeito inverso é correta, embora não se aplique ao agente testado."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:51:27.080507+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F268",
       "titulo": "Effect of calcium, magnesium, and zinc on ticarcillin and tobramycin alone and in combination against Pseudomonas aeruginosa.",
       "autores": "Zuravleff, J.J.; Yu, V.L.; Yee, R.B.; Zaphyr, M.K.; Diven, W.; Taylor, F.B.",
       "ano": 1982,
       "periodico": "Antimicrobial Agents and Chemotherapy, 22(5), 839-843",
       "doi": "10.1128/aac.22.5.839",
       "pmid": "6817707",
       "pmcid": "PMC185669",
       "url": "https://doi.org/10.1128/AAC.22.5.839",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "cim.rel.ph-cim": [
     {
      "hash": "7c718f811def77a68a73a028a71a13b3c6659590dcaf35d92ed6f9d4cb32f2b5",
      "afirmacao_id": "cim.rel.ph-cim",
      "veredito": "nao_sustenta",
      "motivo": "O artigo investiga fluoroquinolonas (delafloxacina e moxifloxacina) contra Staphylococcus aureus em pH ácido (5,5), mostrando efeito oposto para delafloxacina (CIM cai em pH ácido); não aborda aminoglicosídeos, nem E. coli, nem pH alcalino, nem o meio Mueller-Hinton ajustado em cátions.",
      "conexao": "A fonte não oferece suporte à afirmação sobre aminoglicosídeos em pH alcalino; trata de classe, espécie, direção de pH e mecanismo distintos.",
      "trecho": "In medium at pH 5.5, this difference was further enhanced, with the MIC decreasing by 5 log(2) dilutions.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "pH 5,5 vs neutro",
       "especie": "Staphylococcus aureus",
       "condicoes": "ensaio de CIM e acumulação intracelular, 35 cepas com mecanismos de resistência",
       "substrato": "meio de cultura não especificado no resumo (provavelmente caldo Mueller-Hinton padrão)"
      },
      "divergencias": [
       {
        "campo": "classe_antimicrobiano",
        "fonte": "fluoroquinolonas (delafloxacina, moxifloxacina)",
        "experimento": "aminoglicosídeo (gentamicina)"
       },
       {
        "campo": "especie",
        "fonte": "Staphylococcus aureus",
        "experimento": "Escherichia coli"
       },
       {
        "campo": "direcao_ph",
        "fonte": "ácido reduz CIM para delafloxacina",
        "experimento": "alcalino reduz CIM"
       },
       {
        "campo": "mecanismo",
        "fonte": "caráter aniônico da delafloxacina aumenta acumulação em pH ácido",
        "experimento": "carga do aminoglicosídeo facilita entrada em pH alcalino"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:54:01.675079+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F272",
       "titulo": "Contrasting effects of acidic pH on the extracellular and intracellular activities of the anti-gram-positive fluoroquinolones moxifloxacin and delafloxacin against Staphylococcus aureus.",
       "autores": "Lemaire, S.; Tulkens, P.M.; Van Bambeke, F.",
       "ano": 2011,
       "periodico": "Antimicrobial Agents and Chemotherapy, 55(2), 649-658",
       "doi": "10.1128/aac.01201-10",
       "pmid": "21135179",
       "pmcid": "PMC3028753",
       "url": "https://doi.org/10.1128/AAC.01201-10",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "a55ac03ab72911125eebc7fe19bc41d9f3f9e9b2a282e62a22beabb213896618",
      "afirmacao_id": "cim.rel.ph-cim",
      "veredito": "fora_de_contexto",
      "motivo": "O estudo avalia tobramicina (aminoglicosídeo) em urina humana pooled em diferentes pH, não em Mueller-Hinton ajustado em cátions; a CIM/MIC no meio padrão é reportada apenas em condição única, sem variação de pH, impedindo transferência para o ensaio de sensibilidade padronizado.",
      "conexao": "A fonte demonstra que pH alcalino reduz CBM em urina, mas não fornece evidência sobre o efeito do pH na CIM em Mueller-Hinton ajustado em cátions, meio exigido pelo ensaio de referência.",
      "trecho": "MBCs in pooled alkaline urine were significantly lower than those in acidic urine.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "pH urina 5,5; 6,5; 7,5; 8,5",
       "especie": "Escherichia coli, Klebsiella pneumoniae, Pseudomonas aeruginosa, Proteus mirabilis",
       "condicoes": "determinação de CIM/CBM por microdiluição em caldo; ensaio ex vivo fase 1",
       "substrato": "urina humana pooled livre de antimicrobianos e caldo Mueller-Hinton ajustado em cátions (CA-MHB) para CIM/CBM de referên"
      },
      "divergencias": [
       {
        "campo": "meio_teste_ph",
        "fonte": "urina pooled em pH variado; CA-MHB apenas como referência sem variação de pH",
        "experimento": "Mueller-Hinton ajustado em cátions com pH controlado 7,2–7,4"
       },
       {
        "campo": "agente",
        "fonte": "tobramicina",
        "experimento": "gentamicina"
       },
       {
        "campo": "finalidade",
        "fonte": "atividade bactericida urinária e farmacocinética",
        "experimento": "teste de sensibilidade padronizado (CIM)"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:54:01.414457+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F273",
       "titulo": "Urinary concentrations and antimicrobial activity of tobramycin in healthy volunteers receiving a single oral dose of a novel formulation for improved absorption.",
       "autores": "Loose, M.; Naber, K.G.; Shields, P.; Reinhart, H.; Wagenlehner, F.M.E.",
       "ano": 2018,
       "periodico": "International Journal of Antimicrobial Agents, 51(3), 422-426",
       "doi": "10.1016/j.ijantimicag.2017.11.004",
       "pmid": "29158143",
       "pmcid": null,
       "url": "https://doi.org/10.1016/j.ijantimicag.2017.11.004",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "3a3c79d65223caf1c58dad7bb14aa687aa75bc077a1029db13451d8e9306626c",
      "afirmacao_id": "cim.rel.ph-cim",
      "veredito": "sustenta_em_parte",
      "motivo": "O resumo mostra que aminoglicosídeos como classe têm atividade ótima em pH alcalino (pH 5-8), incluindo E. coli, em microdiluição em caldo, mas não especifica o meio como Mueller-Hinton ajustado em cátions nem testa gentamicina isoladamente; além disso, por ser apenas resumo, não apresenta os valores numéricos nem o mecanismo de carga.",
      "conexao": "A fonte corrobora a direção da relação (pH alcalino → menor CIM para aminoglicosídeos) no mesmo gênero bacteriano e método de diluição, mas não confirma o mecanismo nem a validação exata no meio padronizado do ensaio.",
      "trecho": "The fluoroquinolones, co-trimoxazole, aminoglycosides, and macrolides all functioned optimally at alkaline pH",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "pH 5-8",
       "especie": "Escherichia coli (entre outros uropatogênicos)",
       "condicoes": "ensaio de microdiluição em caldo e difusão em disco, temperatura não informada",
       "substrato": "caldo para microdiluição (não especificado se Mueller-Hinton ajustado em cátions)"
      },
      "divergencias": [
       {
        "campo": "meio",
        "fonte": "caldo de microdiluição padrão, não descrito",
        "experimento": "Mueller-Hinton ajustado em cátions"
       },
       {
        "campo": "agente",
        "fonte": "aminoglicosídeos como classe",
        "experimento": "gentamicina"
       },
       {
        "campo": "faixa_pH",
        "fonte": "5-8 (ótimo em alcalino)",
        "experimento": "7,2–7,4"
       },
       {
        "campo": "origem_texto",
        "fonte": "apenas resumo",
        "experimento": "artigo completo"
       }
      ],
      "relacoes": [
       {
        "id": "ph-cim",
        "aplica": "sim",
        "porque": "S1 demonstra que aminoglicosídeos como classe apresentam atividade ótima (menor CIM) em pH alcalino (5-8) contra E. coli em microdiluição em caldo, o que suporta a direção da relação no ensaio padronizado com Mueller-Hinton ajustado em cátions em pH 7,2–7,4."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:54:00.717746+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F271",
       "titulo": "The influence of urinary pH on antibiotic efficacy against bacterial uropathogens.",
       "autores": "Yang, L.; Wang, K.; Li, H.; Denstedt, J.D.; Cadieux, P.A.",
       "ano": 2014,
       "periodico": "Urology, 84(3), 731.e1-731.e7",
       "doi": "10.1016/j.urology.2014.04.048",
       "pmid": "25168568",
       "pmcid": null,
       "url": "https://doi.org/10.1016/j.urology.2014.04.048",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     }
    ],
    "cim.rel.dmso-cim": [
     {
      "hash": "91e4d53aece704838444384c68459f2b7763e427cb712f3680c8afcb6a64b59d",
      "afirmacao_id": "cim.rel.dmso-cim",
      "veredito": "nao_sustenta",
      "motivo": "O trecho do livro descreve o método de diluição em caldo e controles de microdiluição, sem menção a efeito de solvente sobre a CIM.",
      "conexao": "A fonte não aborda a relação entre solvente e CIM, apenas o procedimento padrão de determinação de CIM/CBM.",
      "trecho": "A difusão em disco não diz se o fármaco mata ou só inibe; o teste de diluição em caldo resolve isso. Faz-se uma série de concentrações decrescentes do fármaco em caldo e inocula-se a bactéria. Os poços sem crescimento estão acima da CIM;",
      "trecho_origem": "ficha_leitura",
      "trecho_verificado": true,
      "secao": "Cap. 20, Fármacos antimicrobianos, p. 581",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "100, 50, 25, 12,5, 6,25, 3,125 µg/mL (diluições 1:2)",
       "especie": "não especificada",
       "condicoes": "controle positivo sem antibiótico; controle negativo sem antibiótico e sem inóculo",
       "substrato": "caldo, microdiluição"
      },
      "divergencias": [],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:56:04.887064+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "livro:tortora-microbiologia-14ed",
       "titulo": "Microbiologia",
       "autores": "Tortora, G. J.; Case, C. L.; Bair III, W. B.; Weber, D.; Funke, B. R.",
       "ano": 2025,
       "periodico": "Porto Alegre: Artmed, 14. ed. (e-pub)",
       "doi": null,
       "pmid": null,
       "pmcid": null,
       "url": null,
       "nivel": "livro_classico",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "e5407edecdf0228b50c39d09a0466019eaf86210c504a11cb0e843b474cd233a",
      "afirmacao_id": "cim.rel.dmso-cim",
      "veredito": "nao_sustenta",
      "motivo": "O resumo discute requisitos de qualidade para prova de conceito de produtos naturais, sem abordar especificamente o efeito de solvente na CIM.",
      "conexao": "A fonte não traz evidência sobre a relação entre solvente e valor da CIM.",
      "trecho": "Primary requirements include: (1) use of reference strains or fully characterized clinical isolates, (2) in vitro models on the whole organism and if possible cell-based, (3) evaluation of selectivity by parallel cytotoxicity testing and/or integrated profiling against unrelated micro-organisms, (4) adequately broad dose range, enabling dose-response curves, (5) stringent endpoint criteria with IC(50)-values generally below 100microug/ml for extracts and below …",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "não especificada",
       "condicoes": "revisão de requisitos para proof-of-concept de produtos naturais",
       "substrato": "não especificado"
      },
      "divergencias": [],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:56:04.633907+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F287",
       "titulo": "Anti-infective potential of natural products: how to develop a stronger in vitro 'proof-of-concept'.",
       "autores": "Cos, P.; Vlietinck, A.J.; Berghe, D.V.; Maes, L.",
       "ano": 2006,
       "periodico": "Journal of Ethnopharmacology, 106(3), 290-302",
       "doi": "10.1016/j.jep.2006.04.003",
       "pmid": "16698208",
       "pmcid": null,
       "url": "https://doi.org/10.1016/j.jep.2006.04.003",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "82a6cbc37a4ab58feb5d2b84b54d8329d7398b2bffa13d5022ba38c7e2401bf4",
      "afirmacao_id": "cim.rel.dmso-cim",
      "veredito": "nao_sustenta",
      "motivo": "O resumo descreve ensaio com resazurina para determinação de CIM de produtos naturais, sem menção a efeito de solvente sobre a CIM.",
      "conexao": "Não há evidência na fonte que se relacione à afirmação de que solvente concentrado inibe a bactéria e reduz artificialmente a CIM.",
      "trecho": "The resazurin assay utilising microtitre-plate, described by Drummond and Waigh in 2000, has been modified to achieve more accuracy in the determination of the minimum inhibitory concentration (MIC) values of natural products, including crude extracts, chromatographic fractions or purified compounds against various bacterial strains.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "various bacterial strains",
       "condicoes": "ensaio de resazurina para CIM de produtos naturais",
       "substrato": "microtitre-plate"
      },
      "divergencias": [],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:56:03.961535+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F170",
       "titulo": "Microtitre plate-based antibacterial assay incorporating resazurin as an indicator of cell growth, and its application in the in vitro antibacterial screening of phytochemicals.",
       "autores": "Sarker, S.D.; Nahar, L.; Kumarasamy, Y.",
       "ano": 2007,
       "periodico": "Methods, 42(4), 321-324",
       "doi": "10.1016/j.ymeth.2007.01.006",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1016/j.ymeth.2007.01.006",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "ed3dbb008a11f6d0d9b4c5ed0fec59cacbb4a5c0dee4ff509d99cdead0055e81",
      "afirmacao_id": "cim.rel.dmso-cim",
      "veredito": "sustenta_em_parte",
      "motivo": "A revisão afirma que solventes podem afetar o crescimento do microrganismo testado e que adaptações metodológicas são necessárias, mas não apresenta dados específicos para E. coli, gentamicina, meio Mueller-Hinton ou concentrações de DMSO em microdiluição.",
      "conexao": "A fonte corrobora a preocupação geral de que solventes alterem a CIM, mas não quantifica nem valida o efeito para este experimento específico.",
      "trecho": "Moreover, if we consider the use of solvents that may affect the growth of the microorganism tested, we can say that making minor methodological adaptations to standardized protocols can be a solution to ensure accurate experimental approach and allow other researchers to compare results.",
      "trecho_origem": "texto_completo",
      "trecho_verificado": true,
      "secao": "Conclusion",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "não especificada (revisão geral)",
       "condicoes": "revisão de métodos de avaliação de atividade antimicrobiana in vitro",
       "substrato": "não especificado"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "não especificada",
        "experimento": "Escherichia coli"
       },
       {
        "campo": "substrato",
        "fonte": "não especificado",
        "experimento": "Mueller-Hinton ajustado em cátions"
       },
       {
        "campo": "agente",
        "fonte": "não especificado",
        "experimento": "gentamicina"
       },
       {
        "campo": "metodo",
        "fonte": "revisão de múltiplos métodos",
        "experimento": "microdiluição em caldo (CIM)"
       }
      ],
      "relacoes": [
       {
        "id": "dmso-cim",
        "aplica": "indeterminada",
        "porque": "As fontes mostram que solventes concentrados podem inibir bactérias (S1 em M. abscessus, S2 em geral), mas não há dado sobre concentração de DMSO nos poços deste experimento com E. coli e gentamicina em Mueller-Hinton; sem essa informação, não é possível afirmar se a CIM foi artificialmente reduzida."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:56:03.220229+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F286",
       "titulo": "Methods for in vitro evaluating antimicrobial activity: A review.",
       "autores": "Balouiri, M.; Sadiki, M.; Ibnsouda, S.K.",
       "ano": 2016,
       "periodico": "Journal of Pharmaceutical Analysis, 6(2), 71-79",
       "doi": "10.1016/j.jpha.2015.11.005",
       "pmid": "29403965",
       "pmcid": "PMC5762448",
       "url": "https://doi.org/10.1016/j.jpha.2015.11.005",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     },
     {
      "hash": "5b2eabdccc43fff462bb49d9111c35fecee05451cb21376a8dfc6cc1f9d4f3e9",
      "afirmacao_id": "cim.rel.dmso-cim",
      "veredito": "fora_de_contexto",
      "motivo": "O estudo avalia efeito inibitório de DMSO e DMF sobre Mycobacterium abscessus em ágar Columbia Blood com aplicação em ponto, não sobre Escherichia coli em Mueller-Hinton ajustado em cátions com gentamicina por microdiluição; a suscetibilidade a solventes varia entre espécies, meios e metodologias.",
      "conexao": "A fonte demonstra que solventes concentrados podem inibir bactérias, mas o contexto (espécie, meio, método, fármaco) difere demais para transferir a conclusão para a CIM de gentamicina em E. coli.",
      "trecho": "DMSO and DMF had an inhibitory effect on M. abscessus (n = 17 clinical isolates). This inhibitory effect was avoided by diluting DMSO 10-fold and DMF 10,000-fold.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "Mueller-Hinton ajustado em cátions",
       "agente": "gentamicina",
       "especie": "Escherichia coli",
       "faixaPh": "7,2–7,4",
       "finalidade": "sensibilidade do isolado",
       "faixaInoculo": "2–8 × 105 UFC/mL",
       "procedimento": "cim",
       "faixaTemperatura": "34–36 °C"
      },
      "contexto_fonte": {
       "faixa": "DMSO e DMF neat (undiluted) - 10,000-fold dilution",
       "especie": "Mycobacterium abscessus",
       "condicoes": "McFarland 0.5, incubação, leitura de zona de inibição em mm",
       "substrato": "Columbia Blood agar"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Mycobacterium abscessus",
        "experimento": "Escherichia coli"
       },
       {
        "campo": "substrato",
        "fonte": "Columbia Blood agar (difusão em ponto)",
        "experimento": "Mueller-Hinton ajustado em cátions (caldo/microdiluição)"
       },
       {
        "campo": "agente",
        "fonte": "DMSO e DMF como solventes testados",
        "experimento": "gentamicina"
       },
       {
        "campo": "metodo",
        "fonte": "difusão em ágar (zona de inibição)",
        "experimento": "microdiluição em caldo (CIM)"
       }
      ],
      "relacoes": [
       {
        "id": "dmso-cim",
        "aplica": "indeterminada",
        "porque": "As fontes mostram que solventes concentrados podem inibir bactérias (S1 em M. abscessus, S2 em geral), mas não há dado sobre concentração de DMSO nos poços deste experimento com E. coli e gentamicina em Mueller-Hinton; sem essa informação, não é possível afirmar se a CIM foi artificialmente reduzida."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-11-25T00:56:02.537948+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F285",
       "titulo": "Antimicrobial effect of dimethyl sulfoxide and N, N-Dimethylformamide on Mycobacterium abscessus: Implications for antimicrobial susceptibility testing.",
       "autores": "Kirkwood, Z.I.; Millar, B.C.; Downey, D.G.; Moore, J.E.",
       "ano": 2018,
       "periodico": "International Journal of Mycobacteriology, 7(2), 134-136",
       "doi": "10.4103/ijmy.ijmy_35_18",
       "pmid": "29900888",
       "pmcid": null,
       "url": "https://doi.org/10.4103/ijmy.ijmy_35_18",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     }
    ]
   }
  },
  {
   "procedimento": "desinfestacao",
   "titulo": "Desinfestação de explantes · Solanum tuberosum (batata)",
   "contexto": {
    "procedimento": "desinfestacao",
    "especie": "Solanum tuberosum (batata)",
    "finalidade": "mudas para venda",
    "meio": "MS",
    "substrato": "sacarose",
    "agente": "etanol + hipoclorito de sódio",
    "gelificante": "ágar",
    "material": "segmento nodal",
    "faixaDose": "0,5–1,5%"
   },
   "porAfirmacao": {
    "desinfestacao.int.tratamento-escolhido": [
     {
      "hash": "216887efb882bdad8dc301af6a5b1ec91a19222084bf9809a10c4ca5ca51f11e",
      "afirmacao_id": "desinfestacao.int.tratamento-escolhido",
      "veredito": "nao_sustenta",
      "motivo": "O resumo trata da diversidade e ativação de bactérias endofíticas em mamão, sem avaliar protocolos de desinfestação com etanol e NaOCl, taxas de aproveitamento em batata ou critérios de escolha entre tratamentos dentro da incerteza. Além disso, trata-se apenas de um resumo em espécie distinta.",
      "conexao": "A fonte não autoriza concluir nada sobre a eficácia do tratamento com etanol 70% + NaOCl 1% em batata nem sobre a decisão estatística entre tratamentos, servindo apenas como suporte conceitual sobre a persistência de endofíticos após esterilização superficial.",
      "trecho": "Surface-sterilized axillary shoot-buds of papaya 'Arka Surya' revealed high bacterial diversity as per 16S rRNA metagene amplicon sequencing (6 phyla, 10 classes, 21 families) with an abundance of Pseudomonas (Gammaproteobacteria), which also formed a common contaminant for in vitro cultured field explants.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "agente": "etanol + hipoclorito de sódio",
       "especie": "Solanum tuberosum (batata)",
       "material": "segmento nodal",
       "faixaDose": "0,5–1,5%",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "desinfestacao"
      },
      "contexto_fonte": {
       "faixa": "não informado",
       "especie": "Carica papaya (mamão)",
       "condicoes": "brotos axilares de campo esterilizados superficialmente e culturas in vitro estabelecidas",
       "substrato": "não informado"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Carica papaya (mamão)",
        "experimento": "Solanum tuberosum (batata)"
       },
       {
        "campo": "procedimento",
        "fonte": "caracterização molecular e microscópica de endofíticos",
        "experimento": "desinfestação com etanol 70% + NaOCl 1%"
       }
      ],
      "relacoes": [
       {
        "id": "matriz-contaminacao",
        "aplica": "indeterminada",
        "porque": "A fonte S2 não compara plantas-matrizes manejadas em casa de vegetação com material de campo quanto à carga de contaminação superficial nem à duração da desinfestação."
       },
       {
        "id": "endofitico-aproveitaveis",
        "aplica": "sim",
        "porque": "S2 mostra que bactérias endofíticas sobrevivem à esterilização superficial e podem se manifestar posteriormente como contaminantes no meio de cultura, reduzindo o aproveitamento dos explantes."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-12-06T18:45:27.250622+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F53",
       "titulo": "Diverse cellular colonizing endophytic bacteria in field shoots and in vitro cultured papaya with physiological and functional implications",
       "autores": "Thomas, P.; Agrawal, M.; Bharathkumar, C. B.",
       "ano": 2018,
       "periodico": "Physiologia Plantarum, 166(3), 729-747",
       "doi": "10.1111/ppl.12825",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1111/ppl.12825",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "ee7e5947a1b63ef70bdc4cf0b03c2aa660475aadc1b211c023680e73b8181c90",
      "afirmacao_id": "desinfestacao.int.tratamento-escolhido",
      "veredito": "nao_sustenta",
      "motivo": "O resumo trata de criopreservação de ápices caulinares em Citrus e da identificação de endófitos bacterianos com antibióticos, não trazendo dados sobre desinfestação de batata com etanol e NaOCl, nem critérios de escolha entre tratamentos dentro da margem de incerteza.",
      "conexao": "A fonte não autoriza concluir sobre a eficácia do tratamento escolhido (72,5% de aproveitamento) nem sobre a comparação com o segundo colocado.",
      "trecho": "Here, we describe the methods used to minimize microbial contamination during the tissue culture initiation process. We also discuss the occurrence and possible elimination of endophytes after extended in vitro culture and during recovery after liquid nitrogen exposure.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "agente": "etanol + hipoclorito de sódio",
       "especie": "Solanum tuberosum (batata)",
       "material": "segmento nodal",
       "faixaDose": "0,5–1,5%",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "desinfestacao"
      },
      "contexto_fonte": {
       "faixa": "não informado no resumo",
       "especie": "Citrus",
       "condicoes": "criopreservação de ápices caulinares em banco de germoplasma",
       "substrato": "não informado no resumo"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Citrus",
        "experimento": "Solanum tuberosum (batata)"
       },
       {
        "campo": "procedimento",
        "fonte": "criopreservação de ápices caulinares",
        "experimento": "desinfestacao de segmento nodal"
       }
      ],
      "relacoes": [
       {
        "id": "matriz-contaminacao",
        "aplica": "indeterminada",
        "porque": "O resumo apenas lista diferentes origens do material vegetal (campo, casa de vegetação, câmara de crescimento ou in vitro), sem apresentar dados que comparem a carga microbiana ou o tempo de desinfestação entre eles."
       },
       {
        "id": "endofitico-aproveitaveis",
        "aplica": "indeterminada",
        "porque": "A fonte confirma que endófitos bacterianos persistem mesmo após esterilização superficial e cultivo in vitro, mas não quantifica a redução de explantes aproveitáveis na desinfestação inicial de batata."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-12-06T18:45:27.015943+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F52",
       "titulo": "Minimizing the deleterious effects of endophytes in plant shoot tip cryopreservation",
       "autores": "Volk, G. M.; Bonnart, R.; Oliveira, A. C.; Henk, A. D.",
       "ano": 2022,
       "periodico": "Applications in Plant Sciences, 10(5)",
       "doi": "10.1002/aps3.11489",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1002/aps3.11489",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "desinfestacao.int.origem-da-contaminacao": [
     {
      "hash": "099d9b58287d067d07527ef4c1889f6d75d013a812dcfaa36a652b67e0f73a87",
      "afirmacao_id": "desinfestacao.int.origem-da-contaminacao",
      "veredito": "nao_sustenta",
      "motivo": "S3 descreve apenas a cinética geral de morte microbiana por calor ou agentes químicos e fatores como carga inicial, biofilme e matéria orgânica, sem abordar cultura de tecidos vegetais ou contaminação endofítica. Assim, a fonte não traz evidência para concluir que a persistência da contaminação decorre do material vegetal e não da desinfestação.",
      "conexao": "A fonte autoriza apenas considerar que cargas microbianas iniciais maiores ou presença de biofilme exigem maior tempo de exposição ao agente químico, mas não permite atribuir a falha ao material vegetal em detrimento do protocolo de desinfestação.",
      "trecho": "Uma população de bactérias tratada com calor ou com um agente químico costuma morrer a uma taxa constante: a cada minuto morre a mesma fração do que sobrou. … Daí sai que, com a mesma taxa, uma população inicial maior leva mais tempo para ser eliminada.",
      "trecho_origem": "ficha_leitura",
      "trecho_verificado": true,
      "secao": "Cap. 7 — Controle do crescimento microbiano (taxa de morte microbiana), p. 181-182",
      "contexto": {
       "meio": "MS",
       "agente": "etanol + hipoclorito de sódio",
       "especie": "Solanum tuberosum (batata)",
       "material": "segmento nodal",
       "faixaDose": "0,5–1,5%",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "desinfestacao"
      },
      "contexto_fonte": {
       "faixa": "exemplo teórico de 90% de morte por minuto",
       "especie": "não se aplica (populações bacterianas em geral)",
       "condicoes": "tratamento com calor ou agente químico em modelo geral de microbiologia",
       "substrato": "não especificado"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "populações bacterianas em geral, sem tecido vegetal",
        "experimento": "Solanum tuberosum (batata), segmento nodal"
       },
       {
        "campo": "procedimento",
        "fonte": "modelo geral de controle microbiano por calor ou agente químico",
        "experimento": "desinfestação in vitro com etanol + hipoclorito de sódio (0,5–1,5%)"
       }
      ],
      "relacoes": [
       {
        "id": "matriz-contaminacao",
        "aplica": "sim",
        "porque": "S3 mostra que uma população inicial maior de microrganismos exige mais tempo de exposição para ser eliminada à mesma taxa de morte, mecanismo compatível com material de campo exigir desinfestação mais longa que matriz em casa de vegetação."
       },
       {
        "id": "endofitico-aproveitaveis",
        "aplica": "indeterminada",
        "porque": "S3 não trata de bactérias endofíticas protegidas no interior de tecidos vegetais nem de seu impacto sobre explantes aproveitáveis in vitro."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-12-06T18:45:16.049094+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "livro:tortora-microbiologia-14ed",
       "titulo": "Microbiologia",
       "autores": "Tortora, G. J.; Case, C. L.; Bair III, W. B.; Weber, D.; Funke, B. R.",
       "ano": 2025,
       "periodico": "Porto Alegre: Artmed, 14. ed. (e-pub)",
       "doi": null,
       "pmid": null,
       "pmcid": null,
       "url": null,
       "nivel": "livro_classico",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "e35f444618a59a02daaeb9738210d3efcc5f599c96505c4bf0d6f75d6e14f24f",
      "afirmacao_id": "desinfestacao.int.origem-da-contaminacao",
      "veredito": "sustenta_em_parte",
      "motivo": "O resumo confirma o princípio de que bactérias endofíticas intracelulares sobrevivem à esterilização superficial e podem crescer no meio de cultura como contaminantes. Contudo, trata-se apenas de um resumo, não testa diferentes concentrações de desinfestante e foi realizado em mamão, não em batata.",
      "conexao": "A fonte autoriza interpretar que a contaminação persistente pode ter origem endofítica no material vegetal, mas não permite descartar falhas específicas do protocolo em batata sem testes adicionais.",
      "trecho": "Surface-sterilized axillary shoot-buds of papaya 'Arka Surya' revealed high bacterial diversity as per 16S rRNA metagene amplicon sequencing (6 phyla, 10 classes, 21 families) with an abundance of Pseudomonas (Gammaproteobacteria), which also formed a common contaminant for in vitro cultured field explants.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "agente": "etanol + hipoclorito de sódio",
       "especie": "Solanum tuberosum (batata)",
       "material": "segmento nodal",
       "faixaDose": "0,5–1,5%",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "desinfestacao"
      },
      "contexto_fonte": {
       "faixa": "não especificada no resumo",
       "especie": "Carica papaya (mamão)",
       "condicoes": "explantes de campo esterilizados superficialmente e culturas in vitro mantidas por 12-18 meses",
       "substrato": "não especificado no resumo"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Carica papaya (mamão)",
        "experimento": "Solanum tuberosum (batata)"
       },
       {
        "campo": "protocolo",
        "fonte": "esterilização superficial não detalhada no resumo",
        "experimento": "etanol + hipoclorito de sódio (0,5–1,5%)"
       }
      ],
      "relacoes": [
       {
        "id": "matriz-contaminacao",
        "aplica": "indeterminada",
        "porque": "O resumo cita explantes de campo e estoques in vitro, mas não compara o manejo da planta-matriz em casa de vegetação versus campo quanto à carga de contaminantes de superfície."
       },
       {
        "id": "endofitico-aproveitaveis",
        "aplica": "sim",
        "porque": "A fonte demonstra que bactérias endofíticas (como Pseudomonas) permanecem em explantes esterilizados superficialmente e podem crescer no meio de cultura, reduzindo o aproveitamento."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-12-06T18:45:15.815852+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F53",
       "titulo": "Diverse cellular colonizing endophytic bacteria in field shoots and in vitro cultured papaya with physiological and functional implications",
       "autores": "Thomas, P.; Agrawal, M.; Bharathkumar, C. B.",
       "ano": 2018,
       "periodico": "Physiologia Plantarum, 166(3), 729-747",
       "doi": "10.1111/ppl.12825",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1111/ppl.12825",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "1a1ce3123861d4f24753beeacbdafb208d1a899f84a4168f8ec7963b75d37b5b",
      "afirmacao_id": "desinfestacao.int.origem-da-contaminacao",
      "veredito": "sustenta",
      "motivo": "A fonte confirma o mecanismo da interpretação: microrganismos endofíticos vivem dentro dos tecidos vegetais, não são eliminados pela esterilização superficial e podem emergir posteriormente como contaminação bacteriana in vitro. Isso explica por que a contaminação persiste mesmo com a desinfestação superficial, apontando para a condição do material vegetal.",
      "conexao": "Autoriza concluir que a persistência bacteriana após desinfestação superficial é compatível com contaminação endofítica do material vegetal, mas não substitui testes específicos para confirmar a identidade do isolado na batata.",
      "trecho": "Endophytes, microorganisms living within plant tissues that are not eradicated after surface sterilization, can interfere with or inhibit the initiation and growth of in vitro cultures or the recovery of shoot tips after cryopreservation.",
      "trecho_origem": "texto_completo",
      "trecho_verificado": true,
      "secao": "PLANT–ENDOPHYTE RELATIONSHIPS",
      "contexto": {
       "meio": "MS",
       "agente": "etanol + hipoclorito de sódio",
       "especie": "Solanum tuberosum (batata)",
       "material": "segmento nodal",
       "faixaDose": "0,5–1,5%",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "desinfestacao"
      },
      "contexto_fonte": {
       "faixa": "não especificada para hipoclorito",
       "especie": "múltiplas espécies (ex.: Citrus L., Ipomoea batatas, Populus L.)",
       "condicoes": "cultura in vitro e criopreservação de ápices caulinares",
       "substrato": "sacarose"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Citrus L., Ipomoea batatas, Populus L. e outras",
        "experimento": "Solanum tuberosum (batata)"
       },
       {
        "campo": "procedimento",
        "fonte": "iniciação in vitro e criopreservação de ápices caulinares",
        "experimento": "desinfestação de segmento nodal com etanol + hipoclorito de sódio (0,5–1,5%)"
       }
      ],
      "relacoes": [
       {
        "id": "matriz-contaminacao",
        "aplica": "sim",
        "porque": "A fonte relata que o cultivo da planta-matriz em casa de vegetação e a coleta de brotações jovens e macias reduzem a carga de contaminantes e permitem estabelecer culturas limpas em comparação a material de campo."
       },
       {
        "id": "endofitico-aproveitaveis",
        "aplica": "sim",
        "porque": "A fonte descreve que bactérias endofíticas resistem à esterilização superficial, emergem no meio de cultura e inibem o crescimento e a proliferação dos explantes, reduzindo o aproveitamento."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-12-06T18:45:15.576241+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F52",
       "titulo": "Minimizing the deleterious effects of endophytes in plant shoot tip cryopreservation",
       "autores": "Volk, G. M.; Bonnart, R.; Oliveira, A. C.; Henk, A. D.",
       "ano": 2022,
       "periodico": "Applications in Plant Sciences, 10(5)",
       "doi": "10.1002/aps3.11489",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1002/aps3.11489",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "desinfestacao.dec.desinfestacao.repetir": [
     {
      "hash": "e829321da187d8676af9b953d722767950cc44b8927f4869c80a308ad5a041ea",
      "afirmacao_id": "desinfestacao.dec.desinfestacao.repetir",
      "veredito": "sustenta_em_parte",
      "motivo": "O resumo apoia o princípio estatístico geral de que amostras pequenas reduzem o poder estatístico e a chance de detectar um efeito verdadeiro, o que sustenta a lógica de repetir o ensaio com mais unidades quando os tratamentos não se separam. Contudo, a fonte é da área de neurociência e não define o número mínimo de 30 explantes por tratamento para desinfestação vegetal.",
      "conexao": "A fonte autoriza justificar a necessidade de aumentar o tamanho amostral para melhorar a detecção de diferenças reais, mas não comprova que 30 explantes sejam suficientes ou ideais neste ensaio.",
      "trecho": "A study with low statistical power has a reduced chance of detecting a true effect, but it is less well appreciated that low power also reduces the likelihood that a statistically significant result reflects a true effect.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "agente": "etanol + hipoclorito de sódio",
       "especie": "Solanum tuberosum (batata)",
       "material": "segmento nodal",
       "faixaDose": "0,5–1,5%",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "desinfestacao"
      },
      "contexto_fonte": {
       "faixa": "não informada",
       "especie": "não aplicável (estudos em neurociência)",
       "condicoes": "revisão metodológica sobre poder estatístico em neurociência",
       "substrato": "não aplicável"
      },
      "divergencias": [
       {
        "campo": "area_modelo",
        "fonte": "estudos em neurociência",
        "experimento": "desinfestação de Solanum tuberosum (batata) em meio MS"
       },
       {
        "campo": "tamanho_amostral",
        "fonte": "não especifica número mínimo de amostras",
        "experimento": "pelo menos 30 explantes por tratamento"
       }
      ],
      "relacoes": [],
      "status_curadoria": "pendente",
      "criado_em": "2026-12-06T18:44:09.750147+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F192",
       "titulo": "Power failure: why small sample size undermines the reliability of neuroscience.",
       "autores": "Button, K.S.; Ioannidis, J.P.A.; Mokrysz, C.; et al.",
       "ano": 2013,
       "periodico": "Nature Reviews Neuroscience, 14(5), 365-376",
       "doi": "10.1038/nrn3475",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1038/nrn3475",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     }
    ],
    "desinfestacao.dec.desinfestacao.identificar": [
     {
      "hash": "f7dc315c1e9bb32a024654e29603be37b8b6a25c6dab3c5bb463bf92c0db741e",
      "afirmacao_id": "desinfestacao.dec.desinfestacao.identificar",
      "veredito": "sustenta_em_parte",
      "motivo": "O resumo apoia a estratégia de identificar endófitos e testar a sensibilidade a antibióticos (como difusão em disco de Kirby-Bauer) para direcionar melhor o tratamento antimicrobiano. Contudo, trata-se apenas de um resumo, não aborda a fitotoxicidade de antibióticos escolhidos sem teste e foi realizado em contexto distinto.",
      "conexao": "A fonte autoriza adotar testes de sensibilidade a antibióticos para direcionar o controle de bactérias endofíticas, mas não fornece dados de eficácia ou fitotoxicidade para batata.",
      "trecho": "These were identified using the MinION Oxford Nanopore system and Kirby-Bauer disc diffusion assays to examine the bacterial responses to antibiotic exposure. The methods used in this case study could be applied to identify endophytes to better target antimicrobial treatments of plant tissue collections.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "agente": "etanol + hipoclorito de sódio",
       "especie": "Solanum tuberosum (batata)",
       "material": "segmento nodal",
       "faixaDose": "0,5–1,5%",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "desinfestacao"
      },
      "contexto_fonte": {
       "faixa": "não informada no resumo",
       "especie": "Citrus",
       "condicoes": "criopreservação de ápices caulinares em bancos de germoplasma",
       "substrato": "não informado no resumo"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Citrus",
        "experimento": "Solanum tuberosum (batata)"
       },
       {
        "campo": "procedimento",
        "fonte": "criopreservação de ápices caulinares em banco de germoplasma",
        "experimento": "desinfestação de segmento nodal para mudas para venda"
       }
      ],
      "relacoes": [
       {
        "id": "matriz-contaminacao",
        "aplica": "indeterminada",
        "porque": "A fonte apenas cita que os tecidos podem vir de campo ou casa de vegetação, sem comparar a carga de contaminação de superfície nem o tempo de desinfestação entre essas origens."
       },
       {
        "id": "endofitico-aproveitaveis",
        "aplica": "sim",
        "porque": "O resumo confirma que bactérias endofíticas persistem após a esterilização superficial e durante o cultivo in vitro, exigindo identificação e tratamento antimicrobiano direcionado para minimizar seus efeitos deletérios."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-12-06T14:21:53.639277+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F52",
       "titulo": "Minimizing the deleterious effects of endophytes in plant shoot tip cryopreservation",
       "autores": "Volk, G. M.; Bonnart, R.; Oliveira, A. C.; Henk, A. D.",
       "ano": 2022,
       "periodico": "Applications in Plant Sciences, 10(5)",
       "doi": "10.1002/aps3.11489",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1002/aps3.11489",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "desinfestacao.dec.desinfestacao.matrizes": [
     {
      "hash": "1aa3284347fc4fa8d76bbda1d3ebc5d992c4ec2e1e64347007729fc588dfd552",
      "afirmacao_id": "desinfestacao.dec.desinfestacao.matrizes",
      "veredito": "nao_sustenta",
      "motivo": "O resumo apenas menciona que tecidos de campo ou casa de vegetação são fontes de ápices caulinares e que o artigo descreve métodos para minimizar a contaminação na iniciação, sem apresentar resultados comparativos, dados sobre irrigação ou pulverização preventiva.",
      "conexao": "A fonte não autoriza concluir que manter matrizes em casa de vegetação sem molhar a parte aérea reduz a carga de contaminantes em relação ao campo.",
      "trecho": "Surface-sterilized plant tissues grown in the field, greenhouse/screenhouse, growth chamber, or in vitro are the source of shoot tips subjected to vitrification-based cryopreservation methods. Here, we describe the methods used to minimize microbial contamination during the tissue culture initiation process.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "agente": "etanol + hipoclorito de sódio",
       "especie": "Solanum tuberosum (batata)",
       "material": "segmento nodal",
       "faixaDose": "0,5–1,5%",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "desinfestacao"
      },
      "contexto_fonte": {
       "faixa": "não informada",
       "especie": "Citrus (estudos de caso)",
       "condicoes": "criopreservação de ápices caulinares em bancos de germoplasma (campo, casa de vegetação, câmara de crescimento ou in vitro)",
       "substrato": "não informado"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Citrus (estudos de caso)",
        "experimento": "Solanum tuberosum (batata)"
       },
       {
        "campo": "procedimento",
        "fonte": "criopreservação de ápices caulinares e identificação de endófitos",
        "experimento": "desinfestação de segmentos nodais para produção de mudas"
       }
      ],
      "relacoes": [
       {
        "id": "matriz-contaminacao",
        "aplica": "indeterminada",
        "porque": "O resumo de S1 apenas lista campo e casa de vegetação como origens de tecido e menciona métodos para minimizar contaminação na iniciação, sem apresentar dados comparativos ou mecanismos que confirmem a redução da carga microbiana pelo manejo em casa de vegetação."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-12-06T14:21:37.381925+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F52",
       "titulo": "Minimizing the deleterious effects of endophytes in plant shoot tip cryopreservation",
       "autores": "Volk, G. M.; Bonnart, R.; Oliveira, A. C.; Henk, A. D.",
       "ano": 2022,
       "periodico": "Applications in Plant Sciences, 10(5)",
       "doi": "10.1002/aps3.11489",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1002/aps3.11489",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "desinfestacao.dec.desinfestacao.suavizar": [
     {
      "hash": "0f5a43597ca39f065400e544ce58004aee76276f2d9d18099917b91d08e2db57",
      "afirmacao_id": "desinfestacao.dec.desinfestacao.suavizar",
      "veredito": "nao_sustenta",
      "motivo": "A fonte explica apenas o mecanismo geral de ação oxidativa do cloro e do hipoclorito de sódio sobre enzimas microbianas como desinfetante doméstico e industrial. Ela não aborda desinfestação de explantes vegetais, fitotoxicidade ao tecido, combinação com etanol 70% nem critérios para reduzir dose ou tempo.",
      "conexao": "S2 autoriza apenas compreender o mecanismo antimicrobiano do hipoclorito de sódio, mas não sustenta a decisão de ajustar a dose/tempo ou combinar com etanol 70% para reduzir a morte de explantes.",
      "trecho": "Na água, o cloro forma ácido hipocloroso (HOCl), que por sua vez se dissocia em H+ e íon hipoclorito (OCl-). As duas formas oxidam e desligam boa parte das enzimas da célula, mas o HOCl é a mais eficaz: sem carga, atravessa a parede celular quase tão depressa quanto a água, enquanto o OCl-, com carga negativa, não entra livremente …",
      "trecho_origem": "ficha_leitura",
      "trecho_verificado": true,
      "secao": "Cap. 7 — Controle do crescimento microbiano (agentes químicos: halogênios, cloro), p. 193",
      "contexto": {
       "meio": "MS",
       "agente": "etanol + hipoclorito de sódio",
       "especie": "Solanum tuberosum (batata)",
       "material": "segmento nodal",
       "faixaDose": "0,5–1,5%",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "desinfestacao"
      },
      "contexto_fonte": {
       "faixa": "não especificada",
       "especie": "não especificada (microrganismos em geral)",
       "condicoes": "desinfecção em casa e na indústria de alimentos",
       "substrato": "não especificado"
      },
      "divergencias": [
       {
        "campo": "procedimento",
        "fonte": "desinfecção doméstica e na indústria de alimentos",
        "experimento": "desinfestação de explantes vegetais (segmento nodal)"
       },
       {
        "campo": "agente",
        "fonte": "cloro/hipoclorito sem menção a etanol ou faixa de dose",
        "experimento": "etanol + hipoclorito de sódio (0,5–1,5%)"
       }
      ],
      "relacoes": [
       {
        "id": "naocl-contaminacao",
        "aplica": "sim",
        "porque": "S2 fundamenta o mecanismo antimicrobiano do hipoclorito ao mostrar que HOCl e OCl- oxidam e desligam enzimas celulares, embora não avalie diretamente explantes de batata."
       },
       {
        "id": "naocl-fitotoxicidade",
        "aplica": "indeterminada",
        "porque": "S2 trata apenas da ação do cloro sobre microrganismos e não apresenta evidências sobre dano oxidativo ou morte em tecidos vegetais."
       },
       {
        "id": "etanol-contaminacao",
        "aplica": "indeterminada",
        "porque": "S2 não menciona o uso de etanol ou sua combinação prévia com hipoclorito de sódio."
       },
       {
        "id": "solucao-contaminacao",
        "aplica": "indeterminada",
        "porque": "S2 não aborda estabilidade, armazenamento ou perda de cloro ativo da solução ao longo do tempo."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-12-06T18:45:36.832097+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "livro:tortora-microbiologia-14ed",
       "titulo": "Microbiologia",
       "autores": "Tortora, G. J.; Case, C. L.; Bair III, W. B.; Weber, D.; Funke, B. R.",
       "ano": 2025,
       "periodico": "Porto Alegre: Artmed, 14. ed. (e-pub)",
       "doi": null,
       "pmid": null,
       "pmcid": null,
       "url": null,
       "nivel": "livro_classico",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "58ebb287d098825b608e705f1375b18f4167f679d109345d4bf4ea83bc380a40",
      "afirmacao_id": "desinfestacao.dec.desinfestacao.suavizar",
      "veredito": "nao_sustenta",
      "motivo": "O resumo trata exclusivamente do mecanismo molecular (módulo PyMYB106-PyLAC12) do escurecimento de calos em Pinus yunnanensis via metabolismo de fenilpropanoides e flavonoides. Não há qualquer dado sobre desinfestação de explantes, uso de hipoclorito de sódio, imersão em etanol 70% ou redução de fitotoxicidade em Solanum tuberosum.",
      "conexao": "Esta fonte não autoriza nenhuma conclusão ou decisão sobre o ajuste de dose de hipoclorito de sódio ou uso de etanol 70% na desinfestação de batata.",
      "trecho": "Callus browning is the main obstacle in the process of in vitro culture of woody plants, which is more serious in conifers. Here, multi-omics integration and transgenic approaches are employed to dissect the regulatory network of callus browning in Pinus yunnanensis.",
      "trecho_origem": "resumo",
      "trecho_verificado": true,
      "secao": "Abstract",
      "contexto": {
       "meio": "MS",
       "agente": "etanol + hipoclorito de sódio",
       "especie": "Solanum tuberosum (batata)",
       "material": "segmento nodal",
       "faixaDose": "0,5–1,5%",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "desinfestacao"
      },
      "contexto_fonte": {
       "faixa": "não se aplica",
       "especie": "Pinus yunnanensis",
       "condicoes": "cultura in vitro de calos de conífera (análise multi-ômica e transgênica)",
       "substrato": "não informado no resumo"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Pinus yunnanensis",
        "experimento": "Solanum tuberosum (batata)"
       },
       {
        "campo": "procedimento",
        "fonte": "estudo molecular de escurecimento de calo",
        "experimento": "desinfestacao com etanol e hipoclorito de sódio"
       }
      ],
      "relacoes": [
       {
        "id": "naocl-contaminacao",
        "aplica": "indeterminada",
        "porque": "A fonte S1 não aborda desinfestação com hipoclorito de sódio nem contaminação de superfície, impossibilitando confirmar ou refutar a relação com base na evidência fornecida."
       },
       {
        "id": "naocl-fitotoxicidade",
        "aplica": "indeterminada",
        "porque": "Embora S1 mencione escurecimento de calos (browning), trata-se de um processo endógeno regulado por PyMYB106-PyLAC12 em conífera, não de fitotoxicidade oxidativa causada por NaOCl."
       },
       {
        "id": "etanol-contaminacao",
        "aplica": "indeterminada",
        "porque": "A fonte S1 não menciona imersão prévia em etanol 70% nem seus efeitos sobre a remoção de cera, ar ou microrganismos na superfície do explante."
       },
       {
        "id": "solucao-contaminacao",
        "aplica": "indeterminada",
        "porque": "A fonte S1 não trata de preparo, armazenamento ou perda de cloro ativo em soluções de hipoclorito de sódio."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-12-06T18:45:36.59861+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F54",
       "titulo": "PyMYB106-PyLAC12 Modulates Callus Browning Through Phenylpropanoid-Flavonoid Metabolism in Pinus yunnanensis",
       "autores": "Zhang, T.; Li, J.; Sun, X.; et al.",
       "ano": 2026,
       "periodico": "Plant, Cell & Environment",
       "doi": "10.1111/pce.70994",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1111/pce.70994",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": false
      }
     }
    ],
    "desinfestacao.rel.naocl-contaminacao": [
     {
      "hash": "810b7927a5dbd051330210da939733e8dc36ca6f0e7ba0da15c0388f95684bad",
      "afirmacao_id": "desinfestacao.rel.naocl-contaminacao",
      "veredito": "sustenta_em_parte",
      "motivo": "A fonte confirma que o NaOCl (0,50% v/v) reduz a contaminação de superfície, alcançando 80% de explantes limpos aos 20 min de exposição, e aponta que tempos menores (10 min) tendem a ser menos eficazes. Contudo, o estudo não testou variação de concentração de NaOCl (apenas 0,50%), usou HgCl2 como agente secundário e foi conduzido em gengibre, não em batata.",
      "conexao": "A fonte apoia o papel do NaOCl e do tempo de imersão na redução da contaminação de superfície em explantes, mas não permite transferir diretamente a faixa de 0,5–1,5% nem a combinação exclusiva com etanol para segmentos nodais de batata.",
      "trecho": "The purpose of this study was to develop a standard procedure of surface sterilization of explants of the Deribo Ethiopian ginger cultivar and its in vitro micropropagation media. For this purpose, the effects of three sterilization agents with three exposure (treatment) times were tested. Sodium hypochlorite (0.50% v/v) at 20 min treatment time yielded a significantly highest mean number (8.00 ± 1.73) of clean explants after three weeks of incubation ( Table 1 ; p ≤ 0.05). The treatment yielded 80% clean explants. NaOCl at 20 and 30 min treatment and 70% ethanol at 5 and 10 min treatment produced the highest mean numbers of live explants (7.33 ± 0.58 to 7.00 ± 1.00). But, the 70% ethanol (at all treatment times) was less effective in its disinfecting capacity.",
      "trecho_origem": "texto_completo",
      "trecho_verificado": true,
      "secao": "3.1. The Effects of Surface Sterilizers for Ginger Shoot Explants",
      "contexto": {
       "meio": "MS",
       "agente": "etanol + hipoclorito de sódio",
       "especie": "Solanum tuberosum (batata)",
       "material": "segmento nodal",
       "faixaDose": "0,5–1,5%",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "desinfestacao"
      },
      "contexto_fonte": {
       "faixa": "0,50% v/v de NaOCl por 10, 20 e 30 min",
       "especie": "Zingiber officinale Rosc (gengibre, cv. Deribo)",
       "condicoes": "ápices caulinares tratados com NaOCl seguidos de 0,25% HgCl2 por 10 min",
       "substrato": "não informado no trecho"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Zingiber officinale Rosc (gengibre)",
        "experimento": "Solanum tuberosum (batata)"
       },
       {
        "campo": "material",
        "fonte": "ápice caulinar (shoot tip)",
        "experimento": "segmento nodal"
       },
       {
        "campo": "agente",
        "fonte": "NaOCl combinado com 0,25% HgCl2",
        "experimento": "etanol + hipoclorito de sódio"
       },
       {
        "campo": "faixaDose",
        "fonte": "apenas 0,50% v/v (variando o tempo)",
        "experimento": "0,5–1,5%"
       }
      ],
      "relacoes": [
       {
        "id": "naocl-contaminacao",
        "aplica": "sim",
        "porque": "O mecanismo oxidativo do cloro ativo e o efeito do tempo de exposição na eliminação de microrganismos superficiais são consistentes com os resultados em S1 (80% de explantes limpos a 20 min com 0,50% NaOCl), embora S1 utilize HgCl2 associado e outra espécie."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-12-06T14:21:59.472449+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F51",
       "titulo": "Assessing the Efficacy of Broad-Spectrum Antibiotics in Controlling Bacterial Contamination in the In Vitro Micropropagation of Ginger (Zingiber officinale Rosc)",
       "autores": "Tewelde, S.; Patharajan, S.; Teka, Z.; et al.",
       "ano": 2020,
       "periodico": "The Scientific World Journal, 2020(1)",
       "doi": "10.1155/2020/6431301",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1155/2020/6431301",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ],
    "desinfestacao.rel.naocl-fitotoxicidade": [
     {
      "hash": "116c51d161e8b90df4a3c1b20b0da2f5a9d01668940de42e8649aa6a0be1014b",
      "afirmacao_id": "desinfestacao.rel.naocl-fitotoxicidade",
      "veredito": "fora_de_contexto",
      "motivo": "A fonte descreve o mecanismo oxidante do cloro sobre enzimas e ácidos nucleicos de microrganismos em desinfecção de superfícies hospitalares, lactários e água, sem abordar tecido vegetal. Não há dados sobre fitotoxicidade, clorose, escurecimento ou morte em explantes de Solanum tuberosum.",
      "conexao": "A fonte autoriza apenas compreender o mecanismo químico oxidante do cloro e a influência do pH na formação de HOCl, mas não sustenta diretamente o efeito fitotóxico em explantes vegetais.",
      "trecho": "O cloro e seus compostos são oxidantes: atacam enzimas e ácidos nucleicos e agem contra vírus, bactérias gram-positivas e gram-negativas, fungos, micobactérias e esporos.",
      "trecho_origem": "ficha_leitura",
      "trecho_verificado": true,
      "secao": "Cap. 3 — Métodos físicos e químicos de controle do crescimento microbiano (cloro e compostos clorados); páginas do e-boo",
      "contexto": {
       "meio": "MS",
       "agente": "etanol + hipoclorito de sódio",
       "especie": "Solanum tuberosum (batata)",
       "material": "segmento nodal",
       "faixaDose": "0,5–1,5%",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "desinfestacao"
      },
      "contexto_fonte": {
       "faixa": "0,02% (200 ppm) por 60 min; 1% (10.000 ppm) por 10 min",
       "especie": "microrganismos em geral (vírus, bactérias, fungos, micobactérias e esporos)",
       "condicoes": "pH <= 7, temperatura <= 25 °C, proteção contra luz solar; superfícies hospitalares, lactários, cozinhas e reservatórios de água",
       "substrato": "solução aquosa"
      },
      "divergencias": [
       {
        "campo": "material/alvo",
        "fonte": "superfícies hospitalares, lactários, cozinhas, reservatórios de água e microrganismos",
        "experimento": "segmento nodal de Solanum tuberosum (tecido vegetal)"
       },
       {
        "campo": "desfecho",
        "fonte": "controle microbiano e corrosão/descoloração de materiais",
        "experimento": "fitotoxicidade vegetal (clorose, escurecimento e morte do explante)"
       }
      ],
      "relacoes": [
       {
        "id": "naocl-fitotoxicidade",
        "aplica": "indeterminada",
        "porque": "S4 confirma o mecanismo oxidante do cloro sobre enzimas e ácidos nucleicos em microrganismos, mas não traz evidência sobre dano ao tecido vegetal (clorose, escurecimento ou morte) em explantes de batata."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-12-06T18:46:41.164751+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "livro:vermelho-praticas-microbiologia-2ed",
       "titulo": "Práticas de microbiologia",
       "autores": "Vermelho, Alane Beatriz; Pereira, Antônio Ferreira; Coelho, Rosalie Reed Rodrigues; Souto-Padrón, Thaís",
       "ano": 2019,
       "periodico": null,
       "doi": null,
       "pmid": null,
       "pmcid": null,
       "url": null,
       "nivel": "livro_classico",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "bd10d114dcfce4f5ca97e8e2ee7d9b684084d106076d7744050801599bc9902c",
      "afirmacao_id": "desinfestacao.rel.naocl-fitotoxicidade",
      "veredito": "sustenta_em_parte",
      "motivo": "A fonte confirma o mecanismo bioquímico geral pelo qual o hipoclorito de sódio atua (oxidação e inativação de enzimas celulares pelo HOCl e OCl-). Contudo, trata apenas de desinfecção microbiana em geral e não apresenta dados sobre fitotoxicidade em explantes vegetais, clorose, escurecimento ou faixas de concentração para Solanum tuberosum.",
      "conexao": "Autoriza explicar o mecanismo oxidativo do cloro sobre enzimas celulares, mas não autoriza concluir diretamente sobre os sintomas de fitotoxicidade ou a dose letal no explante de batata.",
      "trecho": "As duas formas oxidam e desligam boa parte das enzimas da célula, mas o HOCl é a mais eficaz: sem carga, atravessa a parede celular quase tão depressa quanto a água, enquanto o OCl-, com carga negativa, não entra livremente na célula.",
      "trecho_origem": "ficha_leitura",
      "trecho_verificado": true,
      "secao": "Cap. 7 — Controle do crescimento microbiano (agentes químicos: halogênios, cloro), p. 193",
      "contexto": {
       "meio": "MS",
       "agente": "etanol + hipoclorito de sódio",
       "especie": "Solanum tuberosum (batata)",
       "material": "segmento nodal",
       "faixaDose": "0,5–1,5%",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "desinfestacao"
      },
      "contexto_fonte": {
       "faixa": "não informada",
       "especie": "microrganismos em geral (não especificada)",
       "condicoes": "controle do crescimento microbiano com agentes químicos (halogênios/cloro)",
       "substrato": "água / ambiente doméstico e indústria de alimentos"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "microrganismos em geral (sem ensaio em tecido vegetal)",
        "experimento": "Solanum tuberosum (batata), segmento nodal"
       },
       {
        "campo": "faixaDose",
        "fonte": "não informada",
        "experimento": "0,5–1,5% de hipoclorito de sódio"
       }
      ],
      "relacoes": [
       {
        "id": "naocl-fitotoxicidade",
        "aplica": "indeterminada",
        "porque": "A fonte S3 confirma o mecanismo de oxidação e inativação enzimática pelo hipoclorito de sódio (via HOCl e OCl-), mas não avalia tecido vegetal nem a faixa de 0,5–1,5% em explantes de batata, faltando evidência direta da fitotoxicidade nessas condições."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-12-06T18:46:40.936733+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "livro:tortora-microbiologia-14ed",
       "titulo": "Microbiologia",
       "autores": "Tortora, G. J.; Case, C. L.; Bair III, W. B.; Weber, D.; Funke, B. R.",
       "ano": 2025,
       "periodico": "Porto Alegre: Artmed, 14. ed. (e-pub)",
       "doi": null,
       "pmid": null,
       "pmcid": null,
       "url": null,
       "nivel": "livro_classico",
       "status": "semente",
       "texto_aberto": false
      }
     },
     {
      "hash": "6d123f319bdfbaa38933883bce3fb12ffcea9523b10812ea53fabeb49b506d8e",
      "afirmacao_id": "desinfestacao.rel.naocl-fitotoxicidade",
      "veredito": "sustenta_em_parte",
      "motivo": "A fonte confirma que concentrações mais altas de NaOCl podem causar danos aos tecidos dos explantes e levar à morte do explante, mas essa observação aparece apenas como ressalva na discussão, sem testar uma faixa crescente de NaOCl (apenas 0,50% v/v foi avaliado) e sem detalhar clorose, escurecimento ou o mecanismo oxidativo. Além disso, o estudo foi feito em gengibre com ápices caulinares e em combinação com HgCl2, não em segmentos nodais de batata.",
      "conexao": "A fonte autoriza concluir que o NaOCl pode causar dano tecidual e morte de explantes em concentrações elevadas, mas não fornece dados diretos sobre a faixa de 0,5–1,5% ou sobre a sensibilidade específica de segmentos nodais de batata.",
      "trecho": "Anyway, care has to be taken that higher concentration of NaOCl (0.50% v/v), and other agents might cause some damage to the tissues of the explants to cause more contamination and death of explants [ 29 , 32 , 33 ].",
      "trecho_origem": "passagem",
      "trecho_verificado": true,
      "secao": "3.1. The Effects of Surface Sterilizers for Ginger Shoot Explants",
      "contexto": {
       "meio": "MS",
       "agente": "etanol + hipoclorito de sódio",
       "especie": "Solanum tuberosum (batata)",
       "material": "segmento nodal",
       "faixaDose": "0,5–1,5%",
       "substrato": "sacarose",
       "finalidade": "mudas para venda",
       "gelificante": "ágar",
       "procedimento": "desinfestacao"
      },
      "contexto_fonte": {
       "faixa": "0,50% v/v NaOCl por 10, 20 e 30 min",
       "especie": "Zingiber officinale Rosc (gengibre, cv. Deribo)",
       "condicoes": "ápices caulinares tratados com NaOCl em combinação com 0,25% HgCl2 por 10 min",
       "substrato": "não especificado nos trechos"
      },
      "divergencias": [
       {
        "campo": "especie",
        "fonte": "Zingiber officinale Rosc (gengibre)",
        "experimento": "Solanum tuberosum (batata)"
       },
       {
        "campo": "material",
        "fonte": "ápice caulinar (shoot tip)",
        "experimento": "segmento nodal"
       },
       {
        "campo": "agente",
        "fonte": "NaOCl (0,50% v/v) combinado com HgCl2 (0,25%)",
        "experimento": "etanol + hipoclorito de sódio"
       },
       {
        "campo": "faixaDose",
        "fonte": "apenas 0,50% v/v testado para NaOCl",
        "experimento": "0,5–1,5%"
       }
      ],
      "relacoes": [
       {
        "id": "naocl-fitotoxicidade",
        "aplica": "sim",
        "porque": "A relação geral de que doses mais altas de NaOCl aumentam o dano tecidual e a morte de explantes aplica-se ao ensaio, pois a fonte aponta que concentrações elevadas do agente danificam os tecidos; contudo, a intensidade do efeito depende da espécie, do tipo de explante e da faixa de concentração utilizada."
       }
      ],
      "status_curadoria": "pendente",
      "criado_em": "2026-12-06T18:46:40.679001+00:00",
      "papel": "cache",
      "fonte": {
       "chave_externa": "F51",
       "titulo": "Assessing the Efficacy of Broad-Spectrum Antibiotics in Controlling Bacterial Contamination in the In Vitro Micropropagation of Ginger (Zingiber officinale Rosc)",
       "autores": "Tewelde, S.; Patharajan, S.; Teka, Z.; et al.",
       "ano": 2020,
       "periodico": "The Scientific World Journal, 2020(1)",
       "doi": "10.1155/2020/6431301",
       "pmid": null,
       "pmcid": null,
       "url": "https://doi.org/10.1155/2020/6431301",
       "nivel": "artigo",
       "status": "semente",
       "texto_aberto": true
      }
     }
    ]
   }
  }
 ]
};
