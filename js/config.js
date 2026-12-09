/* BioInsight — configuração do processamento remoto (referências e IA).

   bancoUrl e bancoChavePublica vêm do Supabase: Project Settings > API.
   A chave que entra aqui é a PÚBLICA ("anon"/"publishable"): ela foi feita para
   ficar no navegador e só permite o que as regras do banco (supabase/esquema.sql)
   liberam. A chave secreta ("service_role") NUNCA entra neste arquivo: ela fica
   só no .env do programa de casa.

   Com bancoUrl vazio, o app funciona normalmente, só com a interpretação por regras. */

var BioInsight = window.BioInsight || {};

BioInsight.CONFIG = {
  bancoUrl: "https://cdkadaffdgesedejgfad.supabase.co",
  bancoChavePublica: "sb_publishable_2ilg_4tAfoju1QOARvsitQ_qIFD8fA-",
  esperaMaximaMs: 45000,
  intervaloMs: 1500
};

/* Para teste local com o banco simulado: abrir a página com ?banco=http://localhost:8124
   Só endereços locais são aceitos por esse caminho. */
(function () {
  var m = /[?&]banco=([^&]+)/.exec(window.location.search);
  if (!m) return;
  var url = decodeURIComponent(m[1]);
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(url)) {
    BioInsight.CONFIG.bancoUrl = url;
    BioInsight.CONFIG.bancoChavePublica = "teste-local";
  }
})();
