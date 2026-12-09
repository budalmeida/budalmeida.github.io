/* BioInsight — desenho das telas de resultado, decisões e relatório.
   Funções que recebem dados já calculados (js/nucleo.js) e escrevem no DOM. */

var BioInsight = window.BioInsight || {};

(function () {
  var $ = function (id) { return document.getElementById(id); };
  var f = function (x) { return BioInsight.fmt(x); };
  var esc = function (s) { return BioInsight.UI.esc(s); };

  /* ---------- cartões de métrica ---------- */
  var desenharMetricas = function (u) {
    var itens = [];
    if (u.resultado) itens = u.resultado.resumo.map(function (x) { return [x[0], x[1]]; });
    else if (u.analise) {
      var P = u.analise.escolhido.parametros;
      itens = [["μmax", f(P.mumax.valor) + " h⁻¹"], ["Ks", f(P.Ks.valor) + " g/L"], ["Yx/s", f(P.Yxs.valor) + " g/g"],
        [u.analise.informado ? "Origem" : "R² biomassa", u.analise.informado ? "informado" : BioInsight.fmtR2(u.analise.escolhido.r2X)]];
    }
    var conf = u.interpretacao && u.interpretacao.confianca ? u.interpretacao.confianca.nivel : null;
    $("metricas").innerHTML = itens.map(function (x) {
      var partes = String(x[1]).match(/^([-−\d.,]+(?:\s*×\s*10\S*)?)\s*(.*)$/);
      // valor em texto longo (ex.: o nome do melhor tratamento) em letra menor, para não ocupar 3 linhas
      var texto = !partes && String(x[1]).length > 14;
      return "<div class='metrica" + (texto ? " metrica-texto" : "") + "'><span class='metrica-rotulo'>" + esc(x[0]) + "</span><span class='metrica-valor'>" + esc(partes ? partes[1] : x[1]) +
        (partes && partes[2] ? "<small>" + esc(partes[2]) + "</small>" : "") + "</span></div>";
    }).join("") + (conf ? "<div class='metrica metrica-conf conf-" + conf.replace("é", "e") + "'><span class='metrica-rotulo'>Confiança</span><span class='metrica-valor'>" + esc(conf) + "</span></div>" : "");
  };

  /* ---------- curadoria, ajuste, gabarito, interpretação ---------- */
  /* Verificações da curadoria (js/curadoria.js): resumo, depois os grupos com o que foi conferido e a base. */
  var ROT_VER = { ok: ["✓", "ok"], aviso: ["!", "atenção"], erro: ["✕", "falhou"], "sem-dado": ["–", "sem dado"] };
  var htmlBaseVer = function (b) {
    if (!b) return "";
    if (b.fichas) {
      var fs = b.fichas.map(function (id) { return (BioInsight.FICHAS || []).filter(function (x) { return x.id === id; })[0]; }).filter(Boolean);
      return fs.length ? "<span class='ver-base'>Base: " + fs.map(linkFicha).join("; ") + "</span>" : "";
    }
    return "<span class='ver-base'>Base: " + esc(b.texto) + "</span>";
  };
  var htmlVerificacoes = function (c) {
    var r = c.resumo, partes = [];
    ["ok", "aviso", "erro", "sem-dado"].forEach(function (k) { if (r[k]) partes.push("<span class='chip ver-chip ver-" + k + "'>" + r[k] + " " + ROT_VER[k][1] + "</span>"); });
    var html = "<p class='ver-resumo'><strong>" + c.total + " verificações</strong> " + partes.join(" ") + "</p>";
    BioInsight.curadoria.GRUPOS.forEach(function (g) {
      var itens = c.itens.filter(function (x) { return x.grupo === g[0]; });
      if (!itens.length) return;
      html += "<div class='ver-grupo'><h4>" + esc(g[1]) + "</h4><ul class='verificacoes'>" + itens.map(function (x) {
        return "<li class='ver ver-" + x.situacao + "'><span class='ver-ic' aria-label='" + ROT_VER[x.situacao][1] + "'>" + ROT_VER[x.situacao][0] + "</span><div><strong>" + esc(x.titulo) + "</strong>" +
          "<p>" + esc(x.detalhe) + "</p>" + htmlBaseVer(x.base) + "</div></li>";
      }).join("") + "</ul></div>";
    });
    return html;
  };

  var desenharCuradoria = function (v) {
    var html = v.informado
      ? (v.ok ? "<p class='veredito veredito-ok'>Parâmetros dentro dos limites físicos.</p>" : "<p class='veredito veredito-erro'>Parâmetros recusados. Nenhuma projeção foi feita.</p>")
      : v.ok ? "<p class='veredito veredito-ok'>Dado aprovado para a análise.</p>" : "<p class='veredito veredito-erro'>Dado recusado. Nenhuma análise foi feita.</p>";
    if (v.erros.length) {
      html += "<ul class='alertas'>" + v.erros.map(function (e) { return "<li class='alerta-erro' title='código: " + esc(e.codigo) + "'>" + esc(e.mensagem) + "</li>"; }).join("") + "</ul>";
      if (!v.informado) html += "<p class='nota'>A plataforma não corrige o dado por conta própria: corrija na tabela e interprete de novo.</p>";
    }
    if (v.verificacoes) html += htmlVerificacoes(v.verificacoes);
    else if (v.avisos.length) html += "<ul class='alertas'>" + v.avisos.map(function (a) { return "<li class='alerta-aviso' title='código: " + esc(a.codigo) + "'>" + esc(a.mensagem) + "</li>"; }).join("") + "</ul>";
    if (v.ok && !v.informado && v.serie) {
      var s = v.serie, n = s.t.length;
      html += "<p class='nota'>" + n + " pontos válidos, de " + f(s.t[0]) + " a " + f(s.t[n - 1]) + " h. Verificado: colunas, tipos, valores ausentes, ordem do tempo, limites físicos e coerência do experimento.</p>";
    }
    $("corpo-curadoria").innerHTML = html;
  };

  var NOMES = {
    mumax: ["μmax", "h⁻¹", "velocidade específica máxima"], Ks: ["Ks", "g/L", "constante de saturação"], Yxs: ["Yx/s", "g/g", "rendimento em biomassa"],
    KI: ["KI", "g/L", "constante de inibição"], X0: ["X₀", "g/L", "biomassa inicial"], S0: ["S₀", "g/L", "substrato inicial"]
  };

  var desenharAjuste = function (v, a) {
    var m = a.escolhido, s = v.serie;
    $("titulo-ajuste").textContent = "Ajuste cinético";
    var curva = BioInsight.cinetica.curva(m.p, s.t[0], s.t[s.t.length - 1], 160), area = $("graficos"), vazio = { t: [], y: [] };
    area.innerHTML = "";
    BioInsight.grafico(area, { titulo: "Biomassa", unidade: "g/L", cor: "#0b6b4f", medido: a.informado ? vazio : { t: s.t, y: s.X }, modelo: { t: curva.t, y: curva.X } });
    BioInsight.grafico(area, { titulo: "Substrato", unidade: "g/L", cor: "#1668c7", medido: a.informado ? vazio : { t: s.t, y: s.S }, modelo: { t: curva.t, y: curva.S } });
    var ordem = ["mumax", "Ks", "Yxs"].concat(a.inibicao ? ["KI"] : []).concat(["X0", "S0"]);
    var linhas = ordem.map(function (nome) {
      var p = m.parametros[nome], d = BioInsight.determinacao(p), n = NOMES[nome];
      return "<tr><th scope='row'>" + n[0] + "<small>" + n[2] + "</small></th><td class='num'>" + f(p.valor) + " <small>" + n[1] + "</small></td>" +
        "<td class='num so-b2b'>" + (p.ic95 ? f(p.ic95[0]) + " – " + f(p.ic95[1]) : "—") + "</td>" +
        "<td><span class='det det-" + (a.informado ? "razoavel" : d.nivel) + "'>" + (a.informado ? "informado" : d.rotulo) + "</span></td></tr>";
    }).join("");
    $("tabela-parametros").innerHTML = "<thead><tr><th>Parâmetro</th><th>" + (a.informado ? "Valor" : "Estimativa") + "</th><th class='so-b2b'>IC 95%</th><th>" + (a.informado ? "Origem" : "Determinação") + "</th></tr></thead><tbody>" + linhas + "</tbody>";
    $("resumo-ajuste").innerHTML = "<span><strong>Modelo:</strong> " + (a.inibicao ? "Haldane (inibição por substrato)" : "Monod") + "</span>" +
      (a.informado ? "<span><strong>Origem:</strong> parâmetros informados, sem ajuste a dado medido</span>"
        : "<span><strong>R² biomassa:</strong> " + BioInsight.fmtR2(m.r2X) + "</span><span><strong>R² substrato:</strong> " + BioInsight.fmtR2(m.r2S) + "</span>" +
          "<span class='so-b2b'><strong>ΔAIC Monod − Haldane:</strong> " + f(a.deltaAic) + "</span>");
  };

  var desenharGabarito = function (analise, gabarito) {
    var tem = !!(analise && gabarito);
    $("aba-gabarito").hidden = !tem;
    if (!tem) { $("corpo-gabarito").innerHTML = ""; return false; }
    var linhas = BioInsight.compararGabarito(analise, gabarito).map(function (c) {
      var n = NOMES[c.nome], sinal = c.erroPct >= 0 ? "+" : "";
      return "<tr><th scope='row'>" + n[0] + "</th><td class='num'>" + f(c.real) + " <small>" + n[1] + "</small></td><td class='num'>" + f(c.estimado) + " <small>" + n[1] + "</small></td>" +
        "<td class='num'>" + sinal + f(c.erroPct) + "%</td><td><span class='det det-" + (c.dentroIc ? "bem" : "mal") + "'>" + (c.dentroIc ? "dentro do IC 95%" : "fora do IC 95%") + "</span></td></tr>";
    }).join("");
    var modeloCerto = (gabarito.modelo === "haldane") === analise.inibicao;
    $("corpo-gabarito").innerHTML = "<p>Modelo usado na simulação: <strong>" + (gabarito.modelo === "haldane" ? "Haldane" : "Monod") + "</strong>. Modelo escolhido pelo motor: <strong>" +
      (analise.inibicao ? "Haldane" : "Monod") + "</strong> (" + (modeloCerto ? "correto" : "incorreto") + "). Ruído aplicado: " + f(gabarito.ruido * 100) + "%.</p>" +
      "<div class='rolagem'><table class='tabela'><thead><tr><th>Parâmetro</th><th>Valor real</th><th>Estimado</th><th>Erro</th><th>Intervalo</th></tr></thead><tbody>" + linhas + "</tbody></table></div>";
    return true;
  };

  /* ---------- leitura do motor (js/leitura.js) ---------- */
  var htmlFichasIds = function (ids, rotulo) {
    var fs = (ids || []).map(function (id) { return (BioInsight.FICHAS || []).filter(function (x) { return x.id === id; })[0]; }).filter(Boolean);
    return fs.length ? "<span class='ver-base'>" + (rotulo || "Fontes") + ": " + fs.map(linkFicha).join("; ") + "</span>" : "";
  };
  var htmlDose = function (d) {
    var html = "<h3 class='sub'>Dose do agente e efeito</h3>";
    html += "<div class='rolagem'><table class='tabela tabela-dose'><thead><tr><th>Tratamento</th><th>Exposição ao cloro</th><th>Fungo</th><th>Bactéria</th><th>Morte/oxidação</th></tr></thead><tbody>" +
      d.pontos.map(function (x) {
        return "<tr><th scope='row'>" + esc(x.nome) + "</th><td class='num'>" + f(x.exp) + " %·min" + (x.etanol ? " <small>+ etanol</small>" : "") + "</td><td class='num'>" +
          f(Math.round(x.fu * 1000) / 10) + "%</td><td class='num'>" + f(Math.round(x.ba * 1000) / 10) + "%</td><td class='num'>" + f(Math.round(x.mo * 1000) / 10) + "%</td></tr>";
      }).join("") + "</tbody></table></div>";
    html += "<ul class='leitura-dose'>" + d.frases.concat(d.passos.map(function (p) { return p.texto; })).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
    if (d.janela) html += "<p class='leitura-janela'><strong>Janela útil.</strong> " + esc(d.janela.texto) + "</p>";
    return html + "<p class='nota'>" + esc(d.nota) + "</p>";
  };
  /* Efeito de cada fator: pares de tratamentos que só diferem nele, e os que mudaram juntos. */
  var htmlFatores = function (x) {
    var html = "<h3 class='sub'>Efeito de cada fator</h3><p class='nota' style='margin-top:0'>Fatores que variam entre os tratamentos: " + esc(x.fatores.map(function (k) { return k.rotulo + " (" + k.niveis.join(", ") + ")"; }).join("; ")) + ". O efeito de um fator só se lê entre tratamentos que diferem apenas nele.</p>";
    var pares = [];
    x.fatores.forEach(function (k) { k.pares.forEach(function (p) { pares.push(p.texto); }); });
    if (pares.length) html += "<ul class='leitura-dose'>" + pares.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
    if (x.confundidos.length) html += "<ul class='leitura-dose'>" + x.confundidos.map(function (c) { return "<li><strong>Não se separa.</strong> " + esc(c.texto) + "</li>"; }).join("") + "</ul>";
    else if (x.semPar.length) html += "<p class='nota'>Sem par que isole: " + esc(x.semPar.join(", ")) + ". Monte um tratamento que mude só esse fator.</p>";
    return html;
  };
  var ROT_MUDA = { regra: "Regras com fonte: o que muda o resultado", falta: "Falta informar: a relação existe, mas o dado não", hipotese: "Hipóteses a testar, sem fonte" };
  var htmlLeitura = function (L) {
    var html = "";
    if (L.achados.length) {
      html += "<h3 class='sub'>O que o dado mostra</h3><ul class='leitura-achados'>" + L.achados.map(function (a) {
        return "<li><strong>" + esc(a.titulo) + "</strong>" + a.mensagens.map(function (m) { return "<p>" + esc(m) + "</p>"; }).join("") +
          (a.explica ? "<p class='leitura-explica'>" + esc(a.explica) + (a.importa ? " " + esc(a.importa) : "") + "</p>" : "") + htmlFichasIds(a.fichas) + "</li>";
      }).join("") + "</ul>";
    }
    if (L.dose) html += htmlDose(L.dose);
    if (L.fatores) html += htmlFatores(L.fatores);
    if (L.areas.length) {
      var cores = BioInsight.CAMPOS_GRAFO || {};
      html += "<h3 class='sub'>Conceitos envolvidos, por área</h3><div class='leitura-areas'>" + L.areas.map(function (a) {
        return "<div class='leitura-area' style='--cor-area:" + ((cores[a.campo] || [])[1] || "#5b6470") + "'><h4>" + esc(a.rotulo) + "</h4><ul>" + a.itens.map(function (x) {
          return "<li><strong>" + esc(x.titulo) + "</strong><p>" + esc(x.mecanismo) + "</p>" + (x.aqui ? "<p class='leitura-aqui'>Neste ensaio: " + esc(x.aqui.replace(/^Neste ensaio: /, "")) + "</p>" : "") +
            (x.base ? "<span class='ver-base'>Base: " + esc(x.base) + "</span>" : htmlFichasIds(x.fichas)) + "</li>";
        }).join("") + "</ul></div>";
      }).join("") + "</div>";
    }
    if (L.naoValem.length) {
      html += "<details class='leitura-detalhe'><summary>Relações que não valem neste ensaio (" + L.naoValem.length + ")</summary><ul>" + L.naoValem.map(function (x) {
        return "<li><strong>" + esc(x.titulo) + "</strong><p>" + esc(x.porque.charAt(0).toUpperCase() + x.porque.slice(1)) + "." + (x.valeria ? " Valeria com " + esc(x.valeria) + "." : "") + "</p>" + htmlFichasIds(x.fichas) + "</li>";
      }).join("") + "</ul></details>";
    }
    if (L.podeMudar.length) {
      html += "<h3 class='sub'>O que pode mudar este resultado</h3>";
      ["regra", "falta", "hipotese"].forEach(function (tipo, i) {
        var itens = L.podeMudar.filter(function (x) { return x.tipo === tipo; });
        if (!itens.length) return;
        html += "<details class='leitura-detalhe leitura-muda-" + tipo + "'" + (i === 0 ? " open" : "") + "><summary>" + ROT_MUDA[tipo] + " (" + itens.length + ")</summary><ul>" + itens.map(function (x) {
          return "<li><strong>" + esc(x.titulo) + "</strong>" + (x.quando ? "<p class='leitura-quando'>" + esc(x.quando) + "</p>" : "") + (x.texto ? "<p>" + esc(x.texto) + "</p>" : "") +
            (x.testar ? "<p class='leitura-testar'>Como testar: " + esc(x.testar) + "</p>" : "") + htmlFichasIds(x.fichas) + "</li>";
        }).join("") + "</ul></details>";
      });
    }
    return html;
  };

  var desenharInterpretacao = function (it, L) {
    var html = "";
    if (it.recusa) html = "<p class='veredito veredito-erro'>Interpretação recusada.</p><p>" + esc(it.motivoRecusa) + "</p>";
    else {
      html += "<p class='confianca confianca-" + it.confianca.nivel.replace("é", "e") + "'><strong>Confiança " + it.confianca.nivel + ".</strong> " + esc(it.confianca.motivos.join("; ")) + ".</p>";
      if (L && L.condicao) html += "<p class='leitura-condicao'><strong>Em que condições.</strong> " + esc(L.condicao.texto) + "</p>";
      html += "<ol class='conclusoes'>" + it.conclusoes.map(function (c) {
        return "<li><h3>" + esc(c.titulo) + "</h3><p>" + esc(c.texto) + "</p>" + (c.decisao ? "<p class='decisao so-b2b'><strong>Ponto de decisão:</strong> " + esc(c.decisao) + "</p>" : "") + "</li>";
      }).join("") + "</ol>";
      if (L) html += htmlLeitura(L);
      html += "<h3 class='sub'>Limitações declaradas</h3><ul class='limitacoes'>" + it.limitacoes.map(function (l, i) {
        return "<li" + (i >= it.limitacoes.length - 3 ? "" : " class='destaque'") + ">" + esc(l) + "</li>";
      }).join("") + "</ul>";
    }
    html += "<p class='nota'>Leitura gerada por regras determinísticas" + (L ? ": " + L.relacoes + " relações do catálogo avaliadas para este ensaio, " + L.fichas.length + " fichas citadas" : "") + ". Sem uso de IA.</p>";
    $("corpo-interpretacao").innerHTML = html;
  };

  var htmlTabela = function (t) {
    var celula = function (c, i) {
      var conteudo = c && c.selo ? "<span class='det det-" + c.classe + "'>" + esc(c.selo) + "</span>" : esc(c);
      return i === 0 ? "<th scope='row'>" + conteudo + "</th>" : "<td" + (c && c.selo ? "" : " class='num'") + ">" + conteudo + "</td>";
    };
    return "<thead><tr>" + t.cabecalho.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      t.linhas.map(function (l) { return "<tr>" + l.map(celula).join("") + "</tr>"; }).join("") + "</tbody>";
  };

  var desenharResultadoGenerico = function (r) {
    $("titulo-ajuste").textContent = "Resultado detalhado"; // o nome do procedimento já é o título da tela
    var area = $("graficos");
    area.innerHTML = "";
    if (r.grafico) BioInsight.grafico(area, r.grafico);
    area.classList.toggle("um-grafico", !!r.grafico);
    $("resumo-ajuste").innerHTML = "<span><strong>Método:</strong> " + esc(r.metodo) + "</span>";
    $("tabela-parametros").innerHTML = htmlTabela(r.tabela);
  };

  /* ---------- fundamentação ---------- */
  var linkFicha = function (x) {
    return "<a href='" + esc(x.doi ? "https://doi.org/" + x.doi : x.url) + "' target='_blank' rel='noopener' title='" + esc(x.titulo + " — " + x.sustenta) + "'>" + esc(x.id) + " " +
      esc(x.autores.split(/[,;]/)[0]) + " (" + x.ano + ")</a>";
  };
  var fichasDe = function (chaves) { return (BioInsight.FICHAS || []).filter(function (x) { return x.chaves.some(function (c) { return chaves.indexOf(c) >= 0; }); }); };
  // fontes recolhidas: "3 fontes" abre a lista; sem ficha, um selo discreto
  var htmlApoio = function (chaves) {
    if (!chaves || !chaves.length) return "";
    var fichas = fichasDe(chaves);
    return fichas.length ? "<details class='apoio'><summary>" + fichas.length + (fichas.length > 1 ? " fontes" : " fonte") + "</summary><p class='nota'>" + fichas.map(linkFicha).join("; ") + "</p></details>"
      : "<p class='apoio'><span class='chip chip-cinza' title='Prática do POP do app, a confirmar na literatura'>sem fonte na biblioteca</span></p>";
  };
  // lista com os 2 primeiros itens à vista e o resto em "ver mais"; "ação — porquê" vira ação + nota
  var listaCurta = function (itens, n) {
    n = n || 2;
    var li = function (x) { var p = String(x).split(" — "); return "<li class='destaque'>" + esc(p[0]) + (p.length > 1 ? " <span class='nota-inline'>" + esc(p.slice(1).join(" — ")) + "</span>" : "") + "</li>"; };
    var html = "<ul class='limitacoes'>" + itens.slice(0, n).map(li).join("") + "</ul>";
    if (itens.length > n) html += "<details class='ver-mais'><summary>ver mais " + (itens.length - n) + "</summary><ul class='limitacoes'>" + itens.slice(n).map(li).join("") + "</ul></details>";
    return html;
  };
  var htmlFundamentacao = function (procedimento) {
    var G = BioInsight.GRAFO || { links: [] }, conceitos = {}, alcance = {};
    G.links.forEach(function (l) { if (l.source === "p:" + procedimento) conceitos[l.target] = true; });
    G.links.forEach(function (l) { if (conceitos[l.source]) alcance[l.target] = true; });
    var fichas = (BioInsight.FICHAS || []).filter(function (x) { return alcance["f:" + x.id]; });
    if (!fichas.length) return "";
    return "<details class='fundamentacao-todas'><summary>Todas as fontes deste procedimento (" + fichas.length + ")</summary><ol class='referencias fundamentacao'>" + fichas.map(function (x) {
      return "<li><span class='ref-id'>" + esc(x.id) + "</span> " + esc(x.sustenta) + " <span class='ref-meta'>" + esc(x.autores) + " (" + x.ano + "). " + esc(x.titulo) + ". " +
        esc(x.periodico) + ". " + (x.doi ? "<a href='https://doi.org/" + esc(x.doi) + "' target='_blank' rel='noopener'>doi:" + esc(x.doi) + "</a>" : "<a href='" + esc(x.url) + "' target='_blank' rel='noopener'>registro do artigo</a>") + " · " +
        (!x.origem ? "base: trecho do texto completo" : x.origem.indexOf("Biblioteca") === 0 ? "base: texto aberto na biblioteca local" : "base: resumo do artigo") + " · " + (x.aberto ? "acesso aberto" : "acesso pela editora") + "</span></li>";
    }).join("") + "</ol><p class='nota'>Cada item resume, com palavras do BioInsight, o que o artigo sustenta. Nenhum artigo foi lido por inteiro: confira na fonte antes de adotar como norma interna.</p></details>";
  };

  /* ---------- opções de decisão ---------- */
  var ROT_PRAZO = { imediato: "imediato", "proximo-lote": "próximo lote", semanas: "semanas" };
  var ROT_NIVEL = { operador: "operador", supervisor: "supervisor", direcao: "direção" };
  var ROT_CUSTO = { 1: "custo baixo", 2: "custo médio", 3: "custo alto" };
  /* Selo do juiz numa opção: em julgamento, aprovada, em parte ou hipótese. O selo já é o link
     para os pareceres (sem um "ver pareceres" ao lado). */
  var seloJuiz = function (o) {
    var u = BioInsight.ultimaAnalise, item = u && u.juiz && u.juiz.afirmacoes.filter(function (i) { return i.a.opcaoId === o.id; })[0];
    if (!item) return "";
    var link = function (cls, texto) { return "<a class='chip " + cls + " selo-link' href='#/decisoes/fontes' title='Ver o parecer do juiz de fontes'>" + texto + "</a>"; };
    if (item.estado === "aguardando" || item.estado === "julgando") return "<span class='chip chip-neutro chip-pulsando'>" + (item.onde === "casa" ? "juiz: julgando em casa…" : "juiz: em julgamento…") + "</span>";
    if (item.estado === "erro") return link("chip-cinza", "juiz: não concluído");
    if (item.estado === "indisponivel") return "<span class='chip chip-cinza'>juiz indisponível</span>";
    var s = o.suporte || BioInsight.juiz.suporteDasOpcoes({ afirmacoes: [item] })[o.id];
    return { aprovada: link("chip-ok", "juiz: fonte aprovada"), em_parte: link("chip-aviso", "juiz: sustentada em parte"), hipotese: link("chip-erro", "juiz: hipótese a confirmar") }[s] || "";
  };
  BioInsight.seloJuiz = seloJuiz;

  /* Cartão de uma opção: tipo e uma linha discreta (intensidade, prazo, quem decide, custo);
     a ação como título, o porquê e como conferir; no rodapé, o POP em destaque, o selo do juiz
     e as fontes recolhidas ("N fontes", que abre a lista). */
  var htmlOpcao = function (o, i, travada) {
    var T = BioInsight.TIPOS_DECISAO[o.tipo], fichas = fichasDe(o.evidencia || []), pop = BioInsight.pops && BioInsight.pops.obter(o.id);
    var rota = o.intensidade === "rota";
    var meta = [rota ? "<strong class='meta-rota'>mudança de rota</strong>" : "ajuste fino", ROT_PRAZO[o.prazo], ROT_NIVEL[o.nivel], ROT_CUSTO[o.custo || 1]]
      .filter(Boolean).join(" · ");
    var prova = seloJuiz(o) + (fichas.length
      ? "<button type='button' class='link-fontes' data-fontes aria-expanded='false'>" + fichas.length + (fichas.length === 1 ? " fonte" : " fontes") + "</button>"
      : "<span class='chip " + (rota ? "chip-aviso'>hipótese a confirmar" : "chip-cinza'>sem fonte ainda") + "</span>");
    return "<li class='opcao tipo-" + T.cor + (travada ? " travada" : "") + "' data-tipo='" + o.tipo + "'>" +
      "<div class='opcao-topo'><span class='opcao-ordem'>" + (i + 1) + "</span><span class='opcao-tipo'>" + esc(T.rotulo) + (o.sub ? " · " + esc(BioInsight.SUBTIPOS_AMBIENTE[o.sub] || o.sub) : "") + "</span>" +
      "<span class='opcao-meta'>" + meta + "</span></div>" +
      (travada ? "<p class='opcao-acao'><svg class='ic'><use href='#i-cadeado'/></svg> Decisão de " + ROT_NIVEL[o.nivel] + ": disponível no plano Empresa.</p>" :
      "<p class='opcao-acao'>" + esc(o.acaoTexto) + "</p><p class='opcao-porque'>" + esc(o.porqueTexto) + "</p>" +
      (o.conferirTexto ? "<p class='opcao-conferir'><strong>Como conferir:</strong> " + esc(o.conferirTexto) + "</p>" : "") +
      (o.alerta === "biosseguranca" ? "<p class='opcao-alerta'>Decisão do responsável técnico. Organismo geneticamente modificado exige parecer da CTNBio; inoculante e agente biológico, registro no MAPA.</p>" : "") +
      (o.alerta === "seguranca-quimica" ? "<p class='opcao-alerta'>Cloro gasoso é tóxico: preparar e abrir o recipiente só em capela de exaustão química (a de fluxo laminar não serve), com luvas e óculos.</p>" : "") +
      "<div class='opcao-rodape'><div class='opcao-botoes'>" +
      (pop ? "<button type='button' class='botao botao-pequeno botao-pop' data-pop='" + esc(o.id) + "'><svg class='ic'><use href='#i-relatorio'/></svg>Como executar · " + (pop.segueNorma ? "norma oficial" : pop.passos.length + " passos") + "</button>" : "") +
      (o.leva ? "<button type='button' class='botao botao-pequeno botao-claro' data-leva='" + o.leva + "'>Abrir \"" + esc(BioInsight.PROCEDIMENTOS[o.leva].nome) + "\" →</button>" : "") +
      "</div><div class='opcao-prova'>" + prova + "</div></div>" +
      (fichas.length ? "<p class='opcao-fontes' hidden>" + fichas.map(linkFicha).join("; ") + "</p>" : "")) + "</li>";
  };

  var htmlOpcoes = function (d, objetivo) {
    var lista = d.opcoes || [], freemium = BioInsight.estado.modo === "freemium";
    var tipos = []; lista.forEach(function (o) { if (tipos.indexOf(o.tipo) < 0) tipos.push(o.tipo); });
    var conta = function (t) { return lista.filter(function (o) { return o.tipo === t; }).length; };
    return "<div class='nivel' data-nivel='opcoes'>" +
      "<div class='opcoes-topo'><div><h3>Opções de mudança</h3><p class='nota' style='margin:2px 0 0'>Disparadas pelos números deste ensaio. Cada uma diz como conferir.</p></div>" +
      "<div class='opcoes-controles'><span class='opcoes-rotulo'>Ordenar por</span>" +
      "<div class='segmentado segmentado-pequeno' role='group' aria-label='Ordenar pelo objetivo' id='objetivo-decisoes'>" +
      ["produtividade", "ciclo", "qualidade"].map(function (k) { return "<button type='button' data-valor='" + k + "' aria-pressed='" + (k === objetivo) + "'>" + { produtividade: "Produtividade", ciclo: "Ciclo", qualidade: "Qualidade" }[k] + "</button>"; }).join("") + "</div>" +
      (tipos.length > 2 && lista.length > 4 ? "<select id='filtro-tipos' class='filtro-tipos' aria-label='Mostrar só um tipo de mudança'><option value=''>Todos os tipos (" + lista.length + ")</option>" +
        tipos.map(function (t) { return "<option value='" + t + "'>" + esc(BioInsight.TIPOS_DECISAO[t].rotulo) + " (" + conta(t) + ")</option>"; }).join("") + "</select>" : "") +
      "</div></div>" +
      (lista.length ? "<ol class='opcoes'>" + lista.map(function (o, i) { return htmlOpcao(o, i, freemium && o.nivel !== "operador"); }).join("") + "</ol>"
        : "<p class='vazio'>Nenhuma opção de mudança disparada por este dado.</p>") + "</div>";
  };

  var htmlNiveisGenericos = function (d, lista) {
    var s = d.supervisor, g = d.direcao;
    return "<div class='nivel so-b2b' data-nivel='supervisor'><h3>Supervisor: o que mudar e como conferir</h3><p class='recomendacao-sup'>" + esc(s.recomendacao) + "</p>" +
      (s.tabela ? "<div class='rolagem'><table class='tabela'>" + htmlTabela(s.tabela) + "</table></div>" : "") +
      s.blocos.map(function (b) { return "<h3 class='sub'>" + esc(b.titulo) + "</h3>" + (b.texto ? "<p>" + esc(b.texto) + "</p>" : "") + (b.itens ? listaCurta(b.itens, 2) : "") + htmlApoio(b.apoio); }).join("") + "</div>" +
      "<div class='nivel so-b2b' data-nivel='direcao'><h3>Direção: decisão e impacto</h3>" +
      "<div class='decisao-direcao'><strong>" + esc(g.decisao) + "</strong>" + esc(g.condicao) + "</div>" + htmlApoio(g.apoio) + htmlAlternativas(g) +
      "<div class='rolagem'><table class='tabela'>" + htmlTabela({ cabecalho: g.colunas, linhas: g.impacto }) + "</table></div>" +
      "<h3 class='sub'>O que pode dar errado</h3>" + lista(g.riscos) + "</div>";
  };
  var htmlAlternativas = function (g) {
    if (!g.alternativas || !g.alternativas.length) return "";
    return "<h3 class='sub'>Alternativas de rota</h3><ul class='alternativas'>" + g.alternativas.map(function (a) {
      return "<li><span class='chip chip-tipo'>" + esc(BioInsight.TIPOS_DECISAO[a.tipo].rotulo) + "</span> " + esc(a.acao) + (a.porque ? " <span class='nota-inline'>" + esc(a.porque) + "</span>" : "") +
        (a.fonte ? "" : " <span class='chip chip-cinza'>sem fonte ainda</span>") + "</li>";
    }).join("") + "</ul>";
  };

  /* Decisões: abas Opções | Operador | Supervisor | Direção. aoObjetivo(novo) reordena. */
  var nivelAberto = "opcoes";
  var desenharDecisoes = function (d, procId, ganchos) {
    ganchos = ganchos || {};
    var caixa = $("corpo-decisoes");
    if (!d) { caixa.innerHTML = "<p class='veredito veredito-erro'>Sem análise válida, nenhuma decisão foi emitida.</p>"; return; }
    if (d.recusa) { caixa.innerHTML = "<p class='veredito veredito-erro'>Nenhuma decisão de processo foi emitida.</p><p>" + esc(d.motivo) + "</p>"; return; }
    var lista = function (itens) { return "<ul class='limitacoes'>" + itens.map(function (x) { return "<li class='destaque'>" + esc(x) + "</li>"; }).join("") + "</ul>"; };
    var objetivo = ganchos.objetivo || "produtividade";
    var html = "<p class='manchete'><small>Objetivo: " + esc((BioInsight.OBJETIVOS || {})[objetivo] || d.objetivo || "") + "</small>" + esc(d.manchete) + "</p>";
    html += "<div class='abas nao-imprimir' role='group' aria-label='Nível de decisão'>" +
      "<button type='button' data-nivel='opcoes'>Opções (" + (d.opcoes || []).length + ")</button>" +
      "<button type='button' data-nivel='operador'>Operador</button>" +
      "<button type='button' data-nivel='supervisor' class='so-b2b'>Supervisor</button>" +
      "<button type='button' data-nivel='direcao' class='so-b2b'>Direção</button></div>";
    html += htmlOpcoes(d, objetivo);
    // operador: cartão de checagem — verificar, critério e as duas saídas bem marcadas; o porquê recolhido
    html += "<div class='nivel' data-nivel='operador'><h3>Operador técnico: checagens em ordem</h3>" +
      "<p class='nota'>Faça a verificação, compare com o critério e siga a saída que aconteceu. Limites \"deste dado\" saem desta análise; os de boa prática se ajustam ao POP do laboratório.</p>" +
      "<ol class='protocolos'>" + d.operador.map(function (p, i) {
        return "<li class='checagem'><div class='protocolo-topo'><span class='checa-n'>" + (i + 1) + "</span><span class='protocolo-fase'>" + esc(p.fase) + "</span><strong>" + esc(p.titulo) + "</strong>" +
          "<span class='det det-" + (p.origem === "dado" ? "razoavel" : "bem") + "'>" + (p.origem === "dado" ? "definido por este dado" : "boa prática") + "</span>" +
          (p.escalar ? "<span class='chip chip-aviso escala' title='Quando avisar o supervisor'>⚑ " + esc(p.escalar) + "</span>" : "") + "</div>" +
          "<dl class='checa'><dt>Verificar</dt><dd>" + esc(p.verificar) + "</dd><dt>Passa se</dt><dd>" + esc(p.criterio) + "</dd></dl>" +
          "<div class='passo-chave'><div class='passa'><strong>✓ Se passou</strong>" + esc(p.sePassa) + "</div><div class='nao-passa'><strong>✗ Se não passou</strong>" + esc(p.seNaoPassa) + "</div></div>" +
          "<details class='porque'><summary>Por quê</summary><p>" + esc(p.motivo) + "</p>" + htmlApoio(p.apoio) + "</details></li>";
      }).join("") + "</ol></div>";

    if (d.generico) html += htmlNiveisGenericos(d, lista);
    else {
      var s = d.supervisor, linhaCenario = function (c, atual) {
        var ganho = atual ? "—" : (c.ganhoPct >= 0 ? "+" : "") + f(c.ganhoPct) + "%" + (c.faixaGanho ? " <small>(" + f(c.faixaGanho[0]) + " a " + f(c.faixaGanho[1]) + ")</small>" : "");
        var marca = c.id === d.imediata ? " <span class='det det-bem'>recomendado</span>" : c.id === d.proximoTeste ? " <span class='det det-razoavel'>próximo teste</span>" : "";
        return "<tr" + (c.id === d.imediata ? " class='linha-recomendada'" : "") + "><th scope='row'>" + esc(atual ? "Processo atual" : c.nome) + marca + (atual ? "" : "<small>" + esc(c.rotuloTipo) + "</small>") + "</th>" +
          "<td class='num'>" + f(atual ? c.duracao : c.tColheita) + " h</td><td class='num'>" + f(c.biomassa) + " g/L</td><td class='num'>" + f(c.produtividade) + " g/L·h</td><td class='num'>" + ganho + "</td></tr>";
      };
      html += "<div class='nivel so-b2b' data-nivel='supervisor'><h3>Supervisor: o que mudar no processo e como liberar o lote</h3><p>" + esc(s.recomendacao) + "</p>" +
        "<div class='rolagem'><table class='tabela'><thead><tr><th>Cenário</th><th>Colheita</th><th>Biomassa</th><th>Produtividade</th><th>Ganho</th></tr></thead><tbody>" +
        linhaCenario(d.atual, true) + d.cenarios.map(function (c) { return linhaCenario(c, false); }).join("") + "</tbody></table></div>" +
        "<p class='nota'>Cenários simulados com os parâmetros desta análise. A faixa do ganho vem de refazer o ajuste com μmax em cada limite do intervalo de confiança.</p>" +
        htmlApoio(["batelada.rendimento", "batelada.ks"]) +
        (s.proximoTeste ? "<h3 class='sub'>Próximo teste</h3><p>" + esc(s.proximoTeste) + "</p>" + htmlApoio(d.proximoTeste === "inoculo" ? ["inoculo.estado"] : ["meio.composicao", "batelada.modelo"]) : "") +
        (s.alimentada ? "<p class='decisao'>" + esc(s.alimentada) + "</p>" + htmlApoio(["batelada.alimentada"]) : "") +
        "<h3 class='sub'>Como confirmar antes de adotar</h3><p>" + esc(s.confirmacao) + "</p>" + htmlApoio(["batelada.amostragem"]) +
        "<h3 class='sub'>Critérios de liberação do lote</h3>" + lista(s.liberacao) +
        "<p class='nota'>" + esc(s.tolerancia) + "</p><p class='decisao'><strong>Lote reprovado:</strong> " + esc(s.seReprovar) + "</p></div>";
      var g = d.direcao, reais = function (v) { return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }); };
      html += "<div class='nivel so-b2b' data-nivel='direcao'><h3>Direção: decisão e impacto</h3><div class='decisao-direcao'><strong>" + esc(g.decisao) + "</strong>" + esc(g.condicao) + "</div>" + htmlAlternativas(g) +
        "<div class='rolagem'><table class='tabela'><thead><tr><th>Indicador</th><th>Atual</th><th>Com a mudança recomendada</th></tr></thead><tbody>" +
        g.impacto.map(function (l) { return "<tr><th scope='row'>" + esc(l[0]) + "</th><td class='num'>" + esc(l[1]) + "</td><td class='num'>" + esc(l[2]) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
        "<p style='margin-top:10px'><strong>Diferença projetada:</strong> " + (g.deltaKg >= 0 ? "+" : "") + f(g.deltaKg) + " kg de biomassa por ano, por reator" + (g.receita !== null ? ", ou " + reais(g.receita) + " por ano ao valor informado" : "") + ".</p>" +
        "<h3 class='sub'>O que pode dar errado</h3>" + lista(g.riscos) + "</div>";
    }
    html += htmlFundamentacao(procId);
    html += "<p class='nota so-freemium'>As decisões de supervisor e de direção fazem parte do plano Empresa.</p>";
    caixa.innerHTML = html;

    var mostrar = function (nivel) {
      if (BioInsight.estado.modo === "freemium" && (nivel === "supervisor" || nivel === "direcao")) nivel = "opcoes";
      nivelAberto = nivel;
      var botoes = caixa.querySelectorAll(".abas button"), paineis = caixa.querySelectorAll(".nivel");
      for (var i = 0; i < botoes.length; i++) botoes[i].setAttribute("aria-pressed", String(botoes[i].getAttribute("data-nivel") === nivel));
      for (var j = 0; j < paineis.length; j++) paineis[j].hidden = paineis[j].getAttribute("data-nivel") !== nivel;
      if (ganchos.aoNivel) ganchos.aoNivel(nivel);
    };
    caixa.onclick = function (ev) {
      var b = ev.target.closest("button");
      if (!b) return;
      if (b.hasAttribute("data-nivel")) mostrar(b.getAttribute("data-nivel"));
      else if (b.hasAttribute("data-valor") && b.closest("#objetivo-decisoes")) { if (ganchos.aoObjetivo) ganchos.aoObjetivo(b.getAttribute("data-valor")); }
      else if (b.hasAttribute("data-leva")) { if (ganchos.aoLevar) ganchos.aoLevar(b.getAttribute("data-leva")); }
      else if (b.hasAttribute("data-pop")) { if (BioInsight.abrirPop) BioInsight.abrirPop(b.getAttribute("data-pop")); }
      else if (b.hasAttribute("data-fontes")) {
        var lista = b.closest(".opcao").querySelector(".opcao-fontes"), abrir = b.getAttribute("aria-expanded") !== "true";
        if (lista) lista.hidden = !abrir;
        b.setAttribute("aria-expanded", String(abrir));
      }
    };
    caixa.onchange = function (ev) {
      if (ev.target.id !== "filtro-tipos") return;
      var t = ev.target.value, ops = caixa.querySelectorAll(".opcao");
      for (var j = 0; j < ops.length; j++) ops[j].hidden = !!t && ops[j].getAttribute("data-tipo") !== t;
    };
    mostrar(ganchos.nivel || nivelAberto);
  };

  /* ---------- literatura e biblioteca ---------- */
  var AVALIACAO = { dentro: ["bem", "dentro do relatado"], acima: ["razoavel", "acima do relatado"], abaixo: ["razoavel", "abaixo do relatado"], sem_base: ["mal", "sem base de comparação"] };
  var desenharRemoto = function (r) {
    var html = "";
    if (r.estado === "desligado") html = "<p class='nota'>Processamento remoto não configurado neste ambiente. A interpretação não depende dele.</p>";
    else if (r.estado === "aguardando") html = "<p class='aguardando'><span class='girando' aria-hidden='true'></span>Buscando referências e gerando a comparação… " + r.segundos + " s</p>";
    else if (r.estado === "indisponivel") html = "<p class='confianca confianca-baixa'><strong>Processamento remoto indisponível.</strong> " + esc(r.motivo) + ". A interpretação por regras continua válida e não depende deste serviço.</p>";
    else {
      var res = r.resultado, refs = (res.referencias && res.referencias.itens) || [], porId = {};
      var ajustados = BioInsight.ultimaAnalise.analise.escolhido.parametros;
      if (r.reservaDe) html += "<p class='confianca confianca-baixa'><strong>Resultado salvo.</strong> O processamento remoto não respondeu agora (" + esc(r.motivo) + "). O que aparece abaixo é o resultado real desta mesma batelada, obtido em " + esc(new Date(r.reservaDe).toLocaleString("pt-BR")) + ".</p>";
      refs.forEach(function (i) { porId[i.id] = i; });
      var citar = function (ids) { return ids.map(function (id) { return porId[id] ? "<a href='https://doi.org/" + esc(porId[id].doi) + "' target='_blank' rel='noopener'>" + esc(id) + "</a>" : ""; }).join(", "); };
      if (res.ia) {
        html += "<p>" + esc(res.ia.resumo) + "</p>";
        var comparacoes = res.ia.comparacoes.filter(function (c) { return !!ajustados[c.parametro]; });
        if (comparacoes.length) html += "<ul class='comparacoes'>" + comparacoes.map(function (c) {
          var a = AVALIACAO[c.avaliacao], n = NOMES[c.parametro];
          return "<li><strong>" + n[0] + "</strong> <span class='det det-" + a[0] + "'>" + a[1] + "</span><p>" + esc(c.texto) + (c.referencias.length ? " [" + citar(c.referencias) + "]" : "") + "</p></li>";
        }).join("") + "</ul>";
        if (res.ia.ressalvas.length) html += "<ul class='limitacoes'>" + res.ia.ressalvas.map(function (x) { return "<li class='destaque'>" + esc(x) + "</li>"; }).join("") + "</ul>";
        html += "<p class='nota'>Texto gerado por IA (" + esc(res.ia.modelo) + ") a partir dos resumos abaixo, com os parâmetros calculados pelo motor. A IA só pode citar as referências listadas. Confira na fonte antes de usar.</p>";
      }
      if (refs.length) {
        html += "<h3 class='sub'>Referências relacionadas</h3><ol class='referencias'>" + refs.map(function (i) {
          return "<li><span class='ref-id'>" + esc(i.id) + "</span> " + esc(i.titulo) + " <span class='ref-meta'>" + esc(i.autores.split(",").slice(0, 2).join(",") + (i.autores.split(",").length > 2 ? " et al." : "")) + " " +
            esc(i.periodico) + ", " + esc(i.ano) + ". <a href='https://doi.org/" + esc(i.doi) + "' target='_blank' rel='noopener'>doi:" + esc(i.doi) + "</a></span></li>";
        }).join("") + "</ol><p class='nota'>Evidência relacionada, selecionada por busca automática em " + esc(res.referencias.base) + " (título e resumo). Não é revisão de literatura.</p>";
      }
      if (res.avisos && res.avisos.length) html += "<ul class='alertas'>" + res.avisos.map(function (a) { return "<li class='alerta-aviso'>" + esc(a) + "</li>"; }).join("") + "</ul>";
    }
    $("corpo-remoto").innerHTML = html;
  };

  var htmlReferencias = function (res, resumido) {
    var doi = function (d) { return d ? " <a href='https://doi.org/" + esc(d) + "' target='_blank' rel='noopener'>doi:" + esc(d) + "</a>" : ""; };
    var html = "<p><strong>" + res.artigos.length + "</strong> artigos, <strong>" + res.passagens.length + "</strong> trechos literais de fontes abertas e <strong>" +
      res.livros.length + "</strong> livros-texto de apoio para \"" + esc(res.procedimento) + "\"" + (res.organismo ? " com " + esc(res.organismo) : "") + ". Biblioteca local: " + res.biblioteca.documentos + " documentos, " + res.biblioteca.passagens + " passagens.</p>";
    if (res.passagens.length) {
      html += "<h3 class='sub'>Trechos literais</h3><ol class='trechos'>" + res.passagens.slice(0, resumido ? 5 : 12).map(function (p) {
        return "<li><blockquote>“" + esc(p.trecho) + "”</blockquote><span class='ref-meta'><span class='ref-id'>" + esc(p.id) + "</span> " + esc(p.fonte) + (p.secao ? ", seção \"" + esc(p.secao) + "\"" : "") +
          (p.ano ? ", " + esc(p.ano) : "") + ". Licença " + esc(p.licenca) + "." + (p.doi ? doi(p.doi) : " <a href='" + esc(p.url) + "' target='_blank' rel='noopener'>abrir a fonte</a>") + "</span></li>";
      }).join("") + "</ol><p class='nota'>Trechos copiados sem alteração de fontes de licença aberta, escolhidos por palavras-chave. Leia o parágrafo inteiro na fonte antes de usar como base de decisão.</p>";
    }
    if (res.artigos.length) {
      var grupos = {}, ordem = [];
      res.artigos.forEach(function (a) { if (!grupos[a.grupo]) { grupos[a.grupo] = []; ordem.push(a.grupo); } grupos[a.grupo].push(a); });
      html += "<h3 class='sub'>Artigos encontrados</h3>" + ordem.map(function (g) {
        return "<p class='grupo-ref'>" + esc(g) + "</p><ol class='referencias'>" + grupos[g].slice(0, resumido ? 3 : 5).map(function (a) {
          return "<li><span class='ref-id'>" + esc(a.id) + "</span> " + esc(a.titulo) + " <span class='ref-meta'>" + esc(a.autores.split(",").slice(0, 2).join(",")) + (a.autores.split(",").length > 2 ? " et al." : "") + " " +
            esc(a.periodico) + ", " + esc(a.ano) + "." + doi(a.doi) + (a.textoLido ? " · texto completo lido" : a.licenca ? " · licença " + esc(a.licenca) : " · só resumo disponível") + "</span></li>";
        }).join("") + "</ol>";
      }).join("");
    }
    if (res.livros.length) html += "<h3 class='sub'>Livros-texto de apoio</h3><ol class='referencias'>" + res.livros.map(function (l) {
      return "<li>" + esc(l.autores) + ". <em>" + esc(l.titulo) + "</em>. " + esc(l.edicao || "") + " " + esc(l.editora || "") + (l.ano ? ", " + esc(l.ano) : "") + ".</li>";
    }).join("") + "</ol><p class='nota'>Ficha bibliográfica apenas: estes livros não têm licença aberta, então nenhum trecho acima vem deles.</p>";
    if (!resumido) {
      html += "<details class='consultas'><summary>Consultas feitas (" + res.consultas.length + ")</summary>" + res.consultas.map(function (c) { return "<p>" + esc(c.rotulo) + ": " + c.total + " resultados</p><code>" + esc(c.consulta) + "</code>"; }).join("") + "</details>";
      if (res.avisos.length) html += "<ul class='alertas' style='margin-top:10px'>" + res.avisos.map(function (a) { return "<li class='alerta-aviso'>" + esc(a) + "</li>"; }).join("") + "</ul>";
    }
    return html;
  };

  /* Resumo executivo: capa do PDF e topo da tela Relatório. Uma página com o que decidir e o que conferir. */
  var desenharResumoExecutivo = function (u) {
    var html = "";
    if (u && u.validacao) {
      var e = u.entrada || {}, P = (BioInsight.PROCEDIMENTOS || {})[e.procedimento] || {}, d = u.decisoes, it = u.interpretacao, L = u.leitura, v = u.validacao.verificacoes;
      var fin = e.finalidade && BioInsight.finalidades ? BioInsight.finalidades.obter(e.finalidade) : null;
      var linhas = [];
      linhas.push(["Procedimento", (P.nome || (u.tipo === "batelada" ? "Cinética de batelada" : e.procedimento || "—")) + (e.organismo ? " · " + e.organismo : "")]);
      if (fin) linhas.push(["Finalidade", fin.nome || fin.curto]);
      if (!u.validacao.ok) linhas.push(["Situação", "Dado recusado na curadoria: nenhuma análise foi feita."]);
      if (d && d.manchete) linhas.push(["Conclusão principal", d.manchete]);
      else if (it && it.conclusoes && it.conclusoes[0]) linhas.push(["Conclusão principal", it.conclusoes[0].texto]);
      if (it && it.confianca) linhas.push(["Confiança", it.confianca.nivel + ": " + it.confianca.motivos.join("; ")]);
      if (L && L.condicao) linhas.push(["Em que condições vale", L.condicao.partes.join(" · ")]);
      var dec = d && d.direcao && d.direcao.decisao ? d.direcao.decisao : d && d.opcoes && d.opcoes[0] ? d.opcoes[0].acaoTexto : "";
      if (dec) linhas.push(["Decisão recomendada", dec]);
      if (L && L.achados.length) linhas.push(["O que o dado mostra", L.achados.map(function (a) { return a.titulo; }).join("; ")]);
      if (v) {
        var conferir = v.itens.filter(function (x) { return x.situacao === "erro" || x.situacao === "aviso"; }).slice(0, 3).map(function (x) { return x.titulo; });
        linhas.push(["Curadoria", v.total + " verificações: " + v.resumo.ok + " ok, " + v.resumo.aviso + " de atenção, " + v.resumo.erro + " falhas, " + v.resumo["sem-dado"] + " sem dado" + (conferir.length ? ". Conferir: " + conferir.join("; ") : "")]);
      }
      if (L && L.podeMudar.length) {
        var reg = L.podeMudar.filter(function (x) { return x.tipo === "regra" && x.quando; })[0];
        linhas.push(["O que pode mudar o resultado", L.podeMudar.length + " pontos (" + ["regra", "falta", "hipotese"].map(function (t) { var n = L.podeMudar.filter(function (x) { return x.tipo === t; }).length; return n ? n + " " + { regra: "com fonte", falta: "dado que falta", hipotese: "hipóteses" }[t] : ""; }).filter(Boolean).join(", ") + ")" + (reg ? ". Ex.: " + reg.titulo + ": " + reg.quando : "")]);
      }
      if (u.juiz && BioInsight.juiz) {
        var c = BioInsight.juiz.contagem(u.juiz), nv = 0;
        u.juiz.afirmacoes.forEach(function (i) { nv += i.veredictos.length; });
        linhas.push(["Fontes (juiz)", c.total + " afirmações, " + nv + " veredictos" + (c.espera ? "; " + c.espera + " sem julgamento" : "") + (L ? "; " + L.fichas.length + " fichas citadas na leitura do motor" : "")]);
      }
      if (u.camadas && u.camadas.resultado && u.camadas.resultado.diagnostico) {
        var asp = u.camadas.resultado.diagnostico.aspectos || [];
        linhas.push(["IA em camadas", asp.length + " aspectos (" + asp.filter(function (a) { return a.situacao === "critico"; }).length + " críticos, " + asp.filter(function (a) { return a.situacao === "melhorar"; }).length + " a melhorar)" + (u.camadas.resultado.proposta && u.camadas.resultado.proposta.decisao ? "; decisão da IA: " + u.camadas.resultado.proposta.decisao.escolha : "")]);
      }
      html = "<h2>Resumo executivo</h2><dl class='resumo-exec'>" + linhas.map(function (l) { return "<div><dt>" + esc(l[0]) + "</dt><dd>" + esc(l[1]) + "</dd></div>"; }).join("") + "</dl>" +
        "<p class='nota'>Ordem do relatório: dados e curadoria, leitura do motor, IA (se rodada), decisões, fontes e rastreabilidade.</p>";
    }
    var capa = $("capa-relatorio"), tela = $("resumo-executivo");
    if (capa) capa.innerHTML = html;
    if (tela) tela.innerHTML = html;
  };

  var desenharTrilha = function (t) {
    var extras = t.processamentoRemoto ? [["Processamento remoto", t.processamentoRemoto], ["Consulta de referências", t.consultaReferencias || "não realizada"]] : [];
    /* Os mesmos campos de sempre, agrupados: o experimento à vista; dado, método e responsável recolhidos
       (abertos na impressão, em app.js, no beforeprint). */
    var grupos = [
      ["Experimento", [
        ["Procedimento", t.procedimento], ["Organismo", t.organismo], ["Finalidade", t.finalidade || "não informada"], ["Meio e substrato", t.meio && t.meio !== "não informado" ? t.meio : t.substrato],
        ["Nível de detalhe", t.nivelDetalhe || "—"], ["Contexto do experimento", t.contexto || "—"], ["Hipóteses sem fonte", t.hipoteses || "nenhuma"],
        ["Objetivos da finalidade neste ensaio", t.objetivos || "—"], ["Ordem das decisões", t.objetivo]]],
      ["Dado e curadoria", [
        ["Identificador", t.id], ["Data e hora (UTC)", t.dataHora], ["Arquivo", t.arquivo], ["Origem", t.origem], [t.hash.algoritmo + " do dado", t.hash.valor], ["Pontos analisados", t.linhas], ["Curadoria", t.curadoria]]],
      ["Método, decisões e fontes", [
        ["Modelo", t.modelo], ["Método", t.metodo], ["Versão do motor", "v" + t.versaoMotor], ["Opções de decisão", t.opcoes || "—"], ["Juiz de fontes", t.juiz || "não consultado"], ["IA", t.ia], ["IA em camadas", t.camadas || "não rodada nesta análise"],
        ["Referências", t.referencias], ["Biblioteca de referência", t.biblioteca || "não consultada"]].concat(extras)],
      ["Responsável", [["Workspace", t.workspace], ["Responsável", t.responsavel]]]
    ];
    var dl = function (campos) { return "<dl class='trilha'>" + campos.map(function (c) { return "<div><dt>" + esc(c[0]) + "</dt><dd>" + esc(c[1]) + "</dd></div>"; }).join("") + "</dl>"; };
    $("corpo-trilha").innerHTML = grupos.map(function (g, i) {
      return "<details class='trilha-grupo'" + (i === 0 ? " open" : "") + "><summary><span>" + esc(g[0]) + "</span><span class='nota-inline'>" + g[1].length + " campos</span></summary>" + dl(g[1]) + "</details>";
    }).join("");
    $("trilha-id-freemium").textContent = t.id;
    desenharResumoExecutivo(BioInsight.ultimaAnalise);
    $("impressao-meta").textContent = t.id + " · emitido em " + new Date(t.dataHora).toLocaleString("pt-BR") + " · motor v" + t.versaoMotor + " · " + t.workspace;
  };

  BioInsight.telas = {
    desenharMetricas: desenharMetricas, desenharCuradoria: desenharCuradoria, desenharAjuste: desenharAjuste, desenharGabarito: desenharGabarito,
    desenharInterpretacao: desenharInterpretacao, desenharResultadoGenerico: desenharResultadoGenerico, desenharDecisoes: desenharDecisoes,
    desenharRemoto: desenharRemoto, desenharTrilha: desenharTrilha, htmlReferencias: htmlReferencias, linkFicha: linkFicha, desenharResumoExecutivo: desenharResumoExecutivo
  };
})();
