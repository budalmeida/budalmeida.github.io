/* BioInsight — grafo de fundamentação.
   Liga procedimentos, conceitos (com o campo do conhecimento de cada um) e fontes.
   É montado a partir das fichas (dados/fichas.js) e da tabela de conceitos abaixo,
   no formato "node-link" (nós e arestas), o mesmo usado por bibliotecas de grafos
   como a NetworkX: BioInsight.GRAFO pode ser exportado e lido por outras ferramentas.

   Um conceito pode servir a mais de um procedimento: é por essas pontes que uma
   decisão de um procedimento se conecta ao fundamento de outro. */

var BioInsight = window.BioInsight || {};

(function () {
  var CAMPOS = {
    eng: ["Engenharia de bioprocessos", "#0b6b4f"],
    micro: ["Microbiologia", "#1668c7"],
    bioq: ["Bioquímica", "#7b3fa0"],
    metro: ["Estatística e metrologia", "#b26a00"],
    quim: ["Química de meios", "#b3261e"],
    reg: ["Regulação e qualidade", "#5b6470"],
    veg: ["Fisiologia e cultura vegetal", "#4d7c0f"],
    cel: ["Biologia celular", "#be185d"],
    mol: ["Biologia molecular", "#0e7490"]
  };

  // chave -> [rótulo, campo, procedimentos que o conceito informa]
  var CONCEITOS = {
    "batelada.ks": ["Identificabilidade do Ks", "eng", ["batelada"]],
    "batelada.amostragem": ["Desenho de amostragem", "metro", ["batelada", "crescimento"]],
    "batelada.modelo": ["Seleção de modelo (Monod ou Haldane)", "eng", ["batelada"]],
    "batelada.rendimento": ["Rendimento em biomassa", "eng", ["batelada", "meio"]],
    "meio.composicao": ["Composição elementar da biomassa", "quim", ["meio", "batelada"]],
    "meio.precipitacao": ["Precipitação de sais no meio", "quim", ["meio"]],
    "meio.limite": ["Limites do balanço elementar", "quim", ["meio"]],
    "meio.esterilizacao": ["Efeito da esterilização no meio", "quim", ["meio", "crescimento"]],
    "meio.fungo": ["Relação C:N e esporulação de fungos", "micro", ["meio", "batelada"]],
    "ufc.faixa": ["Faixa contável da placa", "metro", ["ufc"]],
    "ufc.tecnica": ["Técnica de plaqueamento", "micro", ["ufc"]],
    "ufc.inoculante": ["Qualidade de inoculantes", "reg", ["ufc"]],
    "ufc.validade": ["Viabilidade no armazenamento", "reg", ["ufc"]],
    "enzima.inicial": ["Condição de velocidade inicial", "bioq", ["enzima"]],
    "enzima.faixa": ["Faixa de substrato do ensaio", "bioq", ["enzima"]],
    "do.linear": ["Faixa linear da densidade óptica", "metro", ["crescimento", "batelada"]],
    "do.lag": ["Fases do crescimento e fase lag", "micro", ["crescimento", "batelada"]],
    "inoculo.estado": ["Idade e tamanho do inóculo", "micro", ["crescimento", "batelada", "ufc", "etanol"]],
    "batelada.alimentada": ["Batelada alimentada sob inibição", "eng", ["batelada"]],
    "esterilizacao.validacao": ["Validação da esterilização", "reg", ["batelada", "meio", "ufc", "cim", "etanol"]],
    "medida.ph": ["Calibração da medida de pH", "metro", ["batelada", "meio", "enzima", "micropropagacao"]],
    "do.branco": ["Branco da leitura óptica", "metro", ["crescimento", "batelada", "acidos"]],
    "enzima.branco": ["Branco e controles do ensaio enzimático", "bioq", ["enzima"]],
    "enzima.temperatura": ["Temperatura e velocidade de reação", "bioq", ["enzima", "batelada", "germinacao", "etanol"]],
    "medida.massa": ["Uso e verificação da balança", "metro", ["meio", "enzima", "micropropagacao"]],
    // cultura de tecidos vegetais e sementes
    "planta.assepsia": ["Assepsia na capela de fluxo laminar", "veg", ["desinfestacao", "micropropagacao"]],
    "planta.desinfestacao": ["Agentes de desinfestação de explantes", "veg", ["desinfestacao", "germinacao"]],
    "planta.endofitico": ["Contaminação endofítica in vitro", "veg", ["desinfestacao", "micropropagacao"]],
    "planta.oxidacao": ["Oxidação fenólica de explantes", "veg", ["desinfestacao", "micropropagacao"]],
    "planta.planta-matriz": ["Manejo da planta-matriz", "veg", ["desinfestacao"]],
    "planta.citocinina": ["Citocinina e proliferação de brotos", "veg", ["micropropagacao"]],
    "planta.meio": ["Meio MS e condições de cultivo", "veg", ["micropropagacao", "desinfestacao"]],
    "planta.hiperidricidade": ["Hiperidricidade (vitrificação)", "veg", ["micropropagacao"]],
    "planta.somaclonal": ["Variação somaclonal e subcultivos", "veg", ["micropropagacao", "acidos"]],
    "semente.germinacao": ["Regras do teste de germinação", "veg", ["germinacao"]],
    "semente.vigor": ["Vigor e velocidade de germinação", "veg", ["germinacao"]],
    "estat.proporcao": ["Intervalo de confiança de proporções", "metro", ["germinacao", "desinfestacao", "viabilidade"]],
    // cultura de células animais
    "celula.hemocitometro": ["Contagem em hemocitômetro", "cel", ["viabilidade", "duplicacao"]],
    "celula.tripano": ["Exclusão do azul de tripano", "cel", ["viabilidade", "etanol"]],
    "celula.semeadura": ["Densidade de semeadura e confluência", "cel", ["viabilidade", "duplicacao"]],
    "celula.micoplasma": ["Contaminação por micoplasma", "cel", ["duplicacao", "viabilidade"]],
    "celula.duplicacao": ["Tempo de duplicação populacional", "cel", ["duplicacao", "crescimento"]],
    "celula.senescencia": ["Senescência e número de passagens", "cel", ["duplicacao"]],
    // biologia molecular
    "dna.espectro": ["Quantificação por absorbância", "mol", ["acidos", "qpcr"]],
    "dna.pureza": ["Razões de pureza 260/280 e 260/230", "mol", ["acidos", "qpcr"]],
    "dna.planta": ["Extração de DNA de plantas (polissacarídeos e fenóis)", "mol", ["acidos"]],
    "pcr.eficiencia": ["Eficiência pela curva padrão", "mol", ["qpcr"]],
    "pcr.miqe": ["Diretrizes MIQE", "reg", ["qpcr"]],
    "pcr.contaminacao": ["Controle sem template e contaminação", "mol", ["qpcr"]],
    "pcr.inibicao": ["Inibição da PCR", "mol", ["qpcr", "acidos"]],
    // microbiologia aplicada e bioquímica
    "cim.microdiluicao": ["Microdiluição em caldo", "micro", ["cim"]],
    "cim.inoculo": ["Densidade do inóculo no teste de sensibilidade", "micro", ["cim", "ufc"]],
    "cim.qualidade": ["Cepas de controle de qualidade", "reg", ["cim"]],
    "cim.ponto-de-corte": ["Pontos de corte de sensibilidade", "reg", ["cim"]],
    "etanol.rendimento": ["Rendimento e eficiência da fermentação alcoólica", "eng", ["etanol", "batelada"]],
    "etanol.contaminacao": ["Contaminação bacteriana na fermentação", "micro", ["etanol", "ufc"]],
    "etanol.estresse": ["Estresse por etanol e temperatura", "micro", ["etanol"]],
    "proteina.bradford": ["Princípio do ensaio de Bradford", "bioq", ["bradford"]],
    "proteina.interferentes": ["Interferentes na dosagem de proteína", "bioq", ["bradford"]],
    "proteina.curva": ["Faixa linear da curva padrão", "metro", ["bradford", "qpcr"]],
    // conceitos que sustentam as opções de decisão (dados/decisoes.js)
    "estat.repeticao": ["Réplicas e tamanho de amostra", "metro", ["batelada", "ufc", "enzima", "crescimento", "desinfestacao", "micropropagacao", "duplicacao", "cim", "etanol", "bradford"]],
    "processo.escalonamento": ["Validação e escalonamento de processo", "eng", ["batelada", "desinfestacao", "micropropagacao", "cim", "etanol"]],
    "regulacao.biosseguranca": ["Biossegurança e registro (CTNBio, MAPA)", "reg", ["batelada", "ufc", "micropropagacao", "germinacao", "duplicacao", "cim", "etanol"]],
    "batelada.oxigenio": ["Transferência de oxigênio e aeração", "eng", ["batelada"]],
    "micro.condicoes": ["Temperatura, pH e aeração no crescimento microbiano", "micro", ["batelada", "crescimento"]],
    "meio.micronutrientes": ["Micronutrientes e elementos-traço", "quim", ["meio"]],
    "meio.substratos-alt": ["Substratos alternativos e resíduos agroindustriais", "eng", ["meio", "batelada"]],
    "ufc.formulacao": ["Formulação e protetores de inoculantes", "micro", ["ufc"]],
    "ufc.metodo-alt": ["Viáveis por métodos independentes de cultivo", "micro", ["ufc"]],
    "enzima.inibicao-substrato": ["Inibição por substrato", "bioq", ["enzima"]],
    "enzima.ph": ["pH ótimo e tampão do ensaio enzimático", "bioq", ["enzima"]],
    "do.calibracao": ["Calibração da DO contra peso seco", "metro", ["crescimento", "batelada"]],
    "planta.antibiotico": ["Antibióticos e biocidas no meio de cultura", "veg", ["desinfestacao", "micropropagacao"]],
    "planta.meristema": ["Cultura de meristemas e termoterapia", "veg", ["desinfestacao"]],
    "planta.troca-gasosa": ["Ventilação dos frascos de cultivo", "veg", ["micropropagacao"]],
    "planta.gelificante": ["Gelificante e firmeza do meio", "veg", ["micropropagacao"]],
    "planta.citocinina-alt": ["Citocininas alternativas (topolinas, TDZ)", "veg", ["micropropagacao"]],
    "planta.luz": ["Luz e fotoperíodo in vitro", "veg", ["micropropagacao"]],
    "planta.explante": ["Tipo de explante e genótipo", "veg", ["micropropagacao", "desinfestacao"]],
    "planta.imersao": ["Biorreatores de imersão temporária", "veg", ["micropropagacao"]],
    "planta.fidelidade": ["Fidelidade clonal por marcadores moleculares", "mol", ["micropropagacao", "acidos"]],
    "planta.aclimatizacao": ["Enraizamento e aclimatização", "veg", ["micropropagacao"]],
    "semente.dormencia": ["Superação de dormência", "veg", ["germinacao"]],
    "semente.sanidade": ["Sanidade e tratamento de sementes", "veg", ["germinacao"]],
    "semente.priming": ["Condicionamento fisiológico de sementes", "veg", ["germinacao"]],
    "semente.armazenamento": ["Armazenamento e deterioração de sementes", "veg", ["germinacao"]],
    "celula.contagem-auto": ["Contagem automática e por fluorescência", "cel", ["viabilidade"]],
    "celula.dissociacao": ["Dissociação enzimática e dano celular", "cel", ["viabilidade"]],
    "celula.soro": ["Soro, suplementos e meio de cultivo celular", "cel", ["viabilidade", "duplicacao"]],
    "celula.banco": ["Banco de células mestre e de trabalho", "cel", ["viabilidade", "duplicacao"]],
    "celula.criopreservacao": ["Criopreservação de células", "cel", ["viabilidade"]],
    "celula.autenticacao": ["Autenticação de linhagens por STR", "cel", ["duplicacao"]],
    "celula.o2": ["Tensão de oxigênio e senescência", "cel", ["duplicacao"]],
    "dna.purificacao": ["Repurificação de ácidos nucleicos", "mol", ["acidos"]],
    "rna.dnase": ["Remoção de DNA genômico do RNA", "mol", ["acidos", "qpcr"]],
    "dna.fluorescencia": ["Quantificação por fluorescência", "mol", ["acidos"]],
    "dna.integridade": ["Integridade de DNA e RNA", "mol", ["acidos"]],
    "pcr.primers": ["Desenho e validação de primers", "mol", ["qpcr"]],
    "pcr.dpcr": ["PCR digital", "mol", ["qpcr"]],
    "cim.condicoes": ["Meio e incubação padronizados do teste de sensibilidade", "micro", ["cim"]],
    "cim.resazurina": ["Leitura com indicador de viabilidade", "micro", ["cim"]],
    "cim.cbm": ["Concentração bactericida mínima", "micro", ["cim"]],
    "cim.time-kill": ["Curva de morte no tempo", "micro", ["cim"]],
    "cim.sinergia": ["Sinergia por tabuleiro (FICI)", "micro", ["cim"]],
    "cim.painel": ["Distribuição de CIM em painéis de isolados", "micro", ["cim"]],
    "etanol.tratamento-acido": ["Tratamento ácido e antimicrobianos na reciclagem do fermento", "micro", ["etanol"]],
    "etanol.nutricao": ["Nutrição da levedura (N, Mg, Zn)", "bioq", ["etanol"]],
    "etanol.alimentada": ["Mosto concentrado e alimentação da dorna", "eng", ["etanol"]],
    "etanol.linhagem": ["Linhagens industriais de levedura", "micro", ["etanol"]],
    "etanol.analise": ["Análise de açúcares e etanol", "metro", ["etanol"]],
    "proteina.bca": ["Métodos alternativos de dosagem de proteína", "bioq", ["bradford"]]
  };
  // conceitos novos (substratos, espécies, materiais, fenômenos) vêm de dados/conceitos.js
  var TEXTOS = BioInsight.CONCEITOS_TEXTO || {};
  Object.keys(TEXTOS).forEach(function (k) {
    var t = TEXTOS[k];
    if (!CONCEITOS[k] && t.rotulo && CAMPOS[t.campo]) CONCEITOS[k] = [t.rotulo, t.campo, t.procs || []];
  });
  var SINONIMOS = { "meio.rendimento": "batelada.rendimento" };
  BioInsight.CONCEITOS_GRAFO = CONCEITOS;
  BioInsight.CAMPOS_GRAFO = CAMPOS;

  var montar = function () {
    var nodes = [], links = [];
    Object.keys(BioInsight.PROCEDIMENTOS).forEach(function (id) {
      nodes.push({ id: "p:" + id, tipo: "procedimento", rotulo: BioInsight.PROCEDIMENTOS[id].nome });
    });
    Object.keys(CONCEITOS).forEach(function (k) {
      var c = CONCEITOS[k];
      nodes.push({ id: "c:" + k, tipo: "conceito", rotulo: c[0], campo: CAMPOS[c[1]][0], cor: CAMPOS[c[1]][1] });
      c[2].forEach(function (p) { links.push({ source: "p:" + p, target: "c:" + k, relacao: "usa" }); });
    });
    (BioInsight.FICHAS || []).forEach(function (f) {
      nodes.push({ id: "f:" + f.id, tipo: "fonte", rotulo: f.id + " " + f.autores.split(/[,;]/)[0] + " (" + f.ano + ")", ficha: f });
      f.chaves.forEach(function (k) {
        k = SINONIMOS[k] || k;
        if (CONCEITOS[k]) links.push({ source: "c:" + k, target: "f:" + f.id, relacao: "fundamentado por" });
      });
    });
    return { directed: true, multigraph: false, campos: CAMPOS, nodes: nodes, links: links };
  };

  /* Desenha três colunas: procedimentos, conceitos, fontes. Clicar num nó destaca
     tudo o que se liga a ele, nos dois sentidos. */
  BioInsight.desenharGrafo = function (caixa, procedimentoInicial) {
    var G = BioInsight.GRAFO = montar(), NS = "http://www.w3.org/2000/svg";
    var colunas = { procedimento: [], conceito: [], fonte: [] };
    G.nodes.forEach(function (n) { colunas[n.tipo].push(n); });
    colunas.conceito.sort(function (a, b) { return a.campo < b.campo ? -1 : a.campo > b.campo ? 1 : 0; });
    var L = 980, passo = 21, A = Math.max(colunas.fonte.length, colunas.conceito.length) * passo + 30;
    var X = { procedimento: 10, conceito: 330, fonte: 720 }, LARG = { procedimento: 210, conceito: 270, fonte: 250 }, pos = {};
    Object.keys(colunas).forEach(function (tipo) {
      var lista = colunas[tipo], espaco = (A - 20) / lista.length;
      lista.forEach(function (n, i) { pos[n.id] = { x: X[tipo], y: 10 + espaco * (i + 0.5), w: LARG[tipo] }; });
    });
    var el = function (nome, attrs, texto) {
      var e = document.createElementNS(NS, nome);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      if (texto !== undefined) e.textContent = texto;
      return e;
    };
    var svg = el("svg", { viewBox: "0 0 " + L + " " + A, role: "img", "aria-label": "Grafo de fundamentação: procedimentos, conceitos e fontes", "class": "grafo" });
    var arestas = G.links.map(function (l) {
      var a = pos[l.source], b = pos[l.target], x1 = a.x + a.w, x2 = b.x, meio = (x1 + x2) / 2;
      var p = el("path", { d: "M" + x1 + " " + a.y + " C" + meio + " " + a.y + " " + meio + " " + b.y + " " + x2 + " " + b.y, "class": "grafo-aresta" });
      svg.appendChild(p);
      return { l: l, p: p };
    });
    var grupos = {};
    G.nodes.forEach(function (n) {
      var p = pos[n.id], g = el("g", { "class": "grafo-no grafo-" + n.tipo, tabindex: "0", role: "button" });
      g.appendChild(el("rect", { x: p.x, y: p.y - 9, width: p.w, height: 18, rx: 4, style: n.cor ? "stroke:" + n.cor : "" }));
      var rotulo = n.rotulo.length > 40 ? n.rotulo.slice(0, 39) + "…" : n.rotulo;
      g.appendChild(el("text", { x: p.x + 7, y: p.y + 4 }, rotulo));
      g.appendChild(el("title", {}, n.tipo === "fonte" ? n.ficha.titulo : n.tipo === "conceito" ? n.rotulo + " — " + n.campo : n.rotulo));
      svg.appendChild(g);
      grupos[n.id] = g;
    });

    var detalhe = document.createElement("div");
    detalhe.className = "grafo-detalhe";
    var destacar = function (id) {
      // vizinhança nos dois sentidos, até cruzar o grafo inteiro: procedimento -> conceito -> fonte
      var ativos = {}, frente = [id];
      ativos[id] = true;
      var tipo = id[0];
      G.links.forEach(function (l) {
        if (l.source === id) ativos[l.target] = true;
        if (l.target === id) ativos[l.source] = true;
      });
      if (tipo === "p") G.links.forEach(function (l) { if (l.source[0] === "c" && ativos[l.source]) ativos[l.target] = true; });
      if (tipo === "f") G.links.forEach(function (l) { if (l.target[0] === "c" && ativos[l.target]) ativos[l.source] = true; });
      Object.keys(grupos).forEach(function (k) { grupos[k].setAttribute("data-ativo", ativos[k] ? "sim" : "nao"); });
      arestas.forEach(function (a) { a.p.setAttribute("data-ativo", ativos[a.l.source] && ativos[a.l.target] ? "sim" : "nao"); });
      var n = G.nodes.filter(function (x) { return x.id === id; })[0], html = "";
      var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
      if (n.tipo === "fonte") {
        var f = n.ficha, link = f.doi ? "https://doi.org/" + f.doi : f.url;
        html = "<strong>" + esc(f.autores) + " (" + f.ano + ").</strong> " + esc(f.titulo) + ". <em>" + esc(f.periodico) + "</em>. <a href='" + esc(link) + "' target='_blank' rel='noopener'>abrir a fonte</a><br>" + esc(f.sustenta);
      } else if (n.tipo === "conceito") {
        var procs = G.links.filter(function (l) { return l.target === id; }).map(function (l) { return G.nodes.filter(function (x) { return x.id === l.source; })[0].rotulo; });
        var fontes = G.links.filter(function (l) { return l.source === id; }).length;
        html = "<strong>" + esc(n.rotulo) + "</strong> · campo: " + esc(n.campo) + "<br>Informa: " + esc(procs.join("; ")) + ". " + fontes + " fonte(s) na biblioteca" + (procs.length > 1 ? ". É uma ponte entre procedimentos: o que se aprende num vale para o outro." : ".");
      } else {
        var conceitos = G.links.filter(function (l) { return l.source === id; }).length;
        html = "<strong>" + esc(n.rotulo) + "</strong><br>" + conceitos + " conceito(s) sustentam as regras e os POPs deste procedimento. Os destacados à direita são as fontes de cada um.";
      }
      detalhe.innerHTML = html;
    };
    Object.keys(grupos).forEach(function (id) {
      grupos[id].addEventListener("click", function () { destacar(id); });
      grupos[id].addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); destacar(id); } });
    });

    var legenda = "<p class='grafo-legenda'>" + Object.keys(CAMPOS).map(function (k) {
      return "<span><i style='background:" + CAMPOS[k][1] + "'></i>" + CAMPOS[k][0] + "</span>";
    }).join("") + "</p>";
    caixa.innerHTML = "<div class='grafo-cabecalho'><span>Procedimentos</span><span>Conceitos (cor = campo do conhecimento)</span><span>Fontes</span></div>";
    var rolagem = document.createElement("div");
    rolagem.className = "rolagem";
    rolagem.appendChild(svg);
    caixa.appendChild(rolagem);
    caixa.insertAdjacentHTML("beforeend", legenda);
    caixa.appendChild(detalhe);
    destacar("p:" + (procedimentoInicial || "batelada"));
    BioInsight.destacarNoGrafo = destacar;
  };
})();
