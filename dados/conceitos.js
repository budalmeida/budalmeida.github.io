/* BioInsight — conceitos explicados, etapas dos procedimentos e condições do ensaio.
   Esta é a camada guardada no app (funciona sem internet). Cada conceito tem fontes da
   biblioteca (dados/fichas.js, por id "F..." ou por "doi:..."). O índice de rótulos e
   campos continua em js/grafo.js; conceitos novos (substratos, espécies, materiais,
   fenômenos) são acrescentados ao grafo a partir daqui.

   tipo: substrato | especie | material | fenomeno | parametro | etapa | metodo */

var BioInsight = window.BioInsight || {};

BioInsight.CONCEITOS_TEXTO = {
  /* ---------------- fermentação alcoólica ---------------- */
  "sub.glicose": {
    rotulo: "Glicose", campo: "bioq", procs: ["etanol", "batelada", "meio", "crescimento"], tipo: "substrato",
    explica: "Açúcar de seis carbonos e a principal fonte de carbono e energia da levedura. Na fermentação alcoólica, cada molécula de glicose rende no máximo 2 de etanol e 2 de CO₂, o que dá 0,511 g de etanol por grama de glicose.",
    porQueImporta: "A concentração inicial define ao mesmo tempo o teor alcoólico que se pode alcançar e o estresse que a célula vai sofrer. Mais açúcar não é sempre melhor.",
    unidades: "g/L (ou % m/v; 10% = 100 g/L)", termos: ["glucose concentration", "high gravity fermentation"], fontes: ["F238", "F239"]
  },
  "sub.sacarose": {
    rotulo: "Sacarose (caldo e melaço)", campo: "bioq", procs: ["etanol"], tipo: "substrato",
    explica: "Dissacarídeo de glicose e frutose, o açúcar do caldo de cana e do melaço. A levedura o quebra fora da célula com a invertase e absorve os dois monossacarídeos. Por isso o rendimento teórico sobre sacarose é 0,538 g de etanol por grama, maior que sobre glicose: a hidrólise incorpora água.",
    porQueImporta: "Nas usinas, o açúcar é medido como ART (açúcares redutores totais). Comparar rendimento sobre ART com rendimento sobre glicose sem converter gera erro de 5%.",
    unidades: "g/L ou % de ART", termos: ["sucrose", "sugarcane molasses"], fontes: ["F188"]
  },
  "esp.scerevisiae": {
    rotulo: "Saccharomyces cerevisiae", campo: "micro", procs: ["etanol", "batelada", "crescimento", "viabilidade"], tipo: "especie",
    explica: "Levedura fermentadora usada nas usinas, na panificação e na cervejaria. É Crabtree-positiva: com açúcar em excesso, fermenta mesmo na presença de oxigênio. As linhagens industriais brasileiras (PE-2, CAT-1) foram selecionadas por sobreviver ao reciclo, ao tratamento ácido e ao alto teor alcoólico.",
    porQueImporta: "Quase todas as faixas de concentração e temperatura do procedimento de etanol foram medidas nesta espécie. Para outra levedura, as relações precisam ser conferidas de novo.",
    termos: ["Saccharomyces cerevisiae", "industrial yeast strain"], fontes: ["F188", "F189"]
  },
  "esp.kmarxianus": {
    rotulo: "Kluyveromyces marxianus", campo: "micro", procs: ["etanol"], tipo: "especie",
    explica: "Levedura termotolerante e Crabtree-negativa: na presença de oxigênio, tende a respirar o açúcar em vez de fermentá-lo. Ela serve de contraexemplo, porque nela a relação açúcar → etanol depende da aeração.",
    porQueImporta: "Mostra por que uma relação não vale para todas as espécies: trocar a levedura muda o efeito do oxigênio e da temperatura.",
    termos: ["Kluyveromyces marxianus", "Crabtree-negative yeast"], fontes: ["F244", "F251"]
  },
  "fen.estresse-osmotico": {
    rotulo: "Estresse osmótico", campo: "cel", procs: ["etanol"], tipo: "fenomeno",
    explica: "Quando o meio fora da célula está muito mais concentrado que o citoplasma, a água sai da célula. A levedura reage produzindo glicerol e trealose para reter água, o que gasta energia e desvia açúcar do etanol. Em mostos muito concentrados (very high gravity), a viabilidade pode cair.",
    porQueImporta: "Explica por que concentrar o mosto aumenta o etanol final, mas só até certo ponto, e por que a alimentação aos poucos (batelada alimentada) ajuda.",
    termos: ["osmotic stress yeast", "very high gravity"], fontes: ["F187"]
  },
  "fen.crabtree": {
    rotulo: "Efeito Crabtree", campo: "bioq", procs: ["etanol", "batelada"], tipo: "fenomeno",
    explica: "Em leveduras Crabtree-positivas, como S. cerevisiae, um fluxo alto de glicose faz a célula fermentar e produzir etanol mesmo com oxigênio disponível. Em leveduras Crabtree-negativas, o oxigênio faz a célula respirar e produzir biomassa.",
    porQueImporta: "Decide se aerar a dorna aumenta biomassa ou etanol, e por que a produção de fermento (biomassa) usa açúcar dosado aos poucos.",
    termos: ["Crabtree effect", "overflow metabolism yeast"], fontes: ["F242", "F243"]
  },
  "fen.inibicao-etanol": {
    rotulo: "Inibição pelo etanol", campo: "micro", procs: ["etanol", "batelada"], tipo: "fenomeno",
    explica: "O etanol acumulado desorganiza a membrana e as proteínas da levedura. O crescimento para antes da fermentação, e a viabilidade cai quando o teor sobe. O limite depende da linhagem e piora com temperatura alta.",
    porQueImporta: "Explica fermentações que desaceleram no fim com açúcar sobrando (açúcar residual) e define o teor alcoólico máximo viável.",
    unidades: "% v/v ou g/L (1% v/v ≈ 7,9 g/L)", termos: ["ethanol tolerance yeast", "ethanol inhibition"], fontes: ["F110"]
  },
  "amb.temperatura-levedura": {
    rotulo: "Temperatura da fermentação", campo: "micro", procs: ["etanol"], tipo: "parametro",
    explica: "A velocidade da fermentação sobe com a temperatura até um ótimo, de cerca de 30 a 34 °C nas linhagens industriais. Acima disso, o etanol fica mais tóxico para a célula e a viabilidade cai. Dornas sem resfriamento eficiente passam desse ponto no verão.",
    porQueImporta: "Temperatura e etanol agem juntos: o mesmo teor alcoólico que é tolerado a 30 °C pode parar a fermentação a 38 °C.",
    unidades: "°C", termos: ["fermentation temperature yeast", "thermotolerance"], fontes: ["F111"]
  },
  "prod.etanol": {
    rotulo: "Etanol acumulado", campo: "bioq", procs: ["etanol"], tipo: "parametro",
    explica: "O produto da fermentação, que se acumula no mosto e passa a agir sobre a própria levedura. É medido em g/L (1% v/v ≈ 7,9 g/L) ao longo do tempo, junto com o açúcar.",
    porQueImporta: "O teor final é o objetivo do processo e, ao mesmo tempo, o principal fator que freia a fermentação no fim.",
    unidades: "g/L ou % v/v", termos: ["ethanol concentration yeast viability", "ethanol tolerance"], fontes: ["F247", "F248"]
  },
  "fen.viabilidade-levedura": {
    rotulo: "Viabilidade e atividade da levedura", campo: "cel", procs: ["etanol", "viabilidade"], tipo: "fenomeno",
    explica: "Fração de células vivas e capazes de fermentar. Cai com etanol alto, temperatura alta, ácidos das bactérias e tratamento ácido forte; no processo com reciclo, o fermento que sai de uma dorna é o que entra na próxima.",
    porQueImporta: "Viabilidade baixa explica fermentações lentas mesmo com açúcar e nutrientes suficientes, e é medida com azul de metileno ou de tripano.",
    unidades: "% de células vivas", termos: ["yeast viability fermentation stress"], fontes: ["F248", "F249"]
  },
  "etanol.parada": {
    rotulo: "Fermentação lenta ou parada", campo: "micro", procs: ["etanol"], tipo: "fenomeno",
    explica: "A dorna desacelera ou para com açúcar ainda sobrando. Quase sempre há mais de uma causa ao mesmo tempo: etanol alto com temperatura alta, ácidos de bactérias, falta de nitrogênio ou levedura pouco viável.",
    porQueImporta: "O tratamento depende da causa: resfriar, suplementar nitrogênio, tratar a contaminação ou trocar o fermento. Por isso a decisão pede testes antes da ação.",
    termos: ["stuck fermentation causes", "sluggish fermentation nitrogen"], fontes: ["F260", "F258"]
  },
  "etanol.rendimento": {
    tipo: "parametro",
    explica: "O rendimento é o etanol produzido por grama de açúcar consumido. A eficiência é esse rendimento dividido pelo máximo teórico (0,511 g/g sobre glicose). Usinas brasileiras trabalham perto de 90% de eficiência; o resto vira glicerol, biomassa, ácidos e perdas por contaminação.",
    porQueImporta: "Um ponto percentual de eficiência numa usina representa milhões de litros por safra. Rendimento acima do teórico indica erro de medida.",
    unidades: "g/g ou % do teórico", termos: ["ethanol yield", "fermentation efficiency"], fontes: ["F106", "F107"]
  },
  "etanol.contaminacao": {
    tipo: "fenomeno",
    explica: "Bactérias láticas (Lactobacillus e afins) competem pelo açúcar, produzem ácido lático e acético e podem fazer a levedura flocular. Com reciclo de fermento, a carga bacteriana se acumula entre bateladas.",
    porQueImporta: "É uma das causas mais comuns de queda de rendimento, e o efeito depende da carga: poucas bactérias quase não pesam, muitas derrubam a eficiência.",
    unidades: "UFC/mL", termos: ["lactic acid bacteria contamination fuel ethanol"], fontes: ["F108", "F191"]
  },
  "etanol.tratamento-acido": {
    tipo: "metodo",
    explica: "Entre uma batelada e outra, o fermento centrifugado é diluído e acidificado com ácido sulfúrico (pH de cerca de 2 a 2,5) por cerca de uma hora. A levedura tolera melhor esse choque que as bactérias contaminantes.",
    porQueImporta: "É o controle de contaminação mais usado no Brasil, mas também estressa a levedura: dose e tempo excessivos reduzem a viabilidade.",
    termos: ["acid treatment yeast recycling"], fontes: ["F183"]
  },
  "etanol.nutricao": {
    tipo: "parametro",
    explica: "Além do açúcar, a levedura precisa de nitrogênio assimilável (amônio, aminoácidos), fósforo e minerais como magnésio e zinco. Sem nitrogênio suficiente, ela diminui a captação de açúcar e a fermentação fica lenta.",
    porQueImporta: "Mosto de melaço pobre ou muito diluído pode faltar nutriente; suplementar resolve uma fermentação lenta que não é causada por contaminação.",
    termos: ["assimilable nitrogen yeast fermentation", "magnesium zinc yeast"], fontes: ["F185", "F186"]
  },

  /* ---------------- micropropagação ---------------- */
  "mat.bap": {
    rotulo: "BAP (6-benzilaminopurina)", campo: "veg", procs: ["micropropagacao"], tipo: "material",
    explica: "Citocinina sintética, a mais usada para multiplicar brotos in vitro. Ela quebra a dominância apical e estimula as gemas laterais. A dose útil costuma ficar entre 0,5 e 2 mg/L, mas varia muito com a espécie.",
    porQueImporta: "É a variável que o ensaio de micropropagação mais testa. Dose alta dá mais brotos, porém menores e mais sujeitos à hiperidricidade.",
    unidades: "mg/L (1 mg/L ≈ 4,4 µM)", termos: ["benzylaminopurine shoot multiplication", "6-benzyladenine"], fontes: ["F56", "F58"]
  },
  "mat.auxina": {
    rotulo: "Auxinas (ANA, AIB, AIA)", campo: "veg", procs: ["micropropagacao"], tipo: "material",
    explica: "Reguladores que estimulam alongamento celular e formação de raízes. Na fase de multiplicação entram em dose baixa ou nem entram; na fase de enraizamento, são o principal regulador.",
    porQueImporta: "O balanço entre auxina e citocinina decide se o explante forma brotos, raízes ou calo.",
    unidades: "mg/L", termos: ["auxin cytokinin ratio", "indole-3-butyric acid rooting"], fontes: ["F223", "F236"]
  },
  "fen.organogenese": {
    rotulo: "Organogênese e razão auxina:citocinina", campo: "veg", procs: ["micropropagacao"], tipo: "fenomeno",
    explica: "Muita citocinina em relação à auxina favorece brotos; muita auxina favorece raízes; doses parecidas tendem a formar calo. É o princípio clássico de Skoog e Miller, e as doses exatas mudam com a espécie e o explante.",
    porQueImporta: "Ajuda a entender por que o mesmo meio não serve para multiplicar e para enraizar, e por que o protocolo troca de meio entre as fases.",
    termos: ["auxin cytokinin ratio organogenesis"], fontes: ["F223", "F224", "F225"]
  },
  "mat.agar": {
    rotulo: "Ágar e gelana", campo: "veg", procs: ["micropropagacao"], tipo: "material",
    explica: "Gelificantes que dão firmeza ao meio. Com mais gelificante, ou com um gelificante mais firme, o meio fica menos encharcado e a água fica menos disponível para o tecido. A gelana (Gelrite, Phytagel) forma gel limpo, mas pode deixar a água mais disponível que o ágar.",
    porQueImporta: "Trocar o gelificante ou sua concentração é uma forma barata de reduzir a hiperidricidade.",
    unidades: "g/L (ágar 6 a 8 g/L; gelana 2 a 3 g/L)", termos: ["gelling agent hyperhydricity", "agar concentration"], fontes: ["F221", "F122", "F123"]
  },
  "sub.sacarose-meio": {
    rotulo: "Sacarose no meio de cultura", campo: "veg", procs: ["micropropagacao"], tipo: "substrato",
    explica: "As plantas in vitro fazem pouca fotossíntese, porque a luz é fraca e falta CO₂ no frasco. Por isso dependem da sacarose do meio, em geral 20 a 30 g/L, como fonte de carbono. A sacarose também aumenta a pressão osmótica do meio.",
    porQueImporta: "Explica parte da dificuldade da aclimatização: a muda precisa passar de heterotrófica a autotrófica.",
    unidades: "g/L", termos: ["sucrose concentration in vitro culture", "photoautotrophic micropropagation"], fontes: ["F230", "F231"]
  },
  "micro.taxa-multiplicacao": {
    rotulo: "Taxa de multiplicação", campo: "veg", procs: ["micropropagacao"], tipo: "parametro",
    explica: "Número de brotos aproveitáveis que cada explante gera por subcultivo. Junto com o número de subcultivos, decide quantas mudas saem de um lote inicial: com taxa 3, 7 ciclos multiplicam o lote por 3⁷ ≈ 2.200.",
    porQueImporta: "É o número que o ensaio quer maximizar, mas só conta broto aproveitável: broto hiperídrico ou anormal não vira muda.",
    unidades: "brotos por explante por subcultivo", termos: ["shoot multiplication rate", "shoots per explant"], fontes: ["F213", "F212"]
  },
  "micro.subcultivos": {
    rotulo: "Número de subcultivos", campo: "veg", procs: ["micropropagacao"], tipo: "parametro",
    explica: "Quantas vezes os brotos são cortados e passados para meio novo. Cada subcultivo multiplica o lote, mas também prolonga o tempo in vitro e a exposição aos reguladores.",
    porQueImporta: "Mais subcultivos permitem começar com menos explantes, mas aumentam o risco de variação somaclonal em muitas espécies.",
    unidades: "ciclos (em geral de 30 a 45 dias)", termos: ["number of subcultures", "subculture cycles somaclonal"], fontes: ["F226", "F227"]
  },
  "micro.fotossintese": {
    rotulo: "Fotossíntese in vitro (fotomixotrofia)", campo: "veg", procs: ["micropropagacao"], tipo: "fenomeno",
    explica: "No frasco, a planta usa ao mesmo tempo o açúcar do meio e a luz (fotomixotrofia). O equilíbrio entre sacarose, luz e troca gasosa decide se ela desenvolve folhas fotossinteticamente ativas, o que pesa na aclimatização.",
    porQueImporta: "Mostra que a sacarose ótima depende da luz: a mesma dose ajuda sob luz fraca e atrapalha sob luz forte.",
    termos: ["photomixotrophic in vitro", "sucrose photosynthesis in vitro plantlets"], fontes: ["F231", "F235"]
  },
  "planta.enraizamento": {
    rotulo: "Enraizamento (in vitro ou ex vitro)", campo: "veg", procs: ["micropropagacao"], tipo: "etapa",
    explica: "Indução de raízes nos brotos, em geral com auxina. Pode ser feita ainda no frasco (in vitro) ou direto no substrato, com um pulso de auxina (ex vitro).",
    porQueImporta: "Ter raiz funcional na saída do frasco aumenta a sobrevivência, mas em várias espécies o enraizamento ex vitro é igual ou melhor e mais barato.",
    termos: ["in vitro rooting acclimatization survival", "ex vitro rooting"], fontes: ["F135", "F236", "F237"]
  },
  "planta.citocinina": { tipo: "fenomeno", explica: "A citocinina estimula a divisão celular e o brotamento de gemas laterais. A resposta costuma subir com a dose até um ótimo e depois cair, com brotos menores, anormais ou hiperídricos.", porQueImporta: "Por isso o melhor tratamento não é sempre o que dá mais brotos.", termos: ["cytokinin shoot proliferation"], fontes: ["F56", "F124"] },
  "planta.hiperidricidade": { tipo: "fenomeno", explica: "Distúrbio em que os tecidos ficam translúcidos, encharcados e quebradiços, com estômatos e cutícula defeituosos. Está ligado a excesso de água disponível, a acúmulo de etileno no frasco fechado e a doses altas de citocinina.", porQueImporta: "Brotos hiperídricos raramente sobrevivem à aclimatização: contam como perda.", termos: ["hyperhydricity", "vitrification in vitro"], fontes: ["F123", "F57"] },
  "planta.troca-gasosa": { tipo: "parametro", explica: "Frascos vedados acumulam umidade, etileno e CO₂ (à noite) e ficam com pouco CO₂ de dia. Tampas com filtro ou membranas permeáveis renovam o ar.", porQueImporta: "Ventilar o frasco reduz hiperidricidade sem mudar o meio.", termos: ["vessel ventilation in vitro", "ethylene accumulation culture vessel"], fontes: ["F120", "F121"] },
  "planta.gelificante": { tipo: "parametro", explica: "Tipo e concentração do gelificante controlam a disponibilidade de água para o explante.", porQueImporta: "É uma das alavancas mais simples contra a hiperidricidade.", termos: ["gelling agent"], fontes: ["F122"] },
  "planta.somaclonal": { tipo: "fenomeno", explica: "Mudanças genéticas ou epigenéticas que surgem no cultivo in vitro. O risco cresce com o número e a duração dos subcultivos, com doses altas de reguladores e com a passagem por calo, mas varia muito com a espécie: há culturas mantidas por anos sem variação detectada.", porQueImporta: "Define até quantos subcultivos um lote comercial pode ir antes de conferir a fidelidade clonal.", termos: ["somaclonal variation subculture"], fontes: ["F59", "F132"] },
  "planta.luz": { tipo: "parametro", explica: "A intensidade (µmol m⁻² s⁻¹), o fotoperíodo (em geral 16 h) e a qualidade da luz (vermelho e azul) afetam a proliferação e a forma dos brotos. Luz demais também atrapalha.", porQueImporta: "Mudar a luz é uma opção de ambiente quando a dose de citocinina já foi ajustada.", termos: ["light quality in vitro shoot proliferation", "LED micropropagation"], fontes: ["F126", "F127"] },
  "planta.aclimatizacao": { tipo: "etapa", explica: "Passagem da muda do frasco para o substrato, com redução gradual da umidade. Mudas enraizadas e bem formadas sobrevivem mais.", porQueImporta: "É onde se perde a maior parte das mudas: o plano de produção precisa contar com essa perda.", termos: ["acclimatization plantlets survival"], fontes: ["F134", "F135"] },

  /* ---------------- CIM ---------------- */
  "mat.mueller-hinton": {
    rotulo: "Caldo Mueller-Hinton", campo: "micro", procs: ["cim"], tipo: "material",
    explica: "Meio padronizado dos testes de sensibilidade. É usado com cálcio e magnésio ajustados (CAMHB), porque esses íons mudam a atividade de alguns antimicrobianos. Lotes diferentes podem variar em cátions e timina.",
    porQueImporta: "A CIM só é comparável com pontos de corte e com outros laboratórios se o meio for o padronizado.",
    termos: ["cation-adjusted Mueller-Hinton broth"], fontes: ["F99"]
  },
  "cim.cations": {
    rotulo: "Cálcio e magnésio no meio", campo: "quim", procs: ["cim"], tipo: "parametro",
    explica: "Íons divalentes competem com aminoglicosídeos e polimixinas pela membrana externa de bactérias Gram-negativas, como Pseudomonas, e se ligam às tetraciclinas. Mais cátions dão CIM maior para esses agentes. A daptomicina, ao contrário, precisa de cálcio para agir.",
    porQueImporta: "É um exemplo de relação que depende do agente: o mesmo ajuste do meio sobe a CIM de um antimicrobiano e é obrigatório para outro.",
    unidades: "mg/L (Ca 20–25; Mg 10–12,5)", termos: ["divalent cations MIC aminoglycoside Pseudomonas", "daptomycin calcium"], fontes: ["F268", "F270", "F269"]
  },
  "cim.ph": {
    rotulo: "pH do meio no teste de sensibilidade", campo: "quim", procs: ["cim"], tipo: "parametro",
    explica: "O Mueller-Hinton padronizado fica perto de pH 7,2 a 7,4. Em pH mais ácido ou mais alcalino, a carga e a entrada dos antimicrobianos na célula mudam: aminoglicosídeos e fluoroquinolonas rendem mais em pH alcalino; tetraciclinas, nitrofurantoína e vários betalactâmicos, em pH ácido.",
    porQueImporta: "É uma relação que inverte conforme o agente: o mesmo ajuste de pH melhora um antimicrobiano e piora outro.",
    termos: ["pH antimicrobial activity MIC", "acidic pH aminoglycoside activity"], fontes: ["F271", "F272"]
  },
  "cim.valor": {
    rotulo: "Valor da CIM", campo: "micro", procs: ["cim"], tipo: "parametro",
    explica: "A menor concentração, numa série de diluições de razão 2, em que não há crescimento visível. Por ser lida em degraus de 2, uma diferença de um poço é a variação normal do método.",
    porQueImporta: "Tudo o que muda o crescimento no poço (inóculo, tempo, cátions, pH, solvente) muda a CIM sem que o composto tenha mudado.",
    unidades: "µg/mL ou mg/L", termos: ["minimum inhibitory concentration variability"], fontes: ["F101", "F274"]
  },
  "cim.validade": {
    rotulo: "Validade do ensaio", campo: "reg", procs: ["cim"], tipo: "parametro",
    explica: "O ensaio só vale se o controle de crescimento cresceu, o de esterilidade ficou limpo, a cepa de referência deu CIM dentro da faixa e as réplicas concordaram dentro de uma diluição, sem poços pulados.",
    porQueImporta: "Uma CIM de ensaio inválido não deve sustentar nenhuma decisão: a opção certa é repetir.",
    termos: ["MIC quality control validity", "skipped wells broth microdilution"], fontes: ["F99", "F274", "F278"]
  },
  "cim.categoria": {
    rotulo: "Categoria sensível, intermediário ou resistente", campo: "reg", procs: ["cim"], tipo: "parametro",
    explica: "Comparar a CIM com o ponto de corte do agente para a espécie dá a categoria. O ponto de corte junta a distribuição das cepas selvagens, a farmacocinética e o desfecho clínico; por isso muda entre sistemas (EUCAST, CLSI) e entre espécies.",
    porQueImporta: "As mesmas CIMs de minociclina contra MRSA deram 97,2% de sensíveis pelo CLSI e 88,3% pelo EUCAST.",
    termos: ["susceptibility breakpoints categorization"], fontes: ["F280", "F281"]
  },
  "cim.bactericida": {
    rotulo: "Ação bactericida ou bacteriostática", campo: "micro", procs: ["cim"], tipo: "fenomeno",
    explica: "Um composto é chamado de bactericida quando a CBM fica perto da CIM (razão CBM/CIM ≤ 4) e de bacteriostático quando inibe sem matar. Uma razão muito alta (≥ 32) indica tolerância.",
    porQueImporta: "A classificação só vale em condições de laboratório estritas e muda com a bactéria; não decide sozinha o uso de um composto.",
    termos: ["bactericidal bacteriostatic MBC MIC ratio", "antibiotic tolerance"], fontes: ["F172", "F282", "F284"]
  },
  "cim.inoculo": { tipo: "parametro", explica: "Número de bactérias por mL no poço no início do teste. O padrão é cerca de 5 × 10⁵ UFC/mL. Inóculo maior pode subir a CIM (efeito inóculo), sobretudo com betalactâmicos degradados por betalactamases.", porQueImporta: "Um erro de diluição do inóculo muda a CIM sem que o composto tenha mudado.", unidades: "UFC/mL", termos: ["inoculum effect MIC"], fontes: ["F102", "F100"] },
  "cim.condicoes": { tipo: "parametro", explica: "Temperatura (35 ± 1 °C), tempo de incubação (16 a 20 h para a maioria das bactérias) e atmosfera padronizados. Ler cedo demais subestima o crescimento; tarde demais, poços com crescimento residual (trailing) atrapalham a leitura.", porQueImporta: "Sem condição padronizada a CIM não se compara com pontos de corte.", termos: ["incubation time MIC broth microdilution"], fontes: ["F169"] },
  "cim.ponto-de-corte": { tipo: "parametro", explica: "Valores de CIM que separam sensível, intermediário (ou sensível com exposição aumentada) e resistente. Valem para uma combinação de agente e espécie, e diferem entre o EUCAST e o CLSI.", porQueImporta: "A mesma CIM pode ser sensível para uma espécie e resistente para outra.", termos: ["clinical breakpoints EUCAST CLSI"], fontes: ["F104", "F105"] },
  "cim.qualidade": { tipo: "metodo", explica: "Cepas de referência (ATCC) com faixa de CIM conhecida rodam junto com o teste. Se a CIM delas sai da faixa, o teste todo é inválido.", porQueImporta: "É o que prova que o meio, o inóculo e o antimicrobiano estavam certos no dia.", termos: ["quality control strains MIC ranges"], fontes: ["F103"] },
  "cim.reprodutibilidade": {
    rotulo: "Reprodutibilidade da CIM", campo: "metro", procs: ["cim"], tipo: "parametro",
    explica: "A CIM é lida em diluições de razão 2, e a variação esperada entre repetições é de uma diluição para cima ou para baixo. Diferenças maiores, ou poços pulados (sem crescimento entre poços com crescimento), indicam erro de pipetagem, contaminação ou composto que precipita.",
    porQueImporta: "Define quando repetir o ensaio e quando a diferença entre dois compostos é real.",
    termos: ["MIC reproducibility essential agreement", "skipped wells"], fontes: ["F277", "F278", "F279"]
  },
  "cim.microdiluicao": { tipo: "metodo", explica: "Teste em placa de 96 poços: cada coluna recebe uma concentração do composto em diluição seriada de razão 2, o mesmo inóculo e o meio padronizado. Depois da incubação, lê-se o primeiro poço sem crescimento.", porQueImporta: "É o método de referência para a CIM; as faixas de inóculo, tempo e temperatura existem para que resultados de laboratórios diferentes se comparem.", termos: ["broth microdilution method"], fontes: ["F101", "F169"] },
  "etanol.linhagem": { tipo: "especie", explica: "Linhagens de S. cerevisiae selecionadas nas próprias usinas, como PE-2 e CAT-1, dominam o processo brasileiro porque sobrevivem ao reciclo, ao tratamento ácido e ao etanol alto melhor que o fermento de panificação.", porQueImporta: "Trocar a linhagem é uma mudança de rota, com efeito em tolerância, rendimento e floculação; os limites de etanol mudam com ela.", termos: ["industrial yeast strain PE-2"], fontes: ["F189", "F248"] },
  "celula.tripano": { tipo: "metodo", explica: "Corantes como o azul de tripano ou de metileno entram nas células mortas e não nas vivas, que os excluem ou reduzem. Contar coradas e não coradas na câmara dá a viabilidade.", porQueImporta: "É o teste rápido que separa \"levedura morreu\" de \"levedura viva mas inibida\" antes de decidir o que fazer com a dorna.", termos: ["methylene blue yeast viability"], fontes: [] },
  "etanol.analise": { tipo: "metodo", explica: "Açúcares e etanol são medidos por HPLC, por kits enzimáticos ou por densidade e refratometria. Cada método tem sua faixa linear e seu limite de quantificação.", porQueImporta: "Um erro de medida de açúcar ou etanol aparece como rendimento impossível ou como parada que não existiu.", termos: ["sugar ethanol quantification HPLC fermentation"], fontes: ["F190"] },
  "etanol.estresse": { tipo: "fenomeno", explica: "Etanol, temperatura, acidez, pressão osmótica e ácidos das bactérias agem sobre a levedura ao mesmo tempo, e o efeito conjunto é maior que a soma dos efeitos isolados.", porQueImporta: "Explica por que uma dorna para mesmo quando nenhum fator isolado parece crítico.", termos: ["combined stress yeast ethanol temperature"], fontes: ["F110", "F249"] },
  "planta.meio": { tipo: "material", explica: "O meio MS (Murashige e Skoog) é a base mais usada: sais minerais em concentração alta, vitaminas, sacarose e gelificante. Espécies lenhosas costumam pedir meios mais diluídos, como o WPM.", porQueImporta: "Mudar a base do meio é uma opção quando a dose de regulador já foi ajustada e a resposta continua fraca.", termos: ["Murashige Skoog medium woody plant medium"], fontes: ["F137"] },
  "planta.fidelidade": { tipo: "metodo", explica: "Marcadores moleculares (RAPD, ISSR, SSR) e citometria de fluxo comparam as mudas com a planta-mãe para detectar variação somaclonal.", porQueImporta: "É o teste que libera um lote comercial depois de muitos subcultivos.", termos: ["genetic fidelity ISSR micropropagated plants"], fontes: ["F132", "F133"] },
  "cim.cbm": { tipo: "metodo", explica: "A concentração bactericida mínima (CBM) é a menor concentração que mata 99,9% do inóculo, verificada semeando os poços sem crescimento em ágar. Uma razão CBM/CIM ≤ 4 indica ação bactericida.", porQueImporta: "Distingue um composto que só inibe de um que mata, o que muda o uso pretendido.", termos: ["minimum bactericidal concentration"], fontes: ["F172", "F173"] },
  "cim.solvente": {
    rotulo: "Solvente e solubilidade do composto", campo: "quim", procs: ["cim"], tipo: "parametro",
    explica: "Extratos e compostos naturais costumam ser dissolvidos em DMSO ou etanol. Acima de certa concentração no poço, o próprio solvente inibe a bactéria. O composto também pode precipitar nas concentrações altas.",
    porQueImporta: "Sem controle de solvente, uma 'atividade' pode ser do DMSO e não do composto.",
    unidades: "% v/v no poço", termos: ["DMSO antimicrobial activity MIC", "natural products MIC solvent"], fontes: ["F170"]
  },
  "planta.aplicacoes": {
    rotulo: "Finalidades da cultura de tecidos", campo: "veg", procs: ["desinfestacao", "micropropagacao"], tipo: "etapa",
    explica: "A cultura de tecidos serve a entregas diferentes: produzir mudas em escala, limpar clones de vírus, conservar germoplasma, testar protocolos ou apoiar o melhoramento. Cada uma pede objetivos próprios.",
    porQueImporta: "A mesma taxa de multiplicação é ótima para quem vende mudas e é risco para quem conserva germoplasma ou limpa clones: a finalidade decide o que conta como resultado bom.",
    termos: ["plant tissue culture applications", "micropropagation virus elimination germplasm conservation"], fontes: ["F290"]
  },

  /* ---------------- desinfestação de explantes ---------------- */
  "desinf.naocl": {
    rotulo: "Hipoclorito de sódio (NaOCl)", campo: "veg", procs: ["desinfestacao", "germinacao"], tipo: "material",
    explica: "O agente mais usado para desinfestar explantes e sementes. O cloro ativo oxida a parede e as proteínas dos microrganismos da superfície. O efeito depende da concentração de cloro ativo e do tempo de imersão, e os dois pesam também sobre o tecido vegetal.",
    porQueImporta: "Subir a concentração ou o tempo limpa mais, mas a partir de certo ponto mata o explante ou o embrião: o melhor tratamento fica no meio, e esse ponto muda com o tecido.",
    unidades: "% de cloro ativo (água sanitária comum tem 2 a 2,5%)", termos: ["sodium hypochlorite surface sterilization explant", "explant disinfection concentration time"], fontes: ["F291", "F51", "F297"]
  },
  "desinf.etanol": {
    rotulo: "Imersão prévia em etanol", campo: "veg", procs: ["desinfestacao", "germinacao"], tipo: "material",
    explica: "Imersão rápida (30 s a 1 min) em etanol 70 a 75% antes do hipoclorito. O etanol remove a cera e o ar da superfície, molha o tecido e já mata parte dos microrganismos.",
    porQueImporta: "Ajuda o hipoclorito a alcançar a superfície toda; prolongado, o próprio etanol desidrata e mata o tecido.",
    unidades: "% v/v e segundos", termos: ["ethanol pretreatment explant sterilization"], fontes: ["F292", "F293", "F52"]
  },
  "desinf.surfactante": {
    rotulo: "Surfactante no agente (Tween 20)", campo: "veg", procs: ["desinfestacao"], tipo: "material",
    explica: "Gotas de Tween 20 ou Triton X-100 na solução do agente baixam a tensão superficial e deixam o líquido entrar entre pelos, escamas e dobras do explante.",
    porQueImporta: "Superfície com pelos ou cera segura bolhas de ar, e o agente não toca o fungo que está embaixo.",
    unidades: "% v/v ou gotas por litro", termos: ["Tween 20 surface sterilization explant", "surfactant sodium hypochlorite"], fontes: ["F295", "F52"]
  },
  "desinf.agitacao": {
    rotulo: "Agitação durante a imersão", campo: "veg", procs: ["desinfestacao"], tipo: "parametro",
    explica: "Manter os explantes em movimento no agente (agitador magnético, orbital ou à mão) renova o líquido junto da superfície e solta as bolhas presas.",
    porQueImporta: "Sem agitação, partes do explante ficam fora do contato com o agente e o fungo sobrevive mesmo com tempo e concentração certos.",
    unidades: "rpm", termos: ["shaking surface disinfection explants"], fontes: ["F295"]
  },
  "desinf.solucao": {
    rotulo: "Idade e guarda da solução de cloro", campo: "veg", procs: ["desinfestacao"], tipo: "parametro",
    explica: "O hipoclorito diluído perde cloro ativo com a luz, o calor e o ar. Guardado em frasco claro ou aberto, pode perder metade do cloro em um mês; em frasco escuro e fechado, quase nada.",
    porQueImporta: "Uma solução velha ou mal guardada desinfesta menos do que o rótulo diz, e a contaminação parece culpa do protocolo.",
    termos: ["stability diluted sodium hypochlorite storage"], fontes: ["F302"]
  },
  "desinf.acidificacao": {
    rotulo: "Hipoclorito acidificado e cloro gasoso", campo: "veg", procs: ["desinfestacao", "germinacao"], tipo: "metodo",
    explica: "Baixar o pH do hipoclorito (com ácido acético ou HCl) converte o hipoclorito em ácido hipocloroso, a forma que mais mata. Misturar hipoclorito com HCl num recipiente fechado libera cloro gasoso, que desinfesta sementes secas sem molhá-las.",
    porQueImporta: "É mais forte que o hipoclorito comum e serve para sementes difíceis; a solução ácida é menos estável e o cloro gasoso é tóxico: só em capela de exaustão química.",
    termos: ["chlorine gas seed sterilization", "pH-adjusted bleach sporicidal"], fontes: ["F303", "F298"]
  },
  "desinf.tegumento": {
    rotulo: "Tegumento ferido ou escarificado", campo: "veg", procs: ["desinfestacao", "germinacao"], tipo: "material",
    explica: "O tegumento protege o embrião do agente. Quando é aberto de propósito (escarificação) ou ferido sem querer (pinça afiada, debulha), o agente entra e chega ao embrião.",
    porQueImporta: "O tempo e a concentração que servem para sementes intactas podem matar as feridas: o mesmo protocolo dá resultados diferentes conforme o estado do lote.",
    termos: ["seed scarification sodium hypochlorite germination", "seed coat damage sterilization"], fontes: ["F299", "F298", "F300"]
  },
  "fen.fitotoxicidade": {
    rotulo: "Dano do agente ao tecido (fitotoxicidade)", campo: "veg", procs: ["desinfestacao", "germinacao"], tipo: "fenomeno",
    explica: "O agente que mata microrganismos também lesa as células vegetais: clorose, escurecimento, necrose, embrião deformado ou semente que não germina.",
    porQueImporta: "É o custo do tratamento. Um protocolo que zera a contaminação e mata o explante não serve.",
    termos: ["phytotoxicity surface sterilization explant", "over-sterilization tissue damage"], fontes: ["F291", "F294", "F299"]
  },
  "fen.contaminacao-superficie": {
    rotulo: "Contaminação de superfície", campo: "veg", procs: ["desinfestacao", "germinacao"], tipo: "fenomeno",
    explica: "Fungos e bactérias que estão na superfície do explante ou da semente e crescem no meio nos primeiros dias, em geral a partir das bordas.",
    porQueImporta: "É a parte da contaminação que o agente alcança. A que vem de dentro do tecido (endofítica) não cai com o agente e pede outro caminho.",
    termos: ["surface contamination in vitro explants", "seed-borne fungi surface"], fontes: ["F301", "F52"]
  },
  "desinf.aproveitaveis": {
    rotulo: "Explantes aproveitáveis", campo: "veg", procs: ["desinfestacao"], tipo: "parametro",
    explica: "Explantes que saem da desinfestação sem fungo, sem bactéria e vivos, em proporção do total, com intervalo de confiança.",
    porQueImporta: "É o resultado que importa para a meta de mudas: decide quantos explantes coletar e qual protocolo vira POP.",
    termos: ["explant survival contamination-free rate"], fontes: ["F51", "F213"]
  },
  "planta.planta-matriz": { tipo: "material", explica: "A planta de onde saem os explantes. Material de campo, molhado ou colhido na época de chuvas traz mais contaminante que matrizes em casa de vegetação, com rega no solo e brotação nova.", porQueImporta: "Muitas vezes é mais barato limpar a matriz do que endurecer a desinfestação.", termos: ["stock plant management contamination tissue culture"], fontes: ["F52", "F213"] },
  "planta.explante": { tipo: "material", explica: "A parte da planta posta no meio: segmento nodal, ápice, folha, semente, rizoma. Cada uma tem carga de contaminante e tolerância ao agente diferentes.", porQueImporta: "Rizomas e raízes pedem agente mais forte ou outro agente; folhas tenras toleram pouco.", termos: ["explant type contamination survival"], fontes: ["F296", "F297", "F294"] },
  "planta.endofitico": { tipo: "fenomeno", explica: "Bactérias e fungos que vivem dentro dos tecidos. A desinfestação de superfície não os alcança, e eles aparecem dias ou semanas depois, em geral na base do explante.", porQueImporta: "Aumentar o agente não resolve e só mata mais tecido: o caminho é a matriz, o explante menor ou o biocida no meio.", termos: ["endophytic bacteria plant tissue culture"], fontes: ["F52", "F116", "F117"] },
  "planta.assepsia": { tipo: "metodo", explica: "Capela de fluxo laminar ligada antes, bancada e luvas limpas com etanol 70%, ferramentas esterilizadas entre um explante e outro.", porQueImporta: "A contaminação que entra na manipulação aparece em todos os tratamentos e esconde a diferença entre eles.", termos: ["aseptic technique laminar flow plant tissue culture"], fontes: ["F136"] },
  "planta.oxidacao": { tipo: "fenomeno", explica: "Depois do corte, os fenóis do tecido oxidam e escurecem o explante e o meio; os produtos oxidados podem matar o tecido.", porQueImporta: "Confunde-se com dano do agente: antioxidante, carvão ativado e escuro na primeira semana ajudam.", termos: ["phenolic browning explant"], fontes: [] },
  "estat.proporcao": { tipo: "metodo", explica: "Proporções (explantes limpos, sementes germinadas) têm incerteza que depende do número de unidades. O intervalo de Wilson não sai de 0 a 100% mesmo com poucos explantes.", porQueImporta: "Com 20 a 40 explantes por tratamento, diferenças de 10 pontos podem ser acaso.", termos: ["Wilson confidence interval proportion"], fontes: [] }
};

/* Etapas de cada procedimento (trilha): o que se faz e que conceitos pesam ali. */
BioInsight.ETAPAS_PROCEDIMENTO = {
  etanol: [
    { id: "mosto", titulo: "Preparo do mosto", explica: "Diluir caldo ou melaço até a concentração de açúcar desejada e suplementar nutrientes, se preciso.", conceitos: ["sub.sacarose", "sub.glicose", "fen.estresse-osmotico", "etanol.nutricao"] },
    { id: "inoculo", titulo: "Fermento e pé de cuba", explica: "Preparar o fermento (levedura reciclada ou nova), conferir viabilidade e tratar com ácido.", conceitos: ["esp.scerevisiae", "etanol.linhagem", "etanol.tratamento-acido", "celula.tripano"] },
    { id: "fermentacao", titulo: "Fermentação", explica: "Manter a temperatura e acompanhar açúcar e etanol ao longo do tempo.", conceitos: ["amb.temperatura-levedura", "fen.crabtree", "prod.etanol", "fen.inibicao-etanol", "fen.viabilidade-levedura", "etanol.contaminacao"] },
    { id: "fim", titulo: "Fim e balanço", explica: "Decidir quando a dorna terminou, calcular rendimento e eficiência e separar o fermento.", conceitos: ["etanol.rendimento", "etanol.parada", "etanol.analise", "etanol.estresse"] }
  ],
  micropropagacao: [
    { id: "meio", titulo: "Preparo do meio", explica: "Meio MS com sacarose, gelificante e reguladores na dose de cada tratamento.", conceitos: ["planta.meio", "sub.sacarose-meio", "mat.agar", "mat.bap", "mat.auxina"] },
    { id: "multiplicacao", titulo: "Multiplicação", explica: "Subcultivos periódicos em que cada broto gera novos brotos.", conceitos: ["micro.taxa-multiplicacao", "planta.citocinina", "fen.organogenese", "planta.hiperidricidade", "micro.subcultivos", "planta.somaclonal"] },
    { id: "ambiente", titulo: "Ambiente de cultivo", explica: "Sala de crescimento: luz, fotoperíodo, temperatura e vedação dos frascos.", conceitos: ["planta.luz", "micro.fotossintese", "planta.troca-gasosa", "planta.gelificante"] },
    { id: "saida", titulo: "Enraizamento e aclimatização", explica: "Enraizar os brotos e passá-los para o substrato com redução gradual da umidade.", conceitos: ["planta.enraizamento", "planta.aclimatizacao", "mat.auxina", "planta.fidelidade"] }
  ],
  cim: [
    { id: "preparo", titulo: "Meio e diluições", explica: "Caldo Mueller-Hinton ajustado e diluições seriadas de razão 2 do composto.", conceitos: ["mat.mueller-hinton", "cim.cations", "cim.ph", "cim.solvente", "cim.microdiluicao"] },
    { id: "inoculo", titulo: "Inóculo", explica: "Suspensão padronizada (0,5 McFarland) diluída até cerca de 5 × 10⁵ UFC/mL no poço.", conceitos: ["cim.inoculo"] },
    { id: "incubacao", titulo: "Incubação e controles", explica: "35 °C por 16 a 20 h, com controle de crescimento, de esterilidade e cepa de referência.", conceitos: ["cim.condicoes", "cim.qualidade"] },
    { id: "leitura", titulo: "Leitura e interpretação", explica: "Menor concentração sem crescimento visível, comparada com réplicas e pontos de corte.", conceitos: ["cim.valor", "cim.validade", "cim.reprodutibilidade", "cim.ponto-de-corte", "cim.categoria", "cim.cbm", "cim.bactericida"] }
  ],
  desinfestacao: [
    { id: "matriz", titulo: "Planta-matriz e explante", explica: "Escolher a matriz, a época e o tipo de explante: o material decide quanto contaminante entra e quanto agente o tecido tolera.", conceitos: ["planta.planta-matriz", "planta.explante", "desinf.tegumento", "planta.endofitico"] },
    { id: "preparo", titulo: "Preparo das soluções", explica: "Hipoclorito com teor de cloro ativo conhecido, guardado longe da luz, e surfactante no agente.", conceitos: ["desinf.naocl", "desinf.solucao", "desinf.surfactante", "desinf.acidificacao"] },
    { id: "imersao", titulo: "Imersão e enxágue", explica: "Etanol rápido, hipoclorito com agitação e tempo cronometrado, e três enxágues em água estéril na capela.", conceitos: ["desinf.etanol", "desinf.agitacao", "planta.assepsia", "fen.fitotoxicidade"] },
    { id: "leitura", titulo: "Leitura", explica: "Aos 7 e aos 14 dias, separar fungo, bactéria e morte ou oxidação, e calcular os aproveitáveis com intervalo de confiança.", conceitos: ["fen.contaminacao-superficie", "planta.oxidacao", "desinf.aproveitaveis", "estat.proporcao"] }
  ]
};

/* As condições do ensaio agora são os dados de contexto do experimento (dados/contexto.js,
   BioInsight.FATORES), com os mesmos ids. O que é do meio (meio-base, sacarose, gelificante e
   ágar, pH, cátions, nitrogênio do mosto) fica na etapa "Meio e substrato" (dados/meios.js,
   VARIAVEIS_MEIO); a dose de citocinina vem do tratamento indicado (métrica doseEscolhida). */

/* Valor do experimento mostrado em cada conceito do mapa causal (Conceitos → Mapa):
   variavel = condição do ensaio ou do meio ("ctx.<variável>"), metrica = resultado medido.
   formato: "pct" (fração vira %), "sim" (verdadeiro/falso); unidade é só para mostrar. */
BioInsight.VALORES_CONCEITO = {
  etanol: {
    "sub.glicose": { metrica: "acucarInicial", unidade: "g/L", prefixo: "açúcar inicial" },
    "amb.temperatura-levedura": { variavel: "temperatura", unidade: "°C" },
    "prod.etanol": { metrica: "etanolFinal", unidade: "g/L" },
    "etanol.nutricao": { variavel: "suplementoN", formato: "sim", rotulos: ["com suplemento de N", "sem suplemento de N"] },
    "etanol.rendimento": { metrica: "efic", formato: "pct", prefixo: "eficiência" },
    "etanol.parada": { metrica: "parada", formato: "sim", rotulos: ["parou", "não parou"] },
    "etanol.analise": { metrica: "residual", unidade: "g/L", prefixo: "residual" }
  },
  micropropagacao: {
    "mat.bap": { variavel: "dose", unidade: "mg/L" },
    "mat.agar": { variavel: ["agar", "gelana"], unidade: "g/L", comGelificante: true },
    "sub.sacarose-meio": { variavel: "sacarose", unidade: "g/L" },
    "planta.meio": { variavel: "meio" },
    "planta.luz": { variavel: "luz", unidade: "µmol m⁻² s⁻¹" },
    "planta.troca-gasosa": { variavel: "vedacao" },
    "micro.taxa-multiplicacao": { metrica: "taxa", prefixo: "taxa" },
    "planta.hiperidricidade": { metrica: "hiper", formato: "pct" },
    "micro.subcultivos": { metrica: "sub", prefixo: "até a meta" }
  },
  cim: {
    "mat.mueller-hinton": { variavel: "meio" },
    "cim.cations": { variavel: "calcio", unidade: "mg/L Ca²⁺" },
    "cim.ph": { variavel: "ph", prefixo: "pH" },
    "cim.solvente": { variavel: "dmso", unidade: "% DMSO" },
    "cim.inoculo": { variavel: "inoculo", unidade: "UFC/mL" },
    "cim.condicoes": { variavel: "tempo", unidade: "h" },
    "cim.valor": { metrica: "mediana", unidade: "µg/mL", prefixo: "CIM" },
    "cim.categoria": { metrica: "categoria" }
  },
  desinfestacao: {
    "desinf.naocl": { metrica: "naoclMelhor", unidade: "%", prefixo: "melhor" },
    "desinf.etanol": { metrica: "etanolMelhor", formato: "sim", rotulos: ["no melhor tratamento", "fora do melhor tratamento"] },
    "desinf.surfactante": { variavel: "surfactanteConc", unidade: "%" },
    "desinf.agitacao": { variavel: "agitacao" },
    "desinf.solucao": { variavel: "idadeSolucao" },
    "desinf.tegumento": { variavel: "tegumento" },
    "planta.planta-matriz": { variavel: "origemMatriz" },
    "fen.contaminacao-superficie": { metrica: "fungoMin", formato: "pct", prefixo: "fungo mín." },
    "fen.fitotoxicidade": { metrica: "oxidacaoMax", formato: "pct", prefixo: "morte máx." },
    "planta.endofitico": { metrica: "bacteriaMin", formato: "pct", prefixo: "bactéria mín." },
    "desinf.aproveitaveis": { metrica: "melhorP", formato: "pct", prefixo: "melhor" }
  }
};

/* Condições que acompanham os exemplos (fictícias, coerentes com os dados de exemplo).
   O meio dos exemplos está em MEIOS_EXEMPLO (dados/meios.js). */
BioInsight.CONDICOES_EXEMPLO = {
  etanol: { temperatura: "35", linhagem: "PE-2", aeracao: "sem aeração" },
  micropropagacao: { vedacao: "vedado", luz: "40", enraizado: "sim" },
  cim: { agente: "gentamicina", inoculo: "500000", tempo: "18", temperatura: "35" },
  desinfestacao: { explante: "segmento nodal", origemMatriz: "campo", agitacao: "agitador magnético", esterilFerramentas: "esterilizador de esferas de vidro", fluxo: "sim" }
};

(function () {
  var T = BioInsight.CONCEITOS_TEXTO;
  var obter = function (k) {
    var t = T[k], g = (BioInsight.CONCEITOS_GRAFO || {})[k];
    if (!t && !g) return null;
    var c = {}; var x;
    for (x in (t || {})) c[x] = t[x];
    c.chave = k;
    if (!c.rotulo && g) c.rotulo = g[0];
    if (!c.campo && g) c.campo = g[1];
    if (!c.procs && g) c.procs = g[2];
    return c;
  };
  var rotulo = function (k) { var c = obter(k); return c ? c.rotulo : k; };
  /* Fichas de um conceito: as listadas no conceito e todas as que citam a chave. */
  var fontes = function (k) {
    var c = obter(k), F = BioInsight.FICHAS || [], ids = [];
    ((c && c.fontes) || []).forEach(function (ref) {
      var fi = /^doi:/.test(ref) ? F.filter(function (x) { return x.doi && x.doi.toLowerCase() === ref.slice(4).toLowerCase(); })[0] : F.filter(function (x) { return x.id === ref; })[0];
      if (fi && ids.indexOf(fi.id) < 0) ids.push(fi.id);
    });
    F.forEach(function (fi) { if (fi.chaves.indexOf(k) >= 0 && ids.indexOf(fi.id) < 0) ids.push(fi.id); });
    return ids.map(function (id) { return F.filter(function (x) { return x.id === id; })[0]; });
  };
  BioInsight.conceitos = { obter: obter, rotulo: rotulo, fontes: fontes };
})();

if (typeof module !== "undefined" && module.exports) module.exports = BioInsight.CONCEITOS_TEXTO;
