/* BioInsight — finalidades: o que se quer entregar ao fim (nunca algo genérico).
   Cada finalidade se desdobra em objetivos com meta, e cada objetivo é conferido por um
   teste do app: procedimento + métrica (ou condição do ensaio, "ctx.<variável>") + alvo.
   O registro do projeto acumula os resultados até a finalidade ser alcançada.

   origem: "material" (a lista vem do material: cultura de tecidos, fermentação) ou
           "procedimento" (ensaios em que o material é só o organismo-teste, como a CIM).
   aplica: { reinos, niveis, organismos (regex), procs } — onde a finalidade aparece.
   objetivos[]: { id, rotulo, teste: { proc, metrica, alvo: [op, valor | "@outraMetrica"] } ou null
                  (conferido à mão), ordena (produtividade | ciclo | qualidade), peso, conceitos,
                  fontes ou origemAlvo: "laboratorio" (meta adotada pelo laboratório, editável)
                  ou "pesquisador" (alvo null: sem meta prévia, o app só mostra o valor medido) }
   Fonte das finalidades de plantas: F290 (Loyola-Vargas e Ochoa-Alejo, 2018). */

var BioInsight = window.BioInsight || {};

(function () {
  var PLANTA = { reinos: ["planta"], niveis: ["tecido", "órgão"], procs: ["desinfestacao", "micropropagacao"] };
  // op null: objetivo sem meta prévia (o pesquisador define): o app mostra o valor medido, sem julgar
  var obj = function (id, rotulo, proc, metrica, op, valor, ordena, extra) {
    var o = { id: id, rotulo: rotulo, teste: proc ? { proc: proc, metrica: metrica, alvo: op ? [op, valor] : null } : null, ordena: ordena, peso: 1 };
    for (var k in (extra || {})) o[k] = extra[k];
    if (!o.fontes && !o.origemAlvo) o.origemAlvo = o.teste && !o.teste.alvo ? "pesquisador" : "laboratorio";
    return o;
  };

  BioInsight.FINALIDADES = {
    /* ---------- cultura de tecidos vegetais (vêm do material) ---------- */
    "planta.mudas-venda": {
      rotulo: "Mudas para venda (produção comercial)", curto: "mudas para venda", origem: "material", aplica: PLANTA, fontes: ["F290"], ordenaPadrao: "produtividade",
      explica: "Produzir mudas clonais em escala, com custo e prazo previsíveis.",
      objetivos: [
        obj("limpos", "Explantes aproveitáveis na desinfestação ≥ 70%", "desinfestacao", "melhorP", ">=", 0.7, "qualidade", { conceitos: ["desinf.aproveitaveis"] }),
        obj("taxa", "Taxa de multiplicação ≥ 3 brotos aproveitáveis por explante", "micropropagacao", "taxa", ">=", 3, "produtividade", { peso: 2, conceitos: ["micro.taxa-multiplicacao"] }),
        obj("hiper", "Hiperidricidade dentro do limite do laboratório", "micropropagacao", "hiper", "<=", "@limHiper", "qualidade", { conceitos: ["planta.hiperidricidade"] }),
        obj("subcultivos", "Meta alcançada dentro do limite de subcultivos", "micropropagacao", "sub", "<=", "@limSub", "ciclo", { conceitos: ["micro.subcultivos", "planta.somaclonal"] }),
        obj("fidelidade", "Fidelidade clonal confirmada (marcadores moleculares)", null, null, null, null, "qualidade", { conceitos: ["planta.fidelidade"], fontes: ["F132"] })
      ]
    },
    "planta.limpeza-clonal": {
      rotulo: "Limpeza clonal (mudas livres de vírus)", curto: "limpeza clonal", origem: "material", aplica: PLANTA, fontes: ["F290"], ordenaPadrao: "qualidade",
      explica: "Recuperar plantas sadias a partir de meristema e multiplicá-las sem perder a identidade do clone.",
      objetivos: [
        obj("limpos", "Explantes aproveitáveis na desinfestação ≥ 70%", "desinfestacao", "melhorP", ">=", 0.7, "qualidade", { conceitos: ["desinf.aproveitaveis"] }),
        obj("sem-endofitica", "Sem sinal de bactéria endofítica", "desinfestacao", "endofitica", "=", false, "qualidade", { conceitos: ["planta.endofitico"] }),
        obj("hiper", "Hiperidricidade dentro do limite do laboratório", "micropropagacao", "hiper", "<=", "@limHiper", "qualidade", { conceitos: ["planta.hiperidricidade"] }),
        obj("subcultivos", "Poucos subcultivos (risco de variação somaclonal)", "micropropagacao", "sub", "<=", "@limSub", "qualidade", { peso: 2, conceitos: ["planta.somaclonal"] }),
        obj("indexacao", "Indexação viral negativa (ELISA ou PCR)", null, null, null, null, "qualidade", { conceitos: ["planta.meristema"] })
      ]
    },
    "planta.conservacao": {
      rotulo: "Conservação in vitro (banco de germoplasma)", curto: "conservação in vitro", origem: "material", aplica: PLANTA, fontes: ["F290"], ordenaPadrao: "qualidade",
      explica: "Manter o material vivo e estável pelo maior intervalo possível entre subcultivos.",
      objetivos: [
        obj("lento", "Crescimento lento: até 1,5 broto aproveitável por explante", "micropropagacao", "taxa", "<=", 1.5, "qualidade", { conceitos: ["micro.taxa-multiplicacao"] }),
        obj("hiper", "Hiperidricidade dentro do limite do laboratório", "micropropagacao", "hiper", "<=", "@limHiper", "qualidade", { conceitos: ["planta.hiperidricidade"] }),
        obj("fidelidade", "Estabilidade genética conferida", null, null, null, null, "qualidade", { conceitos: ["planta.fidelidade"], fontes: ["F132"] })
      ]
    },
    "planta.pesquisa-protocolo": {
      rotulo: "Pesquisa de protocolo", curto: "pesquisa de protocolo", origem: "material", aplica: PLANTA, fontes: ["F290"], ordenaPadrao: "qualidade",
      explica: "Ajustar um protocolo novo comparando tratamentos com repetições suficientes. As metas são do pesquisador: o app mostra o que cada ensaio mediu, sem meta prévia.",
      // sem meta prévia (Matheus, 09/12): a pesquisa ainda define o que esperar; só o critério de sim/não fica
      objetivos: [
        obj("tratamentos", "Tratamentos comparados na multiplicação", "micropropagacao", "nTrat", null, null, "qualidade", { conceitos: ["planta.citocinina"] }),
        obj("otimo-dentro", "O melhor tratamento fica dentro da faixa testada", "micropropagacao", "doseNoExtremo", "=", false, "qualidade", { conceitos: ["planta.citocinina"] }),
        obj("repeticoes", "Explantes por tratamento (o menor n)", "micropropagacao", "minExplantes", null, null, "qualidade", { conceitos: ["micro.taxa-multiplicacao"] }),
        obj("desinf-trat", "Tratamentos de desinfestação comparados", "desinfestacao", "nTrat", null, null, "qualidade", { conceitos: ["planta.desinfestacao"] })
      ]
    },
    "planta.melhoramento": {
      rotulo: "Melhoramento genético (resgate de embriões, haploides, transformação)", curto: "melhoramento genético", origem: "material", aplica: PLANTA, fontes: ["F290"], ordenaPadrao: "qualidade",
      explica: "Regenerar plantas de embriões resgatados, de haploides ou de células transformadas, e conferir o que mudou no genoma.",
      objetivos: [
        obj("regenera", "O material regenera brotos (taxa acima de 1)", "micropropagacao", "taxa", ">", 1, "produtividade", { conceitos: ["micro.taxa-multiplicacao"] }),
        obj("variacao", "Variação genética conferida (marcadores ou ploidia)", null, null, null, null, "qualidade", { conceitos: ["planta.somaclonal"], fontes: ["F132"] })
      ]
    },

    /* ---------- concentração inibitória mínima (vêm do procedimento) ---------- */
    "cim.sensibilidade": {
      rotulo: "Sensibilidade de um isolado (CIM para decidir o antimicrobiano)", curto: "sensibilidade do isolado", origem: "procedimento", aplica: { procs: ["cim"] }, fontes: ["F99", "F169"], ordenaPadrao: "qualidade",
      explica: "Medir a CIM de um isolado e classificá-lo como sensível ou resistente pelos pontos de corte.",
      objetivos: [
        obj("controles", "Controles de crescimento e de esterilidade válidos", "cim", "invalido", "=", false, "qualidade", { conceitos: ["cim.validade"], fontes: ["F169"] }),
        obj("replicas", "Réplicas concordam (dentro de uma diluição)", "cim", "concorda", "=", true, "qualidade", { conceitos: ["cim.reprodutibilidade"], fontes: ["F169"] }),
        obj("pontos-corte", "Pontos de corte informados para classificar", "cim", "temPontosCorte", "=", true, "qualidade", { conceitos: ["cim.ponto-de-corte"], fontes: ["F99"] }),
        obj("referencia", "Cepa de referência testada junto", "cim", "temReferencia", "=", true, "qualidade", { conceitos: ["cim.qualidade"], fontes: ["F99"] })
      ]
    },
    "cim.triagem": {
      rotulo: "Triagem de extrato ou composto novo", curto: "triagem de composto", origem: "procedimento", aplica: { procs: ["cim"] }, fontes: ["F100", "F170"], ordenaPadrao: "qualidade",
      explica: "Descobrir se um extrato ou composto inibe a bactéria, e em que concentração.",
      objetivos: [
        obj("controles", "Controles válidos", "cim", "invalido", "=", false, "qualidade", { conceitos: ["cim.validade"], fontes: ["F169"] }),
        obj("solvente", "DMSO no poço até 1%", "cim", "ctx.dmso", "<=", 1, "qualidade", { conceitos: ["cim.solvente"], fontes: ["F170"] }),
        obj("dentro-faixa", "A CIM cai dentro das concentrações testadas", "cim", "tudoAcima", "=", false, "produtividade", { conceitos: ["cim.valor"], fontes: ["F100"] }),
        obj("replicas", "Réplicas concordam", "cim", "concorda", "=", true, "qualidade", { conceitos: ["cim.reprodutibilidade"], fontes: ["F169"] })
      ]
    },
    "cim.vigilancia": {
      rotulo: "Vigilância de resistência e controle de qualidade", curto: "vigilância de resistência", origem: "procedimento", aplica: { procs: ["cim"] }, fontes: ["F99", "F169"], ordenaPadrao: "qualidade",
      explica: "Acompanhar a resistência de isolados ao longo do tempo com um método padronizado e auditável.",
      objetivos: [
        obj("referencia", "Cepa de referência testada junto", "cim", "temReferencia", "=", true, "qualidade", { conceitos: ["cim.qualidade"], fontes: ["F99"] }),
        obj("controles", "Controles válidos", "cim", "invalido", "=", false, "qualidade", { conceitos: ["cim.validade"], fontes: ["F169"] }),
        obj("pontos-corte", "Pontos de corte informados", "cim", "temPontosCorte", "=", true, "qualidade", { conceitos: ["cim.ponto-de-corte"], fontes: ["F99"] })
      ]
    },

    /* ---------- fermentação alcoólica (vêm do material: a levedura) ---------- */
    "etanol.combustivel": {
      rotulo: "Etanol combustível (destilaria)", curto: "etanol combustível", origem: "material", aplica: { organismos: "saccharomyces", procs: ["etanol"] }, fontes: ["F238", "F188"], ordenaPadrao: "produtividade",
      explica: "Converter o açúcar do caldo e do melaço em etanol com a maior eficiência e o menor tempo de dorna.",
      objetivos: [
        obj("eficiencia", "Eficiência de fermentação ≥ 90% do teórico", "etanol", "efic", ">=", 0.9, "produtividade", { peso: 2, conceitos: ["etanol.rendimento"], fontes: ["F238"] }),
        obj("residual", "Açúcar residual dentro do limite", "etanol", "residual", "<=", "@limRes", "produtividade", { conceitos: ["etanol.analise"] }),
        obj("sem-parada", "Sem fermentação parada", "etanol", "parada", "=", false, "qualidade", { conceitos: ["etanol.parada"] }),
        obj("tempo", "95% do etanol em até 12 h", "etanol", "t95", "<=", 12, "ciclo", { conceitos: ["prod.etanol"] })
      ]
    },
    "etanol.linhagem": {
      rotulo: "Seleção de linhagem ou fermento", curto: "seleção de linhagem", origem: "material", aplica: { organismos: "saccharomyces", procs: ["etanol"] }, fontes: ["F188", "F238"], ordenaPadrao: "qualidade",
      explica: "Escolher a levedura que fermenta bem e resiste às condições da usina (temperatura, etanol, ácido).",
      objetivos: [
        obj("eficiencia", "Eficiência ≥ 90% do teórico", "etanol", "efic", ">=", 0.9, "produtividade", { conceitos: ["etanol.rendimento"], fontes: ["F238"] }),
        obj("sem-parada", "Sem fermentação parada", "etanol", "parada", "=", false, "qualidade", { conceitos: ["etanol.parada"] }),
        obj("resistencia", "Viabilidade mantida no reciclo (contagem com azul de metileno ou tripano)", null, null, null, null, "qualidade", { conceitos: ["etanol.linhagem"], fontes: ["F188"] })
      ]
    }
  };

  /* Procedimentos de ensaio: a lista de finalidades vem do procedimento, não do material. */
  BioInsight.FINALIDADE_POR = { cim: "procedimento", qpcr: "procedimento", bradford: "procedimento", acidos: "procedimento", germinacao: "procedimento" };

  /* Finalidade dos exemplos de um clique. */
  BioInsight.FINALIDADE_EXEMPLO = { micropropagacao: "planta.mudas-venda", desinfestacao: "planta.mudas-venda", cim: "cim.sensibilidade", etanol: "etanol.combustivel" };
})();

if (typeof module !== "undefined" && module.exports) module.exports = BioInsight.FINALIDADES;
