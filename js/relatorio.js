/* BioInsight — exportação do relatório.
   PDF: impressão do navegador ("Salvar como PDF"), com folha de estilo própria.
   JSON: o mesmo conteúdo em formato aberto, para auditoria e integração. */

var BioInsight = window.BioInsight || {};

/* Monta o relatório como objeto simples, sem nada que dependa da tela. */
BioInsight.montarRelatorio = function (u) {
  var ajuste = null;
  if (u.analise) {
    var m = u.analise.escolhido, parametros = {};
    Object.keys(m.parametros).forEach(function (nome) {
      var p = m.parametros[nome];
      parametros[nome] = { valor: p.valor, ic95: p.ic95, determinacao: BioInsight.determinacao(p).rotulo };
    });
    ajuste = {
      modelo: u.analise.inibicao ? "haldane" : "monod",
      parametros: parametros,
      unidades: { mumax: "1/h", Ks: "g/L", Yxs: "g/g", KI: "g/L", X0: "g/L", S0: "g/L" },
      r2: { biomassa: m.r2X, substrato: m.r2S },
      deltaAicMonodMenosHaldane: u.analise.deltaAic
    };
  }
  return {
    formato: "bioinsight-relatorio",
    versaoFormato: 3,
    // decisoes.opcoes: opções disparadas pelo catálogo (dados/decisoes.js), ordenadas pelo objetivo
    objetivo: (u.entrada && u.entrada.contexto && u.entrada.contexto.objetivo) || null,
    trilha: u.trilha,
    curadoria: { aprovado: u.validacao.ok, erros: u.validacao.erros, avisos: u.validacao.avisos },
    ajuste: ajuste,
    interpretacao: u.interpretacao,
    decisoes: u.decisoes,
    procedimento: u.resultado || null,
    bibliotecaDeReferencia: u.biblioteca || null,
    // juiz de fontes: veredicto por (fonte, afirmação, contexto exato), pendente de curadoria humana
    juizDeFontes: u.juiz ? {
      analiseId: u.juiz.analiseId, estado: u.juiz.estado, contexto: u.juiz.contexto,
      afirmacoes: u.juiz.afirmacoes.map(function (i) {
        return { id: i.a.id, tipo: i.a.tipo, texto: i.a.texto, estado: i.estado, erro: i.erro || null, sintese: i.sintese || null, relacoes: i.relacoes,
          veredictos: i.veredictos.map(function (v) { return { veredito: v.veredito, motivo: v.motivo, conexao: v.conexao, trecho: v.trecho, trechoVerificado: v.trecho_verificado, origemDoTrecho: v.trecho_origem, contextoDaFonte: v.contexto_fonte, divergencias: v.divergencias, curadoria: v.status_curadoria, fonte: v.fonte }; }) };
      })
    } : null,
    processamentoRemoto: u.remoto,
    dados: u.validacao.serie ? {
      tempo_h: u.validacao.serie.t, biomassa_g_L: u.validacao.serie.X, substrato_g_L: u.validacao.serie.S
    } : null
  };
};

BioInsight.baixarJson = function () {
  var u = BioInsight.ultimaAnalise;
  if (!u) return;
  var texto = JSON.stringify(BioInsight.montarRelatorio(u), null, 2);
  var url = URL.createObjectURL(new Blob([texto], { type: "application/json" }));
  var a = document.createElement("a");
  a.href = url;
  a.download = u.trilha.id + ".json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
};

BioInsight.imprimir = function () {
  var u = BioInsight.ultimaAnalise;
  if (!u) return;
  // O nome sugerido para o PDF vem do título da página.
  var titulo = document.title;
  document.title = u.trilha.id + " — BioInsight";
  window.print();
  document.title = titulo;
};

/* Compara a estimativa com os parâmetros reais da simulação. Só existe para as
   bateladas de exemplo: num dado de cliente o valor real não é conhecido. */
BioInsight.compararGabarito = function (analise, gabarito) {
  var P = analise.escolhido.parametros;
  return ["mumax", "Ks", "Yxs", "KI"].filter(function (n) { return gabarito[n] && P[n]; }).map(function (n) {
    var p = P[n], real = gabarito[n];
    return {
      nome: n, real: real, estimado: p.valor,
      erroPct: 100 * (p.valor - real) / real,
      dentroIc: !!p.ic95 && real >= p.ic95[0] && real <= p.ic95[1]
    };
  });
};
