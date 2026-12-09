// BioInsight — os pedidos ao juiz de um exemplo, iguais aos que o app faz.
// Repete o que o app faz ao clicar em "Abrir exemplo" e depois em "Interpretar" (js/app.js:
// carregarExemplo, contexto e executar), numa página recém-aberta. Assim o contexto do julgamento
// é o mesmo da apresentação, e o app encontra o veredicto pronto no registro.

import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const requerer = createRequire(import.meta.url);
const carregar = requerer("../ferramentas/carregar.js");

/* O motor do app (scripts do navegador) carregado no Node. */
export function carregarApp() {
  const B = carregar();
  // só para o juiz do app se considerar configurado; nenhuma chamada sai por aqui
  B.CONFIG = { bancoUrl: "https://registro.invalid", bancoChavePublica: "pre-julgamento" };
  const m = /BioInsight\.VERSAO_MOTOR\s*=\s*"([^"]+)"/.exec(readFileSync(carregar.raiz + "/js/app.js", "utf8"));
  B.VERSAO_MOTOR = m ? m[1] : "";
  return B;
}

/* Procedimentos com exemplo de um clique. */
export function procedimentosComExemplo(B) {
  return Object.keys(B.PROCEDIMENTOS).filter((id) => id !== "batelada" && B.PROCEDIMENTOS[id].exemplo);
}

/* A entrada que o app monta para o exemplo, numa página nova (sem reino nem material escolhidos):
   os mesmos padrões (ensaio.doExemplo) e a mesma montagem (ensaio.montarEntrada) do app. */
export function entradaDoExemplo(B, id) {
  const ex = B.ensaio.doExemplo(id), E = B.entrada;
  const C = B.CONTEXTO_PADRAO; // os mesmos valores que vêm preenchidos na tela (volume, tempo morto, dias)
  // a ordem das decisões vem da finalidade, como no app (js/app.js, ordemDerivada): ela decide quais
  // decisões ficam entre as 4 primeiras e, portanto, quais afirmações vão ao juiz
  const objetivo = (ex.finalidade && B.finalidades.objetivoDoPasso(ex.finalidade, id, [], null)) || C.objetivo;
  return B.ensaio.montarEntrada({
    procedimento: id, texto: E.paraTexto(id, ex.dados), campos: E.paraCampos(id, ex.dados),
    contexto: { processo: ex.processo || C.processo, objetivo, volumeL: C.volumeL, tempoMortoH: C.tempoMortoH, diasAno: C.diasAno, precoKg: null },
    organismo: ex.organismo, substrato: ex.substrato, condicoes: ex.condicoes, exemplo: { id },
    meio: ex.meio, finalidade: ex.finalidade
  });
}

/* Os pedidos "julgar" do exemplo, um por afirmação, no formato que o app manda (js/juiz.js). */
export function pedidosDoExemplo(B, id) {
  const entrada = entradaDoExemplo(B, id);
  const u = B.executar(entrada);
  if (!(u.decisoes && !u.decisoes.recusa && u.validacao && u.validacao.ok)) throw new Error(id + ": o exemplo não gerou decisões para julgar");
  B.juiz.preparar(u);
  const base = { analiseId: u.juiz.analiseId, procedimento: B.afirmacoes.procDe(u), contexto: u.juiz.contexto, versaoMotor: B.VERSAO_MOTOR || "" };
  return {
    titulo: entrada.titulo,
    contexto: u.juiz.contexto,
    pedidos: u.juiz.afirmacoes.map(({ a }) => ({
      ...base, modo: "julgar", forcar: false, candidatas: a.candidatas, semCasa: true,
      afirmacao: { id: a.id, tipo: a.tipo, texto: a.texto, chaves: a.chaves, termos: a.termos, relacoes: a.relacoes }
    }))
  };
}
