/* BioInsight — cliente do juiz de fontes (Edge Function "juiz" no Supabase).
   Fluxo: 1) "consultar" traz na hora o que já foi julgado neste contexto (cache);
          2) cada afirmação sem cache vai para "julgar", até 3 de cada vez;
          3) cada resposta atualiza a tela (aoAtualizar), sem esperar as outras.
   O app nunca trava esperando o juiz: interpretação e decisões já estão na tela.
   No app, o automático só usa o que não gasta IA (cache e veredictos salvos): as afirmações
   novas ficam "em espera" até o botão "Julgar N afirmações novas" (J.julgarNovas). */

var BioInsight = window.BioInsight || {};

(function () {
  var J = {};
  var PARALELO = 3, PRAZO_MS = 120000;
  J.fetch = function () { return window.fetch.apply(window, arguments); };

  J.configurado = function () { var c = BioInsight.CONFIG || {}; return !!(c.bancoUrl && c.bancoChavePublica); };
  J.endereco = function () { return BioInsight.CONFIG.bancoUrl.replace(/\/+$/, "") + "/functions/v1/juiz"; };

  J.chamar = function (corpo, prazoMs) {
    var c = BioInsight.CONFIG, ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var relogio = ctrl ? setTimeout(function () { ctrl.abort(); }, prazoMs || PRAZO_MS) : null;
    return J.fetch(J.endereco(), {
      method: "POST",
      headers: { apikey: c.bancoChavePublica, Authorization: "Bearer " + c.bancoChavePublica, "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) { var e = new Error(d.erro || "o juiz respondeu " + r.status); e.codigo = d.codigo || "http" + r.status; e.tenteEmMs = d.tenteEmMs; throw e; }
        return d;
      });
    }).catch(function (e) {
      if (e && e.name === "AbortError") { var x = new Error("o julgamento passou de " + Math.round((prazoMs || PRAZO_MS) / 1000) + " s"); x.codigo = "prazo"; throw x; }
      if (!e.codigo) {
        // fetch recusado: sem internet, endereço errado ou função ainda não publicada no Supabase
        var x2 = new Error("sem conexão com a função juiz: confira a internet e se a função foi publicada no Supabase");
        x2.codigo = "rede"; throw x2;
      }
      throw e;
    }).then(function (d) { if (relogio) clearTimeout(relogio); return d; }, function (e) { if (relogio) clearTimeout(relogio); throw e; });
  };

  var base = function (u) {
    return { analiseId: u.juiz.analiseId, procedimento: BioInsight.afirmacoes.procDe(u), contexto: u.juiz.contexto, versaoMotor: BioInsight.VERSAO_MOTOR || "" };
  };

  /* Prepara o estado do juiz numa análise (sem rede). */
  J.preparar = function (u) {
    var lista = BioInsight.afirmacoes.de(u);
    u.juiz = {
      analiseId: BioInsight.afirmacoes.novoId(),
      contexto: BioInsight.afirmacoes.contextoDe(u),
      estado: J.configurado() ? "aguardando" : "indisponivel",
      motivo: J.configurado() ? "" : "o juiz precisa de internet e do banco configurado (js/config.js)",
      afirmacoes: lista.map(function (a) { return { a: a, estado: "aguardando", veredictos: [], outros: [], relacoes: [], descartadas: [], sintese: "", erro: "" }; })
    };
    return u.juiz;
  };

  var concluir = function (u, item, r, aoAtualizar) {
    // tempo: o da função (só o julgamento) e o total visto pelo app (com a fila da casa)
    item.tempoMs = r.tempoMs || null; item.tempoTotalMs = item.inicio ? Date.now() - item.inicio : null;
    item.estado = "pronto"; item.veredictos = r.veredictos || []; item.relacoes = r.relacoes || []; item.sintese = r.sintese || "";
    item.descartadas = r.descartadas || []; item.custo = r.custo || 0; item.doCache = !!r.doCache; item.modelos = r.modelos || null;
    item.onde = r.onde || item.onde || ""; item.situacaoCasa = ""; item.doSalvo = false; item.anterior = null; item.aviso = "";
    aoAtualizar(u.juiz, item);
  };

  /* "Julgar de novo" que não conclui (cota, modelo sobrecarregado, rede): o veredicto que já
     estava na tela volta, com um aviso. Só uma afirmação nunca julgada fica em "erro". */
  var CAMPOS_VEREDICTO = ["veredictos", "relacoes", "sintese", "descartadas", "custo", "doCache", "doSalvo", "modelos", "onde"];
  var guardarAnterior = function (item) {
    if (item.estado !== "pronto") return;
    item.anterior = {};
    CAMPOS_VEREDICTO.forEach(function (k) { item.anterior[k] = item[k]; });
  };
  var falhar = function (u, item, msg, codigo, aoAtualizar) {
    var ant = item.anterior;
    item.anterior = null; item.situacaoCasa = "";
    if (ant) {
      CAMPOS_VEREDICTO.forEach(function (k) { item[k] = ant[k]; });
      item.estado = "pronto"; item.erro = "";
      item.aviso = "O novo julgamento não concluiu (" + msg + "). Continua valendo o veredicto anterior.";
    } else {
      item.estado = "erro"; item.erro = msg; item.codigoErro = codigo;
    }
    aoAtualizar(u.juiz, item);
  };

  /* Julgamento no computador de casa: acompanha o pedido na fila até ficar pronto. Se a casa
     desligar (pedido "expirado") ou demorar demais, julga de novo pela função do Supabase. */
  var ESPERA_CASA_MS = 6000, MAX_CASA_MS = 30 * 60000;
  var esperarCasa = function (u, item, aoAtualizar, forcar) {
    var inicio = Date.now(), falhas = 0;
    var passo = function () {
      return new Promise(function (ok) { setTimeout(ok, J.esperaCasaMs || ESPERA_CASA_MS); }).then(function () {
        return J.chamar({ modo: "situacao", ids: [item.filaId] }, 20000);
      }).then(function (r) {
        falhas = 0;
        var s = (r.itens || {})[item.filaId];
        if (s && s.status === "pronto" && s.resultado) return concluir(u, item, s.resultado, aoAtualizar);
        if (s && s.status === "erro") return falhar(u, item, s.erro || "o computador de casa não concluiu o julgamento", "casa", aoAtualizar);
        if (!s || s.status === "expirado" || Date.now() - inicio > MAX_CASA_MS) {
          item.semCasa = true; item.onde = "funcao"; item.situacaoCasa = "";
          return julgarUma(u, item, aoAtualizar, forcar);
        }
        if (item.situacaoCasa !== s.status) { item.situacaoCasa = s.status; aoAtualizar(u.juiz, item); }
        return passo();
      }, function (e) {
        // falha de rede passageira: tenta de novo; muitas seguidas: desiste
        if (++falhas > 5) return falhar(u, item, e.message, e.codigo, aoAtualizar);
        return passo();
      });
    };
    return passo();
  };

  var julgarUma = function (u, item, aoAtualizar, forcar) {
    guardarAnterior(item);
    if (!item.inicio || item.estado !== "julgando") item.inicio = Date.now();
    item.estado = "julgando"; item.erro = ""; item.aviso = ""; aoAtualizar(u.juiz, item);
    var a = item.a, corpo = base(u);
    corpo.modo = "julgar"; corpo.forcar = !!forcar; corpo.candidatas = a.candidatas; corpo.semCasa = !!item.semCasa;
    corpo.afirmacao = { id: a.id, tipo: a.tipo, texto: a.texto, chaves: a.chaves, termos: a.termos, relacoes: a.relacoes };
    return J.chamar(corpo).then(function (r) {
      if (r.fila) {
        item.onde = "casa"; item.filaId = r.fila; item.situacaoCasa = "pendente"; aoAtualizar(u.juiz, item);
        return esperarCasa(u, item, aoAtualizar, forcar);
      }
      concluir(u, item, r, aoAtualizar);
    }, function (e) {
      // função no fim de um ciclo (ou instância encerrada no meio): espera e tenta de novo, até 3 vezes
      if ((e.codigo === "ocupado" || e.codigo === "http546") && (item.esperas || 0) < 3) {
        item.esperas = (item.esperas || 0) + 1;
        return new Promise(function (ok) { setTimeout(ok, e.tenteEmMs || 5000); }).then(function () { return julgarUma(u, item, aoAtualizar, forcar); });
      }
      if (e.codigo === "pausado" || e.codigo === "limite") { u.juiz.estado = "pausado"; u.juiz.motivo = e.message; }
      falhar(u, item, e.message, e.codigo, aoAtualizar);
    });
  };

  /* Veredictos salvos no próprio app (dados/veredictos-salvos.js, gerado por
     ferramentas/salvar-veredictos.mjs): reserva para quando o juiz está fora do ar (sem
     internet, Supabase com problema). Valem só para o MESMO procedimento e o MESMO contexto. */
  var canonico = function (o) {
    return JSON.stringify(Object.keys(o || {}).sort().map(function (k) { return [k, o[k]]; }));
  };
  J.salvosDe = function (u) {
    var s = BioInsight.VEREDICTOS_SALVOS;
    if (!s || !s.analises || !u.juiz) return null;
    var proc = BioInsight.afirmacoes.procDe(u), c = canonico(u.juiz.contexto);
    var a = s.analises.filter(function (x) { return x.procedimento === proc && canonico(x.contexto) === c; })[0];
    return a ? { geradoEm: s.geradoEm, versaoPrompt: s.versaoPrompt, porAfirmacao: a.porAfirmacao || {} } : null;
  };
  var usarSalvos = function (u, e) {
    var s = J.salvosDe(u), juiz = u.juiz, n = 0;
    if (!s) return false;
    juiz.afirmacoes.forEach(function (i) {
      if (i.estado === "pronto") return;
      var vs = s.porAfirmacao[i.a.id];
      if (vs && vs.length) { i.estado = "pronto"; i.veredictos = vs; i.doSalvo = true; i.doCache = false; n++; }
      else { i.estado = "indisponivel"; i.erro = e.message; }
    });
    if (!n) return false;
    juiz.estado = "salvo"; juiz.motivo = e.message; juiz.salvoEm = s.geradoEm;
    return true;
  };

  /* Veredictos salvos sem que o juiz esteja fora do ar: completam o cache (sem IA). */
  var completarComSalvos = function (u) {
    var s = J.salvosDe(u), n = 0;
    if (!s) return 0;
    u.juiz.afirmacoes.forEach(function (i) {
      if (i.estado === "pronto") return;
      var vs = s.porAfirmacao[i.a.id];
      if (vs && vs.length) { i.estado = "pronto"; i.veredictos = vs; i.doSalvo = true; i.doCache = false; n++; }
    });
    if (n) u.juiz.salvoEm = s.geradoEm;
    return n;
  };

  /* Fila de julgamento (até PARALELO de cada vez); resolve quando todas terminam. */
  var rodarFila = function (u, fila, aoAtualizar) {
    var juiz = u.juiz;
    var proxima = function () {
      if (juiz.estado === "pausado") {
        fila.splice(0).forEach(function (i) { i.estado = "indisponivel"; i.erro = juiz.motivo; aoAtualizar(juiz, i); });
        return Promise.resolve();
      }
      var i = fila.shift();
      return i ? julgarUma(u, i, aoAtualizar).then(proxima) : Promise.resolve();
    };
    var corredores = [];
    for (var k = 0; k < PARALELO; k++) corredores.push(proxima());
    return Promise.all(corredores);
  };

  /* Chamadas de IA por afirmação nova: triagem (1), juiz (1 por fonte finalista, 2 a 3) e síntese (1). */
  J.CHAMADAS_POR_AFIRMACAO = [3, 5];
  J.estimativa = function (n) { return [n * J.CHAMADAS_POR_AFIRMACAO[0], n * J.CHAMADAS_POR_AFIRMACAO[1]]; };

  /* Situação do computador de casa (true, false ou null se não deu para saber). O modo "situacao"
     pede ids de fila: um id que não existe traz só o sinal de vida da casa. */
  var ID_VAZIO = "00000000-0000-4000-8000-000000000000";
  J.consultarCasa = function () {
    if (!J.configurado()) return Promise.resolve(null);
    return J.chamar({ modo: "situacao", ids: [ID_VAZIO] }, 15000).then(function (r) { return typeof r.casaLigada === "boolean" ? r.casaLigada : null; }, function () { return null; });
  };

  /* Contagem para a faixa do juiz. */
  J.contagem = function (juiz) {
    var c = { total: 0, cache: 0, salvo: 0, julgadas: 0, julgando: 0, fila: 0, espera: 0, erro: 0, indisponivel: 0, modelos: [], onde: [] };
    (juiz && juiz.afirmacoes || []).forEach(function (i) {
      c.total++;
      if (i.estado === "pronto") { if (i.doSalvo) c.salvo++; else if (i.doCache) c.cache++; else c.julgadas++; }
      else if (i.estado === "julgando") c.julgando++;
      else if (i.estado === "aguardando") c.fila++;
      else if (i.estado === "espera") c.espera++;
      else if (i.estado === "erro") c.erro++;
      else c.indisponivel++;
      if (i.estado === "pronto" && !i.doCache && !i.doSalvo && i.modelos && i.modelos.juiz) [].concat(i.modelos.juiz).forEach(function (m) { if (m && c.modelos.indexOf(m) < 0) c.modelos.push(m); });
      if (i.onde && c.onde.indexOf(i.onde) < 0 && i.estado !== "espera") c.onde.push(i.onde);
    });
    return c;
  };

  /* Julga as afirmações que ficaram em espera (o botão do app). */
  J.julgarNovas = function (u, aoAtualizar) {
    aoAtualizar = aoAtualizar || function () {};
    var juiz = u && u.juiz;
    if (!juiz) return Promise.resolve(null);
    var fila = juiz.afirmacoes.filter(function (i) { return i.estado === "espera"; });
    if (!fila.length) return Promise.resolve(juiz);
    fila.forEach(function (i) { i.estado = "aguardando"; });
    juiz.estado = "julgando"; juiz.inicio = Date.now(); juiz.fim = null; juiz.motivo = "";
    aoAtualizar(juiz, null);
    return rodarFila(u, fila, aoAtualizar).then(function () {
      if (juiz.estado !== "pausado") juiz.estado = "pronto";
      juiz.fim = Date.now(); aoAtualizar(juiz, null);
      return juiz;
    });
  };

  /* Julga a análise toda. Resolve quando todas as afirmações terminaram (bem ou mal).
     opcoes.soSemIA: só cache e veredictos salvos; o resto fica "em espera" (J.julgarNovas). */
  J.julgarAnalise = function (u, aoAtualizar, opcoes) {
    opcoes = opcoes || {};
    aoAtualizar = aoAtualizar || function () {};
    if (!u.juiz) J.preparar(u);
    var juiz = u.juiz;
    if (juiz.estado === "indisponivel" || !juiz.afirmacoes.length) {
      juiz.afirmacoes.forEach(function (i) { i.estado = "indisponivel"; i.erro = juiz.motivo; });
      aoAtualizar(juiz, null); return Promise.resolve(juiz);
    }
    juiz.estado = "consultando"; aoAtualizar(juiz, null);
    var corpo = base(u);
    corpo.modo = "consultar";
    corpo.afirmacoes = juiz.afirmacoes.map(function (i) { return { id: i.a.id, tipo: i.a.tipo, texto: i.a.texto }; });
    return J.chamar(corpo, 20000).then(function (r) {
      juiz.afirmacoes.forEach(function (i) {
        var g = (r.porAfirmacao || {})[i.a.id] || { este: [], outros: [] };
        i.outros = g.outros || [];
        if (g.este && g.este.length) { i.estado = "pronto"; i.doCache = true; i.veredictos = g.este; }
      });
      if (opcoes.soSemIA) {
        completarComSalvos(u);
        var esperam = juiz.afirmacoes.filter(function (i) { return i.estado !== "pronto"; });
        esperam.forEach(function (i) { i.estado = "espera"; });
        juiz.estado = esperam.length ? "espera" : "pronto";
        return null;
      }
      juiz.estado = "julgando"; juiz.inicio = Date.now(); aoAtualizar(juiz, null);
      return rodarFila(u, juiz.afirmacoes.filter(function (i) { return i.estado !== "pronto"; }), aoAtualizar);
    }).then(function () {
      if (juiz.estado === "espera") { aoAtualizar(juiz, null); return juiz; }
      if (juiz.estado !== "pausado") juiz.estado = "pronto";
      juiz.fim = Date.now();
      aoAtualizar(juiz, null);
      return juiz;
    }, function (e) {
      if (!usarSalvos(u, e)) {
        juiz.estado = "indisponivel"; juiz.motivo = e.message;
        juiz.afirmacoes.forEach(function (i) { if (i.estado !== "pronto") { i.estado = "indisponivel"; i.erro = e.message; } });
      }
      aoAtualizar(juiz, null);
      return juiz;
    });
  };

  J.tentarDeNovo = function (u, idAfirmacao, aoAtualizar, forcar) {
    var item = u.juiz && u.juiz.afirmacoes.filter(function (i) { return i.a.id === idAfirmacao; })[0];
    if (!item) return Promise.resolve();
    if (u.juiz.estado === "pausado") u.juiz.estado = "julgando";
    return julgarUma(u, item, aoAtualizar || function () {}, forcar).then(function () {
      // a última afirmação em espera foi julgada sozinha: o juiz terminou
      var j = u.juiz;
      if (j.estado === "espera" && !j.afirmacoes.some(function (i) { return i.estado === "espera"; })) { j.estado = "pronto"; (aoAtualizar || function () {})(j, null); }
    });
  };

  /* Suporte de cada opção de decisão, a partir dos veredictos:
       aprovada  = pelo menos uma fonte "sustenta" com trecho verificado;
       em_parte  = só "sustenta em parte" (ou "sustenta" sem trecho confirmado);
       hipotese  = nenhuma fonte aprovada neste contexto. */
  J.suporteDasOpcoes = function (juiz) {
    var mapa = {};
    (juiz && juiz.afirmacoes || []).forEach(function (i) {
      if (i.a.tipo !== "decisao" || i.estado !== "pronto") return;
      var v = i.veredictos;
      mapa[i.a.opcaoId] = v.some(function (x) { return x.veredito === "sustenta" && x.trecho_verificado; }) ? "aprovada"
        : v.some(function (x) { return x.veredito === "sustenta" || x.veredito === "sustenta_em_parte"; }) ? "em_parte" : "hipotese";
    });
    return mapa;
  };

  /* Resumo de uma afirmação: "2 sustentam · 1 fora de contexto". */
  J.resumo = function (item) {
    var n = { sustenta: 0, sustenta_em_parte: 0, nao_sustenta: 0, fora_de_contexto: 0 };
    item.veredictos.forEach(function (v) { if (n[v.veredito] !== undefined) n[v.veredito]++; });
    var r = [];
    if (n.sustenta) r.push(n.sustenta + (n.sustenta > 1 ? " sustentam" : " sustenta"));
    if (n.sustenta_em_parte) r.push(n.sustenta_em_parte + " em parte");
    if (n.nao_sustenta) r.push(n.nao_sustenta + (n.nao_sustenta > 1 ? " não sustentam" : " não sustenta"));
    if (n.fora_de_contexto) r.push(n.fora_de_contexto + " fora de contexto");
    return r.join(" · ") || "nenhuma fonte julgada";
  };

  BioInsight.juiz = J;
})();
