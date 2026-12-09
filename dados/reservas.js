/* GERADO por ferramentas/salvar-reservas.mjs - não editar à mão.
   Resultados reais do processamento remoto, guardados para quando ele não responde. */
var BioInsight = window.BioInsight || {};
BioInsight.RESERVAS = {
  "trichoderma-ruido": {
    "salvoEm": "2026-11-15T22:37:05.867067+00:00",
    "resultado": {
      "ia": {
        "modelo": "baidu/ernie-5.5-flash-preview:free",
        "resumo": "O experimento ajustou um modelo de Monod para Trichoderma reesei em xilose, com mumax de 0,0994 1/h, Ks de 0,874 g/L e Yxs de 0,490 g/g. Entre os resumos, apenas R2 traz constantes de Monod comparáveis, obtidas em cultura contínua de T. reesei QM 9414 com xilose suplementada com sorbose. R1 e R3 descrevem enzimas (beta-xilosidase e endoglucanase I) e não fornecem parâmetros de crescimento.",
        "ressalvas": [
          "R2 utilizou meio com xilose (1%) suplementada com sorbose (0,3%) como indutor, em cultura contínua e pH 3,5, com constantes corrigidas para metabolismo endógeno; o experimento é descrito apenas como Monod em xilose, sem indicar linhagem, modo de cultivo ou pH.",
          "R1 e R3 referem-se a enzimas isoladas (beta-xilosidases e endoglucanase I) e não trazem parâmetros cinéticos de crescimento celular.",
          "As comparações com R2 devem ser vistas como referência qualitativa, dada a diferença de meio e de condições de cultivo."
        ],
        "validacao": [],
        "comparacoes": [
          {
            "texto": "O valor ajustado (0,0994 1/h) fica próximo do máximo de velocidade específica de 0,091 1/h relatado por R2 e está contido no IC95 (0,0841–0,1176 1/h). R2 obteve esse valor em pH 3,5, com correção para metabolismo endógeno.",
            "avaliacao": "dentro",
            "parametro": "mumax",
            "referencias": [
              "R2"
            ]
          },
          {
            "texto": "O Ks ajustado (0,874 g/L) é cerca de 1,9 vez o coeficiente de Michaelis-Menten de 0,469 kg/m3 (0,469 g/L) de R2, ficando acima do valor pontual. Ainda assim, o valor de R2 está contido no IC95 do experimento (0,202–3,777 g/L), que é largo.",
            "avaliacao": "acima",
            "parametro": "Ks",
            "referencias": [
              "R2"
            ]
          },
          {
            "texto": "O Yxs ajustado (0,490 g/g) é muito próximo do coeficiente de rendimento de 0,470 kg de células/kg de xilose de R2 e está contido no IC95 (0,453–0,530 g/g). R2 corrigiu esse rendimento para o metabolismo endógeno.",
            "avaliacao": "dentro",
            "parametro": "Yxs",
            "referencias": [
              "R2"
            ]
          },
          {
            "texto": "O KI não foi fornecido entre os parâmetros ajustados, e nenhum resumo traz uma constante de inibição utilizável para o modelo de Monod. R1 apenas descreve inibição competitiva por xilose em nível enzimático (beta-xilosidase), sem valor numérico.",
            "avaliacao": "sem_base",
            "parametro": "KI",
            "referencias": [
              "R1"
            ]
          }
        ]
      },
      "avisos": [],
      "duracaoMs": 69134,
      "referencias": {
        "base": "Europe PMC",
        "itens": [
          {
            "id": "R1",
            "ano": "2009",
            "doi": "10.1134/s0006297909090089",
            "pmid": "19916911",
            "titulo": "Isolation and properties of extracellular beta-xylosidases from fungi Aspergillus japonicus and Trichoderma reesei.",
            "autores": "Semenova MV, Drachevskaya MI, Sinitsyna OA, Gusakov AV, Sinitsyn AP.",
            "periodico": "Biochemistry. Biokhimiia"
          },
          {
            "id": "R2",
            "ano": "1992",
            "doi": "10.1002/bit.260390808",
            "pmid": "18601020",
            "titulo": "Cellulase production in continuous culture by Trichoderma reesei on xylose-based media.",
            "autores": "Schafner DW, Toledo RT.",
            "periodico": "Biotechnology and bioengineering"
          },
          {
            "id": "R3",
            "ano": "1991",
            "doi": "10.1111/j.1432-1033.1991.tb21062.x",
            "pmid": "1879420",
            "titulo": "The endo-1,4-beta-glucanase I from Trichoderma reesei. Action on beta-1,4-oligomers and polymers derived from D-glucose and D-xylose.",
            "autores": "Biely P, Vrsanská M, Claeyssens M.",
            "periodico": "European journal of biochemistry"
          }
        ],
        "total": 3,
        "consulta": "(TITLE:\"Trichoderma reesei\" OR ABSTRACT:\"Trichoderma reesei\") AND ((TITLE:\"xylose\" OR ABSTRACT:\"xylose\") OR (TITLE:\"xilose\" OR ABSTRACT:\"xilose\")) AND ABSTRACT:(Monod OR \"specific growth rate\" OR \"kinetic model\" OR \"growth kinetics\" OR \"kinetic parameters\")"
      },
      "processadoEm": "2026-11-15T22:37:06.235Z",
      "versaoPrograma": "0.4.0"
    }
  },
  "bacillus-limpa": {
    "salvoEm": "2026-11-15T22:37:51.499207+00:00",
    "resultado": {
      "ia": {
        "modelo": "baidu/ernie-5.5-flash-preview:free",
        "resumo": "O experimento ajustou um modelo de Monod para Bacillus subtilis em glicose, com mumax de 0,314 h⁻¹, Ks de 9,23 g/L e Yxs de 0,184 g/g. Entre os resumos, apenas R2 e R3 trazem valores comparáveis, ambos com taxas de crescimento e/ou rendimentos maiores; R3 também relata Yxs de 0,41 g/g. Nenhum resumo apresenta Ks de crescimento em glicose ou constante de inibição (KI), e os valores de Km em R1 e R4 referem-se a enzimas, não ao crescimento celular.",
        "ressalvas": [
          "Todos os resumos referem-se a Bacillus subtilis, mas as cepas e condições diferem do experimento: R1 (cepa AB2), R2 (B. subtilis natto), R3 (cepa engenheirada por CRISPRi) e R4 (enzima expressa em E. coli).",
          "R2 e R3 não usam modelo de Monod: R2 emprega modelos empíricos (Boltzmann e logístico), e R3 não descreve o modelo cinético. Por isso, as comparações de mumax são apenas indicativas.",
          "R1 e R4 tratam de caracterização de enzimas (colagenase, queratinase e α-L-arabinofuranosidase), não de cinética de crescimento.",
          "R5 não fornece valores numéricos de mumax, Ks ou Yxs; apenas indica que o controle da taxa de crescimento específica impacta positivamente a produção de AIA.",
          "Os parâmetros foram mantidos como fornecidos, sem recálculo ou correção."
        ],
        "validacao": [],
        "comparacoes": [
          {
            "texto": "O valor ajustado (0,314 h⁻¹) é inferior à taxa máxima de crescimento específico de 0,7362 h⁻¹ relatada para B. subtilis natto em batelada com glicose. O resumo não informa incerteza, o que impede avaliar sobreposição de intervalos.",
            "avaliacao": "abaixo",
            "parametro": "mumax",
            "referencias": [
              "R2"
            ]
          },
          {
            "texto": "O valor ajustado (0,314 h⁻¹) é cerca de metade da taxa específica de crescimento de 0,63 h⁻¹ relatada para uma cepa de B. subtilis modificada por CRISPRi (repressão de odhA e superexpressão de atpC, atpD e atpG) em meio mínimo.",
            "avaliacao": "abaixo",
            "parametro": "mumax",
            "referencias": [
              "R3"
            ]
          },
          {
            "texto": "O valor ajustado (0,184 g/g) é menos da metade do rendimento de 0,41 g DCW/g glicose relatado para a cepa de B. subtilis modificada por CRISPRi em meio mínimo.",
            "avaliacao": "abaixo",
            "parametro": "Yxs",
            "referencias": [
              "R3"
            ]
          },
          {
            "texto": "Nenhum resumo traz Ks de crescimento em glicose. Os valores de Km em R1 (0,31% e 0,27%) e R4 (1,93 e 8,9 mmol/L) são de caracterização enzimática e não são comparáveis.",
            "avaliacao": "sem_base",
            "parametro": "Ks",
            "referencias": [
              "R1",
              "R4"
            ]
          },
          {
            "texto": "Nenhum resumo apresenta constante de inibição (KI). Além disso, o modelo ajustado é Monod, que não inclui termo de inibição.",
            "avaliacao": "sem_base",
            "parametro": "KI",
            "referencias": []
          }
        ]
      },
      "avisos": [],
      "duracaoMs": 13281,
      "referencias": {
        "base": "Europe PMC",
        "itens": [
          {
            "id": "R1",
            "ano": "2025",
            "doi": "10.71150/jm.2509019",
            "pmid": "41486932",
            "titulo": "Proteolytic enzymes from Bacillus subtilis AB2 as antibiofilm adjuvants: Bioprocess optimization, mechanistic insights, and synergy with antibiotics.",
            "autores": "Baghdadi AM.",
            "periodico": "Journal of microbiology (Seoul, Korea)"
          },
          {
            "id": "R2",
            "ano": "2026",
            "doi": "10.1007/s13205-026-05082-6",
            "pmid": "42802759",
            "titulo": "Modeling the asymmetric metabolic shifts in poly-γ-glutamic acid batch fermentation using a non-linear Boltzmann approach.",
            "autores": "Hu S, Li H, Wang Y, Li W, Shang M, Sun F.",
            "periodico": "3 Biotech"
          },
          {
            "id": "R3",
            "ano": "2024",
            "doi": "10.1016/j.ijbiomac.2024.136037",
            "pmid": "39332549",
            "titulo": "Synergistic regulation of chassis cell growth and screening of promoters, signal peptides and fusion protein linkers for enhanced recombinant protein expression in Bacillus subtilis.",
            "autores": "Wang B, Wu Y, Lv X, Liu L, Li J, Du G, Chen J, Liu Y.",
            "periodico": "International journal of biological macromolecules"
          },
          {
            "id": "R4",
            "ano": "2024",
            "doi": "10.1016/j.pep.2024.106432",
            "pmid": "38232795",
            "titulo": "Purification and characterization of an α-l-arabinofuranosidase, α-l-AFase, for hydrolyzed ginsenoside Rc from Bacillus subtilis.",
            "autores": "Zhu L, Xu Q, Liu W, Xu Q, Zhang L, Gao X, Cai J.",
            "periodico": "Protein expression and purification"
          },
          {
            "id": "R5",
            "ano": "2022",
            "doi": "10.3390/microorganisms10122352",
            "pmid": "36557605",
            "titulo": "Analysis of the Propionate Metabolism in Bacillus subtilis during 3-Indolacetic Production.",
            "autores": "Castillo-Alfonso F, Quintana-Menéndez A, Vigueras-Ramírez G, Sales-Cruz AM, Rosales-Colunga LM, Olivares-Hernández R.",
            "periodico": "Microorganisms"
          }
        ],
        "total": 35,
        "consulta": "(TITLE:\"Bacillus subtilis\" OR ABSTRACT:\"Bacillus subtilis\") AND ((TITLE:\"glucose\" OR ABSTRACT:\"glucose\") OR (TITLE:\"glicose\" OR ABSTRACT:\"glicose\")) AND ABSTRACT:(Monod OR \"specific growth rate\" OR \"kinetic model\" OR \"growth kinetics\" OR \"kinetic parameters\")"
      },
      "processadoEm": "2026-11-15T22:38:17.424Z",
      "versaoPrograma": "0.4.0"
    }
  },
  "bacillus-inibicao": {
    "salvoEm": "2026-11-15T22:38:35.898897+00:00",
    "resultado": {
      "ia": {
        "modelo": "baidu/ernie-5.5-flash-preview:free",
        "resumo": "Os parâmetros ajustados descrevem o crescimento de Bacillus subtilis em glicose segundo o modelo de Haldane. As comparações possíveis indicam mumax e Yxs abaixo de valores relatados em outros contextos de B. subtilis, enquanto Ks e KI não possuem base comparável nos resumos fornecidos. Há diferenças relevantes de cepa, meio e condições de cultivo entre o experimento e os artigos.",
        "ressalvas": [
          "As comparações disponíveis são indiretas e envolvem cepas, meios ou produtos diferentes.",
          "Ks e KI não têm base direta nos resumos fornecidos.",
          "Os parâmetros foram mantidos exatamente como fornecidos, sem recálculo ou correção.",
          "Esta análise não constitui recomendação de dose nem avaliação regulatória."
        ],
        "validacao": [],
        "comparacoes": [
          {
            "texto": "O mumax ajustado, 0,339 h⁻¹, é inferior ao crescimento específico máximo de 0,7362 h⁻¹ relatado, porém esse valor vem de Bacillus subtilis natto em fermentação de polímero, não do mesmo organismo e condição do experimento.",
            "avaliacao": "abaixo",
            "parametro": "mumax",
            "referencias": [
              "R2"
            ]
          },
          {
            "texto": "Nenhum resumo fornece um valor de Ks comparável para crescimento em glicose.",
            "avaliacao": "sem_base",
            "parametro": "Ks",
            "referencias": []
          },
          {
            "texto": "O Yxs ajustado, 0,182 g/g, é inferior ao rendimento de biomassa de 0,41 g DCW/g glicose relatado, mas esse valor se refere a uma cepa engenheirada de Bacillus subtilis em meio mínimo.",
            "avaliacao": "abaixo",
            "parametro": "Yxs",
            "referencias": [
              "R3"
            ]
          },
          {
            "texto": "Nenhum resumo fornece uma constante de inibição KI comparável para o modelo de Haldane.",
            "avaliacao": "sem_base",
            "parametro": "KI",
            "referencias": []
          }
        ]
      },
      "avisos": [],
      "duracaoMs": 14878,
      "referencias": {
        "base": "Europe PMC",
        "itens": [
          {
            "id": "R1",
            "ano": "2025",
            "doi": "10.71150/jm.2509019",
            "pmid": "41486932",
            "titulo": "Proteolytic enzymes from Bacillus subtilis AB2 as antibiofilm adjuvants: Bioprocess optimization, mechanistic insights, and synergy with antibiotics.",
            "autores": "Baghdadi AM.",
            "periodico": "Journal of microbiology (Seoul, Korea)"
          },
          {
            "id": "R2",
            "ano": "2026",
            "doi": "10.1007/s13205-026-05082-6",
            "pmid": "42802759",
            "titulo": "Modeling the asymmetric metabolic shifts in poly-γ-glutamic acid batch fermentation using a non-linear Boltzmann approach.",
            "autores": "Hu S, Li H, Wang Y, Li W, Shang M, Sun F.",
            "periodico": "3 Biotech"
          },
          {
            "id": "R3",
            "ano": "2024",
            "doi": "10.1016/j.ijbiomac.2024.136037",
            "pmid": "39332549",
            "titulo": "Synergistic regulation of chassis cell growth and screening of promoters, signal peptides and fusion protein linkers for enhanced recombinant protein expression in Bacillus subtilis.",
            "autores": "Wang B, Wu Y, Lv X, Liu L, Li J, Du G, Chen J, Liu Y.",
            "periodico": "International journal of biological macromolecules"
          },
          {
            "id": "R4",
            "ano": "2024",
            "doi": "10.1016/j.pep.2024.106432",
            "pmid": "38232795",
            "titulo": "Purification and characterization of an α-l-arabinofuranosidase, α-l-AFase, for hydrolyzed ginsenoside Rc from Bacillus subtilis.",
            "autores": "Zhu L, Xu Q, Liu W, Xu Q, Zhang L, Gao X, Cai J.",
            "periodico": "Protein expression and purification"
          },
          {
            "id": "R5",
            "ano": "2022",
            "doi": "10.3390/microorganisms10122352",
            "pmid": "36557605",
            "titulo": "Analysis of the Propionate Metabolism in Bacillus subtilis during 3-Indolacetic Production.",
            "autores": "Castillo-Alfonso F, Quintana-Menéndez A, Vigueras-Ramírez G, Sales-Cruz AM, Rosales-Colunga LM, Olivares-Hernández R.",
            "periodico": "Microorganisms"
          }
        ],
        "total": 35,
        "consulta": "(TITLE:\"Bacillus subtilis\" OR ABSTRACT:\"Bacillus subtilis\") AND ((TITLE:\"glucose\" OR ABSTRACT:\"glucose\") OR (TITLE:\"glicose\" OR ABSTRACT:\"glicose\")) AND ABSTRACT:(Monod OR \"specific growth rate\" OR \"kinetic model\" OR \"growth kinetics\" OR \"kinetic parameters\")"
      },
      "processadoEm": "2026-11-15T22:38:37.561Z",
      "versaoPrograma": "0.4.0"
    }
  }
};
