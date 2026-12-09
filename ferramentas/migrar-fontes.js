/* Gera o SQL que leva a biblioteca local para o Supabase (tabelas fontes e passagens).
   Uso: node ferramentas/migrar-fontes.js
   Saída: supabase/semente/01-fontes.sql e 02-passagens-N.sql (em partes, para o SQL Editor).
   Rodar no SQL Editor DEPOIS de supabase/esquema-juiz.sql. Pode rodar de novo: atualiza sem duplicar.
   Nenhuma chave é usada aqui: o SQL é colado por você no painel.

   Só textos com licença aberta (Creative Commons ou domínio público) viram passagens. */
var fs = require("fs"), path = require("path");
var carregar = require("./carregar");
var raiz = carregar.raiz, saida = path.join(raiz, "supabase", "semente");
var B = carregar(["dados/fichas.js"]);

var q = function (v) { return v === null || v === undefined || v === "" ? "null" : "'" + String(v).replace(/'/g, "''") + "'"; };
var arr = function (a) { return a && a.length ? "array[" + a.map(q).join(",") + "]::text[]" : "'{}'::text[]"; };
var js = function (o) { return o ? q(JSON.stringify(o)) + "::jsonb" : "null"; };
var abertaLic = function (l) { return /creative commons|^cc[ -]|cc by|public domain|domínio público/i.test(String(l || "")); };
var nivelDe = function (f) { return /libretexts|openstax/i.test(String(f.url || "") + " " + String(f.periodico || "")) ? "livro_aberto" : "artigo"; };

var linhasFontes = B.FICHAS.map(function (f) {
  return "(" + [q(f.id), q(nivelDe(f)), q(f.titulo), q(f.autores), f.ano ? Number(f.ano) : "null", q(f.periodico), q(f.doi ? f.doi.toLowerCase() : null), q(f.pmid), q(f.pmcid),
    q(f.url || (f.doi ? "https://doi.org/" + f.doi : null)), "null", f.aberto ? "true" : "false", "null", arr([f.procedimento]), arr(f.chaves), q(f.sustenta), js(f.contexto || null)].join(", ") + ")";
});

// textos abertos guardados pelo programa de casa
var dirTextos = path.join(raiz, "programa-casa", "biblioteca", "textos");
var textos = fs.existsSync(dirTextos) ? fs.readdirSync(dirTextos).filter(function (n) { return /\.json$/.test(n); }).map(function (n) { return JSON.parse(fs.readFileSync(path.join(dirTextos, n), "utf8")); }) : [];
var porDoi = {};
B.FICHAS.forEach(function (f) { if (f.doi) porDoi[f.doi.toLowerCase()] = f.id; });
var abertos = textos.filter(function (t) { return abertaLic(t.licenca) && t.passagens && t.passagens.length; });
abertos.forEach(function (t) {
  t.chave = t.doi && porDoi[t.doi.toLowerCase()] ? porDoi[t.doi.toLowerCase()] : "texto:" + t.id;
  if (t.chave.indexOf("texto:") === 0) {
    linhasFontes.push("(" + [q(t.chave), q(t.tipo === "artigo" ? "artigo" : "livro_aberto"), q(t.titulo), q(Array.isArray(t.autores) ? t.autores.join("; ") : t.autores), t.ano ? Number(t.ano) : "null", q(t.periodico),
      q(t.doi ? t.doi.toLowerCase() : null), "null", "null", q(t.url), q(t.licenca), "true", "null", "'{}'::text[]", "'{}'::text[]", "null", "null"].join(", ") + ")");
  }
});

if (!fs.existsSync(saida)) fs.mkdirSync(saida, { recursive: true });
// apaga só os arquivos que este programa gera (o projeto-demo.sql é do gerar-demo.mjs)
fs.readdirSync(saida).filter(function (n) { return /^0[12]-.*\.sql$/.test(n); }).forEach(function (n) { fs.unlinkSync(path.join(saida, n)); });

var cabecalho = "-- Gerado por ferramentas/migrar-fontes.js em " + new Date().toISOString() + ". Não editar à mão.\n";
fs.writeFileSync(path.join(saida, "01-fontes.sql"), cabecalho +
  "-- " + linhasFontes.length + " fontes: as fichas da biblioteca local (status semente) e os textos abertos guardados.\n" +
  "insert into public.fontes (chave_externa, nivel, titulo, autores, ano, periodico, doi, pmid, pmcid, url, licenca, texto_aberto, resumo, procedimentos, chaves, sustenta, contexto)\nvalues\n" +
  linhasFontes.join(",\n") + "\n" +
  "on conflict (chave_externa) do update set nivel = excluded.nivel, titulo = excluded.titulo, autores = excluded.autores, ano = excluded.ano, periodico = excluded.periodico,\n" +
  "  doi = excluded.doi, pmid = excluded.pmid, pmcid = excluded.pmcid, url = excluded.url, licenca = coalesce(excluded.licenca, public.fontes.licenca),\n" +
  "  texto_aberto = excluded.texto_aberto or public.fontes.texto_aberto, procedimentos = excluded.procedimentos, chaves = excluded.chaves,\n" +
  "  sustenta = excluded.sustenta, contexto = excluded.contexto, atualizado_em = now();\n" +
  "-- a licença dos textos abertos também vale para a ficha que aponta para o mesmo DOI\n" +
  abertos.filter(function (t) { return t.chave.indexOf("texto:") !== 0; }).map(function (t) {
    return "update public.fontes set licenca = " + q(t.licenca) + ", texto_aberto = true where chave_externa = " + q(t.chave) + ";";
  }).join("\n") + "\n", "utf8");

// passagens em partes de ~350 KB
var partes = [], atual = [], tamanho = 0, total = 0;
abertos.forEach(function (t) {
  t.passagens.forEach(function (p, i) {
    var linha = "((select id from public.fontes where chave_externa = " + q(t.chave) + "), " + q(p.secao || "") + ", " + i + ", " + q(String(p.texto).slice(0, 4000)) + ")";
    atual.push(linha); tamanho += linha.length; total++;
    if (tamanho > 350000) { partes.push(atual); atual = []; tamanho = 0; }
  });
});
if (atual.length) partes.push(atual);
partes.forEach(function (linhas, k) {
  fs.writeFileSync(path.join(saida, "02-passagens-" + (k + 1) + ".sql"), cabecalho +
    "-- parte " + (k + 1) + " de " + partes.length + ": trechos de textos com licença aberta (CC ou domínio público).\n" +
    "insert into public.passagens (fonte_id, secao, ordem, texto)\nvalues\n" + linhas.join(",\n") + "\n" +
    "on conflict (fonte_id, ordem) do update set secao = excluded.secao, texto = excluded.texto;\n", "utf8");
});
console.log("fontes:", linhasFontes.length, "| textos abertos:", abertos.length, "de", textos.length, "| passagens:", total, "em", partes.length, "arquivo(s) | pasta:", path.relative(raiz, saida));
