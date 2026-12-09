/* BioInsight — processamento remoto: grava um pedido no banco e espera o
   programa de casa devolver referências e interpretação por IA.
   O app nunca depende disso: se o resultado não chega no prazo, o fluxo segue
   só com a interpretação por regras (plano B). */

var BioInsight = window.BioInsight || {};

(function () {
  var R = {};

  R.configurado = function () {
    var c = BioInsight.CONFIG || {};
    return !!(c.bancoUrl && c.bancoChavePublica);
  };

  var chamar = function (metodo, consulta, corpo) {
    var c = BioInsight.CONFIG;
    return fetch(c.bancoUrl.replace(/\/+$/, "") + "/rest/v1/pedidos" + consulta, {
      method: metodo,
      headers: {
        apikey: c.bancoChavePublica, Authorization: "Bearer " + c.bancoChavePublica,
        "Content-Type": "application/json", Prefer: "return=representation"
      },
      body: corpo ? JSON.stringify(corpo) : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error("o banco respondeu " + r.status);
      return r.json();
    });
  };

  /* O que vai para o banco: só o resultado do ajuste e o contexto. O arquivo do
     usuário não sai do navegador. */
  R.montarEntrada = function (u) {
    var m = u.analise.escolhido, parametros = {};
    ["mumax", "Ks", "Yxs", "KI"].forEach(function (n) {
      if (m.parametros[n]) parametros[n] = { valor: m.parametros[n].valor, ic95: m.parametros[n].ic95 };
    });
    return {
      idAnalise: u.trilha.id,
      organismo: u.entrada.organismo || "",
      substrato: u.entrada.substrato || "",
      modelo: u.analise.inibicao ? "haldane" : "monod",
      parametros: parametros
    };
  };

  /* Envia e espera. Resolve sempre (nunca rejeita) com:
       { estado: "concluido", resultado, idPedido, esperaMs }
       { estado: "indisponivel", motivo, idPedido, esperaMs }
     aoEsperar(segundos) é chamado a cada consulta, para a tela mostrar o tempo. */
  R.processar = function (u, aoEsperar) { return R.pedir(R.montarEntrada(u), aoEsperar); };

  /* Envia qualquer pedido à fila e espera a resposta do programa de casa.
     opcoes (opcional): esperaMaximaMs (padrão: CONFIG.esperaMaximaMs) e esperaFilaMs (desiste antes
     se o pedido nem saiu da fila: o programa de casa está desligado). Enquanto o pedido está
     "processando", aoEsperar(segundos, parcial) recebe o progresso que o programa grava. */
  R.pedir = function (entrada, aoEsperar, opcoes) {
    var c = BioInsight.CONFIG, inicio = Date.now(), idPedido = null;
    opcoes = opcoes || {};
    var maximo = opcoes.esperaMaximaMs || c.esperaMaximaMs, fila = opcoes.esperaFilaMs || maximo, parcial = null;
    var fim = function (estado, extra) {
      var saida = { estado: estado, idPedido: idPedido, esperaMs: Date.now() - inicio };
      for (var k in extra) saida[k] = extra[k];
      return saida;
    };
    return chamar("POST", "", { entrada: entrada }).then(function (linhas) {
      idPedido = linhas[0].id;
      return new Promise(function (resolver) {
        var consultar = function () {
          var decorrido = Date.now() - inicio;
          if (decorrido > maximo) {
            return resolver(fim("indisponivel", { motivo: "o programa de processamento não respondeu em " + Math.round(maximo / 1000) + " s" }));
          }
          if (aoEsperar) aoEsperar(Math.round(decorrido / 1000), parcial);
          chamar("GET", "?id=eq." + idPedido + "&select=status,resultado,erro").then(function (l) {
            var p = l[0] || {};
            if (p.status === "concluido") return resolver(fim("concluido", { resultado: p.resultado }));
            if (p.status === "erro") return resolver(fim("indisponivel", { motivo: "o processamento falhou: " + (p.erro || "erro não informado") }));
            if (p.status === "pendente" && Date.now() - inicio > fila) return resolver(fim("indisponivel", { motivo: "o servidor de apoio está desligado (o pedido não saiu da fila em " + Math.round(fila / 1000) + " s)" }));
            if (p.status === "processando" && p.resultado && p.resultado.parcial) parcial = p.resultado;
            setTimeout(consultar, c.intervaloMs);
          }).catch(function () { setTimeout(consultar, c.intervaloMs); });
        };
        consultar();
      });
    }).catch(function (e) {
      return fim("indisponivel", { motivo: "sem acesso ao banco (" + e.message + ")" });
    });
  };

  BioInsight.remoto = R;
})();
