/* BioInsight — esquemas de entrada dos procedimentos.
   Descrevem como coletar os dados: seções do formulário guiado, campos (com unidade,
   sugestão e ajuda) e tabelas editáveis (colunas tipadas, repetições e linhas fixas).
   js/entrada.js converte a tabela no texto que cada analisar() já lê.

   Tipos de célula: numero, inteiro, texto, leitura (+/−) e indet (número ou "indet").
   Tabela: reconhece (regex aplicado à 1ª célula ao colar ou ler texto: "numero",
   "texto" ou expressão), repetivel (colunas de réplica), fixas (linhas com rótulo
   fixo, como controles), regras (entre colunas), minLinhas. */

var BioInsight = window.BioInsight || {};

(function () {
  var num = function (id, rotulo, unidade, extra) { var c = { id: id, rotulo: rotulo, unidade: unidade || "", tipo: "numero" }; for (var k in extra || {}) c[k] = extra[k]; return c; };
  var int = function (id, rotulo, extra) { var c = num(id, rotulo, "", extra); c.tipo = "inteiro"; return c; };
  var txt = function (id, rotulo, extra) { var c = { id: id, rotulo: rotulo, tipo: "texto" }; for (var k in extra || {}) c[k] = extra[k]; return c; };

  BioInsight.ENTRADAS = {
    batelada: {
      serializar: "csv",
      secoes: [{ id: "serie", titulo: "Medidas ao longo do tempo", tabelas: ["serie"] }],
      campos: [],
      tabelas: [{ id: "serie", rotulo: "Amostragens", minLinhas: 6, ajuda: "Uma linha por amostragem. pH e temperatura são opcionais.",
        // limites físicos como aviso: quem recusa e explica (ex.: mg/L sob cabeçalho g/L) é a curadoria
        colunas: [num("tempo_h", "Tempo", "h", { min: 0, obrigatorio: true }), num("biomassa_g_L", "Biomassa", "g/L", { min: 0, faixa: [0, 250], obrigatorio: true }),
          num("substrato_g_L", "Substrato", "g/L", { min: 0, faixa: [0, 600], obrigatorio: true }), num("pH", "pH", "", { min: 0, max: 14, opcional: true }),
          num("temperatura_C", "Temperatura", "°C", { min: -5, max: 100, opcional: true })] }]
    },

    meio: {
      secoes: [{ id: "receita", titulo: "Receita do meio", tabelas: ["ingredientes"] }, { id: "premissas", titulo: "Premissas (opcional)", campos: ["yxs"], aberta: false }],
      campos: [num("yxs", "Rendimento em biomassa (Yx/s)", "g/g", { padrao: "0,5", min: 0, max: 1.2, opcional: true, ajuda: "Em branco: 0,5 g/g, comum para açúcar em cultivo aeróbio." })],
      tabelas: [{ id: "ingredientes", rotulo: "Ingredientes", minLinhas: 2, ajuda: "Nome como na ficha do lote (ex.: glicose, (NH4)2SO4, KH2PO4, MgSO4·7H2O, extrato de levedura).",
        colunas: [txt("ingrediente", "Ingrediente", { obrigatorio: true }), num("conc", "Concentração", "g/L", { min: 0, max: 600, obrigatorio: true })] }]
    },

    ufc: {
      secoes: [{ id: "placas", titulo: "Placas contadas", tabelas: ["placas", "controle"] }, { id: "spec", titulo: "Especificação", campos: ["especificacao"] }],
      campos: [num("especificacao", "Especificação mínima", "UFC/mL", { padrao: "1e9", min: 0, opcional: true, ajuda: "Do registro do produto ou da norma vigente. Em branco: 1 × 10⁹." })],
      tabelas: [
        { id: "placas", rotulo: "Placas", reconhece: "numero", minLinhas: 2, ajuda: "Diluição como expoente (−6) ou fator (1e-6). Uma linha por placa, réplicas em linhas separadas.",
          gerador: { rotulo: "Gerar diluições", tipo: "expoentes" },
          colunas: [num("diluicao", "Diluição", "10^x", { obrigatorio: true, max: 1 }), num("volume", "Volume plaqueado", "mL", { min: 0.001, max: 10, obrigatorio: true, padrao: "0,1" }),
            int("colonias", "Colônias", { min: 0, faixa: [30, 300], obrigatorio: true })] },
        { id: "controle", rotulo: "Controle negativo", reconhece: "^(controle|branco|negativo)", fixas: [{ rotulo: "controle" }],
          colunas: [txt("rotulo", "Placa", { fixo: true }), num("volume", "Volume", "mL", { min: 0, max: 10 }), int("colonias", "Colônias", { min: 0, faixa: [0, 0] })] }
      ]
    },

    enzima: {
      secoes: [{ id: "pontos", titulo: "Velocidade inicial por substrato", tabelas: ["pontos"] }, { id: "unidades", titulo: "Unidades", campos: ["unidadeS", "unidadeV"], aberta: false }],
      campos: [{ id: "unidadeS", rotulo: "Unidade do substrato", tipo: "escolha", opcoes: ["mmol/L", "µmol/L", "g/L"], padrao: "mmol/L", texto: true },
        { id: "unidadeV", rotulo: "Unidade da velocidade", tipo: "escolha", opcoes: ["µmol/min", "U/mL", "mmol/L·min"], padrao: "µmol/min", texto: true }],
      tabelas: [{ id: "pontos", rotulo: "Pontos", minLinhas: 5, ajuda: "Ideal: de 0,2 a 10 vezes o Km esperado, em duplicata.",
        colunas: [num("s", "Substrato", "{unidadeS}", { min: 0, obrigatorio: true }), num("v", "Velocidade inicial", "{unidadeV}", { min: 0, obrigatorio: true })] }]
    },

    crescimento: {
      secoes: [{ id: "leituras", titulo: "Leituras de DO", tabelas: ["leituras"] }, { id: "equipamento", titulo: "Equipamento (opcional)", campos: ["limiteLinear"], aberta: false }],
      campos: [num("limiteLinear", "Limite da faixa linear de DO", "", { padrao: "0,8", min: 0, opcional: true })],
      tabelas: [{ id: "leituras", rotulo: "Leituras", minLinhas: 6, ajuda: "Tempo crescente; DO já multiplicada pela diluição, se houver.",
        colunas: [num("t", "Tempo", "h", { min: 0, obrigatorio: true }), num("do", "Densidade óptica", "", { min: 0, faixa: [0.02, 0.8], obrigatorio: true })] }]
    },

    desinfestacao: {
      secoes: [{ id: "tratamentos", titulo: "Tratamentos e perdas", tabelas: ["tratamentos"] }, { id: "meta", titulo: "Meta", campos: ["meta"] }],
      campos: [int("meta", "Explantes limpos desejados", { padrao: "100", min: 1, opcional: true })],
      tabelas: [{ id: "tratamentos", rotulo: "Tratamentos", minLinhas: 2, ajuda: "Cada explante perdido entra em uma só categoria.",
        regras: [{ tipo: "somaMenorOuIgual", partes: ["fungo", "bacteria", "mortos"], total: "n", msg: "As perdas somam mais que os explantes." }],
        colunas: [txt("nome", "Tratamento", { obrigatorio: true }), int("n", "Explantes", { min: 1, faixa: [20, 1e6], obrigatorio: true }), int("fungo", "Com fungo", { min: 0 }),
          int("bacteria", "Com bactéria", { min: 0 }), int("mortos", "Mortos ou oxidados", { min: 0 })] }]
    },

    micropropagacao: {
      secoes: [{ id: "tratamentos", titulo: "Brotação por tratamento", tabelas: ["tratamentos"] }, { id: "plano", titulo: "Plano de produção", campos: ["explantes", "meta", "dias", "aclimatizacao"] },
        { id: "limites", titulo: "Limites do laboratório (opcional)", campos: ["limiteHiper", "limiteSub"], aberta: false }],
      campos: [int("explantes", "Explantes iniciais", { padrao: "10", min: 1, opcional: true }), int("meta", "Meta de mudas", { padrao: "10000", min: 1, opcional: true }),
        int("dias", "Dias por subcultivo", { padrao: "30", min: 1, opcional: true }), num("aclimatizacao", "Sobrevivência na aclimatização", "%", { padrao: "80", min: 1, max: 100, opcional: true }),
        num("limiteHiper", "Hiperidricidade máxima", "%", { padrao: "10", min: 0, max: 100, opcional: true }), int("limiteSub", "Subcultivos máximos", { padrao: "8", min: 1, opcional: true })],
      tabelas: [{ id: "tratamentos", rotulo: "Tratamentos", minLinhas: 2, ajuda: "Escreva a dose no nome (ex.: BAP 1,0 mg/L) para o app ler a faixa testada.",
        regras: [{ tipo: "menorOuIgual", a: "h", b: "b", msg: "Hiperídricos não podem passar dos brotos totais." }],
        colunas: [txt("nome", "Tratamento", { obrigatorio: true }), int("n", "Explantes", { min: 1, faixa: [20, 1e6], obrigatorio: true }), int("b", "Brotos totais", { min: 0, obrigatorio: true }), int("h", "Brotos hiperídricos", { min: 0 })] }]
    },

    germinacao: {
      secoes: [{ id: "contagens", titulo: "Contagens acumuladas", tabelas: ["contagens"] }, { id: "lote", titulo: "Lote e padrão", campos: ["sementes", "padrao", "alvo"] }],
      campos: [int("sementes", "Sementes por repetição", { padrao: "50", min: 1, opcional: true }), num("padrao", "Germinação mínima", "%", { padrao: "80", min: 1, max: 100, opcional: true, ajuda: "Conferir o padrão da espécie e da categoria na norma vigente." }),
        num("alvo", "Plantas desejadas por metro", "", { padrao: "12", min: 0, opcional: true })],
      tabelas: [{ id: "contagens", rotulo: "Contagens", minLinhas: 2, ajuda: "Germinadas acumuladas (nunca diminuem) em cada repetição.",
        colunas: [num("dia", "Dia", "", { min: 0, obrigatorio: true })], repetivel: { rotulo: "Repetição", abrev: "R", tipo: "inteiro", inicial: 4, min: 1, max: 8 } }]
    },

    viabilidade: {
      secoes: [{ id: "quadrantes", titulo: "Contagem na câmara", tabelas: ["quadrantes"] }, { id: "semeadura", titulo: "Suspensão e semeadura", campos: ["diluicao", "volume", "densidade", "area"] },
        { id: "criterio", titulo: "Critério (opcional)", campos: ["viabilidade"], aberta: false }],
      campos: [num("diluicao", "Fator de diluição total", "×", { padrao: "2", min: 1, opcional: true, ajuda: "Tripano 1:1 = 2." }), num("volume", "Volume da suspensão", "mL", { padrao: "10", min: 0, opcional: true }),
        num("densidade", "Densidade alvo", "células/cm²", { padrao: "10000", min: 1, opcional: true }), num("area", "Área do frasco", "cm²", { padrao: "75", min: 1, opcional: true }),
        num("viabilidade", "Viabilidade mínima", "%", { padrao: "90", min: 1, max: 100, opcional: true })],
      tabelas: [{ id: "quadrantes", rotulo: "Quadrantes grandes", minLinhas: 2,
        colunas: [txt("q", "Quadrante", { obrigatorio: true }), int("vivas", "Vivas (não coradas)", { min: 0, faixa: [20, 150], obrigatorio: true }), int("mortas", "Mortas (azuis)", { min: 0 })] }]
    },

    duplicacao: {
      secoes: [{ id: "passagens", titulo: "Passagens", tabelas: ["passagens"] }, { id: "plano", titulo: "Plano de expansão", campos: ["alvo"] }, { id: "limite", titulo: "Critério (opcional)", campos: ["fator"], aberta: false }],
      campos: [num("alvo", "Células necessárias", "", { padrao: "1e8", min: 1, opcional: true }), num("fator", "Desaceleração que marca o limite", "×", { padrao: "1,5", min: 1, opcional: true })],
      tabelas: [{ id: "passagens", rotulo: "Passagens", minLinhas: 3,
        colunas: [int("p", "Passagem", { min: 0, obrigatorio: true }), num("s", "Células semeadas", "", { min: 1, obrigatorio: true }), num("c", "Células colhidas", "", { min: 1, obrigatorio: true }), num("h", "Horas em cultura", "h", { min: 1, obrigatorio: true })] }]
    },

    acidos: {
      secoes: [{ id: "leituras", titulo: "Leituras do espectrofotômetro", tabelas: ["amostras"] }, { id: "reacao", titulo: "Amostra e reação", campos: ["tipo", "diluicao", "massa"] }],
      campos: [{ id: "tipo", rotulo: "Ácido nucleico", tipo: "escolha", opcoes: ["DNA", "RNA"], padrao: "DNA", texto: true },
        num("diluicao", "Fator de diluição", "×", { padrao: "1", min: 1, opcional: true }), num("massa", "Massa por reação", "ng", { padrao: "50", min: 0, opcional: true })],
      tabelas: [{ id: "amostras", rotulo: "Amostras", minLinhas: 1,
        colunas: [txt("nome", "Amostra", { obrigatorio: true }), num("a260", "A260", "", { min: 0, faixa: [0.1, 1.5], obrigatorio: true }), num("a280", "A280", "", { min: 0, obrigatorio: true }), num("a230", "A230", "", { min: 0, opcional: true })] }]
    },

    qpcr: {
      secoes: [{ id: "curva", titulo: "Curva padrão", tabelas: ["padroes"] }, { id: "controles", titulo: "Controle sem template (NTC)", tabelas: ["ntc"] },
        { id: "amostras", titulo: "Amostras", tabelas: ["amostras"] }, { id: "criterios", titulo: "Critérios de aceite (opcional)", campos: ["eMin", "eMax", "r2Min", "sdMax"], aberta: false }],
      campos: [num("eMin", "Eficiência mínima", "%", { padrao: "90", opcional: true }), num("eMax", "Eficiência máxima", "%", { padrao: "110", opcional: true }),
        num("r2Min", "R² mínimo", "", { padrao: "0,98", min: 0, max: 1, opcional: true }), num("sdMax", "Desvio máximo entre réplicas", "ciclos", { padrao: "0,3", min: 0, opcional: true })],
      tabelas: [
        { id: "padroes", rotulo: "Padrões", reconhece: "numero", minLinhas: 4, ajuda: "Ct de cada réplica; escreva \"indet\" quando não houve sinal.",
          gerador: { rotulo: "Gerar série de 10×", tipo: "decimal" },
          colunas: [num("q", "Quantidade", "cópias ou ng", { min: 0, obrigatorio: true })], repetivel: { rotulo: "Réplica", abrev: "R", tipo: "indet", inicial: 3, min: 1, max: 6 } },
        { id: "ntc", rotulo: "NTC", reconhece: "^(ntc|branco|controle negativo|sem template)", fixas: [{ rotulo: "NTC" }],
          colunas: [txt("rotulo", "Poço", { fixo: true })], repetivel: { compartilha: "padroes" } },
        { id: "amostras", rotulo: "Amostras", reconhece: "texto",
          colunas: [txt("nome", "Amostra", { obrigatorio: true })], repetivel: { compartilha: "padroes" } }
      ]
    },

    cim: {
      secoes: [{ id: "placa", titulo: "Leituras da placa", tabelas: ["concentracoes", "controles"] }, { id: "ensaio", titulo: "Unidade", campos: ["unidade"] },
        { id: "corte", titulo: "Pontos de corte e referência (opcional)", campos: ["s", "r", "referencia"], aberta: false }],
      campos: [{ id: "unidade", rotulo: "Unidade", tipo: "escolha", opcoes: ["µg/mL", "mg/L", "%"], padrao: "µg/mL", texto: true },
        num("s", "Ponto de corte sensível (≤)", "{unidade}", { min: 0, opcional: true, ajuda: "Do comitê vigente (BrCAST/EUCAST/CLSI). Em branco: a CIM só compara compostos." }),
        num("r", "Ponto de corte resistente (>)", "{unidade}", { min: 0, opcional: true }),
        num("referencia", "CIM do composto de referência", "{unidade}", { min: 0, opcional: true })],
      tabelas: [
        { id: "concentracoes", rotulo: "Concentrações", reconhece: "numero", minLinhas: 4, ajuda: "Clique na célula para alternar: vazio → + (turvo) → − (límpido).",
          gerador: { rotulo: "Gerar diluição seriada", tipo: "dobro" },
          colunas: [num("c", "Concentração", "{unidade}", { min: 0, obrigatorio: true })], repetivel: { rotulo: "Réplica", abrev: "R", tipo: "leitura", inicial: 3, min: 1, max: 8 } },
        { id: "controles", rotulo: "Controles", reconhece: "^(controle|cresc|ester)", fixas: [{ rotulo: "controle de crescimento", esperado: "+", casa: "cresc" }, { rotulo: "controle de esterilidade", esperado: "-", casa: "ester" }],
          colunas: [txt("rotulo", "Controle", { fixo: true })], repetivel: { compartilha: "concentracoes" } }
      ]
    },

    etanol: {
      secoes: [{ id: "serie", titulo: "Açúcar e etanol ao longo do tempo", tabelas: ["serie"] }, { id: "usina", titulo: "Escala da usina", campos: ["volume", "bateladas"] }, { id: "criterio", titulo: "Critério (opcional)", campos: ["residual"], aberta: false }],
      campos: [num("volume", "Mosto por batelada", "m³", { padrao: "100", min: 0, opcional: true }), int("bateladas", "Bateladas por ano", { padrao: "300", min: 1, opcional: true }),
        num("residual", "Açúcar residual máximo", "g/L", { padrao: "2", min: 0, opcional: true })],
      tabelas: [{ id: "serie", rotulo: "Amostragens", minLinhas: 4,
        colunas: [num("t", "Tempo", "h", { min: 0, obrigatorio: true }), num("acucar", "Açúcares", "g/L", { min: 0, max: 400, obrigatorio: true }), num("etanol", "Etanol", "g/L", { min: 0, max: 200, obrigatorio: true })] }]
    },

    bradford: {
      secoes: [{ id: "curva", titulo: "Curva padrão (BSA)", tabelas: ["padroes"] }, { id: "amostras", titulo: "Amostras", tabelas: ["amostras"] }],
      campos: [],
      tabelas: [
        { id: "padroes", rotulo: "Padrões", reconhece: "numero", minLinhas: 4,
          colunas: [num("c", "Proteína", "µg/mL", { min: 0, obrigatorio: true }), num("abs", "Absorbância", "", { min: 0, obrigatorio: true })] },
        { id: "amostras", rotulo: "Amostras", reconhece: "texto",
          colunas: [txt("nome", "Amostra", { obrigatorio: true }), num("abs", "Absorbância", "", { min: 0, obrigatorio: true }), num("d", "Diluição", "×", { min: 1, padrao: "1", opcional: true })] }
      ]
    }
  };
})();
