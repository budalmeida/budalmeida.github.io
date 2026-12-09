/* BioInsight — tela "Meio e substrato": meio-base do catálogo (dados/meios.js), componentes
   editáveis, variáveis (pH, base do açúcar) e o balanço calculado por js/meios.js.
   A escolha fica em BioInsight.estado.meio[proc] = { base, componentes?: [[id, valor]], variaveis? }.
   O que varia por tratamento (dose de BAP de cada linha, antimicrobiano testado) fica na tabela de dados. */

var BioInsight = window.BioInsight || {};

(function () {
  var esc = function (s) { return BioInsight.UI.esc(s); };
  var f = function (x) { return BioInsight.fmt(x); };
  var M = function () { return BioInsight.meios; };
  var CLASSE = { carbono: "Fonte de carbono", sal: "Sais", bloco: "Micronutrientes e vitaminas", complexo: "Ingredientes complexos", gelificante: "Gelificantes", regulador: "Reguladores", cation: "Cátions" };
  var BASES_ACUCAR = [["ART", "ART (açúcares redutores totais, em hexose)"], ["sacarose", "sacarose (medida como sacarose)"], ["glicose", "glicose"]];

  var ficha = function (id) { return (BioInsight.FICHAS || []).filter(function (x) { return x.id === id; })[0]; };
  var htmlFontes = function (ids) {
    return (ids || []).map(function (id) {
      var fi = ficha(id); if (!fi) return "";
      var autor = String(fi.autores || "").split(/[,;]/)[0];
      return "<li><strong>" + esc(fi.id) + "</strong> " + esc(autor) + " (" + fi.ano + "). " + esc(fi.titulo) + (fi.doi ? " <a href='https://doi.org/" + esc(fi.doi) + "' target='_blank' rel='noopener'>DOI</a>" : "") + "</li>";
    }).join("");
  };

  /* Lista editável: na primeira edição, copia os componentes da base. */
  var garantirLista = function (proc, escolha) {
    if (escolha.componentes) return escolha.componentes;
    var r = M().resolver(proc, { base: escolha.base });
    escolha.componentes = r.componentes.map(function (c) { return [c.id, c.valor === null ? "" : c.valor]; });
    return escolha.componentes;
  };

  /* Componentes que os meios-base deste procedimento usam vêm primeiro, por classe; os demais
     ficam no fim, em "Outros componentes" (continuam escolhíveis, sem poluir a lista). */
  var opcoesComponente = function (atual, proc) {
    var usados = {};
    M().basesDe(proc).forEach(function (id) { var b = M().base(id) || {}; (b.componentes || []).concat(b.complementos || []).forEach(function (par) { usados[par[0]] = true; }); });
    var grupos = {}, outros = [];
    Object.keys(BioInsight.COMPONENTES).forEach(function (id) {
      var c = BioInsight.COMPONENTES[id];
      if (usados[id] || id === atual) (grupos[c.classe] = grupos[c.classe] || []).push(id); else outros.push(id);
    });
    var opcao = function (id) { return "<option value='" + id + "'" + (id === atual ? " selected" : "") + ">" + esc(BioInsight.COMPONENTES[id].rotulo) + "</option>"; };
    return Object.keys(CLASSE).filter(function (k) { return grupos[k]; }).map(function (k) {
      return "<optgroup label='" + esc(CLASSE[k]) + "'>" + grupos[k].map(opcao).join("") + "</optgroup>";
    }).join("") + (outros.length ? "<optgroup label='Outros componentes'>" + outros.map(opcao).join("") + "</optgroup>" : "");
  };

  var chipFaixa = function (idFaixa, valor) {
    var d = BioInsight.faixas.discretizar(idFaixa, valor), fx = BioInsight.faixas.obter(idFaixa);
    if (!d || !fx) return "";
    var tipico = fx.tipico && valor >= fx.tipico[0] && valor <= fx.tipico[1];
    return "<span class='chip chip-" + (tipico ? "ok" : "aviso") + "' title='" + esc(d.significado) + "'>" + esc(fx.grandeza) + ": " + esc(d.rotulo) + "</span>";
  };

  var htmlResumo = function (proc, escolha) {
    var meio = M().resolver(proc, escolha), a = M().analisar(meio, proc), v = M().variaveis(proc, meio);
    var linhas = [];
    if (a.mgL.N > 0) linhas.push(["Nitrogênio total", f(a.mgL.N) + " mg/L" + (a.NH4 + a.NO3 > 0 ? " (NH₄⁺ " + f(a.NH4 * 1000) + " · NO₃⁻ " + f(a.NO3 * 1000) + ")" : "")]);
    if (a.cn) linhas.push(["Relação C:N", f(a.cn) + ":1"]);
    if (a.acucarTotal) linhas.push(["Fonte de carbono", f(a.acucarTotal) + " g/L"]);
    if (a.gelificante) linhas.push(["Gelificante", a.gelificante.rotulo + " " + f(a.gelificante.gL) + " g/L"]);
    if (a.mgL.Ca > 0) linhas.push(["Cálcio", f(a.mgL.Ca) + " mg/L"]);
    if (a.mgL.Mg > 0) linhas.push(["Magnésio", f(a.mgL.Mg) + " mg/L"]);
    var chips = [];
    if (v.sacarose !== undefined) chips.push(chipFaixa("micro.sacarose", v.sacarose));
    if (v.agar !== undefined) chips.push(chipFaixa("micro.agar", v.agar));
    if (v.gelana !== undefined) chips.push(chipFaixa("micro.gelana", v.gelana));
    if (proc === "cim" && v.ph !== undefined) chips.push(chipFaixa("cim.ph", v.ph));
    var R = BioInsight.relacoes.rotuloMetrica;
    var vai = Object.keys(v).map(function (k) { var x = v[k]; return esc(R("ctx." + k).replace(/ \(.*\)$/, "")) + ": " + esc(typeof x === "number" ? f(x) : typeof x === "boolean" ? (x ? "sim" : "não") : x); });
    return "<h3 class='sub' style='margin-top:0'>Balanço do meio</h3>" +
      (linhas.length ? "<dl class='meio-balanco'>" + linhas.map(function (l) { return "<dt>" + esc(l[0]) + "</dt><dd>" + esc(l[1]) + "</dd>"; }).join("") + "</dl>" : "<p class='nota'>Sem elementos quantificados.</p>") +
      (chips.join("") ? "<p class='chips-meio'>" + chips.join("") + "</p>" : "") +
      a.avisos.map(function (t) { return "<p class='nota'>" + esc(t) + "</p>"; }).join("") +
      "<h3 class='sub'>O que o meio informa ao ensaio</h3><p class='nota' style='margin-top:0'>Vai para as relações, as decisões e o juiz: " + (vai.length ? vai.join(" · ") : "nada ainda") + ".</p>";
  };

  var desenhar = function (caixa, proc, estado, ganchos) {
    ganchos = ganchos || {};
    if (!proc) { caixa.innerHTML = "<div class='vazio'>Escolha um procedimento primeiro. <a href='#/procedimento'>Ir para Procedimento</a></div>"; return; }
    var bases = M().basesDe(proc), nome = BioInsight.PROCEDIMENTOS[proc].nome;
    if (!bases.length) {
      caixa.innerHTML = "<div class='cartao'><h2>Meio e substrato</h2><p>" + esc(nome) + " ainda não tem catálogo de meios. Hoje, meio e contexto detalhado existem só nos procedimentos marcados como completos.</p>" +
        "<p class='nota'>A análise deste procedimento parte direto dos dados, com as fichas dele. <a href='#/dados'>Ir para os dados</a></p></div>";
      return;
    }
    if (!estado.meio[proc] || bases.indexOf(estado.meio[proc].base) < 0) estado.meio[proc] = { base: M().padrao(proc) };
    var escolha = estado.meio[proc], base = M().base(escolha.base);
    var lista = escolha.componentes || M().resolver(proc, { base: escolha.base }).componentes.map(function (c) { return [c.id, c.valor === null ? "" : c.valor]; });
    var vars = escolha.variaveis || {}, ph = vars.ph !== undefined ? vars.ph : base.ph;
    caixa.innerHTML = "<div class='meio-grade'><div class='cartao'>" +
      "<h2>Meio e substrato</h2><p class='nota' style='margin-top:0'>A base fixa do ensaio. O que varia por tratamento (a dose de regulador de cada linha, o antimicrobiano testado) fica na tabela de dados, e o app junta os dois na análise.</p>" +
      "<div class='campos campos-3'><label class='campo-largo'>Meio-base<select data-meio='base'>" + bases.map(function (id) { var b = M().base(id); return "<option value='" + id + "'" + (id === escolha.base ? " selected" : "") + ">" + esc(b.rotulo) + "</option>"; }).join("") + "</select></label>" +
      (proc === "etanol" ? "<label>Açúcar medido como<select data-meio='baseAcucar'>" + BASES_ACUCAR.map(function (o) { var atual = vars.baseAcucar || base.baseAcucar; return "<option value='" + o[0] + "'" + (o[0] === atual ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select></label>"
        : "<label>pH do meio<input type='text' inputmode='decimal' data-meio='ph' value='" + esc(ph === undefined ? "" : String(ph).replace(".", ",")) + "' placeholder='ex.: 5,8'></label>") + "</div>" +
      (base.nota ? "<p class='nota'>" + esc(base.nota) + "</p>" : "") +
      "<div class='rolagem'><table class='tabela tabela-compacta meio-tabela'><thead><tr><th>Componente</th><th>Concentração</th><th>Unidade</th><th>Na teia</th><th></th></tr></thead><tbody>" +
      lista.map(function (par, i) {
        var c = BioInsight.COMPONENTES[par[0]] || {}, k = M().conceitoDe(par[0], proc);
        var semValor = proc === "etanol" && c.classe === "carbono" && (par[1] === "" || par[1] === null);
        return "<tr><td><select data-linha='" + i + "' data-campo='id'>" + opcoesComponente(par[0], proc) + "</select></td>" +
          "<td><input type='text' inputmode='decimal' data-linha='" + i + "' data-campo='valor' value='" + esc(par[1] === null ? "" : String(par[1]).replace(".", ",")) + "'" + (semValor ? " placeholder='da 1ª linha dos dados'" : "") + "></td>" +
          "<td>" + esc(c.unidade || "") + "</td><td>" + (k ? "<button type='button' class='link-botao' data-conceito-meio='" + esc(k) + "'>" + esc(BioInsight.conceitos.rotulo(k)) + "</button>" : "—") + "</td>" +
          "<td><button type='button' class='link-botao' data-remover='" + i + "' aria-label='Remover " + esc(c.rotulo || "") + "'>remover</button></td></tr>";
      }).join("") + "</tbody></table></div>" +
      "<p><button type='button' class='botao botao-claro botao-pequeno' data-meio='adicionar'>+ componente</button></p>" +
      "<details class='nota'><summary>Fontes deste meio</summary><ul class='fontes-relacao'>" + htmlFontes(base.fontes) + "</ul></details>" +
      "</div><div class='cartao' id='resumo-meio'>" + htmlResumo(proc, escolha) + "</div></div>";

    var resumo = caixa.querySelector("#resumo-meio");
    var mudou = function (redesenhar) { if (ganchos.aoMudar) ganchos.aoMudar(); if (redesenhar) desenhar(caixa, proc, estado, ganchos); else resumo.innerHTML = htmlResumo(proc, escolha); };
    caixa.onchange = function (ev) {
      var el = ev.target;
      if (el.getAttribute("data-meio") === "base") { estado.meio[proc] = { base: el.value }; escolha = estado.meio[proc]; mudou(true); return; }
      if (el.getAttribute("data-meio") === "baseAcucar") { escolha.variaveis = escolha.variaveis || {}; escolha.variaveis.baseAcucar = el.value; mudou(false); return; }
      if (el.getAttribute("data-campo") === "id") { garantirLista(proc, escolha)[+el.getAttribute("data-linha")][0] = el.value; mudou(true); }
    };
    caixa.oninput = function (ev) {
      var el = ev.target;
      if (el.getAttribute("data-meio") === "ph") { escolha.variaveis = escolha.variaveis || {}; escolha.variaveis.ph = el.value.trim(); mudou(false); return; }
      if (el.getAttribute("data-campo") === "valor") { garantirLista(proc, escolha)[+el.getAttribute("data-linha")][1] = el.value.trim(); mudou(false); }
    };
    caixa.onclick = function (ev) {
      var rem = ev.target.closest("[data-remover]"), add = ev.target.closest("[data-meio='adicionar']"), con = ev.target.closest("[data-conceito-meio]");
      if (rem) { garantirLista(proc, escolha).splice(+rem.getAttribute("data-remover"), 1); mudou(true); }
      if (add) { garantirLista(proc, escolha).push(["sacarose", ""]); mudou(true); }
      if (con && ganchos.aoConceito) ganchos.aoConceito(con.getAttribute("data-conceito-meio"));
    };
  };

  /* Texto curto do meio para o cabeçalho e a faixa do exemplo: "MS + sacarose 30 g/L + ágar 7 g/L". */
  var resumoCurto = function (proc, escolha) {
    if (!escolha || !M().basesDe(proc).length) return "";
    var meio = M().resolver(proc, escolha);
    if (!meio) return "";
    var extras = meio.componentes.filter(function (c) { return ["carbono", "gelificante", "regulador", "cation"].indexOf(c.classe) >= 0 && c.valor !== null; })
      .map(function (c) { var comp = BioInsight.COMPONENTES[c.id]; return (comp.curto || comp.rotulo.toLowerCase()) + " " + f(c.valor) + " " + c.unidade; });
    return [meio.curto].concat(extras).join(" + ");
  };

  BioInsight.telasMeio = { desenhar: desenhar, resumoCurto: resumoCurto };
})();
