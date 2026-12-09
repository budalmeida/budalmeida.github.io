/* BioInsight — componentes de interface em JS puro: abas, botões segmentados,
   formulário guiado em acordeão e tabela editável (a partir de dados/entradas.js). */

var BioInsight = window.BioInsight || {};

(function () {
  var esc = function (s) {
    return String(s === undefined || s === null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  };
  var E = function () { return BioInsight.entrada; };

  /* Abas: botões com data-sub; mostra o painel de mesmo data-sub dentro de "escopo". */
  var abas = function (grupo, escopo, aoTrocar) {
    var mostrar = function (sub) {
      var bs = grupo.querySelectorAll("button[data-sub]"), ps = escopo.querySelectorAll(".sub-tela[data-sub]");
      for (var i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", String(bs[i].getAttribute("data-sub") === sub));
      for (var j = 0; j < ps.length; j++) ps[j].classList.toggle("sub-ativa", ps[j].getAttribute("data-sub") === sub);
    };
    grupo.addEventListener("click", function (ev) {
      var b = ev.target.closest("button[data-sub]");
      if (!b || b.hidden) return;
      mostrar(b.getAttribute("data-sub"));
      if (aoTrocar) aoTrocar(b.getAttribute("data-sub"));
    });
    return { mostrar: mostrar };
  };

  /* Botões segmentados (data-valor); devolve { valor(), definir(v) }. */
  var segmentado = function (grupo, aoMudar) {
    var definir = function (v, silencioso) {
      var bs = grupo.querySelectorAll("button[data-valor]");
      for (var i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", String(bs[i].getAttribute("data-valor") === v));
      if (!silencioso && aoMudar) aoMudar(v);
    };
    grupo.addEventListener("click", function (ev) { var b = ev.target.closest("button[data-valor]"); if (b) definir(b.getAttribute("data-valor")); });
    return {
      valor: function () { var b = grupo.querySelector("button[aria-pressed='true']"); return b ? b.getAttribute("data-valor") : ""; },
      definir: definir
    };
  };

  var chip = function (texto, tom) { return "<span class='chip chip-" + (tom || "neutro") + "'>" + esc(texto) + "</span>"; };

  /* Unidade com marcador: "{unidade}" é trocado pelo valor do campo de mesmo id. */
  var unidade = function (u, dados) { return String(u || "").replace(/\{(\w+)\}/g, function (_, k) { return dados.campos[k] || ""; }); };

  /* ---------- tabela editável ---------- */
  /* semTitulo: a seção tem só esta tabela, e o título da seção já diz o que ela é. */
  var htmlTabela = function (procId, t, dados, semTitulo) {
    var esq = E().esquema(procId), d = dados.tabelas[t.id], larg = E().largura(esq, t, dados), nRep = E().nRep(esq, t, dados);
    var podeRep = t.repetivel && !t.repetivel.compartilha;
    var cab = "";
    for (var k = 0; k < larg; k++) {
      var c = E().coluna(esq, t, k), u = unidade(c.unidade, dados);
      cab += "<th scope='col'" + (c.repeticao ? " class='col-rep'" : "") + ">" + esc(c.rotulo) + (u ? "<small>" + esc(u) + "</small>" : "") +
        (c.repeticao && podeRep && nRep > (t.repetivel.min || 1) && k === larg - 1 ? "<button type='button' class='mini' data-acao='menos-rep' title='Remover a última repetição'>×</button>" : "") + "</th>";
    }
    if (podeRep && nRep < (t.repetivel.max || 12)) cab += "<th class='col-acao'><button type='button' class='mini mais' data-acao='mais-rep' title='Acrescentar " + esc(t.repetivel.rotulo.toLowerCase()) + "'>+ " + esc(t.repetivel.abrev) + "</button></th>";
    else cab += "<th class='col-acao'></th>";
    var corpo = d.linhas.map(function (l, i) {
      var tds = "";
      for (var k = 0; k < larg; k++) {
        var c = E().coluna(esq, t, k), v = l[k] === undefined ? "" : l[k], chave = t.id + ":" + i + ":" + k;
        if (c.fixo) tds += "<th scope='row' class='celula-fixa'>" + esc(v) + "</th>";
        else if (c.tipo === "leitura") {
          var n = E().normalizarCelula("leitura", v);
          tds += "<td><button type='button' class='leitura' data-celula='" + chave + "' data-valor='" + esc(n) + "' aria-label='" + esc(c.rotulo) + ": " + (n === "+" ? "turvo" : n === "-" ? "límpido" : "vazio") + "'>" +
            (n === "+" ? "+" : n === "-" ? "−" : "·") + "</button></td>";
        } else {
          var ph = k === 0 && i === 0 && t.colunas[0].tipo === "texto" ? "nome" : c.padrao ? c.padrao : "";
          tds += "<td" + (c.tipo === "texto" ? " class='celula-texto'" : "") + "><input type='text' data-celula='" + chave + "' value='" + esc(v) + "'" + (c.tipo === "texto" ? "" : " inputmode='decimal'") +
            (ph ? " placeholder='" + esc(ph) + "'" : "") + " aria-label='" + esc(c.rotulo) + ", linha " + (i + 1) + "'></td>";
        }
      }
      tds += "<td class='col-acao'><span class='estado-linha' data-linha='" + t.id + ":" + i + "'></span>" +
        (t.fixas ? "" : "<button type='button' class='mini apagar' data-acao='apagar' data-linha-i='" + i + "' title='Apagar a linha'>×</button>") + "</td>";
      return "<tr>" + tds + "</tr>";
    }).join("");
    var rodape = "<div class='tabela-rodape'>" + (t.fixas ? "" : "<button type='button' class='link' data-acao='mais-linha'>+ linha</button>") +
      (t.gerador ? "<button type='button' class='link' data-acao='gerar'>" + esc(t.gerador.rotulo) + "</button>" : "") +
      (t.ajuda ? "<span class='ajuda'>" + esc(t.ajuda) + "</span>" : "") + "</div>";
    return "<div class='bloco-tabela' data-tabela='" + t.id + "'>" + (dados && t.rotulo && !semTitulo ? "<h4>" + esc(t.rotulo) + "</h4>" : "") +
      "<div class='rolagem'><table class='editavel'><thead><tr>" + cab + "</tr></thead><tbody>" + corpo + "</tbody></table></div>" + rodape + "</div>";
  };

  var htmlCampo = function (c, dados) {
    var v = dados.campos[c.id] === undefined ? "" : dados.campos[c.id], u = unidade(c.unidade, dados);
    var controle = c.tipo === "escolha"
      ? "<select data-campo='" + c.id + "'>" + c.opcoes.map(function (o) { return "<option" + (o === v ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") + "</select>"
      : "<span class='com-unidade'><input type='text' data-campo='" + c.id + "' value='" + esc(v) + "'" + (c.tipo === "texto" ? "" : " inputmode='decimal'") +
        (c.padrao ? " placeholder='" + esc(c.padrao) + "'" : "") + ">" + (u ? "<span class='unidade'>" + esc(u) + "</span>" : "") + "</span>";
    return "<label>" + esc(c.rotulo) + (c.opcional && c.tipo !== "escolha" ? " <span class='opcional'>opcional</span>" : "") + controle +
      (c.ajuda ? "<span class='ajuda'>" + esc(c.ajuda) + "</span>" : "") + "</label>";
  };

  /* ---------- formulário guiado ---------- */
  /* Monta o acordeão de seções e liga os eventos. aoMudar(dados, validacao) é chamado a cada mudança. */
  var formulario = function (caixa, procId, dados, opcoes) {
    opcoes = opcoes || {};
    var esq = E().esquema(procId), abertas = {};
    esq.secoes.forEach(function (s, i) { abertas[s.id] = s.aberta !== false; });

    var desenhar = function () {
      caixa.innerHTML = "<ol class='acordeao'>" + esq.secoes.map(function (s, i) {
        var campos = (s.campos || []).map(function (id) { return esq.campos.filter(function (c) { return c.id === id; })[0]; }).filter(Boolean);
        var tabelas = (s.tabelas || []).map(function (id) { return esq.tabelas.filter(function (t) { return t.id === id; })[0]; }).filter(Boolean);
        return "<li class='secao-form' data-secao='" + s.id + "'" + (abertas[s.id] ? " data-aberta='sim'" : "") + ">" +
          "<button type='button' class='secao-cabeca' data-acao='alternar' aria-expanded='" + !!abertas[s.id] + "'><span class='secao-num'>" + (i + 1) + "</span>" +
          "<span class='secao-titulo'>" + esc(s.titulo) + "</span><span class='secao-resumo'></span><svg class='seta' viewBox='0 0 24 24'><path d='M6 9l6 6 6-6'/></svg></button>" +
          "<div class='secao-corpo'>" + (campos.length ? "<div class='campos campos-3'>" + campos.map(function (c) { return htmlCampo(c, dados); }).join("") + "</div>" : "") +
          tabelas.map(function (t) { return htmlTabela(procId, t, dados, !campos.length && tabelas.length === 1); }).join("") + "</div></li>";
      }).join("") + "</ol>";
      atualizar();
    };

    /* Aplica a validação sem redesenhar (preserva o foco). */
    var atualizar = function () {
      var v = E().validar(procId, dados);
      var cels = caixa.querySelectorAll("[data-celula]");
      for (var i = 0; i < cels.length; i++) {
        var nivel = v.celulas[cels[i].getAttribute("data-celula")];
        cels[i].classList.toggle("cel-erro", nivel === "erro");
        cels[i].classList.toggle("cel-aviso", nivel === "aviso");
        var p = v.erros.concat(v.avisos).filter(function (e) { return e.tabela + ":" + e.linha + ":" + e.coluna === cels[i].getAttribute("data-celula"); })[0];
        cels[i].title = p ? p.msg : "";
      }
      var estados = caixa.querySelectorAll(".estado-linha");
      for (var j = 0; j < estados.length; j++) {
        var lin = estados[j].getAttribute("data-linha").split(":"), t = esq.tabelas.filter(function (x) { return x.id === lin[0]; })[0];
        var l = dados.tabelas[lin[0]].linhas[+lin[1]], cheia = l && E().linhaPreenchida(t, l);
        var temErro = v.erros.some(function (e) { return e.tabela === lin[0] && e.linha === +lin[1]; }), temAviso = v.avisos.some(function (e) { return e.tabela === lin[0] && e.linha === +lin[1]; });
        estados[j].className = "estado-linha " + (!cheia ? "" : temErro ? "linha-erro" : temAviso ? "linha-aviso" : "linha-ok");
        estados[j].title = !cheia ? "" : temErro ? "Linha com erro" : temAviso ? "Linha com aviso" : "Linha válida";
      }
      esq.secoes.forEach(function (s, i) {
        var li = caixa.querySelector("[data-secao='" + s.id + "']");
        if (!li) return;
        var daSecao = function (e) { return (s.tabelas || []).indexOf(e.tabela) >= 0 || (s.campos || []).indexOf(e.campo) >= 0; };
        var erros = v.erros.filter(daSecao).length, avisos = v.avisos.filter(daSecao).length;
        var cheias = (s.tabelas || []).reduce(function (n, tid) { var t = esq.tabelas.filter(function (x) { return x.id === tid; })[0]; return n + dados.tabelas[tid].linhas.filter(function (l) { return E().linhaPreenchida(t, l); }).length; }, 0);
        var ok = !erros && (cheias > 0 || !(s.tabelas || []).length);
        li.setAttribute("data-estado", erros ? "erro" : ok ? "ok" : "vazio");
        li.querySelector(".secao-num").textContent = erros ? "!" : ok ? "✓" : String(i + 1);
        li.querySelector(".secao-resumo").innerHTML = ((s.tabelas || []).length ? chip(cheias + " linha" + (cheias === 1 ? "" : "s"), "neutro") : "") +
          (erros ? chip(erros + " erro" + (erros > 1 ? "s" : ""), "erro") : "") + (avisos ? chip(avisos + " aviso" + (avisos > 1 ? "s" : ""), "aviso") : "");
      });
      if (opcoes.aoMudar) opcoes.aoMudar(dados, v);
      return v;
    };

    var mudou = function () { if (opcoes.aoEditar) opcoes.aoEditar(); atualizar(); };

    caixa.oninput = function (ev) {
      var el = ev.target;
      if (el.hasAttribute("data-celula")) { var p = el.getAttribute("data-celula").split(":"); dados.tabelas[p[0]].linhas[+p[1]][+p[2]] = el.value; mudou(); }
      else if (el.hasAttribute("data-campo")) {
        dados.campos[el.getAttribute("data-campo")] = el.value;
        // unidades que dependem deste campo (ex.: CIM em µg/mL) mudam o cabeçalho
        if (esq.tabelas.some(function (t) { return JSON.stringify(t).indexOf("{" + el.getAttribute("data-campo") + "}") >= 0; })) { if (opcoes.aoEditar) opcoes.aoEditar(); desenhar(); return; }
        mudou();
      }
    };
    caixa.onchange = caixa.oninput;
    caixa.onclick = function (ev) {
      var b = ev.target.closest("button");
      if (!b) return;
      var acao = b.getAttribute("data-acao"), bloco = b.closest("[data-tabela]"), tId = bloco && bloco.getAttribute("data-tabela");
      var t = tId && esq.tabelas.filter(function (x) { return x.id === tId; })[0];
      if (b.classList.contains("leitura")) {
        var p = b.getAttribute("data-celula").split(":"), atual = b.getAttribute("data-valor"), prox = atual === "" ? "+" : atual === "+" ? "-" : "";
        dados.tabelas[p[0]].linhas[+p[1]][+p[2]] = prox;
        b.setAttribute("data-valor", prox); b.textContent = prox === "+" ? "+" : prox === "-" ? "−" : "·";
        mudou(); return;
      }
      if (acao === "alternar") { var li = b.closest(".secao-form"), id = li.getAttribute("data-secao"); abertas[id] = !abertas[id]; li.toggleAttribute("data-aberta"); b.setAttribute("aria-expanded", String(abertas[id])); return; }
      if (acao === "mais-linha") { dados.tabelas[tId].linhas.push(E().linhaVazia(esq, t, dados)); if (opcoes.aoEditar) opcoes.aoEditar(); desenhar(); focar(tId, dados.tabelas[tId].linhas.length - 1); return; }
      if (acao === "apagar") { dados.tabelas[tId].linhas.splice(+b.getAttribute("data-linha-i"), 1); if (!dados.tabelas[tId].linhas.length) dados.tabelas[tId].linhas.push(E().linhaVazia(esq, t, dados)); if (opcoes.aoEditar) opcoes.aoEditar(); desenhar(); return; }
      if (acao === "mais-rep" || acao === "menos-rep") { E().mudarRepeticoes(procId, dados, tId, E().nRep(esq, t, dados) + (acao === "mais-rep" ? 1 : -1)); if (opcoes.aoEditar) opcoes.aoEditar(); desenhar(); return; }
      if (acao === "gerar") { gerarSerie(t); return; }
    };
    /* Colar várias linhas (Excel, CSV): distribui pelas tabelas certas. */
    caixa.onpaste = function (ev) {
      var texto = (ev.clipboardData || window.clipboardData).getData("text");
      if (!/[\n\t;]/.test(texto)) return;
      ev.preventDefault();
      E().acrescentar(procId, dados, texto, false);
      if (opcoes.aoEditar) opcoes.aoEditar();
      desenhar();
    };
    caixa.onkeydown = function (ev) {
      if (ev.key !== "Enter" || !ev.target.hasAttribute("data-celula")) return;
      ev.preventDefault();
      var p = ev.target.getAttribute("data-celula").split(":"), t = esq.tabelas.filter(function (x) { return x.id === p[0]; })[0];
      if (+p[1] + 1 >= dados.tabelas[p[0]].linhas.length && !t.fixas) { dados.tabelas[p[0]].linhas.push(E().linhaVazia(esq, t, dados)); desenhar(); }
      var prox = caixa.querySelector("[data-celula='" + p[0] + ":" + (+p[1] + 1) + ":" + p[2] + "']");
      if (prox) prox.focus();
    };
    var focar = function (tId, i) { var el = caixa.querySelector("[data-celula^='" + tId + ":" + i + ":']"); if (el) el.focus(); };

    /* Gerador de série (diluição seriada, série de 10×, expoentes). Pergunta inline, sem prompt(). */
    var gerarSerie = function (t) {
      var bloco = caixa.querySelector("[data-tabela='" + t.id + "'] .tabela-rodape");
      if (bloco.querySelector(".gerador")) return;
      var g = t.gerador, pad = g.tipo === "dobro" ? ["64", "0,5", "8"] : g.tipo === "decimal" ? ["1e7", "0,1", "6"] : ["-3", "", "5"];
      var div = document.createElement("div");
      div.className = "gerador";
      div.innerHTML = "<label>Primeiro <input type='text' value='" + pad[0] + "' data-g='de'></label>" + (g.tipo === "expoentes" ? "" : "<label>Fator <input type='text' value='" + pad[1] + "' data-g='fator'></label>") +
        "<label>Níveis <input type='text' value='" + pad[2] + "' data-g='n'></label><button type='button' class='botao botao-pequeno' data-g='ok'>Gerar</button>";
      bloco.appendChild(div);
      div.addEventListener("click", function (ev) {
        if (ev.target.getAttribute("data-g") !== "ok") return;
        ev.stopPropagation();
        var val = function (k) { var el = div.querySelector("[data-g='" + k + "']"); return el ? BioInsight.procUtil.numero(el.value) : NaN; };
        var lista = E().gerar(g.tipo, val("de"), val("fator"), Math.min(16, Math.max(1, val("n") || 1)));
        var d = dados.tabelas[t.id], k0 = 0;
        // preenche a 1ª coluna das linhas vazias e cria as que faltarem
        var vazias = d.linhas.filter(function (l) { return !E().linhaPreenchida(t, l); });
        d.linhas = d.linhas.filter(function (l) { return E().linhaPreenchida(t, l); });
        lista.forEach(function (v) { var l = vazias[k0++] || E().linhaVazia(esq, t, dados); l[0] = v; if (t.colunas[1] && t.colunas[1].padrao && !l[1]) l[1] = t.colunas[1].padrao; d.linhas.push(l); });
        if (opcoes.aoEditar) opcoes.aoEditar();
        desenhar();
      });
    };

    desenhar();
    return { desenhar: desenhar, atualizar: atualizar };
  };

  /* Modal único do app (<dialog id="modal">): abre com título, subtítulo e corpo em HTML; Esc,
     o botão fechar e o clique fora fecham. Abas dentro do corpo: [data-aba-modal] e [data-painel-modal]. */
  var modal = {
    abrir: function (o) {
      var d = document.getElementById("modal"); if (!d) return;
      d.querySelector(".modal-titulo").textContent = o.titulo || "";
      d.querySelector(".modal-sub").innerHTML = o.sub || "";
      d.querySelector(".modal-corpo").innerHTML = o.corpo || "";
      d.className = "modal" + (o.classe ? " " + o.classe : "");
      if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); }
      d.querySelector(".modal-corpo").scrollTop = 0;
      if (o.aba) modal.aba(o.aba);
      if (o.aoAbrir) o.aoAbrir(d);
    },
    aba: function (id) {
      var d = document.getElementById("modal"); if (!d) return;
      var tem = d.querySelector("[data-painel-modal='" + id + "']");
      if (!tem) { var p0 = d.querySelector("[data-painel-modal]"); if (!p0) return; id = p0.getAttribute("data-painel-modal"); }
      d.querySelectorAll("[data-aba-modal]").forEach(function (b) { b.setAttribute("aria-selected", String(b.getAttribute("data-aba-modal") === id)); });
      d.querySelectorAll("[data-painel-modal]").forEach(function (p) { p.hidden = p.getAttribute("data-painel-modal") !== id; });
    },
    fechar: function () { var d = document.getElementById("modal"); if (d && d.open) { if (d.close) d.close(); else d.removeAttribute("open"); } },
    iniciar: function () {
      var d = document.getElementById("modal"); if (!d) return;
      d.addEventListener("click", function (ev) {
        if (ev.target === d || ev.target.closest(".modal-fechar")) { modal.fechar(); return; }
        var b = ev.target.closest("[data-aba-modal]"); if (b) modal.aba(b.getAttribute("data-aba-modal"));
      });
    }
  };

  BioInsight.UI = { esc: esc, abas: abas, segmentado: segmentado, chip: chip, formulario: formulario, modal: modal };
})();
