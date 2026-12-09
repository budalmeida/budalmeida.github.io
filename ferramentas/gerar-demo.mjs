// Gera o projeto de demonstração da apresentação, com o motor do próprio app (os números batem
// com o que a tela calcula):
//   dados/demo-apresentacao.js         reserva sem banco: o app mostra este projeto se o Supabase falhar
//   supabase/semente/projeto-demo.sql   o mesmo projeto na conta de apresentação (trocar o e-mail no SQL)
// Uso: node ferramentas/gerar-demo.mjs
// Dados fictícios, como os dos exemplos: batata, "mudas para venda", três ensaios em três meses.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { carregarApp } from "../programa-casa/exemplos.js";

const B = carregarApp();
const raiz = join(import.meta.dirname, "..");
const E = B.entrada, FIN = "planta.mudas-venda", NOME = "Mudas de batata — demonstração", MATERIAL = "Solanum tuberosum (batata) — segmento nodal";

const rodar = (proc, texto) => {
  const ex = B.ensaio.doExemplo(proc);
  const dados = texto ? E.deTexto(proc, texto) : ex.dados;
  if (texto) E.esquema(proc).campos.forEach((c) => { if (c.tipo === "escolha") dados.campos[c.id] = c.padrao || c.opcoes[0]; });
  const objetivo = B.finalidades.objetivoDoPasso(FIN, proc, [], null) || "produtividade";
  const u = B.executar(B.ensaio.montarEntrada({
    procedimento: proc, texto: E.paraTexto(proc, dados), campos: E.paraCampos(proc, dados), contexto: { processo: "bacteria", objetivo, volumeL: 100, tempoMortoH: 4, diasAno: 300, precoKg: null },
    organismo: MATERIAL, condicoes: ex.condicoes, exemplo: { id: proc }, meio: ex.meio || { base: B.meios.padrao(proc) }, finalidade: FIN
  }));
  if (!u.resultado) throw new Error(proc + ": o ensaio de demonstração não rodou");
  return u;
};

// primeiro ciclo de multiplicação, com menos brotos (antes de ajustar o protocolo)
const MULT_OUTUBRO = "BAP 0,5 mg/L; 30; 50; 2\nBAP 1,0 mg/L; 30; 80; 9\nBAP 2,0 mg/L; 30; 110; 40\nBAP 4,0 mg/L; 30; 120; 70";
const ensaios = [
  { quando: "2026-09-15T14:00:00Z", u: rodar("desinfestacao"), titulo: "Desinfestação de segmentos nodais" },
  { quando: "2026-10-13T14:00:00Z", u: rodar("micropropagacao", MULT_OUTUBRO), titulo: "Multiplicação, 1º ciclo" },
  { quando: "2026-11-17T14:00:00Z", u: rodar("micropropagacao"), titulo: "Multiplicação, 2º ciclo" }
];
const registros = ensaios.map((e, i) => ({ ...B.projetos.montarRegistro(e.u, { id: "BI-DEMO-" + (i + 1) }), titulo: e.titulo, criado_em: e.quando, manuais: null }));
const projeto = { id: "demo", nome: NOME, finalidade: FIN, material: MATERIAL, objetivos: B.finalidades.objetivos(FIN).map((o) => o.id), versao_catalogo: B.VERSAO_MOTOR, demo: true };

// conferência: a taxa sai de "não alcançado" (out.) para "alcançado" (nov.)
const prog = B.projetos.progresso(projeto, registros);
const taxa = prog.find((o) => o.id === "taxa");
if (taxa.estado !== "atingido" || taxa.historico.length !== 2 || taxa.historico[0].estado !== "nao-atingido") throw new Error("história da demonstração não bate: " + JSON.stringify(taxa));

writeFileSync(join(raiz, "dados", "demo-apresentacao.js"),
  "/* Gerado por ferramentas/gerar-demo.mjs. Não editar à mão.\n   Projeto de demonstração (dados fictícios): a tela Projetos o mostra sem banco, como reserva da apresentação. */\n" +
  "var BioInsight = window.BioInsight || {};\n\nBioInsight.DEMO_APRESENTACAO = " + JSON.stringify({ projeto, registros }, null, 1) + ";\n", "utf8");

const q = (v) => v === null || v === undefined ? "null" : "'" + String(v).replace(/'/g, "''") + "'";
const j = (v) => v === null || v === undefined ? "null" : q(JSON.stringify(v)) + "::jsonb";
const linhas = registros.map((r) => "    (v_pid, v_dono, " + [q(r.procedimento), q(r.titulo), q(r.trilha_id), j(r.meio), j(r.condicoes), j(r.metricas), j(r.objetivos), q(r.versao_motor), q(r.criado_em) + "::timestamptz"].join(", ") + ")");
writeFileSync(join(raiz, "supabase", "semente", "projeto-demo.sql"),
`-- Gerado por ferramentas/gerar-demo.mjs. Projeto de demonstração na conta de apresentação.
-- 1. Crie a conta em Authentication → Users → Add user (marque "Auto Confirm User").
-- 2. Troque o e-mail abaixo pelo da conta e rode no SQL Editor. Pode rodar de novo: refaz o projeto.
do $$
declare v_dono uuid; v_pid uuid;
begin
  select id into v_dono from auth.users where email = 'EMAIL-DA-CONTA-DE-APRESENTACAO';
  if v_dono is null then raise exception 'conta de apresentação não encontrada: crie a conta antes e confira o e-mail'; end if;
  delete from public.projetos where dono = v_dono and nome = ${q(NOME)};
  insert into public.projetos (dono, nome, finalidade, material, objetivos, versao_catalogo)
    values (v_dono, ${q(NOME)}, ${q(FIN)}, ${q(MATERIAL)}, ${j(projeto.objetivos)}, ${q(projeto.versao_catalogo)})
    returning id into v_pid;
  insert into public.registros (projeto_id, dono, procedimento, titulo, trilha_id, meio, condicoes, metricas, objetivos, versao_motor, criado_em) values
${linhas.join(",\n")};
end $$;
`, "utf8");
console.log("demonstração: " + registros.length + " registros; taxa " + taxa.historico.map((h) => h.estado + " " + h.valor.toFixed(2)).join(" → "));
