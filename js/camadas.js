/* BioInsight — IA em camadas (lado do app).
   1. monta o pedido "camadas" com tudo o que o motor já sabe deste ensaio (métricas, objetivos,
      contexto com a origem de cada dado, relações avaliadas, hipóteses, veredictos do juiz,
      opções do catálogo e fichas);
   2. o programa de casa faz o diagnóstico, a busca guiada e a proposta (programa-casa/camadas.js);
   3. aqui se desenham o diagnóstico (Resultado → Diagnóstico da IA) e a proposta (Decisões).
   Plano B: dados/camadas-salvas.js, gerado por ferramentas/salvar-camadas.mjs com os exemplos. */

var BioInsight = window.BioInsight || {};

(function () {
  var K = {};
  K.ESPERA_MS = 360000;          // as camadas fazem 2 chamadas fortes e uma busca; o programa de casa se dá 280 s
                                 // depois de pegar o pedido e pode passar um pouco (a chamada em curso termina): 6 min de folga
  K.ESPERA_FILA_MS = 45000;      // pedido ainda pendente depois disto: o programa de casa está desligado

  // âncoras da busca guiada: grupos obrigatórios (todos), com termos alternativos dentro de cada grupo;
  // sem elas, os termos do diagnóstico trazem artigos de outra área (ex.: "explant" de tecido animal)
  K.ANCORAS = {
    etanol: [["Saccharomyces", "yeast"], ["ethanol", "fermentation"]],
    micropropagacao: [["in vitro", "micropropagation", "tissue culture"], ["shoot", "plantlet", "explant"]],
    desinfestacao: [["explant", "explants", "tissue culture"], ["sterilization", "sterilisation", "disinfection", "disinfestation", "surface sterilization"]],
    cim: [["minimum inhibitory concentration", "MIC", "antimicrobial susceptibility"]]
  };
  K.ETAPAS = { diagnosticando: "Diagnóstico (1 de 3)", buscando: "Busca guiada na literatura (2 de 3)", propondo: "Proposta e decisão (3 de 3)" };
  K.SITUACAO = { adequado: ["adequado", "ok"], melhorar: ["precisa melhorar", "aviso"], critico: ["crítico", "erro"], "sem-dado": ["sem dado", "cinza"] };

  var corta = function (s, n) { s = String(s === undefined || s === null ? "" : s).replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
  var arred = function (v) { return typeof v === "number" ? Math.round(v * 1000) / 1000 : v; };
  /* Valor como no relatório (a IA copia o que recebe): vírgula decimal, sim/não. Até 3 casas a partir de 1
     (3.2333 fica "3,233"; 1024 fica "1.024") e 3 algarismos significativos abaixo de 1 (0.07563 fica "0,0756"). */
  var texto = function (v) {
    if (typeof v === "boolean") return v ? "sim" : "não";
    if (typeof v !== "number") return v;
    if (!isFinite(v)) return "—";
    return Math.abs(v) >= 1 || v === 0 ? v.toLocaleString("pt-BR", { maximumFractionDigits: 3 }) : v.toLocaleString("pt-BR", { maximumSignificantDigits: 3 });
  };
  K.texto = texto;
  /* Rótulos de métricas que não têm um em relacoes.js, só para o pedido das camadas (a IA não deve ver
     nomes internos). Não entram em ROTULO_METRICA: ele escreve as frases das relações, que viram
     afirmações do juiz, e o registro de veredictos depende do texto exato. */
  K.ROTULOS = {
    melhorP: "aproveitáveis no melhor tratamento (fração)", melhorIcInf: "limite inferior do IC 95% do melhor tratamento (fração)",
    empate: "melhores tratamentos empatados", minExplantes: "menor número de explantes num tratamento", coletar: "explantes a coletar para a meta de limpos",
    agenteMelhor: "agente do melhor tratamento", tempoMelhor: "tempo no hipoclorito do melhor tratamento (min)",
    limHiper: "limite aceito de hiperidricidade (fração)", doseEscolhida: "dose do tratamento indicado (mg/L)",
    taxaMax: "maior taxa de multiplicação (brotos/explante)", limSub: "limite de subcultivos adotado", n0Necessario: "explantes iniciais necessários para a meta",
    empatados: "tratamentos empatados no topo", doseNoExtremo: "dose indicada no extremo da faixa testada",
    categoria: "categoria (sensível, intermediária, resistente)", tudoAcima: "cresceu em todas as concentrações (CIM acima da faixa)",
    tudoAbaixo: "não cresceu em nenhuma concentração (CIM abaixo da faixa)", temReferencia: "cepa de referência (controle de qualidade) testada",
    rendimento: "rendimento (g de etanol por g de açúcar)", efic: "eficiência em relação ao teórico (fração)", teorico: "rendimento teórico (g/g)",
    t95: "tempo até 95% do etanol final (h)", prodVol: "produtividade volumétrica (g/L/h)", limRes: "açúcar residual máximo aceito (g/L)",
    quedaTaxa: "consumo no fim em relação ao máximo (fração)", nPontos: "pontos de amostragem", rendimentoImpossivel: "rendimento acima do teórico",
    perdaPonto: "etanol perdido por ponto de eficiência (m³/ano)"
  };
  var OPS = { ">": ">", ">=": "≥", "<": "<", "<=": "≤", "=": "=", "!=": "≠", "in": "um de", "~": "contém" };
  var uniq = function (l) { return l.filter(function (x, i) { return x && l.indexOf(x) === i; }); };
  var ficha = function (id) { return (BioInsight.FICHAS || []).filter(function (f) { return f.id === id; })[0] || null; };
  var conceito = function (k) { return BioInsight.conceitos && BioInsight.conceitos.obter ? BioInsight.conceitos.obter(k) : null; };

  /* Assinatura do ensaio: o resultado salvo só vale para os mesmos dados e o mesmo contexto.
     É um resumo (FNV-1a de 32 bits, duas voltas): os dados em si não vão no pedido. */
  K.assinatura = function (entrada) {
    var ord = function (o) { var r = {}; Object.keys(o || {}).sort().forEach(function (k) { r[k] = o[k]; }); return r; };
    var s = JSON.stringify([entrada.procedimento, String(entrada.texto || "").trim(), ord(entrada.condicoes), entrada.meio || null, entrada.finalidade || null]);
    var fnv = function (semente) {
      var h = semente >>> 0;
      for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      return ("0000000" + h.toString(16)).slice(-8);
    };
    return entrada.procedimento + ":" + fnv(2166136261) + fnv(0x9e3779b9);
  };

  /* O pedido que vai à fila (só dados do motor; o arquivo do usuário não sai do navegador). */
  K.montarEntrada = function (u) {
    var A = BioInsight.afirmacoes, proc = A.procDe(u), P = (BioInsight.PROCEDIMENTOS || {})[proc] || {};
    var m = A.metricasDe(u), cond = A.condicoesDe(u), ctxJuiz = A.contextoDe(u);
    var rotRel = BioInsight.relacoes ? BioInsight.relacoes.rotuloMetrica : function (k) { return k; };
    var rot = function (k) { var r = rotRel(k); return (r === k || r === String(k).replace(/^ctx\./, "")) && K.ROTULOS[k] ? K.ROTULOS[k] : r; };
    var valorMetrica = function (k, v) { return k === "categoria" && v === "sem" ? "sem categoria" : texto(v); };

    var metricas = Object.keys(m).filter(function (k) { return ["number", "string", "boolean"].indexOf(typeof m[k]) >= 0; }).slice(0, 30)
      .map(function (k) { return { id: k, rotulo: rot(k), valor: valorMetrica(k, m[k]) }; });

    var F = BioInsight.finalidades, fid = u.entrada.finalidade, fin = fid && F ? F.obter(fid) : null, objetivos = [];
    if (fin) {
      var testes = {};
      fin.objetivos.forEach(function (o) { if (o.teste) testes[o.id] = o.teste; });
      // a meta em palavras, com o rótulo da métrica (antes ia "invalido = false", e a IA copiava)
      var meta = function (t, o) {
        if (!t || !t.alvo) return "";
        var op = t.alvo[0], alvo = t.alvo[1];
        if (typeof alvo === "boolean") return o.rotulo + ": sim";
        var v = typeof alvo === "string" && alvo.charAt(0) === "@" ? rot(alvo.slice(1)) : Array.isArray(alvo) ? alvo.map(texto).join(", ") : texto(alvo);
        return rot(t.metrica) + " " + (OPS[op] || op) + " " + v;
      };
      objetivos = F.avaliarObjetivos(fid, proc, m, u.condicoes || {}, u.entrada.objetivosAtivos).map(function (o) {
        var t = testes[o.id], simNao = t && t.alvo && typeof t.alvo[1] === "boolean";
        // meta de sim/não: o valor diz se o objetivo foi alcançado (o dado cru, "invalido: false", confundia)
        var valor = simNao ? (o.estado === "atingido" ? "sim" : o.estado === "nao-atingido" ? "não" : null) : valorMetrica(t && t.metrica, o.valor);
        return { id: o.id, rotulo: o.rotulo, estado: o.estado, valor: valor === undefined ? null : valor, meta: meta(t, o) };
      });
    }

    var X = BioInsight.contexto, contexto = [];
    if (X && X.temCatalogo(proc)) {
      contexto = X.proveniencia(proc, u.entrada.condicoes || {}, u.entrada.origens || {}).map(function (p) {
        var r = p.referencia;
        return { id: p.id, area: p.area, rotulo: p.rotulo, valor: p.texto, estado: p.estado, origem: p.origem, difere: p.difere,
          referencia: r ? r.texto : "", referenciaFontes: r && !r.ilustrativo ? r.fontes : [], referenciaIlustrativa: !!(r && r.ilustrativo) };
      });
    }

    var relacoes = BioInsight.relacoes ? BioInsight.relacoes.avaliarTodas(proc, m, cond).map(function (r) {
      return { id: r.rel.id, frase: corta(BioInsight.relacoes.frase(r.rel), 300), estado: r.estado, condicao: r.condicao, fontes: (r.rel.fontes || []).map(function (x) { return x.fonte; }) };
    }) : [];

    var opcoes = ((u.decisoes && u.decisoes.opcoes) || []).slice(0, 12).map(function (o) {
      var fontes = [];
      (o.evidencia || []).forEach(function (k) { var c = conceito(k); ((c && c.fontes) || []).forEach(function (f) { fontes.push(f); }); });
      return { id: o.id, tipo: o.tipo, acao: corta(o.acaoTexto || o.acao, 260), porque: corta(o.porqueTexto || o.porque, 300), fontes: uniq(fontes).slice(0, 6), suporte: o.suporte || null };
    });

    var veredictos = [];
    ((u.juiz && u.juiz.afirmacoes) || []).forEach(function (item) {
      (item.veredictos || []).forEach(function (v) {
        var f = v.fonte || {};
        if (veredictos.length >= 24 || !f.chave_externa) return;
        veredictos.push({ afirmacao: corta(item.a.texto, 200), fonte: f.chave_externa, veredito: v.veredito, titulo: corta(f.titulo, 200), ano: f.ano || null,
          doi: f.doi || null, trecho: v.trecho_verificado ? corta(v.trecho, 400) : "", livro: f.nivel === "livro" });
      });
    });

    var idsFichas = [];
    opcoes.forEach(function (o) { idsFichas = idsFichas.concat(o.fontes); });
    relacoes.forEach(function (r) { idsFichas = idsFichas.concat(r.fontes); });
    contexto.forEach(function (c) { idsFichas = idsFichas.concat(c.referenciaFontes); });
    veredictos.forEach(function (v) { if (/^F\d+$/.test(v.fonte)) idsFichas.push(v.fonte); });
    var fichas = uniq(idsFichas).map(ficha).filter(Boolean).slice(0, 20).map(function (f) {
      return { id: f.id, titulo: corta(f.titulo, 200), ano: f.ano || null, doi: f.doi || null, sustenta: corta(f.sustenta, 500), trecho: corta(f.trecho, 400) };
    });

    var chaves = [];
    ((u.decisoes && u.decisoes.opcoes) || []).forEach(function (o) { chaves = chaves.concat(o.evidencia || []); });
    relacoes.forEach(function (r) { var rel = (BioInsight.RELACOES || []).filter(function (x) { return x.id === r.id && r.estado === "vale"; })[0]; if (rel) chaves.push(rel.de, rel.para); });
    chaves = uniq(chaves).slice(0, 12);
    var termos = [];
    chaves.forEach(function (k) { var c = conceito(k); ((c && c.termos) || []).forEach(function (t) { termos.push(t); }); });

    return {
      tipo: "camadas", versao: 2, idAnalise: u.juiz ? u.juiz.analiseId : null, assinatura: K.assinatura(u.entrada),
      procedimento: proc, procNome: P.nome || proc, organismo: u.entrada.organismo || "", especie: ctxJuiz.especie || "", ancoras: K.ANCORAS[proc] || [],
      finalidade: fin ? fin.curto || fin.nome : "", objetivos: objetivos, metricas: metricas,
      resumo: ((u.interpretacao && u.interpretacao.conclusoes) || []).slice(0, 6).map(function (c) { return typeof c === "string" ? corta(c, 300) : corta((c.titulo ? c.titulo + ": " : "") + c.texto, 300); }),
      meio: u.meio ? corta(u.meio.rotulo || u.meio.curto, 120) : corta(u.entrada.substrato, 120),
      contexto: contexto, relacoes: relacoes,
      hipoteses: (u.hipoteses || []).map(function (h) { return { rotulo: h.rotulo, texto: corta(h.texto, 300), testar: corta(h.testar, 200) }; }),
      veredictos: veredictos, opcoes: opcoes, fichas: fichas, chaves: chaves, termos: uniq(termos).slice(0, 6)
    };
  };

  /* Resultado salvo (plano B) para este ensaio, se os dados e o contexto forem os do exemplo. */
  K.salvoPara = function (u) {
    var s = (BioInsight.CAMADAS_SALVAS || {})[u && u.entrada && u.entrada.procedimento];
    return s && s.assinatura === K.assinatura(u.entrada) ? s : null;
  };

  /* Linha para o relatório (trilha de auditoria). */
  K.resumoTrilha = function (estado) {
    if (!estado || estado.estado === "inicial") return "não rodada nesta análise";
    if (estado.estado === "processando") return "em andamento";
    var r = estado.resultado;
    if (!r) return "indisponível: " + (estado.motivo || "sem resposta");
    var marca = (estado.resultado && estado.resultado.reaproveitado ? " [reaproveitado de um pedido igual de " + new Date(estado.resultado.reaproveitado.em).toLocaleString("pt-BR") + ", sem IA]" : "") +
      (estado.salvoEm ? " [resultado salvo em " + new Date(estado.salvoEm).toLocaleString("pt-BR") + (estado.motivo ? "; ao vivo: " + estado.motivo : "") + "]" : "");
    var d = r.diagnostico || { aspectos: [] }, p = r.proposta, t = r.tempos || {}, mo = r.modelos || {};
    var conta = function (s) { return d.aspectos.filter(function (a) { return a.situacao === s; }).length; };
    var bases = ((r.busca && r.busca.bases) || []).map(function (b) { return b.base + ": " + b.achados + (b.erro ? " (" + b.erro + ")" : ""); }).join(", ");
    return "diagnóstico por " + (mo.diagnostico || "?") + " em " + Math.round((t.diagnosticoMs || 0) / 1000) + " s (" + d.aspectos.length + " aspectos: " +
      conta("critico") + " críticos, " + conta("melhorar") + " a melhorar, " + conta("adequado") + " adequados); busca guiada: " + (bases || "não feita") +
      "; proposta: " + (p ? p.propostas.length + " ações por " + mo.proposta : "não gerada") + "; " + (r.correcoes || []).length + " correções da validação" + marca;
  };

  /* ---------- desenho ---------- */
  var esc = function (s) { return String(s === undefined || s === null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var chip = function (par) { return "<span class='chip chip-" + par[1] + "'>" + esc(par[0]) + "</span>"; };
  var natureza = function (n) { return n === "com-fonte" ? chip(["com fonte", "ok"]) : n === "medido" ? chip(["medido × meta", "rota"]) : chip(["hipótese a testar", "cinza"]); };

  var linkFonte = function (id, fontes, trecho) {
    var f = (fontes || {})[id] || {};
    var nome = f.titulo ? corta(f.titulo, 90) + (f.ano ? " (" + f.ano + ")" : "") : id;
    var rotulo = f.tipo === "livro" ? "Ficha de leitura · " + nome + (f.paginas ? ", p. " + f.paginas : "") : f.tipo === "novo" ? "Novo, achado pela busca · " + nome : nome;
    var corpo = f.url ? "<a href='" + esc(f.url) + "' target='_blank' rel='noopener'>" + esc(rotulo) + "</a>" : esc(rotulo);
    return "<li><span class='nota-inline'>" + esc(id) + "</span> " + corpo + (trecho ? "<br><q>" + esc(trecho) + "</q>" : "") + "</li>";
  };
  var listaFontes = function (cit, fontes) {
    return cit && cit.length ? "<ul class='fontes-ia'>" + cit.map(function (c) { return linkFonte(c.id, fontes, c.trecho); }).join("") + "</ul>" : "";
  };

  K.htmlEspera = function (estado) {
    var etapa = K.ETAPAS[estado.etapa] || "Na fila do servidor de apoio";
    return "<p class='aguardando'><span class='girando' aria-hidden='true'></span>Processando no servidor de apoio… " + esc(etapa) + " · " + (estado.segundos || 0) + " s</p>";
  };

  K.htmlDiagnostico = function (r, opcoesUi) {
    opcoesUi = opcoesUi || {};
    var d = r && r.diagnostico;
    if (!d) return "";
    var titulo = {};
    d.aspectos.forEach(function (a) { titulo[a.id] = a.titulo; });
    var h = "<div class='lista-aspectos'>" + d.aspectos.map(function (a) {
      var comp = [a.valor ? "medido: " + a.valor : "", a.referencia ? "referência: " + a.referencia : "", a.objetivo ? "objetivo: " + a.objetivo : ""].filter(Boolean).join(" · ");
      return "<article class='aspecto aspecto-" + esc(a.situacao) + "'><h3><span class='nota-inline'>" + esc(a.id) + "</span> " + esc(a.titulo) + " " + chip(K.SITUACAO[a.situacao] || [a.situacao, "cinza"]) + " " + natureza(a.natureza) +
        " <span class='nota-inline'>confiança " + esc({ media: "média" }[a.confianca] || a.confianca) + "</span></h3>" + (comp ? "<p class='nota'>" + esc(comp) + "</p>" : "") +
        (a.leitura ? "<p>" + esc(a.leitura) + "</p>" : "") + listaFontes(a.fontes, r.fontes) + "</article>";
    }).join("") + "</div>";
    if (d.conexoes && d.conexoes.length) h += "<h3 class='sub'>Como os aspectos se ligam</h3><ul>" + d.conexoes.map(function (c) { return "<li><strong>" + esc(titulo[c.de]) + " → " + esc(titulo[c.para]) + "</strong>: " + esc(c.texto) + "</li>"; }).join("") + "</ul>";
    if (d.lacunas && d.lacunas.length) h += "<h3 class='sub'>Dados que faltam para avaliar melhor</h3><ul>" + d.lacunas.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>";
    var b = r.busca;
    if (b && ((b.intencoes || []).length || (b.bases || []).length)) {
      h += "<h3 class='sub'>Busca guiada pelo diagnóstico</h3>";
      if (b.intencoes && b.intencoes.length) h += "<ul>" + b.intencoes.map(function (i) {
        var c = (b.consultas || []).filter(function (x) { return x.aspecto === i.aspecto; })[0] || {};
        return "<li><strong>" + esc(titulo[i.aspecto] || i.aspecto) + "</strong>: " + esc(i.pergunta) + " <span class='nota-inline'>termos: " + esc(i.termos.join(", ")) + (c.foco ? " · foco: " + esc(c.foco) : "") + (c.achados !== undefined ? " · " + c.achados + " novo(s) com DOI conferido" : "") + "</span></li>";
      }).join("") + "</ul>";
      h += "<p class='nota'>" + (b.bases || []).map(function (x) { return esc(x.base) + ": " + x.achados + (x.ms ? " em " + BioInsight.fmt(x.ms / 1000) + " s" : "") + (x.erro ? " (" + esc(x.erro) + ")" : ""); }).join(" · ") + "</p>";
    }
    if (opcoesUi.comLinkProposta && r.proposta) h += "<p class='acoes'><a class='botao' href='#/decisoes'>Ver a proposta da IA em Decisões →</a></p>";
    return h;
  };

  K.htmlProposta = function (r, u) {
    var p = r && r.proposta;
    if (!p) return "";
    var asp = {};
    ((r.diagnostico && r.diagnostico.aspectos) || []).forEach(function (a) { asp[a.id] = a; });
    var nomeOpcao = {};
    var proc = u && u.entrada ? u.entrada.procedimento : "";
    ((BioInsight.CATALOGO_DECISOES || {})[proc] || []).forEach(function (o) { nomeOpcao[o.id] = String(o.acao || "").replace(/\s*\{[^}]*\}/g, ""); });
    ((u && u.decisoes && u.decisoes.opcoes) || []).forEach(function (o) { nomeOpcao[o.id] = o.acaoTexto || o.acao; });
    var d = p.decisao || {};
    var h = d.escolha ? "<div class='decisao-ia'><h3>Decisão da IA para o próximo ensaio</h3><p><strong>" + esc(d.escolha) + "</strong></p>" +
      (d.justificativa ? "<p>" + esc(d.justificativa) + "</p>" : "") + (d.rever ? "<p class='nota'>Rever quando: " + esc(d.rever) + "</p>" : "") + "</div>" : "";
    h += "<ol class='lista-propostas'>" + p.propostas.map(function (x) {
      var a = asp[x.aspecto] || {};
      return "<li><p><span class='chip'>prioridade " + x.prioridade + "</span> " + natureza(x.natureza) + " <span class='nota-inline'>sobre " + esc(x.aspecto) + " · " + esc(a.titulo || "") + "</span> " +
        (a.situacao ? chip(K.SITUACAO[a.situacao] || [a.situacao, "cinza"]) : "") + "</p>" +
        "<p><strong>" + esc(x.acao) + "</strong></p>" + (x.porque ? "<p>" + esc(x.porque) + "</p>" : "") +
        (x.opcao ? "<p class='nota'>Opção do catálogo: " + esc(nomeOpcao[x.opcao] || x.opcao) +
          (BioInsight.pops && BioInsight.pops.obter(x.opcao) ? " <button type='button' class='botao botao-pequeno botao-pop' data-pop='" + esc(x.opcao) + "'>Como executar · POP</button>" : "") + "</p>" : "<p class='nota'>Ação fora do catálogo do app.</p>") +
        (x.conferir ? "<p class='nota'>Como conferir: " + esc(x.conferir) + "</p>" : "") + (x.risco ? "<p class='nota'>Risco: " + esc(x.risco) + "</p>" : "") +
        listaFontes(x.fontes, r.fontes) + "</li>";
    }).join("") + "</ol>";
    if (p.limitacoes && p.limitacoes.length) h += "<h3 class='sub'>Limitações</h3><ul>" + p.limitacoes.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>";
    return h;
  };

  /* Cabeçalho comum: de onde veio o resultado (ao vivo ou salvo), modelos e tempo. */
  K.htmlOrigem = function (estado) {
    var r = estado.resultado || {}, mo = r.modelos || {}, t = r.tempos || {};
    var origem = estado.salvoEm ? chip(["resultado salvo em " + new Date(estado.salvoEm).toLocaleString("pt-BR"), "aviso"])
      : r.reaproveitado ? chip(["reaproveitado de " + new Date(r.reaproveitado.em).toLocaleString("pt-BR") + ", sem IA", "neutro"]) : chip(["ao vivo", "ok"]);
    var gu = (r.busca && r.busca.guardadas) || null;
    var aviso = estado.salvoEm && estado.motivo ? "<p class='nota'>O servidor de apoio não respondeu agora (" + esc(estado.motivo) + "); este é o resultado gravado com os mesmos dados do exemplo.</p>" : "";
    return "<p class='nota'>" + origem + " Diagnóstico: " + esc(mo.diagnostico || "?") + " · proposta: " + esc(mo.proposta || "não gerada") + " · " + Math.round((t.totalMs || 0) / 1000) + " s no total" +
      ((r.correcoes || []).length ? " · " + r.correcoes.length + " correção(ões) da validação" : "") +
      (gu && gu.gravadas ? " · " + gu.gravadas + " fonte(s) nova(s) guardada(s) no banco, pendentes de curadoria" : "") + "</p>" +
      (r.reaproveitado ? "<p class='nota'>Mesmos dados e mesmo contexto de um pedido anterior: o resultado foi reaproveitado, sem nova chamada à IA.</p>" : "") + aviso +
      ((r.avisos || []).length ? "<p class='confianca confianca-baixa'>" + r.avisos.map(esc).join(" ") + "</p>" : "");
  };

  BioInsight.camadas = K;
})();

if (typeof module !== "undefined" && module.exports) module.exports = BioInsight.camadas;
