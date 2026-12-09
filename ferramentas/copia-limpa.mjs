// BioInsight — cópia limpa do app para publicar (GitHub Pages).
//
// Uso:  node ferramentas/copia-limpa.mjs [pasta-destino]      (padrão: ../bioinsight-publicar)
//
// Copia só o app e o código. Ficam de fora:
//   - segredos (.env de qualquer pasta; .env.exemplo vai, porque não tem chave);
//   - configuração local (.claude), caches (graphify-out, node_modules);
//   - textos completos guardados (programa-casa/biblioteca, supabase/semente/02-passagens-*);
//   - documentos internos (docs, PLANO.md) e arquivos .zip, .key e .docx.
// Depois procura chaves secretas no que copiou; se achar alguma, apaga a cópia e avisa.
// A pasta de destino é o clone do site (budalmeida/budalmeida.github.io): o .git dela fica.

import { cpSync, rmSync, existsSync, readdirSync, statSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join, resolve, relative, sep, extname } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const MARCA = ".copia-limpa-bioinsight";

// .gitignore e AGENTS.md não vão: são do repositório privado (que guarda o .env); a cópia ganha um .gitignore próprio
export const INCLUIR = ["index.html", "README.md", "css", "js", "dados", "img", "testes", "ferramentas", "supabase", "programa-casa"];

/* rel: caminho relativo à raiz, com "/" */
export function entra(rel) {
  const partes = rel.split("/"), nome = partes[partes.length - 1];
  if (!INCLUIR.includes(partes[0])) return false;
  if (/^\.env($|\.)/.test(nome) && nome !== ".env.exemplo") return false;
  if (partes.some((p) => [".claude", "graphify-out", "node_modules", ".git", ".temp"].includes(p))) return false;
  if (rel.startsWith("programa-casa/biblioteca")) return false;
  if (/^supabase\/semente\/02-passagens/.test(rel)) return false;
  if ([".zip", ".key", ".docx", ".pem"].includes(extname(nome).toLowerCase())) return false;
  return true;
}

export const SEGREDOS = [
  [/sk-or-v1-[0-9a-f]{20,}/i, "chave do OpenRouter"],
  [/AIza[0-9A-Za-z_-]{30,}/, "chave do Google (Gemini)"],
  [/sb_secret_[0-9A-Za-z_-]{10,}/, "chave secreta do Supabase"],
  [/sk-ant-[0-9A-Za-z_-]{20,}/, "chave da Anthropic"],
  [/eyJhbGciOi[0-9A-Za-z_-]{10,}\.[0-9A-Za-z_-]{20,}\.[0-9A-Za-z_-]{10,}/, "token JWT (pode ser a service_role)"]
];
export function segredosEm(texto) {
  return SEGREDOS.filter(([re]) => re.test(texto)).map(([, nome]) => nome);
}

/* Lista os arquivos que entram, sem copiar (e sem abrir nada que fique de fora). */
export function arquivosQueEntram(base = raiz) {
  const lista = [];
  const andar = (dir) => {
    for (const nome of readdirSync(dir)) {
      const abs = join(dir, nome), rel = relative(base, abs).split(sep).join("/");
      const st = statSync(abs);
      if (st.isDirectory()) {
        // pasta inteira de fora: nem entra
        if (!entra(rel + "/x")) continue;
        andar(abs);
      } else if (entra(rel)) lista.push(rel);
    }
  };
  andar(base);
  return lista;
}

export function conferir(base, lista) {
  const achados = [];
  for (const rel of lista) {
    if (statSync(join(base, rel)).size > 5e6) continue;
    const s = segredosEm(readFileSync(join(base, rel), "utf8"));
    if (s.length) achados.push(rel + ": " + s.join(", "));
  }
  return achados;
}

/* Apaga a cópia anterior, menos o .git: a pasta é o repositório do site (budalmeida.github.io) e
   o histórico dele fica; depois é só git add -A, commit e push lá. */
export function limparDestino(destino) {
  for (const nome of readdirSync(destino)) if (nome !== ".git") rmSync(join(destino, nome), { recursive: true, force: true });
}

function principal() {
  const destino = resolve(process.argv[2] || join(raiz, "..", "bioinsight-publicar"));
  if (destino === raiz || destino.startsWith(raiz + sep)) throw new Error("o destino não pode ficar dentro do projeto");
  if (existsSync(destino)) {
    if (!existsSync(join(destino, MARCA))) throw new Error(destino + " já existe e não é uma cópia limpa feita por este programa; escolha outra pasta");
    limparDestino(destino);
  }
  const lista = arquivosQueEntram();
  // confere antes de copiar: se houver segredo, nada sai do projeto
  const achados = conferir(raiz, lista);
  if (achados.length) throw new Error("chave secreta encontrada, nada foi copiado:\n  " + achados.join("\n  "));
  mkdirSync(destino, { recursive: true });
  for (const rel of lista) {
    mkdirSync(dirname(join(destino, rel)), { recursive: true });
    cpSync(join(raiz, rel), join(destino, rel));
  }
  writeFileSync(join(destino, ".nojekyll"), ""); // GitHub Pages: servir os arquivos como estão
  writeFileSync(join(destino, ".gitignore"), "# cópia pública: nenhum segredo entra\n.env\n.env.*\n!.env.exemplo\n*.key\n*.pem\nnode_modules/\n");
  writeFileSync(join(destino, MARCA), "Cópia limpa gerada por ferramentas/copia-limpa.mjs em " + new Date().toISOString() + "\n");
  // confere de novo no destino
  const depois = conferir(destino, lista);
  if (depois.length) { limparDestino(destino); throw new Error("chave secreta na cópia (apagada; não faça commit no site):\n  " + depois.join("\n  ")); }
  const bytes = lista.reduce((t, rel) => t + statSync(join(destino, rel)).size, 0);
  console.log("Cópia limpa em " + destino + ": " + lista.length + " arquivos, " + (bytes / 1e6).toFixed(1) + " MB, nenhuma chave secreta.");
  const nVer = readFileSync(join(destino, "dados", "veredictos-salvos.js"), "utf8").match(/"hash"/g);
  console.log("Veredictos salvos no app: " + (nVer ? nVer.length : 0) + (nVer ? "" : " (rode ferramentas/salvar-veredictos.mjs depois do pré-julgamento)"));
  const camadas = /BioInsight\.CAMADAS_SALVAS = ([\s\S]*);\s*$/.exec(readFileSync(join(destino, "dados", "camadas-salvas.js"), "utf8"));
  const nCam = camadas ? Object.keys(JSON.parse(camadas[1])) : [];
  console.log("IA em camadas salva no app: " + (nCam.length ? nCam.join(", ") : "nenhum exemplo (rode ferramentas/salvar-camadas.mjs)"));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { principal(); } catch (e) { console.error("Falhou: " + e.message); process.exitCode = 1; }
}
