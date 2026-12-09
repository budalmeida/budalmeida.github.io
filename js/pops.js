/* BioInsight — POPs das decisões, equipamentos e lista de bancada (funções puras, sem DOM).
   Dados em dados/pops.js; a lista de bancada sai do catálogo que já existe (contexto, meio,
   espécies) mais os equipamentos com a configuração de cada um. */

var BioInsight = window.BioInsight || {};

(function () {
  var POPS = function () { return BioInsight.POPS || {}; };
  var EQ = function () { return BioInsight.EQUIPAMENTOS || {}; };
  var CAMPOS_LIVRO = ["titulo", "edicao", "capitulo", "paginas", "isbn"];
  var MAX_PALAVRAS_PASSO = 40;

  var opcao = function (id) {
    var cat = BioInsight.CATALOGO_DECISOES || {}, achou = null;
    Object.keys(cat).forEach(function (p) { (cat[p] || []).forEach(function (o) { if (o.id === id) achou = { proc: p, opcao: o }; }); });
    return achou;
  };
  var ficha = function (id) { return (BioInsight.FICHAS || []).filter(function (f) { return f.id === id; })[0] || null; };
  var temNumero = function (s) { return /\d/.test(String(s || "")); };
  var palavras = function (s) { return String(s || "").trim().split(/\s+/).filter(Boolean).length; };

  var P = {};
  P.obter = function (idOpcao) { return POPS()[idOpcao] || null; };
  P.equipamentos = function (proc) { return (EQ()[proc] || []).slice(); };
  P.equipamento = function (proc, id) { return P.equipamentos(proc).filter(function (e) { return e.id === id; })[0] || null; };

  /* Problemas dos dados (vazio = tudo certo). Número sem fonte só vale marcado como ilustrativo. */
  P.problemas = function () {
    var erros = [];
    var fontes = function (onde, lista) { (lista || []).forEach(function (id) { if (!ficha(id)) erros.push(onde + ": ficha " + id + " não existe"); }); };
    var numeroComFonte = function (onde, item, texto) {
      if (temNumero(texto) && !(item.fontes || []).length && !item.ilustrativo) erros.push(onde + ": número sem fonte (ponha fontes ou ilustrativo: true)");
    };
    Object.keys(EQ()).forEach(function (proc) {
      var ids = {};
      (EQ()[proc] || []).forEach(function (e, i) {
        var onde = "equipamento " + proc + "." + (e.id || i);
        if (!e.id || !e.nome) erros.push(onde + ": sem id ou nome");
        if (ids[e.id]) erros.push(onde + ": id repetido"); ids[e.id] = true;
        (e.ajustes || []).forEach(function (a, j) {
          if (!a.parametro || a.valor === undefined || a.valor === "") erros.push(onde + ", ajuste " + (j + 1) + ": sem parâmetro ou valor");
          numeroComFonte(onde + ", ajuste " + a.parametro, a, a.valor);
          fontes(onde, a.fontes);
        });
      });
    });
    Object.keys(POPS()).forEach(function (id) {
      var pop = POPS()[id], onde = "POP " + id, op = opcao(id);
      if (!op) { erros.push(onde + ": não há opção de decisão com este id"); return; }
      if (!pop.titulo) erros.push(onde + ": sem título");
      if (!(pop.passos || []).length) erros.push(onde + ": sem passos");
      (pop.passos || []).forEach(function (s, i) {
        var o2 = onde + ", passo " + (i + 1);
        if (!s.texto) erros.push(o2 + ": sem texto");
        if (palavras(s.texto) > MAX_PALAVRAS_PASSO) erros.push(o2 + ": mais de " + MAX_PALAVRAS_PASSO + " palavras (uma ação por passo)");
        numeroComFonte(o2, s, s.texto + " " + (s.tempo || ""));
        fontes(o2, s.fontes);
      });
      (pop.equipamentos || []).forEach(function (e) { if (!P.equipamento(op.proc, e)) erros.push(onde + ": equipamento " + e + " não está em EQUIPAMENTOS." + op.proc); });
      fontes(onde, pop.fontes);
      if (!(pop.fontes || []).length && !(pop.normas || []).length && !(pop.livros || []).length) erros.push(onde + ": sem fonte, norma ou livro");
      (pop.normas || []).forEach(function (n) { if (!n.titulo || !n.orgao) erros.push(onde + ": norma sem título ou órgão"); });
      (pop.livros || []).forEach(function (l) {
        if (!l.titulo || !l.paginas) erros.push(onde + ": livro sem título ou páginas");
        Object.keys(l).forEach(function (k) { if (CAMPOS_LIVRO.indexOf(k) < 0) erros.push(onde + ": livro com campo \"" + k + "\" (livro é só referência, sem citação)"); });
      });
    });
    return erros;
  };

  /* Quantas opções do procedimento já têm POP. */
  P.cobertura = function (proc) {
    var lista = (BioInsight.CATALOGO_DECISOES || {})[proc] || [];
    var com = lista.filter(function (o) { return POPS()[o.id]; }).map(function (o) { return o.id; });
    return { total: lista.length, com: com, sem: lista.filter(function (o) { return !POPS()[o.id]; }).map(function (o) { return o.id; }) };
  };

  /* O que levar à bancada, por área, a partir do catálogo: espécies, material (contexto),
     meio (componentes), preparo (etapas de referência), ferramentas, equipamentos e EPI.
     Cada item: { rotulo, detalhe, fontes, ilustrativo, fundamental }. */
  P.bancada = function (proc) {
    var X = BioInsight.contexto, M = BioInsight.meios, saida = { especies: [], material: [], meio: null, preparo: [], ferramentas: [], equipamentos: [], epi: [], ambiente: [] };
    saida.especies = (BioInsight.ORGANISMOS || []).filter(function (o) { return (o.procedimentos || []).indexOf(proc) >= 0; }).map(function (o) { return o.nome; });
    if (X && X.temCatalogo(proc)) X.fatores(proc).forEach(function (fa) {
      var ref = X.referencia(fa) || {}, alvo = saida[fa.area];
      if (!alvo) return;
      alvo.push({ id: fa.id, rotulo: fa.rotulo, detalhe: ref.texto || "", fontes: ref.fontes || [], ilustrativo: !!ref.ilustrativo, fundamental: !!fa.fundamental, ajuda: fa.ajuda || "" });
    });
    if (M && M.basesDe(proc).length) {
      var m = M.resolver(proc, { base: M.padrao(proc) });
      if (m) saida.meio = { rotulo: m.rotulo, nota: m.nota, fontes: m.fontes, componentes: m.componentes.map(function (c) { return { rotulo: c.rotulo, valor: c.valor, unidade: c.unidade }; }) };
    }
    saida.equipamentos = P.equipamentos(proc);
    return saida;
  };

  BioInsight.pops = P;
})();

if (typeof module !== "undefined" && module.exports) module.exports = BioInsight.pops;
