// Acesso ao banco pela API REST do Supabase (PostgREST), com a chave de serviço.
// Só a função juiz usa isto; a chave vem do ambiente da função.

export function criarBanco(fetchFn, url, chaveServico) {
  const base = String(url || "").replace(/\/+$/, "");
  const cab = (extra) => ({ apikey: chaveServico, Authorization: "Bearer " + chaveServico, "Content-Type": "application/json", ...extra });
  const pedir = async (metodo, caminho, corpo, extra) => {
    const r = await fetchFn(base + caminho, { method: metodo, headers: cab(extra), body: corpo === undefined ? undefined : JSON.stringify(corpo), signal: AbortSignal.timeout(10000) });
    const texto = await r.text();
    if (!r.ok) throw new Error("banco " + r.status + " em " + caminho.split("?")[0] + ": " + texto.slice(0, 200));
    return texto ? JSON.parse(texto) : null;
  };
  return {
    /* consulta no formato do PostgREST, ex.: ("fontes", "chave_externa=in.(F1,F2)&select=*") */
    selecionar: (tabela, consulta) => pedir("GET", "/rest/v1/" + tabela + "?" + consulta),
    inserir: (tabela, linhas) => pedir("POST", "/rest/v1/" + tabela, linhas, { Prefer: "return=representation" }),
    /* insere ou atualiza pela coluna única indicada */
    gravar: (tabela, linhas, conflito) => pedir("POST", "/rest/v1/" + tabela + "?on_conflict=" + conflito, linhas, { Prefer: "return=representation,resolution=merge-duplicates" }),
    /* altera as linhas que casam com o filtro e devolve as alteradas */
    atualizar: (tabela, consulta, valores) => pedir("PATCH", "/rest/v1/" + tabela + "?" + consulta, valores, { Prefer: "return=representation" }),
    rpc: (nome, args) => pedir("POST", "/rest/v1/rpc/" + nome, args)
  };
}

/* Chave de serviço do ambiente da função: a legada (SUPABASE_SERVICE_ROLE_KEY) ou, se ela for
   desligada no projeto, a primeira das chaves novas (SUPABASE_SECRET_KEYS, dicionário JSON). */
export function chaveDeServico(env) {
  if (env.SUPABASE_SERVICE_ROLE_KEY) return env.SUPABASE_SERVICE_ROLE_KEY;
  try { const d = JSON.parse(env.SUPABASE_SECRET_KEYS || "{}"); return d.default || Object.values(d)[0] || ""; } catch { return ""; }
}

/* Lista para filtros "in.(...)" do PostgREST, com aspas nos valores. */
export function lista(valores) {
  return "(" + valores.map((v) => '"' + String(v).replace(/["\\]/g, "") + '"').join(",") + ")";
}
