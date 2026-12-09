/* BioInsight — catálogo de decisões por procedimento.
   Cada opção é disparada por um gatilho declarativo sobre as métricas que o procedimento
   devolve (resultado.metricas) e ordenada pelo objetivo em js/opcoes.js.

   Campos: id, tipo (ver BioInsight.TIPOS_DECISAO), sub (subtipo de ambiente), acao, porque
   ({métrica|f|pct|sci|int} é preenchido com o valor), gatilho {se, ou, nao}, intensidade
   ("fino" ajuste no mesmo caminho | "rota" mudança de caminho), custo e esforço (1 a 3),
   prazo ("imediato" | "proximo-lote" | "semanas"), nivel (operador | supervisor | direcao),
   evidencia (chaves de conceito do grafo, que levam às fichas), conferir (como confirmar),
   leva (procedimento que a opção pede), bloqueia, exigeValido, exclui, alerta, pesos.

   As opções são candidatas a testar, não receitas: a fundamentação de cada uma está nas
   fichas ligadas às chaves de "evidencia"; opção sem ficha aparece como "sem fonte ainda".

   Gatilhos também leem as condições do ensaio e o meio como "ctx.<variável>" (ctx.meio,
   ctx.gelificante, ctx.agente, ctx.suplementoN, ctx.finalidade...; lista em ensaio.variaveisConhecidas),
   e os textos aceitam {ctx.<variável>}. Atenção: valor ausente torna a condição falsa, então para
   EXCLUIR um caso escreva { nao: [["ctx.finalidade", "=", "x"]] } e não ["ctx.finalidade", "!=", "x"]. */

var BioInsight = window.BioInsight || {};

(function () {
  // atalho: o(id, tipo, intensidade, nivel, custo, prazo, gatilho, acao, porque, evidencia, conferir, extra)
  var o = function (id, tipo, intensidade, nivel, custo, prazo, gatilho, acao, porque, evidencia, conferir, extra) {
    var r = { id: id, tipo: tipo, intensidade: intensidade, nivel: nivel, custo: custo, prazo: prazo, gatilho: gatilho, acao: acao, porque: porque, evidencia: evidencia, conferir: conferir };
    for (var k in extra || {}) r[k] = extra[k];
    return r;
  };
  var SEMPRE = {};
  var BIO = "biosseguranca";

  BioInsight.CATALOGO_DECISOES = {

    /* ------------------------------------------------------------------ */
    batelada: [
      o("batelada.colher-otimo", "operacao", "fino", "operador", 1, "proximo-lote", { se: [["ganhoPct", ">=", 3]] },
        "Encerrar a batelada no ponto ótimo de colheita calculado", "A simulação prevê {ganhoPct|f}% a mais de produtividade só mudando a hora de colher.",
        ["batelada.modelo"], "Comparar a biomassa colhida com a prevista nas próximas bateladas.", { exigeValido: true }),
      o("batelada.piloto", "escalonar", "rota", "direcao", 2, "semanas", { se: [["ganhoMin", ">=", 10], ["confiancaBaixa", "=", false], ["informado", "=", false]] },
        "Aprovar piloto de 3 bateladas na condição nova antes de mudar o processo", "Mesmo no pior caso da incerteza o ganho é de {ganhoMin|f}%.",
        ["processo.escalonamento"], "Média das 3 bateladas com pelo menos metade do ganho mínimo previsto.", { exigeValido: true }),
      o("batelada.medir", "teste", "fino", "supervisor", 2, "proximo-lote", { se: [["informado", "=", true]] },
        "Rodar uma batelada com amostragem de biomassa e substrato", "Os parâmetros foram informados, não medidos nesta planta.",
        ["batelada.amostragem"], "Ajuste com R² ≥ 0,95 e parâmetros dentro do IC dos informados."),
      o("batelada.repetir", "repetir", "fino", "supervisor", 2, "proximo-lote", { se: [["confiancaBaixa", "=", true]] },
        "Repetir a batelada com as verificações de medida do operador", "A confiança da interpretação é baixa: decidir sobre este dado é arriscado.",
        ["batelada.amostragem", "estat.repeticao"], "Nova batelada com pelo menos 8 pontos e dispersão menor."),
      o("batelada.alimentada", "operacao", "rota", "direcao", 3, "semanas", { se: [["inibicao", "=", true]] },
        "Projetar batelada alimentada: adicionar o substrato aos poucos, abaixo da concentração inibitória", "O ajuste indica inibição por substrato (modelo de Haldane).",
        ["batelada.alimentada"], "Ensaio em bancada com alimentação exponencial contra a batelada atual."),
      o("batelada.inoculo", "dose", "fino", "supervisor", 1, "proximo-lote", { se: [["proximoTeste", "=", "inoculo"]] },
        "Testar inóculo maior (o dobro) tirado da fase exponencial", "Entre os cenários simulados, inóculo maior é o próximo ganho relevante.",
        ["inoculo.estado"], "Duas bateladas com inóculo dobrado; comparar o tempo até a colheita."),
      o("batelada.substrato", "dose", "fino", "supervisor", 1, "proximo-lote", { se: [["proximoTeste", "=", "substrato"]] },
        "Testar a carga inicial de substrato simulada", "A simulação indica ganho mudando o substrato inicial.",
        ["batelada.modelo", "batelada.rendimento"], "Batelada com a carga nova e amostragem completa."),
      o("batelada.nutriente", "meio", "fino", "supervisor", 1, "proximo-lote", { se: [["residualFrac", ">", 0.1]] },
        "Conferir se outro nutriente acabou antes do carbono (balanço elementar do meio)", "Sobraram {residualFrac|pct} do substrato inicial no fim.",
        ["meio.composicao"], "Balanço elementar da receita; nutriente com margem curta é corrigido.", { leva: "meio" }),
      o("batelada.oxigenio", "ambiente", "fino", "supervisor", 2, "proximo-lote", { se: [["residualFrac", ">", 0.1]] },
        "Medir oxigênio dissolvido e aumentar agitação ou aeração se cair abaixo de 20–30% da saturação", "Crescimento que para com substrato sobrando pode ser limitação de oxigênio.",
        ["batelada.oxigenio"], "Registro de oxigênio dissolvido ao longo da batelada.", { sub: "o2" }),
      o("batelada.controle", "ambiente", "fino", "operador", 1, "imediato", { se: [["sigma", ">", 0.15]] },
        "Controlar pH e temperatura com registro a cada amostragem", "As medidas se afastam da curva mais que o esperado ({sigma|f} em escala log).",
        ["micro.condicoes", "medida.ph"], "Registro contínuo; dispersão menor na próxima batelada.", { sub: "ph" }),
      o("batelada.linhagem", "agente", "rota", "direcao", 3, "semanas", { se: [["ganhoPct", "<", 3], ["confiancaBaixa", "=", false]] },
        "O processo está perto do limite desta linhagem e deste meio: ganhos maiores exigem linhagem mais produtiva ou outro meio", "Mudar só a operação rende menos de {ganhoPct|f}%.",
        ["batelada.rendimento", "regulacao.biosseguranca"], "Comparar linhagens em placa ou frasco com o mesmo meio antes do reator.", { alerta: BIO })
    ],

    /* ------------------------------------------------------------------ */
    meio: [
      o("meio.corrigir", "dose", "fino", "supervisor", 1, "proximo-lote", { se: [["problema", "=", true], ["nLimitaFungo", "=", false]] },
        "Adicionar o sal corretivo calculado para que o carbono volte a ser o limitante", "{limitante} acaba antes do carbono: {desperdicio|pct} da fonte de carbono não vira biomassa.",
        ["meio.composicao"], "Biomassa final maior e açúcar residual menor no teste lado a lado."),
      o("meio.lado-a-lado", "teste", "fino", "supervisor", 2, "proximo-lote", { se: [["problema", "=", true]] },
        "Rodar a receita atual e a corrigida lado a lado, em duplicata", "A correção é teórica até o cultivo confirmar.",
        ["meio.limite"], "Biomassa e residual nas duas receitas.", { leva: "batelada" }),
      o("meio.produto-esporo", "meio", "rota", "direcao", 1, "proximo-lote", { se: [["nLimitaFungo", "=", true]] },
        "Definir o produto antes de corrigir: se o alvo é esporo (conídio), manter a relação C:N alta", "O nitrogênio limita o meio de fungo, o que pode favorecer a esporulação.",
        ["meio.fungo"], "Contar conídios por grama nas duas receitas."),
      o("meio.micronutrientes", "meio", "fino", "supervisor", 1, "proximo-lote", { se: [["complexo", "=", false]] },
        "Incluir solução de micronutrientes (Fe, Zn, Mn, Cu, Co, Mo) na receita definida", "A receita não tem ingrediente complexo que traga traços.",
        ["meio.micronutrientes"], "Crescimento com e sem a solução de traços."),
      o("meio.substrato-alternativo", "meio", "rota", "direcao", 2, "semanas", { se: [["carbonoLimita", "=", true]] },
        "Avaliar fonte de carbono mais barata (melaço, glicerol bruto ou hidrolisado de resíduo agroindustrial)", "Com o carbono limitante, ele define a biomassa e é o maior custo do meio.",
        ["meio.substratos-alt"], "Rendimento em biomassa e impurezas do substrato alternativo em frasco."),
      o("meio.medir-rendimento", "teste", "fino", "supervisor", 2, "proximo-lote", { se: [["yxsInformado", "=", false]] },
        "Medir o rendimento real (Yx/s) em uma batelada", "O balanço usou rendimento assumido de 0,5 g/g.",
        ["batelada.rendimento"], "Yx/s medido substitui o assumido no balanço.", { leva: "batelada" }),
      o("meio.laudo", "teste", "fino", "operador", 1, "imediato", { se: [["complexo", "=", true]] },
        "Pedir o laudo de nitrogênio total do extrato de levedura ou da peptona", "Ingredientes complexos entram com teor típico, que varia por lote.",
        ["meio.composicao"], "Teor do laudo usado no balanço."),
      o("meio.manter", "escalonar", "fino", "direcao", 1, "imediato", { se: [["problema", "=", false]] },
        "Manter a receita", "O balanço não aponta nutriente faltando.", ["meio.composicao"], "", { exigeValido: true })
    ],

    /* ------------------------------------------------------------------ */
    ufc: [
      o("ufc.liberar", "escalonar", "fino", "direcao", 1, "imediato", { se: [["aprovado", "=", true]] },
        "Liberar o lote", "Todo o intervalo de confiança está acima da especificação.", ["ufc.inoculante"], "", { exigeValido: true }),
      o("ufc.repetir-invalido", "repetir", "fino", "operador", 1, "imediato", { se: [["invalido", "=", true]] },
        "Repetir o ensaio com diluente e meio novos", "O controle negativo cresceu: a contagem não vale.", ["esterilizacao.validacao"], "Controle negativo sem colônia.", { bloqueia: true }),
      o("ufc.mais-placas", "repetir", "fino", "operador", 1, "imediato", { se: [["inconclusivo", "=", true]] },
        "Replaquear com mais réplicas na diluição que deu entre 30 e 300 colônias", "A especificação cai dentro da incerteza ({colonias|int} colônias contadas).",
        ["ufc.faixa", "estat.repeticao"], "Cerca de 400 colônias na faixa contável para ±10%."),
      o("ufc.controle", "repetir", "fino", "operador", 1, "imediato", { se: [["semControle", "=", true]] },
        "Incluir controle negativo (diluente sem amostra) no próximo ensaio", "Sem ele não se exclui contaminação do diluente ou do meio.", ["esterilizacao.validacao"], ""),
      o("ufc.tecnica", "operacao", "fino", "operador", 1, "imediato", { se: [["dispersas", ">", 0]] },
        "Padronizar agitação dos tubos e trocar a ponteira a cada transferência", "As réplicas variaram mais que o acaso da contagem.", ["ufc.tecnica"], "Coeficiente de variação entre réplicas abaixo de 15%."),
      o("ufc.colheita", "operacao", "fino", "supervisor", 2, "proximo-lote", { se: [["reprovado", "=", true]] },
        "Rever a hora de colheita do cultivo pela curva de crescimento", "Colheita tardia, já na fase de morte, reduz as células viáveis.",
        ["inoculo.estado", "do.lag"], "Curva de crescimento por DO.", { leva: "crescimento" }),
      o("ufc.formulacao", "meio", "rota", "direcao", 2, "semanas", { se: [["reprovado", "=", true]] },
        "Testar formulação com protetor (veículo estéril, polímero ou açúcar protetor) e embalagem nova", "A contagem está em {razaoSpec|pct} da especificação.",
        ["ufc.formulacao"], "Contagem aos 0, 30 e 90 dias nas duas formulações."),
      o("ufc.armazenamento", "ambiente", "fino", "supervisor", 1, "proximo-lote", { se: [["reprovado", "=", true]] },
        "Armazenar em temperatura mais baixa e recontar em 7 dias para medir a taxa de queda", "Viáveis caem mais depressa com temperatura alta de armazenamento.",
        ["ufc.validade"], "Duas contagens espaçadas de 7 dias.", { sub: "temperatura" }),
      o("ufc.metodo-independente", "teste", "fino", "supervisor", 2, "proximo-lote", { ou: [["reprovado", "=", true], ["inconclusivo", "=", true]] },
        "Confirmar os viáveis por método independente (citometria com corante de viabilidade)", "Células viáveis mas não cultiváveis não aparecem na placa.",
        ["ufc.metodo-alt"], "Razão entre citometria e placa."),
      o("ufc.trocar-cepa", "agente", "rota", "direcao", 3, "semanas", { se: [["reprovado", "=", true], ["razaoSpec", "<", 0.1]] },
        "Avaliar cepa mais tolerante à secagem e ao armazenamento", "A contagem está mais de dez vezes abaixo do mínimo.",
        ["ufc.validade", "regulacao.biosseguranca"], "Curva de sobrevivência das cepas candidatas na mesma formulação.", { alerta: BIO }),
      o("ufc.reter", "parar", "rota", "direcao", 1, "imediato", { se: [["reprovado", "=", true]] },
        "Reter o lote: não atende à especificação", "Vender abaixo da especificação expõe a empresa a autuação e a falha de campo.", ["ufc.inoculante"], "")
    ],

    /* ------------------------------------------------------------------ */
    enzima: [
      o("enzima.padronizar", "escalonar", "fino", "direcao", 1, "imediato", { se: [["saturou", "=", true], ["cobreBaixo", "=", true], ["inibicao", "=", false]] },
        "Padronizar o ensaio de rotina com substrato a 10× o Km", "A faixa cobriu os dois lados do Km ({Km|f}).", ["enzima.faixa"], "", { exigeValido: true }),
      o("enzima.ampliar-cima", "dose", "fino", "supervisor", 1, "proximo-lote", { se: [["saturou", "=", false]] },
        "Acrescentar níveis de substrato acima de 5× o Km", "O maior substrato foi só {smaxKm|f}× o Km: Vmax é extrapolado.", ["enzima.faixa"], "Velocidade em platô nos dois maiores níveis."),
      o("enzima.ampliar-baixo", "dose", "fino", "supervisor", 1, "proximo-lote", { se: [["cobreBaixo", "=", false]] },
        "Acrescentar níveis de substrato abaixo de metade do Km", "Sem pontos baixos o Km fica mal determinado.", ["enzima.faixa"], "IC do Km mais estreito."),
      o("enzima.inibicao", "teste", "fino", "supervisor", 1, "proximo-lote", { se: [["inibicao", "=", true]] },
        "Testar dois níveis acima do maior substrato e ajustar modelo com inibição por substrato", "A velocidade caiu no maior substrato.", ["enzima.inibicao-substrato"], "Queda confirmada em duplicata."),
      o("enzima.alimentar", "operacao", "rota", "direcao", 2, "semanas", { se: [["inibicao", "=", true]] },
        "No processo, dosar o substrato aos poucos para mantê-lo abaixo da concentração inibitória", "Com inibição por substrato, carga alta de uma vez reduz a velocidade.",
        ["batelada.alimentada", "enzima.inibicao-substrato"], "Conversão com dosagem fracionada contra carga única."),
      o("enzima.outra-fonte", "agente", "rota", "direcao", 3, "semanas", { se: [["inibicao", "=", true]] },
        "Comparar com enzima de outra fonte microbiana ou variante comercial menos sujeita à inibição", "A inibição limita a carga de substrato do processo.",
        ["enzima.inibicao-substrato"], "Km, Vmax e constante de inibição das duas enzimas no mesmo ensaio."),
      o("enzima.ph-temperatura", "ambiente", "fino", "supervisor", 2, "proximo-lote", { se: [["confianca", "!=", "alta"]] },
        "Mapear pH e temperatura ótimos (matriz de tampões e banhos)", "Km e Vmax mudam com pH e temperatura; o ensaio usou uma condição só.",
        ["enzima.ph", "enzima.temperatura"], "Atividade em 3 pH × 3 temperaturas.", { sub: "ph" }),
      o("enzima.replicas", "repetir", "fino", "operador", 1, "proximo-lote", { ou: [["ampKm", ">", 3], ["nPontos", "<", 8]] },
        "Repetir em duplicata com os níveis 0,2 a 10× o Km", "O intervalo do Km é largo ou há poucos pontos ({nPontos|int}).", ["enzima.faixa", "estat.repeticao"], "IC do Km com razão abaixo de 1,5.")
    ],

    /* ------------------------------------------------------------------ */
    crescimento: [
      o("crescimento.adotar", "escalonar", "fino", "direcao", 1, "imediato", { se: [["nExp", ">=", 4], ["expAcima", "=", 0]] },
        "Adotar a janela de transferência no POP de preparo de inóculo", "A fase exponencial tem {nExp|int} leituras dentro da faixa linear.", ["inoculo.estado"], "", { exigeValido: true }),
      o("crescimento.inoculo", "operacao", "fino", "operador", 1, "proximo-lote", { se: [["lagLonga", "=", true]] },
        "Inocular com pré-cultura na fase exponencial e em volume de 5 a 10%", "A fase lag ({lag|f} h) passa de duas duplicações.", ["do.lag", "inoculo.estado"], "Lag menor na próxima curva."),
      o("crescimento.pre-adaptar", "meio", "fino", "supervisor", 1, "proximo-lote", { se: [["lagLonga", "=", true]] },
        "Fazer a pré-cultura no mesmo meio do ensaio", "Troca de meio entre pré-cultura e ensaio prolonga a adaptação.", ["do.lag"], "Lag com e sem pré-adaptação."),
      o("crescimento.condicoes", "ambiente", "fino", "supervisor", 2, "proximo-lote", { ou: [["lagLonga", "=", true], ["odMax", "<", 1]] },
        "Testar em paralelo temperatura e agitação (aeração) diferentes", "Velocidade e DO máxima dependem da temperatura e do oxigênio.",
        ["micro.condicoes"], "Curvas paralelas com μ e DO máxima.", { sub: "temperatura" }),
      o("crescimento.diluir", "operacao", "fino", "operador", 1, "imediato", { se: [["acimaLinear", ">", 0]] },
        "Diluir as amostras acima da faixa linear antes de ler", "{acimaLinear|int} leitura(s) acima da faixa linear subestimam a biomassa.", ["do.linear"], "Leituras diretas até a faixa linear."),
      o("crescimento.amostragem", "operacao", "fino", "operador", 1, "proximo-lote", { ou: [["amostragemEspacada", "=", true], ["nExp", "<", 4]] },
        "Encurtar o intervalo de leitura na fase exponencial (a cada meio tempo de duplicação)", "Leituras espaçadas deixam a fase exponencial com poucos pontos.", ["batelada.amostragem"], "Ao menos 6 leituras na fase exponencial."),
      o("crescimento.calibrar", "teste", "fino", "supervisor", 2, "proximo-lote", { se: [["nExp", ">=", 1]] },
        "Fazer a curva de calibração DO × peso seco", "A DO mede turbidez; a calibração converte em g/L para usar no cultivo em batelada.", ["do.calibracao"], "Reta DO × g/L com R² ≥ 0,98.", { leva: "batelada", pesos: { produtividade: 1, ciclo: 0.5, qualidade: 2 } }),
      o("crescimento.prolongar", "operacao", "fino", "operador", 1, "proximo-lote", { se: [["estacionaria", "=", false]] },
        "Estender as leituras até a fase estacionária", "A cultura não chegou à estacionária no período medido.", ["do.lag"], "DO estável em duas leituras."),
      o("crescimento.repetir", "repetir", "fino", "supervisor", 1, "proximo-lote", { se: [["nExp", "<", 4]] },
        "Repetir a curva em triplicata biológica", "Só {nExp|int} leituras na fase exponencial.", ["estat.repeticao"], "μ das três réplicas dentro de 10%.")
    ],

    /* ------------------------------------------------------------------ */
    desinfestacao: [
      o("desinfestacao.adotar", "escalonar", "rota", "direcao", 1, "imediato", { se: [["melhorP", ">=", 0.7], ["endofitica", "=", false]] },
        "Adotar o melhor tratamento como POP e coletar {coletar|int} explantes para a meta", "O melhor tratamento aproveita {melhorP|pct} dos explantes.", ["desinf.aproveitaveis", "planta.desinfestacao", "processo.escalonamento"], "", { exigeValido: true }),
      o("desinfestacao.tempo", "dose", "fino", "supervisor", 1, "proximo-lote", { se: [["fungoMin", ">=", 0.1], ["fitotoxico", "=", false]] },
        "Testar tempo de imersão maior ou concentração intermediária do agente", "Mesmo o melhor tratamento perde {fungoMin|pct} por fungo.", ["desinf.naocl", "fen.contaminacao-superficie", "planta.desinfestacao"], "Fungo e morte com 2 a 3 tempos de imersão."),
      o("desinfestacao.suavizar", "dose", "fino", "supervisor", 1, "proximo-lote", { se: [["fitotoxico", "=", true]] },
        "Reduzir a concentração ou o tempo do agente mais forte e combinar com imersão rápida em etanol 70%", "O tratamento mais forte mata {oxidacaoMax|pct} dos explantes.", ["fen.fitotoxicidade", "desinf.naocl", "desinf.etanol", "planta.oxidacao"], "Morte abaixo de 10% sem subir a contaminação."),
      o("desinfestacao.antioxidante", "bioativo", "fino", "operador", 1, "proximo-lote", { se: [["oxidacaoMax", ">=", 0.15]] },
        "Incluir antioxidante (ácido ascórbico ou cítrico), PVP ou carvão ativado e manter no escuro na primeira semana", "Até {oxidacaoMax|pct} dos explantes morreram ou oxidaram.", ["planta.oxidacao"], "Escurecimento do meio em 48 h com e sem antioxidante."),
      o("desinfestacao.biocida-meio", "bioativo", "rota", "supervisor", 2, "proximo-lote", { se: [["endofitica", "=", true]] },
        "Testar biocida de amplo espectro (PPM) ou antibiótico no meio de cultura, com controle sem o produto", "A bactéria persiste em {bacteriaMin|pct} ou mais em todos os tratamentos de superfície.", ["planta.antibiotico", "planta.endofitico"], "Contaminação e brotação com e sem o produto em 2 subcultivos."),
      o("desinfestacao.meristema", "agente", "rota", "supervisor", 2, "semanas", { se: [["endofitica", "=", true]] },
        "Trocar o explante por ápice caulinar ou meristema, com ou sem termoterapia da planta-matriz", "Explantes menores carregam menos bactéria interna.", ["planta.meristema", "planta.endofitico"], "Taxa de explantes limpos após 2 subcultivos."),
      o("desinfestacao.matrizes", "ambiente", "rota", "direcao", 2, "semanas", { ou: [["endofitica", "=", true], ["fungoMax", ">=", 0.4]] },
        "Manter as plantas-matrizes em casa de vegetação, com irrigação sem molhar a parte aérea e pulverização preventiva", "A carga de contaminantes vem do material de campo.", ["planta.planta-matriz"], "Contaminação de explantes de matrizes manejadas contra de campo.", { sub: "umidade" }),
      o("desinfestacao.identificar", "teste", "fino", "supervisor", 2, "proximo-lote", { se: [["endofitica", "=", true]] },
        "Isolar a bactéria persistente e testar a sensibilidade a antibióticos antes de escolher o do meio", "Antibiótico escolhido sem teste costuma falhar ou ser fitotóxico.", ["planta.endofitico", "cim.microdiluicao"], "CIM dos antibióticos candidatos.", { leva: "cim" }),
      o("desinfestacao.agente-alternativo", "bioativo", "rota", "supervisor", 1, "proximo-lote", { se: [["melhorP", "<", 0.5]] },
        "Testar agente alternativo (dicloroisocianurato de sódio) ou sequência etanol 70% + hipoclorito + detergente", "Nenhum tratamento aproveitou mais que metade dos explantes.", ["planta.desinfestacao", "desinf.etanol", "desinf.surfactante"], "Comparação com o melhor tratamento atual."),
      o("desinfestacao.epoca", "operacao", "fino", "supervisor", 1, "semanas", { se: [["fungoMax", ">=", 0.5]] },
        "Coletar explantes de brotações novas em período mais seco", "A contaminação fúngica chega a {fungoMax|pct} no tratamento mais fraco.", ["planta.planta-matriz"], "Contaminação por época de coleta."),
      // decisões que leem o contexto do experimento (dados/contexto.js)
      o("desinfestacao.tegumento-ferido", "dose", "fino", "supervisor", 1, "proximo-lote", { se: [["ctx.tegumento", "~", "ferido|escarific"]], ou: [["fitotoxico", "=", true], ["oxidacaoMax", ">=", 0.15]] },
        "Separar as sementes feridas e testar para elas metade do tempo de hipoclorito; se for preciso escarificar, fazer isso depois da desinfestação", "Tegumento {ctx.tegumento} e até {oxidacaoMax|pct} de morte: o agente chega ao embrião.", ["desinf.tegumento", "fen.fitotoxicidade"], "Germinação das sementes feridas com o tempo atual e com metade dele."),
      o("desinfestacao.agitar", "ambiente", "fino", "operador", 1, "proximo-lote", { se: [["fungoMin", ">=", 0.1]], ou: [["ctx.agitacao", "~", "sem"], ["ctx.etapas", "~", "^(?!.*surfactante)"]] },
        "Imergir sob agitação constante (agitador magnético) e com Tween 20 a 0,1% no agente", "Sem agitação ou sem surfactante, o melhor tratamento ainda perde {fungoMin|pct} por fungo.", ["desinf.agitacao", "desinf.surfactante"], "Mesmo tratamento com e sem agitação, com explantes da mesma coleta.", { sub: "agitacao" }),
      o("desinfestacao.solucao-nova", "meio", "fino", "operador", 1, "imediato", { se: [["ctx.idadeSolucao", "~", "claro|aberto"]] },
        "Preparar o hipoclorito no dia ou guardá-lo em frasco escuro e fechado, e conferir o teor de cloro ativo do produto", "Solução {ctx.idadeSolucao}: o cloro ativo pode ter caído à metade.", ["desinf.solucao", "desinf.naocl"], "Repetir o melhor tratamento com solução nova."),
      o("desinfestacao.cloro-gasoso", "meio", "rota", "supervisor", 2, "proximo-lote", { se: [["ctx.explante", "=", "semente"], ["fungoMin", ">=", 0.1]] },
        "Testar cloro gasoso (hipoclorito com HCl em recipiente fechado) para desinfestar as sementes secas", "As sementes ainda perdem {fungoMin|pct} por fungo com o agente líquido.", ["desinf.acidificacao", "desinf.naocl"], "Germinação e contaminação com cloro gasoso e com o melhor tratamento líquido.", { alerta: "seguranca-quimica" }),
      o("desinfestacao.repetir", "repetir", "fino", "supervisor", 1, "proximo-lote", { ou: [["minExplantes", "<", 20], ["empate", "=", true]] },
        "Repetir com pelo menos 30 explantes por tratamento", "O melhor e o segundo colocado não se separam com este número de explantes.", ["estat.proporcao", "estat.repeticao"], "Intervalos de confiança que não se sobrepõem.")
    ],

    /* ------------------------------------------------------------------ */
    micropropagacao: [
      o("micropropagacao.refinar-dose", "dose", "fino", "supervisor", 1, "proximo-lote", { se: [["doseNoExtremo", "=", false]] },
        "Testar concentrações intermediárias perto do tratamento escolhido", "O tratamento escolhido está no meio da faixa testada.", ["planta.citocinina"], "Taxa e hiperidricidade em 3 concentrações próximas."),
      o("micropropagacao.ampliar-faixa", "dose", "fino", "supervisor", 1, "proximo-lote", { se: [["doseNoExtremo", "=", true]] },
        "Ampliar a faixa de concentração além da extremidade escolhida", "O melhor tratamento está na ponta da faixa: o ótimo pode estar fora dela.", ["planta.citocinina"], "Dois níveis além da extremidade."),
      o("micropropagacao.troca-gasosa", "ambiente", "fino", "operador", 1, "proximo-lote", { se: [["hiperMax", ">", "@limHiper"]] },
        "Usar tampa com membrana de ventilação (troca gasosa) nos frascos", "Hiperidricidade de até {hiperMax|pct} em algum tratamento.", ["planta.troca-gasosa", "planta.hiperidricidade"], "Brotos hiperídricos com e sem ventilação.", { sub: "trocaGasosa" }),
      o("micropropagacao.gelificante", "meio", "fino", "supervisor", 1, "proximo-lote", { se: [["hiperMax", ">", "@limHiper"]] },
        "Aumentar a concentração de ágar (ou trocar o gelificante) e testar meio com amônio reduzido", "Meio mais firme e com menos amônio reduz a vitrificação.", ["planta.gelificante", "planta.hiperidricidade"], "Hiperidricidade em 2 concentrações de ágar."),
      // em batata, BAP com GA3 zerou a hiperidricidade sem perder a multiplicação (F216, texto aberto)
      o("micropropagacao.ga3", "bioativo", "fino", "supervisor", 1, "proximo-lote", { se: [["hiperMax", ">", "@limHiper"]] },
        "Testar GA3 (0,1 mg/L) junto com o BAP nos tratamentos de dose mais alta", "Hiperidricidade de até {hiperMax|pct} num tratamento: excesso de citocinina sem giberelina vitrifica os brotos.", ["planta.hiperidricidade", "planta.citocinina", "mat.bap"], "Hiperidricidade e brotos aproveitáveis com e sem GA3 na mesma dose de BAP."),
      o("micropropagacao.trocar-gelana", "meio", "fino", "supervisor", 1, "proximo-lote", { se: [["hiperMax", ">", "@limHiper"], ["ctx.gelificante", "=", "gelana"]] },
        "Trocar a gelana por ágar (6 a 8 g/L) no próximo lote", "Hiperidricidade de até {hiperMax|pct} com gelana: o gel de gelana deixa mais água disponível ao broto.", ["planta.gelificante", "planta.hiperidricidade"], "Hiperidricidade com ágar e com gelana no mesmo tratamento.", { exclui: ["micropropagacao.gelificante"] }),
      o("micropropagacao.trocar-citocinina", "bioativo", "rota", "supervisor", 2, "semanas", { ou: [["hiper", ">", "@limHiper"], ["taxa", "<", 2]] },
        "Testar citocinina alternativa (meta-topolina ou TDZ em dose baixa) no lugar do BAP", "O tratamento escolhido rende {taxa|f} brotos aproveitáveis com {hiper|pct} de hiperidricidade.", ["planta.citocinina-alt"], "Taxa, hiperidricidade e enraizamento lado a lado com o BAP."),
      o("micropropagacao.luz", "ambiente", "fino", "supervisor", 2, "proximo-lote", { se: [["taxaMax", "<", 3]] },
        "Ajustar fotoperíodo (16 h) e intensidade ou espectro de luz (LED vermelho e azul)", "A melhor taxa é {taxaMax|f} brotos por explante.", ["planta.luz"], "Taxa sob duas condições de luz.", { sub: "luz" }),
      o("micropropagacao.trocar-explante", "agente", "rota", "direcao", 2, "semanas", { se: [["taxaMax", "<", 1.5]] },
        "Testar outro tipo de explante (segmento nodal ou ápice) ou genótipo mais responsivo", "A multiplicação mal passa de 1 broto por explante.", ["planta.explante", "regulacao.biosseguranca"], "Taxa por tipo de explante.", { alerta: BIO }),
      o("micropropagacao.imersao", "operacao", "rota", "direcao", 3, "semanas", { se: [["taxa", ">=", 2], ["sub", ">", "@limSub"]] },
        "Avaliar biorreator de imersão temporária para ampliar a produção", "A meta exige {sub|int} subcultivos em meio semissólido.", ["planta.imersao", "processo.escalonamento"], "Taxa e hiperidricidade no biorreator contra o frasco."),
      o("micropropagacao.mais-explantes", "operacao", "fino", "supervisor", 1, "proximo-lote", { se: [["sub", ">", "@limSub"]] },
        "Iniciar com {n0Necessario|int} explantes para ficar dentro do limite de subcultivos", "Com os explantes atuais a meta exige {sub|int} subcultivos.", ["planta.somaclonal"], "Plano de produção revisado."),
      o("micropropagacao.fidelidade", "teste", "fino", "supervisor", 2, "semanas", { se: [["sub", ">=", "@limSub", 0.75]] },
        "Conferir a fidelidade clonal com marcadores moleculares (ISSR ou RAPD)", "O plano chega perto do limite de subcultivos ({sub|int}).", ["planta.fidelidade", "planta.somaclonal"], "Perfis idênticos à planta-matriz.", { leva: "acidos" }),
      o("micropropagacao.aclimatizacao", "teste", "fino", "supervisor", 2, "semanas", { se: [["confianca", "!=", "alta"]] },
        "Medir enraizamento e sobrevivência na aclimatização", "A projeção usa uma sobrevivência assumida.", ["planta.aclimatizacao"], "Sobrevivência medida substitui a assumida.", { pesos: { produtividade: 2, ciclo: 1, qualidade: 3 } }),
      o("micropropagacao.repetir", "repetir", "fino", "supervisor", 1, "proximo-lote", { se: [["minExplantes", "<", 20]] },
        "Repetir com pelo menos 30 explantes por tratamento", "Há tratamento com só {minExplantes|int} explantes.", ["estat.repeticao"], "Tratamentos separados pela incerteza."),
      o("micropropagacao.escalonar", "escalonar", "rota", "direcao", 1, "imediato", { se: [["hiper", "<=", "@limHiper"], ["sub", "<=", "@limSub"], ["minExplantes", ">=", 20]] },
        "Liberar o protocolo para a produção", "Taxa de {taxa|f} com hiperidricidade e subcultivos dentro dos limites.", ["processo.escalonamento", "planta.somaclonal"], "", { exigeValido: true })
    ],

    /* ------------------------------------------------------------------ */
    germinacao: [
      o("germinacao.repetir", "repetir", "fino", "operador", 1, "imediato", { se: [["repsOk", "=", false]] },
        "Repetir o teste com nova amostra de trabalho", "As repetições diferem mais que a tolerância.", ["semente.germinacao"], "Repetições dentro da tolerância.", { bloqueia: true }),
      o("germinacao.liberar", "escalonar", "fino", "direcao", 1, "imediato", { se: [["aprovado", "=", true]] },
        "Liberar o lote e semear {sementesMetro|f} sementes por metro", "Germinação de {germinacao|pct}, acima do padrão mesmo com a incerteza.", ["semente.germinacao"], "", { exigeValido: true }),
      o("germinacao.prolongar", "operacao", "fino", "operador", 1, "imediato", { se: [["aindaGerminando", "=", true]] },
        "Estender o teste até a contagem final prevista para a espécie", "A germinação ainda subia na última contagem.", ["semente.germinacao"], "Duas contagens sem aumento."),
      o("germinacao.dormencia", "bioativo", "rota", "supervisor", 1, "proximo-lote", { ou: [["reprovado", "=", true], ["limite", "=", true]] },
        "Testar superação de dormência (pré-esfriamento, KNO₃, ácido giberélico ou escarificação, conforme a espécie) e contar sementes duras ou dormentes", "A germinação ({germinacao|pct}) pode estar baixa por dormência, não por morte.", ["semente.dormencia"], "Germinação com e sem o tratamento."),
      o("germinacao.vigor", "teste", "fino", "supervisor", 2, "proximo-lote", { ou: [["aprovado", "=", true], ["limite", "=", true]] },
        "Fazer teste de vigor (envelhecimento acelerado, frio ou condutividade elétrica)", "Germinação em laboratório não prevê a emergência no campo.", ["semente.vigor"], "Vigor comparado entre lotes.", { pesos: { produtividade: 1, ciclo: 0.5, qualidade: 3 } }),
      o("germinacao.sanidade", "teste", "fino", "supervisor", 1, "proximo-lote", { ou: [["reprovado", "=", true], ["limite", "=", true]] },
        "Fazer teste de sanidade (papel de filtro) para fungos associados às sementes", "Fungos de semente reduzem a germinação e passam ao campo.", ["semente.sanidade"], "Incidência de fungos por gênero."),
      o("germinacao.tratar", "bioativo", "rota", "supervisor", 2, "proximo-lote", { ou: [["reprovado", "=", true], ["limite", "=", true]] },
        "Se a sanidade confirmar fungos, tratar as sementes com fungicida registrado ou agente biológico (Trichoderma)", "Tratamento de sementes reduz patógenos transmitidos pela semente.", ["semente.sanidade", "regulacao.biosseguranca"], "Germinação e sanidade com e sem tratamento.", { alerta: BIO }),
      o("germinacao.condicionamento", "operacao", "rota", "supervisor", 2, "semanas", { se: [["limite", "=", true]] },
        "Testar condicionamento fisiológico (priming) para acelerar e uniformizar a germinação", "O lote está no limite do padrão.", ["semente.priming"], "IVG e germinação com e sem condicionamento."),
      o("germinacao.armazenamento", "ambiente", "fino", "direcao", 1, "semanas", { ou: [["reprovado", "=", true], ["limite", "=", true]] },
        "Rever o armazenamento: sementes secas em ambiente frio e de baixa umidade", "Umidade e temperatura altas aceleram a deterioração das sementes.", ["semente.armazenamento"], "Germinação do lote ao longo do armazenamento.", { sub: "umidade" }),
      o("germinacao.descartar", "parar", "rota", "direcao", 1, "imediato", { se: [["reprovado", "=", true]] },
        "Não comercializar como semente; avaliar rebeneficiamento ou outro destino", "A germinação e sua incerteza estão abaixo do padrão.", ["semente.germinacao"], "")
    ],

    /* ------------------------------------------------------------------ */
    viabilidade: [
      o("viabilidade.semear", "escalonar", "fino", "operador", 1, "imediato", { se: [["apta", "=", true], ["desigual", "=", false]] },
        "Semear {frascos|int} frascos com a suspensão atual", "Viabilidade de {viabilidade|pct}.", ["celula.semeadura"], "", { exigeValido: true }),
      o("viabilidade.recontar", "repetir", "fino", "operador", 1, "imediato", { ou: [["desigual", "=", true], ["vivasContadas", "<", 100], ["densoDemais", "=", true]] },
        "Desagregar ou diluir a suspensão e recontar mais quadrantes", "Contagem desigual ou com poucas células ({vivasContadas|int} vivas).", ["celula.hemocitometro"], "Quadrantes coerentes e pelo menos 200 células."),
      o("viabilidade.automatica", "teste", "fino", "supervisor", 2, "proximo-lote", { ou: [["desigual", "=", true], ["apta", "=", false]] },
        "Confirmar por contagem automática ou por fluorescência (laranja de acridina e iodeto de propídio)", "A contagem manual com tripano tem variação entre operadores.", ["celula.contagem-auto"], "Diferença entre os métodos."),
      o("viabilidade.dissociacao", "operacao", "fino", "operador", 1, "proximo-lote", { se: [["apta", "=", false]] },
        "Encurtar a tripsinização, usar dissociação mais suave e centrifugar com força baixa", "Dano mecânico e enzimático reduz a viabilidade.", ["celula.dissociacao"], "Viabilidade na próxima colheita."),
      o("viabilidade.micoplasma", "teste", "fino", "supervisor", 1, "proximo-lote", { se: [["apta", "=", false]] },
        "Testar micoplasma (PCR)", "Micoplasma reduz a viabilidade sem turvar o meio.", ["celula.micoplasma"], "Resultado negativo."),
      o("viabilidade.soro", "meio", "fino", "supervisor", 2, "proximo-lote", { se: [["apta", "=", false]] },
        "Testar lote novo de soro e de meio lado a lado com o atual", "Soro ou meio vencidos ou de lote ruim derrubam a viabilidade.", ["celula.soro"], "Crescimento e viabilidade nos dois lotes."),
      o("viabilidade.colher-antes", "operacao", "fino", "operador", 1, "proximo-lote", { se: [["apta", "=", false]] },
        "Colher em subconfluência (70 a 90%)", "Cultura colhida depois da confluência perde viabilidade.", ["celula.semeadura"], "Viabilidade na próxima passagem."),
      o("viabilidade.descongelar", "agente", "rota", "supervisor", 2, "proximo-lote", { se: [["viabilidade", "<", "@minViab", 0.85]] },
        "Descongelar um frasco de passagem menor do banco em vez de recuperar este lote", "Viabilidade de {viabilidade|pct}, bem abaixo do mínimo.", ["celula.banco"], "Viabilidade do frasco descongelado."),
      o("viabilidade.congelar", "operacao", "fino", "supervisor", 1, "imediato", { se: [["apta", "=", true]] },
        "Congelar parte das células no banco (meio com DMSO e resfriamento lento)", "Células aptas podem repor o banco.", ["celula.criopreservacao", "celula.banco"], "Viabilidade pós-descongelamento acima de 80%.", { pesos: { produtividade: 1, ciclo: 0.5, qualidade: 2 } }),
      o("viabilidade.nao-usar", "parar", "rota", "direcao", 1, "imediato", { se: [["apta", "=", false]] },
        "Não usar em experimento nem congelar para banco", "Viabilidade abaixo do mínimo de {minViab|pct}.", ["celula.tripano"], "")
    ],

    /* ------------------------------------------------------------------ */
    duplicacao: [
      o("duplicacao.manter", "escalonar", "fino", "direcao", 1, "imediato", { se: [["desacelera", "=", false]] },
        "Manter o plano de expansão", "Crescimento estável até a passagem {ultimaPassagem|int}.", ["celula.duplicacao"], "", { exigeValido: true }),
      o("duplicacao.limite", "operacao", "fino", "supervisor", 1, "imediato", { se: [["desacelera", "=", true]] },
        "Fixar a passagem {passagemLimite|int} como limite para experimentos", "O tempo de duplicação subiu a partir dela.", ["celula.senescencia"], "Etiqueta e POP atualizados."),
      o("duplicacao.banco", "operacao", "rota", "direcao", 2, "semanas", { ou: [["desacelera", "=", true], ["ultrapassaLimite", "=", true]] },
        "Ampliar o banco de trabalho com frascos de passagens baixas", "A expansão planejada passa da passagem limite.", ["celula.banco"], "Número de frascos no banco."),
      o("duplicacao.micoplasma", "teste", "fino", "supervisor", 1, "proximo-lote", { se: [["desacelera", "=", true]] },
        "Testar micoplasma antes de nova passagem", "Micoplasma reduz o crescimento aos poucos.", ["celula.micoplasma"], "Resultado negativo."),
      o("duplicacao.autenticar", "teste", "fino", "supervisor", 2, "semanas", { ou: [["desacelera", "=", true], ["duplicacoes", ">=", 20]] },
        "Autenticar a linhagem por perfil de STR", "Contaminação cruzada entre linhagens muda o crescimento e invalida resultados.", ["celula.autenticacao"], "Perfil igual ao de referência."),
      o("duplicacao.oxigenio", "ambiente", "rota", "supervisor", 2, "semanas", { se: [["desacelera", "=", true]] },
        "Testar cultivo em oxigênio reduzido (3 a 5%) para retardar a senescência de células primárias", "O crescimento desacelerou com as passagens.", ["celula.o2", "celula.senescencia"], "Duplicações acumuladas em O₂ baixo contra 21%.", { sub: "o2" }),
      o("duplicacao.soro", "meio", "fino", "supervisor", 2, "proximo-lote", { se: [["desacelera", "=", true]] },
        "Conferir o lote de soro e testar suplemento com fatores de crescimento", "Lote de soro diferente muda a velocidade de crescimento.", ["celula.soro"], "Tempo de duplicação nos dois lotes."),
      o("duplicacao.densidade", "operacao", "fino", "operador", 1, "proximo-lote", { se: [["semCrescimento", "=", true]] },
        "Rever a densidade de semeadura", "Em alguma passagem as células não aumentaram.", ["celula.semeadura"], "Crescimento na passagem seguinte."),
      o("duplicacao.outra-linhagem", "agente", "rota", "direcao", 3, "semanas", { se: [["desacelera", "=", true], ["ultrapassaLimite", "=", true]] },
        "Avaliar novo isolamento primário ou linhagem contínua adequada ao uso", "A demanda de células passa do que a linhagem entrega antes da senescência.", ["celula.senescencia", "regulacao.biosseguranca"], "Validação da nova linhagem no ensaio de uso.", { alerta: BIO }),
      o("duplicacao.repetir", "repetir", "fino", "supervisor", 1, "proximo-lote", { se: [["nPassagens", "<", 5]] },
        "Acompanhar mais passagens com réplica de frascos", "Só {nPassagens|int} passagens registradas.", ["estat.repeticao"], "Pelo menos 5 passagens com 2 frascos.")
    ],

    /* ------------------------------------------------------------------ */
    acidos: [
      o("acidos.liberar", "escalonar", "fino", "supervisor", 1, "imediato", { se: [["fracaoAptas", "=", 1]] },
        "Liberar o lote de amostras", "Todas as amostras com concentração e pureza adequadas.", ["dna.pureza"], "", { exigeValido: true }),
      o("acidos.repurificar", "operacao", "fino", "operador", 1, "imediato", { se: [["repurificar", ">", 0]] },
        "Repurificar as amostras em coluna de sílica ou esferas magnéticas", "{repurificar|int} amostra(s) com razão de pureza fora da faixa.", ["dna.purificacao"], "Razões 260/280 e 260/230 na faixa."),
      o("acidos.lavagem", "operacao", "fino", "operador", 1, "imediato", { se: [["temSal", "=", true]] },
        "Lavar de novo com etanol 70% e secar completamente o precipitado", "260/230 baixa indica sal ou solvente residual.", ["dna.pureza"], "260/230 acima de 1,8."),
      o("acidos.ctab", "meio", "rota", "supervisor", 2, "proximo-lote", { se: [["temSal", "=", true]] },
        "Mudar a extração para CTAB com PVP (tecidos ricos em polissacarídeos e fenóis)", "260/230 baixa em tecido vegetal costuma ser polissacarídeo ou fenol.", ["dna.planta"], "Pureza e amplificação com os dois protocolos."),
      o("acidos.proteinase", "bioativo", "fino", "operador", 1, "proximo-lote", { se: [["temProteina", "=", true]] },
        "Prolongar a digestão com proteinase K ou repetir a extração com clorofórmio", "260/280 baixa indica proteína ou fenol.", ["dna.pureza"], "260/280 próxima de 1,8."),
      o("acidos.rnase", "bioativo", "fino", "operador", 1, "imediato", { se: [["razaoAlta", "=", true], ["rna", "=", false]] },
        "Tratar o DNA com RNase A", "260/280 alta no DNA costuma ser RNA contaminante.", ["dna.pureza"], "260/280 de volta a ~1,8."),
      o("acidos.dnase", "bioativo", "fino", "operador", 1, "imediato", { se: [["rna", "=", true]] },
        "Tratar o RNA com DNase antes da transcrição reversa", "DNA genômico residual amplifica junto e superestima a expressão.", ["rna.dnase"], "Controle sem transcriptase reversa negativo."),
      o("acidos.fluorescencia", "teste", "fino", "supervisor", 1, "imediato", { ou: [["requantificar", ">", 0], ["razaoAlta", "=", true]] },
        "Quantificar por fluorescência (corante específico para dupla fita ou RNA)", "A absorbância soma DNA, RNA e nucleotídeos livres e é ruidosa em baixa concentração.", ["dna.fluorescencia"], "Concentração por fluorescência."),
      o("acidos.integridade", "teste", "fino", "supervisor", 1, "proximo-lote", { se: [["fracaoAptas", ">", 0]] },
        "Conferir a integridade em gel de agarose (ou número de integridade para RNA)", "Razões de pureza não detectam ácido nucleico degradado.", ["dna.integridade"], "Banda íntegra, sem arraste.", { pesos: { produtividade: 1, ciclo: 0.5, qualidade: 3 } }),
      o("acidos.qpcr", "teste", "fino", "supervisor", 1, "proximo-lote", { se: [["fracaoAptas", ">", 0]] },
        "Testar as aptas na qPCR com diluição 1:10 para revelar inibição", "Inibidores podem passar despercebidos nas razões.", ["pcr.inibicao"], "Ct coerente com a diluição.", { leva: "qpcr" }),
      o("acidos.revisar", "parar", "rota", "direcao", 1, "proximo-lote", { se: [["fracaoAptas", "<", 0.5]] },
        "Suspender extrações em lote até revisar o protocolo", "Menos de metade das amostras ficou apta.", ["dna.planta", "dna.purificacao"], "")
    ],

    /* ------------------------------------------------------------------ */
    qpcr: [
      o("qpcr.aceitar", "escalonar", "fino", "supervisor", 1, "imediato", { se: [["curvaOk", "=", true]] },
        "Aceitar a corrida e liberar os resultados dentro da faixa", "Eficiência de {eficiencia|pct} e R² dentro dos critérios.", ["pcr.miqe"], "", { exigeValido: true }),
      o("qpcr.descontaminar", "operacao", "fino", "operador", 1, "imediato", { se: [["ntcAmplificou", "=", true]] },
        "Separar fisicamente pré e pós-PCR, descontaminar a área e abrir alíquotas novas de reagentes", "O NTC amplificou.", ["pcr.contaminacao"], "NTC limpo em duas corridas."),
      o("qpcr.ung", "bioativo", "rota", "supervisor", 2, "proximo-lote", { se: [["ntcAmplificou", "=", true]] },
        "Adotar o sistema dUTP/UNG para destruir produto de PCR anterior", "Contaminação por produto amplificado é a mais comum.", ["pcr.contaminacao"], "NTC limpo com o sistema."),
      o("qpcr.incluir-ntc", "repetir", "fino", "operador", 1, "imediato", { se: [["semNtc", "=", true]] },
        "Incluir pelo menos dois NTC em toda corrida", "Sem NTC não se exclui contaminação.", ["pcr.contaminacao", "pcr.miqe"], ""),
      o("qpcr.primers", "meio", "rota", "supervisor", 2, "semanas", { se: [["eficOk", "=", false]] },
        "Revalidar ou redesenhar os primers (curva de dissociação e gradiente de anelamento)", "Eficiência de {eficiencia|pct}, fora de {eMin|pct} a {eMax|pct}.", ["pcr.primers"], "Pico único na dissociação e eficiência na faixa."),
      o("qpcr.diluir-template", "dose", "fino", "operador", 1, "imediato", { se: [["eficiencia", "<", "@eMin"]] },
        "Diluir o template 1:5 a 1:10 para reduzir inibidores", "Eficiência baixa é sinal típico de inibição.", ["pcr.inibicao"], "ΔCt de cerca de 3,3 ciclos por diluição de 10×."),
      o("qpcr.mistura", "meio", "fino", "supervisor", 1, "proximo-lote", { se: [["eficiencia", "<", "@eMin"]] },
        "Trocar para mistura de reação tolerante a inibidores ou adicionar BSA", "Inibidores da amostra reduzem a eficiência.", ["pcr.inibicao"], "Eficiência com as duas misturas."),
      o("qpcr.otimizar", "dose", "fino", "supervisor", 1, "proximo-lote", { ou: [["eficiencia", ">", "@eMax"], ["eficOk", "=", false]] },
        "Otimizar Mg²⁺, concentração de primers e temperatura de anelamento", "Condições da reação mudam eficiência e especificidade.", ["pcr.primers"], "Eficiência e dissociação na condição nova."),
      o("qpcr.nova-serie", "repetir", "fino", "operador", 1, "imediato", { ou: [["dispersos", ">", 0], ["r2Ok", "=", false]] },
        "Refazer a série de padrões a partir do estoque, com mistura completa a cada passo", "Réplicas dispersas ou linearidade baixa.", ["pcr.eficiencia"], "Desvio entre réplicas até 0,3 ciclo."),
      o("qpcr.diluir-amostras", "operacao", "fino", "operador", 1, "imediato", { se: [["amostrasFora", ">", 0]] },
        "Diluir as amostras concentradas e repetir as diluídas com mais template", "{amostrasFora|int} amostra(s) fora da faixa da curva.", ["pcr.eficiencia"], "Amostras dentro da faixa dinâmica."),
      o("qpcr.digital", "teste", "rota", "direcao", 3, "semanas", { ou: [["eficOk", "=", false], ["amostrasFora", ">", 0]] },
        "Quantificar por PCR digital, que não depende de curva padrão e tolera melhor inibidores", "A quantificação pela curva está limitada nesta corrida.", ["pcr.dpcr"], "Concordância com a qPCR nas amostras na faixa."),
      o("qpcr.ampliar-curva", "dose", "fino", "supervisor", 1, "proximo-lote", { se: [["faixaLogs", "<", 3]] },
        "Ampliar a curva para pelo menos 5 pontos em 3 ou mais logs", "A curva cobre só {faixaLogs|f} logs.", ["pcr.miqe"], "Curva com 5+ pontos."),
      o("qpcr.nao-liberar", "parar", "rota", "direcao", 1, "imediato", { se: [["curvaOk", "=", false]] },
        "Não liberar resultados desta corrida", "A curva não atende aos critérios.", ["pcr.miqe"], "")
    ],

    /* ------------------------------------------------------------------ */
    cim: [
      o("cim.repetir-controles", "repetir", "fino", "operador", 1, "imediato", { se: [["invalido", "=", true]] },
        "Repetir com controles válidos; conferir meio, inóculo e incubação", "Controle de crescimento ou de esterilidade falhou.", ["cim.microdiluicao"], "Controles corretos.", { bloqueia: true }),
      o("cim.repetir-replicas", "repetir", "fino", "operador", 1, "proximo-lote", { ou: [["concorda", "=", false], ["pulos", ">", 0]] },
        "Repetir as réplicas conferindo a pipetagem", "Réplicas discordantes ou poço pulado.", ["cim.microdiluicao", "estat.repeticao"], "Réplicas dentro de uma diluição."),
      o("cim.condicoes", "ambiente", "fino", "operador", 1, "proximo-lote", { se: [["pulos", ">", 0]] },
        "Padronizar meio Mueller-Hinton cátion-ajustado, 35 ± 2 °C e 16 a 20 h de incubação", "Condições fora do padrão causam leituras irregulares.", ["cim.condicoes", "cim.microdiluicao"], "Cepa de controle dentro da faixa.", { sub: "temperatura" }),
      o("cim.meio-ajustado", "meio", "fino", "operador", 1, "proximo-lote", { se: [["ctx.meio", "~", "comum|outro"], ["ctx.agente", "~", "gentamic|tobramic|amicac|estreptomic|polimix|colist|daptomic"]] },
        "Repetir em Mueller-Hinton ajustado em cátions (Ca²⁺ 20 a 25 mg/L, Mg²⁺ 10 a 12,5 mg/L)", "Com {ctx.agente} em {ctx.meio}, o cálcio e o magnésio do lote mudam a CIM.", ["cim.cations", "mat.mueller-hinton"], "CIM da cepa de controle dentro da faixa no meio ajustado."),
      o("cim.resazurina", "teste", "fino", "operador", 1, "proximo-lote", { se: [["pulos", ">", 0]] },
        "Ler com indicador de viabilidade (resazurina) em vez de só turbidez", "Leitura visual de turbidez é ambígua em poços com pouco crescimento.", ["cim.resazurina"], "Concordância entre as duas leituras."),
      o("cim.ampliar-acima", "dose", "fino", "supervisor", 1, "proximo-lote", { se: [["tudoAcima", "=", true]] },
        "Ampliar a faixa testada para cima", "Cresceu em todas as concentrações.", ["cim.microdiluicao"], "CIM dentro da faixa."),
      o("cim.ampliar-abaixo", "dose", "fino", "supervisor", 1, "proximo-lote", { se: [["tudoAbaixo", "=", true]] },
        "Ampliar a faixa testada para baixo", "Inibiu em todas as concentrações.", ["cim.microdiluicao"], "CIM dentro da faixa."),
      o("cim.cbm", "teste", "fino", "supervisor", 1, "proximo-lote", { se: [["invalido", "=", false], ["mediana", ">", 0]] },
        "Subcultivar os poços límpidos para obter a CBM e saber se o efeito é bactericida ou bacteriostático", "A CIM mostra inibição, não morte.", ["cim.cbm"], "Razão CBM/CIM (até 4: bactericida)."),
      o("cim.curva-morte", "teste", "fino", "supervisor", 2, "semanas", { se: [["categoria", "=", "sensível"]], ou: [["temReferencia", "=", true], ["temPontosCorte", "=", true]] },
        "Fazer curva de morte no tempo (time-kill) em 1, 2 e 4× a CIM", "Mostra a velocidade de ação, que a CIM não mostra.", ["cim.time-kill"], "Queda de 3 log em 24 h define ação bactericida.", { pesos: { produtividade: 1, ciclo: 0.5, qualidade: 3 } }),
      o("cim.sinergia", "bioativo", "rota", "supervisor", 2, "semanas", { ou: [["categoria", "=", "resistente"], ["razaoRef", ">=", 2]] },
        "Testar combinação com outro antimicrobiano ou bioativo em tabuleiro (checkerboard) e calcular o FICI", "A CIM sozinha está alta frente à referência ou ao ponto de corte.", ["cim.sinergia"], "FICI ≤ 0,5 indica sinergia."),
      o("cim.trocar-composto", "bioativo", "rota", "direcao", 2, "semanas", { se: [["categoria", "=", "resistente"]] },
        "Testar antimicrobiano ou bioativo de outra classe", "O organismo é resistente pelos pontos de corte informados.", ["cim.ponto-de-corte"], "CIM do composto alternativo."),
      o("cim.painel", "agente", "rota", "direcao", 2, "semanas", { se: [["nRep", ">=", 3], ["temPontosCorte", "=", false]] },
        "Testar o composto num painel de isolados de campo e na cepa de controle de qualidade", "Sem pontos de corte, a CIM de uma cepa só não generaliza.", ["cim.painel", "cim.qualidade", "regulacao.biosseguranca"], "Distribuição de CIM no painel.", { alerta: BIO }),
      o("cim.descartar", "parar", "rota", "direcao", 1, "imediato", { se: [["categoria", "=", "resistente"], ["razaoRef", ">=", 3]] },
        "Descartar o candidato para este organismo", "Resistente e várias diluições acima da referência.", ["cim.ponto-de-corte"], "", { exclui: ["cim.escalonar"] }),
      o("cim.escalonar", "escalonar", "rota", "direcao", 2, "semanas", { se: [["invalido", "=", false], ["concorda", "=", true], ["nRep", ">=", 3]] },
        "Seguir para o ensaio seguinte (planta, animal ou formulação) usando a CIM como dose de partida", "CIM reprodutível em {nRep|int} réplicas.", ["processo.escalonamento"], "", { exigeValido: true })
    ],

    /* ------------------------------------------------------------------ */
    etanol: [
      o("etanol.descarregar", "operacao", "fino", "operador", 1, "imediato", { se: [["parada", "=", false], ["efic", ">=", 0.9]] },
        "Descarregar a dorna em {t95|f} h", "95% do etanol já foi produzido nesse tempo.", ["etanol.rendimento"], "Etanol estável entre duas leituras.", { pesos: { produtividade: 3, ciclo: 3, qualidade: 1 } }),
      o("etanol.resfriar", "ambiente", "fino", "operador", 1, "imediato", { se: [["parada", "=", true]] },
        "Baixar o setpoint de temperatura e conferir o resfriamento da dorna", "A fermentação parou com {residual|f} g/L de açúcar; calor somado ao etanol estressa a levedura.", ["etanol.estresse"], "Temperatura máxima registrada na próxima batelada.", { sub: "temperatura" }),
      o("etanol.viabilidade", "teste", "fino", "operador", 1, "imediato", { ou: [["parada", "=", true], ["quedaTaxa", "<", 0.2]] },
        "Medir a viabilidade do fermento no fim da batelada", "O consumo de açúcar caiu para {quedaTaxa|pct} do máximo.", ["celula.tripano", "etanol.estresse"], "Viabilidade acima de 80%.", { leva: "viabilidade" }),
      o("etanol.contaminacao", "teste", "fino", "supervisor", 1, "proximo-lote", { se: [["efic", "<", 0.88]] },
        "Contar bactérias láticas no vinho em meio seletivo e medir a acidez", "Eficiência de {efic|pct}: contaminantes desviam açúcar para ácidos.", ["etanol.contaminacao"], "Contagem e acidez dentro do limite da usina.", { leva: "ufc" }),
      o("etanol.tratamento-acido", "bioativo", "fino", "supervisor", 1, "proximo-lote", { se: [["efic", "<", 0.88]] },
        "Reforçar o tratamento ácido do fermento ou testar antimicrobiano alternativo (por exemplo, extrato de lúpulo)", "A perda de rendimento é compatível com contaminação bacteriana.", ["etanol.tratamento-acido"], "Contagem bacteriana e eficiência nas bateladas seguintes."),
      o("etanol.nutricao", "meio", "fino", "supervisor", 1, "proximo-lote", { se: [["parada", "=", true], ["acucarInicial", ">=", 150]] },
        "Suplementar o mosto com nitrogênio assimilável, magnésio e zinco", "Mosto concentrado ({acucarInicial|f} g/L) exige mais nutrientes da levedura.", ["etanol.nutricao"], "Velocidade de consumo e residual com e sem suplemento."),
      o("etanol.suplementar-n", "meio", "fino", "supervisor", 1, "proximo-lote", { se: [["ctx.meio", "~", "melaço|mosto"], ["ctx.suplementoN", "=", false]], ou: [["parada", "=", true], ["quedaTaxa", "<", 0.2]] },
        "Suplementar o mosto de {ctx.meio} com nitrogênio assimilável (ureia ou sal de amônio)", "Mosto sem suplemento de nitrogênio e consumo de açúcar caindo para {quedaTaxa|pct} do máximo: a levedura pode estar sem nitrogênio.", ["etanol.nutricao"], "Velocidade de consumo e residual com e sem suplemento.", { exclui: ["etanol.nutricao"] }),
      o("etanol.alimentar", "operacao", "rota", "direcao", 2, "semanas", { se: [["parada", "=", true], ["acucarInicial", ">=", 170]] },
        "Diluir o mosto ou passar a alimentar a dorna aos poucos (batelada alimentada)", "Açúcar inicial alto soma estresse osmótico ao estresse por etanol.", ["etanol.alimentada", "batelada.alimentada"], "Residual e eficiência com alimentação fracionada."),
      o("etanol.linhagem", "agente", "rota", "supervisor", 3, "semanas", { se: [["parada", "=", true], ["etanolFinal", ">=", 70]] },
        "Testar linhagem industrial mais tolerante a etanol e temperatura no lugar do fermento atual", "Parou com {etanolFinal|f} g/L de etanol: perto do limite de tolerância da linhagem.", ["etanol.linhagem", "regulacao.biosseguranca"], "Fermentação comparativa em bancada, 3 bateladas.", { alerta: BIO }),
      o("etanol.repetir", "repetir", "fino", "supervisor", 1, "proximo-lote", { ou: [["nPontos", "<", 6], ["rendimentoImpossivel", "=", true]] },
        "Repetir com mais amostragens e conferir o método de análise de açúcares e etanol", "Poucos pontos ou rendimento acima do teórico.", ["etanol.analise", "estat.repeticao"], "Pelo menos 6 pontos e balanço coerente."),
      o("etanol.descartar-fermento", "parar", "rota", "direcao", 2, "imediato", { se: [["parada", "=", true], ["efic", "<", 0.8], ["residual", ">", "@limRes", 3]] },
        "Não reciclar este fermento: descartar o pé de cuba e partir de inóculo novo", "Parada com eficiência de {efic|pct} e muito açúcar sobrando.", ["etanol.estresse", "etanol.contaminacao"], "", { exclui: ["etanol.escalonar"] }),
      o("etanol.escalonar", "escalonar", "rota", "direcao", 1, "semanas", { se: [["parada", "=", false], ["efic", ">=", 0.9], ["nPontos", ">=", 6]] },
        "Padronizar o processo e aplicar às demais dornas", "Eficiência de {efic|pct} sem parada.", ["processo.escalonamento", "etanol.rendimento"], "", { exigeValido: true })
    ],

    /* ------------------------------------------------------------------ */
    bradford: [
      o("bradford.liberar", "escalonar", "fino", "supervisor", 1, "imediato", { se: [["acimaFaixa", "=", 0], ["abaixoFaixa", "=", 0]] },
        "Liberar os resultados", "Todas as amostras dentro da faixa linear.", ["proteina.curva"], "", { exigeValido: true }),
      o("bradford.diluir", "dose", "fino", "operador", 1, "imediato", { se: [["acimaFaixa", ">", 0]] },
        "Diluir as amostras acima da faixa e ler de novo", "{acimaFaixa|int} amostra(s) acima de {faixaMax|f} µg/mL.", ["proteina.curva"], "Absorbância dentro da faixa."),
      o("bradford.microensaio", "meio", "fino", "supervisor", 1, "proximo-lote", { se: [["abaixoFaixa", ">", 0]] },
        "Usar o microensaio de Bradford ou um método mais sensível (BCA)", "{abaixoFaixa|int} amostra(s) abaixo do limite da curva.", ["proteina.bca"], "Amostras dentro da faixa do novo método."),
      o("bradford.razao", "operacao", "fino", "supervisor", 1, "proximo-lote", { se: [["satura", "=", true]] },
        "Restringir à faixa linear ou usar a razão de absorbâncias 590/450 nm, que é mais linear", "A curva satura acima de {faixaMax|f} µg/mL.", ["proteina.curva"], "R² na faixa ampliada."),
      o("bradford.interferentes", "operacao", "fino", "supervisor", 2, "proximo-lote", { se: [["r2", "<", 0.995]] },
        "Precipitar as proteínas (TCA ou acetona) para remover detergentes e tampões interferentes, ou trocar para BCA", "Linearidade abaixo do esperado pode vir de interferentes.", ["proteina.interferentes", "proteina.bca"], "Recuperação de padrão adicionado à amostra."),
      o("bradford.padrao", "meio", "fino", "supervisor", 1, "proximo-lote", { se: [["confianca", "!=", "alta"]] },
        "Usar padrão mais parecido com a proteína medida (por exemplo, IgG para anticorpos)", "O Bradford responde diferente conforme a composição da proteína.", ["proteina.bradford"], "Concentração por dois padrões."),
      o("bradford.mais-padroes", "repetir", "fino", "operador", 1, "proximo-lote", { se: [["nPadroesAjuste", "<", 5]] },
        "Refazer a curva com mais padrões dentro da faixa linear", "Só {nPadroesAjuste|int} padrões no ajuste.", ["proteina.curva", "estat.repeticao"], "Pelo menos 5 padrões no ajuste.")
    ]
  };
})();
