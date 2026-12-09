// BioInsight — juiz profundo no computador de casa.
// Pega os julgamentos da fila (tabela fila_juiz), julga todas as fontes numa chamada só, com
// raciocínio alto e sem limite de tempo (perfil "casa"), e grava o resultado. Nos limites gratuitos
// (por minuto, sobrecarga), espera e tenta de novo; sem cota do dia, pula o modelo (cota.js). A função do Supabase só manda pedidos
// para cá enquanto este programa dá sinal de vida (a cada 15 s); desligado, ela julga sozinha.
//
// Usa o mesmo núcleo da função (supabase/functions/_shared), então o veredicto tem o mesmo
// formato, as mesmas conferências (trecho literal, DOI no Crossref) e vai para as mesmas tabelas.

import { julgar, PERFIS } from "../supabase/functions/_shared/juiz.js";
import { criarBanco, lista } from "../supabase/functions/_shared/banco.js";
import { criarCota } from "../supabase/functions/_shared/cota.js";

// O juiz faz de 3 a 5 chamadas por afirmação: começa no Flash, de cota diária maior, e deixa o
// Hydrogen (cota menor, que acabava primeiro) para as camadas, que fazem só 2 chamadas por análise.
export const FORTES_PADRAO = "gemini-3.8-flash,gemini-4-hydrogen,nvidia/nemotron-3-ultra-550b-a55b:free,google/gemma-4-31b-it:free";
export const TRIAGEM_PADRAO = "gemini-3.5-flash-lite,google/gemma-4-26b-a4b-it:free";
export const CAMADAS_PADRAO = "gemini-4-hydrogen,gemini-3.8-flash,nvidia/nemotron-3-ultra-550b-a55b:free,google/gemma-4-31b-it:free,gemini-3.5-flash-lite";
const SINAL_MS = 15000;

/* Modelos próprios da casa (opcionais no .env); sem eles, os gratuitos de sempre. */
export function ambienteCasa(env) {
  return {
    ...env,
    JUIZ_MODELO_FORTE: env.JUIZ_CASA_MODELO_FORTE || FORTES_PADRAO,
    JUIZ_MODELO_TRIAGEM: env.JUIZ_CASA_MODELO_TRIAGEM || TRIAGEM_PADRAO,
    JUIZ_SEM_TRIAGEM: env.JUIZ_CASA_SEM_TRIAGEM || "0",
    // camadas: lista própria; com modelos da casa no .env, seguem os do juiz (como antes)
    CAMADAS_MODELOS: env.CAMADAS_MODELOS || (env.JUIZ_CASA_MODELO_FORTE ? "" : CAMADAS_PADRAO)
  };
}

export function iniciarJuizCasa({ url, chave, env, log, versao, rodando }) {
  const banco = criarBanco(fetch, url, chave);
  const ambiente = ambienteCasa(env);
  // uma só para o programa todo: o que ela aprende (modelo sem cota até tal hora) vale para os próximos pedidos
  const cota = criarCota({ log: (m) => log("juiz: " + m) });
  const paralelo = Math.max(1, Math.min(4, Number(env.JUIZ_CASA_PARALELO) || 2));
  const emAndamento = new Set();
  const agoraIso = () => new Date().toISOString();
  let desligado = false;

  const darSinal = async (ligado = true) => {
    if (ligado && desligado) return; // depois de desligar, o laço não pode mandar um sinal atrasado
    await banco.gravar("juiz_casa", [{ id: 1, ultimo_sinal: ligado ? agoraIso() : null, versao, modelos: ambiente.JUIZ_MODELO_FORTE, julgando: emAndamento.size }], "id");
    // pedidos em andamento: renova a hora, para a função saber que não foram abandonados
    if (ligado && emAndamento.size) await banco.atualizar("fila_juiz", "id=in." + lista([...emAndamento]) + "&status=eq.processando", { atualizado_em: agoraIso() });
  };

  /* Pega o pedido pendente mais antigo; a troca de status só vale se ele ainda estiver pendente. */
  const pegar = async () => {
    const [proximo] = (await banco.selecionar("fila_juiz", "status=eq.pendente&order=criado_em.asc&limit=1&select=id,pedido")) || [];
    if (!proximo) return null;
    const [meu] = (await banco.atualizar("fila_juiz", "id=eq." + proximo.id + "&status=eq.pendente", { status: "processando", atualizado_em: agoraIso() })) || [];
    return meu ? proximo : null;
  };

  const processar = async (item) => {
    emAndamento.add(item.id);
    const inicio = Date.now(), id = (item.pedido && item.pedido.afirmacao && item.pedido.afirmacao.id) || "?";
    log(`juiz: julgando ${id} com raciocínio alto`);
    try {
      const deps = { fetch, banco, env: ambiente, agora: () => Date.now(), perfil: PERFIS.casa, cota };
      const resultado = await julgar(deps, item.pedido, null);
      await banco.atualizar("fila_juiz", "id=eq." + item.id, { status: "pronto", resultado, atualizado_em: agoraIso() });
      log(`juiz: ${id} pronto em ${Math.round((Date.now() - inicio) / 1000)} s: ${resultado.veredictos.length} veredicto(s), modelo(s) ${(resultado.modelos || {}).juiz || "-"}`);
    } catch (e) {
      log(`juiz: ${id} não foi julgado: ${e.message}`);
      await banco.atualizar("fila_juiz", "id=eq." + item.id, { status: "erro", erro: String(e.message).slice(0, 500), atualizado_em: agoraIso() }).catch(() => null);
    } finally {
      emAndamento.delete(item.id);
    }
  };

  let ultimoSinal = 0, falhas = 0;
  const laco = (async () => {
    while (rodando()) {
      try {
        if (Date.now() - ultimoSinal > SINAL_MS) { await darSinal(); ultimoSinal = Date.now(); }
        while (emAndamento.size < paralelo && rodando()) {
          const item = await pegar();
          if (!item) break;
          processar(item); // sem esperar: até "paralelo" julgamentos ao mesmo tempo
        }
        if (falhas) log("juiz: acesso ao banco de volta");
        falhas = 0;
      } catch (e) {
        if (falhas++ % 20 === 0) log(`juiz: sem acesso ao banco (${e.message}); tentando de novo`);
      }
      await new Promise((r) => setTimeout(r, 2000));
    }
  })();

  log(`juiz profundo: ligado (${paralelo} julgamento(s) ao mesmo tempo; modelos ${ambiente.JUIZ_MODELO_FORTE})`);
  if (!env.GEMINI_API_KEY) log("juiz profundo: sem GEMINI_API_KEY no .env, os modelos gemini-... ficam de fora e entram os do OpenRouter");

  return {
    /* Ao fechar: avisa que desligou (a função para de mandar pedidos na hora) e devolve os
       pedidos em andamento como "expirado", para o app julgar pela função. */
    async encerrar() {
      // não espera o laço (o Windows dá só uns 10 s ao fechar a janela): avisa o banco já
      desligado = true;
      if (emAndamento.size) {
        await banco.atualizar("fila_juiz", "id=in." + lista([...emAndamento]) + "&status=eq.processando", { status: "expirado", erro: "o computador de casa foi fechado durante o julgamento", atualizado_em: agoraIso() }).catch(() => null);
      }
      await darSinal(false).catch(() => null);
    }
  };
}
