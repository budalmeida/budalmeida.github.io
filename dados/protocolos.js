/* BioInsight — protocolos prontos e guia de dados da pesquisa de protocolo.

   PROTOCOLOS[proc]:
     partida   tratamento de partida (com fonte): entra em todos os desenhos, como controle comum;
     desenhos  ensaios tirados dos POPs (dados/pops.js): cada um gera, a partir do de partida, os
               tratamentos a comparar. gerar(b) recebe a especificação do de partida
               ({ etanol, agente, tween, agitacao, enxagues, material }, ver js/protocolos.js) e
               devolve as dos tratamentos. Número sem fonte fica marcado em "ilustrativo".
   GUIA_DADOS[proc]: o que anotar, como montar o ensaio e como o app analisa (etapa Dados). */

var BioInsight = window.BioInsight || {};

(function () {
  var copia = function (b, mudar) { var c = JSON.parse(JSON.stringify(b)); for (var k in mudar) c[k] = mudar[k]; return c; };
  var agente = function (b, mudar) { var c = copia(b, {}); for (var k in mudar) c.agente[k] = mudar[k]; return c; };
  var ETANOL = { conc: 70, min: 1 };
  // série em dobro: [topo, topo/2, topo/4, ...] com n valores
  var serie = function (topo, n) { var s = []; for (var i = 0; i < n; i++) s.push(topo / Math.pow(2, i)); return s; };
  var bap = function (d) { return "BAP " + String(Math.round(d * 1000) / 1000).replace(".", ",") + " mg/L"; };

  BioInsight.PROTOCOLOS = {
    desinfestacao: {
      partida: { texto: "NaOCl 1% 20 min", fontes: ["F291", "F51"],
        nota: "1% de cloro ativo fica na faixa usual de 0,5 a 1,5%; 20 min é o meio da série de 10 a 30 min do POP de tempo." },
      desenhos: [
        { id: "tempo", titulo: "Tempo de imersão", compara: "o mesmo agente e a mesma concentração em três tempos",
          pop: "desinfestacao.tempo", fontes: ["F51"],
          gerar: function (b) { return [10, 20, 30].map(function (t) { return agente(b, { min: t }); }); } },
        { id: "concentracao", titulo: "Concentração do agente", compara: "três concentrações na faixa usual, no mesmo tempo",
          pop: "desinfestacao.tempo", fontes: ["F291", "F51"],
          gerar: function (b) { return [0.5, 1, 1.5].map(function (c) { return agente(b, { conc: c }); }); } },
        { id: "agitacao", titulo: "Com e sem agitação", compara: "o de partida, sob a agitação do Contexto (agitador magnético), contra o mesmo parado",
          pop: "desinfestacao.agitar", fontes: ["F295"],
          gerar: function (b) { return [b, copia(b, { agitacao: "sem" })]; } },
        { id: "etanol-brando", titulo: "Etanol antes e cloro mais brando", compara: "etanol 70% por 1 min e depois o agente com metade da concentração, contra o de partida",
          pop: "desinfestacao.suavizar", fontes: ["F52", "F292", "F293", "F291"],
          gerar: function (b) { return [agente(copia(b, { etanol: ETANOL }), { conc: b.agente.conc ? b.agente.conc / 2 : null }), b]; } },
        { id: "agente-alternativo", titulo: "Agente alternativo", compara: "a sequência etanol, agente e Tween 20, e a mesma com dicloroisocianurato de sódio (NaDCC), contra o de partida",
          pop: "desinfestacao.agente-alternativo", fontes: ["F52", "F292", "F293"],
          ilustrativo: "A concentração do NaDCC não tem fonte no app: confira no rótulo e escreva no nome.",
          gerar: function (b) {
            var seq = copia(b, { etanol: ETANOL, tween: true });
            return [seq, copia(seq, { agente: { id: "nadcc", conc: null, min: b.agente.min } }), b];
          } }
      ]
    },

    /* Multiplicação: o de partida é a dose de BAP; os tratamentos são nomes que o analisador já lê
       (a dose é o primeiro número do nome; o que vem depois de " · " ou " + " é o que muda). */
    micropropagacao: {
      partida: { texto: "BAP 1 mg/L", fontes: ["F56", "F58"],
        nota: "1 mg/L de BAP fica na faixa usual de 0,5 a 2 mg/L; acima de 1 mg/L a hiperidricidade costuma crescer." },
      ler: function (texto) { var m = String(texto || "").match(/bap\D{0,3}(\d+(?:[.,]\d+)?)/i); return m ? { dose: parseFloat(m[1].replace(",", ".")) } : null; },
      desenhos: [
        { id: "refinar-dose", titulo: "Doses perto da de partida", compara: "a dose de partida, uma um pouco abaixo e uma um pouco acima, na faixa usual",
          pop: "micropropagacao.refinar-dose", fontes: ["F212", "F56"],
          gerar: function (b) { return [Math.max(0.25, b.dose - 0.5), b.dose, b.dose + 0.5].map(bap); } },
        { id: "ampliar-faixa", titulo: "Faixa ampla com controle", compara: "um controle sem citocinina, a dose de partida e o dobro dela",
          pop: "micropropagacao.ampliar-faixa", fontes: ["F214", "F56"],
          gerar: function (b) { return ["BAP 0 mg/L (controle sem citocinina)", bap(b.dose), bap(2 * b.dose)]; } },
        { id: "ga3", titulo: "GA3 junto com o BAP", compara: "a dose de partida com e sem GA3 a 0,1 mg/L",
          pop: "micropropagacao.ga3", fontes: ["F216"],
          gerar: function (b) { return [bap(b.dose), bap(b.dose) + " + GA3 0,1 mg/L"]; } },
        { id: "troca-gasosa", titulo: "Tampa ventilada", compara: "tampa vedada contra tampa com membrana de troca gasosa, na dose de partida",
          pop: "micropropagacao.troca-gasosa", fontes: ["F218", "F120"],
          gerar: function (b) { return [bap(b.dose), bap(b.dose) + " · tampa ventilada"]; } },
        { id: "gelificante", titulo: "Meio mais firme ou com menos amônio", compara: "o meio atual, um com mais ágar e um com nitrato de amônio reduzido",
          pop: "micropropagacao.gelificante", fontes: ["F221", "F57"],
          ilustrativo: "8 g/L de ágar segue o exemplo do POP (de 0,4% para 0,8%).",
          gerar: function (b) { return [bap(b.dose), bap(b.dose) + " · ágar 8 g/L", bap(b.dose) + " · NH4NO3 reduzido"]; } },
        { id: "trocar-citocinina", titulo: "Outra citocinina", compara: "BAP na dose de partida, meta-topolina e TDZ em dose baixa",
          pop: "micropropagacao.trocar-citocinina", fontes: ["F212", "F214"],
          ilustrativo: "As doses de meta-topolina (2 µM) e TDZ (0,005 mg/L) são exemplos abaixo dos limites das fontes (5 µM e 0,01 mg/L).",
          gerar: function (b) { return [bap(b.dose), "Meta-topolina 2 µM", "TDZ 0,005 mg/L"]; } }
      ]
    },

    /* CIM: a placa é uma série de diluições, não uma lista de tratamentos. Os desenhos geram as
       concentrações (números); juntos, viram uma série só na coluna Concentração. */
    cim: {
      tipo: "concentracoes", sempre: true, unidade: "µg/mL",
      textos: { titulo: "Como montar a placa", montar: "Eu escrevo as concentrações", notaMontar: "Você escreve as concentrações na etapa Dados e marca + ou − em cada réplica; lá há um guia do que anotar.",
        linha: "concentração", linhas: "concentrações", falta: "Falta ler a placa: + ou − em cada réplica e nos dois controles." },
      partida: { texto: "64", rotulo: "Concentração mais alta (µg/mL)", dica: "a série desce em dobro a partir dela", fontes: ["F169", "F100"],
        nota: "Diluições em dobro a partir da mais alta, com controle de crescimento (sem composto) e de esterilidade (sem inóculo) em toda placa. 64 µg/mL é o topo do exemplo (ilustrativo): para outro composto, escreva a concentração mais alta que ele pede." },
      ler: function (texto) { var m = String(texto || "").match(/(\d+(?:[.,]\d+)?)/); var v = m ? parseFloat(m[1].replace(",", ".")) : NaN; return v > 0 ? { topo: v } : null; },
      desenhos: [
        { id: "serie", titulo: "Série padrão", compara: "8 concentrações em dobro a partir da mais alta",
          pop: "cim.condicoes", fontes: ["F169", "F100"],
          gerar: function (b) { return serie(b.topo, 8); } },
        { id: "ampliar-acima", titulo: "Faixa ampliada para cima", compara: "a série padrão com duas concentrações a mais acima da mais alta, para quando todos os poços crescem",
          pop: "cim.ampliar-acima", fontes: ["F169"],
          gerar: function (b) { return serie(b.topo * 4, 10); } },
        { id: "ampliar-abaixo", titulo: "Faixa ampliada para baixo", compara: "a série padrão com duas concentrações a mais abaixo, para quando nenhum poço cresce",
          pop: "cim.ampliar-abaixo", fontes: ["F169"],
          gerar: function (b) { return serie(b.topo, 10); } },
        { id: "resazurina", titulo: "Leitura com resazurina", compara: "a série padrão lida pela turbidez e pela resazurina",
          pop: "cim.resazurina", fontes: ["F305"],
          ilustrativo: "A resazurina não muda a tabela: leia os mesmos poços dos dois jeitos e anote em Contexto (Leitura do crescimento).",
          gerar: function (b) { return serie(b.topo, 8); } }
      ]
    },

    /* Etanol: cada condição é uma batelada (uma curva, uma análise). Os desenhos dizem que bateladas
       rodar; o que vai para a tabela é o plano de coleta (os tempos). */
    etanol: {
      tipo: "bateladas", sempre: true,
      textos: { titulo: "Como planejar as bateladas", montar: "Eu planejo as bateladas", notaMontar: "Você escreve os tempos e as leituras de açúcar e etanol na etapa Dados; lá há um guia do que anotar.",
        linha: "tempo de coleta", linhas: "tempos de coleta", falta: "Falta anotar açúcar e etanol em cada leitura, uma batelada por análise.",
        levar: "Levar o plano para a etapa Dados ({n} tempos de coleta)" },
      partida: { texto: "0, 2, 4, 6, 8, 10, 12, 13, 14, 15, 16", rotulo: "Plano de coleta (h)", dica: "os tempos em que se lê açúcar e etanol, iguais em todas as bateladas", fontes: ["F188", "F249", "F238"],
        nota: "Plano ilustrativo, como no exemplo: leitura a cada 2 h e, perto do fim previsto, a cada hora (POP de descarga); a batelada acaba quando o etanol fica igual em duas leituras seguidas. Condições de partida das fontes: mosto com 180 a 220 g/L de açúcares, dorna a 30 a 33 °C e fermento reciclado tratado com ácido a pH 2,0 a 2,5. Cada batelada é uma análise: rode, anote e registre no projeto." },
      ler: function (texto) {
        var ts = (String(texto || "").match(/\d+(?:[.,]\d+)?/g) || []).map(function (x) { return parseFloat(x.replace(",", ".")); });
        return ts.length >= 2 ? { tempos: ts } : null;
      },
      desenhos: [
        { id: "temperatura", titulo: "Temperatura da dorna", compara: "três bateladas iguais a 30, 33 e 36 °C",
          pop: "etanol.resfriar", fontes: ["F249", "F250", "F110"],
          gerar: function () { return ["Batelada a 30 °C", "Batelada a 33 °C", "Batelada a 36 °C"]; } },
        { id: "acucar", titulo: "Açúcar inicial do mosto", compara: "o mesmo mosto com 180, 220 e 260 g/L de açúcares",
          pop: "etanol.alimentar", fontes: ["F188", "F187"],
          gerar: function () { return ["Mosto com 180 g/L de açúcares", "Mosto com 220 g/L de açúcares", "Mosto com 260 g/L de açúcares"]; } },
        { id: "nitrogenio", titulo: "Nitrogênio no mosto", compara: "o mesmo mosto e fermento, com e sem nitrogênio assimilável no início",
          pop: "etanol.suplementar-n", fontes: ["F258", "F186"],
          ilustrativo: "200 mg/L de N é a dose de partida do POP (100 a 300 mg/L), a confirmar no ensaio.",
          gerar: function () { return ["Mosto sem suplemento", "Mosto + 200 mg/L de N no início"]; } },
        { id: "tratamento-acido", titulo: "Tratamento ácido do fermento", compara: "fermento reciclado sem e com tratamento ácido (pH 2,0 a 2,5 por 1 a 2 h)",
          pop: "etanol.tratamento-acido", fontes: ["F183", "F238"],
          gerar: function () { return ["Fermento sem tratamento ácido", "Fermento tratado (pH 2,0 a 2,5, 1 a 2 h)"]; } },
        { id: "alimentada", titulo: "Batelada alimentada", compara: "o mosto todo no início contra a alimentação aos poucos",
          pop: "etanol.alimentar", fontes: ["F187", "F33"],
          ilustrativo: "Alimentar em 4 a 6 h é o exemplo do POP.",
          gerar: function () { return ["Batelada simples (mosto todo no início)", "Batelada alimentada em 4 a 6 h"]; } }
      ]
    }
  };

  BioInsight.GUIA_DADOS = {
    desinfestacao: {
      anotar: [
        "Uma linha por tratamento. No nome, o que muda de um tratamento para outro: agente, % e tempo; etanol antes; Tween; agitação; enxágues; e o material, se estiver comparando dois.",
        "Explantes no início de cada tratamento.",
        "Explantes perdidos, cada um numa só categoria: com fungo, com bactéria, ou morto/oxidado. Os aproveitáveis são o resto.",
        "Leia todos os tratamentos no mesmo dia depois da inoculação (o dia vai em Contexto)."
      ],
      montar: [
        "Mude um fator por vez em relação ao tratamento de partida, e mantenha o de partida como controle.",
        "Sorteie explantes da mesma coleta entre os tratamentos.",
        "Se dois fatores mudarem juntos (por exemplo, concentração e tempo), o app avisa que o efeito de cada um não se separa."
      ],
      analisa: [
        "Aproveitáveis em % por tratamento, com intervalo de confiança de 95% (Wilson).",
        "Compara o melhor com o segundo e diz quantos explantes por tratamento separariam os dois.",
        "Exposição ao cloro (% × min) contra fungo, bactéria e morte, e a janela útil entre sobra de fungo e dano ao tecido.",
        "Efeito de cada fator: os pares de tratamentos que só diferem nele (agente, concentração, tempo, etanol antes, Tween, agitação, enxágues, material).",
        "Curadoria: perdas que somam mais que os explantes, tamanho da amostra, faixa da literatura e controle."
      ],
      ainda: "Ainda não entram na análise: leituras em mais de um dia (registre cada leitura como um ensaio no projeto) e oxidação separada da morte."
    },
    micropropagacao: {
      anotar: [
        "Uma linha por tratamento. No nome, a dose de BAP primeiro (ex.: BAP 1 mg/L) e, depois de \" · \" ou \" + \", o que mais muda: GA3, tampa ventilada, ágar, amônio, outra citocinina.",
        "Explantes no início de cada tratamento.",
        "Brotos totais ao fim do subcultivo e, deles, os hiperídricos (vitrificados).",
        "Em Plano de produção: explantes iniciais, meta de mudas, dias por subcultivo e sobrevivência na aclimatização."
      ],
      montar: [
        "Mude uma coisa por vez em relação ao tratamento de partida, e mantenha o de partida como controle.",
        "Repique brotos do mesmo subcultivo e do mesmo tamanho, sorteados entre os tratamentos.",
        "Autoclave todos os meios no mesmo ciclo."
      ],
      analisa: [
        "Taxa de multiplicação: brotos aproveitáveis (totais menos hiperídricos) por explante, com intervalo de confiança.",
        "Entre os tratamentos empatados com o melhor, indica o de menor hiperidricidade.",
        "Diz se a dose escolhida ficou na ponta da faixa testada (o ótimo pode estar fora dela).",
        "Projeta quantos subcultivos levam à meta de mudas e compara com o limite de subcultivos."
      ],
      ainda: "Ainda não entram na análise: enraizamento e aclimatização medidos (só a sobrevivência informada) e fidelidade clonal."
    },
    cim: {
      anotar: [
        "Uma linha por concentração, da mais alta para a mais baixa (diluições em dobro).",
        "Em cada réplica, + se o poço turvou (cresceu) e − se ficou límpido.",
        "Os dois controles de toda placa: crescimento (sem composto, deve turvar) e esterilidade (sem inóculo, deve ficar límpido).",
        "Em Contexto: composto, inóculo, tempo e temperatura de incubação, e se a cepa de referência entrou na corrida."
      ],
      montar: [
        "Padronize o inóculo (0,5 McFarland) e inocule em até 15 a 30 min.",
        "Faça ao menos três réplicas e prepare a diluição seriada com pipetas calibradas.",
        "Se todos os poços crescerem ou nenhum crescer, a CIM está fora da faixa: amplie a série."
      ],
      analisa: [
        "CIM: a menor concentração sem crescimento visível em cada réplica, e a mediana entre as réplicas.",
        "Valida a placa pelos controles e aponta poço pulado (crescimento acima de um poço límpido).",
        "Diz se as réplicas concordam (até uma diluição da mediana) e se a CIM ficou fora da faixa testada.",
        "Com pontos de corte, classifica como sensível, intermediário ou resistente."
      ],
      ainda: "Ainda não entram na análise: tabuleiro de combinação (checkerboard) e CBM. Cada placa é uma análise; a cepa de controle de qualidade é outra placa."
    },
    etanol: {
      anotar: [
        "Uma linha por leitura: tempo (h), açúcares (g/L) e etanol (g/L).",
        "Comece no tempo 0, logo depois de inocular, e leia até o açúcar parar de cair.",
        "Em Escala da usina: volume de mosto por batelada e bateladas por ano.",
        "Em Contexto: linhagem, temperatura da dorna, pH do mosto e se o fermento é reciclado."
      ],
      montar: [
        "Cada condição é uma batelada à parte: mude uma coisa por vez (temperatura, açúcar, nitrogênio, tratamento ácido).",
        "Mesmo fermento e mesmo mosto nas bateladas que se comparam.",
        "Registre cada batelada no projeto para comparar as curvas."
      ],
      analisa: [
        "Rendimento pelo açúcar consumido e eficiência contra o teórico (0,511 g de etanol por g de açúcar).",
        "Produtividade (g/L·h) e tempo para consumir 95% do açúcar (quando descarregar a dorna).",
        "Açúcar residual e fermentação parada (o consumo final cai abaixo de 10% do máximo com açúcar sobrando).",
        "Na escala da usina: quanto etanol cada ponto percentual de eficiência vale por ano."
      ],
      ainda: "Ainda não entram na análise: biomassa, viabilidade do fermento ao longo da batelada e contagem de bactérias (vão em Contexto)."
    }
  };
})();
