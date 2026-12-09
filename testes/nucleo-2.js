/* BioInsight — testes do motor de opções, do catálogo de decisões, do adaptador de
   entrada e do roteador. Rodam no navegador e no Node (ferramentas/testar.js). */
window.BioInsight = window.BioInsight || {};
(function () {
  var B = window.BioInsight, T = B.testesNucleo = B.testesNucleo || [];
  var teste = function (grupo, nome, fn) { T.push({ grupo: grupo, nome: nome, fn: fn }); };
  var afirmar = function (cond, msg) { if (!cond) throw new Error(msg || "falhou"); };
  var rodar = function (id, texto, objetivo, campos) {
    var p = B.PROCEDIMENTOS[id];
    return B.rodarProcedimento({ procedimento: id, texto: texto === undefined ? p.exemplo : texto, campos: campos || {}, contexto: { objetivo: objetivo || "produtividade", processo: "bacteria", volumeL: 100 } });
  };
  var ids = function (u) { return (u.decisoes && u.decisoes.opcoes || []).map(function (o) { return o.id; }); };
  var tem = function (u, id) { return ids(u).indexOf(id) >= 0; };
  var genericos = function () { return Object.keys(B.PROCEDIMENTOS).filter(function (id) { return B.PROCEDIMENTOS[id].analisar; }); };
  var batelada = function (id, objetivo) {
    var b = B.BATELADAS.filter(function (x) { return x.id === id; })[0];
    return B.rodarBatelada({ texto: b.csv, contexto: { objetivo: objetivo || "produtividade", processo: "bacteria", volumeL: 100, tempoMortoH: 4, diasAno: 300 } });
  };

  /* D. Gatilhos */
  teste("Gatilhos", "operadores, métrica contra métrica e métrica ausente", function () {
    var av = B.opcoes.avaliar, m = { a: 5, b: 2, c: true, s: "x" };
    afirmar(av({ se: [["a", ">", 4]] }, m).disparou, ">");
    afirmar(!av({ se: [["a", "<", 4]] }, m).disparou, "<");
    afirmar(av({ se: [["a", ">", "@b", 2]] }, m).disparou, "métrica × fator (5 > 4)");
    afirmar(!av({ se: [["a", ">", "@b", 3]] }, m).disparou, "métrica × fator (5 > 6)");
    afirmar(av({ ou: [["a", "<", 1], ["c", "=", true]] }, m).disparou, "ou");
    afirmar(!av({ se: [["c", "=", true]], nao: [["s", "=", "x"]] }, m).disparou, "nao");
    afirmar(!av({ se: [["inexistente", ">", 0]] }, m).disparou, "métrica ausente vale falso");
    afirmar(av({}, m).disparou, "gatilho vazio dispara sempre");
  });
  teste("Gatilhos", "etanol do exemplo: descarregar, sem trocar linhagem", function () {
    var u = rodar("etanol");
    afirmar(tem(u, "etanol.descarregar"), ids(u).join(", "));
    afirmar(!tem(u, "etanol.linhagem"), "trocar linhagem não deveria aparecer");
  });
  var ETANOL_PARADO = "0; 220; 0\n3; 200; 9\n6; 160; 29\n9; 120; 48\n12; 85; 64\n15; 60; 74\n18; 48; 79\n21; 46; 80\n24; 45,5; 80,2";
  teste("Gatilhos", "etanol parado: resfriar, viabilidade e trocar linhagem", function () {
    var u = rodar("etanol", ETANOL_PARADO);
    afirmar(u.resultado.metricas.parada, "a fermentação deveria estar parada");
    ["etanol.resfriar", "etanol.viabilidade", "etanol.linhagem", "etanol.nutricao", "etanol.alimentar"].forEach(function (id) { afirmar(tem(u, id), "faltou " + id + " em " + ids(u).join(", ")); });
    afirmar(!tem(u, "etanol.escalonar"), "não deveria escalonar");
  });
  teste("Gatilhos", "objetivo qualidade põe teste ou repetição no topo", function () {
    var u = rodar("etanol", ETANOL_PARADO, "qualidade"), primeiro = u.decisoes.opcoes[0];
    afirmar(["teste", "repetir", "parar"].indexOf(primeiro.tipo) >= 0, "primeiro: " + primeiro.id);
  });
  teste("Gatilhos", "trocar o objetivo muda a primeira opção em algum procedimento", function () {
    var mudou = genericos().filter(function (id) {
      var a = rodar(id, undefined, "produtividade").decisoes, b = rodar(id, undefined, "qualidade").decisoes;
      return a && b && a.opcoes.length && b.opcoes.length && a.opcoes[0].id !== b.opcoes[0].id;
    });
    afirmar(mudou.length >= 3, "só mudou em: " + mudou.join(", "));
    return mudou.length + " procedimentos";
  });
  teste("Gatilhos", "micropropagação: refinar dose ou ampliar faixa, e hiperidricidade", function () {
    var u = rodar("micropropagacao");
    afirmar(tem(u, "micropropagacao.refinar-dose") || tem(u, "micropropagacao.ampliar-faixa"), ids(u).join(", "));
    afirmar(tem(u, "micropropagacao.troca-gasosa"), "o exemplo tem BAP 4 com 48% de hiperidricidade");
    afirmar(tem(u, "micropropagacao.aclimatizacao"), "aclimatização");
  });
  teste("Gatilhos", "CIM com esterilidade turva: repetir no topo e sem escalonar", function () {
    var texto = B.PROCEDIMENTOS.cim.exemplo.replace("controle de esterilidade; -; -; -", "controle de esterilidade; +; -; -");
    var u = rodar("cim", texto);
    afirmar(u.decisoes.opcoes[0].id === "cim.repetir-controles", "primeiro: " + u.decisoes.opcoes[0].id);
    afirmar(!tem(u, "cim.escalonar") && !tem(u, "cim.cbm"), "opções que exigem ensaio válido deveriam sumir");
  });
  teste("Gatilhos", "CIM resistente: sinergia, outro composto e descarte", function () {
    var u = rodar("cim", undefined, "produtividade", { s: 1, r: 2, referencia: 1 });
    afirmar(u.resultado.metricas.categoria === "resistente", "categoria " + u.resultado.metricas.categoria);
    ["cim.sinergia", "cim.trocar-composto", "cim.descartar"].forEach(function (id) { afirmar(tem(u, id), "faltou " + id); });
    afirmar(!tem(u, "cim.escalonar"), "descartar exclui escalonar");
  });
  teste("Gatilhos", "bateladas de exemplo geram opções", function () {
    var limpa = batelada("bacillus-limpa"), inib = batelada("bacillus-inibicao");
    afirmar(limpa.decisoes.opcoes.length > 0, "limpa sem opções");
    afirmar(inib.decisoes.metricas.inibicao, "inibição não detectada");
    afirmar(tem(inib, "batelada.alimentada"), "inibição deveria sugerir batelada alimentada: " + ids(inib).join(", "));
  });
  teste("Gatilhos", "reordenar sem rodar de novo", function () {
    var u = rodar("etanol", ETANOL_PARADO, "produtividade"), antes = u.decisoes.opcoes[0].id;
    B.reordenarOpcoes(u, "qualidade");
    afirmar(u.decisoes.opcoes[0].id !== antes || u.decisoes.opcoes.length === 1, "a ordem não mudou");
    var blocos = u.decisoes.supervisor.blocos.filter(function (b) { return b.titulo.indexOf("Opções de mudança") === 0; });
    afirmar(blocos.length === 1, "bloco do supervisor duplicado ou ausente: " + blocos.length);
  });

  /* B. Adaptador de entrada */
  var E = function () { return B.entrada; };
  teste("Adaptador", "ida e volta dos exemplos mantém o resultado", function () {
    var ruim = [];
    genericos().forEach(function (id) {
      var p = B.PROCEDIMENTOS[id], dados = E().deTexto(id, p.exemplo), texto = E().paraTexto(id, dados);
      var a = p.analisar(p.exemplo, {}, {}), b = p.analisar(texto, {}, {});
      if (JSON.stringify(a.resumo) !== JSON.stringify(b.resumo)) ruim.push(id + "\n" + texto);
      var v = E().validar(id, dados);
      if (v.erros.length) ruim.push(id + " com erro de validação: " + v.erros.map(function (e) { return e.msg; }).join("; "));
    });
    B.BATELADAS.forEach(function (bt) {
      var d = E().deTexto("batelada", bt.csv), t = E().paraTexto("batelada", d);
      var a = B.validar(B.lerCsv(bt.csv)), b2 = B.validar(B.lerCsv(t));
      if (a.ok !== b2.ok || (a.serie && a.serie.t.length !== b2.serie.t.length)) ruim.push("batelada " + bt.id);
    });
    afirmar(!ruim.length, ruim.join(" | "));
  });
  teste("Adaptador", "colagem do Excel com cabeçalho e vírgula decimal", function () {
    var d = E().acrescentar("etanol", E().vazio("etanol"), "tempo\taçúcar\tetanol\n0\t180\t0\n2\t165,5\t7\n4\t135\t21\n6\t98\t39", false);
    var t = E().paraTexto("etanol", d);
    afirmar(t.split("\n").length === 4 && t.indexOf("165,5") >= 0, t);
  });
  teste("Adaptador", "qPCR: NTC e amostras vão para as tabelas certas", function () {
    var d = E().deTexto("qpcr", B.PROCEDIMENTOS.qpcr.exemplo);
    afirmar(d.tabelas.ntc.linhas[0][0] === "NTC" && d.tabelas.ntc.linhas[0][1] === "indet", JSON.stringify(d.tabelas.ntc));
    afirmar(d.tabelas.amostras.linhas.filter(function (l) { return l[0]; }).length === 2, "amostras");
    afirmar(d.tabelas.padroes.nRep === 3, "réplicas");
  });
  teste("Adaptador", "CIM: 4 réplicas coladas criam 4 colunas, sinal − normalizado", function () {
    var d = E().acrescentar("cim", E().vazio("cim"), "64; −; −; −; −\n32; −; −; −; +", false);
    afirmar(d.tabelas.concentracoes.nRep === 4, "nRep " + d.tabelas.concentracoes.nRep);
    afirmar(d.tabelas.controles.linhas[0].length === 5, "controles acompanham as réplicas");
    afirmar(E().paraTexto("cim", d).indexOf("64; -; -; -; -") === 0, E().paraTexto("cim", d));
    afirmar(E().normalizarCelula("leitura", "turvo") === "+" && E().normalizarCelula("indet", "Undetermined") === "indet", "normalização");
  });
  teste("Adaptador", "validação: mínimo, faixa, regra entre colunas", function () {
    var d = E().deTexto("micropropagacao", "BAP 1; 30; 10; 12\nBAP 2; 30; 40; 2");
    var v = E().validar("micropropagacao", d);
    afirmar(v.erros.some(function (e) { return /Hiperídricos/.test(e.msg); }), "regra h ≤ b");
    var d2 = E().deTexto("viabilidade", "Q1; 400; 5\nQ2; -3; 2");
    var v2 = E().validar("viabilidade", d2);
    afirmar(v2.erros.some(function (e) { return /mínimo/.test(e.msg); }) && v2.avisos.some(function (e) { return /faixa típica/.test(e.msg); }), JSON.stringify(v2));
  });
  teste("Adaptador", "campos viram números ou texto; vazio vira null", function () {
    var d = E().vazio("acidos"); d.campos.diluicao = "2,5"; d.campos.massa = "";
    var c = E().paraCampos("acidos", d);
    afirmar(c.diluicao === 2.5 && c.massa === null && c.tipo === "DNA", JSON.stringify(c));
  });
  teste("Adaptador", "esquema tem todo campo antigo de cada procedimento", function () {
    var falta = [];
    genericos().forEach(function (id) {
      var ids = E().esquema(id).campos.map(function (c) { return c.id; });
      (B.PROCEDIMENTOS[id].campos || []).forEach(function (c) { if (ids.indexOf(c.id) < 0) falta.push(id + "." + c.id); });
    });
    afirmar(!falta.length, falta.join(", "));
  });
  teste("Adaptador", "sugestão do esquema dá o mesmo resultado que o campo vazio", function () {
    var ruim = [];
    genericos().forEach(function (id) {
      var p = B.PROCEDIMENTOS[id], esq = E().esquema(id), vazio = {}, sug = {};
      esq.campos.forEach(function (c) { if (c.padrao === undefined || c.tipo === "escolha") return; vazio[c.id] = null; sug[c.id] = B.procUtil.numero(c.padrao); });
      if (!Object.keys(sug).length) return;
      if (JSON.stringify(p.analisar(p.exemplo, {}, vazio).resumo) !== JSON.stringify(p.analisar(p.exemplo, {}, sug).resumo)) ruim.push(id);
    });
    afirmar(!ruim.length, "sugestão diferente do padrão interno: " + ruim.join(", "));
  });

  /* G. Roteador */
  teste("Roteador", "lê telas e subabas; hash inválido cai em Procedimento (a primeira etapa)", function () {
    var ler = B.rotas.ler;
    var a = ler("#/decisoes/supervisor"), b = ler("#/inexistente"), c = ler(""), d = ler("#/contexto");
    afirmar(a.tela === "decisoes" && a.sub === "supervisor", JSON.stringify(a));
    afirmar(b.tela === "procedimento" && c.tela === "procedimento", "fallback");
    afirmar(d.tela === "contexto", "tela de contexto");
    afirmar(B.rotas.exige("resultado") && !B.rotas.exige("dados"), "guarda");
  });

  /* E. Integridade do catálogo */
  teste("Integridade", "toda evidência existe no grafo", function () {
    var falta = [];
    Object.keys(B.CATALOGO_DECISOES).forEach(function (p) { B.CATALOGO_DECISOES[p].forEach(function (o) { (o.evidencia || []).forEach(function (k) { if (!B.CONCEITOS_GRAFO[k]) falta.push(o.id + " → " + k); }); }); });
    afirmar(!falta.length, falta.join("; "));
  });
  teste("Integridade", "tipos, níveis e campos obrigatórios", function () {
    var ruim = [];
    Object.keys(B.CATALOGO_DECISOES).forEach(function (p) {
      B.CATALOGO_DECISOES[p].forEach(function (o) {
        if (!B.TIPOS_DECISAO[o.tipo]) ruim.push(o.id + ": tipo " + o.tipo);
        if (["operador", "supervisor", "direcao"].indexOf(o.nivel) < 0) ruim.push(o.id + ": nível");
        if (["fino", "rota"].indexOf(o.intensidade) < 0) ruim.push(o.id + ": intensidade");
        if (!o.acao || !o.evidencia || !o.evidencia.length) ruim.push(o.id + ": ação ou evidência");
        if (o.leva && !B.PROCEDIMENTOS[o.leva]) ruim.push(o.id + ": leva a " + o.leva);
      });
    });
    afirmar(!ruim.length, ruim.join("; "));
  });
  teste("Integridade", "toda métrica de gatilho é devolvida pelo procedimento (ou é condição conhecida, ctx.*)", function () {
    var falta = [], comuns = ["confianca", "nAvisos"];
    genericos().forEach(function (id) {
      var r = rodar(id), m = r.resultado ? r.resultado.metricas : {}, vars = B.ensaio.variaveisConhecidas(id);
      (B.CATALOGO_DECISOES[id] || []).forEach(function (o) {
        B.opcoes.metricasDoGatilho(o.gatilho).forEach(function (k) {
          if (k.indexOf("ctx.") === 0) { if (vars.indexOf(k.slice(4)) < 0) falta.push(o.id + " → " + k); }
          else if (!(k in m) && comuns.indexOf(k) < 0) falta.push(o.id + " → " + k);
        });
      });
    });
    var mb = batelada("bacillus-limpa").decisoes.metricas;
    B.CATALOGO_DECISOES.batelada.forEach(function (o) { B.opcoes.metricasDoGatilho(o.gatilho).forEach(function (k) { if (!(k in mb) && comuns.indexOf(k) < 0) falta.push(o.id + " → " + k); }); });
    afirmar(!falta.length, falta.join("; "));
  });
  teste("Integridade", "6 a 15 opções por procedimento e ids únicos", function () {
    var ruim = [], vistos = {};
    Object.keys(B.PROCEDIMENTOS).forEach(function (id) {
      var n = (B.CATALOGO_DECISOES[id] || []).length;
      if (n < 6 || n > 15) ruim.push(id + ": " + n);
    });
    Object.keys(B.CATALOGO_DECISOES).forEach(function (p) { B.CATALOGO_DECISOES[p].forEach(function (o) { if (vistos[o.id]) ruim.push("repetido " + o.id); vistos[o.id] = true; }); });
    afirmar(!ruim.length, ruim.join("; "));
  });
  teste("Integridade", "opções sem ficha (relatório)", function () {
    var sem = [], total = 0;
    Object.keys(B.CATALOGO_DECISOES).forEach(function (p) { B.CATALOGO_DECISOES[p].forEach(function (o) { total++; if (!B.opcoes.temFonte(o.evidencia)) sem.push(o.id); }); });
    return (total - sem.length) + " de " + total + " com fonte" + (sem.length ? "; sem fonte: " + sem.length : "");
  });
  teste("Integridade", "os 15 exemplos rodam de ponta a ponta com opções", function () {
    var ruim = [];
    genericos().forEach(function (id) { var u = rodar(id); if (!u.resultado || !u.decisoes.opcoes.length) ruim.push(id); });
    B.BATELADAS.forEach(function (b) { var u = batelada(b.id); if (u.decisoes && !u.decisoes.recusa && !u.decisoes.opcoes.length) ruim.push(b.id); });
    afirmar(!ruim.length, "sem opções: " + ruim.join(", "));
  });
})();
