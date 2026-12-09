/* BioInsight — telas da biblioteca: Fontes julgadas (aba do Resultado), Conceitos
   (mapa interativo + trilha do procedimento + "neste experimento") e Curadoria. */

var BioInsight = window.BioInsight || {};

(function () {
  var esc = function (s) { return BioInsight.UI.esc(s); };
  var f = function (x) { return BioInsight.fmt ? BioInsight.fmt(x) : String(x); };
  var ficha = function (id) { return (BioInsight.FICHAS || []).filter(function (x) { return x.id === id; })[0]; };
  var linkDe = function (fonte) {
    var url = fonte.doi ? "https://doi.org/" + fonte.doi : fonte.url || (fonte.pmid ? "https://pubmed.ncbi.nlm.nih.gov/" + fonte.pmid + "/" : "");
    return url ? "<a href='" + esc(url) + "' target='_blank' rel='noopener'>" + esc(fonte.doi ? "doi:" + fonte.doi : "registro") + "</a>" : "";
  };
  var autor1 = function (a) { return String(a || "").split(/[,;]/)[0]; };

  /* ================= Fontes julgadas ================= */
  var VEREDITO = {
    sustenta: ["Sustenta", "ok"], sustenta_em_parte: ["Sustenta em parte", "aviso"],
    nao_sustenta: ["Não sustenta", "erro"], fora_de_contexto: ["Fora de contexto", "cinza"]
  };
  var ORIGEM = { texto_completo: "texto completo", passagem: "texto completo guardado", resumo: "só resumo: confirmar no artigo", ficha_leitura: "ficha de leitura de livro" };
  var TIPO_AFIRMACAO = { interpretacao: "Interpretação", decisao: "Decisão", relacao: "Relação entre conceitos" };
  var CAMPO_CTX = { procedimento: "Procedimento", especie: "Espécie", linhagem: "Linhagem", finalidade: "Finalidade", meio: "Meio", substrato: "Substrato", agente: "Agente", material: "Material",
    faixaSubstrato: "Açúcar inicial", faixaSacarose: "Sacarose", faixaGelificante: "Gelificante (g/L)", faixaTemperatura: "Temperatura", faixaPh: "pH", faixaInoculo: "Inóculo", faixaDose: "Dose",
    aeracao: "Aeração", vedacao: "Vedação", gelificante: "Gelificante", objetivo: "Objetivo" };

  var htmlContexto = function (ctx) {
    var c = ctx || {};
    return Object.keys(CAMPO_CTX).filter(function (k) { return c[k]; }).map(function (k) { return esc(c[k]); }).join(" · ");
  };

  var htmlVeredicto = function (v) {
    var V = VEREDITO[v.veredito] || [v.veredito, "neutro"], fo = v.fonte || {};
    var cf = v.contexto_fonte || {}, div = v.divergencias || [];
    var tabela = (cf.especie || cf.substrato || cf.faixa || cf.condicoes || div.length) ?
      "<div class='rolagem'><table class='tabela tabela-compacta'><thead><tr><th></th><th>Seu experimento</th><th>Contexto da fonte</th></tr></thead><tbody>" +
      [["Espécie", v.contexto && v.contexto.especie, cf.especie], ["Substrato / meio", v.contexto && [v.contexto.meio, v.contexto.substrato].filter(Boolean).join(" + "), cf.substrato],
        ["Faixa", v.contexto && (v.contexto.faixaSubstrato || v.contexto.faixaDose || v.contexto.faixaInoculo), cf.faixa], ["Condições", v.contexto && v.contexto.faixaTemperatura, cf.condicoes]]
        .filter(function (l) { return l[1] || l[2]; })
        .map(function (l) { return "<tr><th>" + l[0] + "</th><td>" + esc(l[1] || "—") + "</td><td>" + esc(l[2] || "—") + "</td></tr>"; }).join("") +
      div.map(function (d) { return "<tr class='divergencia'><th>≠ " + esc(d.campo) + "</th><td>" + esc(d.experimento) + "</td><td>" + esc(d.fonte) + "</td></tr>"; }).join("") +
      "</tbody></table></div>" : "";
    var cur = v.status_curadoria === "aprovado" ? "<span class='chip chip-ok'>aprovado na curadoria</span>" : v.status_curadoria === "rejeitado" ? "<span class='chip chip-erro'>rejeitado na curadoria</span>" : "<span class='chip chip-cinza'>pendente de curadoria</span>";
    return "<li class='parecer parecer-" + V[1] + "'>" +
      "<div class='parecer-topo'><span class='chip chip-" + V[1] + "'>" + V[0] + "</span>" + (fo.status === "aprovada_juiz_pendente" ? "<span class='chip chip-rota'>fonte nova, trazida pelo juiz</span>" : "") +
      (v.papel === "cache" ? "<span class='chip chip-neutro'>julgado antes neste contexto</span>" : v.papel === "outro_contexto" ? "<span class='chip chip-neutro'>julgado em outro contexto</span>" : "") + cur + "</div>" +
      "<p class='parecer-fonte'><strong>" + esc(autor1(fo.autores) || fo.titulo) + (fo.ano ? " (" + fo.ano + ")" : "") + "</strong> " + esc(fo.titulo || "") + (fo.periodico ? ". <em>" + esc(fo.periodico) + "</em>" : "") + ". " + linkDe(fo) +
      (fo.pmid ? " · <a href='https://pubmed.ncbi.nlm.nih.gov/" + esc(fo.pmid) + "/' target='_blank' rel='noopener'>PubMed</a>" : "") + "</p>" +
      "<p>" + esc(v.motivo) + "</p>" +
      (v.conexao ? "<p class='parecer-conexao'><strong>Como esta fonte se liga à afirmação:</strong> " + esc(v.conexao) + "</p>" : "") +
      (v.trecho ? "<p class='parecer-rotulo'>" + (v.veredito === "sustenta" || v.veredito === "sustenta_em_parte" ? "Trecho que apoia" : "O que a fonte diz") + "</p><blockquote class='parecer-trecho'>“" + esc(v.trecho) + "”<cite>" + esc(ORIGEM[v.trecho_origem] || v.trecho_origem || "") + (v.secao ? " · " + esc(v.secao) : "") + (v.trecho_verificado ? " · trecho conferido no texto" : "") + "</cite></blockquote>"
        : "<p class='nota'>Sem trecho conferido no texto da fonte.</p>") +
      tabela +
      "<p class='nota parecer-vale'>Este veredicto vale para: " + htmlContexto(v.contexto) + "</p></li>";
  };

  var htmlEsqueleto = function (n) {
    var l = ""; for (var i = 0; i < (n || 2); i++) l += "<li class='parecer esqueleto' aria-hidden='true'><span class='esq esq-chip'></span><span class='esq esq-linha'></span><span class='esq esq-linha curta'></span><span class='esq esq-bloco'></span></li>";
    return l;
  };

  /* "45 s", "2 min 10 s" */
  var tempo = function (ms) {
    if (ms === null || ms === undefined || isNaN(ms)) return "";
    var s = Math.max(0, Math.round(ms / 1000));
    return s < 60 ? s + " s" : Math.floor(s / 60) + " min" + (s % 60 ? " " + (s % 60) + " s" : "");
  };
  // cronômetros vivos: qualquer elemento com data-desde mostra o tempo desde aquele instante
  if (typeof document !== "undefined" && document && typeof setInterval === "function") {
    setInterval(function () {
      var l = document.querySelectorAll("[data-desde]");
      for (var i = 0; i < l.length; i++) l[i].textContent = tempo(Date.now() - Number(l[i].getAttribute("data-desde")));
    }, 1000);
  }
  var ONDE = { casa: "no computador de casa", funcao: "na função do Supabase" };

  var htmlAfirmacao = function (item) {
    var a = item.a, J = BioInsight.juiz, corpo;
    if (item.estado === "espera") {
      var e1 = J.estimativa(1);
      corpo = "<p class='nota juiz-espera'>Sem veredicto guardado para este contexto. <button type='button' class='link-botao' data-tentar='" + esc(a.id) + "'>julgar só esta</button> (≈" + e1[0] + " a " + e1[1] + " chamadas de IA)</p>";
    } else if (item.estado === "aguardando" || item.estado === "julgando") {
      var fase = item.estado !== "julgando" ? "Na fila do juiz…"
        : item.onde === "casa" && item.situacaoCasa === "pendente" ? "Na fila do computador de casa (juiz com raciocínio alto)…"
        : item.onde === "casa" ? "No computador de casa: cada fonte é lida com raciocínio alto, sem limite de tempo, e depois vem a síntese. Pode levar alguns minutos…"
        : "Em julgamento: cada fonte candidata é lida numa etapa própria, e depois vem a síntese…";
      corpo = "<p class='aguardando'><span class='girando' aria-hidden='true'></span>" + fase + (item.estado === "julgando" && item.inicio ? " <span class='juiz-relogio' data-desde='" + item.inicio + "'>" + tempo(Date.now() - item.inicio) + "</span>" : "") + "</p><ol class='pareceres'>" + htmlEsqueleto(2) + "</ol>";
    } else if (item.estado === "indisponivel") {
      corpo = "<p class='nota'>Não julgada: " + esc(item.erro || "juiz indisponível") + ".</p>";
    } else if (item.estado === "erro") {
      corpo = "<p class='confianca confianca-baixa'><strong>Julgamento não concluído.</strong> " + esc(item.erro) + "</p><p><button type='button' class='botao botao-pequeno botao-claro' data-tentar='" + esc(a.id) + "'>Tentar de novo</button></p>";
    } else {
      corpo = (item.aviso ? "<p class='confianca confianca-baixa'>" + esc(item.aviso) + "</p>" : "") +
        (item.sintese ? "<p class='parecer-sintese'>" + esc(item.sintese) + "</p>" : "") +
        (item.veredictos.length ? "<ol class='pareceres'>" + item.veredictos.map(htmlVeredicto).join("") + "</ol>" : "<p class='vazio'>Nenhuma fonte foi julgada para esta afirmação.</p>") +
        (item.relacoes && item.relacoes.length ? "<h4 class='sub'>O juiz sobre as relações neste ensaio</h4><ul class='relacoes-juiz'>" + item.relacoes.map(function (r) {
          var rel = (BioInsight.RELACOES || []).filter(function (x) { return x.id === r.id; })[0];
          return "<li><span class='chip chip-" + ({ sim: "ok", nao: "cinza", invertida: "rota", indeterminada: "neutro" }[r.aplica]) + "'>" + ({ sim: "aplica-se", nao: "não se aplica", invertida: "invertida", indeterminada: "indeterminada" }[r.aplica]) + "</span> " +
            esc(rel ? BioInsight.conceitos.rotulo(rel.de) + " → " + BioInsight.conceitos.rotulo(rel.para) : r.id) + ": " + esc(r.porque) + "</li>";
        }).join("") + "</ul>" : "") +
        (item.descartadas && item.descartadas.length ? "<details class='descartadas'><summary>" + item.descartadas.length + " fonte(s) candidata(s) descartada(s) na triagem</summary><ul>" + item.descartadas.map(function (d) {
          return "<li>" + esc(d.titulo) + (d.ano ? " (" + d.ano + ")" : "") + (d.doi ? " · <a href='https://doi.org/" + esc(d.doi) + "' target='_blank' rel='noopener'>doi</a>" : "") + " — " + esc(d.motivo || "relevância baixa") + "</li>";
        }).join("") + "</ul></details>" : "") +
        (item.outros && item.outros.length ? "<details class='descartadas'><summary>Julgada antes em outros contextos (" + item.outros.length + ")</summary><ol class='pareceres'>" + item.outros.map(htmlVeredicto).join("") + "</ol></details>" : "") +
        "<p class='nota'>" + (item.doSalvo ? "Veredictos da cópia salva no app (mesma afirmação, mesmo contexto), sem chamar a IA." : item.doCache ? "Veredictos reaproveitados do registro (mesma afirmação, mesmo contexto), sem chamar a IA." : item.modelos ? (item.onde === "casa" ? "Julgado no computador de casa, com raciocínio alto · " : item.onde === "funcao" ? "Julgado na função do Supabase, em etapas · " : "") +
          (item.tempoTotalMs ? "levou " + tempo(item.tempoTotalMs) + (item.tempoMs && item.tempoTotalMs - item.tempoMs > 5000 ? " (" + tempo(item.tempoMs) + " julgando, o resto na fila)" : "") + " · " : "") +
          "triagem: " + esc(item.modelos.triagem || "não precisou") + " · juiz: " + esc(item.modelos.juiz || "") + (item.modelos.sintese ? " · síntese: " + esc(item.modelos.sintese) : "") + (item.custo ? " · custo ≈ US$ " + f(item.custo) : "") : "") +
        " <button type='button' class='link-botao' data-rejulgar='" + esc(a.id) + "'>julgar de novo</button></p>";
    }
    var resumo = item.estado === "pronto" ? "<span class='nota-inline'>" + esc(J.resumo(item)) + "</span>" : "";
    return "<li class='afirmacao' data-afirmacao='" + esc(a.id) + "'><div class='afirmacao-topo'><span class='chip chip-tipo-afirmacao'>" + TIPO_AFIRMACAO[a.tipo] + "</span>" + resumo + "</div>" +
      "<p class='afirmacao-texto'>" + esc(a.texto) + "</p>" + corpo + "</li>";
  };

  /* Faixa do juiz: o que veio sem IA, o que espera o botão, a casa, o relógio e os modelos. */
  var htmlFaixaJuiz = function (juiz) {
    var J = BioInsight.juiz, c = J.contagem(juiz), partes = [];
    if (c.cache) partes.push(c.cache + " do registro");
    if (c.salvo) partes.push(c.salvo + " da cópia salva");
    if (c.julgadas) partes.push(c.julgadas + " julgada" + (c.julgadas > 1 ? "s" : "") + " agora");
    if (c.julgando) partes.push(c.julgando + " em julgamento");
    if (c.fila) partes.push(c.fila + " na fila");
    if (c.espera) partes.push(c.espera + " esperando o botão");
    if (c.erro) partes.push(c.erro + " com erro");
    var casa = juiz.casaLigada === true ? "<span class='chip chip-ok'>computador de casa ligado</span>"
      : juiz.casaLigada === false ? "<span class='chip chip-cinza'>computador de casa desligado</span>" : "<span class='chip chip-neutro'>computador de casa: verificando…</span>";
    var onde = juiz.casaLigada === true ? "Com a casa ligada, cada afirmação é julgada lá, com raciocínio alto e sem limite de tempo (alguns minutos cada)."
      : juiz.casaLigada === false ? "Com a casa desligada, o julgamento roda na função do Supabase, em etapas, com prazo de 2 min por afirmação." : "";
    var html = "<div class='juiz-faixa'><p class='juiz-linha'>" + casa + " <span>" + c.total + " afirmações: " + (partes.join(" · ") || "nenhuma julgada") + "</span>";
    if (juiz.estado === "julgando" && juiz.inicio) html += " <span class='juiz-relogio' title='tempo desde o início do julgamento'>⏱ <span data-desde='" + juiz.inicio + "'>" + tempo(Date.now() - juiz.inicio) + "</span></span>";
    else if (juiz.inicio && juiz.fim) html += " <span class='juiz-relogio'>⏱ " + tempo(juiz.fim - juiz.inicio) + "</span>";
    html += "</p>";
    if (c.espera) {
      var est = J.estimativa(c.espera);
      html += "<p class='juiz-linha'><button type='button' class='botao' data-julgar-novas>Julgar " + c.espera + " afirmaç" + (c.espera > 1 ? "ões novas" : "ão nova") + "</button> " +
        "<span class='nota-inline'>≈" + est[0] + " a " + est[1] + " chamadas de IA (Gemini grátis; se a cota acabar, modelos gratuitos do OpenRouter). Nada é julgado sem este botão.</span></p>";
    } else if (juiz.estado === "julgando" || juiz.estado === "consultando") {
      html += "<p class='aguardando'><span class='girando' aria-hidden='true'></span>" + (juiz.estado === "consultando" ? "Consultando o registro de veredictos (sem IA)…" : "O juiz está lendo as fontes; os veredictos aparecem aqui conforme chegam.") + "</p>";
    } else if (juiz.estado === "pronto") {
      html += "<p class='nota'>Julgamento concluído. Cada veredicto vale só para o contexto mostrado; a mesma fonte pode servir em outro experimento.</p>";
    }
    if (c.modelos.length) html += "<p class='nota'>Modelos usados agora: " + esc(c.modelos.join(", ")) + (c.onde.length ? " · " + esc(c.onde.map(function (o) { return ONDE[o] || o; }).join(" e ")) : "") + ".</p>";
    if (onde && (c.espera || juiz.estado === "julgando")) html += "<p class='nota'>" + onde + "</p>";
    return html + "</div>";
  };

  /* tipo (opcional): só as afirmações desse tipo, ex.: "decisao" na tela de Decisões */
  var desenharFontes = function (caixa, u, tipo) {
    if (!caixa) return;
    var j = u && u.juiz;
    if (!j) { caixa.innerHTML = "<p class='vazio'>O juiz roda nos procedimentos com interpretação concluída.</p>"; return; }
    if (tipo) j = Object.assign({}, j, { afirmacoes: j.afirmacoes.filter(function (i) { return i.a.tipo === tipo; }) });
    var topo, motivo = String(j.motivo || ""), frase = esc(motivo.charAt(0).toUpperCase() + motivo.slice(1));
    var faixa = htmlFaixaJuiz(u.juiz);
    if (j.estado === "indisponivel") topo = "<p class='confianca confianca-baixa'><strong>Juiz indisponível.</strong> " + frase + ". As fontes da biblioteca local continuam nas opções de decisão, sem veredicto.</p>";
    else if (j.estado === "pausado") topo = "<p class='confianca confianca-baixa'><strong>Juiz pausado.</strong> " + frase + ".</p>";
    else if (j.estado === "salvo") topo = "<p class='confianca confianca-baixa'><strong>Juiz fora do ar.</strong> " + frase + ". Abaixo estão os veredictos salvos no app" + (j.salvoEm && !isNaN(Date.parse(j.salvoEm)) ? " em " + esc(new Date(j.salvoEm).toLocaleDateString("pt-BR")) : "") + " para este mesmo contexto; quando a conexão voltar, \"julgar de novo\" consulta o juiz.</p>";
    else topo = faixa;
    var vazio = !j.afirmacoes.length ? "<p class='vazio'>Nenhuma afirmação deste resultado tem conceitos ligados à biblioteca.</p>" : "";
    caixa.innerHTML = topo +
      "<div class='contexto-juiz'><strong>Contexto enviado ao juiz:</strong> " + (htmlContexto(j.contexto) || "—") +
      " <a href='#/contexto'>completar o contexto do experimento</a></div>" + vazio +
      "<ol class='afirmacoes'>" + j.afirmacoes.map(htmlAfirmacao).join("") + "</ol>" +
      "<p class='nota'>Fontes do PubMed e do Europe PMC, com DOI. O juiz é um modelo de linguagem: o trecho citado é conferido literalmente no texto da fonte, e todo veredicto fica pendente até a curadoria humana.</p>";
  };

  /* ================= Conceitos: mapa + trilha ================= */
  // procedimentos com mapa de conceitos (o app usa a mesma lista)
  var PROCS_CONCEITOS = BioInsight.PROCS_CONCEITOS = ["etanol", "micropropagacao", "cim", "desinfestacao"];
  var COLUNA = { substrato: 0, material: 0, especie: 1, parametro: 2, metodo: 2, etapa: 2, fenomeno: 3 };
  var ROT_TIPO = { substrato: "substrato", material: "material", especie: "espécie", parametro: "parâmetro", metodo: "método", etapa: "etapa", fenomeno: "fenômeno" };
  var ESTADO = { vale: ["vale aqui", "ok"], "nao-vale": ["não se aplica aqui", "cinza"], invertida: ["invertida aqui", "rota"], indeterminada: ["indeterminada: falta dado", "neutro"] };
  var SINAL_TXT = { "+": "aumenta", "-": "diminui", "nao-monotonico": "depende da faixa" };
  var PAPEL = { vale: ["mostra a relação", "ok"], "nao-vale": ["contexto em que não vale", "cinza"], inverte: ["mostra o sentido contrário", "rota"], faixa: ["dá os números", "neutro"], limite: ["custo ou ressalva", "aviso"] };

  var conceitosDo = function (proc) {
    var lista = [];
    (BioInsight.ETAPAS_PROCEDIMENTO[proc] || []).forEach(function (e) { e.conceitos.forEach(function (k) { if (lista.indexOf(k) < 0) lista.push(k); }); });
    BioInsight.relacoes.doProcedimento(proc).forEach(function (r) { [r.de, r.para].forEach(function (k) { if (lista.indexOf(k) < 0) lista.push(k); }); });
    return lista.filter(function (k) { return BioInsight.conceitos.obter(k); });
  };

  var analiseDo = function (proc) {
    var u = BioInsight.ultimaAnalise;
    return u && BioInsight.afirmacoes.procDe(u) === proc && u.resultado ? u : null;
  };
  var avaliacoesDo = function (proc) {
    var u = analiseDo(proc);
    if (!u) return null;
    var mapa = {};
    BioInsight.relacoes.avaliarTodas(proc, BioInsight.afirmacoes.metricasDe(u), BioInsight.afirmacoes.condicoesDe(u)).forEach(function (a) { mapa[a.rel.id] = a; });
    return mapa;
  };
  var juizDaRelacao = function (relId) {
    var u = BioInsight.ultimaAnalise, saida = null;
    (u && u.juiz && u.juiz.afirmacoes || []).forEach(function (i) {
      if (i.estado !== "pronto") return;
      (i.relacoes || []).forEach(function (r) { if (r.id === relId && !saida) saida = r; });
    });
    return saida;
  };

  var descreverCond = function (g) {
    if (!g) return "";
    var R = BioInsight.relacoes.rotuloMetrica;
    var um = function (c) {
      var op = { ">": ">", ">=": "≥", "<": "<", "<=": "≤", "=": "=", "!=": "≠", "in": "é", "~": "contém" }[c[1]];
      var v = Array.isArray(c[2]) ? c[2].join(" ou ") : c[1] === "~" ? String(c[2]).split("|").join(", ") : typeof c[2] === "number" ? (Math.abs(c[2]) >= 1e5 ? c[2].toExponential(0).replace("e+", " × 10^") : f(c[2])) : c[2] === true ? "sim" : String(c[2]);
      return R(c[0]) + " " + op + " " + v;
    };
    var p = [];
    if (g.se && g.se.length) p.push(g.se.map(um).join(" e "));
    if (g.ou && g.ou.length) p.push(g.ou.map(um).join(" ou "));
    return p.join("; ");
  };

  var htmlFontesRelacao = function (r) {
    var vistos = {};
    return "<ul class='fontes-relacao'>" + (r.fontes || []).map(function (x) {
      var fi = ficha(x.fonte); if (!fi) return "";
      var P = PAPEL[x.papel] || [x.papel, "neutro"], chave = x.fonte + x.papel;
      if (vistos[chave]) return ""; vistos[chave] = true;
      return "<li><span class='chip chip-" + P[1] + "'>" + P[0] + "</span> <strong>" + esc(fi.id) + "</strong> " + esc(autor1(fi.autores)) + " (" + fi.ano + "). " + esc(fi.sustenta) +
        (fi.trecho ? " <q>" + esc(fi.trecho) + "</q>" : "") + " " + linkDe(fi) + "</li>";
    }).join("") + "</ul>";
  };

  var htmlRelacao = function (r, aval) {
    var C = BioInsight.conceitos, a = aval && aval[r.id], j = juizDaRelacao(r.id);
    var E = a ? ESTADO[a.estado] : null;
    return "<li class='relacao sinal-" + (r.sinal === "+" ? "mais" : r.sinal === "-" ? "menos" : "misto") + "' data-relacao='" + esc(r.id) + "'>" +
      "<div class='relacao-topo'><strong>" + esc(C.rotulo(r.de)) + " → " + esc(C.rotulo(r.para)) + "</strong> <span class='chip chip-neutro'>" + SINAL_TXT[r.sinal] + "</span>" +
      (E ? "<span class='chip chip-" + E[1] + "'>" + E[0] + "</span>" : "") + (r.confianca === "baixa" ? "<span class='chip chip-aviso'>evidência fraca</span>" : "") + "</div>" +
      "<p>" + esc(r.mecanismo) + "</p>" +
      "<dl class='relacao-condicoes'>" +
      (r.valeQuando ? "<dt>Vale quando</dt><dd>" + esc(descreverCond(r.valeQuando)) + "</dd>" : "<dt>Vale quando</dt><dd>em geral (relação de princípio)</dd>") +
      (r.naoValeQuando ? "<dt>Não vale quando</dt><dd>" + esc(descreverCond(r.naoValeQuando)) + "</dd>" : "") +
      (r.inverteQuando ? "<dt>Inverte quando</dt><dd>" + esc(descreverCond(r.inverteQuando)) + "</dd>" : "") +
      (r.etapa ? "<dt>Onde pesa</dt><dd>" + esc(etapaNome(r.etapa)) + "</dd>" : "") + "</dl>" +
      (r.limites ? "<p class='relacao-limites'><strong>Limites da evidência:</strong> " + esc(r.limites) + "</p>" : "") +
      (a ? "<p class='relacao-aqui'><strong>Neste experimento:</strong> " + esc(E[0]) + (a.condicao ? " (" + esc(a.condicao) + ")" : "") + "</p>" : "") +
      (j ? "<p class='relacao-aqui'><strong>O juiz:</strong> " + esc({ sim: "aplica-se", nao: "não se aplica", invertida: "invertida", indeterminada: "indeterminada" }[j.aplica]) + ". " + esc(j.porque) + "</p>" : "") +
      "<details><summary>Fontes (" + (r.fontes || []).length + ")</summary>" + htmlFontesRelacao(r) + "</details></li>";
  };
  var etapaNome = function (et) {
    var e = (BioInsight.ETAPAS_PROCEDIMENTO[et.proc] || []).filter(function (x) { return x.id === et.bloco; })[0];
    return e ? e.titulo : et.bloco;
  };

  /* Valor do experimento numa faixa (para a barra). */
  var valorNaFaixa = function (fx, proc) {
    var u = analiseDo(proc); if (!u) return undefined;
    var mapa = BioInsight.CONTEXTO_FAIXAS[proc] || {}, m = BioInsight.afirmacoes.metricasDe(u), c = BioInsight.afirmacoes.condicoesDe(u), v;
    Object.keys(mapa).forEach(function (campo) { BioInsight.candidatasDaFaixa(mapa[campo]).forEach(function (par) { if (par[0] === fx.id) { var o = par[1]; v = o.indexOf("ctx.") === 0 ? c[o.slice(4)] : m[o]; } }); });
    return v;
  };
  var htmlFaixa = function (fx, proc) {
    var v = valorNaFaixa(fx, proc), larg = fx.max - fx.min, pos = function (x) { return Math.max(0, Math.min(100, (x - fx.min) / larg * 100)); };
    var log = fx.max / Math.max(fx.min, 1) > 1e4;
    if (log) pos = function (x) { var a = Math.log10(Math.max(1, fx.min || 1)), b = Math.log10(fx.max); return Math.max(0, Math.min(100, (Math.log10(Math.max(1, x)) - a) / (b - a) * 100)); };
    var segs = [], ini = fx.min;
    fx.cortes.forEach(function (c) { segs.push([ini, c.ate, c.rotulo, c.significado]); ini = c.ate; });
    segs.push([ini, fx.max, "acima", fx.acima]);
    return "<div class='faixa'><div class='faixa-nome'>" + esc(fx.grandeza) + " <span class='nota-inline'>(" + esc(fx.unidade) + ")</span></div>" +
      "<div class='faixa-barra'>" + segs.map(function (s, i) { return "<span class='faixa-seg seg-" + (i % 4) + "' style='left:" + pos(s[0]) + "%;width:" + Math.max(0, pos(s[1]) - pos(s[0])) + "%' title='" + esc(s[2] + ": " + (s[3] || "")) + "'></span>"; }).join("") +
      (fx.tipico ? "<span class='faixa-tipico' style='left:" + pos(fx.tipico[0]) + "%;width:" + Math.max(1, pos(fx.tipico[1]) - pos(fx.tipico[0])) + "%' title='faixa típica'></span>" : "") +
      (typeof v === "number" && isFinite(v) ? "<span class='faixa-valor' style='left:" + pos(v) + "%' title='seu experimento: " + esc(f(v)) + "'></span>" : "") + "</div>" +
      "<ul class='faixa-cortes'>" + fx.cortes.map(function (c) { return "<li><strong>" + esc(c.rotulo) + ":</strong> " + esc(c.significado) + "</li>"; }).join("") + "<li><strong>acima:</strong> " + esc(fx.acima || "") + "</li></ul>" +
      (typeof v === "number" ? "<p class='nota'>Seu experimento: " + esc(f(v)) + " " + esc(fx.unidade) + " → " + esc((BioInsight.faixas.discretizar(fx.id, v) || {}).rotulo || "") + "</p>" : "") +
      "<p class='nota'>Fontes: " + fx.fontes.map(function (id) { var fi = ficha(id); return fi ? esc(fi.id) + " " + esc(autor1(fi.autores)) + " (" + fi.ano + ") " + linkDe(fi) : ""; }).join("; ") + "</p></div>";
  };

  var htmlDetalheConceito = function (k, proc) {
    var C = BioInsight.conceitos, c = C.obter(k);
    if (!c) return "<p class='vazio'>Escolha um conceito no mapa.</p>";
    var aval = avaliacoesDo(proc);
    var rels = BioInsight.relacoes.doProcedimento(proc).filter(function (r) { return r.de === k || r.para === k; });
    var faixas = (BioInsight.FAIXAS || []).filter(function (fx) { return (c.faixas || []).indexOf(fx.id) >= 0 || rels.some(function (r) { return (r.faixas || []).indexOf(fx.id) >= 0 && (r.de === k); }); });
    var fontes = C.fontes(k);
    var campo = (BioInsight.CAMPOS_GRAFO[c.campo] || [""])[0];
    return "<h3>" + esc(c.rotulo) + "</h3><p class='nota' style='margin-top:0'>" + esc(ROT_TIPO[c.tipo] || c.tipo || "") + (campo ? " · " + esc(campo) : "") + (c.unidades ? " · unidade: " + esc(c.unidades) : "") + "</p>" +
      (c.explica ? "<p>" + esc(c.explica) + "</p>" : "") +
      (c.porQueImporta ? "<p class='conceito-importa'><strong>Por que importa no procedimento:</strong> " + esc(c.porQueImporta) + "</p>" : "") +
      faixas.map(function (fx) { return htmlFaixa(fx, proc); }).join("") +
      (rels.length ? "<h4 class='sub'>Como se relaciona com os outros conceitos</h4><ol class='relacoes'>" + rels.map(function (r) { return htmlRelacao(r, aval); }).join("") + "</ol>" : "") +
      (fontes.length ? "<h4 class='sub'>Fontes</h4><ul class='fontes-relacao'>" + fontes.slice(0, 8).map(function (fi) { return "<li><strong>" + esc(fi.id) + "</strong> " + esc(autor1(fi.autores)) + " (" + fi.ano + "). " + esc(fi.sustenta) + " " + linkDe(fi) + "</li>"; }).join("") + (fontes.length > 8 ? "<li class='nota'>e mais " + (fontes.length - 8) + "</li>" : "") + "</ul>" : "<p class='nota'>Ainda sem fonte na biblioteca.</p>");
  };

  /* O mapa causal do procedimento (js/mapa-causal.js), com os valores do experimento: da análise,
     se houver; senão, do que está na tela (meio, condições, finalidade). */
  var mapaDo = function (proc) {
    var S = BioInsight.estado, u = analiseDo(proc);
    var aqui = { procedimento: proc, organismo: S.organismo, condicoes: (S.condicoes || {})[proc] || {}, meio: (S.meio || {})[proc] || null, finalidade: S.finalidade || null };
    if (aqui.meio && !BioInsight.meios.basesDe(proc).length) aqui.meio = null;
    return BioInsight.mapaCausal.montar(proc, {
      u: u, vars: u ? BioInsight.afirmacoes.condicoesDe(u) : BioInsight.ensaio.condicoes(aqui, {}),
      meio: u ? u.meio : BioInsight.ensaio.meioDe(aqui), finalidade: u ? u.entrada.finalidade : S.finalidade, registros: S.registro || []
    });
  };
  var COR_OBJ = { atingido: "var(--verde)", "nao-atingido": "var(--erro)" };
  var ROT_OBJ = { atingido: "alcançado", "nao-atingido": "não alcançado", medido: "medido (meta a definir pelo pesquisador)", pendente: "ainda sem medida", "sem-medida": "sem medida", "outro-teste": "medido em outro procedimento", manual: "conferido à mão" };

  /* Mapa causal: Meio e condições → Fenômenos → Resultados medidos → Objetivos. Ao escolher um nó,
     só ele e as ligações dele ficam acesas. Em tela estreita, vira a lista de cadeias. */
  var htmlMapa = function (proc, selecionado) {
    var MC = BioInsight.mapaCausal, C = BioInsight.conceitos, m = mapaDo(proc);
    var cols = MC.ordenar(m, MC.porColuna(m));
    var W = 940, larg = 182, gx = (W - 20 - larg) / 3, gy = 12, topo = 34, pos = {}, alturaCol = [];
    cols.forEach(function (col, ci) {
      var y = topo;
      col.forEach(function (k) {
        var n = m.nos[k], linhas = MC.quebrarRotulo(n.rotulo, 25, 3);
        var extra = n.tipo === "objetivo" ? ROT_OBJ[n.estado] || "" : n.valor;
        var h = 12 + linhas.length * 15 + (extra ? 15 : 0) + 4;
        pos[k] = { x: 10 + ci * gx, y: y, h: h, linhas: linhas, extra: extra };
        y += h + gy;
      });
      alturaCol.push(y);
    });
    var H = Math.max.apply(null, alturaCol.concat([topo + 40])) + 4;
    var viz = {};
    if (selecionado && pos[selecionado]) {
      viz[selecionado] = true;
      m.arestas.forEach(function (a) { if (a.de === selecionado) viz[a.para] = true; if (a.para === selecionado) viz[a.de] = true; });
    }
    var cor = { "+": "var(--verde)", "-": "var(--erro)", "nao-monotonico": "#c88a00" };
    var arestas = m.arestas.filter(function (a) { return pos[a.de] && pos[a.para]; }).map(function (a) {
      var p = pos[a.de], q = pos[a.para], x1 = p.x + larg, y1 = p.y + p.h / 2, x2 = q.x, y2 = q.y + q.h / 2, mx = (x1 + x2) / 2;
      var d = q.x > p.x ? "M" + x1 + "," + y1 + " C" + mx + "," + y1 + " " + mx + "," + y2 + " " + x2 + "," + y2
        : "M" + (p.x + larg / 2) + "," + (p.y + (q.y > p.y ? p.h : 0)) + " C" + (p.x + larg + 40) + "," + y1 + " " + (q.x + larg + 40) + "," + y2 + " " + (q.x + larg / 2) + "," + (q.y + (q.y > p.y ? 0 : q.h));
      var foco = selecionado && (a.de === selecionado || a.para === selecionado);
      if (a.objetivo) {
        var tomO = a.estado === "atingido" ? "mais" : a.estado === "nao-atingido" ? "menos" : "neutro";
        return "<path class='aresta aresta-objetivo" + (foco ? " vizinho aresta-foco" : "") + "' d='" + d + "' stroke='" + (COR_OBJ[a.estado] || "var(--linha-forte)") + "' stroke-dasharray='2 4' marker-end='url(#seta-" + tomO + ")'><title>" + esc(C.rotulo(a.de) + " → objetivo: " + m.nos[a.para].rotulo) + "</title></path>";
      }
      var tom = a.estado === "invertida" ? "roxo" : { "+": "mais", "-": "menos", "nao-monotonico": "misto" }[a.sinal];
      return "<path class='aresta" + (a.estado ? " aresta-" + a.estado : "") + (foco ? " vizinho aresta-foco" : "") + "' d='" + d + "' stroke='" + (tom === "roxo" ? "var(--roxo)" : cor[a.sinal]) + "'" + (a.condicional ? " stroke-dasharray='6 4'" : "") +
        " marker-end='url(#seta-" + tom + ")' data-relacao='" + esc(a.relacao) + "'><title>" + esc(C.rotulo(a.de) + " → " + C.rotulo(a.para) + ": " + SINAL_TXT[a.sinal] + (a.estado ? " · " + ESTADO[a.estado][0] : "")) + "</title></path>";
    }).join("");
    var nos = Object.keys(pos).map(function (k) {
      var n = m.nos[k], p = pos[k], obj = n.tipo === "objetivo";
      var corNo = obj ? COR_OBJ[n.estado] || "var(--linha-forte)" : (BioInsight.CAMPOS_GRAFO[(C.obter(k) || {}).campo] || ["", "#52625b"])[1];
      var classe = "no-conceito" + (obj ? " no-objetivo estado-" + (n.estado || "pendente") : "") + (n.doMeio ? " no-meio" : "") + (k === selecionado ? " no-foco" : "") + (viz[k] ? " vizinho" : "");
      var atrib = obj ? " data-objetivo='" + esc(n.objetivo) + "'" : " data-conceito='" + esc(k) + "'";
      return "<g class='" + classe + "'" + atrib + " tabindex='0' role='button' aria-label='" + esc(n.rotulo + (p.extra ? ": " + p.extra : "")) + "'>" +
        "<rect x='" + p.x + "' y='" + p.y + "' width='" + larg + "' height='" + p.h + "' rx='10' style='--cor:" + corNo + "'></rect>" +
        p.linhas.map(function (l, i) { return "<text x='" + (p.x + 11) + "' y='" + (p.y + 19 + i * 15) + "' class='no-rotulo'>" + esc(l) + "</text>"; }).join("") +
        (p.extra ? "<text x='" + (p.x + 11) + "' y='" + (p.y + 19 + p.linhas.length * 15) + "' class='no-valor'>" + esc(p.extra) + "</text>" : "") + "</g>";
    }).join("");
    var cab = MC.COLUNAS.map(function (t, i) { return "<text class='coluna-titulo' x='" + (10 + i * gx) + "' y='18'>" + t + "</text>"; }).join("");
    var semLigacao = Object.keys(m.nos).filter(function (k) { return m.nos[k].isolado && !m.nos[k].doMeio && m.nos[k].coluna !== 3; }).length;
    var listaCadeias = MC.cadeias(m).map(function (ch) {
      return "<li>" + ch.map(function (k) { var n = m.nos[k]; return "<button type='button' class='link-botao' " + (n.tipo === "objetivo" ? "data-objetivo='" + esc(n.objetivo) + "'" : "data-conceito='" + esc(k) + "'") + ">" + esc(n.rotulo) + "</button>" + (n.valor ? " <span class='nota-inline'>(" + esc(n.valor) + ")</span>" : ""); }).join(" → ") + "</li>";
    }).join("");
    return "<div class='mapa-rolagem'><svg class='mapa-conceitos" + (selecionado && pos[selecionado] ? " com-foco" : "") + "' viewBox='0 0 " + W + " " + H + "' role='img' aria-label='Mapa causal do procedimento: do meio aos objetivos'>" +
      "<defs>" + [["mais", "#0b6b4f"], ["menos", "#b3261e"], ["misto", "#c88a00"], ["roxo", "#6d3fa0"], ["neutro", "#9aa9a2"]].map(function (mk) {
        return "<marker id='seta-" + mk[0] + "' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='7' markerHeight='7' orient='auto-start-reverse'><path d='M0,0 L10,5 L0,10 z' fill='" + mk[1] + "'></path></marker>";
      }).join("") + "</defs>" +
      cab + arestas + nos + "</svg></div>" +
      "<ol class='cadeias'>" + (listaCadeias || "<li class='nota'>Sem cadeias neste procedimento.</li>") + "</ol>" +
      "<p class='legenda-mapa'><span class='leg leg-mais'></span>aumenta <span class='leg leg-menos'></span>diminui <span class='leg leg-misto'></span>depende da faixa <span class='leg leg-tracejada'></span>só vale em certas condições" +
      " · <span class='leg leg-objetivo'></span>leva a um objetivo" + (m.arestas.some(function (a) { return a.estado; }) ? " · <span class='leg leg-apagada'></span>não se aplica a este ensaio" : "") +
      (semLigacao ? " · " + semLigacao + " conceito(s) ainda sem relação ficam fora do mapa (estão na trilha)" : "") +
      (selecionado ? " · clique de novo no conceito para ver tudo" : "") + "</p>";
  };

  /* Detalhe de um objetivo da finalidade (nó da coluna Objetivos). */
  var htmlDetalheObjetivo = function (idObj, proc) {
    var S = BioInsight.estado, u = analiseDo(proc), fid = u ? u.entrada.finalidade : S.finalidade;
    var fin = fid && BioInsight.finalidades.obter(fid), o = fin && fin.objetivos.filter(function (x) { return x.id === idObj; })[0];
    if (!o) return "<p class='vazio'>Escolha um conceito no mapa.</p>";
    var n = mapaDo(proc).nos["obj:" + idObj] || {};
    var alvo = o.teste && !o.teste.alvo ? "(sem meta prévia: o pesquisador define)" : o.teste ? (function () { var a = o.teste.alvo; var op = { ">=": "≥", "<=": "≤", ">": ">", "<": "<", "=": "=" }[a[0]] || a[0]; return op + " " + (typeof a[1] === "string" && a[1].charAt(0) === "@" ? "o limite do laboratório (" + a[1].slice(1) + ")" : typeof a[1] === "boolean" ? (a[1] ? "sim" : "não") : f(a[1])); })() : "";
    return "<h3>" + esc(o.rotulo) + "</h3><p class='nota' style='margin-top:0'>objetivo de: " + esc(fin.rotulo) + "</p>" +
      "<p><strong>Como se confere:</strong> " + (o.teste ? "em " + esc((BioInsight.PROCEDIMENTOS[o.teste.proc] || {}).nome || o.teste.proc) + ", métrica " + esc(BioInsight.relacoes.rotuloMetrica(o.teste.metrica)) + " " + esc(alvo) + "." : "à mão, fora dos procedimentos do app.") + "</p>" +
      "<p><strong>Situação:</strong> " + esc(ROT_OBJ[n.estado] || "ainda sem medida") + ".</p>" +
      ((o.conceitos || []).length ? "<div class='trilha-conceitos'>" + o.conceitos.map(function (k) { return BioInsight.conceitos.obter(k) ? "<button type='button' class='chip chip-conceito' data-conceito='" + esc(k) + "'>" + esc(BioInsight.conceitos.rotulo(k)) + "</button>" : ""; }).join("") + "</div>" : "") +
      (o.origemAlvo === "laboratorio" ? "<p class='nota'>Meta adotada pelo laboratório: ajuste ao POP da sua espécie.</p>" : o.origemAlvo === "pesquisador" ? "<p class='nota'>Sem meta prévia: numa pesquisa de protocolo, o pesquisador decide o que basta. O app mostra o valor medido.</p>" : "") +
      ((o.fontes || []).length ? "<h4 class='sub'>Fontes</h4><ul class='fontes-relacao'>" + o.fontes.map(function (id) { var fi = ficha(id); return fi ? "<li><strong>" + esc(fi.id) + "</strong> " + esc(autor1(fi.autores)) + " (" + fi.ano + "). " + esc(fi.sustenta) + " " + linkDe(fi) + "</li>" : ""; }).join("") + "</ul>" : "");
  };

  var htmlNesteExperimento = function (proc) {
    var aval = avaliacoesDo(proc);
    if (!aval) return "<p class='nota neste-vazio'>Interprete um ensaio de " + esc(BioInsight.PROCEDIMENTOS[proc].nome) + " para ver quais relações valem no seu experimento. <a href='#/dados'>Ir aos dados</a></p>";
    var grupos = { vale: [], invertida: [], indeterminada: [], "nao-vale": [] };
    Object.keys(aval).forEach(function (id) { grupos[aval[id].estado].push(aval[id]); });
    var C = BioInsight.conceitos;
    return "<details class='neste' open><summary><strong>Neste experimento</strong> " + ["vale", "invertida", "indeterminada", "nao-vale"].map(function (k) {
      return "<span class='chip chip-" + ESTADO[k][1] + "'>" + grupos[k].length + " " + ESTADO[k][0].replace(": falta dado", "") + "</span>";
    }).join(" ") + "</summary><div class='neste-grade'>" + ["vale", "invertida", "indeterminada", "nao-vale"].filter(function (k) { return grupos[k].length; }).map(function (k) {
      return "<div class='neste-col neste-" + k + "'><h4>" + ESTADO[k][0] + "</h4><ul>" + grupos[k].map(function (a) {
        return "<li><button type='button' class='link-botao' data-ir-relacao='" + esc(a.rel.id) + "'>" + esc(C.rotulo(a.rel.de) + " → " + C.rotulo(a.rel.para)) + "</button><span class='nota-inline'>" + esc(a.condicao) + "</span></li>";
      }).join("") + "</ul></div>";
    }).join("") + "</div>" + (grupos.indeterminada.length ? "<p class='nota'>Para decidir as indeterminadas, informe as condições do ensaio na tela de dados.</p>" : "") + "</details>";
  };

  var htmlTrilha = function (proc) {
    var aval = avaliacoesDo(proc), C = BioInsight.conceitos;
    var rels = BioInsight.relacoes.doProcedimento(proc);
    return "<ol class='trilha-etapas'>" + (BioInsight.ETAPAS_PROCEDIMENTO[proc] || []).map(function (e, i) {
      var daEtapa = rels.filter(function (r) { return r.etapa && r.etapa.bloco === e.id; });
      return "<li class='trilha-etapa'><div class='trilha-num'>" + (i + 1) + "</div><div class='trilha-corpo'><h3>" + esc(e.titulo) + "</h3><p>" + esc(e.explica) + "</p>" +
        "<div class='trilha-conceitos'>" + e.conceitos.filter(function (k) { return C.obter(k); }).map(function (k) { return "<button type='button' class='chip chip-conceito' data-conceito='" + esc(k) + "'>" + esc(C.rotulo(k)) + "</button>"; }).join("") + "</div>" +
        (daEtapa.length ? "<ol class='relacoes'>" + daEtapa.map(function (r) { return htmlRelacao(r, aval); }).join("") + "</ol>" : "") + "</div></li>";
    }).join("") + "</ol>";
  };

  /* estado da tela de conceitos: { proc, sub, conceito } */
  var desenharConceitos = function (caixa, opcoes) {
    var o = opcoes || {};
    var proc = PROCS_CONCEITOS.indexOf(o.proc) >= 0 ? o.proc : "etanol";
    var sub = o.sub === "trilha" ? "trilha" : "mapa";
    // sel: chave do conceito ou "obj:<id>" (objetivo); sem escolha, o mapa aparece inteiro, sem foco
    var sel = o.conceito && (BioInsight.conceitos.obter(o.conceito) || /^obj:/.test(o.conceito)) ? o.conceito : null;
    caixa.innerHTML = "<div class='conceitos-topo'><div class='segmentado' role='group' aria-label='Procedimento' id='conceitos-proc'>" +
      PROCS_CONCEITOS.map(function (p) { return "<button type='button' data-valor='" + p + "' aria-pressed='" + (p === proc) + "'>" + esc(BioInsight.PROCEDIMENTOS[p].nome) + "</button>"; }).join("") + "</div>" +
      "<div class='abas abas-pequenas' role='group' aria-label='Visão'><button type='button' data-visao='mapa' aria-pressed='" + (sub === "mapa") + "'>Mapa interativo</button><button type='button' data-visao='trilha' aria-pressed='" + (sub === "trilha") + "'>Trilha do procedimento</button></div></div>" +
      "<p class='nota'>Outros procedimentos entram nas próximas ondas. Cada conceito, relação e faixa tem fonte com DOI; as relações dizem quando valem, quando não valem e quando se invertem.</p>" +
      htmlNesteExperimento(proc) +
      (sub === "mapa" ? "<div class='mapa-grade'><div class='cartao mapa-cartao'>" + htmlMapa(proc, sel) + "</div><aside class='cartao detalhe-conceito' id='detalhe-conceito'>" +
        (sel && /^obj:/.test(sel) ? htmlDetalheObjetivo(sel.slice(4), proc) : sel ? htmlDetalheConceito(sel, proc) : "<p class='vazio'>Clique num conceito ou objetivo do mapa: as ligações dele ficam acesas e o resto se apaga.</p>") + "</aside></div>"
        : "<div class='cartao'>" + htmlTrilha(proc) + "</div>");
    caixa.onclick = function (ev) {
      var b = ev.target.closest("[data-valor]");
      if (b && b.parentNode.id === "conceitos-proc") { o.aoMudar({ proc: b.getAttribute("data-valor"), sub: sub, conceito: null }); return; }
      var v = ev.target.closest("[data-visao]");
      if (v) { o.aoMudar({ proc: proc, sub: v.getAttribute("data-visao"), conceito: sel }); return; }
      var ob = ev.target.closest("[data-objetivo]");
      if (ob) { var ko = "obj:" + ob.getAttribute("data-objetivo"); o.aoMudar({ proc: proc, sub: "mapa", conceito: ko === sel ? null : ko }); return; }
      var n = ev.target.closest("[data-conceito]");
      // clicar de novo no conceito em foco devolve o mapa inteiro
      if (n) { var k = n.getAttribute("data-conceito"); o.aoMudar({ proc: proc, sub: "mapa", conceito: k === sel && n.tagName.toLowerCase() === "g" ? null : k }); return; }
      var r = ev.target.closest("[data-ir-relacao], path[data-relacao]");
      if (r) {
        var id = r.getAttribute("data-ir-relacao") || r.getAttribute("data-relacao"), rel = BioInsight.RELACOES.filter(function (x) { return x.id === id; })[0];
        if (rel) o.aoMudar({ proc: proc, sub: "mapa", conceito: rel.de, relacao: id });
      }
    };
    caixa.onkeydown = function (ev) {
      var g = (ev.key === "Enter" || ev.key === " ") && ev.target.closest && ev.target.closest("g[data-conceito], g[data-objetivo]");
      if (g) { ev.preventDefault(); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
    };
    if (o.relacao) {
      var alvo = caixa.querySelector("#detalhe-conceito [data-relacao='" + o.relacao + "']");
      if (alvo) { alvo.classList.add("relacao-foco"); alvo.scrollIntoView({ block: "nearest" }); }
    }
  };

  /* ================= Curadoria ================= */
  var desenharCuradoria = function (caixa, opcoes) {
    var o = opcoes || {}, A = BioInsight.auth, s = A.sessao();
    if (!BioInsight.juiz.configurado()) { caixa.innerHTML = "<div class='cartao'><p class='vazio'>A curadoria precisa do banco configurado (js/config.js) e de internet.</p></div>"; return; }
    var aba = o.aba || "fontes";
    var login = s ? "<div class='sessao'><span>Conectado como <strong>" + esc(s.usuario.email) + "</strong>" + (s.curador ? " · curador: " + esc(s.curador) : " · <span class='chip chip-aviso'>esta conta não é curadora</span>") + "</span> <button type='button' class='botao botao-pequeno botao-claro' id='curadoria-sair'>Sair</button></div>"
      : "<form class='login' id='curadoria-login' autocomplete='on'><p class='nota' style='margin-top:0'>Qualquer pessoa vê os pareceres. Para aprovar ou rejeitar, entre com uma conta de curador (criada no painel do Supabase e cadastrada na tabela curadores).</p>" +
        "<div class='campos campos-3'><label>E-mail <input type='email' name='email' required autocomplete='username'></label><label>Senha <input type='password' name='senha' required autocomplete='current-password'></label>" +
        "<div class='login-acoes'><button class='botao' type='submit'>Entrar</button></div></div><p class='nota login-erro' id='login-erro' hidden></p></form>";
    caixa.innerHTML = "<div class='cartao'>" + login + "</div>" +
      "<div class='abas' role='group' aria-label='Curadoria' id='abas-curadoria'>" + [["fontes", "Fontes novas"], ["veredictos", "Veredictos"], ["registro", "Registro"]].map(function (x) { return "<button type='button' data-aba='" + x[0] + "' aria-pressed='" + (x[0] === aba) + "'>" + x[1] + "</button>"; }).join("") + "</div>" +
      "<div class='cartao' id='curadoria-lista'><p class='aguardando'><span class='girando' aria-hidden='true'></span>Carregando…</p></div>";
    var lista = caixa.querySelector("#curadoria-lista"), pode = !!(s && s.curador);
    var botoes = function (tipo, id) {
      return "<div class='curar' data-tipo='" + tipo + "' data-id='" + esc(id) + "'><input type='text' class='curar-nota' placeholder='nota (opcional)' maxlength='500'" + (pode ? "" : " disabled") + ">" +
        "<button type='button' class='botao botao-pequeno' data-acao='aprovar'" + (pode ? "" : " disabled title='Entre como curador'") + ">Aprovar</button>" +
        "<button type='button' class='botao botao-pequeno botao-claro' data-acao='rejeitar'" + (pode ? "" : " disabled title='Entre como curador'") + ">Rejeitar</button></div>";
    };
    var carregar = function () {
      var p = aba === "registro" ? A.registro().then(function (r) { return { registro: r || [] }; }) : A.pendentes();
      p.then(function (d) {
        if (aba === "fontes") lista.innerHTML = d.fontes.length ? "<ol class='pareceres'>" + d.fontes.map(function (fo) {
          return "<li class='parecer'><p class='parecer-fonte'><strong>" + esc(autor1(fo.autores)) + (fo.ano ? " (" + fo.ano + ")" : "") + "</strong> " + esc(fo.titulo) + (fo.periodico ? ". <em>" + esc(fo.periodico) + "</em>" : "") + ". " + linkDe(fo) + "</p>" +
            "<p class='nota'>Procedimentos: " + esc((fo.procedimentos || []).join(", ")) + " · conceitos: " + esc((fo.chaves || []).join(", ")) + " · DOI " + (fo.doi_verificado_em ? "conferido no Crossref" : "não conferido") + " · entrou em " + esc(new Date(fo.criado_em).toLocaleString("pt-BR")) + "</p>" + botoes("fonte", fo.id) + "</li>";
        }).join("") + "</ol>" : "<p class='vazio'>Nenhuma fonte nova aguardando curadoria.</p>";
        else if (aba === "veredictos") lista.innerHTML = d.veredictos.length ? "<ol class='pareceres'>" + d.veredictos.map(function (v) {
          v.fonte = v.fontes || {};
          return htmlVeredicto(v).replace("</li>", "<p class='nota'><strong>Afirmação julgada:</strong> " + esc(v.afirmacao_texto) + "</p>" + botoes("veredicto", v.hash) + "</li>");
        }).join("") + "</ol>" : "<p class='vazio'>Nenhum veredicto pendente.</p>";
        else lista.innerHTML = d.registro.length ? "<div class='rolagem'><table class='tabela'><thead><tr><th>Quando</th><th>Curador</th><th>Ação</th><th>Alvo</th><th>Status</th><th>Nota</th></tr></thead><tbody>" + d.registro.map(function (r) {
          return "<tr><td>" + esc(new Date(r.em).toLocaleString("pt-BR")) + "</td><td>" + esc(r.curador_nome) + "</td><td>" + esc(r.acao) + "</td><td>" + esc(r.alvo_tipo) + " <code>" + esc(String(r.alvo_id).slice(0, 10)) + "</code></td><td>" + esc((r.status_anterior || "—") + " → " + r.status_novo) + "</td><td>" + esc(r.nota || "") + "</td></tr>";
        }).join("") + "</tbody></table></div>" : "<p class='vazio'>Nenhuma ação de curadoria registrada ainda.</p>";
      }, function (e) { lista.innerHTML = "<p class='confianca confianca-baixa'><strong>Não foi possível ler a curadoria.</strong> " + esc(e.message) + ". O esquema do juiz (supabase/esquema-juiz.sql) já foi aplicado no banco?</p>"; });
    };
    carregar();
    caixa.onclick = function (ev) {
      var t = ev.target.closest("[data-aba]");
      if (t) { o.aba = t.getAttribute("data-aba"); desenharCuradoria(caixa, o); return; }
      if (ev.target.id === "curadoria-sair") { A.sair(); desenharCuradoria(caixa, o); return; }
      var b = ev.target.closest("[data-acao]");
      if (b) {
        var bloco = b.closest(".curar");
        bloco.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
        A.curar(bloco.getAttribute("data-tipo"), bloco.getAttribute("data-id"), b.getAttribute("data-acao"), bloco.querySelector(".curar-nota").value.trim()).then(function () {
          bloco.innerHTML = "<span class='chip chip-ok'>" + (b.getAttribute("data-acao") === "aprovar" ? "aprovado" : "rejeitado") + " e registrado</span>";
        }, function (e) {
          bloco.insertAdjacentHTML("beforeend", "<span class='chip chip-erro'>" + esc(e.message) + "</span>");
          bloco.querySelectorAll("button").forEach(function (x) { x.disabled = false; });
        });
      }
    };
    var form = caixa.querySelector("#curadoria-login");
    if (form) form.onsubmit = function (ev) {
      ev.preventDefault();
      var erro = caixa.querySelector("#login-erro"), botao = form.querySelector("button");
      botao.disabled = true; erro.hidden = true;
      A.entrar(form.email.value.trim(), form.senha.value).then(function () { desenharCuradoria(caixa, o); }, function (e) {
        botao.disabled = false; erro.hidden = false; erro.textContent = "Não foi possível entrar: " + e.message;
      });
    };
  };

  BioInsight.telasBiblioteca = { desenharFontes: desenharFontes, desenharConceitos: desenharConceitos, desenharCuradoria: desenharCuradoria, htmlVeredicto: htmlVeredicto };
})();
