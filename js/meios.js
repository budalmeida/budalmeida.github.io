/* BioInsight — motor do meio de cultura: resolve o meio escolhido (meio-base + componentes
   editados), calcula o balanço de elementos e diz o que ele informa ao ensaio ("ctx.<variável>").
   Usa o catálogo de dados/meios.js. Funções puras: não tocam no DOM.

   Um meio escolhido (o que a tela guarda) é:
     { base: "ms", componentes: [[id, valor], ...] (opcional: sem ele, os da base + complementos),
       variaveis: { ph, baseAcucar, ... } (opcional) } */

var BioInsight = window.BioInsight || {};

(function () {
  var semAcento = function (s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim(); };
  var compacto = function (s) { return semAcento(s).replace(/[ .·]/g, ""); };
  var C = function () { return BioInsight.COMPONENTES || {}; };
  var B = function () { return BioInsight.MEIOS_BASE || {}; };
  var num = function (v) { if (typeof v === "number") return isFinite(v) ? v : undefined; var n = BioInsight.procUtil ? BioInsight.procUtil.numero(v) : Number(String(v).replace(",", ".")); return typeof n === "number" && isFinite(n) ? n : undefined; };

  /* Texto livre ("Sacarose", "KNO3", "Gelrite") -> id do componente, ou null. */
  var normalizar = function (texto) {
    var t = semAcento(texto).replace(/\s+/g, " "), tc = compacto(texto), achou = null;
    if (!t) return null;
    if (C()[t]) return t;
    Object.keys(C()).some(function (id) {
      var ok = (C()[id].aliases || []).some(function (a) { return t === a || tc === a.replace(/[ .·]/g, ""); });
      if (ok) achou = id;
      return ok;
    });
    return achou;
  };

  var componente = function (id) { return C()[id] || null; };
  var conceitoDe = function (id, proc) { var c = componente(id); return c ? ((c.conceitoPor || {})[proc] || c.conceito) : null; };
  var rotuloDe = function (id) { var c = componente(id); return c ? (c.curto || c.rotulo) : id; };

  /* Meio-base com a derivação resolvida (½ MS = sais do MS × 0,5). */
  var base = function (id) {
    var b = B()[id];
    if (!b) return null;
    if (!b.deriva) return b;
    var mae = base(b.deriva), fator = b.fatorSais || 1, saida = {}, k;
    for (k in mae) saida[k] = mae[k];
    for (k in b) if (k !== "deriva" && k !== "fatorSais") saida[k] = b[k];
    saida.componentes = mae.componentes.map(function (c) {
      var cl = (componente(c[0]) || {}).classe;
      // sais e blocos de micronutrientes pela metade; vitaminas e mio-inositol inteiros
      var ehSal = cl === "sal" || /^micro-/.test(c[0]);
      return [c[0], c[1] === null ? null : ehSal ? +(c[1] * fator).toPrecision(6) : c[1]];
    });
    return saida;
  };

  /* Meios-base oferecidos a um procedimento. */
  var basesDe = function (proc) { return Object.keys(B()).filter(function (id) { return (B()[id].procs || []).indexOf(proc) >= 0; }); };
  var padrao = function (proc) { return (BioInsight.MEIO_PADRAO || {})[proc] || basesDe(proc)[0] || null; };

  /* Meio pronto para usar: base, rótulos e cada componente em g/L. */
  var resolver = function (proc, escolha) {
    escolha = escolha || {};
    var idBase = escolha.base || padrao(proc), b = base(idBase);
    if (!b) return null;
    var lista = escolha.componentes || (b.componentes || []).concat(b.complementos || []);
    var componentes = [];
    lista.forEach(function (par) {
      var id = componente(par[0]) ? par[0] : normalizar(par[0]);
      if (!id) return;
      var c = componente(id), valor = par[1] === null || par[1] === undefined || par[1] === "" ? null : num(par[1]);
      var gL = valor === null || valor === undefined ? null : c.unidade === "mg/L" ? valor / 1000 : c.unidade === "g/L" ? valor : null;
      componentes.push({ id: id, rotulo: c.rotulo, curto: rotuloDe(id), classe: c.classe, unidade: c.unidade, valor: valor === undefined ? null : valor, gL: gL, conceito: conceitoDe(id, proc) });
    });
    var variaveis = {}, k, ev = escolha.variaveis || {};
    if (b.ph !== undefined) variaveis.ph = b.ph;
    if (b.baseAcucar) variaveis.baseAcucar = b.baseAcucar;
    for (k in ev) if (ev[k] !== undefined && ev[k] !== null && ev[k] !== "") variaveis[k] = ev[k];
    return { base: idBase, rotulo: b.rotulo, curto: b.curto || b.rotulo, nota: b.nota || "", fontes: b.fontes || [], componentes: componentes, variaveis: variaveis };
  };

  /* Balanço do meio: elementos (g/L), formas de N, C:N, açúcar total, gelificante, avisos. */
  var analisar = function (meio, proc) {
    var el = { C: 0, N: 0, P: 0, S: 0, K: 0, Ca: 0, Mg: 0 }, NH4 = 0, NO3 = 0, acucar = 0, avisos = [], gel = null, complexo = false, semValor = [];
    (meio && meio.componentes || []).forEach(function (x) {
      var c = componente(x.id);
      if (x.classe === "gelificante" && x.valor !== null) gel = { id: x.id, rotulo: c.rotulo, gL: x.gL };
      if (c.complexo) complexo = true;
      if (x.gL === null) { if (x.unidade !== "×") semValor.push(x.curto); return; }
      Object.keys(c.elementos || {}).forEach(function (e) { el[e] = (el[e] || 0) + x.gL * c.elementos[e]; });
      if (c.formasN) { NH4 += x.gL * (c.formasN.NH4 || 0); NO3 += x.gL * (c.formasN.NO3 || 0); }
      if (c.fonteC) acucar += x.gL;
    });
    var cn = el.N > 0 ? el.C / el.N : null;
    if (complexo) avisos.push("Há ingrediente complexo: os valores de N e P dele são típicos e variam por fabricante e lote.");
    if (semValor.length) avisos.push("Sem concentração: " + semValor.join(", ") + (proc === "etanol" ? " (o açúcar inicial vem da tabela de dados)." : "."));
    return {
      elementos: el, mgL: Object.keys(el).reduce(function (o, e) { o[e] = el[e] * 1000; return o; }, {}),
      NH4: NH4, NO3: NO3, cn: cn, acucarTotal: acucar || null, gelificante: gel, complexo: complexo, avisos: avisos
    };
  };

  /* O que o meio informa ao ensaio, nos nomes de VARIAVEIS_MEIO (ex.: ctx.gelificante, ctx.agar). */
  var variaveis = function (proc, meio) {
    var permitidas = (BioInsight.VARIAVEIS_MEIO || {})[proc] || [], v = {};
    if (!meio) return v;
    var tem = function (id) { return meio.componentes.filter(function (x) { return x.id === id; })[0]; };
    var a = analisar(meio, proc), carb = meio.componentes.filter(function (x) { return x.classe === "carbono"; })[0];
    v.meio = meio.curto;
    if (carb) v.substrato = carb.id === "art" ? "ART (" + meio.curto + ")" : carb.curto.toLowerCase();
    if (tem("sacarose") && tem("sacarose").valor !== null) v.sacarose = tem("sacarose").valor;
    if (a.gelificante) {
      v.gelificante = a.gelificante.id === "gelana" ? "gelana" : "ágar";
      if (a.gelificante.id === "agar") v.agar = a.gelificante.gL; else v.gelana = a.gelificante.gL;
    }
    if (tem("calcio") && tem("calcio").valor !== null) v.calcio = tem("calcio").valor;
    if (tem("magnesio") && tem("magnesio").valor !== null) v.magnesio = tem("magnesio").valor;
    if (meio.variaveis.ph !== undefined) { var ph = num(meio.variaveis.ph); if (ph !== undefined) v.ph = ph; }
    if (meio.variaveis.baseAcucar) v.baseAcucar = meio.variaveis.baseAcucar;
    if (proc === "etanol") {
      v.suplementoN = meio.componentes.some(function (x) { var c = componente(x.id); return c.suplementoN || (c.elementos && c.elementos.N > 0 && !c.complexo); });
      if (a.mgL.N > 0) v.nitrogenio = Math.round(a.mgL.N);
    }
    var saida = {};
    permitidas.forEach(function (k) { if (v[k] !== undefined) saida[k] = v[k]; });
    return saida;
  };

  /* O meio de um tratamento: a base mais o regulador lido do nome da linha ("BAP 1,0 mg/L"). */
  var efetivo = function (meio, nomeTratamento) {
    if (!meio) return meio;
    var m = /\b(bap|ba|6-ba|ana|naa|aib|iba)\s*([\d.,]+)\s*mg\s*\/\s*l/i.exec(String(nomeTratamento || ""));
    if (!m) return meio;
    var id = normalizar(m[1]), valor = num(m[2]);
    if (!id || valor === undefined) return meio;
    var c = componente(id), saida = {}, k;
    for (k in meio) saida[k] = meio[k];
    saida.componentes = meio.componentes.filter(function (x) { return x.id !== id; }).concat([{ id: id, rotulo: c.rotulo, curto: rotuloDe(id), classe: c.classe, unidade: c.unidade, valor: valor, gL: valor / 1000, conceito: c.conceito, doTratamento: true }]);
    return saida;
  };

  /* Ingredientes da Checagem do meio, no formato antigo (nome, aliases, frações, fonteC, complexo). */
  var ingredientesDoBalanco = function () {
    return (BioInsight.INGREDIENTES_BALANCO || []).map(function (id) {
      var c = componente(id), o = { nome: c.rotulo, aliases: c.aliases };
      ["C", "N", "P", "S", "K", "Mg"].forEach(function (e) { if (c.elementos && c.elementos[e]) o[e] = c.elementos[e]; });
      if (c.fonteC) o.fonteC = true;
      if (c.complexo) o.complexo = true;
      return o;
    });
  };

  BioInsight.meios = { normalizar: normalizar, componente: componente, conceitoDe: conceitoDe, rotuloDe: rotuloDe, base: base, basesDe: basesDe, padrao: padrao,
    resolver: resolver, analisar: analisar, variaveis: variaveis, efetivo: efetivo, ingredientesDoBalanco: ingredientesDoBalanco };
})();

if (typeof module !== "undefined" && module.exports) module.exports = BioInsight.meios;
