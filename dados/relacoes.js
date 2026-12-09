/* BioInsight — relações entre conceitos, com as condições em que valem.
   Uma relação diz que "de" afeta "para" num sentido (sinal), por um mecanismo, e diz
   também quando NÃO vale ou se INVERTE. As condições são avaliadas no ensaio por
   js/relacoes.js: métricas pelo nome, condições do ensaio como "ctx.<campo>".

   fontes: [{ fonte: "F...", papel }]  papel = vale | nao-vale | inverte | faixa | limite
     vale     a fonte mostra a relação;
     nao-vale a fonte mostra um contexto em que a relação não aparece;
     inverte  a fonte mostra o sentido contrário;
     faixa    a fonte dá os números (faixa de concentração ou de condição);
     limite   a fonte mostra um custo ou ressalva (ex.: ventilar reduz hiperidricidade,
              mas também a multiplicação).
   juiz: false  relação só de ensino (aparece no mapa, não é enviada ao juiz). */

var BioInsight = window.BioInsight || {};

BioInsight.RELACOES = [
  /* ================= fermentação alcoólica ================= */
  {
    id: "acucar-estresse-osmotico", procedimentos: ["etanol"], de: "sub.glicose", para: "fen.estresse-osmotico", sinal: "+",
    mecanismo: "Com açúcar muito concentrado fora da célula, a água sai do citoplasma; a levedura gasta energia produzindo glicerol e trealose e pode perder viabilidade.",
    limites: "As fontes que mostram o efeito trabalham com 280 g/L ou mais. Em fermentação contínua, 160 g/L de xilose (para imitar a pressão osmótica) não desestabilizou o processo, e 30 a 50 g/L de etanol sim: o efeito osmótico pode pesar menos que o etanol ou a nutrição. Não achamos fonte com o limiar exato entre 150 e 250 g/L.",
    etapa: { proc: "etanol", bloco: "mosto" }, faixas: ["etanol.acucar-inicial"], chaves: ["sub.sacarose", "etanol.alimentada"],
    valeQuando: { se: [["acucarInicial", ">=", 250]] },
    naoValeQuando: { se: [["acucarInicial", "<", 150]] },
    fontes: [{ fonte: "F239", papel: "vale" }, { fonte: "F240", papel: "vale" }, { fonte: "F187", papel: "vale" }, { fonte: "F241", papel: "nao-vale" }, { fonte: "F257", papel: "nao-vale" }, { fonte: "F188", papel: "faixa" }],
    confianca: "media"
  },
  {
    id: "glicose-crabtree", procedimentos: ["etanol"], de: "sub.glicose", para: "fen.crabtree", sinal: "+",
    mecanismo: "Quando a captação de glicose passa da capacidade respiratória, o excesso é fermentado a etanol mesmo com oxigênio. O gatilho é a velocidade de entrada do açúcar, não um valor fixo de concentração.",
    limites: "Vale para leveduras Crabtree-positivas como S. cerevisiae. K. marxianus e Pichia anomala respiram o açúcar com oxigênio. Uma S. cerevisiae modificada para captar glicose devagar ficou totalmente respiratória mesmo com glicose alta.",
    etapa: { proc: "etanol", bloco: "fermentacao" }, chaves: ["esp.scerevisiae", "esp.kmarxianus"],
    valeQuando: { se: [["ctx.especie", "~", "saccharomyces"]] },
    naoValeQuando: { se: [["ctx.especie", "~", "kluyveromyces|pichia|cyberlindnera|scheffersomyces"]] },
    fontes: [{ fonte: "F242", papel: "vale" }, { fonte: "F243", papel: "vale" }, { fonte: "F244", papel: "nao-vale" }, { fonte: "F245", papel: "nao-vale" }, { fonte: "F246", papel: "inverte" }],
    confianca: "alta"
  },
  {
    id: "etanol-viabilidade", procedimentos: ["etanol"], de: "prod.etanol", para: "fen.viabilidade-levedura", sinal: "-",
    mecanismo: "O etanol acumulado desorganiza a membrana e as proteínas; acima de um teor que depende da linhagem, a viabilidade cai e a fermentação desacelera.",
    limites: "Numa linhagem de laboratório a viabilidade caiu bruscamente acima de cerca de 90 g/L, mas as industriais PE-2 e CA1185 só acima de cerca de 140 g/L. Com boa nutrição, linhagens diferentes chegam a teores parecidos.",
    etapa: { proc: "etanol", bloco: "fermentacao" }, faixas: ["etanol.etanol-final"], chaves: ["fen.inibicao-etanol", "etanol.linhagem"],
    valeQuando: { se: [["etanolFinal", ">=", 90]] },
    naoValeQuando: { se: [["ctx.linhagem", "~", "pe-?2|ca-?1185|cat-?1"], ["etanolFinal", "<", 140]] },
    fontes: [{ fonte: "F248", papel: "vale" }, { fonte: "F248", papel: "faixa" }, { fonte: "F241", papel: "vale" }, { fonte: "F247", papel: "vale" }, { fonte: "F110", papel: "vale" }, { fonte: "F247", papel: "nao-vale" }],
    confianca: "alta"
  },
  {
    id: "temperatura-viabilidade", procedimentos: ["etanol"], de: "amb.temperatura-levedura", para: "fen.viabilidade-levedura", sinal: "nao-monotonico",
    mecanismo: "A atividade sobe com a temperatura até um ótimo (cerca de 32 °C para crescimento de S. cerevisiae; melhor fermentação a 30–33 °C) e cai acima dele, quando o calor soma ao estresse do etanol.",
    limites: "Nenhuma fonte recuperada mede a perda de viabilidade entre 35 e 38 °C em mosto de cana; o limite de 37 °C aparece como afirmação de introdução. Leveduras termotolerantes, como K. marxianus, crescem bem a 43 °C.",
    etapa: { proc: "etanol", bloco: "fermentacao" }, faixas: ["etanol.temperatura"], chaves: ["etanol.estresse"],
    valeQuando: { se: [["ctx.temperatura", ">", 34]] },
    naoValeQuando: { ou: [["ctx.especie", "~", "kluyveromyces"], ["ctx.temperatura", "<=", 34]] },
    fontes: [{ fonte: "F250", papel: "faixa" }, { fonte: "F249", papel: "faixa" }, { fonte: "F249", papel: "vale" }, { fonte: "F251", papel: "vale" }, { fonte: "F111", papel: "vale" }, { fonte: "F251", papel: "nao-vale" }],
    confianca: "media"
  },
  {
    id: "temperatura-etanol-sinergia", procedimentos: ["etanol"], de: "amb.temperatura-levedura", para: "fen.inibicao-etanol", sinal: "+",
    mecanismo: "Temperatura alta e etanol alto agem juntos: o mesmo teor alcoólico é mais tóxico em dorna quente. Os ácidos lático e acético das bactérias também inibem mais em temperatura alta.",
    limites: "A sinergia é bem apoiada de forma qualitativa, mas nenhuma fonte dá uma curva de tolerância ao etanol por temperatura para linhagens industriais.",
    etapa: { proc: "etanol", bloco: "fermentacao" }, faixas: ["etanol.temperatura", "etanol.etanol-final"], chaves: ["etanol.estresse", "prod.etanol"],
    valeQuando: { se: [["ctx.temperatura", ">", 33], ["etanolFinal", ">=", 60]] },
    naoValeQuando: { ou: [["ctx.temperatura", "<=", 33], ["etanolFinal", "<", 40]] },
    fontes: [{ fonte: "F249", papel: "vale" }, { fonte: "F110", papel: "vale" }, { fonte: "F261", papel: "vale" }],
    confianca: "media"
  },
  {
    id: "contaminacao-rendimento", procedimentos: ["etanol"], de: "etanol.contaminacao", para: "etanol.rendimento", sinal: "-",
    mecanismo: "Bactérias láticas desviam açúcar para ácido lático e acético e, em carga alta, fazem a levedura flocular; o etanol produzido cai conforme a carga.",
    limites: "O dano depende da espécie da bactéria e da razão bactéria:levedura: L. fermentum foi a mais danosa nas condições brasileiras, e L. amylovorus chegou a aumentar o rendimento numa comunidade de laboratório. Os números de UFC/mL vêm de mosto de trigo sem reciclo.",
    etapa: { proc: "etanol", bloco: "fermentacao" }, faixas: ["etanol.bacterias"], chaves: ["etanol.tratamento-acido"],
    valeQuando: { se: [["ctx.bacterias", ">=", 1e6]] },
    naoValeQuando: { se: [["ctx.bacterias", "<", 1e5]] },
    fontes: [{ fonte: "F252", papel: "vale" }, { fonte: "F252", papel: "faixa" }, { fonte: "F254", papel: "vale" }, { fonte: "F260", papel: "vale" }, { fonte: "F191", papel: "vale" }, { fonte: "F253", papel: "nao-vale" }, { fonte: "F256", papel: "nao-vale" }, { fonte: "F255", papel: "inverte" }],
    confianca: "alta"
  },
  {
    id: "tratamento-acido-contaminacao", procedimentos: ["etanol"], de: "etanol.tratamento-acido", para: "etanol.contaminacao", sinal: "-",
    mecanismo: "Diluir o fermento e acidificá-lo com ácido sulfúrico (pH 2,0 a 2,5, por 1 a 2 h) entre ciclos mata mais bactérias que leveduras.",
    limites: "A eficácia é parcial (numa destilaria, a população bacteriana caiu 44,55%) e o choque ácido também estressa a levedura.",
    etapa: { proc: "etanol", bloco: "inoculo" }, chaves: ["etanol.contaminacao"],
    valeQuando: { se: [["ctx.bacterias", ">=", 1e5]] },
    fontes: [{ fonte: "F238", papel: "faixa" }, { fonte: "F183", papel: "vale" }, { fonte: "F238", papel: "limite" }],
    confianca: "media"
  },
  {
    id: "nitrogenio-parada", procedimentos: ["etanol"], de: "etanol.nutricao", para: "etanol.parada", sinal: "-",
    mecanismo: "Sem nitrogênio assimilável a síntese de proteínas para e os transportadores de açúcar se desativam; a fermentação fica lenta ou para.",
    limites: "As fontes são de vinho e de mosto de trigo, sem valor de nitrogênio em mg/L. Adicionar amônio depois da fase de crescimento muitas vezes não recupera a velocidade: o momento da suplementação importa.",
    etapa: { proc: "etanol", bloco: "mosto" }, chaves: ["etanol.nutricao"],
    valeQuando: { se: [["parada", "=", true]] },
    fontes: [{ fonte: "F257", papel: "vale" }, { fonte: "F258", papel: "vale" }, { fonte: "F186", papel: "vale" }, { fonte: "F258", papel: "limite" }],
    confianca: "media"
  },
  {
    id: "estresses-parada", procedimentos: ["etanol"], de: "etanol.estresse", para: "etanol.parada", sinal: "+",
    mecanismo: "Fermentações paradas quase sempre somam estresses: etanol com temperatura, ácidos das bactérias com temperatura, falta de nitrogênio com etanol alto.",
    limites: "As fontes apoiam pares de fatores sinérgicos; nenhuma pesa todos ao mesmo tempo no processo de cana.",
    etapa: { proc: "etanol", bloco: "fim" }, chaves: ["etanol.contaminacao", "etanol.nutricao"],
    valeQuando: { se: [["parada", "=", true]] },
    fontes: [{ fonte: "F110", papel: "vale" }, { fonte: "F260", papel: "vale" }, { fonte: "F261", papel: "vale" }, { fonte: "F247", papel: "vale" }],
    confianca: "media"
  },
  {
    id: "estequiometria-rendimento", procedimentos: ["etanol"], de: "sub.glicose", para: "etanol.rendimento", sinal: "+",
    mecanismo: "Pela equação de Gay-Lussac, 1 g de glicose dá no máximo 0,511 g de etanol (sobre sacarose, 0,538 g/g, por cálculo estequiométrico). Usinas brasileiras com reciclo chegam a 90–92% desse máximo.",
    limites: "Rendimento acima do teórico indica erro de medida. Fontes gerais citam cerca de 85% para a indústria fora do Brasil.",
    etapa: { proc: "etanol", bloco: "fim" }, chaves: ["etanol.rendimento"], juiz: false,
    fontes: [{ fonte: "F238", papel: "faixa" }, { fonte: "F259", papel: "faixa" }, { fonte: "F106", papel: "vale" }],
    confianca: "alta"
  },

  /* ================= CIM por microdiluição ================= */
  {
    id: "inoculo-cim", procedimentos: ["cim"], de: "cim.inoculo", para: "cim.valor", sinal: "+",
    mecanismo: "Mais bactérias no poço consomem ou degradam mais antimicrobiano (por exemplo, betalactamases) e a CIM sobe: é o efeito inóculo.",
    limites: "Depende do agente: é forte em cefalosporinas, menor em carbapenêmicos e quase ausente com ceftazidima-avibactam. Mesmo dentro da faixa aceita (2 a 8 × 10⁵ UFC/mL), dobrar o inóculo mudou a CIM de cepas resistentes à cefepima.",
    etapa: { proc: "cim", bloco: "inoculo" }, faixas: ["cim.inoculo"], chaves: ["cim.inoculo"],
    valeQuando: { ou: [["ctx.inoculo", ">", 8e5], ["ctx.inoculo", "<", 2e5]] },
    naoValeQuando: { se: [["ctx.agente", "~", "avibactam"]] },
    fontes: [{ fonte: "F262", papel: "vale" }, { fonte: "F264", papel: "vale" }, { fonte: "F102", papel: "vale" }, { fonte: "F263", papel: "faixa" }, { fonte: "F274", papel: "faixa" }, { fonte: "F263", papel: "nao-vale" }],
    confianca: "alta"
  },
  {
    id: "tempo-cim", procedimentos: ["cim"], de: "cim.condicoes", para: "cim.valor", sinal: "+",
    mecanismo: "Incubar mais que o padrão deixa crescer subpopulações e crescimento residual nos poços, e a CIM lida sobe.",
    limites: "O exemplo mais forte é de leveduras (fluconazol, 24 → 48 h). Em Vibrio, 35 °C por 16–20 h e 28 °C por 24–28 h deram CIMs iguais ou a uma diluição em 94% dos pares. As fontes divergem um pouco no padrão (16–20, 18–24 ou 20 h).",
    etapa: { proc: "cim", bloco: "incubacao" }, faixas: ["cim.tempo", "cim.temperatura"], chaves: ["cim.condicoes"],
    valeQuando: { se: [["ctx.tempo", ">", 20]] },
    fontes: [{ fonte: "F264", papel: "vale" }, { fonte: "F265", papel: "vale" }, { fonte: "F274", papel: "faixa" }, { fonte: "F169", papel: "faixa" }, { fonte: "F266", papel: "nao-vale" }, { fonte: "F267", papel: "nao-vale" }],
    confianca: "media"
  },
  {
    id: "cations-cim", procedimentos: ["cim"], de: "cim.cations", para: "cim.valor", sinal: "+",
    mecanismo: "Cálcio e magnésio competem com aminoglicosídeos e polimixinas na membrana externa de Gram-negativas: mais cátions, CIM maior. A daptomicina faz o contrário: precisa de cálcio para agir.",
    limites: "Com tobramicina contra P. aeruginosa, cálcio a 50–100 mg/L subiu a CIM, mas magnésio a 20 mg/L não teve efeito significativo. Não achamos fonte primária para as faixas do caldo ajustado (Ca 20–25, Mg 10–12,5 mg/L).",
    etapa: { proc: "cim", bloco: "preparo" }, chaves: ["mat.mueller-hinton"],
    valeQuando: { se: [["ctx.agente", "~", "gentamic|tobramic|amicac|polimix|colist"]] },
    inverteQuando: { se: [["ctx.agente", "~", "daptomic"]] },
    fontes: [{ fonte: "F268", papel: "vale" }, { fonte: "F270", papel: "inverte" }, { fonte: "F269", papel: "faixa" }, { fonte: "F268", papel: "nao-vale" }],
    confianca: "media"
  },
  {
    id: "ph-cim", procedimentos: ["cim"], de: "cim.ph", para: "cim.valor", sinal: "-",
    mecanismo: "Em pH alcalino, aminoglicosídeos e fluoroquinolonas entram melhor na célula e a CIM cai; o pH muda a carga do antimicrobiano.",
    limites: "Inverte para tetraciclinas, nitrofurantoína e vários betalactâmicos (mais ativos em pH ácido) e para o delafloxacino, cuja CIM caiu 5 diluições em pH 5,5. Vancomicina, imipenem e clindamicina quase não mudam.",
    etapa: { proc: "cim", bloco: "preparo" }, chaves: ["mat.mueller-hinton"],
    valeQuando: { se: [["ctx.agente", "~", "gentamic|tobramic|amicac|ciproflox|levoflox|moxiflox"]] },
    inverteQuando: { se: [["ctx.agente", "~", "tetracic|doxicic|nitrofur|delaflox|ampicil|amoxicil|penicil|cef"]] },
    naoValeQuando: { se: [["ctx.agente", "~", "vancomic|imipen|clindamic|oxacil|sulfamet"]] },
    fontes: [{ fonte: "F271", papel: "vale" }, { fonte: "F273", papel: "vale" }, { fonte: "F271", papel: "inverte" }, { fonte: "F272", papel: "inverte" }, { fonte: "F267", papel: "nao-vale" }],
    confianca: "media"
  },
  {
    id: "controles-validade", procedimentos: ["cim"], de: "cim.qualidade", para: "cim.validade", sinal: "+",
    mecanismo: "Controle de crescimento que cresceu, controle de esterilidade limpo e cepa de referência dentro da faixa provam que meio, inóculo e antimicrobiano estavam certos; sem isso a CIM não se interpreta.",
    limites: "As faixas de controle de qualidade cobrem de 3 a 4 diluições: uma CIM de referência dentro da faixa não garante que o teste esteja no centro dela.",
    etapa: { proc: "cim", bloco: "incubacao" }, chaves: ["cim.qualidade"],
    valeQuando: { se: [["invalido", "=", true]] },
    fontes: [{ fonte: "F274", papel: "vale" }, { fonte: "F99", papel: "vale" }, { fonte: "F100", papel: "vale" }, { fonte: "F287", papel: "vale" }, { fonte: "F275", papel: "faixa" }, { fonte: "F276", papel: "faixa" }],
    confianca: "alta"
  },
  {
    id: "pulos-validade", procedimentos: ["cim"], de: "cim.reprodutibilidade", para: "cim.validade", sinal: "-",
    mecanismo: "Poços pulados (sem crescimento abaixo da CIM) ou réplicas que diferem mais de uma diluição indicam erro de pipetagem, contaminação ou precipitação: a CIM fica indefinida e o ensaio deve ser repetido.",
    limites: "A variação de uma diluição para cima ou para baixo é a esperada do método. Os números multicêntricos de reprodutibilidade (96–99% a ±1 diluição) vêm de leveduras; para bactérias, o ±1 aparece em revisão.",
    etapa: { proc: "cim", bloco: "leitura" }, chaves: ["cim.reprodutibilidade"],
    valeQuando: { ou: [["pulos", ">", 0], ["concorda", "=", false]] },
    fontes: [{ fonte: "F278", papel: "vale" }, { fonte: "F279", papel: "vale" }, { fonte: "F277", papel: "faixa" }, { fonte: "F274", papel: "faixa" }],
    confianca: "alta"
  },
  {
    id: "ponto-de-corte-categoria", procedimentos: ["cim"], de: "cim.ponto-de-corte", para: "cim.categoria", sinal: "+",
    mecanismo: "A categoria sai da comparação da CIM com o ponto de corte do agente para a espécie, que junta a distribuição das cepas selvagens, a farmacocinética e o desfecho clínico.",
    limites: "A mesma CIM muda de categoria entre sistemas: minociclina contra MRSA deu 97,2% de sensíveis pelo CLSI e 88,3% pelo EUCAST. Sem ponto de corte para a combinação, não há categoria.",
    etapa: { proc: "cim", bloco: "leitura" }, chaves: ["cim.ponto-de-corte", "cim.painel"],
    valeQuando: { se: [["temPontosCorte", "=", true]] },
    fontes: [{ fonte: "F280", papel: "vale" }, { fonte: "F104", papel: "vale" }, { fonte: "F177", papel: "vale" }, { fonte: "F281", papel: "limite" }, { fonte: "F105", papel: "limite" }],
    confianca: "alta"
  },
  {
    id: "dmso-cim", procedimentos: ["cim"], de: "cim.solvente", para: "cim.valor", sinal: "-",
    mecanismo: "Solvente concentrado inibe a bactéria por si só, e a CIM do composto sai artificialmente baixa.",
    limites: "A evidência direta é em ágar (M. abscessus: DMSO puro inibiu, diluído 10 vezes não). Não achamos fonte que confirme o limite usual de 1% no poço; por isso o controle de solvente é obrigatório.",
    etapa: { proc: "cim", bloco: "preparo" }, faixas: ["cim.dmso"], chaves: ["cim.solvente"],
    valeQuando: { se: [["ctx.dmso", ">", 1]] },
    naoValeQuando: { se: [["ctx.dmso", "<=", 1]] },
    fontes: [{ fonte: "F285", papel: "vale" }, { fonte: "F286", papel: "vale" }, { fonte: "F170", papel: "vale" }, { fonte: "F287", papel: "limite" }],
    confianca: "media"
  },
  {
    id: "cbm-bactericida", procedimentos: ["cim"], de: "cim.cbm", para: "cim.bactericida", sinal: "+",
    mecanismo: "Quando a CBM fica a até 4 vezes a CIM, o composto mata o inóculo perto da concentração que inibe: ação bactericida. Razões de 32 ou mais indicam tolerância.",
    limites: "A divisão entre bactericida e bacteriostático só vale em condições de laboratório estritas e muda, para o mesmo agente, com a bactéria.",
    etapa: { proc: "cim", bloco: "leitura" }, chaves: ["cim.cbm", "cim.time-kill"], juiz: false,
    fontes: [{ fonte: "F172", papel: "vale" }, { fonte: "F282", papel: "vale" }, { fonte: "F283", papel: "faixa" }, { fonte: "F284", papel: "limite" }],
    confianca: "alta"
  },

  /* ================= micropropagação ================= */
  {
    id: "bap-multiplicacao", procedimentos: ["micropropagacao"], de: "mat.bap", para: "micro.taxa-multiplicacao", sinal: "nao-monotonico",
    mecanismo: "A citocinina libera as gemas laterais e a taxa sobe com a dose até um ótimo; acima dele os brotos ficam pequenos, anormais ou hiperídricos e a taxa aproveitável para de subir.",
    limites: "O ótimo muda com a espécie e o genótipo. Em porta-enxertos de pessegueiro, o genótipo pesou mais que a dose entre 3 e 5 mg/L. Em Cannabis, o meio sem citocinina deu mais brotos que qualquer dose de meta-topolina.",
    etapa: { proc: "micropropagacao", bloco: "multiplicacao" }, faixas: ["micro.bap"], chaves: ["planta.citocinina"],
    valeQuando: { se: [["nTrat", ">=", 2]] },
    fontes: [{ fonte: "F212", papel: "faixa" }, { fonte: "F213", papel: "vale" }, { fonte: "F124", papel: "vale" }, { fonte: "F56", papel: "vale" }, { fonte: "F214", papel: "inverte" }],
    confianca: "media"
  },
  {
    id: "citocinina-hiperidricidade", procedimentos: ["micropropagacao"], de: "mat.bap", para: "planta.hiperidricidade", sinal: "+",
    mecanismo: "Doses altas de citocinina aceleram a divisão e o acúmulo de água nos tecidos; o efeito se soma ao de frascos vedados e da gelana.",
    limites: "Depende do genótipo e do equilíbrio com outros reguladores: no lúpulo o TDZ causou hiperidricidade em só 1 de 3 acessos; na batata, BAP com GA3 eliminou a hiperidricidade que o BAP sozinho causava.",
    etapa: { proc: "micropropagacao", bloco: "multiplicacao" }, faixas: ["micro.bap"], chaves: ["planta.citocinina", "planta.citocinina-alt"],
    valeQuando: { ou: [["maisBrotosVitrifica", "=", true], ["ctx.dose", ">", 2]] },
    naoValeQuando: { se: [["hiperMax", "<", 0.05]] },
    fontes: [{ fonte: "F221", papel: "vale" }, { fonte: "F214", papel: "vale" }, { fonte: "F217", papel: "vale" }, { fonte: "F58", papel: "vale" }, { fonte: "F218", papel: "vale" }, { fonte: "F215", papel: "nao-vale" }, { fonte: "F216", papel: "nao-vale" }],
    confianca: "alta"
  },
  {
    id: "vedacao-hiperidricidade", procedimentos: ["micropropagacao"], de: "planta.troca-gasosa", para: "planta.hiperidricidade", sinal: "-",
    mecanismo: "Frascos vedados acumulam umidade e etileno. Ventilar (tampa com filtro ou furos com membrana) reduz a hiperidricidade e deixa os estômatos mais funcionais.",
    limites: "Ventilar também pode baixar a multiplicação e secar o meio; em Scrophularia e Cycladenia os brotos ventilados ramificaram menos.",
    etapa: { proc: "micropropagacao", bloco: "ambiente" }, chaves: ["planta.troca-gasosa"],
    valeQuando: { se: [["ctx.vedacao", "=", "vedado"]] },
    naoValeQuando: { se: [["ctx.vedacao", "~", "filtro|ventilado"]] },
    fontes: [{ fonte: "F218", papel: "vale" }, { fonte: "F120", papel: "vale" }, { fonte: "F121", papel: "vale" }, { fonte: "F219", papel: "vale" }, { fonte: "F220", papel: "vale" }, { fonte: "F120", papel: "limite" }],
    confianca: "alta"
  },
  {
    id: "gelificante-hiperidricidade", procedimentos: ["micropropagacao"], de: "mat.agar", para: "planta.hiperidricidade", sinal: "-",
    mecanismo: "Mais ágar, ou ágar no lugar da gelana, deixa menos água disponível para o tecido e reduz a hiperidricidade.",
    limites: "Meio firme demais também reduz a multiplicação. Quando a causa dominante é o etileno, como em Caladium, mudar o gelificante não basta.",
    etapa: { proc: "micropropagacao", bloco: "meio" }, faixas: ["micro.agar"], chaves: ["planta.gelificante"],
    valeQuando: { ou: [["ctx.gelificante", "=", "gelana"], ["ctx.agar", "<", 7]] },
    naoValeQuando: { se: [["hiperMax", "<", 0.05]] },
    fontes: [{ fonte: "F221", papel: "vale" }, { fonte: "F218", papel: "vale" }, { fonte: "F122", papel: "vale" }, { fonte: "F217", papel: "vale" }, { fonte: "F222", papel: "nao-vale" }],
    confianca: "alta"
  },
  {
    id: "auxina-citocinina-organogenese", procedimentos: ["micropropagacao"], de: "mat.auxina", para: "fen.organogenese", sinal: "nao-monotonico",
    mecanismo: "A razão entre auxina e citocinina orienta o tecido: citocinina alta favorece brotos, auxina alta favorece raízes, e doses parecidas tendem a calo.",
    limites: "É uma regra relativa: importam também a ordem das exposições (protocolo de duas etapas), a absorção dos hormônios e a sacarose. O clássico de Skoog e Miller (1957) não tem DOI nem resumo no PubMed.",
    etapa: { proc: "micropropagacao", bloco: "multiplicacao" }, chaves: ["planta.citocinina", "mat.bap"], juiz: false,
    fontes: [{ fonte: "F223", papel: "vale" }, { fonte: "F224", papel: "limite" }, { fonte: "F225", papel: "limite" }],
    confianca: "alta"
  },
  {
    id: "subcultivos-somaclonal", procedimentos: ["micropropagacao"], de: "micro.subcultivos", para: "planta.somaclonal", sinal: "+",
    mecanismo: "Cada ciclo in vitro é uma nova chance de mutação ou de mudança epigenética; em muitas espécies a variação cresce com o número de subcultivos e com a dose de regulador.",
    limites: "Não é lei: clones de salgueiro ficaram estáveis por 14 anos com subcultivos raros e sem reguladores, e algumas culturas antigas mostram menos variação (seleção celular).",
    etapa: { proc: "micropropagacao", bloco: "multiplicacao" }, chaves: ["planta.somaclonal", "planta.fidelidade"],
    valeQuando: { se: [["sub", ">=", 6]] },
    fontes: [{ fonte: "F226", papel: "vale" }, { fonte: "F227", papel: "vale" }, { fonte: "F227", papel: "faixa" }, { fonte: "F59", papel: "vale" }, { fonte: "F229", papel: "nao-vale" }, { fonte: "F132", papel: "nao-vale" }, { fonte: "F228", papel: "inverte" }],
    confianca: "media"
  },
  {
    id: "sacarose-fotossintese", procedimentos: ["micropropagacao"], de: "sub.sacarose-meio", para: "micro.fotossintese", sinal: "nao-monotonico",
    mecanismo: "A sacarose fornece carbono e energia e regula o potencial osmótico; com luz moderada ela ajuda, mas em dose alta sob luz forte deprime a fotossíntese, e em dose baixa sob luz fraca prejudica o desenvolvimento fotossintético.",
    limites: "Em espécies fáceis, como o salgueiro, a sacarose na proliferação não mudou a aclimatização.",
    etapa: { proc: "micropropagacao", bloco: "ambiente" }, chaves: ["sub.sacarose-meio", "planta.luz"],
    valeQuando: { se: [["ctx.sacarose", ">", 0]] },
    inverteQuando: { se: [["ctx.sacarose", ">=", 50], ["ctx.luz", ">=", 200]] },
    fontes: [{ fonte: "F230", papel: "vale" }, { fonte: "F225", papel: "vale" }, { fonte: "F219", papel: "faixa" }, { fonte: "F231", papel: "faixa" }, { fonte: "F231", papel: "inverte" }, { fonte: "F235", papel: "inverte" }, { fonte: "F232", papel: "nao-vale" }],
    confianca: "media"
  },
  {
    id: "luz-proliferacao", procedimentos: ["micropropagacao"], de: "planta.luz", para: "micro.taxa-multiplicacao", sinal: "nao-monotonico",
    mecanismo: "A luz muda o alongamento, os pigmentos e a anatomia dos brotos; o efeito sobre o número de brotos é menor e varia com a espécie.",
    limites: "Em oliveira (30 a 137 µmol m⁻² s⁻¹) e em Limonium (cerca de 100 µmol m⁻² s⁻¹) a intensidade não mudou a taxa de multiplicação. A evidência de uma curva com ótimo é fraca.",
    etapa: { proc: "micropropagacao", bloco: "ambiente" }, faixas: ["micro.luz"], chaves: ["planta.luz"],
    valeQuando: { se: [["ctx.luz", ">", 0]] },
    fontes: [{ fonte: "F127", papel: "vale" }, { fonte: "F126", papel: "vale" }, { fonte: "F235", papel: "vale" }, { fonte: "F233", papel: "nao-vale" }, { fonte: "F234", papel: "nao-vale" }, { fonte: "F233", papel: "faixa" }],
    confianca: "baixa"
  },
  {
    id: "enraizamento-sobrevivencia", procedimentos: ["micropropagacao"], de: "planta.enraizamento", para: "planta.aclimatizacao", sinal: "+",
    mecanismo: "Muda com raiz funcional absorve água logo ao sair do frasco e sobrevive mais na aclimatização.",
    limites: "A raiz não precisa ser formada no frasco: com pulso de auxina e plantio direto (enraizamento ex vitro), Monochasma e hena chegaram a 95% de sobrevivência.",
    etapa: { proc: "micropropagacao", bloco: "saida" }, chaves: ["planta.aclimatizacao", "mat.auxina"],
    valeQuando: { se: [["ctx.enraizado", "in", ["sim", "não"]]] },
    fontes: [{ fonte: "F135", papel: "vale" }, { fonte: "F218", papel: "vale" }, { fonte: "F220", papel: "vale" }, { fonte: "F236", papel: "nao-vale" }, { fonte: "F237", papel: "nao-vale" }],
    confianca: "alta"
  },

  /* ================= desinfestação de explantes ================= */
  {
    id: "naocl-contaminacao", procedimentos: ["desinfestacao"], de: "desinf.naocl", para: "fen.contaminacao-superficie", sinal: "-",
    mecanismo: "Mais cloro ativo, ou mais tempo de imersão, mata mais fungos e bactérias da superfície do explante.",
    limites: "Só alcança a superfície. Em gemas de rizoma, o hipoclorito não controlou a contaminação e foi preciso outro agente; em rizoma de gengibre, mesmo 30 min em dose alta deixaram um quarto contaminado.",
    etapa: { proc: "desinfestacao", bloco: "preparo" }, faixas: ["desinf.naocl"], chaves: ["planta.desinfestacao"],
    valeQuando: { se: [["fungoMax", ">=", 0.2], ["fungoMin", "<", 0.1]] },
    naoValeQuando: { se: [["ctx.explante", "~", "rizoma|raiz"]] },
    fontes: [{ fonte: "F291", papel: "vale" }, { fonte: "F51", papel: "vale" }, { fonte: "F213", papel: "vale" }, { fonte: "F297", papel: "faixa" }, { fonte: "F296", papel: "nao-vale" }],
    confianca: "alta"
  },
  {
    id: "naocl-fitotoxicidade", procedimentos: ["desinfestacao"], de: "desinf.naocl", para: "fen.fitotoxicidade", sinal: "+",
    mecanismo: "O cloro que oxida os microrganismos também oxida as células do explante: com dose ou tempo altos aparecem clorose, escurecimento e morte.",
    limites: "O limite depende do tecido: em sementes de pistache, até cerca de 1,3% por 30 min causou pouco dano, e folhas tenras de amoreira já perderam dois terços com 0,6% por 8 min.",
    etapa: { proc: "desinfestacao", bloco: "imersao" }, faixas: ["desinf.naocl"], chaves: ["planta.oxidacao"],
    valeQuando: { ou: [["fitotoxico", "=", true], ["naoclMax", ">=", 3]] },
    naoValeQuando: { se: [["oxidacaoMax", "<", 0.05]] },
    fontes: [{ fonte: "F291", papel: "vale" }, { fonte: "F294", papel: "vale" }, { fonte: "F51", papel: "vale" }, { fonte: "F299", papel: "vale" }, { fonte: "F291", papel: "faixa" }],
    confianca: "alta"
  },
  {
    id: "etanol-contaminacao", procedimentos: ["desinfestacao"], de: "desinf.etanol", para: "fen.contaminacao-superficie", sinal: "-",
    mecanismo: "A imersão rápida em etanol 70 a 75% tira a cera e o ar da superfície e já mata parte dos microrganismos, e o hipoclorito que vem depois alcança melhor o tecido.",
    limites: "Os estudos usam a sequência etanol e hipoclorito sem comparar com o hipoclorito sozinho. Em gengibre, o etanol perdeu eficácia com o tempo, por dano ao tecido.",
    etapa: { proc: "desinfestacao", bloco: "imersao" }, chaves: ["desinf.naocl"],
    valeQuando: { se: [["etanolMelhor", "=", true]] },
    fontes: [{ fonte: "F292", papel: "vale" }, { fonte: "F293", papel: "vale" }, { fonte: "F52", papel: "vale" }, { fonte: "F51", papel: "limite" }],
    confianca: "media"
  },
  {
    id: "surfactante-contaminacao", procedimentos: ["desinfestacao"], de: "desinf.surfactante", para: "fen.contaminacao-superficie", sinal: "-",
    mecanismo: "O surfactante baixa a tensão superficial e leva o agente para entre pelos, escamas e dobras, onde o fungo fica protegido por bolhas de ar.",
    limites: "No estudo com videira, surfactante e agitação foram usados juntos: o efeito de cada um não está separado.",
    etapa: { proc: "desinfestacao", bloco: "preparo" }, chaves: ["desinf.agitacao"],
    valeQuando: { se: [["ctx.surfactante", "=", true]] },
    fontes: [{ fonte: "F295", papel: "vale" }, { fonte: "F52", papel: "vale" }],
    confianca: "baixa"
  },
  {
    id: "agitacao-contaminacao", procedimentos: ["desinfestacao"], de: "desinf.agitacao", para: "fen.contaminacao-superficie", sinal: "-",
    mecanismo: "A agitação renova o agente junto da superfície e solta bolhas presas, e assim o fungo de toda a superfície fica exposto.",
    limites: "A evidência mistura agitação e surfactante. Agitação forte demais pode ferir explantes tenros.",
    etapa: { proc: "desinfestacao", bloco: "imersao" }, chaves: ["desinf.surfactante"],
    valeQuando: { se: [["ctx.agitacao", "~", "agitador|manual"]] },
    fontes: [{ fonte: "F295", papel: "vale" }],
    confianca: "baixa"
  },
  {
    id: "solucao-contaminacao", procedimentos: ["desinfestacao"], de: "desinf.solucao", para: "fen.contaminacao-superficie", sinal: "+",
    mecanismo: "Solução de cloro guardada em frasco claro ou aberto perde cloro ativo, e o tratamento passa a desinfestar menos do que o rótulo indica.",
    limites: "O estudo é de desinfecção hospitalar: em frasco escuro e fechado, a solução diluída manteve o cloro por 30 dias, e prepará-la no dia não foi obrigatório.",
    etapa: { proc: "desinfestacao", bloco: "preparo" }, chaves: ["desinf.naocl"],
    valeQuando: { se: [["ctx.idadeSolucao", "~", "claro|aberto"]] },
    naoValeQuando: { se: [["ctx.idadeSolucao", "~", "no dia|escuro"]] },
    fontes: [{ fonte: "F302", papel: "vale" }, { fonte: "F303", papel: "limite" }],
    confianca: "media"
  },
  {
    id: "acidificacao-contaminacao", procedimentos: ["desinfestacao"], de: "desinf.acidificacao", para: "fen.contaminacao-superficie", sinal: "-",
    mecanismo: "Com o pH abaixo de 8, o cloro fica como ácido hipocloroso, que mata muito mais (inclusive esporos); o cloro gasoso leva esse efeito a sementes secas.",
    limites: "A solução ácida perde cloro mais rápido e forma clorato. O cloro gasoso é tóxico e prejudicou sementes de baixo vigor; só em capela de exaustão química.",
    etapa: { proc: "desinfestacao", bloco: "preparo" }, chaves: ["desinf.naocl", "desinf.solucao"],
    valeQuando: { ou: [["ctx.cloroGasoso", "=", true], ["ctx.acidificacao", "~", "acidificado"]] },
    fontes: [{ fonte: "F303", papel: "vale" }, { fonte: "F298", papel: "vale" }, { fonte: "F303", papel: "limite" }],
    confianca: "media"
  },
  {
    id: "tegumento-fitotoxicidade", procedimentos: ["desinfestacao"], de: "desinf.tegumento", para: "fen.fitotoxicidade", sinal: "+",
    mecanismo: "Tegumento aberto, de propósito ou por ferimento da pinça, deixa o agente chegar ao embrião: o mesmo tempo e a mesma concentração passam a matar.",
    limites: "Em cannabis, retirar a ponta da semente DEPOIS da desinfestação aumentou a germinação: o que pesa é ferir antes do agente. Sementes de baixo vigor sofrem mais com o mesmo protocolo.",
    etapa: { proc: "desinfestacao", bloco: "matriz" }, chaves: ["desinf.naocl", "planta.explante"],
    valeQuando: { se: [["ctx.tegumento", "~", "ferido|escarific"]] },
    naoValeQuando: { se: [["ctx.tegumento", "~", "intacto"]] },
    fontes: [{ fonte: "F299", papel: "vale" }, { fonte: "F298", papel: "vale" }, { fonte: "F300", papel: "limite" }],
    confianca: "media"
  },
  {
    id: "matriz-contaminacao", procedimentos: ["desinfestacao"], de: "planta.planta-matriz", para: "fen.contaminacao-superficie", sinal: "-",
    mecanismo: "Matriz em casa de vegetação, com rega no solo e brotação nova, carrega menos contaminante que material de campo, e pede desinfestação mais curta.",
    limites: "A época de coleta mudou a contaminação em pessegueiro; o efeito depende do clima do local.",
    etapa: { proc: "desinfestacao", bloco: "matriz" }, chaves: ["planta.endofitico"],
    valeQuando: { se: [["ctx.origemMatriz", "~", "campo"]] },
    naoValeQuando: { se: [["ctx.origemMatriz", "=", "in vitro"]] },
    fontes: [{ fonte: "F52", papel: "vale" }, { fonte: "F213", papel: "vale" }],
    confianca: "media"
  },
  {
    id: "endofitico-aproveitaveis", procedimentos: ["desinfestacao"], de: "planta.endofitico", para: "desinf.aproveitaveis", sinal: "-",
    mecanismo: "Bactéria que vive dentro do tecido não é alcançada pelo agente de superfície e aparece depois, em todos os tratamentos, reduzindo os explantes aproveitáveis.",
    limites: "Biocida no meio (PPM) controlou endofíticos em algumas cultivares de macieira, mas não em todas, e em mamoeiro foi fitotóxico em dose alta.",
    etapa: { proc: "desinfestacao", bloco: "leitura" }, chaves: ["planta.antibiotico"],
    valeQuando: { se: [["endofitica", "=", true]] },
    naoValeQuando: { se: [["bacteriaMin", "<", 0.05]] },
    fontes: [{ fonte: "F52", papel: "vale" }, { fonte: "F116", papel: "vale" }, { fonte: "F117", papel: "limite" }],
    confianca: "alta"
  },
  {
    id: "contaminacao-aproveitaveis", procedimentos: ["desinfestacao"], de: "fen.contaminacao-superficie", para: "desinf.aproveitaveis", sinal: "-",
    mecanismo: "Cada explante com fungo ou bactéria de superfície é descartado e sai da conta dos aproveitáveis.",
    limites: "Relação de contagem: vale por definição.",
    etapa: { proc: "desinfestacao", bloco: "leitura" }, juiz: false,
    fontes: [{ fonte: "F51", papel: "vale" }, { fonte: "F301", papel: "vale" }],
    confianca: "alta"
  },
  {
    id: "fitotoxicidade-aproveitaveis", procedimentos: ["desinfestacao"], de: "fen.fitotoxicidade", para: "desinf.aproveitaveis", sinal: "-",
    mecanismo: "Explante morto ou oxidado pelo agente também sai da conta: um tratamento que zera a contaminação pode aproveitar menos que um mais brando.",
    limites: "Em cannabis, o tratamento que zerou a contaminação deixou a germinação baixa e irregular.",
    etapa: { proc: "desinfestacao", bloco: "leitura" }, juiz: false,
    valeQuando: { ou: [["fitotoxico", "=", true], ["oxidacaoMax", ">=", 0.15]] },
    fontes: [{ fonte: "F291", papel: "vale" }, { fonte: "F300", papel: "vale" }],
    confianca: "alta"
  }
];

if (typeof module !== "undefined" && module.exports) module.exports = BioInsight.RELACOES;
