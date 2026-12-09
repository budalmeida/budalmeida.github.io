// Cotas gratuitas dos modelos, no computador de casa (que não tem pressa).
// - limite por minuto (429 sem ser o do dia) e sobrecarga (5xx): espera e tenta de novo o MESMO modelo;
// - cota do dia esgotada: o modelo sai da lista até a cota voltar, sem gastar outra chamada;
// - sobrecarga que dura as 4 esperas (cerca de 4 min): o modelo fica 20 min em pausa.
// O Google zera as cotas à meia-noite do Pacífico (5h em Brasília); o OpenRouter, à meia-noite UTC
// (21h em Brasília), ou na hora que ele mesmo informar.
// A função do Supabase não usa isto: ela não tem tempo para esperar e passa direto ao próximo modelo.

const MINUTO = 60000;
export const PAUSA_SOBRECARGA_MS = 20 * MINUTO;

/* Próxima meia-noite num fuso (ex.: "America/Los_Angeles", "UTC"). */
export function proximaMeiaNoite(fuso, agoraMs) {
  const partes = new Intl.DateTimeFormat("en-US", { timeZone: fuso, hourCycle: "h23", hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .formatToParts(new Date(agoraMs));
  const v = Object.fromEntries(partes.map((p) => [p.type, Number(p.value)]));
  const passouDoDia = ((v.hour % 24) * 60 + v.minute) * 60000 + v.second * 1000 + (agoraMs % 1000);
  return agoraMs - passouDoDia + 24 * 3600000;
}

/* O que fazer com um erro de chamada.
   dia: cota do dia acabou (até "ate"); minuto: limite por minuto (esperar "esperaMs");
   ocupado: modelo sobrecarregado ou fora do ar; outro: passa ao próximo modelo. */
export function classificarErro(e, agoraMs) {
  const st = e && e.status;
  if (st === 429) {
    if (e.porDia) {
      const ate = e.resetEm > agoraMs ? e.resetEm : proximaMeiaNoite(e.provedor === "gemini" ? "America/Los_Angeles" : "UTC", agoraMs);
      return { tipo: "dia", ate };
    }
    return { tipo: "minuto", esperaMs: Math.min(5 * MINUTO, Math.max(5000, e.retryMs || MINUTO)) };
  }
  if ([500, 502, 503, 504, 529].includes(st)) return { tipo: "ocupado" };
  return { tipo: "outro" };
}

const hora = (ms) => new Date(ms).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

export function criarCota({ agora = () => Date.now(), esperar = (ms) => new Promise((r) => setTimeout(r, ms)), log = () => {}, tentativas = 4 } = {}) {
  const esgotado = new Map(); // modelo -> até quando (ms)
  const esgotar = (modelo, ate, motivo) => {
    esgotado.set(modelo, ate);
    log(`${modelo}: ${motivo}; volta às ${hora(ate)}`);
  };
  return {
    disponivel: (modelo) => !(esgotado.get(modelo) > agora()),
    /* Quando o primeiro destes modelos volta (0 se algum já está disponível). */
    liberaEm(modelos) {
      const t = agora();
      const ates = modelos.map((m) => esgotado.get(m) || 0);
      return ates.some((x) => x <= t) ? 0 : Math.min(...ates);
    },
    hora,
    /* Chama fn() (uma chamada ao modelo), esperando nos limites passageiros. Não passa do prazo. */
    async chamar(modelo, fn, prazo = Infinity) {
      let minutos = 0, ocupados = 0;
      for (;;) {
        try {
          return await fn();
        } catch (e) {
          const c = classificarErro(e, agora());
          let espera;
          if (c.tipo === "dia") { esgotar(modelo, c.ate, "cota gratuita do dia esgotada"); throw e; }
          if (c.tipo === "minuto") {
            // limite "por minuto" que não passa: na prática, é a cota do dia (o aviso nem sempre diz qual é)
            if (++minutos > tentativas) { esgotar(modelo, agora() + 30 * MINUTO, "limite de uso que não passa"); throw e; }
            espera = c.esperaMs;
          } else if (c.tipo === "ocupado") {
            // sobrecarga que não passa: o modelo fica em pausa, e as próximas afirmações vão direto ao seguinte
            if (++ocupados > tentativas) { esgotar(modelo, agora() + PAUSA_SOBRECARGA_MS, "sobrecarregado há minutos, em pausa"); throw e; }
            espera = 15000 * 2 ** (ocupados - 1); // 15 s, 30 s, 1 min, 2 min
          } else throw e;
          espera = Math.round(espera * (1 + Math.random() * 0.2));
          if (agora() + espera + 30000 > prazo) throw e;
          log(`${modelo}: ${c.tipo === "minuto" ? "limite por minuto" : "sobrecarregado"}; nova tentativa em ${Math.round(espera / 1000)} s`);
          await esperar(espera);
        }
      }
    }
  };
}
