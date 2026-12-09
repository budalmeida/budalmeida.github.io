/* BioInsight — catálogo dos dados de contexto do experimento, por procedimento.
   Um "fator" é tudo o que cerca a tabela de dados e pode mudar a interpretação: o material
   biológico, as ferramentas e os equipamentos, as etapas de preparo e desinfestação (com
   tempos), o ambiente e o EPI e a assepsia. O meio de cultura fica na etapa Meio e substrato
   (dados/meios.js); o que varia por tratamento fica na tabela de dados.

   Campos de um fator:
     id            nome da variável ("ctx.<id>" nas relações e decisões; não mude um id em uso)
     area          material | ferramentas | preparo | ambiente | epi
     rotulo, unidade, ajuda
     tipo          numero | escolha | simnao | texto | etapas (lista ordenada de etapas de preparo)
     opcoes        para "escolha"
     fundamental   o professor deve informar, dizer "não sei" ou aceitar a referência
     referencia    { faixa: "<id em FAIXAS>" }   valor típico e fontes vêm da faixa (com ficha)
                   { valor, fontes: ["F12"] }    valor com ficha
                   { valor, ilustrativo: true }  valor plausível SEM fonte: só para a demonstração,
                                                 nunca vai ao juiz nem sustenta decisão
     afeta         chaves de conceito tocadas (mapa e rede de conceitos)
     hipoteses     efeitos SEM fonte: [{ quando: gatilho (sintaxe de dados/decisoes.js), texto, testar }].
                   Aparecem como "hipótese a testar", nunca como recomendação.
   Os efeitos COM fonte não ficam aqui: são as relações (dados/relacoes.js) e as decisões
   (dados/decisoes.js) que leem "ctx.<id>"; js/contexto.js os acha sozinho.

   Proveniência: valor digitado = "informado"; valor de exemplo = "exemplo"; campo vazio mostra a
   referência ("referência", não entra nas regras nem no juiz: referência não é desvio). */

var BioInsight = window.BioInsight || {};

BioInsight.AREAS_CONTEXTO = [
  { id: "material", rotulo: "Material biológico", explica: "O que entra no ensaio: tipo de explante, tecido, linhagem, estado da semente." },
  { id: "ferramentas", rotulo: "Ferramentas e equipamentos", explica: "Pinça, bisturi, esterilização das ferramentas, agitador, frascos, placas e pipetas." },
  { id: "preparo", rotulo: "Preparo e desinfestação", explica: "Etapas em ordem, com agente, concentração, tempo e agitação." },
  { id: "ambiente", rotulo: "Ambiente e condições", explica: "Temperatura, luz, tempo, aeração e atmosfera durante o ensaio." },
  { id: "epi", rotulo: "EPI e assepsia", explica: "Capela, luvas, máscara e limpeza: o que evita contaminação vinda de quem manipula." }
];

/* Tipos de etapa de preparo (fator tipo "etapas"). conc e tempo com unidade própria;
   "vezes" para enxágues. A ordem da lista é a ordem do protocolo.
   Nas regras, cada etapa presente vira "ctx.<tipo>" = true (tipo em camelCase: "cloro-gasoso" →
   cloroGasoso), mais ctx.<tipo>Conc, ctx.<tipo>Tempo, ctx.<tipo>Vezes e ctx.<tipo>Agitacao;
   ctx.etapas é a ordem ("lavagem>etanol>naocl>enxague"). */
BioInsight.ETAPAS_PREPARO = {
  lavagem: { rotulo: "Lavagem em água corrente com detergente", tempo: "min" },
  etanol: { rotulo: "Imersão em etanol", conc: "% v/v", tempo: "min" },
  naocl: { rotulo: "Hipoclorito de sódio (NaOCl)", conc: "% cloro ativo", tempo: "min" },
  "cloro-gasoso": { rotulo: "Cloro gasoso (NaOCl + HCl), para sementes", conc: "mL HCl / 100 mL NaOCl", tempo: "h" },
  surfactante: { rotulo: "Surfactante (Tween 20) junto do agente", conc: "% v/v" },
  fungicida: { rotulo: "Fungicida", conc: "g/L", tempo: "min" },
  enxague: { rotulo: "Enxágue em água estéril", vezes: true },
  "tratamento-acido": { rotulo: "Tratamento ácido do fermento (H₂SO₄)", conc: "pH", tempo: "h" }
};
BioInsight.AGITACAO_ETAPA = ["sem agitação", "manual", "agitador magnético", "agitador orbital"];

(function () {
  var NAO_SEI = "não sei";
  // atalhos para manter o catálogo legível
  var f = function (id, area, rotulo, tipo, extra) {
    var r = { id: id, area: area, rotulo: rotulo, tipo: tipo };
    for (var k in extra || {}) r[k] = extra[k];
    return r;
  };
  var ilustr = function (valor) { return { valor: valor, ilustrativo: true }; };

  BioInsight.FATORES = {

    /* ------------------------------------------------------------------ */
    desinfestacao: [
      f("explante", "material", "Tipo de explante", "escolha", { fundamental: true,
        opcoes: ["segmento nodal", "ápice caulinar", "semente", "embrião zigótico", "folha", "gema de rizoma", "outro"],
        referencia: { valor: "segmento nodal", fontes: ["F316"] }, afeta: ["planta.explante", "planta.desinfestacao"],
        ajuda: "Sementes, rizomas e tecidos jovens toleram o agente de forma diferente." }),
      f("tegumento", "material", "Estado do tegumento (sementes)", "escolha", {
        opcoes: ["intacto", "escarificado de propósito", "ferido na manipulação", "não se aplica"],
        referencia: { valor: "intacto", fontes: ["F299", "F300"] }, afeta: ["desinf.tegumento", "planta.oxidacao"],
        ajuda: "Tegumento aberto deixa o agente chegar ao embrião. Com fonte: entra na relação tegumento → dano ao tecido e na decisão de separar as sementes feridas." }),
      f("tecido", "material", "Idade do tecido", "escolha", {
        opcoes: ["brotação nova", "tecido maduro", "tecido lenhoso"], referencia: { valor: "brotação nova", fontes: ["F306", "F316"] }, afeta: ["planta.explante", "planta.planta-matriz"],
        hipoteses: [{ quando: { se: [["ctx.tecido", "=", "tecido lenhoso"]] },
          texto: "Tecido lenhoso carrega mais contaminante em fendas e oxida mais depois do corte.",
          testar: "Comparar explantes de brotação nova e de ramo lenhoso da mesma matriz." }] }),
      f("origemMatriz", "material", "Onde estava a planta-matriz", "escolha", {
        opcoes: ["campo", "casa de vegetação", "in vitro"], referencia: { valor: "casa de vegetação", fontes: ["F311", "F313"] }, afeta: ["planta.planta-matriz", "planta.endofitico"] }),
      f("pinca", "ferramentas", "Pinça usada para manipular", "escolha", {
        opcoes: ["ponta romba", "ponta fina", "ponta fina e afiada"], referencia: ilustr("ponta romba"), afeta: ["planta.explante"],
        ajuda: "Pinça afiada em semente ou embrião pode ferir o tegumento sem que se perceba.",
        hipoteses: [{ quando: { se: [["ctx.pinca", "=", "ponta fina e afiada"], ["ctx.explante", "in", ["semente", "embrião zigótico"]]] },
          texto: "Pinça fina e afiada em semente ou embrião pode ferir o tegumento e expor o tecido ao agente.",
          testar: "Registrar quantas sementes saem marcadas da pinça e comparar a germinação delas com a das intactas." }] }),
      f("esterilFerramentas", "ferramentas", "Esterilização das ferramentas entre explantes", "escolha", { fundamental: true,
        opcoes: ["esterilizador de esferas de vidro", "flambagem após etanol", "autoclave e troca de jogo", "só etanol 70%"],
        referencia: { valor: "esterilizador de esferas de vidro", fontes: ["F310"] }, afeta: ["planta.assepsia"],
        hipoteses: [{ quando: { se: [["ctx.esterilFerramentas", "=", "só etanol 70%"]] },
          texto: "Só etanol 70% na pinça pode levar contaminante de um explante para o outro e somar perdas que não são do tratamento.",
          testar: "Repetir o melhor tratamento com ferramentas esterilizadas a calor entre explantes." }] }),
      f("agitacao", "ferramentas", "Agitação durante o agente", "escolha", {
        opcoes: ["agitador magnético", "agitação manual", "sem agitação"], referencia: { valor: "agitador magnético", fontes: ["F295"] }, afeta: ["desinf.agitacao"],
        ajuda: "A agitação constante leva o agente a toda a superfície do explante e solta as bolhas presas." }),
      f("rpm", "ferramentas", "Rotação do agitador", "numero", { unidade: "rpm", referencia: ilustr(150), afeta: ["desinf.agitacao"] }),
      f("idadeSolucao", "preparo", "Solução de hipoclorito", "escolha", {
        opcoes: ["preparada no dia", "guardada em frasco escuro e fechado", "guardada em frasco claro ou aberto"],
        referencia: { valor: "guardada em frasco escuro e fechado", fontes: ["F302"] }, afeta: ["desinf.solucao"],
        ajuda: "Em frasco claro ou aberto, a solução diluída pode perder metade do cloro em um mês." }),
      f("acidificacao", "preparo", "pH do hipoclorito", "escolha", {
        opcoes: ["sem ajuste (alcalino, pH acima de 11)", "acidificado (pH 5 a 8)"],
        referencia: { valor: "sem ajuste (alcalino, pH acima de 11)", fontes: ["F303"] }, afeta: ["desinf.acidificacao"],
        ajuda: "Acidificado mata mais, mas perde cloro mais rápido: preparar na hora." }),
      f("etapas", "preparo", "Etapas comuns a todos os tratamentos", "etapas", {
        referencia: ilustr([{ tipo: "lavagem", tempo: 10 }, { tipo: "surfactante", conc: 0.1 }, { tipo: "enxague", vezes: 3 }]),
        afeta: ["planta.desinfestacao", "desinf.surfactante", "desinf.etanol"],
        ajuda: "O que muda de um tratamento para outro (agente, % e tempo) fica no nome do tratamento, na tabela de dados.",
        hipoteses: [{ quando: { se: [["ctx.enxagueVezes", "<", 3]] },
          texto: "Menos de três enxágues deixa resíduo de cloro, que oxida e mata o explante.",
          testar: "Comparar a oxidação com dois e com três ou mais enxágues." }] }),
      f("epoca", "ambiente", "Época da coleta", "escolha", {
        opcoes: ["período seco", "período chuvoso"], referencia: { valor: "período seco", fontes: ["F312"] }, afeta: ["planta.planta-matriz"] }),
      f("fluxo", "epi", "Capela de fluxo laminar ligada 15 min antes", "simnao", { fundamental: true,
        referencia: ilustr("sim"), afeta: ["planta.assepsia"] }),
      f("luvas", "epi", "Luvas", "escolha", {
        opcoes: ["luvas borrifadas com etanol 70%", "luvas sem desinfecção", "sem luvas"], referencia: ilustr("luvas borrifadas com etanol 70%"), afeta: ["planta.assepsia"],
        hipoteses: [{ quando: { se: [["ctx.luvas", "in", ["luvas sem desinfecção", "sem luvas"]]] },
          texto: "Mãos e luvas sem desinfecção são fonte de contaminação que aparece em todos os tratamentos.",
          testar: "Contaminação de frascos manipulados com e sem desinfecção das luvas." }] }),
      f("mascara", "epi", "Máscara durante a manipulação", "simnao", { referencia: ilustr("sim"), afeta: ["planta.assepsia"] })
    ],

    /* ------------------------------------------------------------------ */
    micropropagacao: [
      f("explante", "material", "Tipo de explante", "escolha", { fundamental: true,
        opcoes: ["segmento nodal", "ápice caulinar", "gema axilar", "base de broto", "outro"], referencia: { valor: "segmento nodal", fontes: ["F308"] }, afeta: ["planta.explante"] }),
      f("subcultivo", "material", "Subcultivo atual", "numero", { unidade: "nº", referencia: ilustr(3), afeta: ["planta.somaclonal", "micro.subcultivos"],
        hipoteses: [{ quando: { se: [["ctx.subcultivo", ">=", 8]] },
          texto: "Depois de muitos subcultivos, cresce o risco de variação somaclonal e de perda de vigor.",
          testar: "Conferir a fidelidade clonal de brotos deste subcultivo." }] }),
      f("diasSubcultivo", "material", "Dias desde o último subcultivo", "numero", { unidade: "dias", referencia: { valor: 30, fontes: ["F308"] }, afeta: ["micro.taxa-multiplicacao"] }),
      f("enraizado", "material", "Brotos enraizados antes da aclimatização", "escolha", { opcoes: ["sim", "não"], referencia: { valor: "sim", fontes: ["F135"] }, afeta: ["planta.enraizamento", "planta.aclimatizacao"] }),
      f("frasco", "ferramentas", "Frasco de cultivo", "escolha", { opcoes: ["frasco de vidro", "pote plástico", "tubo de ensaio"], referencia: { valor: "frasco de vidro", fontes: ["F307"] }, afeta: ["planta.troca-gasosa"] }),
      f("vedacao", "ferramentas", "Vedação do frasco", "escolha", { fundamental: true, opcoes: ["vedado", "com filtro ou ventilado"], referencia: { valor: "com filtro ou ventilado", fontes: ["F120", "F121", "F219", "F312"] }, afeta: ["planta.troca-gasosa", "planta.hiperidricidade"] }),
      f("esterilFerramentas", "ferramentas", "Esterilização das ferramentas entre frascos", "escolha", {
        opcoes: ["esterilizador de esferas de vidro", "flambagem após etanol", "só etanol 70%"], referencia: { valor: "esterilizador de esferas de vidro", fontes: ["F310"] }, afeta: ["planta.assepsia"],
        hipoteses: [{ quando: { se: [["ctx.esterilFerramentas", "=", "só etanol 70%"]] },
          texto: "Só etanol 70% no bisturi pode espalhar contaminação de um frasco para os outros do lote.",
          testar: "Contaminação por frasco com esterilização a calor entre frascos." }] }),
      f("tamanhoExplante", "preparo", "Tamanho do explante", "numero", { unidade: "mm", referencia: { valor: 10, fontes: ["F314", "F307"] }, afeta: ["planta.explante"] }),
      f("luz", "ambiente", "Intensidade de luz", "numero", { unidade: "µmol m⁻² s⁻¹", referencia: { faixa: "micro.luz" }, afeta: ["planta.luz"] }),
      f("fotoperiodo", "ambiente", "Fotoperíodo", "numero", { unidade: "h de luz", referencia: { valor: 16, fontes: ["F127", "F307", "F308"] }, afeta: ["planta.luz"] }),
      f("tipoLuz", "ambiente", "Tipo de lâmpada", "escolha", { opcoes: ["fluorescente branca", "LED branco", "LED vermelho e azul"], referencia: { valor: "fluorescente branca", fontes: ["F307", "F309"] }, afeta: ["planta.luz"] }),
      f("temperaturaSala", "ambiente", "Temperatura da sala de crescimento", "numero", { unidade: "°C", referencia: { valor: 25, fontes: ["F308"] }, afeta: ["micro.taxa-multiplicacao"] }),
      f("fluxo", "epi", "Capela de fluxo laminar ligada 15 min antes", "simnao", { referencia: ilustr("sim"), afeta: ["planta.assepsia"] }),
      f("luvas", "epi", "Luvas", "escolha", { opcoes: ["luvas borrifadas com etanol 70%", "luvas sem desinfecção", "sem luvas"], referencia: ilustr("luvas borrifadas com etanol 70%"), afeta: ["planta.assepsia"] })
    ],

    /* ------------------------------------------------------------------ */
    etanol: [
      f("linhagem", "material", "Linhagem da levedura", "texto", { fundamental: true, referencia: { valor: "PE-2", fontes: ["F189", "F238"] }, afeta: ["etanol.linhagem"], ajuda: "Ex.: PE-2, CAT-1, fermento de panificação." }),
      f("viabilidade", "material", "Viabilidade do fermento no início", "numero", { unidade: "%", referencia: ilustr(90), afeta: ["etanol.linhagem", "etanol.estresse"],
        hipoteses: [{ quando: { se: [["ctx.viabilidade", "<", 70]] },
          texto: "Fermento com viabilidade baixa demora a consumir o açúcar e deixa espaço para bactérias.",
          testar: "Repetir com fermento de viabilidade acima de 85% (azul de metileno)." }] }),
      f("reciclo", "material", "Fermento reciclado de outra batelada", "simnao", { referencia: { valor: "sim", fontes: ["F238", "F189"] }, afeta: ["etanol.tratamento-acido", "etanol.contaminacao"] }),
      f("aeracao", "ferramentas", "Aeração", "escolha", { opcoes: ["sem aeração", "aerado"], referencia: ilustr("sem aeração") }),
      f("recipiente", "ferramentas", "Recipiente", "escolha", { opcoes: ["frasco agitado", "dorna aberta", "biorreator"], referencia: { valor: "frasco agitado", fontes: ["F315"] } }),
      f("etapas", "preparo", "Preparo do fermento e do mosto", "etapas", {
        referencia: { valor: [{ tipo: "tratamento-acido", conc: 2.2, tempo: 1 }], fontes: ["F238", "F183"] }, afeta: ["etanol.tratamento-acido"],
        hipoteses: [{ quando: { se: [["ctx.reciclo", "=", "sim"]], nao: [["ctx.tratamentoAcido", "=", true]] },
          texto: "Fermento reciclado sem tratamento ácido leva as bactérias da batelada anterior.",
          testar: "Contagem de bactérias no fermento antes e depois do tratamento ácido." }] }),
      f("temperatura", "ambiente", "Temperatura da dorna", "numero", { fundamental: true, unidade: "°C", referencia: { faixa: "etanol.temperatura" }, afeta: ["amb.temperatura-levedura"], ajuda: "Média ou máxima durante a fermentação." }),
      f("bacterias", "ambiente", "Bactérias contaminantes", "numero", { unidade: "UFC/mL", referencia: { faixa: "etanol.bacterias" }, afeta: ["etanol.contaminacao"], ajuda: "Contagem no mosto ou no fermento, se houver." }),
      f("phMosto", "ambiente", "pH do mosto no início", "numero", { unidade: "pH", referencia: { valor: 4.8, fontes: ["F315"] }, afeta: ["etanol.contaminacao"] }),
      f("limpeza", "epi", "Limpeza da dorna entre bateladas", "escolha", { opcoes: ["vapor ou soda e enxágue", "só água", "nenhuma"], referencia: ilustr("vapor ou soda e enxágue"), afeta: ["etanol.contaminacao"],
        hipoteses: [{ quando: { se: [["ctx.limpeza", "in", ["só água", "nenhuma"]]] },
          texto: "Dorna sem sanitização mantém biofilme de bactérias láticas que voltam a cada batelada.",
          testar: "Contagem de bactérias logo depois de encher a dorna limpa e a não limpa." }] }),
      f("epiAcido", "epi", "Luvas e óculos no tratamento ácido", "simnao", { referencia: ilustr("sim"), ajuda: "Segurança de quem manipula o ácido; não muda o resultado." })
    ],

    /* ------------------------------------------------------------------ */
    cim: [
      f("agente", "material", "Agente ou composto testado", "texto", { fundamental: true, referencia: { valor: "gentamicina", fontes: ["F305"] }, afeta: ["cim.valor"], ajuda: "Ex.: ampicilina, gentamicina, extrato de própolis." }),
      f("cepaReferencia", "material", "Cepa de referência no mesmo ensaio", "escolha", { opcoes: ["incluída (ATCC)", "não incluída"], referencia: { valor: "incluída (ATCC)", fontes: ["F99", "F274"] }, afeta: ["cim.qualidade", "cim.validade"],
        hipoteses: [{ quando: { se: [["ctx.cepaReferencia", "=", "não incluída"]] },
          texto: "Sem cepa de referência não dá para separar uma CIM alta do isolado de um erro do ensaio.",
          testar: "Repetir com a cepa de referência na mesma placa." }] }),
      f("idadeCultura", "material", "Idade da cultura usada no inóculo", "numero", { unidade: "h", referencia: { valor: 20, fontes: ["F317"] }, afeta: ["cim.inoculo"] }),
      f("inoculo", "preparo", "Inóculo no poço", "numero", { fundamental: true, unidade: "UFC/mL", referencia: { faixa: "cim.inoculo" }, afeta: ["cim.inoculo"], ajuda: "O padrão é cerca de 5 × 10⁵ UFC/mL." }),
      f("mcfarland", "preparo", "Como o inóculo foi padronizado", "escolha", { opcoes: ["densitômetro", "comparação visual com 0,5 McFarland", "sem padronização"], referencia: { valor: "densitômetro", fontes: ["F317"] }, afeta: ["cim.inoculo", "cim.reprodutibilidade"] }),
      f("tempoInocular", "preparo", "Tempo entre padronizar e inocular", "numero", { unidade: "min", referencia: { valor: 15, fontes: ["F317"] }, afeta: ["cim.inoculo"],
        hipoteses: [{ quando: { se: [["ctx.tempoInocular", ">", 30]] },
          texto: "Inóculo parado por muito tempo cresce, e o poço recebe mais células que o planejado.",
          testar: "Contar o inóculo em placa no momento de inocular." }] }),
      f("dmso", "preparo", "DMSO no poço", "numero", { unidade: "% v/v", referencia: { faixa: "cim.dmso" }, afeta: ["cim.solvente"], ajuda: "Se o composto foi dissolvido em DMSO." }),
      f("placa", "ferramentas", "Placa de 96 poços", "escolha", { opcoes: ["fundo em U", "fundo chato"], referencia: ilustr("fundo em U"), afeta: ["cim.microdiluicao"] }),
      f("pipeta", "ferramentas", "Pipetas", "escolha", { opcoes: ["calibradas", "sem calibração recente"], referencia: ilustr("calibradas"), afeta: ["cim.reprodutibilidade"],
        hipoteses: [{ quando: { se: [["ctx.pipeta", "=", "sem calibração recente"]] },
          texto: "Erro de volume na diluição seriada desloca a CIM em um poço ou mais.",
          testar: "Conferir a calibração e repetir a diluição em triplicata." }] }),
      f("leitura", "ferramentas", "Leitura do crescimento", "escolha", { opcoes: ["visual", "leitor de placas", "resazurina"], referencia: { valor: "visual", fontes: ["F318"] }, afeta: ["cim.valor", "cim.resazurina"] }),
      f("tempo", "ambiente", "Tempo de incubação", "numero", { fundamental: true, unidade: "h", referencia: { faixa: "cim.tempo" }, afeta: ["cim.condicoes"] }),
      f("temperatura", "ambiente", "Temperatura de incubação", "numero", { fundamental: true, unidade: "°C", referencia: { faixa: "cim.temperatura" }, afeta: ["cim.condicoes"] }),
      f("atmosfera", "ambiente", "Atmosfera de incubação", "escolha", { opcoes: ["ar ambiente", "5% CO₂"], referencia: { valor: "ar ambiente", fontes: ["F100"] }, afeta: ["cim.condicoes"] }),
      f("cabine", "epi", "Cabine de segurança biológica", "simnao", { referencia: ilustr("sim"), afeta: ["cim.qualidade"], ajuda: "Protege quem manipula e evita contaminar os poços de esterilidade." })
    ]
  };

  BioInsight.CONTEXTO_NAO_SEI = NAO_SEI;
  BioInsight.CONTEXTO_NAO_SE_APLICA = "não se aplica";
  BioInsight.VERSAO_CONTEXTO = "2026-12-c";
})();

if (typeof module !== "undefined" && module.exports) module.exports = BioInsight.FATORES;
