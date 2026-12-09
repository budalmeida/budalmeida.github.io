/* BioInsight — dados de contexto do experimento (catálogo em dados/contexto.js).
   Funções puras: não tocam no DOM.

   Os valores de um procedimento ficam num objeto simples { <idFator>: valor }:
     vazio ("" ou ausente)    vale a referência do catálogo, só para mostrar e para a IA
     "não sei"                o professor disse que não sabe
     "não se aplica"          não faz sentido neste ensaio
     valor                    texto, número, "sim"/"não" ou, nas etapas, uma lista
                              [{ tipo, conc, tempo, vezes, agitacao, hora }]
   Só valores informados viram "ctx.<variável>" para as relações, as decisões e o juiz: a
   referência não é um desvio, então não dispara efeito nem muda o contexto dos veredictos. */

var BioInsight = window.BioInsight || {};

(function () {
  var C = {};
  var NAO_SEI = function () { return BioInsight.CONTEXTO_NAO_SEI || "não sei"; };
  var NA = function () { return BioInsight.CONTEXTO_NAO_SE_APLICA || "não se aplica"; };
  var FAT = function (proc) { return (BioInsight.FATORES || {})[proc] || []; };
  var ETAPAS = function () { return BioInsight.ETAPAS_PREPARO || {}; };
  var camel = function (s) { return String(s).replace(/-([a-z])/g, function (_, l) { return l.toUpperCase(); }); };
  var num = function (v) {
    if (typeof v === "number") return isFinite(v) ? v : undefined;
    var n = BioInsight.procUtil ? BioInsight.procUtil.numero(v) : Number(String(v).replace(",", "."));
    return typeof n === "number" && isFinite(n) ? n : undefined;
  };
  var fmt = function (x) { return BioInsight.fmt ? BioInsight.fmt(x) : String(x).replace(".", ","); };
  var semAcento = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim(); };
  var vazio = function (v) { return v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length); };

  C.fatores = FAT;
  C.temCatalogo = function (proc) { return FAT(proc).length > 0; };
  C.fator = function (proc, id) { return FAT(proc).filter(function (x) { return x.id === id; })[0] || null; };
  C.areas = function (proc) {
    var usadas = FAT(proc).map(function (x) { return x.area; });
    return (BioInsight.AREAS_CONTEXTO || []).filter(function (a) { return usadas.indexOf(a.id) >= 0; });
  };

  /* Estado de um valor: vazio | nao-sei | nao-se-aplica | valor. */
  C.estado = function (v) {
    if (vazio(v)) return "vazio";
    if (v === NAO_SEI()) return "nao-sei";
    if (v === NA()) return "nao-se-aplica";
    return "valor";
  };

  /* Etapas: lista limpa (tipos conhecidos, números como números). */
  C.limparEtapas = function (lista) {
    return (Array.isArray(lista) ? lista : []).filter(function (e) { return e && ETAPAS()[e.tipo]; }).map(function (e) {
      var r = { tipo: e.tipo };
      ["conc", "tempo", "vezes"].forEach(function (k) { var n = num(e[k]); if (n !== undefined) r[k] = n; });
      if (e.agitacao) r.agitacao = String(e.agitacao);
      if (e.hora) r.hora = String(e.hora).slice(0, 5);
      return r;
    });
  };

  /* Texto curto de um valor, para a tela, o relatório e a IA. */
  C.textoEtapa = function (e) {
    var T = ETAPAS()[e.tipo] || { rotulo: e.tipo }, partes = [];
    if (e.conc !== undefined) partes.push(fmt(e.conc) + " " + (T.conc || ""));
    if (e.tempo !== undefined) partes.push(fmt(e.tempo) + " " + (T.tempo || "min"));
    if (e.vezes !== undefined) partes.push(e.vezes + "×");
    if (e.agitacao && e.agitacao !== "sem agitação") partes.push(e.agitacao);
    if (e.hora) partes.push("às " + e.hora);
    return T.rotulo + (partes.length ? " (" + partes.join(", ").replace(/\s+,/g, ",").trim() + ")" : "");
  };
  C.textoValor = function (fator, v) {
    var st = C.estado(v);
    if (st !== "valor") return st === "vazio" ? "" : String(v);
    if (fator.tipo === "etapas") return C.limparEtapas(v).map(C.textoEtapa).join(" → ");
    if (fator.tipo === "numero") { var n = num(v); return n === undefined ? String(v) : fmt(n) + (fator.unidade ? " " + fator.unidade : ""); }
    return String(v);
  };

  /* Referência de um fator: { texto, valor, fontes, ilustrativo, faixa }. */
  C.referencia = function (fator) {
    var r = fator.referencia || {};
    if (r.faixa) {
      var fx = (BioInsight.FAIXAS || []).filter(function (x) { return x.id === r.faixa; })[0];
      if (!fx) return null;
      var t = fx.tipico, u = fx.unidade === "pH" ? "" : " " + fx.unidade;
      var texto = t ? (fx.unidade === "pH" ? "pH " : "") + fmt(t[0]) + "–" + fmt(t[1]) + u : (fx.cortes[0] || {}).rotulo || "";
      return { texto: texto, valor: t ? (t[0] + t[1]) / 2 : null, intervalo: t || null, fontes: (fx.fontes || []).slice(), ilustrativo: false, faixa: fx.id };
    }
    if (r.valor === undefined) return null;
    return { texto: C.textoValor(fator, r.valor), valor: r.valor, fontes: (r.fontes || []).slice(), ilustrativo: !!r.ilustrativo || !(r.fontes || []).length, faixa: null };
  };

  /* Origem de cada valor: "informado", "exemplo" (veio do exemplo e não foi mexido) ou
     "referência" (campo vazio: vale a referência). origens: { <id>: "exemplo" } opcional. */
  C.origem = function (fator, v, origens) {
    var st = C.estado(v);
    if (st === "vazio") return "referência";
    return (origens || {})[fator.id] === "exemplo" ? "exemplo" : "informado";
  };

  /* Um fator informado difere da referência? (números: fora do intervalo típico ou mais de 10%
     longe do valor; textos: outro valor; etapas: outra sequência de tipos.) */
  C.difere = function (fator, v) {
    if (C.estado(v) !== "valor") return false;
    var ref = C.referencia(fator);
    if (!ref) return false;
    if (fator.tipo === "etapas") {
      var a = C.limparEtapas(v).map(function (e) { return e.tipo; }).join(">"), b = C.limparEtapas(ref.valor).map(function (e) { return e.tipo; }).join(">");
      return a !== b;
    }
    if (fator.tipo === "numero") {
      var n = num(v); if (n === undefined) return false;
      if (ref.intervalo) return n < ref.intervalo[0] || n > ref.intervalo[1];
      var rv = num(ref.valor); return rv !== undefined && Math.abs(n - rv) > 0.1 * Math.max(Math.abs(rv), 1e-9);
    }
    return semAcento(v) !== semAcento(ref.valor);
  };

  /* Ficha completa do contexto: um item por fator, na ordem do catálogo. */
  C.proveniencia = function (proc, valores, origens) {
    valores = valores || {};
    return FAT(proc).map(function (fa) {
      var v = valores[fa.id], ref = C.referencia(fa), origem = C.origem(fa, v, origens);
      return { id: fa.id, area: fa.area, rotulo: fa.rotulo, tipo: fa.tipo, fundamental: !!fa.fundamental, estado: C.estado(v), origem: origem,
        texto: origem === "referência" ? (ref ? ref.texto : "") : C.textoValor(fa, v), referencia: ref, difere: C.difere(fa, v) };
    });
  };

  /* Fundamentais ainda na referência (sem valor e sem "não sei"): aviso, não bloqueio. */
  C.faltando = function (proc, valores) {
    valores = valores || {};
    return FAT(proc).filter(function (fa) { return fa.fundamental && C.estado(valores[fa.id]) === "vazio"; });
  };

  /* Nomes de variável que o catálogo põe em "ctx." (para os testes e ensaio.variaveisConhecidas). */
  C.variaveis = function (proc) {
    var lista = [];
    FAT(proc).forEach(function (fa) {
      if (fa.tipo !== "etapas") { lista.push(fa.id); return; }
      lista.push("etapas");
      Object.keys(ETAPAS()).forEach(function (t) { var c = camel(t); lista.push(c, c + "Conc", c + "Tempo", c + "Vezes", c + "Agitacao"); });
    });
    return lista.filter(function (k, i) { return lista.indexOf(k) === i; });
  };

  /* Valores informados como variáveis ("ctx.<nome>"): números viram números; etapas viram
     marcas por tipo. "não sei", "não se aplica" e campos vazios ficam de fora. */
  C.achatar = function (proc, valores) {
    valores = valores || {};
    var saida = {};
    FAT(proc).forEach(function (fa) {
      var v = valores[fa.id];
      if (C.estado(v) !== "valor") return;
      if (fa.tipo === "etapas") {
        var lista = C.limparEtapas(v);
        if (!lista.length) return;
        saida.etapas = lista.map(function (e) { return e.tipo; }).join(">");
        lista.forEach(function (e) {
          var c = camel(e.tipo);
          saida[c] = true;
          if (e.conc !== undefined) saida[c + "Conc"] = e.conc;
          if (e.tempo !== undefined) saida[c + "Tempo"] = e.tempo;
          if (e.vezes !== undefined) saida[c + "Vezes"] = (saida[c + "Vezes"] || 0) + e.vezes;
          if (e.agitacao) saida[c + "Agitacao"] = e.agitacao;
        });
        return;
      }
      if (fa.tipo === "numero") { var n = num(v); if (n !== undefined) saida[fa.id] = n; return; }
      saida[fa.id] = String(v).trim();
    });
    return saida;
  };

  /* Desvios: fatores informados fora da referência. */
  C.desvios = function (proc, valores) {
    return C.proveniencia(proc, valores).filter(function (p) { return p.difere; });
  };

  /* Efeitos COM fonte de um fator: relações e decisões que leem uma variável dele. */
  var nomesDoFator = function (fa) {
    if (fa.tipo !== "etapas") return [fa.id];
    return ["etapas"].concat(Object.keys(ETAPAS()).reduce(function (l, t) { var c = camel(t); return l.concat([c, c + "Conc", c + "Tempo", c + "Vezes", c + "Agitacao"]); }, []));
  };
  var leCtx = function (g, nomes) {
    var lidos = BioInsight.opcoes ? BioInsight.opcoes.metricasDoGatilho(g || {}) : [];
    return lidos.some(function (k) { return k.indexOf("ctx.") === 0 && nomes.indexOf(k.slice(4)) >= 0; });
  };
  C.efeitos = function (proc, id) {
    var fa = C.fator(proc, id); if (!fa) return { relacoes: [], decisoes: [] };
    var nomes = nomesDoFator(fa);
    var rel = (BioInsight.RELACOES || []).filter(function (r) {
      return (r.procedimentos || []).indexOf(proc) >= 0 && ["valeQuando", "naoValeQuando", "inverteQuando"].some(function (k) { return leCtx(r[k], nomes); });
    }).map(function (r) { return r.id; });
    var dec = ((BioInsight.CATALOGO_DECISOES || {})[proc] || []).filter(function (o) { return leCtx(o.gatilho, nomes); }).map(function (o) { return o.id; });
    return { relacoes: rel, decisoes: dec };
  };
  /* O fator pode mudar a interpretação? (tem efeito com fonte ou hipótese) */
  C.mudaInterpretacao = function (proc, id) {
    var fa = C.fator(proc, id); if (!fa) return false;
    var e = C.efeitos(proc, id);
    return !!(e.relacoes.length || e.decisoes.length || (fa.hipoteses || []).length);
  };

  /* Hipóteses (efeitos SEM fonte) disparadas por este ensaio. m: métricas + condições já
     juntadas como "ctx.<nome>" (opcoes.juntar). */
  C.hipoteses = function (proc, m) {
    var A = BioInsight.opcoes;
    if (!A) return [];
    var saida = [];
    FAT(proc).forEach(function (fa) {
      (fa.hipoteses || []).forEach(function (h, i) {
        if (A.avaliar(h.quando, m).disparou) saida.push({ id: proc + "." + fa.id + "." + (i + 1), fator: fa.id, rotulo: fa.rotulo, texto: h.texto, testar: h.testar || "", natureza: "hipotese" });
      });
    });
    return saida;
  };

  /* Resumo para o cabeçalho: "4 informados · 1 fora da referência". */
  C.resumo = function (proc, valores) {
    var p = C.proveniencia(proc, valores);
    if (!p.length) return "";
    var inf = p.filter(function (x) { return x.origem !== "referência"; }).length, dif = p.filter(function (x) { return x.difere; }).length;
    return inf + " de " + p.length + " informados" + (dif ? " · " + dif + " fora da referência" : "");
  };

  BioInsight.contexto = C;
})();

if (typeof module !== "undefined" && module.exports) module.exports = BioInsight.contexto;
