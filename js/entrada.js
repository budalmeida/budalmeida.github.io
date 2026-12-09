/* BioInsight — adaptador de entrada (sem DOM).
   Converte entre os dados da tabela editável e o texto que cada analisar() lê.
   O texto continua sendo a forma oficial do dado: é ele que entra no hash, na trilha e
   no JSON. Os 15 analisar() não foram reescritos.

   dados = { campos: { id: "texto digitado" }, tabelas: { id: { nRep, linhas: [[célula, ...]] } } }
   Cada linha tem as colunas fixas da tabela e, depois delas, as repetições. */

var BioInsight = window.BioInsight || {};

(function () {
  var U = function () { return BioInsight.procUtil; };
  var semAcento = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim(); };

  /* Esquema derivado de colunas/campos antigos, para procedimento sem esquema próprio. */
  var derivar = function (proc) {
    var cols = String(proc.colunas || "valor").split(" — ")[0].split(";").map(function (c, i) { return { id: "c" + i, rotulo: c.trim(), tipo: i === 0 ? "texto" : "numero" }; });
    return { secoes: [{ id: "dados", titulo: "Dados", tabelas: ["dados"], campos: (proc.campos || []).map(function (c) { return c.id; }) }],
      campos: (proc.campos || []).map(function (c) { return { id: c.id, rotulo: c.rotulo, tipo: c.texto ? "texto" : "numero", padrao: c.dica, opcional: true, texto: c.texto }; }),
      tabelas: [{ id: "dados", rotulo: "Dados", colunas: cols, minLinhas: 1 }] };
  };

  var esquema = function (procId) {
    var e = (BioInsight.ENTRADAS || {})[procId];
    if (e) return e;
    var p = BioInsight.PROCEDIMENTOS[procId];
    return p ? (p._esquemaDerivado = p._esquemaDerivado || derivar(p)) : null;
  };
  var tabelaDe = function (esq, id) { return esq.tabelas.filter(function (t) { return t.id === id; })[0]; };
  var donoRep = function (esq, t) { return t.repetivel && t.repetivel.compartilha ? tabelaDe(esq, t.repetivel.compartilha) : t; };
  var defRep = function (esq, t) { return t.repetivel ? donoRep(esq, t).repetivel : null; };
  var nRep = function (esq, t, dados) {
    if (!t.repetivel) return 0;
    var dono = donoRep(esq, t), d = dados.tabelas[dono.id];
    return d && d.nRep ? d.nRep : dono.repetivel.inicial || 1;
  };
  var largura = function (esq, t, dados) { return t.colunas.length + nRep(esq, t, dados); };
  /* Definição da coluna k (fixa ou repetição). */
  var coluna = function (esq, t, k) {
    if (k < t.colunas.length) return t.colunas[k];
    var r = defRep(esq, t);
    return { id: "rep" + (k - t.colunas.length + 1), rotulo: r.abrev + (k - t.colunas.length + 1), tipo: r.tipo, unidade: r.unidade || "", repeticao: true };
  };

  var linhaVazia = function (esq, t, dados, rotulo) {
    var l = []; for (var k = 0; k < largura(esq, t, dados); k++) l.push("");
    if (rotulo !== undefined) l[0] = rotulo;
    return l;
  };

  /* Dados vazios: linhas mínimas, linhas fixas e repetições iniciais. */
  var vazio = function (procId) {
    var esq = esquema(procId), dados = { campos: {}, tabelas: {} };
    esq.campos.forEach(function (c) { dados.campos[c.id] = c.tipo === "escolha" ? (c.padrao || c.opcoes[0]) : ""; });
    esq.tabelas.forEach(function (t) { if (t.repetivel && !t.repetivel.compartilha) dados.tabelas[t.id] = { nRep: t.repetivel.inicial || 1, linhas: [] }; });
    esq.tabelas.forEach(function (t) {
      var d = dados.tabelas[t.id] = dados.tabelas[t.id] || { nRep: 0, linhas: [] };
      if (t.fixas) d.linhas = t.fixas.map(function (fx) { return linhaVazia(esq, t, dados, fx.rotulo); });
      else for (var i = 0; i < Math.max(t.minLinhas || 1, 3); i++) d.linhas.push(linhaVazia(esq, t, dados));
    });
    return dados;
  };

  /* Normaliza o que a pessoa digitou, sem mudar o número: "−5" → "-5", "turvo" → "+", "Indet" → "indet". */
  var normalizarCelula = function (tipo, bruto) {
    var s = String(bruto === undefined || bruto === null ? "" : bruto).trim().replace(/[−–—]/g, "-");
    if (s === "") return "";
    if (tipo === "leitura") {
      var a = semAcento(s);
      return /^(\+|1|sim|s|turvo|cresceu)$/.test(a) ? "+" : /^(-|0|nao|n|limpo|limpido)$/.test(a) ? "-" : s;
    }
    if (tipo === "indet" && /^(indet|und|undetermined|nd|-)$/i.test(s)) return "indet";
    return s;
  };

  /* Problema de uma célula: null, {nivel: "erro"|"aviso", msg}. */
  var checarCelula = function (c, valor) {
    if (valor === "") return c.obrigatorio ? { nivel: "erro", msg: c.rotulo + ": obrigatório" } : null;
    if (c.tipo === "texto") return null;
    if (c.tipo === "leitura") return valor === "+" || valor === "-" ? null : { nivel: "erro", msg: c.rotulo + ": use + (turvo) ou − (límpido)" };
    if (c.tipo === "indet" && valor === "indet") return null;
    var v = U().numero(valor);
    if (isNaN(v)) return { nivel: "erro", msg: c.rotulo + ": \"" + valor + "\" não é número" + (c.tipo === "indet" ? " nem \"indet\"" : "") };
    if (c.tipo === "inteiro" && Math.round(v) !== v) return { nivel: "erro", msg: c.rotulo + ": use número inteiro" };
    if (c.min !== undefined && v < c.min) return { nivel: "erro", msg: c.rotulo + ": abaixo do mínimo (" + c.min + ")" };
    if (c.max !== undefined && v > c.max) return { nivel: "erro", msg: c.rotulo + ": acima do máximo (" + c.max + ")" };
    if (c.faixa && (v < c.faixa[0] || v > c.faixa[1])) return { nivel: "aviso", msg: c.rotulo + ": fora da faixa típica (" + c.faixa[0] + " a " + c.faixa[1] + ")" };
    return null;
  };

  var linhaPreenchida = function (t, l) {
    var ini = t.fixas ? 1 : 0;
    for (var k = ini; k < l.length; k++) if (String(l[k]).trim() !== "") return true;
    return false;
  };

  /* Validação completa: erros e avisos por célula, por linha e da tabela. */
  var validar = function (procId, dados) {
    var esq = esquema(procId), erros = [], avisos = [], celulas = {};
    var marcar = function (tId, i, k, p) { celulas[tId + ":" + i + ":" + k] = p.nivel; (p.nivel === "erro" ? erros : avisos).push({ tabela: tId, linha: i, coluna: k, msg: p.msg }); };
    esq.tabelas.forEach(function (t) {
      var d = dados.tabelas[t.id] || { linhas: [] }, cheias = 0;
      d.linhas.forEach(function (l, i) {
        if (!linhaPreenchida(t, l)) return;
        cheias++;
        for (var k = 0; k < largura(esq, t, dados); k++) {
          var c = coluna(esq, t, k);
          if (c.fixo) continue;
          var p = checarCelula(c, normalizarCelula(c.tipo, l[k]));
          if (p) marcar(t.id, i, k, p);
        }
        (t.regras || []).forEach(function (r) {
          var val = function (id) { var k = t.colunas.map(function (c) { return c.id; }).indexOf(id); var v = U().numero(l[k]); return isNaN(v) ? 0 : v; };
          var idx = function (id) { return t.colunas.map(function (c) { return c.id; }).indexOf(id); };
          if (r.tipo === "menorOuIgual" && val(r.a) > val(r.b)) marcar(t.id, i, idx(r.a), { nivel: "erro", msg: r.msg });
          if (r.tipo === "somaMenorOuIgual" && r.partes.reduce(function (s, p) { return s + val(p); }, 0) > val(r.total)) marcar(t.id, i, idx(r.total), { nivel: "erro", msg: r.msg });
        });
        if (t.fixas && t.fixas[i] && t.fixas[i].esperado) {
          var esp = t.fixas[i].esperado, lidas = l.slice(t.colunas.length).map(function (x) { return normalizarCelula("leitura", x); }).filter(Boolean);
          if (lidas.some(function (x) { return x !== esp; })) avisos.push({ tabela: t.id, linha: i, coluna: -1, msg: t.fixas[i].rotulo + " deveria ser " + (esp === "+" ? "turvo (+)" : "límpido (−)") + ": o ensaio será inválido." });
        }
      });
      if (t.minLinhas && cheias < t.minLinhas) erros.push({ tabela: t.id, linha: -1, coluna: -1, msg: t.rotulo + ": preencha pelo menos " + t.minLinhas + " linha(s) (há " + cheias + ")." });
    });
    esq.campos.forEach(function (c) {
      var v = dados.campos[c.id];
      if (c.tipo === "escolha" || c.tipo === "texto" || v === undefined || v === "") return;
      var p = checarCelula(c, String(v).trim());
      if (p) (p.nivel === "erro" ? erros : avisos).push({ campo: c.id, msg: p.msg });
    });
    return { erros: erros, avisos: avisos, celulas: celulas };
  };

  /* Dados → texto que o analisar() lê. */
  var paraTexto = function (procId, dados) {
    var esq = esquema(procId);
    if (esq.serializar === "csv") {
      var t = esq.tabelas[0], d = dados.tabelas[t.id], cheias = d.linhas.filter(function (l) { return linhaPreenchida(t, l); });
      var usar = t.colunas.map(function (c, k) { return !c.opcional || cheias.some(function (l) { return String(l[k]).trim() !== ""; }); });
      var ids = t.colunas.filter(function (c, k) { return usar[k]; }).map(function (c) { return c.id; });
      return [ids.join(";")].concat(cheias.map(function (l) { return l.filter(function (x, k) { return usar[k]; }).map(function (x) { return normalizarCelula("numero", x); }).join(";"); })).join("\n");
    }
    var saida = [];
    esq.tabelas.forEach(function (t) {
      ((dados.tabelas[t.id] || {}).linhas || []).forEach(function (l) {
        if (!linhaPreenchida(t, l)) return;
        var cel = [];
        for (var k = 0; k < largura(esq, t, dados); k++) cel.push(normalizarCelula(coluna(esq, t, k).tipo, l[k]));
        while (cel.length > 1 && cel[cel.length - 1] === "") cel.pop();
        saida.push(cel.join("; "));
      });
    });
    return saida.join("\n");
  };

  /* Campos → { id: número | texto | null }, como o analisar() espera. */
  var paraCampos = function (procId, dados) {
    var esq = esquema(procId), saida = {};
    esq.campos.forEach(function (c) {
      var bruto = String(dados.campos[c.id] === undefined ? "" : dados.campos[c.id]).trim();
      saida[c.id] = c.texto || c.tipo === "texto" || c.tipo === "escolha" ? bruto : (bruto === "" ? null : U().numero(bruto));
    });
    return saida;
  };

  /* Qual tabela recebe uma linha lida de texto. */
  var destino = function (esq, celulas) {
    var primeira = semAcento(celulas[0]);
    var porRegex = esq.tabelas.filter(function (t) { return t.reconhece && t.reconhece !== "numero" && t.reconhece !== "texto" && new RegExp(t.reconhece).test(primeira); })[0];
    if (porRegex) return porRegex;
    var ehNumero = !isNaN(U().numero(String(celulas[0]).replace(/[−–—]/g, "-")));
    var porTipo = esq.tabelas.filter(function (t) { return t.reconhece === (ehNumero ? "numero" : "texto"); })[0];
    if (porTipo) return porTipo;
    return esq.tabelas.filter(function (t) { return !t.fixas && (!t.reconhece || t.reconhece === "numero" || t.reconhece === "texto"); })[0] || esq.tabelas[0];
  };

  /* Acrescenta linhas de texto (colado do Excel, CSV ou exemplo) aos dados. */
  var acrescentar = function (procId, dados, texto, substituir) {
    var esq = esquema(procId);
    if (substituir) esq.tabelas.forEach(function (t) { var d = dados.tabelas[t.id]; d.linhas = t.fixas ? t.fixas.map(function (fx) { return linhaVazia(esq, t, dados, fx.rotulo); }) : []; });
    var linhas;
    if (esq.serializar === "csv") {
      var csv = BioInsight.lerCsv(texto), t0 = esq.tabelas[0], cab = csv.colunas.map(function (c) { return c.trim(); });
      var temCab = cab.some(function (c) { return isNaN(U().numero(c)); });
      var mapa = t0.colunas.map(function (c) { return temCab ? cab.indexOf(c.id) : t0.colunas.indexOf(c); });
      linhas = (temCab ? csv.linhas : [cab].concat(csv.linhas)).map(function (l) { return mapa.map(function (j) { return j >= 0 && l[j] !== undefined ? l[j] : ""; }); });
      linhas.forEach(function (l) { dados.tabelas[t0.id].linhas.push(l); });
      return dados;
    }
    U().linhas(texto).forEach(function (cel, n) {
      var t = destino(esq, cel), d = dados.tabelas[t.id];
      // cabeçalho do Excel: 1ª linha com texto onde a coluna é numérica
      if (n === 0 && t.reconhece !== "texto" && !t.fixas && t.colunas[0].tipo !== "texto" && isNaN(U().numero(cel[0]))) return;
      if (t.repetivel) {
        var dono = donoRep(esq, t), reps = cel.length - t.colunas.length, dd = dados.tabelas[dono.id];
        if (reps > dd.nRep) {
          var antes = dd.nRep; dd.nRep = Math.min(reps, dono.repetivel.max || 12);
          esq.tabelas.forEach(function (tt) { if (tt.repetivel && donoRep(esq, tt) === dono) dados.tabelas[tt.id].linhas.forEach(function (l) { for (var k = antes; k < dd.nRep; k++) l.push(""); }); });
        }
      }
      var nova = linhaVazia(esq, t, dados);
      for (var k = 0; k < nova.length && k < cel.length; k++) nova[k] = cel[k];
      if (t.fixas) {
        var p = semAcento(cel[0]), alvo = -1;
        t.fixas.forEach(function (fx, i) { if (alvo < 0 && (fx.casa ? p.indexOf(fx.casa) >= 0 : true) && !linhaPreenchida(t, d.linhas[i])) alvo = i; });
        if (alvo < 0) alvo = 0;
        nova[0] = t.fixas[alvo].rotulo;
        d.linhas[alvo] = nova;
      } else {
        // ocupa a primeira linha vazia antes de criar outra
        var vaga = -1; d.linhas.forEach(function (l, i) { if (vaga < 0 && !linhaPreenchida(t, l)) vaga = i; });
        if (vaga >= 0) d.linhas[vaga] = nova; else d.linhas.push(nova);
      }
    });
    return dados;
  };

  var deTexto = function (procId, texto) { return acrescentar(procId, vazio(procId), texto, true); };

  /* Muda o número de repetições de uma tabela (e das que a compartilham). */
  var mudarRepeticoes = function (procId, dados, tabelaId, n) {
    var esq = esquema(procId), dono = donoRep(esq, tabelaDe(esq, tabelaId)), r = dono.repetivel, dd = dados.tabelas[dono.id];
    n = Math.max(r.min || 1, Math.min(r.max || 12, n));
    esq.tabelas.forEach(function (t) {
      if (!t.repetivel || donoRep(esq, t) !== dono) return;
      dados.tabelas[t.id].linhas.forEach(function (l) { var fixas = t.colunas.length; while (l.length < fixas + n) l.push(""); l.length = fixas + n; });
    });
    dd.nRep = n;
    return dados;
  };

  /* Geradores: diluições seriadas e expoentes. */
  var gerar = function (tipo, de, fator, n) {
    var lista = [], v = de;
    for (var i = 0; i < n; i++) { lista.push(tipo === "expoentes" ? String(de - i) : String(Number(v.toPrecision(6))).replace(".", ",")); v = v * fator; }
    return lista;
  };

  BioInsight.entrada = {
    esquema: esquema, vazio: vazio, validar: validar, paraTexto: paraTexto, paraCampos: paraCampos, deTexto: deTexto, acrescentar: acrescentar,
    normalizarCelula: normalizarCelula, mudarRepeticoes: mudarRepeticoes, gerar: gerar, coluna: coluna, largura: largura, nRep: nRep, linhaVazia: linhaVazia,
    linhaPreenchida: linhaPreenchida
  };
})();
