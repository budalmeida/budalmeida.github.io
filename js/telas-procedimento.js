/* BioInsight — cartões dos procedimentos completos, ficha do procedimento (modal com abas:
   material, bancada, equipamentos, contexto e POPs) e o POP de uma decisão em passo a passo.
   Só HTML a partir dos catálogos; os cliques ficam em js/app.js. Nada aparece sem conteúdo:
   aba sem dado não é desenhada. */

var BioInsight = window.BioInsight || {};

(function () {
  var esc = function (s) { return BioInsight.UI.esc(s); };
  var P = function () { return BioInsight.PROCEDIMENTOS; };
  var X = function () { return BioInsight.contexto; };
  var PO = function () { return BioInsight.pops; };
  var COR = { "Bioprocessos e microbiologia": "verde", "Cultura de tecidos vegetais e sementes": "oliva", "Cultura de células animais": "rosa", "Biologia molecular": "ciano", "Microbiologia aplicada e bioquímica": "azul" };
  var ICONE = { material: "i-material", bancada: "i-meio", equipamentos: "i-procedimento", contexto: "i-contexto", pops: "i-relatorio" };
  var ROTULO = { material: "Material", bancada: "Bancada", equipamentos: "Equipamentos", contexto: "Contexto", pops: "POPs" };
  var ic = function (id) { return "<svg class='ic' aria-hidden='true'><use href='#" + id + "'/></svg>"; };
  var ficha = function (id) { return (BioInsight.FICHAS || []).filter(function (f) { return f.id === id; })[0]; };
  var nomeCurto = function (n) { return String(n || "").split(" — ")[0]; };

  var T = {};
  T.cor = function (id) { return COR[P()[id].familia] || "verde"; };
  T.completos = function () { return Object.keys(P()).filter(function (id) { return X().temCatalogo(id); }); };

  /* Selo da origem de um valor: fichas (com o título no balão) ou "ilustrativo, sem fonte". */
  T.selo = function (item) {
    var fs = (item && item.fontes) || [];
    if (fs.length) return fs.map(function (id) {
      var f = ficha(id);
      return "<span class='selo-fonte' title='" + esc(f ? f.autores + " (" + f.ano + "). " + f.titulo : id) + "'>" + esc(id) + "</span>";
    }).join("");
    return item && item.ilustrativo ? "<span class='selo-ilustrativo'>ilustrativo, sem fonte</span>" : "";
  };

  /* Resumo de cada aba (o que o cartão mostra); null = a aba não tem conteúdo. */
  T.resumos = function (id) {
    var b = PO().bancada(id), r = {};
    var fund = X().fatores(id).filter(function (f) { return f.fundamental; }).length;
    r.material = b.especies.length + " espécie" + (b.especies.length > 1 ? "s" : "");
    var nBancada = b.preparo.length + b.ferramentas.length + b.epi.length;
    var meio = b.meio ? (BioInsight.meios.base(BioInsight.meios.padrao(id)) || {}).curto || "" : "";
    if (meio.length > 14) meio = meio.split(" ")[0]; // nome longo ("Mueller-Hinton ajustado em cátions"): só a 1ª palavra no resumo
    r.bancada = (meio ? meio + " + " : "") + nBancada + " itens";
    r.equipamentos = b.equipamentos.length ? b.equipamentos.length + " ajustado" + (b.equipamentos.length > 1 ? "s" : "") : null;
    r.contexto = fund + " fundamenta" + (fund > 1 ? "is" : "l");
    var c = PO().cobertura(id);
    r.pops = c.com.length ? c.com.length + " de " + c.total : null;
    return r;
  };

  /* Cartão de um procedimento completo (tela Procedimento). */
  T.htmlCartao = function (id, selecionado) {
    var p = P()[id], r = T.resumos(id);
    var pede = ["material", "bancada", "equipamentos", "contexto", "pops"].filter(function (k) { return r[k]; }).map(function (k) {
      return "<button type='button' class='pede' data-ficha='" + id + "' data-aba='" + k + "'>" + ic(ICONE[k]) + "<strong>" + ROTULO[k] + "</strong><span>" + esc(r[k]) + "</span></button>";
    }).join("");
    return "<article class='proc-pronto cor-" + T.cor(id) + "'" + (selecionado ? " aria-current='true'" : "") + ">" +
      "<p class='familia'>" + esc(p.familia) + "</p><h3>" + esc(p.nome) + "</h3><p class='proc-desc'>" + esc(p.descricao) + "</p>" +
      "<div class='proc-pede'>" + pede + "</div>" +
      "<div class='proc-acoes'><button type='button' class='botao' data-proc='" + id + "'>Começar</button>" +
      "<button type='button' class='botao botao-claro' data-exemplo='" + id + "'>Abrir exemplo</button></div></article>";
  };

  /* Linhas de itens: os fundamentais à vista; os demais recolhidos em "mais N". */
  var linha = function (it) {
    return "<li class='item-ficha'><div><strong>" + esc(it.rotulo) + "</strong>" + (it.detalhe ? "<span class='item-valor'>" + esc(it.detalhe) + "</span>" : "") +
      (it.ajuda ? "<small>" + esc(it.ajuda) + "</small>" : "") + "</div><div class='item-selos'>" + T.selo(it) + "</div></li>";
  };
  var listaComMais = function (itens, rotuloMais) {
    var vis = itens.filter(function (i) { return i.fundamental; }), resto = itens.filter(function (i) { return !i.fundamental; });
    if (!vis.length) { vis = resto.slice(0, 2); resto = resto.slice(2); }
    return "<ul class='lista-ficha'>" + vis.map(linha).join("") + "</ul>" +
      (resto.length ? "<details class='mais'><summary>" + esc(rotuloMais || "Mais") + " " + resto.length + " ite" + (resto.length > 1 ? "ns" : "m") + "</summary><ul class='lista-ficha'>" + resto.map(linha).join("") + "</ul></details>" : "");
  };

  var painelMaterial = function (id, b) {
    return "<h4>Espécies com dados no app</h4><div class='chips-linha'>" + b.especies.map(function (n) { return "<span class='chip chip-ok'>" + esc(nomeCurto(n)) + "</span>"; }).join("") + "</div>" +
      "<p class='nota'>Outra espécie também serve: a análise usa as fichas gerais do procedimento.</p>" +
      (b.material.length ? "<h4>O material que entra</h4>" + listaComMais(b.material, "Mais") : "");
  };
  var checklist = function (itens) {
    return "<ul class='lista-bancada'>" + itens.map(function (it) {
      return "<li><span class='marca' aria-hidden='true'></span><div><strong>" + esc(it.rotulo) + "</strong>" + (it.detalhe ? " <span class='item-valor'>" + esc(it.detalhe) + "</span>" : "") + "</div><div class='item-selos'>" + T.selo(it) + "</div></li>";
    }).join("") + "</ul>";
  };
  var painelBancada = function (id, b) {
    var html = "";
    if (b.meio) html += "<h4>Meio: " + esc(b.meio.rotulo) + "</h4><ul class='lista-meio'>" + b.meio.componentes.map(function (c) {
      return "<li><span>" + esc(c.rotulo) + "</span><span class='num'>" + (c.valor === null ? "a definir" : esc(BioInsight.fmt ? BioInsight.fmt(c.valor) : c.valor) + " " + esc(c.unidade)) + "</span></li>";
    }).join("") + "</ul>";
    if (b.preparo.length) html += "<h4>Preparo</h4>" + checklist(b.preparo);
    if (b.ferramentas.length) html += "<h4>Ferramentas</h4>" + checklist(b.ferramentas);
    if (b.epi.length) html += "<h4>EPI e assepsia</h4>" + checklist(b.epi);
    return html;
  };
  T.htmlEquipamento = function (e) {
    return "<article class='equip'><h4>" + esc(e.nome) + "</h4>" + (e.para ? "<p>" + esc(e.para) + "</p>" : "") +
      (e.ajustes && e.ajustes.length ? "<dl class='ajustes'>" + e.ajustes.map(function (a) {
        return "<div><dt>" + esc(a.parametro) + "</dt><dd><span class='num'>" + esc(a.valor) + "</span>" + T.selo(a) + "</dd></div>";
      }).join("") + "</dl>" : "") + "</article>";
  };
  var painelContexto = function (id) {
    return (BioInsight.AREAS_CONTEXTO || []).map(function (a) {
      var itens = X().fatores(id).filter(function (f) { return f.area === a.id; }).map(function (f) {
        var ref = X().referencia(f) || {};
        return { rotulo: f.rotulo, detalhe: ref.texto || "", fontes: ref.fontes || [], ilustrativo: !!ref.ilustrativo, fundamental: !!f.fundamental };
      });
      if (!itens.length) return "";
      var nf = itens.filter(function (i) { return i.fundamental; }).length;
      return "<section class='area-ficha'><h4>" + esc(a.rotulo) + (nf ? " <span class='chip chip-ok'>" + nf + " fundamenta" + (nf > 1 ? "is" : "l") + "</span>" : "") + "</h4>" + listaComMais(itens, "Mais") + "</section>";
    }).join("") + "<p class='nota'>Fundamental: o professor informa, diz \"não sei\" ou aceita a referência. Os demais ficam na referência até serem informados.</p>";
  };
  var painelPops = function (id) {
    var c = PO().cobertura(id);
    return "<p class='nota' style='margin-top:0'>" + c.com.length + " de " + c.total + " decisões deste procedimento já têm POP: como executar na bancada, passo a passo.</p><ul class='lista-pops'>" + c.com.map(function (k) {
      var pop = PO().obter(k);
      return "<li><button type='button' class='pop-item' data-pop='" + k + "'><strong>" + esc(pop.titulo) + "</strong><span>" + esc(pop.objetivo || "") + "</span><span class='pop-n'>" + pop.passos.length + " passos</span></button></li>";
    }).join("") + "</ul>";
  };

  /* Corpo da ficha do procedimento (modal). */
  T.htmlFicha = function (id) {
    var b = PO().bancada(id), r = T.resumos(id), p = P()[id];
    var paineis = { material: painelMaterial(id, b), bancada: painelBancada(id, b), contexto: painelContexto(id) };
    if (r.equipamentos) paineis.equipamentos = b.equipamentos.map(T.htmlEquipamento).join("");
    if (r.pops) paineis.pops = painelPops(id);
    var ordem = ["material", "bancada", "equipamentos", "contexto", "pops"].filter(function (k) { return paineis[k]; });
    return "<p class='modal-dados'>" + ic("i-dados") + "<span><strong>Dados que você vai inserir:</strong> " + esc(p.colunas || "") + "</span></p>" +
      "<div class='abas-modal' role='tablist'>" + ordem.map(function (k) { return "<button type='button' role='tab' data-aba-modal='" + k + "'>" + ic(ICONE[k]) + ROTULO[k] + "</button>"; }).join("") + "</div>" +
      ordem.map(function (k) { return "<section class='painel-modal' data-painel-modal='" + k + "' role='tabpanel'>" + paineis[k] + "</section>"; }).join("") +
      "<div class='modal-rodape'><button type='button' class='botao' data-comecar='" + id + "'>Começar com " + esc(p.nome) + "</button></div>";
  };

  /* Normas do POP que segue a norma oficial: vêm antes dos passos; as abertas com botão, as pagas como "só referência". */
  T.htmlNormasPop = function (pop) {
    var lista = (pop.normas || []).map(function (n) {
      var paga = /\bpaga\b/i.test(n.titulo || ""), aberta = !!n.url && !paga;
      var titulo = esc(n.orgao + (n.ano ? " (" + n.ano + ")" : "") + ". " + String(n.titulo || "").replace(/\s*\((paga[^)]*)\)\s*$/i, ""));
      return "<li class='" + (aberta ? "norma-aberta" : "norma-ref") + "'><span class='norma-texto'>" + titulo + "</span>" +
        (aberta ? "<a class='botao botao-pequeno botao-claro' href='" + esc(n.url) + "' target='_blank' rel='noopener'>Abrir norma</a>" :
          "<span class='chip chip-aviso'>" + (paga ? "paga: só referência" : "conferir na edição vigente") + "</span>") + "</li>";
    });
    return lista.length ? "<h4>Norma oficial</h4><p class='nota norma-nota'>O método está no documento. Aqui só fica o caminho até ele.</p><ul class='pop-normas'>" + lista.join("") + "</ul>" : "";
  };

  /* POP de uma decisão: separar, equipamentos com ajuste, passos animados, segurança, conferir, fontes. */
  T.htmlPop = function (idOpcao) {
    var pop = PO().obter(idOpcao); if (!pop) return "";
    var proc = idOpcao.split(".")[0], html = "<p class='pop-objetivo'>" + esc(pop.objetivo || "") + "</p>";
    if ((pop.materiais || []).length) html += "<h4>Separar</h4><ul class='lista-bancada'>" + pop.materiais.map(function (m) { return "<li><span class='marca' aria-hidden='true'></span><div>" + esc(m) + "</div></li>"; }).join("") + "</ul>";
    var eqs = (pop.equipamentos || []).map(function (e) { return PO().equipamento(proc, e); }).filter(Boolean);
    if (eqs.length) html += "<h4>Equipamentos</h4><div class='equips'>" + eqs.map(T.htmlEquipamento).join("") + "</div>";
    if (pop.segueNorma) html += T.htmlNormasPop(pop);
    html += "<h4>" + (pop.segueNorma ? "O que fazer neste ensaio" : "Passo a passo") + "</h4><ol class='passos-pop'>" + pop.passos.map(function (s, i) {
      return "<li style='--i:" + i + "'><span class='passo-n'>" + (i + 1) + "</span><div><p>" + esc(s.texto) + "</p>" +
        (s.tempo || s.cuidado || (s.fontes || []).length || s.ilustrativo ? "<div class='passo-extra'>" + (s.tempo ? "<span class='chip chip-neutro'>" + esc(s.tempo) + "</span>" : "") + T.selo(s) +
          (s.cuidado ? "<span class='passo-cuidado'>" + esc(s.cuidado) + "</span>" : "") + "</div>" : "") + "</div></li>";
    }).join("") + "</ol>";
    if ((pop.seguranca || []).length) html += "<div class='pop-seguranca'><strong>Segurança</strong><ul>" + pop.seguranca.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div>";
    if (pop.conferir) html += "<p class='pop-conferir'><strong>Como conferir:</strong> " + esc(pop.conferir) + "</p>";
    var refs = (pop.fontes || []).map(function (id) {
      var f = ficha(id); if (!f) return "";
      return "<li><span class='selo-fonte'>" + esc(id) + "</span> " + esc(f.autores + " (" + f.ano + "). " + f.titulo + ". " + (f.periodico || "")) + (f.doi ? " <a href='https://doi.org/" + esc(f.doi) + "' target='_blank' rel='noopener'>doi:" + esc(f.doi) + "</a>" : "") + "</li>";
    }).concat(pop.segueNorma ? [] : (pop.normas || []).map(function (n) { return "<li><span class='chip chip-neutro'>norma</span> " + esc(n.orgao + " (" + (n.ano || "s.d.") + "). " + n.titulo) + (n.url ? " <a href='" + esc(n.url) + "' target='_blank' rel='noopener'>abrir</a>" : "") + "</li>"; }))
      .concat((pop.livros || []).map(function (l) { return "<li><span class='chip chip-neutro'>livro</span> " + esc(l.titulo + (l.edicao ? ", " + l.edicao : "") + (l.capitulo ? ", cap. " + l.capitulo : "") + ", p. " + l.paginas) + "</li>"; }));
    if (refs.length) html += "<h4>Fontes</h4><ul class='pop-fontes'>" + refs.join("") + "</ul>";
    return html + "<p class='nota'>" + (pop.segueNorma ? "Este POP aponta o documento oficial; o método não foi reescrito aqui e nenhum valor foi tirado de norma paga." : "Passos escritos com palavras nossas a partir das fontes; valor sem ficha aparece como \"ilustrativo, sem fonte\".") + " Revisado em " + esc(pop.revisado || "—") + ".</p>";
  };

  BioInsight.telasProcedimento = T;
})();
