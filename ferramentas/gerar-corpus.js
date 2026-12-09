/* Gera o corpus em Markdown que o graphify lê: um arquivo por procedimento (com os
   POPs do exemplo e os conceitos que cada passo usa), um por conceito, um por
   ficha e um por texto aberto da biblioteca.
   Uso: node ferramentas/gerar-corpus.js   (saída em programa-casa/biblioteca/corpus) */

var fs = require("fs"), path = require("path");
var raiz = path.join(__dirname, "..");
global.window = { BioInsight: {} };
global.document = undefined;
["js/interpretacao.js", "js/cinetica.js", "js/procedimentos.js", "js/procedimentos-2.js", "dados/meios.js", "js/meios.js", "dados/bateladas.js", "dados/organismos.js", "dados/fichas.js", "js/grafo.js"]
  .forEach(function (f) {
    // os arquivos são scripts de navegador: executam no escopo global
    new Function("window", "module", fs.readFileSync(path.join(raiz, f), "utf8"))(global.window, undefined);
  });
var B = global.window.BioInsight;
var saida = path.join(raiz, "programa-casa", "biblioteca", "corpus");
fs.rmSync(saida, { recursive: true, force: true });
["procedimentos", "conceitos", "fichas", "textos"].forEach(function (d) { fs.mkdirSync(path.join(saida, d), { recursive: true }); });
var escrever = function (rel, texto) { fs.writeFileSync(path.join(saida, rel), texto, "utf8"); };
var C = B.CONCEITOS_GRAFO, CAMPOS = B.CAMPOS_GRAFO;
var nomeConceito = function (k) { return C[k] ? C[k][0] : k; };

// procedimentos
Object.keys(B.PROCEDIMENTOS).forEach(function (id) {
  var p = B.PROCEDIMENTOS[id], md = ["# Procedimento: " + p.nome, "", "Família: " + p.familia, "", p.descricao, ""];
  var conceitos = Object.keys(C).filter(function (k) { return C[k][2].indexOf(id) >= 0; });
  md.push("## Conceitos que fundamentam este procedimento", "");
  conceitos.forEach(function (k) { md.push("- " + nomeConceito(k) + " (campo: " + CAMPOS[C[k][1]][0] + ")"); });
  var mats = (B.ORGANISMOS || []).filter(function (o) { return o.procedimentos.indexOf(id) >= 0; });
  if (mats.length) { md.push("", "## Materiais biológicos", ""); mats.forEach(function (o) { md.push("- " + o.nome + " — nível " + o.nivel); }); }
  if (p.analisar) {
    var r = p.analisar(p.exemplo, {}, {});
    if (r.ok) {
      md.push("", "## POPs do operador (exemplo)", "");
      r.decisoes.operador.forEach(function (x) {
        md.push("### " + x.titulo + " (" + x.fase + ")", "", "Por quê: " + x.motivo, "", "Verificar: " + x.verificar, "", "Critério: " + x.criterio,
          "", "Se passa: " + x.sePassa, "", "Se não passa: " + x.seNaoPassa, "");
        if (x.apoio) md.push("Fundamentado por: " + x.apoio.map(nomeConceito).join("; "), "");
      });
      md.push("## Decisão do supervisor (exemplo)", "", r.decisoes.supervisor.recomendacao, "");
      (r.decisoes.supervisor.blocos || []).forEach(function (b) {
        md.push("### " + b.titulo, "", b.texto || (b.itens || []).map(function (i) { return "- " + i; }).join("\n"), "");
        if (b.apoio) md.push("Fundamentado por: " + b.apoio.map(nomeConceito).join("; "), "");
      });
      md.push("## Decisão da direção (exemplo)", "", r.decisoes.direcao.decisao + ". " + r.decisoes.direcao.condicao, "");
    }
  }
  escrever("procedimentos/" + id + ".md", md.join("\n"));
});

// conceitos
Object.keys(C).forEach(function (k) {
  var fichas = (B.FICHAS || []).filter(function (f) { return f.chaves.indexOf(k) >= 0; });
  var md = ["# Conceito: " + C[k][0], "", "Campo do conhecimento: " + CAMPOS[C[k][1]][0], "", "Usado nos procedimentos: " + C[k][2].map(function (p) { return B.PROCEDIMENTOS[p] ? B.PROCEDIMENTOS[p].nome : p; }).join("; "), "", "## Fontes", ""];
  fichas.forEach(function (f) { md.push("- " + f.id + ": " + f.autores + " (" + f.ano + "). " + f.titulo); });
  escrever("conceitos/" + k.replace(/[^a-z0-9]+/gi, "-") + ".md", md.join("\n"));
});

// fichas
(B.FICHAS || []).forEach(function (f) {
  var link = f.doi ? "https://doi.org/" + f.doi : f.url;
  escrever("fichas/" + f.id + ".md", ["---", "source_url: " + link, "author: " + JSON.stringify(f.autores), "---", "",
    "# " + f.id + " — " + f.titulo, "", f.autores + " (" + f.ano + "). " + f.periodico + ".", "",
    "Fundamenta: " + f.chaves.map(nomeConceito).join("; "), "", "Origem: " + (f.origem || "Wiley (texto completo)") + (f.aberto ? ", acesso aberto" : ""), "",
    "## O que sustenta", "", f.sustenta, ""].join("\n"));
});

// textos abertos da biblioteca
var dirTextos = path.join(raiz, "programa-casa", "biblioteca", "textos");
fs.readdirSync(dirTextos).filter(function (n) { return /\.json$/.test(n); }).forEach(function (n) {
  var d = JSON.parse(fs.readFileSync(path.join(dirTextos, n), "utf8")), link = d.doi ? "https://doi.org/" + d.doi : d.url;
  var md = ["---", "source_url: " + link, "author: " + JSON.stringify(d.autores || ""), "---", "", "# " + d.titulo, "", (d.autores || "") + " (" + (d.ano || "s.d.") + "). " + (d.periodico || "") + ". Licença: " + (d.licenca || "—"), ""];
  var secao = null;
  (d.passagens || []).forEach(function (p) { if (p.secao !== secao) { md.push("## " + p.secao, ""); secao = p.secao; } md.push(p.texto, ""); });
  escrever("textos/" + n.replace(/\.json$/, ".md"), md.join("\n"));
});

var conta = function (d) { return fs.readdirSync(path.join(saida, d)).length; };
console.log("corpus:", { procedimentos: conta("procedimentos"), conceitos: conta("conceitos"), fichas: conta("fichas"), textos: conta("textos") });
