/* BioInsight — login de curador (Supabase Auth) e leitura/escrita da curadoria.
   Qualquer pessoa lê pareceres e histórico com a chave pública. Aprovar ou rejeitar
   exige login de uma conta cadastrada na tabela "curadores" (feito no painel do
   Supabase); a escrita passa só pela função curar(), que registra quem e quando.
   A sessão fica em sessionStorage: some ao fechar a aba. A senha nunca é guardada. */

var BioInsight = window.BioInsight || {};

(function () {
  var A = {}, CHAVE = "bioinsight.sessao", LEMBRAR = "bioinsight.lembrar";
  A.fetch = function () { return window.fetch.apply(window, arguments); };

  var cfg = function () { return BioInsight.CONFIG || {}; };
  var url = function (caminho) { return cfg().bancoUrl.replace(/\/+$/, "") + caminho; };
  /* "Manter conectado neste computador": a sessão vai para o localStorage e sobrevive a fechar a
     aba (para a apresentação). Sem isso, fica no sessionStorage e some ao fechar a aba. A senha
     nunca é guardada: só o token, que o Supabase renova sozinho. */
  var guardaLonga = function () { try { return window.localStorage.getItem(LEMBRAR) === "1"; } catch (e) { return false; } };
  A.lembrar = function (sim) {
    try { if (sim) window.localStorage.setItem(LEMBRAR, "1"); else { window.localStorage.removeItem(LEMBRAR); window.localStorage.removeItem(CHAVE); } } catch (e) { /* sem armazenamento */ }
  };
  A.lembrando = guardaLonga;
  var lerSessao = function () {
    try { return JSON.parse(window.sessionStorage.getItem(CHAVE) || (guardaLonga() ? window.localStorage.getItem(CHAVE) : null) || "null"); } catch (e) { return null; }
  };
  var gravarSessao = function (s) {
    try {
      if (s) window.sessionStorage.setItem(CHAVE, JSON.stringify(s)); else window.sessionStorage.removeItem(CHAVE);
      if (s && guardaLonga()) window.localStorage.setItem(CHAVE, JSON.stringify(s)); else window.localStorage.removeItem(CHAVE);
    } catch (e) { /* sem armazenamento: sessão só na memória */ }
    A._memoria = s;
  };
  // a sessão vale só para o banco em que foi aberta (ex.: uma sessão do banco simulado não vai ao Supabase)
  var sessao = function () {
    var s = lerSessao() || A._memoria || null;
    return s && s.banco && s.banco !== cfg().bancoUrl ? null : s;
  };

  var pedir = function (metodo, caminho, corpo, token, cabecalhos) {
    var h = { apikey: cfg().bancoChavePublica, Authorization: "Bearer " + (token || cfg().bancoChavePublica), "Content-Type": "application/json" };
    for (var k in (cabecalhos || {})) h[k] = cabecalhos[k];
    return A.fetch(url(caminho), {
      method: metodo,
      headers: h,
      body: corpo ? JSON.stringify(corpo) : undefined
    }).then(function (r) {
      return r.text().then(function (t) {
        var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { d = null; }
        if (!r.ok) { var e = new Error((d && (d.message || d.error_description || d.msg || d.erro)) || "o banco respondeu " + r.status); e.status = r.status; throw e; }
        return d;
      });
    });
  };

  var guardar = function (d) {
    var s = { token: d.access_token, renovar: d.refresh_token, expira: Date.now() + (d.expires_in || 3600) * 1000 - 60000, usuario: { id: d.user && d.user.id, email: d.user && d.user.email }, curador: null, banco: cfg().bancoUrl };
    gravarSessao(s);
    return s;
  };

  /* Token válido (renova se estiver para vencer). */
  var token = function () {
    var s = sessao();
    if (!s) return Promise.resolve(null);
    if (Date.now() < s.expira) return Promise.resolve(s.token);
    return pedir("POST", "/auth/v1/token?grant_type=refresh_token", { refresh_token: s.renovar }).then(function (d) {
      var n = guardar(d); n.curador = s.curador; gravarSessao(n); return n.token;
    }, function () { gravarSessao(null); return null; });
  };

  A.entrar = function (email, senha) {
    return pedir("POST", "/auth/v1/token?grant_type=password", { email: email, password: senha }).then(function (d) {
      var s = guardar(d);
      return pedir("GET", "/rest/v1/curadores?select=nome&user_id=eq." + encodeURIComponent(s.usuario.id), null, s.token).then(function (l) {
        s.curador = l && l[0] ? l[0].nome : null; gravarSessao(s); return s;
      }, function () { return s; });
    });
  };
  /* Autocadastro (projetos). Com "Confirm email" ligado no painel, a conta só entra depois de
     confirmar o e-mail: devolve { confirmar: true }. Sem confirmação, já devolve a sessão. */
  A.cadastrar = function (email, senha) {
    return pedir("POST", "/auth/v1/signup", { email: email, password: senha }).then(function (d) {
      if (d && d.access_token) return { sessao: guardar(d), confirmar: false };
      return { sessao: null, confirmar: true };
    });
  };
  /* Pedido com o token da conta logada (projetos e registros: o banco filtra pelo dono). */
  A.pedirAutenticado = function (metodo, caminho, corpo, cabecalhos) {
    return token().then(function (t) {
      if (!t) { var e = new Error("entre com a sua conta para usar os projetos"); e.status = 401; throw e; }
      return pedir(metodo, caminho, corpo, t, cabecalhos);
    });
  };
  A.sair = function () {
    var s = sessao();
    gravarSessao(null);
    if (s) pedir("POST", "/auth/v1/logout", {}, s.token).catch(function () {});
  };
  A.sessao = sessao;

  /* Leitura pública. */
  A.pendentes = function () {
    return Promise.all([
      pedir("GET", "/rest/v1/fontes?status=eq.aprovada_juiz_pendente&select=id,chave_externa,titulo,autores,ano,periodico,doi,url,procedimentos,chaves,contexto,doi_verificado_em,criado_em&order=criado_em.desc&limit=60"),
      pedir("GET", "/rest/v1/veredictos?status_curadoria=eq.pendente&select=hash,afirmacao_id,afirmacao_texto,procedimento,contexto,veredito,motivo,conexao,trecho,trecho_origem,trecho_verificado,divergencias,criado_em,fontes(titulo,ano,doi,url,chave_externa)&order=criado_em.desc&limit=60")
    ]).then(function (r) { return { fontes: r[0] || [], veredictos: r[1] || [] }; });
  };
  A.registro = function () {
    return pedir("GET", "/rest/v1/curadoria?select=*&order=em.desc&limit=60");
  };

  /* Escrita: só curadores logados. */
  A.curar = function (alvoTipo, alvoId, acao, nota) {
    return token().then(function (t) {
      if (!t) throw new Error("entre com uma conta de curador para aprovar ou rejeitar");
      return pedir("POST", "/rest/v1/rpc/curar", { alvo_tipo: alvoTipo, alvo_id: alvoId, acao: acao, nota: nota || null }, t);
    });
  };

  BioInsight.auth = A;
})();
