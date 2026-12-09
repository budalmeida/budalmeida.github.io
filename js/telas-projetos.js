/* BioInsight — tela "Projetos": entrar ou criar conta, projetos da conta, novo projeto e o
   progresso dos objetivos da finalidade ao longo dos registros (js/projetos.js).
   O projeto ativo alimenta a ordem das decisões (finalidades.objetivoDoPasso) e recebe as
   análises pelo botão "Registrar no projeto" da tela de resultado. */

var BioInsight = window.BioInsight || {};

(function () {
  var esc = function (s) { return BioInsight.UI.esc(s); };
  var f = function (x) { return BioInsight.fmt(x); };
  var EST = { atingido: ["alcançado", "ok"], "nao-atingido": ["não alcançado", "erro"], medido: ["medido · meta a definir", "neutro"], pendente: ["ainda sem medida", "cinza"], manual: ["conferir à mão", "neutro"] };
  var CHIP_HIST = { atingido: "ok", "nao-atingido": "erro", medido: "neutro" };
  var data = function (iso) { try { return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }); } catch (e) { return ""; } };

  /* Projeto de demonstração (dados/demo-apresentacao.js): reserva sem banco para a apresentação.
     Fica só neste navegador: registrar nele não grava no Supabase. */
  var desenharDemo = function (caixa, S, ganchos, motivo) {
    var D = BioInsight.DEMO_APRESENTACAO;
    if (!D) { caixa.innerHTML = "<div class='cartao'><p>Projeto de demonstração indisponível nesta cópia do app.</p></div>"; return; }
    var reg = S.projetoAtivo && S.projetoAtivo.demo ? S.registrosProjeto : D.registros.slice();
    S.projetoAtivo = { id: D.projeto.id, nome: D.projeto.nome, finalidade: D.projeto.finalidade, material: D.projeto.material, objetivos: D.projeto.objetivos, demo: true };
    S.registrosProjeto = reg;
    if (ganchos.aoProjeto) ganchos.aoProjeto(S.projetoAtivo, reg);
    caixa.innerHTML = "<div class='projetos-topo'><span class='chip chip-aviso'>demonstração, sem banco</span> <span class='nota-inline'>" + esc(motivo || "Projeto guardado no próprio app: funciona sem internet. Registrar nele vale só neste navegador.") + "</span> " +
      "<button type='button' class='link-botao' data-sair-demo>Sair da demonstração</button></div><div class='cartao' id='progresso-projeto'></div>";
    desenharProgresso(caixa, D.projeto, reg);
    caixa.onclick = function (ev) {
      if (ev.target.closest("[data-sair-demo]")) { S.projetoAtivo = null; S.registrosProjeto = []; if (ganchos.aoProjeto) ganchos.aoProjeto(null, []); desenhar(caixa, S, ganchos); return; }
      var lv = ev.target.closest("[data-levar]");
      if (lv && ganchos.aoLevar) ganchos.aoLevar(lv.getAttribute("data-levar"));
    };
  };

  /* Tabela de progresso de um projeto: último resultado de cada objetivo, com o histórico. */
  var desenharProgresso = function (caixa, projeto, registros) {
    var el = caixa.querySelector("#progresso-projeto"), F = BioInsight.finalidades, x = F.obter(projeto.finalidade);
    var prog = BioInsight.projetos.progresso(projeto, registros), prox = BioInsight.projetos.proximoEnsaio(prog), Pr = BioInsight.PROCEDIMENTOS;
    el.innerHTML = "<h2>" + esc(projeto.nome) + "</h2><p class='nota' style='margin-top:0'>" + esc(x ? x.rotulo : projeto.finalidade) + " · " + registros.length + " análise(s) registrada(s)</p>" +
      "<div class='rolagem'><table class='tabela tabela-compacta'><thead><tr><th>Objetivo</th><th>Último resultado</th><th>Histórico</th></tr></thead><tbody>" +
      prog.map(function (o) {
        var E = EST[o.estado] || [o.estado, "neutro"];
        return "<tr><td>" + esc(o.rotulo) + (o.proc && Pr[o.proc] ? "<small class='ajuda'>" + esc(Pr[o.proc].nome) + "</small>" : "") + "</td><td><span class='chip chip-" + E[1] + "'>" + E[0] + "</span></td>" +
          "<td>" + (o.historico.length ? o.historico.map(function (h) { return "<span class='chip chip-" + (CHIP_HIST[h.estado] || "neutro") + "' title='" + esc(data(h.quando)) + "'>" + esc(data(h.quando)) + (typeof h.valor === "number" ? " · " + esc(f(h.valor)) : "") + "</span>"; }).join(" ") : "—") + "</td></tr>";
      }).join("") + "</tbody></table></div>" +
      (prox && Pr[prox] ? "<p class='acoes'><button type='button' class='botao' data-levar='" + esc(prox) + "'>Próximo ensaio: " + esc(Pr[prox].nome) + " →</button></p>" : "<p class='nota'>" + (prog.some(function (o) { return o.estado === "medido"; }) ? "Os objetivos com meta foram alcançados no último resultado; os sem meta prévia mostram o valor medido, para o pesquisador decidir." : "Todos os objetivos medidos foram alcançados no último resultado.") + "</p>") +
      "<p class='nota'>Vale o resultado mais recente de cada objetivo; o histórico mostra a evolução. As análises entram pelo botão \"Registrar no projeto\" da tela de resultado.</p>";
  };

  var desenhar = function (caixa, S, ganchos) {
    ganchos = ganchos || {};
    var A = BioInsight.auth, Pj = BioInsight.projetos, F = BioInsight.finalidades, s = A.sessao();
    var cfg = BioInsight.CONFIG || {};
    if (S.projetoAtivo && S.projetoAtivo.demo) { desenharDemo(caixa, S, ganchos); return; }
    if (!cfg.bancoUrl) { desenharDemo(caixa, S, ganchos, "Sem banco configurado nesta cópia do app: mostrando o projeto de demonstração."); return; }
    var msg = function (t, erro) { var p = caixa.querySelector(".msg-projetos"); if (p) { p.textContent = t; p.className = "msg-projetos " + (erro ? "veredito veredito-erro" : "nota"); } };

    if (!s) {
      caixa.innerHTML = "<div class='cartao projetos-entrar'><h2>Projetos</h2><p class='nota' style='margin-top:0'>Um projeto guarda a finalidade (o que você quer entregar) e as análises que vão se acumulando até alcançá-la. Cada conta só vê os próprios projetos.</p>" +
        "<form class='campos' id='form-conta' autocomplete='on'><label>E-mail<input type='email' name='email' required autocomplete='username'></label>" +
        "<label>Senha<input type='password' name='senha' required minlength='8' autocomplete='current-password'></label>" +
        "<label class='campo-largo'><span><input type='checkbox' name='lembrar'" + (A.lembrando() ? " checked" : "") + "> Manter conectado neste computador</span><small class='ajuda'>Use no computador da apresentação: a sessão continua mesmo fechando a aba. Não marque em computador compartilhado.</small></label></form>" +
        "<p class='acoes'><button type='button' class='botao' data-conta='entrar'>Entrar</button><button type='button' class='botao botao-claro' data-conta='criar'>Criar conta</button>" +
        "<button type='button' class='botao botao-claro' data-demo>Projeto de demonstração (sem banco)</button></p>" +
        "<p class='msg-projetos nota'>Criar conta manda um e-mail de confirmação; depois de confirmar, é só entrar. Senha com pelo menos 8 caracteres.</p></div>";
      caixa.onclick = function (ev) {
        if (ev.target.closest("[data-demo]")) { desenharDemo(caixa, S, ganchos); return; }
        var b = ev.target.closest("[data-conta]"); if (!b) return;
        var form = caixa.querySelector("#form-conta"), email = form.email.value.trim(), senha = form.senha.value;
        if (!email || senha.length < 8) { msg("Informe o e-mail e uma senha de pelo menos 8 caracteres.", true); return; }
        A.lembrar(form.lembrar.checked);
        b.disabled = true;
        var acao = b.getAttribute("data-conta") === "entrar" ? A.entrar(email, senha) : A.cadastrar(email, senha);
        acao.then(function (r) {
          if (r && r.confirmar) { msg("Conta criada. Abra o e-mail de confirmação e depois entre aqui."); b.disabled = false; return; }
          desenhar(caixa, S, ganchos); if (ganchos.aoConta) ganchos.aoConta();
        }, function (e) { b.disabled = false; msg("Não foi possível: " + e.message, true); });
      };
      return;
    }

    var ativo = S.projetoAtivo;
    // Material primeiro, como no app: só os do catálogo que têm finalidade, por reino (nunca texto livre,
    // que pediria IA para interpretar). A finalidade vem depois, só as que servem ao material, por área.
    var materiais = F.materiaisComFinalidade();
    var mat0 = materiais.some(function (o) { return o.nome === S.organismo; }) ? S.organismo : "";
    var opcoesMaterial = function (atual) {
      var R = BioInsight.REINOS || {};
      return "<option value=''>Ainda não definido</option>" + Object.keys(R).map(function (r) {
        var os = materiais.filter(function (o) { return o.reino === r; });
        return os.length ? "<optgroup label='" + esc(R[r]) + "'>" + os.map(function (o) {
          return "<option value='" + esc(o.nome) + "'" + (o.nome === atual ? " selected" : "") + ">" + esc(o.nome) + "</option>";
        }).join("") + "</optgroup>" : "";
      }).join("");
    };
    var opcoesFinalidade = function (material, atual) {
      var ids = F.paraMaterial(material), areas = [];
      ids.forEach(function (id) { var a = F.areaDe(id); if (areas.indexOf(a) < 0) areas.push(a); });
      var escolhida = ids.indexOf(atual) >= 0 ? atual : ids[0];
      return areas.map(function (a) {
        return "<optgroup label='" + esc(a) + "'>" + ids.filter(function (id) { return F.areaDe(id) === a; }).map(function (id) {
          return "<option value='" + id + "'" + (id === escolhida ? " selected" : "") + ">" + esc(F.obter(id).rotulo) + "</option>";
        }).join("") + "</optgroup>";
      }).join("");
    };
    caixa.innerHTML = "<div class='projetos-topo'><span class='nota-inline'>Conta: " + esc(s.usuario.email || "") + "</span> <button type='button' class='link-botao' data-sair>Sair</button></div>" +
      "<div class='meio-grade'><div><div class='cartao'><h2>Seus projetos</h2><div id='lista-projetos'><p class='aguardando'><span class='girando' aria-hidden='true'></span>Carregando…</p></div></div>" +
      "<details class='cartao acordeao-simples'" + (ativo ? "" : " open") + "><summary>Novo projeto</summary><div class='campos campos-3' style='margin-top:10px'>" +
      "<label class='campo-largo'>Nome<input type='text' id='projeto-nome' maxlength='120' placeholder='ex.: Mudas de bananeira Prata, lote 2027'></label>" +
      "<label class='campo-largo'>Material<select id='projeto-material'>" + opcoesMaterial(mat0) + "</select>" +
      "<small class='ajuda'>Espécie ou cepa, com o explante, do catálogo do app. A lista de finalidades se ajusta ao material.</small></label>" +
      "<label class='campo-largo'>Finalidade<select id='projeto-finalidade'>" + opcoesFinalidade(mat0, S.finalidade) + "</select></label></div>" +
      "<p><button type='button' class='botao' data-criar>Criar projeto</button></p></details></div>" +
      "<div class='cartao' id='progresso-projeto'>" + (ativo ? "<p class='aguardando'><span class='girando' aria-hidden='true'></span>Carregando o progresso…</p>" : "<p class='vazio'>Escolha ou crie um projeto: o progresso dos objetivos aparece aqui.</p>") + "</div></div>" +
      "<p class='msg-projetos nota'></p>";

    var desenharLista = function (lista) {
      var el = caixa.querySelector("#lista-projetos");
      el.innerHTML = lista.length ? "<ul class='lista-objetivos'>" + lista.map(function (p) {
        var x = F.obter(p.finalidade);
        return "<li" + (ativo && ativo.id === p.id ? " class='objetivo-aqui'" : "") + "><button type='button' class='link-botao' data-projeto='" + esc(p.id) + "'><strong>" + esc(p.nome) + "</strong></button>" +
          "<span class='nota-inline'>" + esc(x ? x.curto : p.finalidade) + (p.material ? " · " + esc(p.material.split(" — ")[0]) : "") + " · " + esc(data(p.atualizado_em)) + "</span></li>";
      }).join("") + "</ul>" : "<p class='nota'>Nenhum projeto ainda.</p>";
      caixa._lista = lista;
    };
    var abrir = function (projeto) {
      S.projetoAtivo = { id: projeto.id, nome: projeto.nome, finalidade: projeto.finalidade, material: projeto.material, objetivos: projeto.objetivos };
      return Pj.registros(projeto.id).then(function (regs) {
        S.registrosProjeto = regs || [];
        if (ganchos.aoProjeto) ganchos.aoProjeto(S.projetoAtivo, S.registrosProjeto);
        if (caixa._lista) desenharLista(caixa._lista);
        desenharProgresso(caixa, projeto, S.registrosProjeto);
      }, function (e) { msg("Não foi possível ler os registros: " + e.message, true); });
    };

    Pj.listar().then(function (lista) {
      desenharLista(lista || []);
      var p = ativo && (lista || []).filter(function (x) { return x.id === ativo.id; })[0];
      if (p) abrir(p);
    }, function (e) {
      // sessão vencida ou recusada: volta para o login
      if (e.status === 401 || e.status === 403) { A.sair(); desenhar(caixa, S, ganchos); var m = caixa.querySelector(".msg-projetos"); if (m) m.textContent = "A sessão terminou: entre de novo."; return; }
      // banco fora do ar na hora: oferece a reserva sem banco
      caixa.querySelector("#lista-projetos").innerHTML = "<p class='veredito veredito-erro'>Não foi possível ler os projetos: " + esc(e.message) + "</p>" +
        "<p><button type='button' class='botao' data-demo>Abrir o projeto de demonstração (sem banco)</button></p>";
    });

    // trocou o material: a lista de finalidades muda junto (fica a escolhida, se ainda servir)
    caixa.onchange = function (ev) {
      if (ev.target.id !== "projeto-material") return;
      var fin = caixa.querySelector("#projeto-finalidade");
      if (fin) fin.innerHTML = opcoesFinalidade(ev.target.value, fin.value);
    };
    caixa.onclick = function (ev) {
      if (ev.target.closest("[data-demo]")) { desenharDemo(caixa, S, ganchos, "O banco não respondeu: mostrando o projeto de demonstração, guardado no app."); return; }
      if (ev.target.closest("[data-sair]")) { A.sair(); S.projetoAtivo = null; S.registrosProjeto = []; if (ganchos.aoProjeto) ganchos.aoProjeto(null, []); desenhar(caixa, S, ganchos); return; }
      var pj = ev.target.closest("[data-projeto]");
      if (pj) { var p = (caixa._lista || []).filter(function (x) { return x.id === pj.getAttribute("data-projeto"); })[0]; if (p) abrir(p); return; }
      var lv = ev.target.closest("[data-levar]");
      if (lv && ganchos.aoLevar) { ganchos.aoLevar(lv.getAttribute("data-levar")); return; }
      var cr = ev.target.closest("[data-criar]");
      if (cr) {
        cr.disabled = true;
        Pj.criar({ nome: caixa.querySelector("#projeto-nome").value, finalidade: caixa.querySelector("#projeto-finalidade").value, material: caixa.querySelector("#projeto-material").value }).then(function (p) {
          cr.disabled = false; msg("Projeto criado.");
          return Pj.listar().then(function (lista) { desenharLista(lista || []); if (p) abrir(p); });
        }, function (e) { cr.disabled = false; msg("Não foi possível criar: " + e.message, true); });
      }
    };
  };

  BioInsight.telasProjetos = { desenhar: desenhar };
})();
