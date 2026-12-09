// Testes do programa de casa.  Uso:  node teste.js
// Os dois últimos usam a internet (Europe PMC e OpenRouter), sem precisar de chave.

import { montarConsulta, buscarReferencias } from "./referencias.js";
import { validarResposta, montarMensagens, escolherModeloGratuito } from "./ia.js";

let falhas = 0;
async function teste(nome, fn) {
  try {
    const detalhe = await fn();
    console.log(`OK     ${nome}${detalhe ? " :: " + detalhe : ""}`);
  } catch (e) {
    falhas++;
    console.log(`FALHA  ${nome} :: ${e.message}`);
  }
}
const exigir = (condicao, mensagem) => { if (!condicao) throw new Error(mensagem); };

await teste("consulta: remove caracteres de sintaxe", () => {
  const c = montarConsulta('Bacillus "subtilis" (x)', "Glicose");
  exigir(c.includes('TITLE:"Bacillus subtilis x"') && c.includes('"glucose"') && c.includes('"glicose"'), c);
  return c;
});

await teste("IA: resposta válida passa", () => {
  const v = validarResposta('{"resumo":"ok","comparacoes":[{"parametro":"mumax","avaliacao":"dentro","texto":"t","referencias":["R1"]}],"ressalvas":["r"]}', ["R1", "R2"]);
  exigir(v.ok && v.valor.comparacoes[0].referencias[0] === "R1" && v.problemas.length === 0, JSON.stringify(v));
});

await teste("IA: citação inventada é removida e a avaliação é rebaixada", () => {
  const v = validarResposta('{"resumo":"ok","comparacoes":[{"parametro":"Ks","avaliacao":"acima","texto":"t","referencias":["R9"]}]}', ["R1"]);
  const c = v.valor.comparacoes[0];
  exigir(v.ok && c.referencias.length === 0 && c.avaliacao === "sem_base", JSON.stringify(v));
  return v.problemas.join("; ");
});

await teste("IA: campo inesperado é descartado", () => {
  const v = validarResposta('Claro! {"resumo":"ok","comparacoes":[],"dose_recomendada":"10 L/ha"} espero ter ajudado', []);
  exigir(v.ok && !("dose_recomendada" in v.valor) && v.problemas.length === 1, JSON.stringify(v));
  return v.problemas[0];
});

await teste("IA: texto que não é JSON é rejeitado", () => {
  exigir(!validarResposta("não sei responder", []).ok, "deveria rejeitar");
});

await teste("IA: comparação com parâmetro desconhecido é descartada", () => {
  const v = validarResposta('{"resumo":"ok","comparacoes":[{"parametro":"dose","avaliacao":"dentro","texto":"t","referencias":[]}]}', []);
  exigir(v.ok && v.valor.comparacoes.length === 0, JSON.stringify(v));
});

await teste("IA: a mensagem leva só id, título, ano, periódico e resumo das referências", () => {
  const m = montarMensagens({ organismo: "o", substrato: "s", modelo: "monod", parametros: {} }, [{ id: "R1", titulo: "t", ano: "2020", periodico: "p", resumo: "r", doi: "10.1/x", pmid: "1" }]);
  const ref = JSON.parse(m[1].content).referencias[0];
  exigir(Object.keys(ref).join(",") === "id,titulo,ano,periodico,resumo", Object.keys(ref).join(","));
});

await teste("REDE: Europe PMC devolve referências com DOI e resumo", async () => {
  const saida = [];
  for (const [org, sub] of [["Trichoderma reesei", "xilose"], ["Bacillus subtilis", "glicose"], ["Bradyrhizobium japonicum", "glicerol"]]) {
    const r = await buscarReferencias(org, sub);
    exigir(r.itens.every((i) => i.doi && i.resumo && /^R\d+$/.test(i.id)), "item sem DOI ou resumo");
    saida.push(`\n         ${org}/${sub}: ${r.total} resultados` + r.itens.map((i) => `\n           ${i.id} ${i.titulo.slice(0, 80)} (${i.ano})`).join(""));
  }
  exigir(saida.length === 3, "busca incompleta");
  return saida.join("");
});

await teste("REDE: OpenRouter lista modelos gratuitos", async () => {
  const ids = await escolherModeloGratuito();
  return `${ids.length} gratuitos; primeiros: ${ids.slice(0, 4).join(", ")}`;
});

console.log(falhas ? `\n${falhas} teste(s) falharam.` : "\nTodos os testes passaram.");
process.exit(falhas ? 1 : 0);
