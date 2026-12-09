/* BioInsight — tela "Contexto do experimento": os dados que cercam a tabela (material,
   ferramentas, preparo e desinfestação, ambiente, EPI), vindos do catálogo dados/contexto.js.
   Os valores ficam em BioInsight.estado.condicoes[proc]; a origem "exemplo" em estado.origens[proc].
   Campo vazio mostra a referência (com fonte ou ilustrativa) e não entra nas regras nem no juiz. */

var BioInsight = window.BioInsight || {};

(function () {
  var esc = function (s) { return BioInsight.UI.esc(s); };
  var X = function () { return BioInsight.contexto; };
  var NAO_SEI = function () { return BioInsight.CONTEXTO_NAO_SEI; };
  var NA = function () { return BioInsight.CONTEXTO_NAO_SE_APLICA; };
  var ficha = function (id) { return (BioInsight.FICHAS || []).filter(function (x) { return x.id === id; })[0]; };
  var linkFicha = function (id) {
    var fi = ficha(id); if (!fi) return esc(id);
    var autor = String(fi.autores || "").split(/[,;]/)[0];
    return "<a href='" + (fi.doi ? "https://doi.org/" + esc(fi.doi) : "#/conceitos") + "' target='_blank' rel='noopener' title='" + esc(autor + " (" + fi.ano + "). " + fi.titulo) + "'>" + esc(id) + "</a>";
  };
  var num = function (v) { return v === undefined || v === null ? "" : String(v).replace(".", ","); };

  /* ---------- um fator ---------- */
  var htmlEntrada = function (fa, v) {
    var st = X().estado(v), val = st === "valor" ? v : "";
    var d = "data-fator='" + esc(fa.id) + "'";
    if (fa.tipo === "escolha") {
      return "<select " + d + "><option value=''>" + (st === "vazio" ? "referência" : "—") + "</option>" + fa.opcoes.map(function (op) {
        return "<option value='" + esc(op) + "'" + (op === val ? " selected" : "") + ">" + esc(op) + "</option>";
      }).join("") + "</select>";
    }
    if (fa.tipo === "simnao") {
      return "<select " + d + "><option value=''>" + (st === "vazio" ? "referência" : "—") + "</option><option value='sim'" + (val === "sim" ? " selected" : "") + ">sim</option><option value='não'" + (val === "não" ? " selected" : "") + ">não</option></select>";
    }
    if (fa.tipo === "etapas") return htmlEtapas(fa, st === "valor" ? X().limparEtapas(v) : null);
    return "<input type='text' " + d + (fa.tipo === "numero" ? " inputmode='decimal'" : "") + " value='" + esc(fa.tipo === "numero" ? num(val) : val) + "' placeholder='" + esc(st === "vazio" ? "referência" : "") + "'>";
  };

  var htmlEtapas = function (fa, lista) {
    var T = BioInsight.ETAPAS_PREPARO, AG = BioInsight.AGITACAO_ETAPA;
    if (!lista) return "<p class='nota' style='margin:4px 0'>Usando a referência. <button type='button' class='link-botao' data-etapas='copiar' data-fator='" + esc(fa.id) + "'>Editar a partir da referência</button> · <button type='button' class='link-botao' data-etapas='nova' data-fator='" + esc(fa.id) + "'>Começar do zero</button></p>";
    return "<ol class='etapas-lista'>" + lista.map(function (e, i) {
      var t = T[e.tipo] || {};
      var campo = function (k, unid, larg) { return "<label class='etapa-campo'><span>" + esc(unid) + "</span><input type='text' inputmode='decimal' data-etapa='" + i + "' data-k='" + k + "' value='" + esc(num(e[k])) + "' style='width:" + (larg || 5) + "em'></label>"; };
      return "<li class='etapa'><select data-etapa='" + i + "' data-k='tipo'>" + Object.keys(T).map(function (id) { return "<option value='" + id + "'" + (id === e.tipo ? " selected" : "") + ">" + esc(T[id].rotulo) + "</option>"; }).join("") + "</select>" +
        (t.conc ? campo("conc", t.conc) : "") + (t.tempo ? campo("tempo", t.tempo) : "") + (t.vezes ? campo("vezes", "vezes", 3) : "") +
        (t.vezes ? "" : "<label class='etapa-campo'><span>agitação</span><select data-etapa='" + i + "' data-k='agitacao'>" + AG.map(function (a) { return "<option" + ((e.agitacao || "sem agitação") === a ? " selected" : "") + ">" + esc(a) + "</option>"; }).join("") + "</select></label>") +
        "<label class='etapa-campo'><span>hora</span><input type='time' data-etapa='" + i + "' data-k='hora' value='" + esc(e.hora || "") + "'></label>" +
        "<span class='etapa-botoes'><button type='button' class='link-botao' data-mover='" + i + "' data-dir='-1' aria-label='Subir etapa'" + (i ? "" : " disabled") + ">↑</button><button type='button' class='link-botao' data-mover='" + i + "' data-dir='1' aria-label='Descer etapa'" + (i < lista.length - 1 ? "" : " disabled") + ">↓</button><button type='button' class='link-botao' data-tirar='" + i + "' aria-label='Remover etapa'>remover</button></span></li>";
    }).join("") + "</ol><p style='margin:6px 0 0'><button type='button' class='botao botao-claro botao-pequeno' data-etapas='mais' data-fator='" + esc(fa.id) + "'>+ etapa</button> <button type='button' class='link-botao' data-etapas='referencia' data-fator='" + esc(fa.id) + "'>voltar à referência</button></p>";
  };

  var htmlReferencia = function (ref) {
    if (!ref) return "";
    if (ref.ilustrativo) return "<span class='ref-contexto ref-ilustrativa' title='Valor plausível, sem fonte: não vai ao juiz nem sustenta decisão'>Referência ilustrativa, sem fonte: " + esc(ref.texto) + "</span>";
    return "<span class='ref-contexto ref-fonte'>Referência: " + esc(ref.texto) + " · " + ref.fontes.map(linkFicha).join(", ") + "</span>";
  };

  var htmlFator = function (proc, fa, v, origens) {
    var p = X().proveniencia(proc, (function () { var o = {}; o[fa.id] = v; return o; })(), origens)[X().fatores(proc).indexOf(fa)];
    var ef = X().efeitos(proc, fa.id), nh = (fa.hipoteses || []).length;
    var ORIGEM = { "informado": ["informado", "ok"], "exemplo": ["do exemplo", "neutro"], "referência": ["referência", "cinza"] };
    var o = ORIGEM[p.origem] || [p.origem, "neutro"], st = p.estado;
    var chips = "<span class='chip chip-" + o[1] + "'>" + o[0] + "</span>" +
      (p.difere ? "<span class='chip chip-aviso'>fora da referência</span>" : "") +
      (ef.decisoes.length || ef.relacoes.length ? "<span class='chip chip-ok' title='Com fonte: " + esc(ef.decisoes.concat(ef.relacoes).join(", ")) + "'>muda a interpretação</span>" : "") +
      (nh ? "<span class='chip chip-neutro' title='Efeito plausível ainda sem ficha: aparece como hipótese a testar'>hipótese sem fonte</span>" : "");
    return "<div class='fator" + (fa.tipo === "etapas" ? " fator-largo" : "") + "' data-linha-fator='" + esc(fa.id) + "'>" +
      "<div class='fator-cab'><label for='f-" + esc(fa.id) + "'>" + esc(fa.rotulo) + (fa.unidade ? " <span class='nota-inline'>(" + esc(fa.unidade) + ")</span>" : "") + "</label><span class='fator-chips'>" + chips + "</span></div>" +
      "<div class='fator-entrada'>" + htmlEntrada(fa, v).replace("data-fator=", "id='f-" + esc(fa.id) + "' data-fator=") +
      "<span class='fator-status'><button type='button' class='link-botao' data-status='naosei' data-fator='" + esc(fa.id) + "' aria-pressed='" + (st === "nao-sei") + "'>não sei</button>" +
      "<button type='button' class='link-botao' data-status='na' data-fator='" + esc(fa.id) + "' aria-pressed='" + (st === "nao-se-aplica") + "'>não se aplica</button></span></div>" +
      htmlReferencia(p.referencia) + (fa.ajuda ? "<small class='ajuda'>" + esc(fa.ajuda) + "</small>" : "") + "</div>";
  };

  /* "x de y informados" e os fundamentais que ainda estão na referência */
  var htmlResumo = function (proc, valores) {
    var falta = X().faltando(proc, valores);
    return esc(X().resumo(proc, valores)) + (falta.length ? " <span class='chip chip-aviso'>" + falta.length + (falta.length > 1 ? " fundamentais" : " fundamental") + " na referência: " + esc(falta.map(function (x) { return x.rotulo.toLowerCase(); }).join(", ")) + "</span>" : "");
  };

  /* ---------- a tela ---------- */
  var desenhar = function (caixa, proc, estado, ganchos) {
    ganchos = ganchos || {};
    if (!proc) { caixa.innerHTML = "<div class='vazio'>Escolha um procedimento primeiro. <a href='#/procedimento'>Ir para Procedimento</a></div>"; return; }
    var nome = BioInsight.PROCEDIMENTOS[proc].nome;
    if (!X().temCatalogo(proc)) {
      caixa.innerHTML = "<div class='cartao'><h2>Contexto do experimento</h2><p>" + esc(nome) + " ainda não tem catálogo de dados de contexto. Hoje, meio e contexto detalhado existem só nos procedimentos marcados como completos.</p><p class='nota'>A análise deste procedimento parte direto dos dados, com as fichas dele. <a href='#/dados'>Ir para os dados</a></p></div>";
      return;
    }
    if (!estado.condicoes[proc]) estado.condicoes[proc] = {};
    if (!estado.origens) estado.origens = {};
    var valores = estado.condicoes[proc], origens = estado.origens[proc] || {};
    // os fundamentais à vista; o resto, por área, em seções recolhidas (lembradas entre redesenhos)
    var abertas = estado.contextoAbertas = estado.contextoAbertas || {};
    var areas = X().areas(proc), todos = X().fatores(proc);
    var fund = todos.filter(function (fa) { return fa.fundamental; });
    var hip = X().hipoteses(proc, BioInsight.opcoes.juntar({}, X().achatar(proc, valores)));
    var fatores = function (lista) { return "<div class='fatores'>" + lista.map(function (fa) { return htmlFator(proc, fa, valores[fa.id], origens); }).join("") + "</div>"; };

    caixa.innerHTML = "<div class='cartao contexto-topo'>" +
      "<h2>Contexto do experimento <span class='selo'>" + esc(nome) + "</span></h2>" +
      "<p class='nota' style='margin-top:0'>O que cerca a tabela e pode mudar a interpretação. Em branco vale a referência; só o que você informa entra nas regras, nas decisões e no juiz.</p>" +
      "<p class='contexto-resumo' id='contexto-resumo'>" + htmlResumo(proc, valores) + "</p></div>" +
      "<section class='cartao contexto-area contexto-fundamentais'><h3 class='sub' style='margin-top:0'>Fundamentais <span class='nota-inline'>informe, diga \"não sei\" ou aceite a referência</span></h3>" + fatores(fund) + "</section>" +
      "<h3 class='titulo-secao contexto-outros'>Outros dados de contexto <span class='nota-inline'>abra só a área que precisar</span></h3>" +
      areas.map(function (a) {
        var deles = todos.filter(function (fa) { return fa.area === a.id && !fa.fundamental; });
        if (!deles.length) return "";
        var inf = deles.filter(function (fa) { return X().estado(valores[fa.id]) !== "vazio"; }).length, fora = deles.filter(function (fa) { return X().difere(fa, valores[fa.id]); }).length;
        return "<details class='cartao contexto-area contexto-recolhida' data-area-ctx='" + a.id + "'" + (abertas[a.id] ? " open" : "") + "><summary><strong>" + esc(a.rotulo) + "</strong>" +
          "<span class='nota-inline'>" + deles.length + " ite" + (deles.length > 1 ? "ns" : "m") + "</span>" +
          (inf ? "<span class='chip chip-ok'>" + inf + " informado" + (inf > 1 ? "s" : "") + "</span>" : "") + (fora ? "<span class='chip chip-aviso'>" + fora + " fora da referência</span>" : "") +
          "<span class='nota-inline contexto-explica'>" + esc(a.explica) + "</span></summary>" + fatores(deles) + "</details>";
      }).join("") +
      "<div class='cartao' id='contexto-hipoteses'" + (hip.length ? "" : " hidden") + ">" + htmlHipoteses(hip) + "</div>";
    caixa.querySelectorAll("[data-area-ctx]").forEach(function (d) { d.addEventListener("toggle", function () { abertas[d.getAttribute("data-area-ctx")] = d.open; }); });

    var mudou = function (redesenhar, idFator) {
      if (idFator && estado.origens[proc]) delete estado.origens[proc][idFator];
      if (ganchos.aoMudar) ganchos.aoMudar();
      if (redesenhar) { desenhar(caixa, proc, estado, ganchos); return; }
      caixa.querySelector("#contexto-resumo").innerHTML = htmlResumo(proc, valores);
      var hp = X().hipoteses(proc, BioInsight.opcoes.juntar({}, X().achatar(proc, valores))), ch = caixa.querySelector("#contexto-hipoteses");
      ch.innerHTML = htmlHipoteses(hp); ch.hidden = !hp.length;
    };
    var lista = function (id) { return Array.isArray(valores[id]) ? valores[id] : (valores[id] = []); };

    caixa.oninput = function (ev) {
      var el = ev.target;
      if (el.tagName === "SELECT") return;
      if (el.hasAttribute("data-etapa")) { lista(el.closest("[data-linha-fator]").getAttribute("data-linha-fator"))[+el.getAttribute("data-etapa")][el.getAttribute("data-k")] = el.value.trim(); mudou(false, el.closest("[data-linha-fator]").getAttribute("data-linha-fator")); return; }
      if (el.hasAttribute("data-fator")) { valores[el.getAttribute("data-fator")] = el.value.trim(); mudou(false, el.getAttribute("data-fator")); }
    };
    caixa.onchange = function (ev) {
      var el = ev.target;
      if (el.tagName === "SELECT" && el.hasAttribute("data-etapa")) {
        var idF = el.closest("[data-linha-fator]").getAttribute("data-linha-fator"), e = lista(idF)[+el.getAttribute("data-etapa")];
        e[el.getAttribute("data-k")] = el.value;
        mudou(el.getAttribute("data-k") === "tipo", idF); return;
      }
      if (el.tagName === "SELECT" && el.hasAttribute("data-fator")) { valores[el.getAttribute("data-fator")] = el.value; mudou(true, el.getAttribute("data-fator")); return; }
      if (el.tagName === "INPUT" && (el.hasAttribute("data-fator") || el.hasAttribute("data-etapa"))) mudou(true);
    };
    caixa.onclick = function (ev) {
      var s = ev.target.closest("[data-status]");
      var et = ev.target.closest("[data-etapas]"), mv = ev.target.closest("[data-mover]"), tr = ev.target.closest("[data-tirar]");
      if (s) {
        var id = s.getAttribute("data-fator"), alvo = s.getAttribute("data-status") === "naosei" ? NAO_SEI() : NA();
        valores[id] = valores[id] === alvo ? "" : alvo; mudou(true, id); return;
      }
      if (et) {
        var idE = et.getAttribute("data-fator"), fa = X().fator(proc, idE), acao = et.getAttribute("data-etapas"), ref = X().referencia(fa);
        if (acao === "copiar") valores[idE] = X().limparEtapas(ref ? ref.valor : []);
        if (acao === "nova") valores[idE] = [{ tipo: "lavagem" }];
        if (acao === "mais") lista(idE).push({ tipo: "enxague", vezes: 1 });
        if (acao === "referencia") valores[idE] = "";
        mudou(true, idE); return;
      }
      if (mv || tr) {
        var idL = (mv || tr).closest("[data-linha-fator]").getAttribute("data-linha-fator"), l = lista(idL);
        if (mv) { var i = +mv.getAttribute("data-mover"), j = i + +mv.getAttribute("data-dir"); if (j >= 0 && j < l.length) { var tmp = l[i]; l[i] = l[j]; l[j] = tmp; } }
        if (tr) { l.splice(+tr.getAttribute("data-tirar"), 1); if (!l.length) valores[idL] = ""; }
        mudou(true, idL);
      }
    };
  };

  var htmlHipoteses = function (hip) {
    return "<h3 class='sub' style='margin-top:0'>Hipóteses a testar neste contexto <span class='nota-inline'>sem fonte ainda: não são recomendações</span></h3>" +
      (hip.length ? "<ul class='lista-hipoteses'>" + hip.map(function (h) { return "<li><strong>" + esc(h.rotulo) + ".</strong> " + esc(h.texto) + (h.testar ? " <span class='nota-inline'>Como testar: " + esc(h.testar) + "</span>" : "") + "</li>"; }).join("") + "</ul>"
        : "<p class='nota' style='margin-top:0'>Nenhuma com o contexto atual. Elas aparecem quando um dado informado foge do usual (por exemplo, pinça afiada em semente ou tegumento ferido).</p>");
  };

  /* Texto curto para o cabeçalho e a faixa da condição de referência. */
  var resumoCurto = function (proc, valores) { return X() && X().temCatalogo(proc) ? X().resumo(proc, valores || {}) : ""; };

  BioInsight.telasContexto = { desenhar: desenhar, resumoCurto: resumoCurto, htmlHipoteses: htmlHipoteses };
})();
