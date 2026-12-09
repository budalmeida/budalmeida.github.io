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
    }
  };
})();
