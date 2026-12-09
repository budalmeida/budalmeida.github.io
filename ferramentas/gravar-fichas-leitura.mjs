// BioInsight — confere e grava no banco as fichas de leitura de livros com direito autoral.
//
// Uso:
//   node ferramentas/gravar-fichas-leitura.mjs --conferir   só confere as fichas: não usa rede nem chave
//   node ferramentas/gravar-fichas-leitura.mjs --gravar     confere e, sem nenhum erro, grava no Supabase
//   (opcional) --pasta <caminho>                            outra pasta de fichas (o padrão é a privada)
//
// As fichas ficam em programa-casa/biblioteca/leitura-privada/ (FORA do git), uma por arquivo .json.
// Arquivos que começam com "_" são ignorados. Formato de cada ficha:
//   {
//     "livro": { "titulo": "...", "edicao": "7ª", "isbn": "978...", "autores": "Sobrenome, Nome; ...", "ano": 2021,
//                "chave": "livro:..." (opcional: sem ela, sai de autor, título e edição) },
//     "capitulo": "Cap. 5 — ...",
//     "paginas": "95" ou "114-116" ou "95, 114-116",
//     "chaves": ["planta.desinfestacao", ...],       // conceitos de dados/conceitos.js ou de js/grafo.js
//     "resumo_proprio": "o que o trecho mostra, com palavras nossas",
//     "fatos": [{ "grandeza": "...", "valor": 1, "unidade": "%", "condicao": "...", "pagina": 95 }],
//     "citacao": "literal, de 4 a 15 palavras",
//     "autor_ficha": "..." (opcional)
//   }
//
// Grava, com a chave de serviço de programa-casa/.env (lida como no programa de casa, nunca mostrada):
//   - o livro em fontes (nivel livro_classico, chave "livro:..."). Se o livro já estiver no banco
//     (mesma chave, mesmo ISBN numa ficha ou mesmo título e ano), reaproveita a linha e só soma
//     chaves e procedimentos;
//   - cada ficha em fichas_leitura. A ficha que já existe para o mesmo livro e as mesmas páginas é
//     atualizada; as outras entram com id fixo (tirado do livro e das páginas). Rodar de novo não duplica.

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join, resolve, relative } from "node:path";
import { MAX_PALAVRAS_LIVRO } from "../supabase/functions/_shared/validar.js";
import { contarPalavras, semelhancaTitulo } from "../supabase/functions/_shared/verificar.js";
import { criarBanco, lista } from "../supabase/functions/_shared/banco.js";
import { carregarEnv } from "../programa-casa/ambiente.js";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
export const PASTA_PADRAO = join(raiz, "programa-casa", "biblioteca", "leitura-privada");
export const AUTOR_PADRAO = "Claude (leitura na Minha Biblioteca, conta do Matheus)";
// procedimentos da apresentação: o resumo mostra quais chaves deles as fichas cobrem
export const PROCS_QUARTA = ["desinfestacao", "micropropagacao", "etanol", "cim"];
const CAMPOS = ["livro", "capitulo", "paginas", "chaves", "resumo_proprio", "fatos", "citacao", "autor_ficha"];
const CAMPOS_LIVRO = ["titulo", "edicao", "isbn", "autores", "ano", "chave", "doi", "url"];
const CAMPOS_FATO = ["grandeza", "valor", "unidade", "condicao", "pagina"];

const texto = (s) => (typeof s === "string" ? s.normalize("NFC").replace(/\s+/g, " ").trim() : "");
const soDigitos = (isbn) => String(isbn || "").replace(/[\s-]/g, "").toUpperCase();
const unir = (...listas) => [...new Set(listas.flat().filter(Boolean))].sort();

/* ---------- catálogo de conceitos (o mesmo do app) ---------- */
export function catalogo() {
  const B = createRequire(import.meta.url)("./carregar.js")();
  const grafo = B.CONCEITOS_GRAFO || {};
  const chaves = new Set([...Object.keys(grafo), ...Object.keys(B.CONCEITOS_TEXTO || {}), ...Object.keys(B.CONCEITOS || {})]);
  const procsDe = (k) => (grafo[k] && Array.isArray(grafo[k][2]) ? grafo[k][2] : (B.CONCEITOS_TEXTO || {})[k] && B.CONCEITOS_TEXTO[k].procs) || [];
  return { chaves, procsDe };
}

/* ---------- regras de uma ficha ---------- */
export function isbnValido(isbn) {
  const s = soDigitos(isbn);
  if (/^97[89]\d{10}$/.test(s)) {
    let t = 0;
    for (let i = 0; i < 12; i++) t += Number(s[i]) * (i % 2 ? 3 : 1);
    return (10 - (t % 10)) % 10 === Number(s[12]);
  }
  if (/^\d{9}[\dX]$/.test(s)) {
    let t = 0;
    for (let i = 0; i < 10; i++) t += (s[i] === "X" ? 10 : Number(s[i])) * (10 - i);
    return t % 11 === 0;
  }
  return false;
}

/* "95, 114–116" -> [[95, 95], [114, 116]]; fora do formato -> null */
export function intervalos(paginas) {
  const s = String(paginas ?? "").replace(/[–—]/g, "-").trim();
  if (!/^\d{1,4}(\s*-\s*\d{1,4})?(\s*,\s*\d{1,4}(\s*-\s*\d{1,4})?)*$/.test(s)) return null;
  const r = s.split(",").map((p) => { const [a, b] = p.split("-").map((x) => Number(x.trim())); return [a, b ?? a]; });
  return r.every(([a, b]) => a >= 1 && b >= a) ? r : null;
}
export const normPaginas = (p) => String(p ?? "").replace(/[–—]/g, "-").replace(/\s+/g, "").trim();

const slug = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const VAZIAS = new Set(["de", "da", "do", "das", "dos", "e", "a", "o", "os", "as", "em", "um", "uma", "para", "the", "of", "and", "in", "to", "for"]);
/* "livro:<sobrenome do 1º autor>-<até 3 palavras do título>-<edição>ed", ou a chave dada na ficha */
export function chaveLivro(livro) {
  if (livro.chave) return livro.chave;
  const primeiro = String(livro.autores || "").split(";")[0].trim();
  const sobrenome = primeiro.includes(",") ? primeiro.split(",")[0] : primeiro.split(/\s+/).pop();
  const titulo = slug(livro.titulo).split("-").filter((w) => w && !VAZIAS.has(w)).slice(0, 3).join("-");
  const ed = String(livro.edicao || "").match(/\d+/);
  return "livro:" + [slug(sobrenome), titulo, ed ? ed[0] + "ed" : ""].filter(Boolean).join("-");
}

/* Confere uma ficha. conhecidas: Set das chaves de conceito do app. Devolve { erros, avisos }. */
export function conferirFicha(f, conhecidas) {
  const erros = [], avisos = [];
  if (!f || typeof f !== "object" || Array.isArray(f)) return { erros: ["a ficha não é um objeto JSON"], avisos };
  Object.keys(f).filter((k) => !CAMPOS.includes(k)).forEach((k) => avisos.push("campo desconhecido ignorado: " + k));
  const L = f.livro && typeof f.livro === "object" ? f.livro : {};
  if (!f.livro) erros.push("falta o livro");
  Object.keys(L).filter((k) => !CAMPOS_LIVRO.includes(k)).forEach((k) => avisos.push("campo desconhecido em livro: " + k));
  if (!texto(L.titulo)) erros.push("livro.titulo ausente");
  if (!texto(L.autores)) erros.push("livro.autores ausente");
  if (!texto(L.edicao)) erros.push("livro.edicao ausente");
  if (!Number.isInteger(L.ano) || L.ano < 1900 || L.ano > 2100) erros.push("livro.ano deve ser um ano (número), ex.: 2021");
  if (L.isbn && !isbnValido(L.isbn)) erros.push("livro.isbn inválido (dígito verificador não confere): " + L.isbn);
  if (!L.isbn) avisos.push("livro sem ISBN");
  if (L.chave !== undefined && !/^livro:[a-z0-9][a-z0-9.-]{2,80}$/.test(String(L.chave))) erros.push("livro.chave deve ser livro:letras-numeros-e-hifens");

  if (!texto(f.capitulo)) erros.push("capitulo ausente");
  const pgs = intervalos(f.paginas);
  if (!pgs) erros.push("paginas ausente ou fora do formato (ex.: \"95\", \"114-116\", \"95, 114-116\")");

  const chaves = Array.isArray(f.chaves) ? f.chaves : [];
  if (!chaves.length) erros.push("chaves: pelo menos uma chave de conceito");
  chaves.forEach((k) => { if (!conhecidas.has(k)) erros.push("chave de conceito desconhecida: " + k); });
  if (new Set(chaves).size !== chaves.length) avisos.push("chaves repetidas");

  const resumo = texto(f.resumo_proprio);
  if (resumo.length < 80) erros.push("resumo_proprio ausente ou curto demais (mínimo 80 caracteres)");
  if (resumo.length > 1500) erros.push("resumo_proprio longo demais (máximo 1500 caracteres): resuma, não transcreva");
  // nada de trecho longo do livro entre aspas dentro do resumo
  for (const m of resumo.matchAll(/["“”«»]([^"“”«»]+)["“”«»]/g)) {
    if (contarPalavras(m[1]) > MAX_PALAVRAS_LIVRO) erros.push("resumo_proprio tem trecho entre aspas com mais de " + MAX_PALAVRAS_LIVRO + " palavras: escreva com palavras nossas");
  }

  const fatos = f.fatos === undefined ? [] : f.fatos;
  if (!Array.isArray(fatos)) erros.push("fatos deve ser uma lista");
  else {
    if (!fatos.length) avisos.push("ficha sem fatos (grandeza, valor, unidade, condição, página)");
    fatos.forEach((x, i) => {
      const n = "fatos[" + i + "]";
      if (!x || typeof x !== "object") { erros.push(n + " não é um objeto"); return; }
      Object.keys(x).filter((k) => !CAMPOS_FATO.includes(k)).forEach((k) => avisos.push(n + ": campo desconhecido " + k));
      if (!texto(x.grandeza)) erros.push(n + ".grandeza ausente");
      if (x.valor === undefined || x.valor === null || x.valor === "") erros.push(n + ".valor ausente");
      const p = intervalos(x.pagina);
      if (!p || p.length !== 1 || p[0][0] !== p[0][1]) erros.push(n + ".pagina ausente ou inválida (uma página, ex.: 95)");
      else if (pgs && !pgs.some(([a, b]) => p[0][0] >= a && p[0][0] <= b)) erros.push(n + ".pagina " + p[0][0] + " fora das páginas da ficha (" + f.paginas + ")");
    });
  }

  if (f.citacao === undefined || f.citacao === null || f.citacao === "") avisos.push("sem citação: o juiz não poderá mostrar trecho literal desta ficha");
  else {
    const n = contarPalavras(String(f.citacao).trim());
    if (typeof f.citacao !== "string") erros.push("citacao deve ser texto");
    else if (n > MAX_PALAVRAS_LIVRO) erros.push("citacao com " + n + " palavras (máximo " + MAX_PALAVRAS_LIVRO + ")");
    else if (n < 4) avisos.push("citacao com menos de 4 palavras: o juiz não consegue conferir trecho tão curto");
    if (texto(f.citacao) && resumo.includes(texto(f.citacao))) avisos.push("o resumo_proprio repete a citação: o resumo deve ter palavras nossas");
  }
  if (f.autor_ficha !== undefined && !texto(f.autor_ficha)) erros.push("autor_ficha vazio");
  return { erros, avisos };
}

/* Confere todas as fichas e as agrupa por livro.
   entradas: [{ arquivo, ficha }] ou [{ arquivo, erro }] (JSON que não abriu). */
export function conferirLote(entradas, conhecidas) {
  const erros = [], avisos = [], porLivro = new Map(), identidades = new Map();
  for (const e of entradas) {
    if (e.erro) { erros.push({ arquivo: e.arquivo, msg: e.erro }); continue; }
    const r = conferirFicha(e.ficha, conhecidas);
    r.erros.forEach((msg) => erros.push({ arquivo: e.arquivo, msg }));
    r.avisos.forEach((msg) => avisos.push({ arquivo: e.arquivo, msg }));
    if (r.erros.length) continue;
    const livro = { ...e.ficha.livro, titulo: texto(e.ficha.livro.titulo), autores: texto(e.ficha.livro.autores), edicao: texto(e.ficha.livro.edicao) };
    const chave = chaveLivro(livro);
    const id = chave + "|" + normPaginas(e.ficha.paginas);
    if (identidades.has(id)) { erros.push({ arquivo: e.arquivo, msg: "mesmo livro e mesmas páginas de " + identidades.get(id) + ": junte as duas fichas ou separe as páginas" }); continue; }
    identidades.set(id, e.arquivo);
    const grupo = porLivro.get(chave);
    if (!grupo) porLivro.set(chave, { chave, livro, fichas: [e] });
    else {
      const a = grupo.livro;
      const difere = ["titulo", "edicao", "autores", "ano"].filter((k) => String(a[k]) !== String(livro[k]))
        .concat(a.isbn && livro.isbn && soDigitos(a.isbn) !== soDigitos(livro.isbn) ? ["isbn"] : []);
      if (difere.length) erros.push({ arquivo: e.arquivo, msg: "o livro " + chave + " aparece com dados diferentes (" + difere.join(", ") + ") em " + grupo.fichas[0].arquivo });
      else { grupo.fichas.push(e); if (!a.isbn && livro.isbn) a.isbn = livro.isbn; }
    }
  }
  return { livros: [...porLivro.values()], erros, avisos, total: entradas.length };
}

/* ---------- gravação ---------- */
export function uuidDe(s) {
  const h = createHash("sha256").update("bioinsight|ficha|" + s).digest("hex");
  return h.slice(0, 8) + "-" + h.slice(8, 12) + "-5" + h.slice(13, 16) + "-" + ((parseInt(h[16], 16) & 3) | 8).toString(16) + h.slice(17, 20) + "-" + h.slice(20, 32);
}

export function linhaFicha(f, fonteId, autorPadrao = AUTOR_PADRAO) {
  return {
    fonte_id: fonteId,
    edicao: texto(f.livro.edicao) || null,
    isbn: f.livro.isbn ? soDigitos(f.livro.isbn) : null,
    capitulo: texto(f.capitulo),
    paginas: normPaginas(f.paginas),
    chaves: unir(f.chaves),
    resumo_proprio: texto(f.resumo_proprio),
    fatos: (f.fatos || []).map((x) => ({ grandeza: texto(x.grandeza), valor: typeof x.valor === "number" ? x.valor : texto(String(x.valor)), unidade: texto(x.unidade || ""), condicao: texto(x.condicao || ""), pagina: Number(intervalos(x.pagina)[0][0]) })),
    citacao: texto(f.citacao) || null,
    autor_ficha: texto(f.autor_ficha) || autorPadrao
  };
}

/* O livro já está no banco? Pela chave; senão pelo ISBN de uma ficha já gravada; senão pelo título e ano. */
async function acharLivro(banco, grupo) {
  const [porChave] = (await banco.selecionar("fontes", "chave_externa=eq." + encodeURIComponent(grupo.chave) + "&select=*")) || [];
  if (porChave) return porChave;
  const isbns = unir(grupo.fichas.map((e) => e.ficha.livro.isbn).filter(Boolean).flatMap((i) => [String(i), soDigitos(i)]));
  if (isbns.length) {
    const [ficha] = (await banco.selecionar("fichas_leitura", "isbn=in." + lista(isbns) + "&select=fonte_id&limit=1")) || [];
    if (ficha) {
      const [f] = (await banco.selecionar("fontes", "id=eq." + ficha.fonte_id + "&select=*")) || [];
      if (f) return f;
    }
  }
  const livros = (await banco.selecionar("fontes", "nivel=eq.livro_classico&select=*")) || [];
  return livros.find((f) => semelhancaTitulo(f.titulo, grupo.livro.titulo) >= 0.6 && (!f.ano || Math.abs(f.ano - grupo.livro.ano) <= 1)) || null;
}

/* Grava os livros e as fichas. banco = criarBanco(...) (ou o banco falso dos testes). */
export async function gravarLote(banco, livros, { procsDe = () => [], autorPadrao = AUTOR_PADRAO, log = () => {}, agora = () => new Date().toISOString() } = {}) {
  const r = { livrosNovos: 0, livrosReaproveitados: 0, fichasNovas: 0, fichasAtualizadas: 0, porLivro: [] };
  for (const g of livros) {
    const chaves = unir(g.fichas.flatMap((e) => e.ficha.chaves));
    const procs = unir(chaves.flatMap((k) => procsDe(k)));
    let fonte = await acharLivro(banco, g);
    if (fonte) {
      fonte = (await banco.atualizar("fontes", "id=eq." + fonte.id, { chaves: unir(fonte.chaves || [], chaves), procedimentos: unir(fonte.procedimentos || [], procs), atualizado_em: agora() }))[0] || fonte;
      r.livrosReaproveitados++;
    } else {
      [fonte] = await banco.gravar("fontes", [{
        chave_externa: g.chave, nivel: "livro_classico", titulo: g.livro.titulo, autores: g.livro.autores, ano: g.livro.ano,
        doi: g.livro.doi || null, url: g.livro.url || null, licenca: null, texto_aberto: false, procedimentos: procs, chaves
      }], "chave_externa");
      r.livrosNovos++;
    }
    const ja = (await banco.selecionar("fichas_leitura", "fonte_id=eq." + fonte.id + "&select=id,paginas")) || [];
    const porPaginas = new Map(ja.map((x) => [normPaginas(x.paginas), x.id]));
    let novas = 0, atualizadas = 0;
    for (const e of g.fichas) {
      const linha = linhaFicha(e.ficha, fonte.id, autorPadrao);
      const id = porPaginas.get(linha.paginas);
      if (id) { await banco.atualizar("fichas_leitura", "id=eq." + id, linha); atualizadas++; }
      else { await banco.gravar("fichas_leitura", [{ id: uuidDe(fonte.chave_externa + "|" + linha.paginas), ...linha }], "id"); novas++; }
    }
    r.fichasNovas += novas; r.fichasAtualizadas += atualizadas;
    r.porLivro.push({ chave: fonte.chave_externa, titulo: g.livro.titulo, novas, atualizadas, noBancoSoLa: Math.max(0, ja.length - atualizadas) });
    log("  " + fonte.chave_externa + ": " + novas + " ficha(s) nova(s), " + atualizadas + " atualizada(s)");
  }
  return r;
}

/* ---------- leitura da pasta e resumo ---------- */
export function lerPasta(pasta) {
  return readdirSync(pasta).filter((n) => n.toLowerCase().endsWith(".json") && !n.startsWith("_")).sort().map((arquivo) => {
    try { return { arquivo, ficha: JSON.parse(readFileSync(join(pasta, arquivo), "utf8").replace(/^﻿/, "")) }; }
    catch (e) { return { arquivo, erro: "JSON inválido: " + e.message }; }
  });
}

/* Quais chaves de conceito dos procedimentos de quarta as fichas cobrem. */
export function cobertura(livros, procsDe, procs = PROCS_QUARTA) {
  const chaves = unir(livros.flatMap((g) => g.fichas.flatMap((e) => e.ficha.chaves)));
  return Object.fromEntries(procs.map((p) => [p, chaves.filter((k) => procsDe(k).includes(p))]));
}

const pastaIgnorada = () => {
  const linhas = readFileSync(join(raiz, ".gitignore"), "utf8").split(/\r?\n/).map((l) => l.trim().replace(/^\//, ""));
  return linhas.includes("programa-casa/biblioteca/leitura-privada/") || linhas.includes("programa-casa/biblioteca/leitura-privada");
};

async function principal() {
  const args = process.argv.slice(2);
  const gravar = args.includes("--gravar");
  const iPasta = args.indexOf("--pasta");
  const pasta = iPasta >= 0 && args[iPasta + 1] ? resolve(args[iPasta + 1]) : PASTA_PADRAO;
  const nome = relative(raiz, pasta) || pasta;
  if (resolve(pasta) === resolve(PASTA_PADRAO) && !pastaIgnorada()) {
    console.error("A pasta " + nome + " precisa estar no .gitignore antes de guardar fichas nela.");
    process.exitCode = 1; return;
  }
  if (!existsSync(pasta)) { console.error("Pasta das fichas não encontrada: " + nome); process.exitCode = 1; return; }
  const cat = catalogo();
  const lote = conferirLote(lerPasta(pasta), cat.chaves);
  const fichas = lote.livros.reduce((s, g) => s + g.fichas.length, 0);
  console.log("Fichas em " + nome + ": " + lote.total + " arquivo(s); " + fichas + " ficha(s) válida(s) de " + lote.livros.length + " livro(s).");
  lote.livros.forEach((g) => console.log("  " + g.chave + " — " + g.livro.titulo + " (" + g.livro.edicao + " ed., " + g.livro.ano + "): " + g.fichas.length + " ficha(s), p. " + g.fichas.map((e) => normPaginas(e.ficha.paginas)).join("; ")));
  const cob = cobertura(lote.livros, cat.procsDe);
  console.log("Chaves cobertas nos procedimentos de quarta:");
  Object.entries(cob).forEach(([p, ks]) => console.log("  " + p + " (" + ks.length + "): " + (ks.join(", ") || "nenhuma")));
  if (lote.avisos.length) { console.log("Avisos (" + lote.avisos.length + "):"); lote.avisos.forEach((a) => console.log("  " + a.arquivo + ": " + a.msg)); }
  if (lote.erros.length) {
    console.log("ERROS (" + lote.erros.length + "):"); lote.erros.forEach((a) => console.log("  " + a.arquivo + ": " + a.msg));
    console.log("Corrija os erros: nada foi gravado.");
    process.exitCode = 1; return;
  }
  if (!gravar) { console.log("Conferidas, sem erros. Nada foi gravado (para gravar no Supabase: --gravar)."); return; }
  if (!fichas) { console.log("Nenhuma ficha para gravar."); return; }

  carregarEnv();
  const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, ""), chave = process.env.SUPABASE_SERVICE_KEY || "";
  if (!url || !chave) { console.error("Faltam SUPABASE_URL ou SUPABASE_SERVICE_KEY em programa-casa/.env."); process.exitCode = 1; return; }
  console.log("Gravando no Supabase com a chave de serviço...");
  const r = await gravarLote(criarBanco(fetch, url, chave), lote.livros, { procsDe: cat.procsDe, log: console.log });
  console.log("Pronto: " + r.livrosNovos + " livro(s) novo(s), " + r.livrosReaproveitados + " já no banco; " + r.fichasNovas + " ficha(s) nova(s), " + r.fichasAtualizadas + " atualizada(s).");
  r.porLivro.filter((x) => x.noBancoSoLa).forEach((x) => console.log("  " + x.chave + ": " + x.noBancoSoLa + " ficha(s) que estão só no banco foram mantidas."));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  principal().catch((e) => { console.error("Falhou: " + e.message); process.exitCode = 1; });
}
