/* BioInsight — POPs (procedimentos operacionais padrão) das opções de decisão e a configuração
   dos equipamentos por procedimento. A decisão diz O QUE fazer; o POP diz COMO fazer na bancada.

   BioInsight.POPS["<id da opção em dados/decisoes.js>"] = {
     titulo        curto, no infinitivo ("Preparar o hipoclorito no dia")
     objetivo      uma frase: o que o POP garante
     materiais     [texto]  o que separar: reagentes, soluções, vidraria, descartáveis
     equipamentos  [id]     ids de BioInsight.EQUIPAMENTOS[<procedimento>] (a configuração fica lá)
     passos        [{ texto, tempo?, cuidado?, fontes? | ilustrativo? }]
                   uma ação por passo, com palavras nossas; passo com número (concentração,
                   tempo, temperatura, rotação) traz "fontes" (fichas F… com DOI conferido) ou
                   "ilustrativo: true" (valor plausível sem fonte, só para demonstração)
     seguranca     [texto]  EPI e riscos
     conferir      texto: como saber que deu certo
     fontes        [F…]     fichas que sustentam o POP como um todo
     normas        [{ titulo, orgao, ano, url? }]  normas públicas (RAS/MAPA, EUCAST, ANVISA)
     livros        [{ titulo, edicao?, capitulo?, paginas }]  SÓ referência: nada de citação ou trecho
     revisado      "AAAA-MM-DD"
     segueNorma    true quando o POP só aponta a norma oficial (CIM): o método fica no documento
                   de "normas", e o app não reescreve a norma
   }

   BioInsight.EQUIPAMENTOS["<procedimento>"] = [{
     id, nome, para (o que ele faz neste procedimento),
     ajustes: [{ parametro, valor, fontes? | ilustrativo? }]  como o equipamento deve estar
   }]

   Nada aqui é copiado de livro ou artigo: o texto é nosso e a fonte vai como id de ficha.
   testes/pops.js confere ids, fontes e a regra do número com fonte. */

var BioInsight = window.BioInsight || {};

BioInsight.EQUIPAMENTOS = {
  desinfestacao: [
    { id: "fluxo", nome: "Capela de fluxo laminar", para: "Manipular os explantes depois do agente, sem contaminação do ar.",
      ajustes: [{ parametro: "Ligar antes do uso", valor: "15 min", ilustrativo: true },
                { parametro: "Superfície", valor: "limpa com etanol 70% antes e depois", ilustrativo: true }] },
    { id: "agitador", nome: "Agitador magnético", para: "Manter o agente em contato com toda a superfície do explante.",
      ajustes: [{ parametro: "Agitação durante o agente", valor: "constante", fontes: ["F295"] },
                { parametro: "Rotação", valor: "150 rpm", ilustrativo: true }] },
    { id: "esferas", nome: "Esterilizador de esferas de vidro", para: "Esterilizar pinça e bisturi a calor entre um explante e outro, dentro da capela.",
      ajustes: [{ parametro: "Temperatura das esferas", valor: "cerca de 250 °C", ilustrativo: true },
                { parametro: "Tempo da ponta da ferramenta nas esferas", valor: "10 a 15 s", ilustrativo: true },
                { parametro: "Antes de tocar o explante", valor: "deixar a ferramenta esfriar dentro da capela" }] },
    { id: "autoclave", nome: "Autoclave", para: "Esterilizar a água de enxágue, os frascos, o meio e as ferramentas antes da sessão.",
      ajustes: [{ parametro: "Ciclo de água e meio", valor: "121 °C por 20 min", fontes: ["F26"] },
                { parametro: "Controle do ciclo", valor: "fita indicadora em cada carga e indicador biológico periódico", fontes: ["F37"] },
                { parametro: "Registro", valor: "temperatura, tempo e carga de cada ciclo", fontes: ["F36"] }] },
    { id: "exaustao", nome: "Capela de exaustão química", para: "Fazer o cloro gasoso e preparar soluções que liberam vapor, longe de quem manipula.",
      ajustes: [{ parametro: "Exaustão", valor: "ligada durante todo o tratamento e na abertura do recipiente" },
                { parametro: "Recipiente do cloro gasoso", valor: "dessecador ou caixa com tampa que vede" }] },
    { id: "phmetro", nome: "pHmetro", para: "Acertar o pH do hipoclorito acidificado.",
      ajustes: [{ parametro: "Calibração", valor: "tampões pH 4 e 7 no dia do uso", ilustrativo: true },
                { parametro: "pH do hipoclorito acidificado", valor: "5 a 8", fontes: ["F303"] }] },
    { id: "estereo", nome: "Estereomicroscópio (lupa)", para: "Isolar ápices e meristemas pequenos sem ferir o tecido.",
      ajustes: [{ parametro: "Posição", valor: "dentro da capela de fluxo, limpo com etanol antes do uso", ilustrativo: true }] },
    { id: "camara", nome: "Câmara de crescimento (ou sala de cultivo)", para: "Incubar os explantes depois da desinfestação e fazer a termoterapia da planta-matriz.",
      ajustes: [{ parametro: "Temperatura", valor: "25 ± 2 °C", ilustrativo: true },
                { parametro: "Fotoperíodo", valor: "16 h de luz", fontes: ["F127"] },
                { parametro: "Explantes que oxidam", valor: "escuro na primeira semana", fontes: ["F55"] },
                { parametro: "Termoterapia da planta-matriz", valor: "37 °C por quatro semanas", fontes: ["F119"] }] }
  ],

  micropropagacao: [
    { id: "fluxo", nome: "Capela de fluxo laminar", para: "Repicar os brotos e montar os frascos sem contaminação do ar.",
      ajustes: [{ parametro: "Ligar antes do uso", valor: "15 min", ilustrativo: true },
                { parametro: "Superfície", valor: "limpa com etanol 70% antes e depois", ilustrativo: true },
                { parametro: "Material dentro da capela", valor: "só o necessário, sem bloquear a grade de saída do ar" }] },
    { id: "esferas", nome: "Esterilizador de esferas de vidro", para: "Esterilizar bisturi e pinça a calor entre um frasco e outro.",
      ajustes: [{ parametro: "Temperatura das esferas", valor: "cerca de 250 °C", ilustrativo: true },
                { parametro: "Tempo da ponta da ferramenta nas esferas", valor: "10 a 15 s", ilustrativo: true }] },
    { id: "autoclave", nome: "Autoclave", para: "Esterilizar meio, frascos, água e ferramentas.",
      ajustes: [{ parametro: "Ciclo do meio com sacarose", valor: "121 °C por 20 min", fontes: ["F26"] },
                { parametro: "Reguladores que o calor degrada (GA3, antibiótico)", valor: "filtrar e adicionar ao meio já frio" },
                { parametro: "Controle do ciclo", valor: "fita indicadora em cada carga e indicador biológico periódico", fontes: ["F37"] }] },
    { id: "balanca", nome: "Balança analítica", para: "Pesar sais, sacarose, ágar e reguladores.",
      ajustes: [{ parametro: "Reguladores de crescimento", valor: "preparar solução-estoque concentrada em vez de pesar miligramas a cada lote" },
                { parametro: "Verificação", valor: "nivelada e conferida com massa padrão antes da sessão" }] },
    { id: "phmetro", nome: "pHmetro", para: "Acertar o pH do meio antes de pôr o ágar e autoclavar.",
      ajustes: [{ parametro: "Calibração", valor: "tampões pH 4 e 7 no dia do uso", ilustrativo: true },
                { parametro: "pH do meio MS", valor: "5,7 a 5,8 antes da autoclave", ilustrativo: true }] },
    { id: "sala", nome: "Sala ou câmara de crescimento", para: "Manter os frascos com luz, fotoperíodo e temperatura constantes.",
      ajustes: [{ parametro: "Fotoperíodo", valor: "16 h de luz", fontes: ["F127", "F234"] },
                { parametro: "Intensidade de luz na altura dos frascos", valor: "25 a 60 µmol m⁻² s⁻¹", fontes: ["F127"] },
                { parametro: "Temperatura", valor: "25 ± 2 °C", ilustrativo: true },
                { parametro: "Lâmpadas", valor: "fluorescente branca ou LED; vermelho e azul quando testado", fontes: ["F126"] }] },
    { id: "sensor", nome: "Medidor de luz fotossintética (PAR)", para: "Conferir a intensidade de luz que chega a cada prateleira.",
      ajustes: [{ parametro: "Onde medir", valor: "na altura das tampas, no centro e nas bordas de cada prateleira" },
                { parametro: "Unidade", valor: "µmol m⁻² s⁻¹ (não lux)" }] },
    { id: "biorreator", nome: "Biorreator de imersão temporária (RITA ou similar)", para: "Multiplicar brotos em meio líquido com imersões curtas e ar renovado.",
      ajustes: [{ parametro: "Frequência de imersão", valor: "1 min a cada 4 h, a ajustar para controlar a hiperidricidade", ilustrativo: true },
                { parametro: "Ar de entrada", valor: "passando por filtro estéril", ilustrativo: true }] },
    { id: "aclimatizacao", nome: "Câmara de aclimatização (nebulização ou bandeja com tampa)", para: "Passar as plântulas do frasco para o substrato sem desidratar.",
      ajustes: [{ parametro: "Umidade do ar na primeira semana", valor: "alta, perto de 90%", ilustrativo: true },
                { parametro: "Redução da umidade", valor: "abrir a tampa aos poucos ao longo de 2 a 3 semanas", ilustrativo: true },
                { parametro: "Luz", valor: "sombreada no início, aumentando aos poucos", ilustrativo: true }] },
    { id: "termociclador", nome: "Termociclador e cuba de eletroforese", para: "Amplificar e separar os marcadores da fidelidade clonal.",
      ajustes: [{ parametro: "Programa", valor: "o indicado para os iniciadores, com controle positivo e controle sem DNA em cada corrida" },
                { parametro: "Gel", valor: "amostras da planta-matriz e das mudas lado a lado, no mesmo gel" }] }
  ],

  cim: [
    { id: "cabine", nome: "Cabine de segurança biológica (classe II)", para: "Preparar o inóculo e pipetar as placas protegendo quem manipula e os poços de esterilidade.",
      ajustes: [{ parametro: "Ligar antes do uso", valor: "15 min", ilustrativo: true },
                { parametro: "Superfície", valor: "limpa com etanol 70% antes e depois", ilustrativo: true },
                { parametro: "Chama", valor: "sem bico de Bunsen dentro da cabine: atrapalha o fluxo de ar" }] },
    { id: "densitometro", nome: "Densitômetro (ou padrão de McFarland)", para: "Padronizar a turbidez da suspensão bacteriana antes de diluir.",
      ajustes: [{ parametro: "Turbidez da suspensão", valor: "0,5 McFarland, cerca de 1 a 3 × 10⁸ células/mL", fontes: ["F99"] },
                { parametro: "Conferência", valor: "zerar com o meio sem bactéria e conferir com o padrão de turbidez" }] },
    { id: "pipetas", nome: "Pipetas monocanal e multicanal", para: "Fazer as diluições seriadas e distribuir o inóculo nos poços.",
      ajustes: [{ parametro: "Calibração", valor: "em dia, conferida por pesagem de água" },
                { parametro: "Ponteiras", valor: "troca a cada diluição da série" }] },
    { id: "incubadora", nome: "Incubadora bacteriológica", para: "Incubar as placas nas condições padronizadas.",
      ajustes: [{ parametro: "Temperatura", valor: "35 ± 2 °C", fontes: ["F286"] },
                { parametro: "Tempo até a leitura", valor: "16 a 20 h para a maioria das bactérias", fontes: ["F169"] },
                { parametro: "Atmosfera", valor: "ar ambiente, sem CO₂", fontes: ["F100"] },
                { parametro: "Placas", valor: "tampadas ou seladas e em pilhas baixas, para aquecer por igual", ilustrativo: true }] },
    { id: "leitor", nome: "Leitor de microplacas", para: "Ler o crescimento por absorbância quando a leitura visual for duvidosa.",
      ajustes: [{ parametro: "Comprimento de onda", valor: "620 nm", fontes: ["F101"] },
                { parametro: "Branco", valor: "poço de esterilidade (só meio) da mesma placa", fontes: ["F100"] }] },
    { id: "phmetro", nome: "pHmetro", para: "Conferir o pH do caldo Mueller-Hinton de cada lote.",
      ajustes: [{ parametro: "pH do caldo", valor: "7,2 a 7,4", fontes: ["F271", "F99"] },
                { parametro: "Calibração", valor: "tampões pH 7 e 10 no dia do uso", ilustrativo: true }] },
    { id: "autoclave", nome: "Autoclave", para: "Esterilizar o caldo, as soluções e descontaminar o material usado.",
      ajustes: [{ parametro: "Temperatura do ciclo", valor: "121 °C, pelo tempo indicado pelo fabricante do meio", fontes: ["F26"] },
                { parametro: "Descarte", valor: "placas e ponteiras autoclavadas antes do lixo comum" }] },
    { id: "freezer", nome: "Ultrafreezer (estoque de cepas)", para: "Guardar as cepas de referência e os isolados sem mudar com repiques.",
      ajustes: [{ parametro: "Temperatura", valor: "−70 a −80 °C, em caldo com glicerol", ilustrativo: true },
                { parametro: "Cepa de trabalho", valor: "renovada todo mês a partir do estoque", fontes: ["F103"] }] }
  ],

  etanol: [
    { id: "dorna", nome: "Dorna ou fermentador de bancada com controle de temperatura", para: "Fermentar o mosto na temperatura certa e registrar a curva da batelada.",
      ajustes: [{ parametro: "Temperatura", valor: "30 a 33 °C, com registro contínuo", fontes: ["F249", "F250"] },
                { parametro: "Sensor", valor: "conferido contra termômetro de referência antes da série" },
                { parametro: "Saída de gás", valor: "aberta, com selo hidráulico; nunca vedar a dorna" },
                { parametro: "Agitação", valor: "leve, só para manter o fermento em suspensão" },
                { parametro: "Limpeza", valor: "vapor ou soda e enxágue entre bateladas" }] },
    { id: "bomba", nome: "Bomba peristáltica", para: "Alimentar o mosto aos poucos na batelada alimentada.",
      ajustes: [{ parametro: "Vazão", valor: "calibrada com o próprio mosto, medindo volume por tempo", fontes: ["F33"] },
                { parametro: "Mangueira", valor: "esterilizada junto com o frasco de alimentação" }] },
    { id: "refratometro", nome: "Refratômetro (°Brix) ou densímetro", para: "Acompanhar a queda do açúcar durante a fermentação.",
      ajustes: [{ parametro: "Zero", valor: "com água destilada no início de cada série" },
                { parametro: "Leitura", valor: "na temperatura de referência do aparelho ou com compensação automática" },
                { parametro: "Limite", valor: "o etanol também muda a leitura: serve para a tendência, não para o balanço" }] },
    { id: "hplc", nome: "HPLC com detector de índice de refração (ou kits enzimáticos)", para: "Medir açúcares, etanol, glicerol e ácidos para o balanço da batelada.",
      ajustes: [{ parametro: "Curva", valor: "padrões de cada analito em cada corrida" },
                { parametro: "Faixa", valor: "diluir a amostra para caber na faixa linear de cada analito", fontes: ["F190"] },
                { parametro: "Amostra", valor: "centrifugada e filtrada logo após a coleta, ou congelada" }] },
    { id: "microscopio", nome: "Microscópio óptico e câmara de Neubauer", para: "Contar o fermento, medir a viabilidade e ver bactérias e flocos.",
      ajustes: [{ parametro: "Câmara", valor: "limpa com etanol 70%, com a lamínula própria da câmara", fontes: ["F66"] },
                { parametro: "Contagem", valor: "5 quadrados em cada uma das 2 câmaras", fontes: ["F66"] },
                { parametro: "Corante", valor: "azul de tripano 0,4%, leitura em 3 a 5 min", fontes: ["F66", "F67"] },
                { parametro: "Aumento", valor: "400× para levedura; 1000× com óleo para bactérias", ilustrativo: true }] },
    { id: "centrifuga", nome: "Centrífuga", para: "Separar o fermento do vinho para reciclar, tratar ou descartar.",
      ajustes: [{ parametro: "Rotação", valor: "cerca de 3.000 × g por 5 min, tubos balanceados", ilustrativo: true },
                { parametro: "Temperatura", valor: "refrigerada, se houver, para guardar o creme de levedura" }] },
    { id: "phmetro", nome: "pHmetro", para: "Acertar o pH do tratamento ácido e conferir o mosto.",
      ajustes: [{ parametro: "pH do tratamento ácido", valor: "2,0 a 2,5", fontes: ["F183", "F238"] },
                { parametro: "Calibração", valor: "tampões pH 4 e 7 no dia do uso", ilustrativo: true },
                { parametro: "Eletrodo", valor: "lavado com água logo depois do ácido" }] },
    { id: "balanca", nome: "Balança analítica", para: "Pesar os nutrientes e sais do suplemento.",
      ajustes: [{ parametro: "Calibração", valor: "conferida com peso padrão no dia do uso" },
                { parametro: "Local", valor: "nivelada, longe de corrente de ar" }] },
    { id: "fluxo", nome: "Capela de fluxo laminar", para: "Fazer as diluições e plaquear a contagem de bactérias sem contaminar.",
      ajustes: [{ parametro: "Ligar antes do uso", valor: "15 min", ilustrativo: true },
                { parametro: "Superfície", valor: "limpa com etanol 70% antes e depois", ilustrativo: true }] },
    { id: "incubadora", nome: "Estufa bacteriológica com jarra de microaerofilia", para: "Incubar as placas de bactérias láticas.",
      ajustes: [{ parametro: "Temperatura", valor: "30 a 35 °C", ilustrativo: true },
                { parametro: "Tempo até contar", valor: "2 a 3 dias", ilustrativo: true },
                { parametro: "Atmosfera", valor: "jarra com gerador de microaerofilia ou anaerobiose" }] },
    { id: "autoclave", nome: "Autoclave", para: "Esterilizar meios e vidraria e inativar o fermento descartado.",
      ajustes: [{ parametro: "Temperatura do ciclo", valor: "121 °C", fontes: ["F26"] },
                { parametro: "Mosto com nitrogênio", valor: "esterilizar o nitrogênio à parte (filtração): açúcar aquecido com nitrogênio reage", fontes: ["F26"] }] }
  ]
};

BioInsight.POPS = {
  "desinfestacao.solucao-nova": {
    titulo: "Preparar o hipoclorito no dia (ou guardar em frasco escuro e fechado)",
    objetivo: "Garantir que a solução tenha o cloro ativo que o protocolo pede.",
    materiais: ["Água sanitária ou hipoclorito comercial com o teor de cloro ativo no rótulo", "Água destilada estéril", "Proveta e frasco âmbar com tampa", "Etiqueta"],
    equipamentos: ["fluxo"],
    passos: [
      { texto: "Conferir no rótulo o teor de cloro ativo e a validade do produto." },
      { texto: "Calcular a diluição: volume do produto = volume final × concentração desejada ÷ teor do rótulo." },
      { texto: "Diluir em água destilada estéril, no próprio dia do uso." },
      { texto: "Se sobrar solução, guardar em frasco âmbar bem fechado, longe da luz.", fontes: ["F302"] },
      { texto: "Etiquetar com concentração, data e quem preparou." }
    ],
    seguranca: ["Luvas e óculos: o hipoclorito irrita pele e olhos.", "Nunca misturar com ácido fora do protocolo de cloro gasoso: libera cloro."],
    conferir: "Repetir o melhor tratamento com solução nova e comparar a contaminação.",
    fontes: ["F302"],
    normas: [],
    livros: [],
    revisado: "2026-12-06"
  }
};

/* Os demais POPs. Livro entra só como referência (título, edição, capítulo, páginas). */
(function () {
  var P = BioInsight.POPS, HOJE = "2026-12-06";
  var livro = function (titulo, edicao, capitulo, paginas) { return { titulo: titulo, edicao: edicao, capitulo: capitulo, paginas: paginas }; };
  var L = {
    assepsia: livro("Práticas de microbiologia", "2ª", "2 — Materiais e técnicas básicas utilizados em microbiologia", "14, 18-19"),
    cloro: livro("Práticas de microbiologia", "2ª", "3 — Métodos físicos e químicos de controle do crescimento microbiano", "44"),
    desinfetantes: livro("Práticas de microbiologia", "2ª", "3 — Métodos físicos e químicos de controle do crescimento microbiano", "38-39"),
    antibiograma: livro("Práticas de microbiologia", "2ª", "7 — Antibiograma", "138-139"),
    autoclave: livro("Microbiologia", "14ª", "7 — Controle do crescimento microbiano", "185-186"),
    halogenios: livro("Microbiologia", "14ª", "7 — Controle do crescimento microbiano", "193-196"),
    contagem: livro("Microbiologia", "14ª", "6 — Crescimento microbiano", "171-175"),
    biosseguranca: livro("Microbiologia", "14ª", "6 — Crescimento microbiano", "164"),
    preservacao: livro("Microbiologia", "14ª", "6 — Crescimento microbiano", "166"),
    cimTortora: livro("Microbiologia", "14ª", "20 — Fármacos antimicrobianos", "580-581"),
    cimMurray: livro("Microbiologia médica", "9ª", "16 — Diagnóstico laboratorial de doenças bacterianas", "171-173"),
    dormencia: livro("Fisiologia e desenvolvimento vegetal", "7ª", "17 — Dormência e germinação da semente e estabelecimento da plântula", "508-513"),
    citocinina: livro("Fisiologia e desenvolvimento vegetal", "7ª", "4 — Sinais e transdução de sinal", "116-117"),
    auxina: livro("Fisiologia e desenvolvimento vegetal", "7ª", "4 — Sinais e transdução de sinal", "119-120"),
    transpiracao: livro("Fisiologia e desenvolvimento vegetal", "7ª", "6 — Balanço hídrico das plantas", "182"),
    esterilMeio: livro("Biotecnologia industrial: engenharia bioquímica (v. 2)", "2ª", "4 — Esterilização de meios de fermentação por aquecimento com vapor", "59-68"),
    filtracao: livro("Biotecnologia industrial: engenharia bioquímica (v. 2)", "2ª", "5 — Esterilização por filtração", "82-83"),
    meiosInd: livro("Biotecnologia industrial: engenharia bioquímica (v. 2)", "2ª", "2 — Microrganismos e meios de cultura para utilização industrial", "27, 32-34"),
    alimentada: livro("Biotecnologia industrial: engenharia bioquímica (v. 2)", "2ª", "6 — Tipos de biorreatores e formas de operação", "119-121"),
    etanolRend: livro("Biotecnologia industrial: processos fermentativos e enzimáticos (v. 3)", "2ª", "1 — Produção de etanol com matérias-primas sacarinas", "27-28"),
    etanolNutr: livro("Biotecnologia industrial: processos fermentativos e enzimáticos (v. 3)", "2ª", "1 — Produção de etanol com matérias-primas sacarinas", "36"),
    etanolPratica: livro("Biotecnologia industrial: processos fermentativos e enzimáticos (v. 3)", "2ª", "1 — Produção de etanol com matérias-primas sacarinas", "43-46"),
    fermentacao: livro("Princípios de bioquímica de Lehninger", "8ª", "14 — Glicólise, gliconeogênese e a via das pentoses-fosfato", "525-532"),
    pcr: livro("Princípios de bioquímica de Lehninger", "8ª", "8 — Nucleotídeos e ácidos nucleicos", "283-285")
  };
  var RAS = { titulo: "Regras para Análise de Sementes", orgao: "Ministério da Agricultura, Pecuária e Abastecimento (MAPA)", ano: 2009 };
  var LUVAS = "Luvas e jaleco; luvas borrifadas com etanol antes de entrar na capela.";
  var HIPO = "Óculos e luvas: o hipoclorito irrita pele e olhos.";

  /* ------------------------------------------------------------------ desinfestação */
  P["desinfestacao.adotar"] = {
    titulo: "Adotar o melhor tratamento como rotina e coletar os explantes da meta",
    objetivo: "Repetir na produção exatamente o tratamento que venceu o teste, com a quantidade de explantes calculada.",
    materiais: ["Ficha do tratamento vencedor (agente, concentração, tempo, agitação, enxágues)", "Hipoclorito preparado no dia", "Água destilada estéril", "Frascos com meio de estabelecimento", "Etiquetas e planilha do lote"],
    equipamentos: ["fluxo", "agitador", "esferas", "autoclave", "camara"],
    passos: [
      { texto: "Escrever o tratamento vencedor como ficha de rotina: agente, concentração, tempo, agitação e número de enxágues." },
      { texto: "Coletar o número de explantes que o app calculou para a meta, da mesma matriz e com a mesma idade de tecido do teste.", fontes: ["F52"] },
      { texto: "Preparar o hipoclorito no dia e conferir o teor de cloro ativo do rótulo.", fontes: ["F302"] },
      { texto: "Aplicar o tratamento com cronômetro, sem encurtar nem alongar o tempo testado.", fontes: ["F51"] },
      { texto: "Esterilizar as ferramentas a calor entre um explante e outro." },
      { texto: "Registrar por lote os frascos contaminados (fungo ou bactéria) e os explantes mortos ou oxidados." },
      { texto: "Se a contaminação do lote passar da obtida no teste, parar e conferir solução, matriz e assepsia antes de continuar." }
    ],
    seguranca: [HIPO, LUVAS],
    conferir: "Aproveitamento dos lotes de produção igual ao do teste, dentro da margem de incerteza.",
    fontes: ["F51", "F52", "F301"],
    normas: [],
    livros: [L.assepsia],
    revisado: HOJE
  };

  P["desinfestacao.tempo"] = {
    titulo: "Testar tempos de imersão maiores ou uma concentração intermediária",
    objetivo: "Achar o ponto em que o fungo cai sem aumentar a morte dos explantes.",
    materiais: ["Explantes da mesma coleta, sorteados entre os tratamentos", "Hipoclorito preparado no dia", "Água destilada estéril para os enxágues", "Cronômetro", "Frascos com meio"],
    equipamentos: ["fluxo", "agitador", "esferas", "camara"],
    passos: [
      { texto: "Manter o agente e a concentração do melhor tratamento e montar três tempos de imersão, por exemplo 10, 20 e 30 min.", fontes: ["F51"] },
      { texto: "Se o tempo já for longo, testar em vez disso concentrações dentro da faixa usual, de 0,5 a 1,5% de cloro ativo.", fontes: ["F291", "F51"] },
      { texto: "Sortear os explantes da mesma coleta entre os tratamentos." },
      { texto: "Imergir sob agitação constante e cronometrar cada tratamento.", fontes: ["F295"] },
      { texto: "Enxaguar três vezes em água estéril para tirar o resíduo de cloro.", fontes: ["F294"] },
      { texto: "Avaliar fungo, bactéria e morte de explantes depois de uma e de duas semanas.", ilustrativo: true }
    ],
    seguranca: [HIPO, LUVAS],
    conferir: "Fungo e morte em cada tempo: escolher o menor tempo que baixa o fungo sem subir a morte.",
    fontes: ["F51", "F291", "F301"],
    normas: [],
    livros: [L.cloro],
    revisado: HOJE
  };

  P["desinfestacao.suavizar"] = {
    titulo: "Suavizar o agente mais forte e somar uma imersão rápida em etanol",
    objetivo: "Baixar a morte dos explantes mantendo a contaminação sob controle.",
    materiais: ["Etanol 70% preparado com água destilada", "Hipoclorito preparado no dia", "Água destilada estéril", "Cronômetro"],
    equipamentos: ["fluxo", "agitador", "esferas", "camara"],
    passos: [
      { texto: "Imergir os explantes em etanol de 70 a 75% por 30 a 60 s, agitando.", fontes: ["F52", "F292", "F293"] },
      { texto: "Passar direto para o hipoclorito, com metade da concentração ou metade do tempo do tratamento mais forte.", fontes: ["F291"] },
      { texto: "Manter a agitação constante durante o hipoclorito.", fontes: ["F295"] },
      { texto: "Enxaguar três vezes em água estéril.", fontes: ["F294"] },
      { texto: "Montar o tratamento forte original ao lado, com explantes da mesma coleta, para comparar." },
      { texto: "Contar explantes mortos, oxidados e contaminados depois de uma e de duas semanas.", ilustrativo: true }
    ],
    seguranca: ["Etanol é inflamável: longe da chama e do esterilizador quente.", HIPO],
    conferir: "Morte abaixo de 10% sem a contaminação subir em relação ao tratamento forte.",
    fontes: ["F291", "F292", "F293", "F294"],
    normas: [],
    livros: [L.desinfetantes],
    revisado: HOJE
  };

  P["desinfestacao.antioxidante"] = {
    titulo: "Usar antioxidante e escuro na primeira semana",
    objetivo: "Reduzir o escurecimento do explante e do meio, que mata o tecido depois do corte.",
    materiais: ["Ácido ascórbico ou ácido cítrico", "PVP ou carvão ativado", "Meio de estabelecimento", "Papel alumínio ou caixa escura"],
    equipamentos: ["fluxo", "esferas", "camara", "autoclave"],
    passos: [
      { texto: "Preparar o meio com ácido ascórbico a 100 mg/L e, ao lado, o meio sem antioxidante.", fontes: ["F54"] },
      { texto: "Adicionar o ácido ascórbico por filtração, depois de o meio autoclavado esfriar.", ilustrativo: true },
      { texto: "Se não houver resposta, testar carvão ativado ou PVP no meio, sempre com o controle ao lado.", fontes: ["F54"] },
      { texto: "Cortar a base escurecida do explante antes de inocular." },
      { texto: "Manter os frascos no escuro durante a primeira semana.", fontes: ["F55"] },
      { texto: "Repicar com mais frequência os explantes que oxidarem, por exemplo a cada 2 dias.", fontes: ["F55"] }
    ],
    seguranca: [LUVAS, "Carvão ativado em pó: pesar com máscara para não inalar."],
    conferir: "Escurecimento do meio em 48 h e sobrevivência na segunda semana, com e sem antioxidante.",
    fontes: ["F54", "F55"],
    normas: [],
    livros: [],
    revisado: HOJE
  };

  P["desinfestacao.biocida-meio"] = {
    titulo: "Testar biocida (PPM) ou antibiótico no meio, com controle sem o produto",
    objetivo: "Segurar a bactéria que sobrevive à desinfestação de superfície sem matar o explante.",
    materiais: ["PPM (Plant Preservative Mixture) ou antibiótico escolhido pela CIM", "Filtro de seringa estéril", "Meio de estabelecimento", "Frascos para o tratamento e o controle"],
    equipamentos: ["fluxo", "autoclave", "camara"],
    passos: [
      { texto: "Preparar o meio com PPM entre 1 e 5 mL/L e o mesmo meio sem o produto.", fontes: ["F52"] },
      { texto: "Começar pela dose baixa em espécie sensível: acima de 2 mL/L já houve fitotoxicidade.", fontes: ["F52", "F117"] },
      { texto: "Se for antibiótico, esterilizar por filtração e adicionar ao meio já frio, depois da autoclave.", ilustrativo: true },
      { texto: "Inocular explantes da mesma coleta nos dois meios." },
      { texto: "Manter por dois subcultivos e depois passar os explantes limpos para meio sem o produto.", fontes: ["F116"] },
      { texto: "Contar contaminação e brotação em cada subcultivo." }
    ],
    seguranca: [LUVAS, "Antibióticos e biocidas: luvas e descarte como resíduo químico."],
    conferir: "Explantes que continuam limpos no meio sem o produto; a bactéria que volta estava só suprimida.",
    fontes: ["F52", "F116", "F117"],
    normas: [],
    livros: [L.antibiograma],
    revisado: HOJE
  };

  P["desinfestacao.meristema"] = {
    titulo: "Trocar o explante por ápice ou meristema, com termoterapia se for preciso",
    objetivo: "Começar de um tecido pequeno, que carrega menos bactéria e vírus internos.",
    materiais: ["Plantas-matrizes", "Bisturi e pinças finas", "Placas de Petri estéreis", "Meio de estabelecimento"],
    equipamentos: ["camara", "fluxo", "estereo", "esferas", "autoclave"],
    passos: [
      { texto: "Se a suspeita for de vírus, manter a planta-matriz a 37 °C por quatro semanas antes de coletar.", fontes: ["F119"] },
      { texto: "Desinfestar o ramo pelo tratamento padrão." },
      { texto: "Sob a lupa, dentro da capela, retirar as folhas até expor o ápice." },
      { texto: "Isolar o ápice com cerca de 0,5 cm; quanto menor, mais limpo e mais difícil de pegar.", fontes: ["F119", "F118"] },
      { texto: "Trocar ou esterilizar o bisturi a cada ápice." },
      { texto: "Conferir a limpeza depois de dois subcultivos, porque a bactéria interna pode aparecer tarde.", fontes: ["F53"] },
      { texto: "Se a meta for eliminar vírus, indexar as plantas por RT-PCR antes de multiplicar.", fontes: ["F119"] }
    ],
    seguranca: [LUVAS, "Bisturi: trocar a lâmina com pinça, nunca com os dedos."],
    conferir: "Taxa de explantes limpos após dois subcultivos, comparada com a do explante anterior.",
    fontes: ["F118", "F119", "F53"],
    normas: [],
    livros: [],
    revisado: HOJE
  };

  P["desinfestacao.matrizes"] = {
    titulo: "Manejar as plantas-matrizes em casa de vegetação antes da coleta",
    objetivo: "Diminuir a carga de fungos e bactérias que o explante traz do campo.",
    materiais: ["Plantas-matrizes em vasos", "Irrigação por gotejamento ou pelo pé", "Fungicida registrado para a cultura", "Etiquetas por matriz"],
    equipamentos: [],
    passos: [
      { texto: "Levar as matrizes do campo para a casa de vegetação ou câmara de crescimento.", fontes: ["F52"] },
      { texto: "Regar pelo pé, sem molhar a parte aérea, e manter a umidade do ar baixa.", fontes: ["F52"] },
      { texto: "Pulverizar fungicida preventivo conforme o rótulo, se a espécie tiver histórico de fungo." },
      { texto: "Podar para forçar brotações novas e coletar delas, que contaminam menos.", fontes: ["F52"] },
      { texto: "Identificar cada matriz e registrar de qual saiu cada explante." }
    ],
    seguranca: ["Fungicida: EPI do rótulo e respeito ao intervalo antes da coleta."],
    conferir: "Contaminação de explantes de matrizes manejadas contra a de matrizes do campo, no mesmo tratamento.",
    fontes: ["F52"],
    normas: [],
    livros: [],
    revisado: HOJE
  };

  P["desinfestacao.identificar"] = {
    titulo: "Isolar a bactéria persistente e testar antibióticos antes de pôr no meio",
    objetivo: "Escolher o antibiótico pela sensibilidade da bactéria, e não às cegas.",
    materiais: ["Frascos contaminados com a bactéria persistente", "Placas de ágar nutriente", "Alça de inoculação", "Antibióticos candidatos"],
    equipamentos: ["fluxo", "autoclave"],
    passos: [
      { texto: "Na capela, riscar o halo bacteriano do frasco em placa de ágar nutriente, por esgotamento." },
      { texto: "Incubar e repicar uma colônia isolada até ter cultura pura." },
      { texto: "Guardar a cultura pura e registrar de quais frascos ela veio." },
      { texto: "Fazer a CIM dos antibióticos candidatos por microdiluição em caldo (procedimento CIM).", fontes: ["F99", "F100"] },
      { texto: "Escolher o antibiótico com CIM baixa e testar no explante se ele não é fitotóxico.", fontes: ["F117"] },
      { texto: "Pôr no meio uma concentração acima da CIM e acompanhar por dois subcultivos." }
    ],
    seguranca: [LUVAS, "Bactéria desconhecida: tratar como nível de biossegurança 2 até identificar."],
    conferir: "CIM dos candidatos e contaminação dos explantes no meio com o antibiótico escolhido.",
    fontes: ["F99", "F100", "F117"],
    normas: [],
    livros: [L.antibiograma, L.cimTortora],
    revisado: HOJE
  };

  P["desinfestacao.agente-alternativo"] = {
    titulo: "Testar agente alternativo ou a sequência etanol, hipoclorito e surfactante",
    objetivo: "Achar um tratamento que aproveite mais da metade dos explantes.",
    materiais: ["Etanol 70%", "Hipoclorito preparado no dia", "Tween 20", "Dicloroisocianurato de sódio (pastilha ou pó)", "Água destilada estéril"],
    equipamentos: ["fluxo", "agitador", "esferas", "camara"],
    passos: [
      { texto: "Montar a sequência: etanol 70 a 75% por 30 a 60 s, depois hipoclorito com Tween 20 sob agitação.", fontes: ["F52", "F292", "F293"] },
      { texto: "Enxaguar três vezes em água estéril depois do hipoclorito.", fontes: ["F294"] },
      { texto: "Em outro grupo, trocar o hipoclorito por dicloroisocianurato de sódio, preparado no dia.", ilustrativo: true },
      { texto: "Manter o melhor tratamento atual como controle, com explantes da mesma coleta." },
      { texto: "Avaliar contaminação e morte dos três grupos no mesmo dia." }
    ],
    seguranca: [HIPO, "Etanol é inflamável: longe da chama.", "Dicloroisocianurato libera cloro: preparar em local ventilado."],
    conferir: "Aproveitamento de cada grupo contra o melhor tratamento atual.",
    fontes: ["F52", "F292", "F293"],
    normas: [],
    livros: [L.halogenios],
    revisado: HOJE
  };

  P["desinfestacao.epoca"] = {
    titulo: "Coletar explantes de brotações novas no período mais seco",
    objetivo: "Trazer menos esporos de fungo da planta-matriz.",
    materiais: ["Tesoura de poda limpa com etanol", "Sacos plásticos limpos", "Caixa térmica", "Planilha de coleta"],
    equipamentos: [],
    passos: [
      { texto: "Planejar a coleta para o período seco, fugindo de dias de chuva." },
      { texto: "Coletar só brotações novas, que contaminam menos que o tecido maduro.", fontes: ["F52"] },
      { texto: "Levar o material em saco limpo e caixa fresca e processar no mesmo dia." },
      { texto: "Registrar data, chuva dos dias anteriores e matriz de cada lote." }
    ],
    seguranca: ["Tesoura e luvas na coleta."],
    conferir: "Contaminação por época de coleta, no mesmo tratamento.",
    fontes: ["F52"],
    normas: [],
    livros: [],
    revisado: HOJE
  };

  P["desinfestacao.tegumento-ferido"] = {
    titulo: "Separar as sementes feridas e encurtar o hipoclorito para elas",
    objetivo: "Evitar que o agente chegue ao embrião pelo tegumento aberto.",
    materiais: ["Lupa ou boa luz", "Pinça de ponta romba", "Hipoclorito preparado no dia", "Água destilada estéril"],
    equipamentos: ["fluxo", "agitador", "camara"],
    passos: [
      { texto: "Examinar as sementes e separar as de tegumento ferido ou trincado." },
      { texto: "Manipular as sementes com pinça de ponta romba." },
      { texto: "Desinfestar as intactas pelo tempo atual e as feridas por metade do tempo.", fontes: ["F299"] },
      { texto: "Se for preciso escarificar, fazer isso depois da desinfestação, nunca antes.", fontes: ["F300"] },
      { texto: "Enxaguar três vezes em água estéril.", fontes: ["F294"] },
      { texto: "Avaliar a germinação de cada grupo separado." }
    ],
    seguranca: [HIPO, LUVAS],
    conferir: "Germinação das sementes feridas com o tempo atual e com metade dele.",
    fontes: ["F298", "F299", "F300"],
    normas: [RAS],
    livros: [L.dormencia],
    revisado: HOJE
  };

  P["desinfestacao.agitar"] = {
    titulo: "Imergir sob agitação constante e com surfactante no agente",
    objetivo: "Levar o agente a toda a superfície do explante e soltar as bolhas de ar presas.",
    materiais: ["Béquer com barra magnética estéril", "Tween 20", "Hipoclorito preparado no dia"],
    equipamentos: ["agitador", "fluxo"],
    passos: [
      { texto: "Adicionar Tween 20 ao hipoclorito, cerca de 0,1%.", ilustrativo: true },
      { texto: "Colocar os explantes no béquer com a barra magnética e ligar a agitação constante.", fontes: ["F295"] },
      { texto: "Ajustar a rotação para os explantes girarem sem bater no vidro, por volta de 150 rpm.", ilustrativo: true },
      { texto: "Cronometrar a partir do início da agitação." },
      { texto: "Montar o mesmo tratamento sem agitação ao lado, com explantes da mesma coleta." }
    ],
    seguranca: [HIPO],
    conferir: "Mesmo tratamento com e sem agitação: a diferença de fungo mostra o efeito.",
    fontes: ["F295", "F52"],
    normas: [],
    livros: [L.halogenios],
    revisado: HOJE
  };

  P["desinfestacao.cloro-gasoso"] = {
    titulo: "Desinfestar sementes secas com cloro gasoso, na capela de exaustão",
    objetivo: "Limpar a superfície de sementes secas sem molhá-las com o agente líquido.",
    materiais: ["Sementes secas em tubos abertos ou placas sem tampa", "Hipoclorito comercial", "Ácido clorídrico concentrado", "Béquer de vidro", "Dessecador ou caixa que vede"],
    equipamentos: ["exaustao", "fluxo", "camara"],
    passos: [
      { texto: "Na capela de exaustão, colocar as sementes em tubos abertos dentro do dessecador.", fontes: ["F298"] },
      { texto: "Pôr no béquer cerca de 100 mL de hipoclorito.", ilustrativo: true },
      { texto: "Adicionar por último cerca de 3 mL de ácido clorídrico e fechar o dessecador na hora.", ilustrativo: true },
      { texto: "Deixar fechado por 2 a 4 h, sem abrir.", ilustrativo: true },
      { texto: "Abrir dentro da capela de exaustão e deixar o gás sair antes de tirar as sementes." },
      { texto: "Fechar os tubos na capela de fluxo e semear em meio estéril." }
    ],
    seguranca: ["Cloro gasoso é tóxico: só na capela de exaustão, nunca respirar o vapor.", "Ácido clorídrico: luvas, óculos e jaleco; o ácido vai sempre por último."],
    conferir: "Germinação e contaminação com cloro gasoso e com o melhor tratamento líquido.",
    fontes: ["F298", "F303"],
    normas: [RAS],
    livros: [L.cloro],
    revisado: HOJE
  };

  P["desinfestacao.repetir"] = {
    titulo: "Repetir o teste com mais explantes por tratamento",
    objetivo: "Separar o melhor tratamento do segundo com uma incerteza aceitável.",
    materiais: ["Explantes de uma mesma coleta em número suficiente", "Planilha de sorteio"],
    equipamentos: ["fluxo", "agitador", "esferas", "camara"],
    passos: [
      { texto: "Planejar antes quantos explantes cada tratamento precisa; amostra pequena engana.", fontes: ["F192"] },
      { texto: "Usar pelo menos 30 explantes por tratamento.", ilustrativo: true },
      { texto: "Repetir só os dois ou três melhores tratamentos." },
      { texto: "Sortear os explantes entre os tratamentos e processar todos no mesmo dia." },
      { texto: "Calcular o intervalo de confiança de Wilson para a proporção de explantes aproveitados.", fontes: ["F64", "F65"] }
    ],
    seguranca: [LUVAS],
    conferir: "Intervalos de confiança do melhor e do segundo que não se sobrepõem.",
    fontes: ["F192", "F64", "F65"],
    normas: [],
    livros: [],
    revisado: HOJE
  };

  /* ------------------------------------------------------------------ micropropagação */
  var LUVAS_M = "Luvas e jaleco; luvas e antebraços borrifados com etanol antes de entrar na capela.";
  var CHAMA = "Etanol e esterilizador quente na mesma capela: nunca aproximar o frasco de etanol do esterilizador.";
  var MEIO_BASE = "Meio de multiplicação (sais, sacarose, gelificante) do protocolo atual";

  P["micropropagacao.refinar-dose"] = {
    titulo: "Testar três concentrações de citocinina perto da escolhida",
    objetivo: "Achar o ponto ótimo dentro da faixa, entre brotos demais (hiperídricos) e brotos de menos.",
    materiais: [MEIO_BASE, "Solução-estoque de BAP (ou da citocinina em uso)", "Frascos iguais para todos os tratamentos", "Brotos do mesmo subcultivo"],
    equipamentos: ["balanca", "phmetro", "autoclave", "fluxo", "esferas", "sala"],
    passos: [
      { texto: "Montar três doses: a escolhida, uma um pouco abaixo e uma um pouco acima, dentro da faixa usual de 0,5 a 2 mg/L de BAP.", fontes: ["F212", "F56"] },
      { texto: "Preparar as doses a partir da mesma solução-estoque, pipetando no meio antes de acertar o pH." },
      { texto: "Acertar o pH, pôr o gelificante e autoclavar todos os meios no mesmo ciclo.", fontes: ["F26"] },
      { texto: "Repicar brotos do mesmo subcultivo e do mesmo tamanho, sorteando entre as doses." },
      { texto: "Contar brotos aproveitáveis e hiperídricos por explante ao fim do subcultivo." }
    ],
    seguranca: [LUVAS_M, CHAMA],
    conferir: "Taxa de multiplicação e hiperidricidade nas três concentrações próximas.",
    fontes: ["F56", "F212", "F213"],
    normas: [],
    livros: [L.citocinina],
    revisado: HOJE
  };

  P["micropropagacao.ampliar-faixa"] = {
    titulo: "Ampliar a faixa de citocinina além da ponta escolhida",
    objetivo: "Ver se o ótimo está fora da faixa testada.",
    materiais: [MEIO_BASE, "Solução-estoque de BAP", "Frascos iguais", "Brotos do mesmo subcultivo"],
    equipamentos: ["balanca", "phmetro", "autoclave", "fluxo", "esferas", "sala"],
    passos: [
      { texto: "Se o melhor foi a dose mais baixa, incluir doses menores e um controle sem citocinina.", fontes: ["F214"] },
      { texto: "Se o melhor foi a mais alta, subir com cuidado: acima de 1 mg/L de BAP a hiperidricidade costuma crescer.", fontes: ["F56"] },
      { texto: "Montar dois níveis além da ponta, mantendo a dose escolhida como referência." },
      { texto: "Autoclavar todos os meios no mesmo ciclo e repicar brotos sorteados." },
      { texto: "Contar brotos aproveitáveis, hiperídricos e calo basal." }
    ],
    seguranca: [LUVAS_M, CHAMA],
    conferir: "Resposta nos dois níveis além da ponta: se a taxa ainda subir sem hiperidricidade, ampliar de novo.",
    fontes: ["F56", "F214", "F213"],
    normas: [],
    livros: [L.citocinina],
    revisado: HOJE
  };

  P["micropropagacao.troca-gasosa"] = {
    titulo: "Trocar a vedação por tampa com membrana de ventilação",
    objetivo: "Deixar sair etileno e vapor d'água do frasco, que levam à hiperidricidade.",
    materiais: ["Tampas com membrana de ventilação, ou tampas furadas", "Fita microporosa", "Frascos iguais aos atuais"],
    equipamentos: ["fluxo", "autoclave", "sala"],
    passos: [
      { texto: "Usar tampa com membrana ou furar a tampa e cobrir os furos com fita microporosa, por exemplo quatro furos de 7 mm.", fontes: ["F218"] },
      { texto: "Autoclavar as tampas com os frascos, conferindo que a fita aguenta o ciclo." },
      { texto: "Montar o mesmo tratamento com tampa vedada ao lado, com brotos sorteados.", fontes: ["F120"] },
      { texto: "Conferir o meio a cada semana: frasco ventilado seca mais rápido.", ilustrativo: true },
      { texto: "Contar brotos normais e hiperídricos ao fim do subcultivo." }
    ],
    seguranca: [LUVAS_M],
    conferir: "Brotos hiperídricos com e sem ventilação, no mesmo meio.",
    fontes: ["F120", "F121", "F218", "F219"],
    normas: [],
    livros: [L.transpiracao],
    revisado: HOJE
  };

  P["micropropagacao.gelificante"] = {
    titulo: "Firmar o meio com mais ágar e testar menos amônio",
    objetivo: "Diminuir a água livre e o excesso de amônio que favorecem a vitrificação.",
    materiais: ["Ágar", "Sais do meio preparados à parte para variar o nitrato de amônio", "Frascos iguais"],
    equipamentos: ["balanca", "phmetro", "autoclave", "fluxo", "sala"],
    passos: [
      { texto: "Montar duas concentrações de ágar: a atual e uma mais firme, por exemplo de 0,4% para 0,8%.", fontes: ["F221"] },
      { texto: "Num terceiro grupo, reduzir o nitrato de amônio do meio, mantendo o restante.", fontes: ["F221", "F57"] },
      { texto: "Dissolver bem o ágar no calor antes de distribuir, para o gel ficar uniforme." },
      { texto: "Autoclavar os meios no mesmo ciclo e repicar brotos sorteados." },
      { texto: "Contar brotos hiperídricos e medir o crescimento: meio firme demais pode frear a multiplicação.", fontes: ["F123"] }
    ],
    seguranca: [LUVAS_M, "Ágar fervendo: luvas térmicas e cuidado com a fervura repentina no micro-ondas."],
    conferir: "Hiperidricidade em duas concentrações de ágar e com amônio reduzido.",
    fontes: ["F221", "F57", "F123"],
    normas: [],
    livros: [],
    revisado: HOJE
  };

  P["micropropagacao.ga3"] = {
    titulo: "Somar GA3 ao BAP nas doses mais altas",
    objetivo: "Equilibrar a citocinina com giberelina para evitar brotos vitrificados.",
    materiais: [MEIO_BASE, "GA3 (ácido giberélico)", "Filtro de seringa estéril", "Solução-estoque de BAP"],
    equipamentos: ["balanca", "phmetro", "autoclave", "fluxo", "sala"],
    passos: [
      { texto: "Preparar o meio com a dose de BAP que deu hiperidricidade, com e sem GA3 a 0,1 mg/L.", fontes: ["F216"] },
      { texto: "Esterilizar o GA3 por filtração e adicionar ao meio depois da autoclave, já morno.", ilustrativo: true },
      { texto: "Repicar brotos sorteados nos dois meios." },
      { texto: "Contar brotos aproveitáveis, hiperídricos e calo basal ao fim do subcultivo.", fontes: ["F216"] },
      { texto: "Medir também o alongamento: giberelina em excesso deixa brotos finos e compridos.", ilustrativo: true }
    ],
    seguranca: [LUVAS_M],
    conferir: "Hiperidricidade e brotos aproveitáveis com e sem GA3 na mesma dose de BAP.",
    fontes: ["F216", "F58"],
    normas: [],
    livros: [L.citocinina],
    revisado: HOJE
  };

  P["micropropagacao.trocar-gelana"] = {
    titulo: "Trocar a gelana por ágar no próximo lote",
    objetivo: "Usar um gel que deixa menos água disponível ao broto.",
    materiais: ["Ágar", "Meio do protocolo atual", "Frascos iguais"],
    equipamentos: ["balanca", "phmetro", "autoclave", "fluxo", "sala"],
    passos: [
      { texto: "Preparar o meio com ágar entre 6 e 8 g/L no lugar da gelana.", fontes: ["F123", "F218"] },
      { texto: "Manter um grupo com a gelana atual, no mesmo tratamento, para comparar.", fontes: ["F122"] },
      { texto: "Acertar o pH antes de pôr o ágar e autoclavar no mesmo ciclo." },
      { texto: "Repicar brotos sorteados e contar os hiperídricos ao fim do subcultivo." }
    ],
    seguranca: [LUVAS_M],
    conferir: "Hiperidricidade com ágar e com gelana no mesmo tratamento.",
    fontes: ["F122", "F218", "F221"],
    normas: [],
    livros: [],
    revisado: HOJE
  };

  P["micropropagacao.trocar-citocinina"] = {
    titulo: "Testar meta-topolina ou TDZ em dose baixa no lugar do BAP",
    objetivo: "Ver se outra citocinina multiplica tanto quanto o BAP com menos distúrbio.",
    materiais: [MEIO_BASE, "Meta-topolina", "TDZ (tidiazurom)", "Solução-estoque de BAP"],
    equipamentos: ["balanca", "phmetro", "autoclave", "fluxo", "sala"],
    passos: [
      { texto: "Montar três meios: BAP na dose atual, meta-topolina e TDZ, todos com o mesmo meio-base." },
      { texto: "Usar o TDZ em dose muito baixa, abaixo de 0,01 mg/L: ele é bem mais ativo que o BAP.", fontes: ["F212"] },
      { texto: "Usar a meta-topolina abaixo de 5 µM, dose em que já houve hiperidricidade.", fontes: ["F214"] },
      { texto: "Repicar brotos sorteados e manter por pelo menos dois subcultivos.", ilustrativo: true },
      { texto: "Avaliar taxa, hiperidricidade e depois o enraizamento: o TDZ pode deixar efeito residual.", fontes: ["F125"] }
    ],
    seguranca: [LUVAS_M],
    conferir: "Taxa, hiperidricidade e enraizamento lado a lado com o BAP.",
    fontes: ["F124", "F125", "F212", "F214", "F215"],
    normas: [],
    livros: [L.citocinina],
    revisado: HOJE
  };

  P["micropropagacao.luz"] = {
    titulo: "Ajustar fotoperíodo, intensidade e espectro da luz",
    objetivo: "Dar ao broto a luz que favorece a multiplicação sem estressar.",
    materiais: ["Prateleiras com lâmpadas reguláveis ou LED vermelho e azul", "Timer", "Planilha de medidas de luz"],
    equipamentos: ["sala", "sensor"],
    passos: [
      { texto: "Medir a luz na altura dos frascos em cada prateleira e anotar.", fontes: ["F127"] },
      { texto: "Programar o timer para 16 h de luz.", fontes: ["F127", "F234"] },
      { texto: "Ajustar a intensidade para a faixa de 25 a 60 µmol m⁻² s⁻¹, mudando a distância ou o número de lâmpadas.", fontes: ["F127"] },
      { texto: "Num segundo grupo, usar LED vermelho e azul, por exemplo na proporção 4:1.", fontes: ["F126"] },
      { texto: "Distribuir os frascos dos tratamentos nas mesmas posições das prateleiras." }
    ],
    seguranca: ["LED azul intenso: não olhar direto para as lâmpadas."],
    conferir: "Taxa de multiplicação sob as duas condições de luz.",
    fontes: ["F126", "F127", "F233"],
    normas: [],
    livros: [],
    revisado: HOJE
  };

  P["micropropagacao.trocar-explante"] = {
    titulo: "Testar outro tipo de explante ou um genótipo mais responsivo",
    objetivo: "Sair da multiplicação de um broto por explante mudando o ponto de partida.",
    materiais: ["Brotos para tirar segmentos nodais e ápices", "Meio de multiplicação atual", "Bisturi e pinças"],
    equipamentos: ["fluxo", "esferas", "sala"],
    passos: [
      { texto: "Cortar dos mesmos brotos segmentos nodais com uma gema e ápices caulinares." },
      { texto: "Padronizar o tamanho de cada tipo de explante e anotar." },
      { texto: "Se houver outros genótipos da espécie, incluir um deles no mesmo meio.", fontes: ["F128"] },
      { texto: "Repicar no mesmo meio e contar brotos por explante de cada tipo." }
    ],
    seguranca: [LUVAS_M],
    conferir: "Taxa de multiplicação por tipo de explante e por genótipo.",
    fontes: ["F128", "F129"],
    normas: [],
    livros: [],
    revisado: HOJE
  };

  P["micropropagacao.imersao"] = {
    titulo: "Avaliar biorreator de imersão temporária",
    objetivo: "Ver se a imersão temporária multiplica mais e com menos hiperidricidade que o frasco.",
    materiais: ["Biorreatores de imersão temporária (RITA ou similar)", "Meio líquido de multiplicação (sem gelificante)", "Filtros de ar estéreis", "Temporizador ou bomba programável"],
    equipamentos: ["biorreator", "autoclave", "fluxo", "sala"],
    passos: [
      { texto: "Preparar o meio líquido igual ao de multiplicação, só sem gelificante." },
      { texto: "Autoclavar os frascos do biorreator montados, com filtros e mangueiras protegidos." },
      { texto: "Inocular os brotos na capela e ligar o ciclo de imersão programado." },
      { texto: "Começar com imersões curtas e espaçadas e ajustar a frequência se surgir hiperidricidade.", fontes: ["F131"] },
      { texto: "Manter frascos com meio semissólido ao lado, com brotos do mesmo lote.", fontes: ["F130"] },
      { texto: "Ao fim do ciclo, contar brotos, hiperidricidade e enraizamento nos dois sistemas." }
    ],
    seguranca: [LUVAS_M, "Mangueiras e conexões: conferir vazamento antes de ligar a bomba de ar."],
    conferir: "Taxa e hiperidricidade no biorreator contra o frasco.",
    fontes: ["F130", "F131"],
    normas: [],
    livros: [],
    revisado: HOJE
  };

  P["micropropagacao.mais-explantes"] = {
    titulo: "Iniciar com mais explantes para a meta caber em poucos subcultivos",
    objetivo: "Chegar ao número de mudas sem passar do limite de subcultivos.",
    materiais: ["Plano de produção do app (explantes iniciais e subcultivos)", "Matrizes para a coleta extra"],
    equipamentos: ["fluxo", "esferas", "sala"],
    passos: [
      { texto: "Conferir no app quantos explantes iniciais a meta pede para ficar dentro do limite de subcultivos." },
      { texto: "Coletar os explantes a mais das mesmas matrizes e desinfestar pelo tratamento padrão." },
      { texto: "Registrar o número do subcultivo em cada frasco." },
      { texto: "Evitar passar de cinco subcultivos sem conferir a fidelidade: a variação apareceu a partir do sexto em baunilha.", fontes: ["F227"] }
    ],
    seguranca: [LUVAS_M],
    conferir: "Plano de produção revisado, com o subcultivo final dentro do limite.",
    fontes: ["F226", "F227", "F59"],
    normas: [],
    livros: [],
    revisado: HOJE
  };

  P["micropropagacao.fidelidade"] = {
    titulo: "Conferir a fidelidade clonal com marcadores ISSR ou RAPD",
    objetivo: "Confirmar que as mudas são iguais à planta-matriz antes de liberar.",
    materiais: ["Folhas jovens da planta-matriz e de mudas sorteadas", "Kit ou reagentes de extração de DNA", "Iniciadores ISSR ou RAPD", "Reagentes de PCR e gel de agarose"],
    equipamentos: ["termociclador"],
    passos: [
      { texto: "Sortear mudas do último subcultivo e coletar folhas jovens delas e da planta-matriz." },
      { texto: "Extrair o DNA e conferir quantidade e pureza (procedimento ácidos nucleicos)." },
      { texto: "Amplificar com vários iniciadores ISSR ou RAPD, por exemplo 12 ISSR.", fontes: ["F132"] },
      { texto: "Correr os produtos em gel lado a lado com a planta-matriz." },
      { texto: "Considerar fiel o lote em que todos os perfis forem iguais (monomórficos) aos da matriz.", fontes: ["F132", "F60"] }
    ],
    seguranca: ["Corante de gel: luvas e descarte como resíduo químico.", "Luz UV do transiluminador: protetor facial."],
    conferir: "Perfis idênticos aos da planta-matriz em todos os iniciadores.",
    fontes: ["F132", "F133", "F227", "F60"],
    normas: [],
    livros: [L.pcr],
    revisado: HOJE
  };

  P["micropropagacao.aclimatizacao"] = {
    titulo: "Medir enraizamento e sobrevivência na aclimatização",
    objetivo: "Trocar a sobrevivência assumida pela medida no próprio lote.",
    materiais: ["Plântulas do lote, enraizadas e não enraizadas", "Substrato (turfa, vermiculita ou mistura)", "Bandejas com tampa", "Planilha de contagem"],
    equipamentos: ["aclimatizacao"],
    passos: [
      { texto: "Contar quantas plântulas enraizaram no frasco antes de transferir." },
      { texto: "Lavar o meio grudado nas raízes com água corrente, sem arrancar as raízes." },
      { texto: "Plantar em substrato úmido e cobrir para manter a umidade alta nos primeiros dias." },
      { texto: "Reduzir a umidade aos poucos, abrindo a tampa por mais tempo a cada dia.", fontes: ["F134"] },
      { texto: "Contar as plantas vivas ao fim da aclimatização, separando enraizadas e não enraizadas.", fontes: ["F135"] },
      { texto: "Se o enraizamento no frasco for fraco, testar enraizamento fora do frasco, direto no substrato.", fontes: ["F237", "F236"] }
    ],
    seguranca: ["Substrato seco: umedecer antes de manusear para não levantar poeira."],
    conferir: "Sobrevivência medida no lote, que substitui a assumida no plano.",
    fontes: ["F134", "F135", "F237"],
    normas: [],
    livros: [L.transpiracao],
    revisado: HOJE
  };

  P["micropropagacao.repetir"] = {
    titulo: "Repetir com mais explantes por tratamento",
    objetivo: "Separar os tratamentos com uma incerteza aceitável.",
    materiais: ["Brotos do mesmo subcultivo em número suficiente", "Planilha de sorteio"],
    equipamentos: ["fluxo", "esferas", "sala"],
    passos: [
      { texto: "Planejar antes quantos explantes cada tratamento precisa; amostra pequena engana.", fontes: ["F192"] },
      { texto: "Usar pelo menos 30 explantes por tratamento, divididos em vários frascos.", ilustrativo: true },
      { texto: "Sortear brotos e posições na prateleira entre os tratamentos." },
      { texto: "Contar todos os explantes, inclusive os perdidos, e registrar o motivo da perda." }
    ],
    seguranca: [LUVAS_M],
    conferir: "Tratamentos separados pela incerteza.",
    fontes: ["F192"],
    normas: [],
    livros: [],
    revisado: HOJE
  };

  P["micropropagacao.escalonar"] = {
    titulo: "Liberar o protocolo para a produção",
    objetivo: "Passar à produção com o protocolo escrito, o limite de subcultivos e as conferências de rotina.",
    materiais: ["Protocolo escrito (meio, reguladores, gelificante, vedação, luz e subcultivo)", "Plano de produção do app", "Planilha de lotes"],
    equipamentos: ["fluxo", "esferas", "autoclave", "sala", "aclimatizacao"],
    passos: [
      { texto: "Escrever o protocolo final com todas as condições que deram o resultado." },
      { texto: "Fixar o limite de subcultivos e voltar à matriz ou ao banco antes dele.", fontes: ["F227", "F226"] },
      { texto: "Rodar um lote piloto na escala de produção e comparar com o ensaio.", fontes: ["F193"] },
      { texto: "Conferir a fidelidade clonal por amostragem a cada novo ciclo de matrizes.", fontes: ["F132"] },
      { texto: "Registrar por lote a contaminação, a taxa e a sobrevivência na aclimatização." }
    ],
    seguranca: [LUVAS_M, CHAMA],
    conferir: "Lote piloto com taxa e sobrevivência dentro da faixa do ensaio.",
    fontes: ["F193", "F226", "F227", "F132"],
    normas: [],
    livros: [L.assepsia],
    revisado: HOJE
  };

  /* ------------------------------------------------------------------ etanol */
  var INFLAMAVEL = "Etanol e vinho são inflamáveis: nada de chama aberta perto da dorna e das amostras.";
  var CO2 = "A fermentação libera CO₂: dorna com saída de gás e sala ventilada.";
  var ACIDO = "Ácido sulfúrico: luvas de nitrila, óculos e avental; sempre o ácido na água, nunca o contrário.";

  P["etanol.descarregar"] = {
    titulo: "Descarregar a dorna quando o etanol estabilizar",
    objetivo: "Tirar o vinho na hora certa, sem esperar o fim da curva com o fermento parado em etanol alto.",
    materiais: ["Frascos de amostragem identificados", "Tubos de centrífuga", "Gelo ou geladeira para as amostras", "Planilha da batelada"],
    equipamentos: ["dorna", "refratometro", "hplc", "centrifuga"],
    passos: [
      { texto: "Ler o açúcar (°Brix) e o etanol em intervalos regulares desde o início da batelada." },
      { texto: "A partir do tempo previsto pelo app, passar a ler a cada hora." },
      { texto: "Dar a fermentação por terminada quando o etanol ficar igual em duas leituras seguidas e o açúcar parar de cair." },
      { texto: "Descarregar a dorna e centrifugar o vinho para separar o fermento." },
      { texto: "Guardar o creme de levedura resfriado, se for reciclar; senão, seguir o POP de descarte." },
      { texto: "Calcular o rendimento: etanol produzido ÷ (0,511 × açúcar consumido, em glicose equivalente).", fontes: ["F238"] },
      { texto: "Conferir o cálculo com cuidado: métodos diferentes de cálculo dão rendimentos diferentes e tendem a superestimar.", fontes: ["F106"] },
      { texto: "Registrar hora da descarga, etanol final, açúcar residual e rendimento." }
    ],
    seguranca: [INFLAMAVEL, CO2],
    conferir: "Etanol estável entre duas leituras.",
    fontes: ["F238", "F106"],
    normas: [],
    livros: [L.etanolRend, L.etanolPratica],
    revisado: HOJE
  };

  P["etanol.resfriar"] = {
    titulo: "Baixar o setpoint e conferir o resfriamento da dorna",
    objetivo: "Manter a dorna na faixa em que a levedura rende, sobretudo no fim, quando o etanol já está alto.",
    materiais: ["Termômetro de referência calibrado", "Registro de temperatura da batelada parada", "Planilha de temperatura"],
    equipamentos: ["dorna"],
    passos: [
      { texto: "Ver no registro da batelada parada a temperatura máxima e quanto tempo ela ficou acima do setpoint." },
      { texto: "Conferir o sensor da dorna contra o termômetro de referência." },
      { texto: "Baixar o setpoint para 30 a 33 °C, a faixa de melhor desempenho da levedura.", fontes: ["F249", "F250"] },
      { texto: "Conferir se o resfriamento segura o pico de calor: a temperatura não deve passar do setpoint em mais de 1 °C.", ilustrativo: true },
      { texto: "Dar atenção ao fim da batelada: calor e etanol alto juntos param a fermentação.", fontes: ["F110", "F249"] },
      { texto: "Lembrar que os ácidos das bactérias inibem mais a levedura com a dorna quente.", fontes: ["F261"] },
      { texto: "Na batelada seguinte, registrar a temperatura a cada hora e comparar a máxima." }
    ],
    seguranca: [CO2],
    conferir: "Temperatura máxima registrada na próxima batelada.",
    fontes: ["F249", "F250", "F110", "F111", "F261"],
    normas: [],
    livros: [L.etanolPratica],
    revisado: HOJE
  };

  P["etanol.viabilidade"] = {
    titulo: "Medir a viabilidade do fermento com azul de tripano",
    objetivo: "Saber que fração do fermento está viva antes de reciclá-lo.",
    materiais: ["Azul de tripano 0,4%", "Água ou salina para diluir", "Câmara de Neubauer com a lamínula própria", "Etanol 70% para limpar a câmara", "Micropipetas e ponteiras"],
    equipamentos: ["microscopio", "dorna"],
    passos: [
      { texto: "Homogeneizar a dorna e tirar uma amostra do fermento no fim da batelada." },
      { texto: "Diluir a amostra até ficar contável na câmara, anotando o fator de diluição." },
      { texto: "Misturar partes iguais da suspensão e do azul de tripano a 0,4%.", fontes: ["F66"] },
      { texto: "Carregar a câmara limpa com etanol 70%, usando a lamínula própria dela.", fontes: ["F66"] },
      { texto: "Contar células azuis (mortas) e sem cor (vivas) em 5 quadrados de cada uma das 2 câmaras.", fontes: ["F66"] },
      { texto: "Contar em até 3 a 5 min após misturar: mais tempo mata células e subestima a viabilidade.", fontes: ["F67"] },
      { texto: "Calcular: viabilidade = vivas ÷ total × 100; células/mL = média por quadrado × diluição × 10⁴.", fontes: ["F66"] },
      { texto: "Fazer em duplicata: a contagem manual varia com o operador.", fontes: ["F68"] },
      { texto: "Lembrar que o corante só marca membrana rompida: célula em começo de dano ainda aparece viva.", fontes: ["F69"] },
      { texto: "Abaixo de 80% de viáveis, não reciclar sem achar a causa.", ilustrativo: true }
    ],
    seguranca: ["Luvas e jaleco; azul de tripano descartado como resíduo químico."],
    conferir: "Viabilidade acima de 80%.",
    fontes: ["F66", "F67", "F68", "F69"],
    normas: [],
    livros: [L.contagem],
    revisado: HOJE
  };

  P["etanol.contaminacao"] = {
    titulo: "Contar bactérias láticas em meio seletivo e medir a acidez",
    objetivo: "Saber se a perda de rendimento vem de bactérias e quanto ácido elas já fizeram.",
    materiais: ["Frascos estéreis para amostra", "Salina estéril para diluição", "Ágar MRS com inibidor de levedura (por exemplo, cicloheximida)", "Placas de Petri e alças de Drigalski", "Reagentes de acidez ou padrões de ácido lático e acético"],
    equipamentos: ["fluxo", "incubadora", "autoclave", "hplc", "microscopio"],
    passos: [
      { texto: "Tirar amostra do vinho e do fermento em frasco estéril, no fim da batelada." },
      { texto: "Fazer diluições decimais seriadas em salina estéril, trocando a ponteira a cada uma." },
      { texto: "Plaquear as diluições em ágar MRS com inibidor de levedura, em duplicata." },
      { texto: "Incubar em microaerofilia a 30 a 35 °C por 2 a 3 dias.", ilustrativo: true },
      { texto: "Contar só as placas na faixa contável e calcular UFC/mL pela diluição." },
      { texto: "Comparar com a faixa de referência: perdas de etanol já aparecem com 10⁵ a 10⁶ UFC/mL de lactobacilos.", fontes: ["F252"] },
      { texto: "Medir a acidez do vinho ou os ácidos lático e acético por HPLC." },
      { texto: "Lembrar que lático e acético juntos inibem a levedura, mais ainda com a dorna a 34 °C ou acima.", fontes: ["F261"] },
      { texto: "Olhar o fermento ao microscópio: bastonetes grudados nas leveduras e flocos indicam coagregação.", fontes: ["F254"] },
      { texto: "Anotar que nem toda bactéria lática derruba o rendimento: o tipo e o processo pesam.", fontes: ["F253", "F255"] }
    ],
    seguranca: ["Luvas e jaleco; placas e ponteiras autoclavadas antes do descarte.", INFLAMAVEL],
    conferir: "Contagem e acidez dentro do limite da usina.",
    fontes: ["F252", "F253", "F254", "F255", "F260", "F261", "F108"],
    normas: [],
    livros: [L.contagem],
    revisado: HOJE
  };

  P["etanol.tratamento-acido"] = {
    titulo: "Reforçar o tratamento ácido do fermento ou testar antimicrobiano alternativo",
    objetivo: "Baixar a carga de bactérias no fermento reciclado sem perder a levedura.",
    materiais: ["Ácido sulfúrico diluído", "Água para diluir o creme de levedura", "Etanol (para o teste de reforço)", "Preparado de α-ácidos de lúpulo (para o teste alternativo)", "Béquer e agitador"],
    equipamentos: ["centrifuga", "phmetro", "microscopio"],
    passos: [
      { texto: "Separar o fermento por centrifugação e diluir o creme com água." },
      { texto: "Acidificar com ácido sulfúrico diluído até pH 2,0 a 2,5, adicionando aos poucos e medindo.", fontes: ["F183", "F238"] },
      { texto: "Manter sob agitação leve por 1 a 2 h antes de devolver o fermento à dorna.", fontes: ["F238"] },
      { texto: "Para reforçar, testar em bancada a solução ácida com 5% de etanol.", fontes: ["F183"] },
      { texto: "Como alternativa, testar α-ácidos de lúpulo no mosto, na dose do fabricante.", fontes: ["F184"] },
      { texto: "Contar bactérias láticas antes e depois do tratamento, pelo POP de contagem." },
      { texto: "Medir a viabilidade do fermento depois do tratamento: ácido demais também prejudica a levedura." }
    ],
    seguranca: [ACIDO, INFLAMAVEL],
    conferir: "Contagem bacteriana e eficiência nas bateladas seguintes.",
    fontes: ["F183", "F184", "F238"],
    normas: [],
    livros: [L.etanolPratica],
    revisado: HOJE
  };

  P["etanol.nutricao"] = {
    titulo: "Suplementar o mosto com nitrogênio, magnésio e zinco",
    objetivo: "Testar se a falta de nutrientes está segurando a fermentação do mosto concentrado.",
    materiais: ["Sulfato de amônio, ureia ou extrato de levedura", "Sulfato de magnésio", "Sulfato de zinco", "Frascos iguais para tratamento e controle"],
    equipamentos: ["dorna", "balanca", "refratometro", "hplc", "autoclave"],
    passos: [
      { texto: "Analisar o mosto: açúcares e, se possível, nitrogênio amínico livre, magnésio e zinco." },
      { texto: "Montar dois frascos com o mesmo mosto e fermento: um com suplemento e outro sem." },
      { texto: "Pôr o nitrogênio logo no início: depois da fase de crescimento ele quase não recupera a velocidade.", fontes: ["F258"] },
      { texto: "Dose de partida, a confirmar no ensaio: 100 a 300 mg/L de nitrogênio.", ilustrativo: true },
      { texto: "Somar magnésio e zinco: com eles a levedura tolerou melhor o ácido acético e fez mais etanol.", fontes: ["F185"] },
      { texto: "Esterilizar o suplemento por filtração, à parte do açúcar.", fontes: ["F26"] },
      { texto: "Fermentar os dois frascos nas mesmas condições e medir o consumo de açúcar ao longo do tempo." },
      { texto: "Comparar a velocidade de consumo e o açúcar residual no fim." }
    ],
    seguranca: ["Luvas; pesar os sais sem levantar pó.", CO2],
    conferir: "Velocidade de consumo e residual com e sem suplemento.",
    fontes: ["F185", "F186", "F257", "F258", "F247"],
    normas: [],
    livros: [L.etanolNutr, L.meiosInd],
    revisado: HOJE
  };

  P["etanol.suplementar-n"] = {
    titulo: "Suplementar o mosto com nitrogênio assimilável",
    objetivo: "Ver se o consumo de açúcar volta a subir quando a levedura recebe nitrogênio.",
    materiais: ["Ureia ou sulfato de amônio", "Filtro estéril de seringa", "Frascos iguais para tratamento e controle"],
    equipamentos: ["dorna", "balanca", "refratometro", "hplc"],
    passos: [
      { texto: "Conferir se o mosto atual recebe alguma fonte de nitrogênio e anotar qual." },
      { texto: "Preparar a solução de ureia ou sal de amônio e esterilizar por filtração.", fontes: ["F26"] },
      { texto: "Montar um frasco com nitrogênio e um controle sem, com o mesmo mosto e fermento." },
      { texto: "Adicionar o nitrogênio no início da batelada, antes do crescimento da levedura.", fontes: ["F258"] },
      { texto: "Dose de partida, a confirmar no ensaio: 100 a 300 mg/L de nitrogênio.", ilustrativo: true },
      { texto: "Medir o consumo de açúcar ao longo do tempo nos dois frascos." },
      { texto: "Lembrar que, sem nitrogênio, a captação de glicose caiu a cerca de 20% do inicial; o amônio a recuperou.", fontes: ["F186"] }
    ],
    seguranca: ["Luvas e jaleco.", CO2],
    conferir: "Velocidade de consumo e residual com e sem suplemento.",
    fontes: ["F186", "F258", "F257"],
    normas: [],
    livros: [L.etanolNutr, L.filtracao],
    revisado: HOJE
  };

  P["etanol.alimentar"] = {
    titulo: "Diluir o mosto ou alimentar a dorna aos poucos",
    objetivo: "Tirar o estresse osmótico do começo sem perder o teor final de etanol.",
    materiais: ["Mosto concentrado", "Água para diluir", "Frasco de alimentação estéril com mangueira", "Planilha de vazão"],
    equipamentos: ["dorna", "bomba", "refratometro", "hplc"],
    passos: [
      { texto: "Medir o açúcar total do mosto atual." },
      { texto: "Opção simples: diluir o mosto até 180 a 220 g/L de açúcares totais, a faixa usual da batelada alimentada brasileira.", fontes: ["F188"] },
      { texto: "Opção alimentada: começar com o fermento e parte do mosto e alimentar o resto aos poucos.", fontes: ["F187"] },
      { texto: "Definir a vazão antes do ensaio: ela pesa mais que qualquer outro ajuste no resultado.", fontes: ["F33"] },
      { texto: "Exemplo de partida: alimentar em 4 a 6 h, terminando com o mesmo volume da batelada atual.", ilustrativo: true },
      { texto: "Medir o °Brix a cada amostragem para o açúcar não se acumular na dorna." },
      { texto: "Comparar residual e eficiência com a batelada simples." }
    ],
    seguranca: [CO2, INFLAMAVEL],
    conferir: "Residual e eficiência com alimentação fracionada.",
    fontes: ["F187", "F188", "F31", "F32", "F33"],
    normas: [],
    livros: [L.alimentada, L.etanolPratica],
    revisado: HOJE
  };

  P["etanol.linhagem"] = {
    titulo: "Comparar linhagem industrial mais tolerante com o fermento atual",
    objetivo: "Saber se outra linhagem vai mais longe em etanol e calor no mesmo mosto.",
    materiais: ["Fermento atual", "Linhagem industrial de referência com laudo de identidade", "Mosto da usina", "Frascos iguais para cada linhagem"],
    equipamentos: ["dorna", "microscopio", "hplc", "centrifuga"],
    passos: [
      { texto: "Escolher linhagens industriais de referência, como PE-2 ou CAT-1, para comparar com o fermento atual.", fontes: ["F189", "F188"] },
      { texto: "Obter o fermento de fornecedor ou coleção, com laudo de identidade." },
      { texto: "Montar frascos iguais para cada linhagem: mesmo mosto, temperatura e quantidade de inóculo." },
      { texto: "Rodar pelo menos 3 bateladas com reciclo do fermento, como na usina.", ilustrativo: true },
      { texto: "Medir em cada batelada etanol final, açúcar residual, glicerol e viabilidade." },
      { texto: "Esperar das industriais viabilidade estável até etanol alto: a queda veio só acima de cerca de 140 g/L, contra 90 g/L numa de laboratório.", fontes: ["F248"] },
      { texto: "Lembrar que nutrição, temperatura e açúcar também limitam o etanol, não só a linhagem.", fontes: ["F247"] },
      { texto: "Levedura geneticamente modificada só com avaliação da CTNBio.", fontes: ["F195"] }
    ],
    seguranca: [CO2, INFLAMAVEL],
    conferir: "Fermentação comparativa em bancada, 3 bateladas.",
    fontes: ["F188", "F189", "F247", "F248", "F238", "F195"],
    normas: [],
    livros: [L.meiosInd],
    revisado: HOJE
  };

  P["etanol.repetir"] = {
    titulo: "Repetir com mais amostragens e conferir a análise de açúcares e etanol",
    objetivo: "Ter pontos suficientes e um balanço de massa que feche.",
    materiais: ["Padrões de glicose, frutose, sacarose, etanol e glicerol", "Filtros de seringa", "Frascos de amostra", "Planilha de amostragem"],
    equipamentos: ["hplc", "refratometro", "dorna"],
    passos: [
      { texto: "Planejar antes o número de amostragens e de repetições: amostra pequena engana.", fontes: ["F192"] },
      { texto: "Tirar pelo menos 6 pontos, mais próximos no início e no fim da fermentação.", ilustrativo: true },
      { texto: "Conferir o método: enzimático e HPLC têm faixa linear e limite de quantificação próprios.", fontes: ["F190"] },
      { texto: "Diluir cada amostra para caber na faixa linear e rodar padrões em cada corrida.", fontes: ["F190"] },
      { texto: "Fechar o balanço: mais de 0,511 g de etanol por g de glicose indica erro de medida.", fontes: ["F238", "F106"] },
      { texto: "Medir também glicerol e biomassa: eles explicam parte do açúcar que não virou etanol.", fontes: ["F238", "F107"] },
      { texto: "Fazer cada condição em duplicata ou triplicata." }
    ],
    seguranca: [INFLAMAVEL],
    conferir: "Pelo menos 6 pontos e balanço coerente.",
    fontes: ["F190", "F192", "F238", "F106", "F107"],
    normas: [],
    livros: [L.etanolRend],
    revisado: HOJE
  };

  P["etanol.descartar-fermento"] = {
    titulo: "Descartar o fermento e partir de inóculo novo",
    objetivo: "Não carregar para a próxima batelada um fermento fraco ou contaminado.",
    materiais: ["Frascos para as amostras de diagnóstico", "Material de limpeza da dorna (vapor ou soda)", "Fermento novo de linhagem conhecida", "Mosto diluído para propagar"],
    equipamentos: ["centrifuga", "autoclave", "microscopio", "dorna"],
    passos: [
      { texto: "Não devolver à dorna o fermento desta batelada." },
      { texto: "Antes de descartar, guardar amostra para viabilidade e contagem de bactérias, para achar a causa." },
      { texto: "Inativar o fermento descartado na autoclave antes de mandar para o efluente." },
      { texto: "Lavar e sanitizar dorna, linhas e centrífuga: contaminação persistente obriga a parar para limpar.", fontes: ["F260"] },
      { texto: "Partir de inóculo novo: fermento seco ou cultura propagada de linhagem conhecida." },
      { texto: "Propagar o inóculo novo em mosto diluído antes de encher a dorna." },
      { texto: "Conferir viabilidade e bactérias no inóculo novo antes de usar." }
    ],
    seguranca: ["Luvas e óculos na limpeza com soda.", INFLAMAVEL],
    conferir: "Nova partida com viabilidade alta e contagem bacteriana baixa.",
    fontes: ["F260", "F238", "F108"],
    normas: [],
    livros: [L.etanolPratica],
    revisado: HOJE
  };

  P["etanol.escalonar"] = {
    titulo: "Padronizar o processo e aplicar às demais dornas",
    objetivo: "Levar às outras dornas o processo que deu boa eficiência, com os mesmos pontos de controle.",
    materiais: ["Processo escrito (linhagem, mosto, temperatura, nutrientes, tratamento ácido, tempo de descarga)", "Planilha de controle por batelada"],
    equipamentos: ["dorna", "hplc", "microscopio", "refratometro"],
    passos: [
      { texto: "Escrever o processo padrão com todas as condições que deram o resultado." },
      { texto: "Fixar os controles de cada batelada: temperatura, açúcar, etanol, viabilidade e bactérias." },
      { texto: "Rodar uma dorna piloto na escala maior e comparar com a de bancada.", fontes: ["F193"] },
      { texto: "Em dorna grande o meio não é uniforme: medir temperatura e açúcar em mais de um ponto.", fontes: ["F193"] },
      { texto: "Conferir se o resfriamento da dorna grande segura o pico de calor." },
      { texto: "Registrar eficiência e viabilidade por batelada e investigar qualquer queda." }
    ],
    seguranca: [CO2, INFLAMAVEL],
    conferir: "Dorna piloto com eficiência dentro da faixa do ensaio.",
    fontes: ["F193", "F238"],
    normas: [],
    livros: [L.etanolPratica, L.alimentada],
    revisado: HOJE
  };

  /* ------------------------------------------------------------------ CIM
     A CIM segue a norma oficial. O POP aponta o documento (EUCAST, adotado no Brasil pelo BrCAST)
     e as fichas, sem reescrever o método (segueNorma: true). Norma paga entra só como referência,
     sem valor tirado dela. Referências conferidas em docs/referencias-cim.md. */
  var N = {
    leitura: { titulo: "Reading guide for broth microdilution, versão 5.0 (método e leitura da CIM)", orgao: "EUCAST", ano: 2024, url: "https://www.eucast.org/ast_of_bacteria/mic_determination" },
    qc: { titulo: "Routine and extended internal quality control for MIC determination and disk diffusion (tabelas de controle de qualidade, versão 15.0)", orgao: "EUCAST", ano: 2025, url: "https://www.eucast.org/fileadmin/src/media/PDFs/EUCAST_files/QC/v_15.0_EUCAST_QC_tables_routine_and_extended_QC.pdf" },
    semPC: { titulo: "When there are no breakpoints (orientação para agentes sem ponto de corte)", orgao: "EUCAST", ano: 2026, url: "https://www.escmid.org/fileadmin/eucast/pdf/guidance_documents/When_there_are_no_breakpoints_revision_20260710.pdf" },
    brcast: { titulo: "Documentos do BrCAST, em português (padrão obrigatório no Brasil desde a Portaria nº 64/2018)", orgao: "BrCAST", url: "https://brcast.org.br/documentos/documentos-3/" },
    anvisaCQ: { titulo: "Controle interno da qualidade para testes de sensibilidade a antimicrobianos", orgao: "ANVISA", url: "https://www.gov.br/anvisa/pt-br/centraisdeconteudo/publicacoes/servicosdesaude/publicacoes/controle-interno-da-qualidade-para-testes-de-sensibilidade-a-antimicrobianos.pdf" },
    iso: { titulo: "ISO 20776-1:2019, método de referência de microdiluição em caldo (paga: só referência)", orgao: "ISO", ano: 2019, url: "https://www.iso.org/standard/70464.html" },
    m07: { titulo: "M07-Ed12, métodos de diluição para bactérias aeróbias (paga: só referência)", orgao: "CLSI", ano: 2024, url: "https://clsi.org/shop/standards/m07/" },
    m26: { titulo: "M26-A, atividade bactericida (paga; arquivada pelo CLSI, ainda tecnicamente válida: só referência)", orgao: "CLSI (então NCCLS)", ano: 1999, url: "https://clsi.org/shop/standards/m26/" },
    oms: { titulo: "Laboratory biosafety manual, 4ª ed.", orgao: "Organização Mundial da Saúde", ano: 2020, url: "https://www.who.int/publications/i/item/9789240011311" },
    rdc222: { titulo: "RDC nº 222/2018: boas práticas de gerenciamento dos resíduos de serviços de saúde", orgao: "ANVISA", ano: 2018, url: "https://bvsms.saude.gov.br/bvs/saudelegis/anvisa/2018/rdc0222_28_03_2018.pdf" },
    risco: { titulo: "Classificação de risco dos agentes biológicos, 3ª ed. (conferir a classe da espécie na edição vigente)", orgao: "Ministério da Saúde", ano: 2017 }
  };
  var BIO_CIM = "Trabalhar na cabine, conforme a classe de risco da espécie e o manual de biossegurança da OMS (em Normas).";
  var NORMA_CIM = [N.leitura, N.brcast, N.qc, N.anvisaCQ, N.iso, N.m07];
  var cimNorma = function (o) {
    return { titulo: o.titulo, objetivo: o.objetivo, segueNorma: true, materiais: [], equipamentos: o.equipamentos,
      passos: o.passos.map(function (p) { return typeof p === "string" ? { texto: p } : p; }),
      seguranca: o.seguranca || [BIO_CIM], conferir: o.conferir, fontes: o.fontes || [], normas: o.normas,
      livros: o.livros || [L.cimTortora, L.antibiograma], revisado: "2026-12-07" };
  };

  P["cim.repetir-controles"] = cimNorma({
    titulo: "Repetir com controles válidos, pela norma",
    objetivo: "Só aceitar a CIM de uma corrida em que os controles deram certo.",
    equipamentos: ["cabine", "densitometro", "pipetas", "incubadora", "leitor"],
    passos: ["Repetir o ensaio pelo método do guia de leitura do EUCAST (em português nos documentos do BrCAST).",
      "Validar a corrida com a cepa de controle, pelas tabelas de controle de qualidade do EUCAST.",
      "Registrar no app o resultado de todos os controles da nova corrida."],
    conferir: "Controles corretos.",
    fontes: ["F99", "F103", "F274"], normas: NORMA_CIM
  });

  P["cim.repetir-replicas"] = cimNorma({
    titulo: "Repetir as réplicas conferindo a pipetagem, pela norma",
    objetivo: "Ter réplicas que concordam antes de aceitar a CIM.",
    equipamentos: ["pipetas", "cabine", "incubadora"],
    passos: ["Repetir as réplicas pelo método do guia de leitura do EUCAST.",
      "Conferir antes a calibração das pipetas, como em Equipamentos.",
      "Registrar no app todas as réplicas, inclusive as que discordarem."],
    conferir: "Réplicas dentro de uma diluição.",
    fontes: ["F274", "F278"], normas: NORMA_CIM
  });

  P["cim.condicoes"] = cimNorma({
    titulo: "Padronizar meio, inóculo e incubação pela norma",
    objetivo: "Rodar a CIM nas condições da norma, para o resultado ser comparável.",
    equipamentos: ["incubadora", "densitometro", "phmetro"],
    passos: ["Conferir meio, inóculo, temperatura e tempo de incubação no guia de leitura do EUCAST e nos documentos do BrCAST.",
      "Ajustar os equipamentos como em Equipamentos, onde cada valor traz a ficha.",
      "Validar a corrida com a cepa de controle, pelas tabelas de controle de qualidade do EUCAST."],
    conferir: "Cepa de controle dentro da faixa.",
    fontes: ["F99", "F169", "F274"], normas: NORMA_CIM
  });

  P["cim.meio-ajustado"] = cimNorma({
    titulo: "Repetir no meio ajustado em cátions que a norma pede",
    objetivo: "Tirar o efeito dos cátions do meio sobre a CIM.",
    equipamentos: ["phmetro", "autoclave"],
    passos: ["Usar o meio de referência indicado pela norma, com o teor de cátions que ela pede.",
      "Conferir o lote do meio com a cepa de controle, pelas tabelas de controle de qualidade do EUCAST.",
      "Registrar no app o fabricante e o lote do meio."],
    conferir: "CIM da cepa de controle dentro da faixa no meio ajustado.",
    fontes: ["F268", "F269"], normas: NORMA_CIM
  });

  P["cim.resazurina"] = cimNorma({
    titulo: "Ler também com resazurina, pelo método aberto publicado",
    objetivo: "Ter uma segunda leitura quando a cor ou a turbidez do composto atrapalham.",
    equipamentos: ["leitor", "incubadora", "cabine"],
    passos: [{ texto: "Seguir o método aberto de microdiluição com resazurina da ficha F305.", fontes: ["F305"] },
      "Ler também pela turbidez, pelo guia de leitura do EUCAST, e comparar as duas leituras."],
    conferir: "Concordância entre as duas leituras.",
    fontes: ["F305", "F170", "F286"], normas: [N.leitura, N.brcast]
  });

  P["cim.ampliar-acima"] = cimNorma({
    titulo: "Ampliar a faixa testada para cima, pela norma",
    objetivo: "Achar a CIM quando todos os poços cresceram.",
    equipamentos: ["pipetas", "cabine", "incubadora"],
    passos: ["Estender a faixa de concentrações para cima e seguir o método do guia de leitura do EUCAST.",
      "Registrar no app a nova faixa e o resultado dos controles."],
    conferir: "CIM dentro da faixa.",
    fontes: ["F169", "F274"], normas: [N.leitura, N.brcast, N.qc]
  });

  P["cim.ampliar-abaixo"] = cimNorma({
    titulo: "Ampliar a faixa testada para baixo, pela norma",
    objetivo: "Achar a CIM quando nenhum poço cresceu.",
    equipamentos: ["pipetas", "cabine", "incubadora"],
    passos: ["Estender a faixa de concentrações para baixo e seguir o método do guia de leitura do EUCAST.",
      "Registrar no app a nova faixa e o resultado dos controles."],
    conferir: "CIM dentro da faixa.",
    fontes: ["F169", "F274"], normas: [N.leitura, N.brcast, N.qc]
  });

  P["cim.cbm"] = cimNorma({
    titulo: "Obter a CBM pela norma de atividade bactericida",
    objetivo: "Saber se o efeito é bactericida ou bacteriostático.",
    equipamentos: ["cabine", "incubadora", "pipetas"],
    passos: ["Não há norma aberta para a CBM: seguir a norma do CLSI em Normas (paga, só referência) ou o protocolo do laboratório.",
      "Interpretar a razão entre CBM e CIM pelos critérios das fichas em Fontes."],
    conferir: "Razão CBM/CIM (até 4: bactericida).",
    fontes: ["F172", "F282", "F283", "F284"], normas: [N.m26]
  });

  P["cim.curva-morte"] = cimNorma({
    titulo: "Fazer a curva de morte no tempo pela norma de atividade bactericida",
    objetivo: "Ver a velocidade da morte, além do valor da CIM.",
    equipamentos: ["cabine", "incubadora", "pipetas"],
    passos: ["Não há norma aberta para a curva de morte: seguir a norma do CLSI em Normas (paga, só referência) ou o protocolo do laboratório.",
      "Interpretar a queda de viáveis pelos critérios das fichas em Fontes."],
    conferir: "Queda de 3 log em 24 h define ação bactericida.",
    fontes: ["F172", "F286"], normas: [N.m26]
  });

  P["cim.sinergia"] = cimNorma({
    titulo: "Testar a combinação em tabuleiro pelo método aberto publicado",
    objetivo: "Saber se a combinação é sinérgica, indiferente ou antagônica.",
    equipamentos: ["pipetas", "leitor", "cabine", "incubadora"],
    passos: [{ texto: "Seguir o método aberto do tabuleiro da ficha F304, que remete às diretrizes do CLSI e do EUCAST.", fontes: ["F304"] },
      { texto: "Calcular o FICI e interpretar pelos critérios da ficha F175.", fontes: ["F175"] }],
    conferir: "FICI ≤ 0,5 indica sinergia.",
    fontes: ["F304", "F175"], normas: [N.leitura, N.brcast]
  });

  P["cim.trocar-composto"] = cimNorma({
    titulo: "Testar composto de outra classe pela mesma norma",
    objetivo: "Comparar o novo composto nas mesmas condições do anterior.",
    equipamentos: ["cabine", "pipetas", "incubadora"],
    passos: ["Testar o novo composto pelo mesmo método da norma, com a cepa de controle na corrida.",
      "Se o composto não tiver ponto de corte, seguir o documento do EUCAST para esses casos."],
    conferir: "CIM do composto alternativo.",
    fontes: ["F177", "F280"], normas: [N.leitura, N.brcast, N.qc, N.semPC]
  });

  P["cim.painel"] = cimNorma({
    titulo: "Testar o composto num painel de isolados, pela norma",
    objetivo: "Ver a distribuição de CIMs em vários isolados, não só em um.",
    equipamentos: ["cabine", "densitometro", "incubadora", "freezer"],
    passos: ["Testar os isolados pelo método da norma, com a cepa de controle de qualidade em cada corrida.",
      "Sem ponto de corte, descrever a distribuição de CIMs como no documento do EUCAST para esses casos."],
    conferir: "Distribuição de CIM no painel.",
    fontes: ["F177", "F280"], normas: [N.leitura, N.brcast, N.qc, N.semPC]
  });

  P["cim.descartar"] = cimNorma({
    titulo: "Descartar o candidato para este organismo",
    objetivo: "Encerrar o candidato com o resultado registrado e o material descartado com segurança.",
    equipamentos: ["autoclave"],
    passos: ["Registrar no app o resultado e o motivo do descarte do candidato.",
      "Descartar culturas e placas como resíduo biológico, pela resolução da ANVISA em Normas."],
    seguranca: [BIO_CIM, "Conferir a classe de risco da espécie na edição vigente da classificação do Ministério da Saúde."],
    conferir: "Resultado registrado e material descartado como resíduo biológico.",
    normas: [N.rdc222, N.oms, N.risco], livros: [L.biosseguranca]
  });

  P["cim.escalonar"] = cimNorma({
    titulo: "Seguir para o ensaio seguinte com a CIM registrada",
    objetivo: "Levar a CIM como dose de partida com a norma e os controles documentados.",
    equipamentos: ["freezer"],
    passos: ["Registrar a CIM final com a norma seguida e o resultado da cepa de controle.",
      "Se o composto não tiver ponto de corte, ler o documento do EUCAST para esses casos antes de definir a dose."],
    conferir: "CIM, norma e controles registrados antes do ensaio seguinte.",
    fontes: ["F280"], normas: [N.semPC, N.leitura, N.brcast]
  });
})();
