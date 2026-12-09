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
    }
  };
})();
