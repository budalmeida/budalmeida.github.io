/* BioInsight — aplicativo: estado, telas e eventos.
   Fluxo: Procedimento → Material (espécies compatíveis, finalidade, nível de detalhe) → Meio →
   Contexto → Dados → Resultado → Decisões → Relatório. No modo rápido, Meio e Contexto ficam na
   condição de referência e o app vai direto aos dados.
   O cálculo fica em js/nucleo.js; o desenho, em js/telas.js e js/ui/componentes.js.
   Scripts clássicos (sem módulos ES) para abrir também por duplo clique em file://. */

var BioInsight = window.BioInsight || {};

BioInsight.VERSAO_MOTOR = "0.7.0";
BioInsight.LIMITE_FREEMIUM = 5;

BioInsight.ETAPAS = [
  { id: "procedimento", nome: "Procedimento", icone: "i-procedimento", titulo: "Procedimento" },
  { id: "material", nome: "Material", icone: "i-material", titulo: "Material, finalidade e nível de detalhe" },
  { id: "meio", nome: "Meio", icone: "i-meio", titulo: "Meio e substrato" },
  { id: "contexto", nome: "Contexto", icone: "i-contexto", titulo: "Contexto do experimento" },
  { id: "dados", nome: "Dados", icone: "i-dados", titulo: "Coleta de dados" },
  { id: "resultado", nome: "Resultado", icone: "i-resultado", titulo: "Resultado" },
  { id: "decisoes", nome: "Decisões", icone: "i-decisoes", titulo: "Decisões" },
  { id: "relatorio", nome: "Relatório", icone: "i-relatorio", titulo: "Relatório e rastreabilidade" }
];
// fora do fluxo: abrem a qualquer momento
BioInsight.FERRAMENTAS = [
  { id: "conceitos", nome: "Conceitos", icone: "i-conceitos", titulo: "Conceitos e relações" },
  { id: "projetos", nome: "Projetos", icone: "i-projetos", titulo: "Projetos e registro" },
  { id: "curadoria", nome: "Curadoria", icone: "i-curadoria", titulo: "Curadoria das fontes" }
];

/* processo (bactéria ou fungo, para a biomassa) vem do grupo do organismo; substrato é o da espécie
   com parâmetros de batelada; o meio de cada procedimento fica em meio[proc] (etapa Meio e substrato).
   finalidade: id em BioInsight.FINALIDADES; objetivosAtivos: null = todos; objetivoManual: a ordem
   das decisões foi escolhida à mão (senão, vem dos objetivos pendentes); registro: análises do projeto. */
BioInsight.estado = {
  modo: "b2b", usosFreemium: 0, reino: "", procedimento: null, organismo: "", substrato: "", processo: "bacteria",
  objetivo: "produtividade", dados: {}, condicoes: {}, meio: {}, finalidade: "", objetivosAtivos: null, objetivoManual: false, registro: [],
  // nível de detalhe ("rapido" | "detalhado"); origens[proc][fator] = "exemplo"; mexido[proc]: a pessoa editou meio ou contexto
  modoDetalhe: "", origens: {}, mexido: {}, filtroContexto: null,
  projetoAtivo: null, registrosProjeto: [],
  // projeto aberto: material do projeto, outro só neste ensaio, ou comparação com outro material
  materialModo: "projeto", materialComparacao: "",
  // pesquisa de protocolo: "montar" (a pessoa monta) ou "protocolos" (parte dos protocolos do app)
  caminhoProtocolo: "montar", protocolosEscolhidos: [], protocoloPartida: "", planoBateladas: null,
  exemplo: null, ultimaAnalise: null, fonte: "tabela",
  conceitos: { proc: null, sub: "mapa", conceito: null }, curadoria: { aba: "fontes" }
};

(function () {
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return BioInsight.UI.esc(s); };
  var E = function () { return BioInsight.entrada; };
  var S = BioInsight.estado, P = function () { return BioInsight.PROCEDIMENTOS; };
  var ORGS = function () { return BioInsight.ORGANISMOS || []; };
  var guardar = function (k, v) { try { localStorage.setItem("bioinsight." + k, v); } catch (e) { /* armazenamento bloqueado: segue sem lembrar */ } };
  var lembrar = function (k) { try { return localStorage.getItem("bioinsight." + k); } catch (e) { return null; } };

  /* ---------- barra lateral, cabeçalho e modo ---------- */
  var desenharEtapas = function () {
    var atual = BioInsight.rotas.atual.tela, lista = $("etapas");
    lista.innerHTML = BioInsight.ETAPAS.map(function (e, i) {
      var travada = BioInsight.rotas.exige(e.id) && !S.ultimaAnalise;
      var feita = !travada && i < BioInsight.ETAPAS.map(function (x) { return x.id; }).indexOf(atual) || (e.id === "procedimento" && S.procedimento && atual !== "procedimento") || (e.id === "material" && S.organismo && S.modoDetalhe && atual !== "material") || (e.id === "dados" && S.ultimaAnalise);
      // meio e contexto num procedimento sem esses catálogos: etapa que não se aplica
      var pula = S.procedimento && ((e.id === "meio" && !BioInsight.meios.basesDe(S.procedimento).length) || (e.id === "contexto" && !BioInsight.contexto.temCatalogo(S.procedimento)));
      var estado = e.id === atual ? "atual" : travada ? "travada" : pula ? "pulada" : feita ? "feita" : "pendente";
      return "<li data-estado='" + estado + "'" + (e.id === atual ? " aria-current='step'" : "") + "><a href='#/" + e.id + "'" + (travada ? " aria-disabled='true' tabindex='-1'" : "") + " title='" + esc(e.nome) + (pula ? ": ainda não disponível para " + esc(P()[S.procedimento].nome) : "") + "'>" +
        "<span class='passo-num'>" + (estado === "feita" ? "✓" : pula ? "–" : i + 1) + "</span><svg class='passo-ic'><use href='#" + (travada ? "i-cadeado" : e.icone) + "'/></svg><span class='passo-nome'>" + esc(e.nome) + "</span></a></li>";
    }).join("");
    $("ferramentas").innerHTML = BioInsight.FERRAMENTAS.map(function (e) {
      var atualF = e.id === atual;
      return "<li data-estado='" + (atualF ? "atual" : "pendente") + "'" + (atualF ? " aria-current='page'" : "") + "><a href='#/" + e.id + "' title='" + esc(e.nome) + "'>" +
        "<span class='passo-num passo-num-icone'><svg class='passo-ic-num'><use href='#" + e.icone + "'/></svg></span><svg class='passo-ic'><use href='#" + e.icone + "'/></svg><span class='passo-nome'>" + esc(e.nome) + "</span></a></li>";
    }).join("");
  };

  var desenharCabecalho = function () {
    var r = BioInsight.rotas.atual, et = BioInsight.ETAPAS.filter(function (e) { return e.id === r.tela; })[0];
    var ferramenta = BioInsight.FERRAMENTAS.filter(function (e) { return e.id === r.tela; })[0];
    if (ferramenta) {
      $("barra-etapa").textContent = "Biblioteca";
      $("barra-titulo").textContent = ferramenta.titulo;
      document.title = ferramenta.titulo + " · BioInsight";
      return;
    }
    var i = BioInsight.ETAPAS.indexOf(et);
    $("barra-etapa").textContent = "Etapa " + (i + 1) + " de " + BioInsight.ETAPAS.length;
    $("barra-titulo").textContent = r.tela === "dados" && S.procedimento ? P()[S.procedimento].nome : r.tela === "resultado" && S.ultimaAnalise ? "Resultado" : et.titulo;
    var chips = [], fin = S.finalidade && BioInsight.finalidades.obter(S.finalidade);
    if (S.projetoAtivo) chips.push(["Projeto", S.projetoAtivo.nome]);
    if (S.organismo) chips.push(["Material", S.organismo.split(" — ")[0]]);
    if (fin) chips.push(["Finalidade", fin.curto]);
    if (S.procedimento && r.tela !== "dados") chips.push(["Procedimento", P()[S.procedimento].nome]); // nos Dados o nome já é o título
    var meioTxt = S.procedimento ? BioInsight.telasMeio.resumoCurto(S.procedimento, S.meio[S.procedimento]) : "";
    if (meioTxt) chips.push(["Meio", meioTxt]);
    var ctxTxt = S.procedimento ? BioInsight.telasContexto.resumoCurto(S.procedimento, S.condicoes[S.procedimento]) : "";
    if (ctxTxt) chips.push(["Contexto", ctxTxt]);
    if (S.modoDetalhe && temMontagem(S.procedimento)) chips.push(["Detalhe", S.modoDetalhe === "rapido" ? "modo rápido" : "detalhado"]);
    // a ordem das decisões fica só na tela de decisões ("Ordenar por"), onde ela muda alguma coisa
    // o chip do projeto tem um ✕ para fechar o projeto e seguir sem ele
    $("chips-selecao").innerHTML = chips.map(function (c) {
      return "<span class='chip-selecao'><small>" + esc(c[0]) + "</small>" + esc(c[1]) + (c[0] === "Projeto" ? "<button type='button' class='chip-fechar' data-fechar-projeto title='Fechar o projeto e seguir sem ele' aria-label='Fechar o projeto'>×</button>" : "") + "</span>";
    }).join("");
    document.title = et.titulo + " · BioInsight";
  };

  var atualizarUso = function () { $("uso-freemium").textContent = S.usosFreemium + " de " + BioInsight.LIMITE_FREEMIUM + " interpretações neste mês"; };

  BioInsight.definirModo = function (modo) {
    S.modo = modo;
    document.body.setAttribute("data-modo", modo);
    var botoes = document.querySelectorAll(".modo button");
    for (var i = 0; i < botoes.length; i++) botoes[i].setAttribute("aria-pressed", String(botoes[i].getAttribute("data-modo") === modo));
    if (S.ultimaAnalise) desenharDecisoesAtuais();
  };

  var avisar = function (texto) {
    var el = $("aviso-rota");
    el.textContent = texto; el.hidden = !texto;
    clearTimeout(avisar.t);
    if (texto) avisar.t = setTimeout(function () { el.hidden = true; }, 5000);
  };

  /* ---------- 2. material: só as espécies compatíveis com o procedimento ---------- */
  var organismosDe = function (id, reino) {
    return ORGS().filter(function (o) { return (!id || o.procedimentos.indexOf(id) >= 0) && (!reino || o.reino === reino); });
  };
  var compativel = function (nome, id) {
    var n = String(nome || "").trim().toLowerCase();
    return organismosDe(id, "").some(function (o) { return o.nome.toLowerCase() === n; });
  };
  /* Fichas do procedimento que falam desta espécie (no contexto da ficha ou no título): pelo gênero
     ("Solanum") ou pela forma abreviada ("S. cerevisiae"); linhagens celulares, pelo nome ("CHO"). */
  var fichasDaEspecie = function (id, nome) {
    var base = String(nome || "").split(" — ")[0].split(" (")[0].trim(), pal = base.split(/\s+/);
    if (/^c[ée]lulas$/i.test(pal[0])) pal = pal.slice(1);
    if (!pal[0]) return 0;
    var genero = pal[0].split("-")[0], termos = [genero.toLowerCase()];
    if (pal[1] && /^[a-z]/.test(pal[1])) termos.push((genero[0] + ". " + pal[1]).toLowerCase());
    return (BioInsight.FICHAS || []).filter(function (f) {
      var t = (((f.contexto || {}).especie || "") + " " + (f.titulo || "")).toLowerCase();
      return f.procedimento === id && termos.some(function (x) { return t.indexOf(x) >= 0; });
    }).length;
  };
  var fichasDoProc = function (id) { return (BioInsight.FICHAS || []).filter(function (f) { return f.procedimento === id; }).length; };
  var desenharMaterial = function () {
    var id = S.procedimento;
    $("material-proc").textContent = id ? P()[id].nome : "";
    if (!id) {
      $("material-nota").innerHTML = "Escolha o procedimento primeiro. <a href='#/procedimento'>Ir para Procedimento</a>";
      $("cartoes-especies").innerHTML = ""; return;
    }
    var lista = organismosDe(id, S.reino).concat(S.reino ? organismosDe(id, "").filter(function (o) { return o.reino !== S.reino; }) : []);
    // projeto aberto: o material dele já vem escolhido e a lista de espécies fica fechada; ela abre
    // só para usar outro material neste ensaio ou para escolher o material de comparação
    var pj = S.projetoAtivo, pm = pj && pj.material, pmServe = !!pm && compativel(pm, id);
    var modo = pmServe ? (S.materialModo || "projeto") : "";
    if (modo === "comparar") lista = lista.filter(function (o) { return o.nome !== pm; });
    desenharResumoProjeto(id, pmServe, modo);
    $("cartao-material").hidden = modo === "projeto";
    $("material-titulo").textContent = modo === "comparar" ? "Comparar com que material?" : "Com que material?";
    var notaProjeto = !pm ? "" : modo === "comparar" ? "Escolha o material para comparar com o do projeto (" + pm + "). Na tabela de Dados, cada tratamento diz em que material foi feito, e o app compara os dois. "
      : modo === "outro" ? "Material só deste ensaio; o do projeto continua " + pm + ". "
      : pmServe ? "" : "O material do projeto \"" + pj.nome + "\" (" + pm + ") não entra em " + P()[id].nome + ": escolha o deste ensaio. ";
    $("material-nota").textContent = notaProjeto + (lista.length ? "Espécies com dados no app para " + P()[id].nome + " (" + fichasDoProc(id) + " fichas do procedimento). Escolha uma ou informe outra abaixo."
      : "Nenhum material do catálogo está ligado a " + P()[id].nome + ". Informe o material abaixo.");
    var marcado = modo === "comparar" ? S.materialComparacao : S.organismo;
    // só o que distingue uma espécie da outra: fichas da espécie e, se variar, quantas finalidades
    var nfs = lista.map(function (o) { return FIN().disponiveis(o.nome, id).length; }), nfVaria = nfs.some(function (x) { return x !== nfs[0]; });
    $("cartoes-especies").innerHTML = lista.map(function (o, i) {
      var n = fichasDaEspecie(id, o.nome), nf = nfs[i], partes = o.nome.split(" — ");
      var rodape = (n ? "<span class='chip chip-ok'>" + n + " ficha" + (n > 1 ? "s" : "") + " desta espécie</span>" : "") + (nf && nfVaria ? "<span class='chip chip-neutro'>" + nf + " finalidade" + (nf > 1 ? "s" : "") + "</span>" : "");
      return "<button type='button' class='cartao-especie' data-especie='" + esc(o.nome) + "' aria-pressed='" + (marcado === o.nome) + "'>" +
        "<strong>" + esc(partes[0]) + "</strong>" + (partes[1] ? "<span>" + esc(partes[1]) + "</span>" : "<span>" + esc(o.nivel) + "</span>") +
        (rodape ? "<span class='cartao-proc-rodape'>" + rodape + "</span>" : "") + "</button>";
    }).join("");
    var modos = { "modo-rapido": "rapido", "modo-detalhado": "detalhado" };
    Object.keys(modos).forEach(function (b) { $(b).setAttribute("aria-pressed", String(S.modoDetalhe === modos[b])); });
    // sem catálogo de meio nem de contexto, não há o que detalhar: dizer isso antes do clique
    var monta = temMontagem(id);
    $("modo-rapido").innerHTML = monta ? TEXTO_MODO.rapido : "<strong>Ir para os dados</strong><span>" + esc(P()[id].nome) + " analisa os dados com as fichas do procedimento.</span>";
    $("modo-detalhado").innerHTML = monta ? TEXTO_MODO.detalhado : "<strong>Montagem detalhada</strong><span>Ainda não disponível: " + esc(P()[id].nome) + " não tem catálogo de meio nem de dados de contexto. Hoje, só os procedimentos marcados como completos têm.</span>";
    $("modo-detalhado").disabled = !monta;
  };
  /* Resumo do projeto aberto na etapa Material: o material e a finalidade dele, com as saídas
     "usar outro material só neste ensaio" e "comparar com outro material". */
  var desenharResumoProjeto = function (id, pmServe, modo) {
    var caixa = $("cartao-projeto-material"), pj = S.projetoAtivo;
    caixa.hidden = !pmServe;
    if (!pmServe) { caixa.innerHTML = ""; return; }
    var f = pj.finalidade && FIN().obter(pj.finalidade);
    var botao = function (m, texto, classe) { return "<button type='button' class='botao " + (classe || "botao-claro") + " botao-pequeno' data-material-modo='" + m + "'>" + texto + "</button>"; };
    caixa.innerHTML = "<h2>Do projeto \"" + esc(pj.nome) + "\"</h2>" +
      "<dl class='resumo-projeto'><dt>Material</dt><dd>" + (modo === "outro" ? "<s>" + esc(pj.material) + "</s> → neste ensaio: <strong>" + esc(S.organismo || "escolha abaixo") + "</strong>" : esc(pj.material)) + "</dd>" +
      (modo === "comparar" ? "<dt>Comparar com</dt><dd><strong>" + esc(S.materialComparacao || "escolha abaixo") + "</strong></dd>" : "") +
      "<dt>Finalidade</dt><dd>" + esc(f ? f.rotulo : pj.finalidade) + " <span class='nota-inline'>troca só em Projetos</span></dd></dl>" +
      "<p class='acoes'>" + (modo === "projeto" ? botao("outro", "Usar outro material só neste ensaio") + botao("comparar", "Comparar com outro material")
        : botao("projeto", "Voltar ao material do projeto") + (modo === "outro" ? botao("comparar", "Comparar com outro material") : botao("outro", "Usar outro material só neste ensaio"))) + "<button type='button' class='link-botao' data-fechar-projeto>Fechar projeto</button></p>";
  };
  /* Fechar o projeto: a análise segue sem ele (material e finalidade ficam, mas já não vêm do projeto). */
  var fecharProjeto = function () {
    if (!S.projetoAtivo) return;
    var nome = S.projetoAtivo.nome;
    S.projetoAtivo = null; S.registrosProjeto = []; S.registro = []; S.materialModo = "projeto"; S.materialComparacao = "";
    if (S.procedimento) desenharMaterial();
    desenharFinalidade(); desenharObjetivos(); desenharCabecalho(); mostrarBotaoRegistrar();
    if (BioInsight.rotas.atual && BioInsight.rotas.atual.tela === "projetos") desenharProjetos();
    avisar("Projeto \"" + nome + "\" fechado. A análise segue sem ele; para abrir de novo, vá em Projetos.");
  };
  var definirModoMaterial = function (m) {
    var pm = S.projetoAtivo && S.projetoAtivo.material;
    S.materialModo = m;
    if (m !== "comparar") S.materialComparacao = "";
    // voltar ou comparar: o material do ensaio é o do projeto (o de comparação entra nos tratamentos)
    if ((m === "projeto" || m === "comparar") && pm && S.organismo !== pm) definirOrganismo(pm);
    $("campo-organismo").value = m === "comparar" ? S.materialComparacao : S.organismo;
    desenharMaterial(); desenharObjetivos(); desenharCabecalho();
  };
  var temMontagem = function (id) { return !!id && (BioInsight.meios.basesDe(id).length > 0 || BioInsight.contexto.temCatalogo(id)); };
  var TEXTO_MODO = {
    rapido: "<strong>Modo rápido</strong><span>Parte da condição de referência: meio padrão e dados de contexto da literatura (ou ilustrativos, marcados). Vai direto aos dados.</span>",
    detalhado: "<strong>Montagem detalhada</strong><span>Meio e componentes, material, ferramentas, etapas de preparo e desinfestação com tempos, ambiente e EPI.</span>"
  };
  var montarEspecies = function () {
    var lista = $("lista-especies"), vistos = {};
    lista.innerHTML = "";
    organismosDe(S.procedimento, S.reino).concat(S.procedimento ? organismosDe("", S.reino) : []).forEach(function (o) {
      if (vistos[o.nome]) return; vistos[o.nome] = true;
      var op = document.createElement("option"); op.value = o.nome; lista.appendChild(op);
    });
  };
  var infoOrganismo = function () {
    var nome = S.organismo.trim().toLowerCase();
    // "outra espécie": vale, mas sem fichas para a combinação
    var fora = nome && S.procedimento && !compativel(S.organismo, S.procedimento) ? "<span class='chip chip-aviso'>fora do catálogo de " + esc(P()[S.procedimento].nome) + "</span><span class='nota-inline'>Sem fichas para esta combinação: a análise usa as fichas gerais do procedimento.</span> " : "";
    // a espécie do catálogo já aparece marcada no cartão; aqui só o aviso de espécie fora do catálogo
    $("info-organismo").innerHTML = fora;
  };
  /* ---------- finalidade: o que se quer entregar (dados/finalidades.js) ---------- */
  var FIN = function () { return BioInsight.finalidades; };
  var temFinalidades = function (id) {
    return [""].concat(organismosDe(id, "").map(function (o) { return o.nome; })).some(function (n) { return FIN().disponiveis(n, id).length; });
  };
  var desenharFinalidade = function () {
    var lista = FIN().disponiveis(S.organismo, S.procedimento), sel = $("campo-finalidade");
    // com um projeto aberto, a finalidade dele vale mesmo antes de escolher o material
    var doProjeto = S.projetoAtivo && S.projetoAtivo.finalidade;
    if (doProjeto && lista.indexOf(doProjeto) < 0 && FIN().obter(doProjeto)) lista = [doProjeto].concat(lista);
    if (S.finalidade && lista.indexOf(S.finalidade) < 0) definirFinalidade("", true);
    var porProc = S.procedimento && (BioInsight.FINALIDADE_POR || {})[S.procedimento] === "procedimento";
    // procedimento sem finalidade no catálogo (teste de germinação, Bradford…): a finalidade é a do
    // próprio ensaio, então nem o campo nem os objetivos aparecem
    var semFin = !!S.procedimento && !doProjeto && !lista.length && !temFinalidades(S.procedimento);
    sel.closest("label").hidden = semFin || !!doProjeto; $("info-finalidade").hidden = semFin || !!doProjeto; $("cartao-objetivos").hidden = semFin;
    sel.innerHTML = "<option value=''>" + (lista.length ? "escolha a finalidade" : S.organismo ? "ainda sem finalidades para esta escolha" : "escolha o material primeiro") + "</option>" +
      lista.map(function (id) { return "<option value='" + id + "'" + (id === S.finalidade ? " selected" : "") + ">" + esc(FIN().obter(id).rotulo) + "</option>"; }).join("");
    sel.disabled = !lista.length;
    var f = S.finalidade && FIN().obter(S.finalidade);
    $("info-finalidade").innerHTML = f ? esc(f.explica) + " <span class='nota-inline'>" + f.objetivos.length + " objetivos · veja abaixo</span>"
      : porProc ? "<span class='nota-inline'>Neste procedimento a finalidade vem do ensaio, não do material.</span>" : "";
  };
  var definirFinalidade = function (id, semDesenhar) {
    if (S.finalidade !== id) { S.finalidade = id; S.objetivosAtivos = null; S.objetivoManual = false; }
    if (!semDesenhar) { desenharFinalidade(); desenharObjetivos(); desenharCabecalho(); }
  };

  /* Objetivos da finalidade (tela de procedimento): ativar, ver onde cada um é medido e a ordem derivada. */
  var ordemDerivada = function () {
    return S.finalidade && S.procedimento ? FIN().objetivoDoPasso(S.finalidade, S.procedimento, S.registro, S.objetivosAtivos) : null;
  };
  /* Objetivos na etapa 2: só a lista curta dos marcados; marcar e desmarcar, com onde cada um é
     medido e a meta, fica no modal "Ajustar objetivos" (menos coisa na tela). */
  var htmlListaObjetivos = function (f) {
    var ativos = S.objetivosAtivos;
    return "<ul class='lista-objetivos'>" + f.objetivos.map(function (o) {
      var on = !ativos || ativos.indexOf(o.id) >= 0;
      var onde = o.teste ? "medido em " + (P()[o.teste.proc] ? P()[o.teste.proc].nome : o.teste.proc) : "conferido à mão";
      var aqui = o.teste && o.teste.proc === S.procedimento;
      return "<li" + (aqui ? " class='objetivo-aqui'" : "") + "><label><input type='checkbox' data-objetivo='" + esc(o.id) + "'" + (on ? " checked" : "") + "> " + esc(o.rotulo) + "</label>" +
        "<span class='nota-inline'>" + esc(onde) + (aqui ? " (este procedimento)" : "") + " · " + (o.origemAlvo === "pesquisador" ? "sem meta prévia: o pesquisador define" : o.origemAlvo === "laboratorio" ? "meta do laboratório" : "meta com fonte") + "</span></li>";
    }).join("") + "</ul>";
  };
  var desenharObjetivos = function () {
    var caixa = $("objetivos-finalidade"); if (!caixa) return;
    var f = S.finalidade && FIN().obter(S.finalidade);
    if (!f) {
      caixa.innerHTML = "<p class='nota' style='margin-top:0'>Sem finalidade escolhida: as decisões seguem a ordem padrão (dá para trocar na tela de Decisões).</p>";
    } else {
      var ativos = S.objetivosAtivos, marcados = f.objetivos.filter(function (o) { return !ativos || ativos.indexOf(o.id) >= 0; });
      var aqui = marcados.filter(function (o) { return o.teste && o.teste.proc === S.procedimento; }), fora = marcados.length - aqui.length;
      caixa.innerHTML = "<p class='nota' style='margin-top:0'><strong>" + esc(f.rotulo) + ".</strong> " + esc(f.explica) + "</p>" +
        (aqui.length ? "<p class='objetivos-curtos'>Este ensaio mede: " + aqui.map(function (o) { return "<span class='chip chip-neutro'>" + esc(o.rotulo) + "</span>"; }).join(" ") + "</p>"
          : "<p class='nota'>Nenhum objetivo marcado é medido neste procedimento.</p>") +
        "<p class='acoes acoes-justas'><button type='button' class='botao botao-claro botao-pequeno' id='ajustar-objetivos'>Ajustar objetivos (" + marcados.length + " de " + f.objetivos.length + ")</button>" +
        (fora ? "<span class='nota-inline'>+ " + fora + " medido" + (fora > 1 ? "s" : "") + " em outros procedimentos</span>" : "") + "</p>";
    }
    var d = ordemDerivada();
    if (d && !S.objetivoManual && d !== S.objetivo) definirObjetivo(d);
    desenharCaminhoProtocolo();
    if ($("nota-ordem")) $("nota-ordem").textContent = S.objetivoManual ? "Ordem escolhida por você. Ela vale até trocar a finalidade." :
      d ? "Ordem derivada dos objetivos ainda não alcançados que este procedimento mede. Pode ser trocada aqui ou na tela de decisões." :
        "O objetivo ordena as opções de decisão. Pode ser trocado depois, na tela de decisões, sem refazer a análise.";
  };
  var abrirObjetivos = function () {
    var f = S.finalidade && FIN().obter(S.finalidade); if (!f) return;
    BioInsight.UI.modal.abrir({ titulo: "Objetivos da finalidade", sub: esc(f.rotulo), classe: "modal-objetivos",
      corpo: "<p class='nota' style='margin-top:0'>" + esc(f.explica) + "</p><div id='modal-lista-objetivos'>" + htmlListaObjetivos(f) + "</div>" +
        "<p class='acoes'><button type='button' class='botao' data-fechar-modal>Pronto</button></p>" });
  };
  var marcarObjetivo = function (el) {
    var f = FIN().obter(S.finalidade); if (!f) return;
    var ativos = S.objetivosAtivos || f.objetivos.map(function (o) { return o.id; });
    var id = el.getAttribute("data-objetivo");
    ativos = el.checked ? ativos.concat(ativos.indexOf(id) < 0 ? [id] : []) : ativos.filter(function (x) { return x !== id; });
    S.objetivosAtivos = ativos.length === f.objetivos.length ? null : ativos;
    desenharObjetivos(); desenharCabecalho();
  };

  /* Pesquisa de protocolo: comparar tratamentos que a pessoa monta, ou partir dos protocolos do app
     (dados/protocolos.js, tirados dos POPs): os desenhos marcados viram tratamentos na tabela de Dados.
     Na etapa 2 fica o resumo; a lista dos protocolos, com fontes e POPs, abre num modal. */
  var linkFichaId = function (id) {
    var fi = (BioInsight.FICHAS || []).filter(function (x) { return x.id === id; })[0]; if (!fi) return esc(id);
    return "<a href='" + (fi.doi ? "https://doi.org/" + esc(fi.doi) : "#/conceitos") + "' target='_blank' rel='noopener' title='" + esc(String(fi.autores || "").split(/[,;]/)[0] + " (" + fi.ano + "). " + fi.titulo) + "'>" + esc(id) + "</a>";
  };
  var partidaAtual = function (PR) { return S.protocoloPartida || PR.partida.texto; };
  // textos de cada procedimento (dados/protocolos.js: textos); o padrão é o dos tratamentos
  var textosProtocolo = function (PR) {
    var t = (PR && PR.textos) || {};
    return { titulo: t.titulo || "Como montar os tratamentos", montar: t.montar || "Eu monto os tratamentos", partir: t.partir || "Partir de protocolos do app",
      notaMontar: t.notaMontar || "Você escreve os tratamentos na etapa Dados; lá há um guia do que anotar" + (S.procedimento === "desinfestacao" ? " e um montador de tratamento." : "."),
      linha: t.linha || "tratamento", linhas: t.linhas || "tratamentos", falta: t.falta || "Falta anotar explantes e as medidas.",
      levar: function (n) { return t.levar ? t.levar.replace("{n}", n) : "Levar " + n + " " + (n > 1 ? t.linhas || "tratamentos" : t.linha || "tratamento") + " para a tabela de Dados"; } };
  };
  var desenharCaminhoProtocolo = function () {
    var caixa = $("caminho-protocolo"); if (!caixa) return;
    var Pr = BioInsight.protocolos, PR = S.procedimento && Pr.de(S.procedimento);
    // na pesquisa de protocolo (planta) e, na CIM e no etanol, com qualquer finalidade
    var mostra = !!S.procedimento && (S.finalidade === "planta.pesquisa-protocolo" || !!(PR && PR.sempre));
    caixa.hidden = !mostra;
    if (!mostra) { caixa.innerHTML = ""; return; }
    var cam = S.caminhoProtocolo || "montar", T = textosProtocolo(PR);
    var radio = function (v, titulo) {
      return "<label class='opcao-caminho'><input type='radio' name='caminho-protocolo' value='" + v + "'" + (cam === v ? " checked" : "") + "> <strong>" + titulo + "</strong></label>";
    };
    var html = "<h3 class='sub'>" + esc(T.titulo) + "</h3><div class='caminhos caminhos-lado'>" +
      radio("montar", esc(T.montar)) + radio("protocolos", esc(T.partir)) + "</div>";
    if (cam === "montar") html += "<p class='nota'>" + esc(T.notaMontar) + "</p>";
    else if (!PR) html += "<p class='nota'>Ainda não há protocolos prontos para " + esc(P()[S.procedimento].nome) + ". Use \"Eu monto os tratamentos\".</p>";
    else {
      var marcados = (S.protocolosEscolhidos || []).filter(function (id) { return PR.desenhos.some(function (d) { return d.id === id; }); });
      var n = marcados.length ? Pr.paraTabela(S.procedimento, marcados, partidaAtual(PR)).length : 0;
      html += "<p class='nota'>" + esc(PR.partida.rotulo || "Partida") + ": <code>" + esc(partidaAtual(PR)) + "</code>" + (marcados.length ? " · " + marcados.map(function (id) { return esc(PR.desenhos.filter(function (d) { return d.id === id; })[0].titulo); }).join(", ") : " · nenhum protocolo marcado") + "</p>" +
        "<p class='acoes acoes-justas'><button type='button' class='botao botao-claro botao-pequeno' id='escolher-protocolos'>Escolher protocolos (" + PR.desenhos.length + " prontos)</button>" +
        (n ? "<button type='button' class='botao botao-pequeno' id='levar-protocolos'>" + esc(T.levar(n)) + "</button>" : "") + "</p>";
    }
    caixa.innerHTML = html;
  };
  var htmlProtocolos = function () {
    var Pr = BioInsight.protocolos, PR = Pr.de(S.procedimento), marcados = S.protocolosEscolhidos || [], partida = partidaAtual(PR);
    return "<label class='campo-largo'>" + esc(PR.partida.rotulo || "Tratamento de partida") + " <span class='nota-inline'>" + esc(PR.partida.dica || "entra em todos, como controle comum") + "</span><input type='text' id='protocolo-partida' value='" + esc(partida) + "'></label>" +
      "<p class='nota'>" + esc(PR.partida.nota) + (PR.partida.fontes.length ? " Fontes: " + PR.partida.fontes.map(linkFichaId).join(", ") + "." : "") + "</p>" +
      "<ul class='lista-protocolos'>" + PR.desenhos.map(function (d) {
        return "<li><label><input type='checkbox' data-desenho='" + d.id + "'" + (marcados.indexOf(d.id) >= 0 ? " checked" : "") + "> <strong>" + esc(d.titulo) + "</strong>: " + esc(d.compara) + ".</label>" +
          "<span class='protocolo-tratamentos'>" + Pr.linhas(S.procedimento, [d.id], partida).map(function (n) { return "<code>" + esc(n) + "</code>"; }).join(" ") + "</span>" +
          "<span class='nota-inline'>Fontes: " + d.fontes.map(linkFichaId).join(", ") + (d.ilustrativo ? ". " + esc(d.ilustrativo) : "") + "</span>" +
          (BioInsight.pops.obter(d.pop) ? " <button type='button' class='botao botao-claro botao-pequeno' data-pop='" + d.pop + "'>Ver o POP</button>" : "") + "</li>";
      }).join("") + "</ul>" +
      "<p class='acoes'><button type='button' class='botao' data-fechar-modal>Pronto</button></p>";
  };
  var abrirProtocolos = function () {
    if (!BioInsight.protocolos.de(S.procedimento)) return;
    BioInsight.UI.modal.abrir({ titulo: "Protocolos prontos", sub: esc(P()[S.procedimento].nome), classe: "modal-protocolos", corpo: htmlProtocolos() });
  };
  /* Põe linhas na 1ª tabela de Dados (tratamentos, concentrações da CIM ou tempos do etanol): as que já
     têm conteúdo ficam; o exemplo intocado sai. ordem: -1 do maior para o menor (CIM), 1 do menor para
     o maior (tempos), 0 na ordem em que vieram. */
  var adicionarTratamentos = function (proc, nomes, ordem) {
    if (!S.dados[proc] || (S.exemplo && S.exemplo.id === proc && !S.exemplo.editado)) { S.dados[proc] = E().vazio(proc); S.exemplo = null; $("selo-exemplo").hidden = true; }
    var esq = E().esquema(proc), td = esq.tabelas[0], dados = S.dados[proc], t = td && dados.tabelas[td.id];
    if (!t) return 0;
    var cheias = t.linhas.filter(function (l) { return l.some(function (c) { return String(c || "").trim(); }); });
    var ja = cheias.map(function (l) { return String(l[0] || "").trim(); }), novos = nomes.filter(function (n) { return ja.indexOf(n) < 0; });
    t.linhas = cheias.concat(novos.map(function (n) { return E().linhaVazia(esq, td, dados, n); }));
    if (ordem) {
      var k = function (l) { var v = parseFloat(String(l[0]).replace(",", ".")); return isFinite(v) ? v : ordem * Infinity; };
      t.linhas.sort(function (a, b) { var x = k(a), y = k(b); return x === y ? 0 : (x < y ? -1 : 1) * ordem; });
    }
    while (t.linhas.length < (td.minLinhas || 1)) t.linhas.push(E().linhaVazia(esq, td, dados));
    S.fonte = "tabela";
    return novos.length;
  };

  var COR_FAMILIA = { "Bioprocessos e microbiologia": "verde", "Cultura de tecidos vegetais e sementes": "oliva", "Cultura de células animais": "rosa", "Biologia molecular": "ciano", "Microbiologia aplicada e bioquímica": "azul" };
  var desenharGaleria = function () {
    var html = Object.keys(P()).filter(function (id) { return id !== "batelada" && !completo(id); }).map(function (id) {
      var p = P()[id];
      return "<article class='cartao-exemplo cor-" + (COR_FAMILIA[p.familia] || "verde") + "'><p class='familia'>" + esc(p.familia) + "</p><h3>" + esc(p.nome) + "</h3><p>" + esc(p.descricao) + "</p>" +
        "<button type='button' class='botao botao-pequeno' data-exemplo='" + id + "'>Abrir exemplo</button></article>";
    }).join("");
    html += (BioInsight.BATELADAS || []).map(function (b) {
      return "<article class='cartao-exemplo cor-verde'><p class='familia'>Cultivo em batelada · " + esc(b.selo) + "</p><h3>" + esc(b.titulo) + "</h3><p>" + esc(b.resumo) + "</p>" +
        "<button type='button' class='botao botao-pequeno' data-batelada='" + b.id + "'>Abrir exemplo</button></article>";
    }).join("");
    $("galeria-exemplos").innerHTML = html;
  };

  /* ---------- 1. procedimento ---------- */
  /* Os procedimentos completos (contexto, meio, decisões com fonte e POPs) aparecem como cartões
     grandes, com o que cada um pede (material, bancada, equipamentos, contexto, POPs) e a ficha em
     modal; os demais ficam recolhidos em "Em construção", por família. */
  var completo = function (id) { return BioInsight.contexto.temCatalogo(id); };
  var desenharCatalogo = function () {
    var TP = BioInsight.telasProcedimento, grupos = {}, ordem = [];
    $("catalogo").innerHTML = TP.completos().map(function (id) { return TP.htmlCartao(id, S.procedimento === id); }).join("");
    Object.keys(P()).forEach(function (id) {
      if (completo(id)) return;
      var fam = P()[id].familia || "Outros";
      if (!grupos[fam]) { grupos[fam] = []; ordem.push(fam); }
      grupos[fam].push(id);
    });
    var cartao = function (id) {
      var p = P()[id], n = (BioInsight.CATALOGO_DECISOES[id] || []).length;
      return "<button type='button' class='cartao-proc cor-" + TP.cor(id) + "' data-proc='" + id + "' aria-pressed='" + (S.procedimento === id) + "'>" +
        "<strong>" + esc(p.nome) + "</strong><span>" + esc(p.descricao) + "</span><span class='cartao-proc-rodape'><span class='chip chip-neutro'>" + n + " opções de decisão</span></span></button>";
    };
    $("catalogo-construcao").innerHTML = ordem.map(function (fam) { return "<h3 class='sub'>" + esc(fam) + "</h3><div class='grade-procedimentos'>" + grupos[fam].map(cartao).join("") + "</div>"; }).join("");
    if (S.procedimento && !completo(S.procedimento)) $("painel-construcao").open = true;
  };
  var abrirFicha = function (id, aba) {
    var p = P()[id];
    BioInsight.UI.modal.abrir({ titulo: p.nome, sub: esc(p.familia), corpo: BioInsight.telasProcedimento.htmlFicha(id), aba: aba, classe: "modal-ficha cor-" + BioInsight.telasProcedimento.cor(id) });
  };
  var abrirPop = function (idOpcao) {
    var pop = BioInsight.pops.obter(idOpcao); if (!pop) return;
    var proc = idOpcao.split(".")[0];
    BioInsight.UI.modal.abrir({ titulo: pop.titulo, sub: "POP · " + esc(P()[proc] ? P()[proc].nome : proc), corpo: BioInsight.telasProcedimento.htmlPop(idOpcao), classe: "modal-pop cor-" + BioInsight.telasProcedimento.cor(proc) });
  };
  BioInsight.abrirPop = abrirPop;
  /* Projeto aberto: o material dele vale no procedimento, se servir; sem procedimento, vale se for do
     catálogo. forcar (ao abrir o projeto) troca o material escolhido antes; senão só preenche o vazio. */
  var materialDoProjeto = function (forcar) {
    var m = S.projetoAtivo && S.projetoAtivo.material;
    if (!m || S.organismo === m || (S.organismo && !forcar)) return;
    if (S.procedimento ? !compativel(m, S.procedimento) : !ORGS().some(function (o) { return o.nome === m; })) return;
    definirOrganismo(m);
  };
  var selecionarProcedimento = function (id) {
    if (S.procedimento !== id) {
      // trocar de procedimento: o material do anterior só fica se também servir a este
      if (S.organismo && organismosDe(id, "").length && !compativel(S.organismo, id)) definirOrganismo("");
      S.procedimento = id; S.fonte = "tabela";
      S.caminhoProtocolo = "montar"; S.protocolosEscolhidos = []; S.protocoloPartida = "";
    }
    materialDoProjeto(false);
    if (!S.dados[id]) S.dados[id] = E().vazio(id);
    // meio padrão do procedimento, se ainda não houver (a pessoa edita na etapa Meio e substrato)
    if (!S.meio[id] && BioInsight.meios.basesDe(id).length) S.meio[id] = { base: BioInsight.meios.padrao(id) };
    if (BioInsight.destacarNoGrafo) BioInsight.destacarNoGrafo("p:" + id);
    montarEspecies();
    desenharCatalogo();
    desenharFinalidade();
    desenharObjetivos();
  };

  /* ---------- nível de detalhe ---------- */
  /* Modo rápido: condição de referência (meio padrão, contexto vazio = referência, finalidade do
     exemplo) e direto aos dados. Se a pessoa já mexeu no meio ou no contexto, isso fica. */
  var escolherRapido = function () {
    var id = S.procedimento;
    if (!id) { BioInsight.rotas.ir("procedimento"); return; }
    S.modoDetalhe = "rapido";
    if (!S.organismo) {
      var sug = organismosDe(id, S.reino)[0] || organismosDe(id, "")[0];
      if (sug) { definirOrganismo(sug.nome); avisar("Material de referência: " + sug.nome + ". Pode trocar em Material."); }
    }
    if (!S.mexido[id]) {
      if (BioInsight.meios.basesDe(id).length) S.meio[id] = { base: BioInsight.meios.padrao(id) };
      S.condicoes[id] = {}; S.origens[id] = {};
    }
    var fex = (BioInsight.FINALIDADE_EXEMPLO || {})[id];
    if (!S.finalidade && fex && FIN().disponiveis(S.organismo, id).indexOf(fex) >= 0) definirFinalidade(fex, true);
    BioInsight.rotas.ir("dados");
  };
  var escolherDetalhado = function () {
    var id = S.procedimento;
    if (!id) { BioInsight.rotas.ir("procedimento"); return; }
    S.modoDetalhe = "detalhado";
    BioInsight.rotas.ir(BioInsight.meios.basesDe(id).length ? "meio" : BioInsight.contexto.temCatalogo(id) ? "contexto" : "dados");
  };

  /* ---------- 3. meio e substrato ---------- */
  var desenharMeio = function () {
    BioInsight.telasMeio.desenhar($("corpo-meio"), S.procedimento, S, {
      aoMudar: function () { if (S.procedimento) S.mexido[S.procedimento] = true; desenharCabecalho(); },
      aoConceito: function (k) {
        S.conceitos = { proc: (BioInsight.PROCS_CONCEITOS || []).indexOf(S.procedimento) >= 0 ? S.procedimento : S.conceitos.proc, sub: "mapa", conceito: k };
        BioInsight.rotas.ir("conceitos", "mapa");
      }
    });
    $("ir-dados-meio").hidden = !S.procedimento;
    $("ir-dados-meio").textContent = S.procedimento && BioInsight.contexto.temCatalogo(S.procedimento) ? "Contexto do experimento →" : "Ir aos dados →";
  };

  /* ---------- 4. contexto do experimento (js/telas-contexto.js) ---------- */
  var desenharContexto = function () {
    BioInsight.telasContexto.desenhar($("corpo-contexto"), S.procedimento, S, {
      aoMudar: function () { if (S.procedimento) S.mexido[S.procedimento] = true; desenharCabecalho(); }
    });
    $("ir-dados-contexto").hidden = !S.procedimento;
  };
  /* Faixa acima da tabela: de onde vêm meio e contexto (referência, exemplo ou informado). */
  var desenharFaixaContexto = function () {
    var id = S.procedimento, el = $("faixa-contexto"), X = BioInsight.contexto;
    var temMeio = id && BioInsight.meios.basesDe(id).length, temCtx = id && X.temCatalogo(id);
    if (!temMeio && !temCtx) { el.hidden = true; el.innerHTML = ""; return; }
    var valores = S.condicoes[id] || {}, origens = S.origens[id] || {};
    var p = temCtx ? X.proveniencia(id, valores, origens) : [];
    var ditos = p.filter(function (x) { return x.origem !== "referência"; }), doEx = p.filter(function (x) { return x.origem === "exemplo"; }).length;
    var meio = temMeio ? BioInsight.telasMeio.resumoCurto(id, S.meio[id]) : "";
    var titulo = doEx && doEx === ditos.length ? "Condição do exemplo" : !ditos.length ? "Condição de referência" : "Condição informada";
    var falta = temCtx ? X.faltando(id, valores) : [];
    el.hidden = false;
    var partes = [];
    if (meio) partes.push("meio " + esc(meio));
    if (temCtx) partes.push(ditos.length ? esc(X.resumo(id, valores)) : "contexto na referência");
    if (falta.length) partes.push("fundamentais na referência: " + esc(falta.map(function (x) { return x.rotulo.toLowerCase(); }).join(", ")));
    var links = (temMeio ? ["<a href='#/meio'>editar o meio</a>"] : []).concat(temCtx ? ["<a href='#/contexto'>detalhar o contexto</a>"] : []);
    el.innerHTML = "<strong>" + titulo + (S.modoDetalhe === "rapido" ? " (modo rápido)" : "") + "</strong> <span class='faixa-partes'>" + partes.join(" · ") + "</span> <span class='faixa-links'>" + links.join(" · ") + "</span>";
  };
  /* Substrato canônico: o do meio escolhido; sem meio, o da espécie (batelada). */
  var substratoAtual = function () {
    var id = S.procedimento, meio = id && S.meio[id] && BioInsight.meios.basesDe(id).length ? BioInsight.meios.resolver(id, S.meio[id]) : null;
    var v = meio ? BioInsight.meios.variaveis(id, meio) : {};
    return v.substrato || S.substrato || "";
  };

  /* ---------- 3. dados ---------- */
  var form = null, ultimaValidacao = null;
  var desenharDados = function () {
    if (!S.procedimento) { $("area-formulario").innerHTML = "<div class='vazio'>Escolha um procedimento primeiro. <a href='#/procedimento'>Ir para Procedimento</a></div>"; $("abas-dados").innerHTML = ""; $("faixa-contexto").hidden = true; return; }
    var id = S.procedimento, batelada = id === "batelada";
    if (!S.dados[id]) S.dados[id] = E().vazio(id);
    $("abas-dados").innerHTML = "<button type='button' data-fonte='tabela'>Tabela</button><button type='button' data-fonte='texto'>Colar texto</button>" + (batelada ? "<button type='button' data-fonte='parametros'>Informar parâmetros</button>" : "");
    $("botao-exemplo").textContent = batelada ? "Usar exemplo ▾" : "Usar exemplo";
    mostrarFonte(S.fonte);
    if (!S.condicoes[id]) S.condicoes[id] = {};
    desenharFaixaContexto();
    desenharGuiaDados();
  };
  var mostrarFonte = function (fonte) {
    S.fonte = fonte;
    var bs = $("abas-dados").querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", String(bs[i].getAttribute("data-fonte") === fonte));
    $("area-formulario").hidden = fonte !== "tabela"; $("area-texto").hidden = fonte !== "texto"; $("area-parametros").hidden = fonte !== "parametros";
    $("botao-interpretar").hidden = fonte === "parametros";
    if (fonte === "tabela") {
      form = BioInsight.UI.formulario($("area-formulario"), S.procedimento, S.dados[S.procedimento], { aoMudar: aoValidar, aoEditar: aoEditar });
    } else if (fonte === "texto") {
      $("campo-texto").value = E().paraTexto(S.procedimento, S.dados[S.procedimento]);
      aoValidar(S.dados[S.procedimento], E().validar(S.procedimento, S.dados[S.procedimento]));
    }
  };
  /* Guia da etapa Dados (dados/protocolos.js: GUIA_DADOS) e montador de tratamento, que escreve o
     nome que o analisador lê (js/protocolos.js). Hoje, só a desinfestação tem os dois. */
  var MT_AGENTES = [["naocl", "NaOCl (hipoclorito de sódio)"], ["caocl", "Ca(OCl)2 (hipoclorito de cálcio)"], ["nadcc", "NaDCC (dicloroisocianurato)"], ["h2o2", "H2O2 (peróxido)"]];
  var desenharGuiaDados = function () {
    var caixa = $("guia-dados"); if (!caixa) return;
    var id = S.procedimento, G = id && (BioInsight.GUIA_DADOS || {})[id];
    caixa.hidden = !G;
    if (!G) { caixa.innerHTML = ""; return; }
    // na tela, só dois botões; o guia e o montador abrem em modal
    caixa.innerHTML = "<p class='acoes acoes-justas guia-botoes'><button type='button' class='botao botao-claro botao-pequeno' id='abrir-guia'>Que dados usar e como o app analisa</button>" +
      (id === "desinfestacao" ? "<button type='button' class='botao botao-claro botao-pequeno' id='abrir-montador'>Montar um tratamento</button>" : "") + "</p>" +
      (S.planoBateladas && S.planoBateladas.proc === id && S.planoBateladas.lista.length ?
        "<p class='nota'><strong>Bateladas planejadas</strong> (protocolos do app; cada uma é uma análise: anote, analise e registre no projeto): " +
        S.planoBateladas.lista.map(function (b) { return "<span class='chip chip-neutro'>" + esc(b) + "</span>"; }).join(" ") + "</p>" : "");
  };
  var abrirGuia = function () {
    var G = (BioInsight.GUIA_DADOS || {})[S.procedimento]; if (!G) return;
    var lista = function (titulo, itens) { return "<div><h4>" + titulo + "</h4><ul>" + itens.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></div>"; };
    BioInsight.UI.modal.abrir({ titulo: "Que dados usar e como o app analisa", sub: esc(P()[S.procedimento].nome), classe: "modal-guia",
      corpo: "<div class='guia-colunas'>" + lista("O que anotar", G.anotar) + lista("Como montar o ensaio", G.montar) + lista("Como o app analisa", G.analisa) + "</div>" +
        "<p class='nota'>" + esc(G.ainda) + "</p><p class='acoes'><button type='button' class='botao' data-fechar-modal>Entendi</button></p>" });
  };
  var abrirMontador = function () {
    var Pr = BioInsight.protocolos, pm = S.projetoAtivo && S.projetoAtivo.material, comp = S.materialModo === "comparar" && S.materialComparacao;
    var opMaterial = comp ? "<label>Material <select id='mt-material'><option value=''>" + esc(Pr.materialCurto(pm)) + " (do projeto)</option><option value='" + esc(Pr.materialCurto(comp)) + "'>" + esc(Pr.materialCurto(comp)) + " (comparação)</option></select></label>" : "";
    BioInsight.UI.modal.abrir({ titulo: "Montar um tratamento", sub: "o app escreve o nome que ele lê", classe: "modal-montador",
      corpo: "<div class='campos campos-3'>" +
        "<label>Etanol antes <select id='mt-etanol'><option value=''>não</option><option value='70|0.5'>70% por 30 s</option><option value='70|1'>70% por 1 min</option></select></label>" +
        "<label>Agente <select id='mt-agente'>" + MT_AGENTES.map(function (a) { return "<option value='" + a[0] + "'>" + esc(a[1]) + "</option>"; }).join("") + "</select></label>" +
        "<label>Concentração (%) <input type='text' inputmode='decimal' id='mt-conc' placeholder='1'></label>" +
        "<label>Tempo (min) <input type='text' inputmode='decimal' id='mt-min' placeholder='20'></label>" +
        "<label>Tween 20 <select id='mt-tween'><option value=''>sem</option><option value='1'>com</option></select></label>" +
        "<label>Agitação <select id='mt-agitacao'><option value=''>a do Contexto</option><option value='com'>com</option><option value='sem'>sem</option></select></label>" +
        "<label>Rotação (rpm, opcional) <input type='text' inputmode='numeric' id='mt-rpm'></label>" +
        "<label>Enxágues <input type='text' inputmode='numeric' id='mt-enx' placeholder='os do Contexto'></label>" + opMaterial +
        "</div><p class='montador-saida'>Nome: <code id='mt-nome'></code></p>" +
        "<p class='acoes'><button type='button' class='botao' id='mt-adicionar'>Adicionar à tabela</button><button type='button' class='botao botao-claro' data-fechar-modal>Fechar</button></p>" +
        "<p class='nota'>Pode adicionar vários seguidos. Também dá para escrever direto na coluna Tratamento, no mesmo formato.</p>" });
    atualizarMontador();
  };
  var numeroCampo = function (el) { var v = parseFloat(String(el && el.value || "").replace(",", ".")); return isFinite(v) ? v : null; };
  var especMontador = function () {
    var et = $("mt-etanol").value.split("|"), ag = $("mt-agitacao").value, rpm = numeroCampo($("mt-rpm"));
    return { etanol: et[0] ? { conc: +et[0], min: +et[1] } : null, agente: { id: $("mt-agente").value, conc: numeroCampo($("mt-conc")), min: numeroCampo($("mt-min")) },
      tween: !!$("mt-tween").value, agitacao: ag === "com" && rpm ? rpm : ag || null, enxagues: numeroCampo($("mt-enx")),
      material: $("mt-material") ? $("mt-material").value || null : null };
  };
  var atualizarMontador = function () { if ($("mt-nome")) $("mt-nome").textContent = BioInsight.protocolos.nome(especMontador()); };
  // a faixa do exemplo muda de texto em vez de sumir: assim a tabela não pula enquanto se digita
  var aoEditar = function () { if (S.exemplo && !S.exemplo.editado) { S.exemplo.editado = true; $("selo-exemplo").textContent = "Exemplo editado: agora são os seus dados"; $("selo-exemplo").classList.add("editado"); } };
  var aoValidar = function (dados, v) {
    ultimaValidacao = v;
    var cheias = 0, esq = E().esquema(S.procedimento);
    esq.tabelas.forEach(function (t) { cheias += dados.tabelas[t.id].linhas.filter(function (l) { return E().linhaPreenchida(t, l); }).length; });
    $("estado-dados").innerHTML = BioInsight.UI.chip(cheias + " linha" + (cheias === 1 ? "" : "s"), "neutro") +
      (v.erros.length ? BioInsight.UI.chip(v.erros.length + " erro" + (v.erros.length > 1 ? "s" : ""), "erro") : cheias ? BioInsight.UI.chip("sem erros", "ok") : "") +
      (v.avisos.length ? BioInsight.UI.chip(v.avisos.length + " aviso" + (v.avisos.length > 1 ? "s" : ""), "aviso") : "");
    $("botao-interpretar").disabled = !!v.erros.length || !cheias;
    $("botao-interpretar").title = v.erros.length ? v.erros[0].msg : !cheias ? "Preencha a tabela ou abra um exemplo" : "";
  };

  /* Exemplo com um clique: preenche tabela e campos; sugere um material compatível.
     soDados (botão "Usar exemplo" na tela de dados): se a pessoa já montou meio ou contexto, eles
     ficam e só a tabela muda. Da galeria, entra o exemplo inteiro, igual ao pré-julgado. */
  var carregarExemplo = function (id, soDados) {
    selecionarProcedimento(id);
    // os mesmos padrões que o pré-julgamento usa (js/ensaio.js): o contexto do juiz fica igual
    var ex = BioInsight.ensaio.doExemplo(id), dados = ex.dados, manter = soDados && S.mexido[id];
    S.dados[id] = dados; S.fonte = "tabela";
    S.exemplo = { id: id, texto: E().paraTexto(id, dados), editado: false };
    if (!manter) {
      // condições de exemplo (temperatura, vedação, agente...), marcadas como "do exemplo"
      S.condicoes[id] = ex.condicoes; S.origens[id] = {};
      Object.keys(ex.condicoes).forEach(function (k) { S.origens[id][k] = "exemplo"; });
      S.mexido[id] = false;
    }
    if (!soDados && !S.modoDetalhe) S.modoDetalhe = "rapido";
    if (!S.organismo || organismosDe(id, "").every(function (o) { return o.nome !== S.organismo; })) {
      var sug = organismosDe(id, S.reino)[0] || organismosDe(id, "")[0];
      if (sug) definirOrganismo(sug.nome);
    }
    // meio e finalidade do exemplo (os mesmos do pré-julgamento: o juiz acha o veredicto no registro)
    if (ex.meio && !manter) S.meio[id] = ex.meio;
    // a finalidade escolhida pela pessoa fica, se servir ao exemplo; senão, entra a do exemplo
    if (ex.finalidade && (!S.finalidade || FIN().disponiveis(S.organismo, id).indexOf(S.finalidade) < 0)) definirFinalidade(ex.finalidade, true);
    desenharFinalidade(); desenharObjetivos();
    mostrarSelo(id);
    BioInsight.rotas.ir("dados");
  };
  var mostrarSelo = function (id) {
    // o meio já aparece na faixa da condição logo abaixo (procedimentos com meio); aqui só nos demais
    var meio = id && S.meio[id] && !temMontagem(id) ? BioInsight.telasMeio.resumoCurto(id, S.meio[id]) : "", s = $("selo-exemplo");
    s.hidden = false; s.classList.remove("editado");
    s.innerHTML = "Exemplo com dados fictícios" + (meio ? "<span class='selo-extra'>meio do exemplo: " + esc(meio) + " · <a href='#/meio'>editar</a></span>" : "");
  };
  var carregarBatelada = function (bid) {
    var b = BioInsight.BATELADAS.filter(function (x) { return x.id === bid; })[0];
    selecionarProcedimento("batelada");
    S.dados.batelada = E().deTexto("batelada", b.csv); S.fonte = "tabela";
    S.exemplo = { id: "batelada", bateladaId: b.id, texto: E().paraTexto("batelada", S.dados.batelada), editado: false, gabarito: b.gabarito, titulo: b.titulo };
    definirOrganismo(b.organismo); S.substrato = b.substrato;
    var esp = (BioInsight.ESPECIES || []).filter(function (x) { return x.nome === b.organismo; })[0];
    if (esp) S.processo = esp.processo;
    mostrarSelo();
    BioInsight.rotas.ir("dados");
  };
  var definirOrganismo = function (nome) {
    S.organismo = nome; $("campo-organismo").value = nome; infoOrganismo();
    var e = (BioInsight.ESPECIES || []).filter(function (x) { return x.nome.toLowerCase() === nome.trim().toLowerCase(); })[0];
    $("par-fonte").textContent = e ? "Valores de partida: " + e.fonte + " Altere à vontade." : "";
    // substrato e processo são do material: trocar de material não carrega os do anterior
    S.substrato = e ? e.substrato : "";
    S.processo = e ? e.processo : FIN().processoDe(nome);
    if (e) BioInsight.CAMPOS_PARAMETROS.forEach(function (n) { $("par-" + n).value = e[n] ? String(e[n]).replace(".", ",") : ""; });
    desenharFinalidade();
  };

  /* ---------- análise ---------- */
  var num = function (id) {
    var t = $(id).value.trim().replace(/\s/g, "");
    if (t === "") return null;
    if (t.indexOf(",") >= 0) t = t.replace(/\./g, "").replace(",", ".");
    var v = Number(t); return isFinite(v) ? v : NaN;
  };
  var contexto = function () {
    var positivo = function (v, padrao) { return v > 0 ? v : padrao; }, C = BioInsight.CONTEXTO_PADRAO, tm = num("campo-tempo-morto");
    return { processo: S.processo, objetivo: S.objetivo, volumeL: positivo(num("campo-volume"), C.volumeL), tempoMortoH: tm === null || isNaN(tm) ? C.tempoMortoH : Math.max(0, tm),
      diasAno: Math.min(366, positivo(num("campo-dias"), C.diasAno)), precoKg: positivo(num("campo-preco"), null) };
  };

  var numeroAnalise = 0;
  var executar = function (parametros) {
    $("aviso-limite").hidden = true;
    if (S.modo === "freemium" && S.usosFreemium >= BioInsight.LIMITE_FREEMIUM) { $("aviso-limite").hidden = false; return; }
    var id = S.procedimento, dados = S.dados[id], batelada = id === "batelada";
    // quem abre #/dados direto (link, recarga) ainda não escolheu o procedimento: não há o que interpretar
    if (!id) { avisar("Escolha um procedimento primeiro."); BioInsight.rotas.ir("procedimento"); return; }
    if (!parametros && !dados) { avisar("Preencha os dados ou toque em \"Usar exemplo\" antes de interpretar."); return; }
    // ordem das decisões: a dos objetivos pendentes da finalidade, se a pessoa não escolheu outra
    var d = ordemDerivada();
    if (d && !S.objetivoManual) definirObjetivo(d);
    var texto = parametros ? JSON.stringify(parametros) : E().paraTexto(id, dados);
    var ex = S.exemplo && S.exemplo.id === id && !S.exemplo.editado && S.exemplo.texto === texto ? S.exemplo : null;
    var entrada = BioInsight.ensaio.montarEntrada({
      procedimento: id, texto: texto, campos: batelada ? null : E().paraCampos(id, dados), contexto: contexto(), parametros: parametros || null,
      organismo: S.organismo, substrato: S.substrato, condicoes: S.condicoes[id], exemplo: ex,
      meio: BioInsight.meios.basesDe(id).length ? S.meio[id] || null : null, finalidade: S.finalidade || null, objetivosAtivos: S.objetivosAtivos,
      origens: S.origens[id] || null, modoDetalhe: temMontagem(id) && S.modoDetalhe || null
    });
    if (S.modo === "freemium") { S.usosFreemium++; atualizarUso(); }
    var u = BioInsight.executar(entrada);
    // hipóteses sem fonte que o contexto informado ativa (nunca viram recomendação)
    // leitura do motor: condição, achados, dose, conceitos por área e o que pode mudar (js/leitura.js)
    u.leitura = montarLeitura(u);
    u.hipoteses = BioInsight.contexto.temCatalogo(id) ? BioInsight.contexto.hipoteses(id, BioInsight.opcoes.juntar(BioInsight.afirmacoes.metricasDe(u), u.condicoes || {})) : [];
    S.ultimaAnalise = BioInsight.ultimaAnalise = u;
    var senha = ++numeroAnalise;
    if (u.decisoes && !u.decisoes.recusa && u.validacao.ok) BioInsight.juiz.preparar(u);
    desenharResultado(u);
    julgarFontes(u, senha);
    BioInsight.hashTexto(texto).then(function (hash) {
      var trilha = BioInsight.montarTrilha(entrada, hash, u.validacao, u.analise);
      if (u.resultado) { trilha.modelo = u.resultado.titulo; trilha.metodo = u.resultado.metodo; trilha.linhas = u.resultado.pontos; }
      if (u.decisoes && u.decisoes.opcoes) trilha.opcoes = u.decisoes.opcoes.length + " disparadas pelo catálogo v" + BioInsight.VERSAO_MOTOR + ": " + u.decisoes.opcoes.map(function (o) { return o.id; }).join(", ");
      var objs = objetivosDe(u).filter(function (o) { return o.estado !== "outro-teste"; });
      if (objs.length) trilha.objetivos = objs.map(function (o) { return o.rotulo + ": " + (ESTADO_OBJ[o.estado] || [o.estado])[0]; }).join("; ");
      if (u.hipoteses.length) trilha.hipoteses = u.hipoteses.map(function (h) { return h.rotulo + ": " + h.texto; }).join(" | ");
      u.trilha = trilha;
      u.biblioteca = anexarReferencias(entrada, trilha);
      BioInsight.telas.desenharTrilha(trilha);
      if (!batelada || !u.analise || (u.interpretacao && u.interpretacao.recusa)) return;
      $("bloco-remoto").hidden = false; $("literatura-vazia").hidden = true; abaLiteratura();
      var concluir = function (r) {
        var reserva = r.estado !== "concluido" && entrada.idExemplo && (BioInsight.RESERVAS || {})[entrada.idExemplo];
        if (reserva) r = { estado: "concluido", resultado: reserva.resultado, reservaDe: reserva.salvoEm, motivo: r.motivo, idPedido: r.idPedido || null, esperaMs: r.esperaMs || 0 };
        u.remoto = r;
        var res = r.resultado, quando = r.reservaDe ? new Date(r.reservaDe).toLocaleString("pt-BR") : "";
        if (r.reservaDe) trilha.processamentoRemoto = "indisponível (" + r.motivo + "); exibido o resultado salvo em " + quando;
        else if (r.estado === "concluido") trilha.processamentoRemoto = "concluído em " + BioInsight.fmt(r.esperaMs / 1000) + " s (pedido " + r.idPedido + ", programa v" + res.versaoPrograma + ")";
        else trilha.processamentoRemoto = "indisponível: " + r.motivo;
        if (r.estado === "concluido") {
          var refs = res.referencias || { itens: [] }, marca = r.reservaDe ? " [resultado salvo em " + quando + "]" : "";
          trilha.referencias = (refs.itens.length ? refs.itens.length + " de " + refs.base + ": " + refs.itens.map(function (i) { return i.doi; }).join("; ") : "nenhuma encontrada" + (refs.base ? " em " + refs.base : "")) + marca;
          trilha.consultaReferencias = refs.consulta || "não realizada";
          trilha.ia = (res.ia ? "modelo " + res.ia.modelo + ", saída validada (" + (res.ia.validacao.length ? res.ia.validacao.join("; ") : "sem correções") + ")" : "não utilizada nesta análise") + marca;
        }
        BioInsight.telas.desenharTrilha(trilha);
        BioInsight.telas.desenharRemoto(r);
      };
      if (!BioInsight.remoto.configurado()) { concluir({ estado: "desligado", motivo: "processamento remoto não configurado" }); return; }
      BioInsight.telas.desenharRemoto({ estado: "aguardando", segundos: 0 });
      BioInsight.remoto.processar(u, function (s) { if (senha === numeroAnalise) BioInsight.telas.desenharRemoto({ estado: "aguardando", segundos: s }); })
        .then(function (r) { if (senha === numeroAnalise) concluir(r); });
    });
    BioInsight.rotas.ir("resultado", u.validacao.ok ? "resultado" : "curadoria");
  };

  /* ---------- juiz de fontes: roda em segundo plano, a tela atualiza aos poucos ---------- */
  var desenharFontesAtuais = function () {
    var u = S.ultimaAnalise;
    BioInsight.telasBiblioteca.desenharFontes($("corpo-fontes"), u);
    BioInsight.telasBiblioteca.desenharFontes($("corpo-fontes-decisoes"), u, "decisao");
    var j = u && u.juiz, n = j ? j.afirmacoes.filter(function (i) { return i.estado === "pronto"; }).length : 0;
    $("contador-fontes").textContent = j && j.afirmacoes.length && j.estado !== "indisponivel" ? n + "/" + j.afirmacoes.length : "";
  };
  var resumoJuizNaTrilha = function (u) {
    if (!u.trilha || !u.juiz) return;
    var j = u.juiz, vs = [], c = BioInsight.juiz.contagem(j);
    j.afirmacoes.forEach(function (i) { i.veredictos.forEach(function (v) { vs.push(v); }); });
    var origem = [c.cache ? c.cache + " do registro" : "", c.salvo ? c.salvo + " da cópia salva" : "", c.julgadas ? c.julgadas + " julgadas nesta análise" : "", c.espera ? c.espera + " sem julgamento (o botão não foi usado)" : ""].filter(Boolean).join(", ");
    u.trilha.juiz = j.estado === "indisponivel" ? "indisponível: " + j.motivo
      : j.afirmacoes.length + " afirmações (" + (origem || "nenhuma julgada") + "), " + vs.length + " veredictos" +
        (c.modelos.length ? "; modelos: " + c.modelos.join(", ") : "") + (j.inicio && j.fim ? "; julgamento em " + Math.round((j.fim - j.inicio) / 1000) + " s" : "") +
        (j.casaLigada === true ? "; computador de casa ligado" : j.casaLigada === false ? "; computador de casa desligado" : "") +
        "; análise " + j.analiseId + "; contexto: " + Object.keys(j.contexto).map(function (k) { return k + "=" + j.contexto[k]; }).join(", ");
    BioInsight.telas.desenharTrilha(u.trilha);
  };
  var julgarFontes = function (u, senha) {
    if (!u.juiz) { desenharFontesAtuais(); return; }
    var redesenhar = function (juiz, item) {
      if (senha !== numeroAnalise) return;
      desenharFontesAtuais();
      if (item && item.a.tipo === "decisao" && item.estado === "pronto") {
        BioInsight.aplicarSuporte(u, BioInsight.juiz.suporteDasOpcoes(u.juiz));
      }
      if (item && item.a.tipo === "decisao") desenharDecisoesAtuais();
      if (BioInsight.rotas.atual.tela === "conceitos") desenharConceitosAtuais();
    };
    // automático só o que não gasta IA (registro e cópia salva); as novas esperam o botão
    BioInsight.juiz.julgarAnalise(u, redesenhar, { soSemIA: true }).then(function () { if (senha === numeroAnalise) { resumoJuizNaTrilha(u); desenharDecisoesAtuais(); } });
    BioInsight.juiz.consultarCasa().then(function (ligada) { if (senha !== numeroAnalise || !u.juiz) return; u.juiz.casaLigada = ligada; desenharFontesAtuais(); resumoJuizNaTrilha(u); });
  };
  /* Botão "Julgar N afirmações novas": a única porta para gastar IA no juiz. */
  BioInsight.julgarNovas = function () {
    var u = S.ultimaAnalise; if (!u || !u.juiz) return;
    var senha = numeroAnalise;
    BioInsight.juiz.consultarCasa().then(function (ligada) { if (senha === numeroAnalise && u.juiz) { u.juiz.casaLigada = ligada; desenharFontesAtuais(); } });
    BioInsight.juiz.julgarNovas(u, function (j, item) {
      if (senha !== numeroAnalise) return;
      desenharFontesAtuais();
      if (item && item.a.tipo === "decisao" && item.estado === "pronto") { BioInsight.aplicarSuporte(u, BioInsight.juiz.suporteDasOpcoes(u.juiz)); desenharDecisoesAtuais(); }
    }).then(function () { if (senha === numeroAnalise) { resumoJuizNaTrilha(u); desenharDecisoesAtuais(); } });
  };
  BioInsight.julgarDeNovo = function (idAfirmacao, forcar) {
    var u = S.ultimaAnalise; if (!u || !u.juiz) return;
    var senha = numeroAnalise;
    BioInsight.juiz.tentarDeNovo(u, idAfirmacao, function (j, item) {
      if (senha !== numeroAnalise) return;
      desenharFontesAtuais();
      if (item && item.a.tipo === "decisao" && item.estado === "pronto") { BioInsight.aplicarSuporte(u, BioInsight.juiz.suporteDasOpcoes(u.juiz)); desenharDecisoesAtuais(); }
    }, forcar).then(function () { resumoJuizNaTrilha(u); });
  };

  var desenharConceitosAtuais = function () {
    var c = S.conceitos;
    if (!c.proc) c.proc = (BioInsight.PROCS_CONCEITOS || []).indexOf(S.procedimento) >= 0 ? S.procedimento : "etanol";
    BioInsight.telasBiblioteca.desenharConceitos($("corpo-conceitos"), {
      proc: c.proc, sub: c.sub, conceito: c.conceito, relacao: c.relacao,
      aoMudar: function (n) { S.conceitos = n; history.replaceState(null, "", "#/conceitos/" + n.sub); desenharConceitosAtuais(); }
    });
  };
  /* ---------- projetos (registro no Supabase) ---------- */
  var registrosParaFinalidade = function (regs) {
    return (regs || []).map(function (r) { return { procedimento: r.procedimento, metricas: r.metricas || {}, condicoes: r.condicoes || {}, criado_em: r.criado_em, manuais: r.manuais || null }; });
  };
  var desenharProjetos = function () {
    BioInsight.telasProjetos.desenhar($("corpo-projetos"), S, {
      // projeto aberto: a finalidade e os objetivos dele passam a valer, e os registros dão a ordem das decisões
      aoProjeto: function (p, regs) {
        if (p) {
          // o material e a finalidade escolhidos no projeto valem na análise: a etapa Material não os pede de novo
          S.materialModo = "projeto"; S.materialComparacao = "";
          materialDoProjeto(true);
          definirFinalidade(p.finalidade, true);
          var f = FIN().obter(p.finalidade), ids = (p.objetivos || []).filter(function (id) { return f && f.objetivos.some(function (o) { return o.id === id; }); });
          S.objetivosAtivos = !f || !ids.length || ids.length === f.objetivos.length ? null : ids;
          S.objetivoManual = false;
        }
        S.registro = registrosParaFinalidade(regs);
        desenharFinalidade(); desenharObjetivos(); desenharCabecalho(); mostrarBotaoRegistrar();
      },
      aoLevar: function (proc) { selecionarProcedimento(proc); S.fonte = "tabela"; BioInsight.rotas.ir("material"); },
      aoConta: function () { desenharCabecalho(); mostrarBotaoRegistrar(); }
    });
  };
  var mostrarBotaoRegistrar = function () {
    var b = $("registrar-projeto"), u = S.ultimaAnalise, pode = !!(S.projetoAtivo && (S.projetoAtivo.demo || BioInsight.auth.sessao()) && u && u.resultado);
    b.hidden = !pode;
    if (!pode) return;
    var feito = u.registradoEm === S.projetoAtivo.id;
    b.disabled = feito;
    b.textContent = feito ? "Registrado em \"" + S.projetoAtivo.nome + "\"" : "Registrar em \"" + S.projetoAtivo.nome + "\"";
  };
  var registrarNoProjeto = function () {
    var u = S.ultimaAnalise, p = S.projetoAtivo, b = $("registrar-projeto");
    if (!u || !p) return;
    if (u.entrada.finalidade && u.entrada.finalidade !== p.finalidade) avisar("Atenção: esta análise foi feita com outra finalidade; ela entra no projeto mesmo assim.");
    b.disabled = true;
    // projeto de demonstração: o registro fica só neste navegador (sem banco)
    var gravar = p.demo ? Promise.resolve(Object.assign(BioInsight.projetos.montarRegistro(u, u.trilha), { id: "demo-" + Date.now(), criado_em: new Date().toISOString() }))
      : BioInsight.projetos.registrar(p.id, u, u.trilha);
    gravar.then(function (reg) {
      u.registradoEm = p.id;
      S.registrosProjeto = (S.registrosProjeto || []).concat(reg ? [reg] : []);
      S.registro = registrosParaFinalidade(S.registrosProjeto);
      mostrarBotaoRegistrar(); desenharObjetivos();
      avisar("Análise registrada no projeto \"" + p.nome + "\". O progresso está em Projetos.");
    }, function (e) { b.disabled = false; avisar("Não foi possível registrar: " + e.message); });
  };

  var desenharCuradoriaFontes = function () {
    BioInsight.telasBiblioteca.desenharCuradoria($("corpo-curadoria-biblioteca"), S.curadoria);
  };

  var abasResultado = null;
  /* A aba Literatura só aparece quando há o que mostrar (comparação da batelada ou base consultada). */
  var abaLiteratura = function () {
    var vazia = !$("literatura-vazia").hidden;
    $("aba-literatura").hidden = vazia;
    if (vazia && BioInsight.rotas.atual.tela === "resultado" && BioInsight.rotas.atual.sub === "literatura" && abasResultado) abasResultado.mostrar("resultado");
  };
  var desenharResultado = function (u) {
    var T = BioInsight.telas, ok = u.validacao.ok && (u.analise || u.resultado);
    $("resultado-titulo").textContent = u.entrada.titulo;
    var meioTxt = u.entrada.meio ? BioInsight.telasMeio.resumoCurto(u.entrada.procedimento, u.entrada.meio) : u.entrada.substrato;
    // o título já traz a espécie ("Procedimento · Espécie"): aqui só o tecido, o meio e a origem
    var org = u.entrada.organismo || "material não informado", partesOrg = org.split(" — ");
    if (partesOrg.length > 1 && u.entrada.titulo.indexOf(partesOrg[0]) >= 0) org = partesOrg.slice(1).join(" — ");
    else if (u.entrada.titulo.indexOf(org) >= 0) org = "";
    $("resultado-sub").textContent = [org, meioTxt, u.entrada.origem].filter(Boolean).join(" · ");
    desenharObjetivosResultado(u);
    mostrarBotaoRegistrar();
    T.desenharCuradoria(u.validacao);
    $("metricas").innerHTML = "";
    $("sec-ajuste").hidden = $("sec-interpretacao").hidden = !ok;
    if (ok) {
      T.desenharMetricas(u);
      if (u.analise) T.desenharAjuste(u.validacao, u.analise); else T.desenharResultadoGenerico(u.resultado);
      if (u.leitura === undefined) u.leitura = montarLeitura(u);
      T.desenharInterpretacao(u.interpretacao, u.leitura);
    }
    T.desenharGabarito(u.analise, u.entrada.gabarito);
    $("bloco-remoto").hidden = true; $("corpo-remoto").innerHTML = ""; $("literatura-vazia").hidden = false; abaLiteratura();
    var abas = $("abas-resultado").querySelectorAll("button");
    for (var i = 0; i < abas.length; i++) { var s = abas[i].getAttribute("data-sub"); if (s === "resultado" || s === "interpretacao" || s === "fontes") abas[i].hidden = !ok; }
    $("sec-fontes").hidden = !ok;
    desenharFontesAtuais();
    desenharDecisoesAtuais();
  };

  /* Objetivos da finalidade neste ensaio (tela de resultado e trilha do relatório). */
  var ESTADO_OBJ = { atingido: ["alcançado", "ok"], "nao-atingido": ["não alcançado", "erro"], medido: ["medido · meta a definir", "neutro"], "sem-medida": ["sem medida", "cinza"], "outro-teste": ["em outro procedimento", "neutro"], manual: ["conferir à mão", "neutro"] };
  /* Leitura do motor (js/leitura.js); um erro nela não derruba a tela de resultado. */
  var montarLeitura = function (u) {
    try { return BioInsight.leitura ? BioInsight.leitura.montar(u) : null; }
    catch (e) { if (window.console) console.warn("leitura do motor:", e); return null; }
  };
  var objetivosDe = function (u) {
    var fid = u.entrada.finalidade, proc = BioInsight.afirmacoes.procDe(u);
    return fid && FIN().obter(fid) ? FIN().avaliarObjetivos(fid, proc, BioInsight.afirmacoes.metricasDe(u), u.condicoes || {}, u.entrada.objetivosAtivos) : [];
  };
  var desenharObjetivosResultado = function (u) {
    var caixa = $("objetivos-resultado"), lista = objetivosDe(u), f = u.entrada.finalidade && FIN().obter(u.entrada.finalidade);
    caixa.hidden = !lista.length;
    if (!lista.length) { caixa.innerHTML = ""; return; }
    // a contagem de alcançados só leva os que têm meta (os "medido" não têm meta prévia)
    var deste = lista.filter(function (o) { return o.estado !== "outro-teste" && o.estado !== "manual" && o.estado !== "medido"; }), alc = deste.filter(function (o) { return o.estado === "atingido"; }).length;
    // à vista só o que este ensaio mede (e o que se confere à mão); os de outros procedimentos ficam recolhidos
    var aqui = lista.filter(function (o) { return o.estado !== "outro-teste"; }), fora = lista.filter(function (o) { return o.estado === "outro-teste"; });
    var item = function (o) {
      var E = ESTADO_OBJ[o.estado] || [o.estado, "neutro"];
      return "<li><span class='chip chip-" + E[1] + "'>" + E[0] + "</span> " + esc(o.rotulo) + (typeof o.valor === "number" ? " <span class='nota-inline'>(" + esc(BioInsight.fmt(o.valor)) + ")</span>" : "") +
        (o.estado === "outro-teste" && P()[o.proc] ? " <span class='nota-inline'>· " + esc(P()[o.proc].nome) + "</span>" : "") + "</li>";
    };
    caixa.innerHTML = "<h2>Objetivos da finalidade <span class='selo'>" + esc(f.curto) + "</span>" +
      (deste.length ? "<span class='chip chip-" + (alc === deste.length ? "ok" : "aviso") + "'>" + alc + " de " + deste.length + " alcançado" + (deste.length > 1 ? "s" : "") + "</span>" : "") + "</h2>" +
      (aqui.length ? "<ul class='lista-objetivos'>" + aqui.map(item).join("") + "</ul>" : "") +
      (fora.length ? "<details class='mais'><summary>" + fora.length + (fora.length > 1 ? " objetivos medidos" : " objetivo medido") + " em outros procedimentos</summary><ul class='lista-objetivos'>" + fora.map(item).join("") + "</ul></details>" : "");
  };

  var desenharDecisoesAtuais = function () {
    var u = S.ultimaAnalise;
    if (!u) return;
    var hip = u.hipoteses || [];
    $("sec-hipoteses").hidden = !hip.length;
    $("corpo-hipoteses").innerHTML = hip.length ? BioInsight.telasContexto.htmlHipoteses(hip) : "";
    desenharCamadas();
    BioInsight.telas.desenharDecisoes(u.decisoes, u.entrada.procedimento || "batelada", {
      objetivo: S.objetivo,
      nivel: BioInsight.rotas.atual.tela === "decisoes" ? BioInsight.rotas.atual.sub : "",
      aoNivel: function (n) { if (BioInsight.rotas.atual.tela === "decisoes" && BioInsight.rotas.atual.sub !== n) history.replaceState(null, "", "#/decisoes/" + n); },
      aoObjetivo: function (obj) {
        definirObjetivo(obj);
        BioInsight.reordenarOpcoes(u, obj);
        desenharDecisoesAtuais();
        desenharCabecalho();
      },
      aoLevar: function (proc) { selecionarProcedimento(proc); S.fonte = "tabela"; avisar("Procedimento \"" + P()[proc].nome + "\" selecionado. Escolha o material e o nível de detalhe."); BioInsight.rotas.ir("material"); }
    });
  };

  /* ---------- IA em camadas: diagnóstico (Resultado → Diagnóstico da IA) e proposta (Decisões) ---------- */
  var desenharCamadas = function () {
    var u = S.ultimaAnalise, K = BioInsight.camadas;
    if (!u || !K) return;
    var ok = !!(u.tipo !== "batelada" && u.resultado && u.validacao.ok), caixa = $("corpo-ia"), prop = $("corpo-proposta-ia");
    $("aba-ia").hidden = !ok;
    if (!ok) { caixa.innerHTML = ""; prop.innerHTML = ""; $("sec-proposta-ia").hidden = true; return; }
    var e = u.camadas || { estado: "inicial" }, salvo = K.salvoPara(u), ligado = BioInsight.remoto.configurado();
    var botao = function (rotulo, claro) { return "<button class='botao" + (claro ? " botao-claro" : "") + "' type='button' data-camadas='rodar'>" + rotulo + "</button>"; };
    var botaoSalvo = salvo ? " <button class='botao botao-claro' type='button' data-camadas='salvo'>Ver o resultado salvo deste exemplo</button>" : "";
    var h;
    if (e.estado === "inicial") {
      h = "<ol class='passos-ia'><li><strong>Diagnóstico.</strong> A IA lê métricas, objetivos da finalidade, contexto (com a origem de cada dado), relações, hipóteses, veredictos do juiz e fichas, e diz aspecto por aspecto o que está adequado, o que precisa melhorar e o que é crítico. Não decide.</li>" +
        "<li><strong>Busca guiada.</strong> Cada aspecto a melhorar ou crítico vira uma busca na biblioteca do app, nas fichas de livros e no Europe PMC. Artigo novo só entra com DOI conferido no Crossref.</li>" +
        "<li><strong>Proposta.</strong> Outra chamada lê o diagnóstico e o que a busca achou, propõe ações ligadas aos aspectos e toma a decisão. Ação sem fonte conferida aparece como hipótese.</li></ol>" +
        "<p class='acoes'>" + (ligado ? botao("Rodar a IA em camadas") : "") + botaoSalvo + "</p>" +
        (ligado ? "<p class='nota'>Leva de 1 a 4 minutos (duas chamadas a modelos de IA e uma busca).</p>" : "<p class='nota'>O servidor de apoio não está configurado neste ambiente" + (salvo ? "; dá para ver o resultado salvo do exemplo." : ".") + "</p>");
    } else if (e.estado === "processando") {
      h = K.htmlEspera(e) + (e.parcial && e.parcial.diagnostico ? "<p class='nota'>O diagnóstico já chegou; a busca e a proposta seguem.</p>" + K.htmlDiagnostico({ diagnostico: e.parcial.diagnostico, busca: e.parcial.busca, fontes: {} }) : "");
    } else if (e.resultado) {
      h = K.htmlOrigem(e) + K.htmlDiagnostico(e.resultado, { comLinkProposta: true }) + (ligado ? "<p class='acoes'><button class='botao botao-claro' type='button' data-camadas='forcar'>Rodar de novo (nova chamada à IA)</button></p>" : "");
    } else {
      h = "<p class='confianca confianca-baixa'><strong>IA em camadas indisponível agora:</strong> " + esc(e.motivo) + ". As decisões do catálogo e o juiz de fontes continuam valendo.</p><p class='acoes'>" + (ligado ? botao("Tentar de novo", true) : "") + botaoSalvo + "</p>";
    }
    caixa.innerHTML = h;
    $("sec-proposta-ia").hidden = false;
    if (e.resultado && e.resultado.proposta) prop.innerHTML = K.htmlOrigem(e) + K.htmlProposta(e.resultado, u);
    else if (e.estado === "processando") prop.innerHTML = K.htmlEspera(e);
    else if (e.resultado) prop.innerHTML = "<p class='nota'>A IA fez o diagnóstico, mas não chegou à proposta: " + esc((e.resultado.avisos || []).join(" ") || "sem resposta") + " <a href='#/resultado/ia'>Ver o diagnóstico</a>.</p>";
    else if (e.estado === "indisponivel") prop.innerHTML = "<p class='nota'>IA em camadas indisponível agora: " + esc(e.motivo) + ". <a href='#/resultado/ia'>Tentar de novo</a>.</p>";
    else prop.innerHTML = "<p class='nota'>A IA ainda não leu este resultado. " + (ligado || salvo ? "<a href='#/resultado/ia'>Rodar a IA em camadas</a> (diagnóstico → busca guiada → proposta)." : "O servidor de apoio não está configurado neste ambiente.") + "</p>";
  };
  var rodarCamadas = function (soSalvo, forcar) {
    var u = S.ultimaAnalise, K = BioInsight.camadas, senha = numeroAnalise;
    if (!u || !K) return;
    var salvo = K.salvoPara(u);
    var aplicar = function (estado) {
      if (senha !== numeroAnalise) return;
      u.camadas = estado;
      if (u.trilha && estado.estado !== "processando") { u.trilha.camadas = K.resumoTrilha(estado); BioInsight.telas.desenharTrilha(u.trilha); }
      desenharCamadas();
    };
    var usarSalvo = function (motivo) { aplicar({ estado: "concluido", resultado: salvo.resultado, salvoEm: salvo.salvoEm, motivo: motivo }); };
    if (soSalvo && salvo) return usarSalvo("");
    if (!BioInsight.remoto.configurado()) return salvo ? usarSalvo("servidor de apoio não configurado") : aplicar({ estado: "indisponivel", motivo: "servidor de apoio não configurado" });
    aplicar({ estado: "processando", segundos: 0, etapa: "" });
    var pedido = K.montarEntrada(u);
    if (forcar) pedido.forcar = true; // "Rodar de novo": não reaproveita o resultado de um pedido igual
    BioInsight.remoto.pedir(pedido, function (seg, parcial) {
      if (senha !== numeroAnalise || !u.camadas || u.camadas.estado !== "processando") return;
      u.camadas.segundos = seg; u.camadas.etapa = parcial ? parcial.etapa : ""; u.camadas.parcial = parcial;
      desenharCamadas();
    }, { esperaMaximaMs: K.ESPERA_MS, esperaFilaMs: K.ESPERA_FILA_MS }).then(function (r) {
      if (r.estado === "concluido" && r.resultado && r.resultado.diagnostico) return aplicar({ estado: "concluido", resultado: r.resultado, idPedido: r.idPedido, esperaMs: r.esperaMs });
      var motivo = r.motivo || "a resposta veio sem diagnóstico";
      if (salvo) return usarSalvo(motivo);
      aplicar({ estado: "indisponivel", motivo: motivo });
    });
  };
  BioInsight.rodarCamadas = rodarCamadas;

  /* ---------- biblioteca de referência ---------- */
  var chaveSelecao = function () { return [S.procedimento || "batelada", S.organismo.trim().toLowerCase(), substratoAtual().toLowerCase()].join("|"); };
  var buscarReferencias = function () {
    if (!S.procedimento) { avisar("Escolha um procedimento antes de buscar na biblioteca."); return; }
    var chave = chaveSelecao(), caixa = $("corpo-referencias");
    $("painel-referencias").hidden = false;
    $("referencias-selo").textContent = P()[S.procedimento].nome;
    if (!BioInsight.remoto.configurado()) { caixa.innerHTML = "<p class='nota'>Processamento remoto não configurado neste ambiente: a biblioteca fica no computador de processamento.</p>"; return; }
    var esperando = function (s) { caixa.innerHTML = "<p class='aguardando'><span class='girando' aria-hidden='true'></span>Consultando a biblioteca e lendo os textos abertos… " + s + " s</p>"; };
    esperando(0);
    $("botao-referencias").disabled = true;
    BioInsight.remoto.pedir({ tipo: "referencias", procedimento: S.procedimento, organismo: S.organismo.trim(), substrato: substratoAtual() }, esperando).then(function (r) {
      $("botao-referencias").disabled = false;
      if (r.estado !== "concluido") { caixa.innerHTML = "<p class='confianca confianca-baixa'><strong>Biblioteca indisponível.</strong> " + esc(r.motivo) + ". A análise dos dados funciona sem ela, mas sem referências.</p>"; return; }
      BioInsight.referencias = { chave: chave, resultado: r.resultado, idPedido: r.idPedido, quando: new Date().toISOString() };
      caixa.innerHTML = BioInsight.telas.htmlReferencias(r.resultado, false);
    });
  };
  var anexarReferencias = function (entrada, trilha) {
    var b = BioInsight.referencias, chave = [entrada.procedimento || "batelada", (entrada.organismo || "").toLowerCase(), substratoAtual().toLowerCase()].join("|");
    var vale = !!(b && b.chave === chave);
    $("bloco-biblioteca").hidden = !vale;
    if (!vale) { trilha.biblioteca = "não consultada para esta seleção"; return null; }
    $("literatura-vazia").hidden = true; abaLiteratura();
    $("corpo-biblioteca").innerHTML = BioInsight.telas.htmlReferencias(b.resultado, true);
    var res = b.resultado;
    trilha.biblioteca = res.artigos.length + " artigos e " + res.passagens.length + " trechos (pedido " + b.idPedido + ", " + new Date(b.quando).toLocaleString("pt-BR") + "); fontes dos trechos: " +
      res.passagens.map(function (p) { return p.doi || p.url; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join("; ");
    return res;
  };

  /* ---------- objetivo, reino e sorteio ---------- */
  var segObjetivo;
  var definirObjetivo = function (obj) { S.objetivo = obj; if (segObjetivo) segObjetivo.definir(obj, true); };
  var sortear = function () {
    var pares = [];
    organismosDe("", S.reino).forEach(function (o) { o.procedimentos.forEach(function (id) { if (P()[id]) pares.push([o.nome, id]); }); });
    if (!pares.length) return;
    var par = pares[Math.floor(Math.random() * pares.length)];
    if (par[1] === "batelada") {
      var bs = BioInsight.BATELADAS.filter(function (b) { return b.organismo === par[0]; });
      carregarBatelada((bs.length ? bs : BioInsight.BATELADAS)[Math.floor(Math.random() * (bs.length || BioInsight.BATELADAS.length))].id);
      return;
    }
    definirOrganismo(par[0]);
    carregarExemplo(par[1]);
    avisar("Sorteado: " + par[0] + " em \"" + P()[par[1]].nome + "\". Os dados de exemplo são do procedimento, não específicos deste material.");
  };

  /* ---------- quando a tela muda ---------- */
  var aoMudarTela = function (r) {
    desenharEtapas(); desenharCabecalho();
    if (r.bloqueado) avisar("Interprete os dados primeiro: resultado, decisões e relatório aparecem depois da análise.");
    if (r.tela === "procedimento") { desenharCatalogo(); desenharGaleria(); }
    if (r.tela === "material") { montarEspecies(); desenharMaterial(); infoOrganismo(); desenharFinalidade(); desenharObjetivos(); if (!desenharGrafoFeito && $("painel-grafo").open) desenharGrafo(); }
    if (r.tela === "meio") desenharMeio();
    if (r.tela === "contexto") desenharContexto();
    if (r.tela === "dados") desenharDados();
    if (r.tela === "resultado" && abasResultado) abasResultado.mostrar(r.sub || ($("sec-ajuste").hidden ? "curadoria" : "resultado"));
    if (r.tela === "decisoes") {
      desenharDecisoesAtuais(); desenharFontesAtuais();
      if (r.sub === "fontes") setTimeout(function () { $("sec-fontes-decisoes").scrollIntoView({ block: "start" }); }, 0);
    }
    if (r.tela === "conceitos") { if (r.sub === "trilha" || r.sub === "mapa") S.conceitos.sub = r.sub; desenharConceitosAtuais(); }
    if (r.tela === "curadoria") desenharCuradoriaFontes();
    if (r.tela === "projetos") desenharProjetos();
  };
  var desenharGrafoFeito = false;
  var desenharGrafo = function () { desenharGrafoFeito = true; BioInsight.desenharGrafo($("corpo-grafo"), S.procedimento || "batelada"); };

  /* ---------- impressão: todas as telas de resultado empilhadas ---------- */
  // na impressão a rastreabilidade sai inteira: abre os grupos recolhidos e fecha de novo depois
  var gruposFechados = [];
  window.addEventListener("beforeprint", function () {
    document.body.classList.add("imprimindo");
    gruposFechados = [].slice.call(document.querySelectorAll("details.trilha-grupo:not([open]), details.leitura-detalhe:not([open])"));
    gruposFechados.forEach(function (d) { d.open = true; });
  });
  window.addEventListener("afterprint", function () {
    document.body.classList.remove("imprimindo");
    gruposFechados.forEach(function (d) { d.open = false; }); gruposFechados = [];
  });

  /* ---------- início ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    $("versao-motor").textContent = BioInsight.VERSAO_MOTOR;
    var botoesModo = document.querySelectorAll(".modo button");
    for (var i = 0; i < botoesModo.length; i++) botoesModo[i].addEventListener("click", function () { BioInsight.definirModo(this.getAttribute("data-modo")); });
    BioInsight.definirModo("b2b");
    atualizarUso();

    // barra lateral recolhível (lembrada neste navegador)
    if (lembrar("lateral") === "recolhida") $("app").setAttribute("data-lateral", "recolhida");
    $("botao-recolher").addEventListener("click", function () {
      var v = $("app").getAttribute("data-lateral") === "recolhida" ? "aberta" : "recolhida";
      $("app").setAttribute("data-lateral", v); guardar("lateral", v);
    });

    BioInsight.UI.modal.iniciar();
    $("modal").addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-pop]"); if (b) { abrirPop(b.getAttribute("data-pop")); return; }
      b = ev.target.closest("[data-comecar]");
      if (b) { BioInsight.UI.modal.fechar(); selecionarProcedimento(b.getAttribute("data-comecar")); BioInsight.rotas.ir("material"); }
    });
    if ($("campo-objetivo")) segObjetivo = BioInsight.UI.segmentado($("campo-objetivo"), function (v) { S.objetivo = v; S.objetivoManual = true; if (S.ultimaAnalise) BioInsight.reordenarOpcoes(S.ultimaAnalise, v); desenharObjetivos(); desenharCabecalho(); });
    // comparar: o campo e os cartões escolhem o material de comparação; o do ensaio segue o do projeto
    var comparando = function () { return S.materialModo === "comparar" && S.projetoAtivo && S.projetoAtivo.material; };
    $("campo-organismo").addEventListener("input", function () {
      if (comparando()) { S.materialComparacao = this.value.trim(); desenharMaterial(); desenharCabecalho(); return; }
      definirOrganismo(this.value); desenharCabecalho(); desenharMaterial();
    });
    $("cartao-projeto-material").addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-material-modo]"); if (b) definirModoMaterial(b.getAttribute("data-material-modo"));
    });
    $("cartoes-especies").addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-especie]"); if (!b) return;
      if (comparando()) { S.materialComparacao = b.getAttribute("data-especie"); $("campo-organismo").value = S.materialComparacao; desenharMaterial(); desenharCabecalho(); return; }
      definirOrganismo(b.getAttribute("data-especie")); desenharMaterial(); desenharObjetivos(); desenharCabecalho();
    });
    // pesquisa de protocolo: caminho, "Escolher protocolos" (modal) e "levar para a tabela"
    var levarProtocolos = function () {
      var Pr = BioInsight.protocolos, PR = Pr.de(S.procedimento), T = textosProtocolo(PR);
      var linhas = Pr.paraTabela(S.procedimento, S.protocolosEscolhidos, S.protocoloPartida);
      var n = adicionarTratamentos(S.procedimento, linhas, PR.tipo === "concentracoes" ? -1 : PR.tipo === "bateladas" ? 1 : 0);
      // etanol: as bateladas planejadas ficam à vista na etapa Dados (cada uma é uma análise)
      if (PR.tipo === "bateladas") S.planoBateladas = { proc: S.procedimento, lista: Pr.linhas(S.procedimento, S.protocolosEscolhidos, S.protocoloPartida) };
      desenharGuiaDados();
      var plano = PR.tipo === "bateladas" ? " Plano de " + S.planoBateladas.lista.length + " bateladas na etapa Dados." : "";
      avisar((n ? n + " " + (n > 1 ? T.linhas : T.linha) + " na tabela de Dados." : "Essas linhas já estão na tabela de Dados.") + plano + " " + T.falta);
    };
    $("caminho-protocolo").addEventListener("change", function (ev) {
      if (ev.target.name !== "caminho-protocolo") return;
      S.caminhoProtocolo = ev.target.value; desenharCaminhoProtocolo();
    });
    $("caminho-protocolo").addEventListener("click", function (ev) {
      if (ev.target.closest("#escolher-protocolos")) abrirProtocolos();
      else if (ev.target.closest("#levar-protocolos")) levarProtocolos();
    });
    // na etapa Dados: os botões do guia e do montador
    $("guia-dados").addEventListener("click", function (ev) {
      if (ev.target.closest("#abrir-guia")) abrirGuia();
      else if (ev.target.closest("#abrir-montador")) abrirMontador();
    });
    // o que roda dentro dos modais novos: objetivos, protocolos e montador
    $("modal").addEventListener("change", function (ev) {
      var el = ev.target;
      if (el.hasAttribute("data-objetivo")) { marcarObjetivo(el); $("modal-lista-objetivos").innerHTML = htmlListaObjetivos(FIN().obter(S.finalidade)); return; }
      if (el.hasAttribute("data-desenho")) {
        var d = el.getAttribute("data-desenho");
        S.protocolosEscolhidos = (S.protocolosEscolhidos || []).filter(function (x) { return x !== d; }).concat(el.checked ? [d] : []);
        desenharCaminhoProtocolo(); return;
      }
      if (el.id === "protocolo-partida") {
        S.protocoloPartida = el.value.trim(); desenharCaminhoProtocolo();
        var corpo = document.querySelector("#modal .modal-corpo"), topo = corpo.scrollTop; corpo.innerHTML = htmlProtocolos(); corpo.scrollTop = topo; return;
      }
      if (/^mt-/.test(el.id)) atualizarMontador();
    });
    $("modal").addEventListener("input", function (ev) { if (/^mt-/.test(ev.target.id)) atualizarMontador(); });
    $("modal").addEventListener("click", function (ev) {
      if (ev.target.closest("[data-fechar-modal]")) { BioInsight.UI.modal.fechar(); return; }
      if (!ev.target.closest("#mt-adicionar")) return;
      var e = especMontador();
      if (e.agente.conc == null || e.agente.min == null) { avisar("Informe a concentração e o tempo do agente."); return; }
      var n = adicionarTratamentos(S.procedimento, [BioInsight.protocolos.nome(e)]);
      mostrarFonte("tabela");
      avisar(n ? "Tratamento na tabela: " + BioInsight.protocolos.nome(e) + ". Falta anotar explantes e perdas." : "Esse tratamento já está na tabela.");
    });
    document.addEventListener("click", function (ev) { if (ev.target.closest && ev.target.closest("[data-fechar-projeto]")) fecharProjeto(); });
    $("modo-rapido").addEventListener("click", escolherRapido);
    $("modo-detalhado").addEventListener("click", escolherDetalhado);
    $("campo-finalidade").addEventListener("change", function () { definirFinalidade(this.value); });
    $("objetivos-finalidade").addEventListener("click", function (ev) { if (ev.target.closest("#ajustar-objetivos")) abrirObjetivos(); });
    $("ir-dados-meio").addEventListener("click", function () { BioInsight.rotas.ir(S.procedimento && BioInsight.contexto.temCatalogo(S.procedimento) ? "contexto" : "dados"); });
    $("ir-dados-contexto").addEventListener("click", function () { BioInsight.rotas.ir("dados"); });
    $("botao-sortear").addEventListener("click", sortear);
    $("galeria-exemplos").addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-exemplo")) carregarExemplo(b.getAttribute("data-exemplo"));
      if (b.hasAttribute("data-batelada")) carregarBatelada(b.getAttribute("data-batelada"));
    });
    var aoCatalogo = function (ev) {
      var f = ev.target.closest("[data-ficha]"); if (f) { abrirFicha(f.getAttribute("data-ficha"), f.getAttribute("data-aba")); return; }
      var x = ev.target.closest("[data-exemplo]"); if (x) { carregarExemplo(x.getAttribute("data-exemplo")); return; }
      var b = ev.target.closest("[data-proc]"); if (!b) return;
      var id = b.getAttribute("data-proc");
      selecionarProcedimento(id);
      // a seguir: o material (só as espécies compatíveis) e o nível de detalhe
      BioInsight.rotas.ir("material");
    };
    $("catalogo").addEventListener("click", aoCatalogo);
    // brilho que acompanha o mouse nos cartões dos procedimentos completos
    $("catalogo").addEventListener("pointermove", function (ev) {
      var c = ev.target.closest(".proc-pronto"); if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (ev.clientX - r.left) + "px"); c.style.setProperty("--my", (ev.clientY - r.top) + "px");
    });
    $("catalogo-construcao").addEventListener("click", aoCatalogo);
    $("painel-grafo").addEventListener("toggle", function () { if (this.open && !desenharGrafoFeito) desenharGrafo(); });
    $("botao-referencias").addEventListener("click", buscarReferencias);

    // dados
    $("abas-dados").addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-fonte]"); if (!b) return;
      if (S.fonte === "texto") S.dados[S.procedimento] = E().deTexto(S.procedimento, $("campo-texto").value);
      mostrarFonte(b.getAttribute("data-fonte"));
    });
    $("campo-texto").addEventListener("input", function () {
      aoEditar();
      var d = E().deTexto(S.procedimento, this.value), antigo = S.dados[S.procedimento];
      if (antigo) Object.keys(antigo.campos).forEach(function (k) { d.campos[k] = antigo.campos[k]; });
      S.dados[S.procedimento] = d;
      aoValidar(d, E().validar(S.procedimento, d));
    });
    $("botao-exemplo").addEventListener("click", function () {
      if (!S.procedimento) return;
      if (S.procedimento !== "batelada") { carregarExemplo(S.procedimento, true); desenharDados(); return; }
      var menu = document.querySelector(".menu-exemplo .menu");
      if (menu) { menu.remove(); return; }
      menu = document.createElement("div"); menu.className = "menu";
      menu.innerHTML = BioInsight.BATELADAS.map(function (b) { return "<button type='button' data-batelada='" + b.id + "'><strong>" + esc(b.titulo) + "</strong><span>" + esc(b.selo) + "</span></button>"; }).join("");
      document.querySelector(".menu-exemplo").appendChild(menu);
      menu.addEventListener("click", function (ev) { var b = ev.target.closest("[data-batelada]"); if (b) { menu.remove(); carregarBatelada(b.getAttribute("data-batelada")); desenharDados(); } });
    });
    $("botao-limpar").addEventListener("click", function () {
      var b = this;
      if (!b.classList.contains("confirmar")) { b.classList.add("confirmar"); b.textContent = "Confirmar: apagar os dados?"; setTimeout(function () { b.classList.remove("confirmar"); b.textContent = "Limpar"; }, 3500); return; }
      b.classList.remove("confirmar"); b.textContent = "Limpar";
      S.dados[S.procedimento] = E().vazio(S.procedimento); S.exemplo = null; $("selo-exemplo").hidden = true;
      desenharDados();
    });
    $("campo-arquivo").addEventListener("change", function () {
      var arq = this.files && this.files[0]; this.value = "";
      if (!arq || !S.procedimento) return;
      var leitor = new FileReader();
      leitor.onload = function () { aoEditar(); S.dados[S.procedimento] = E().acrescentar(S.procedimento, S.dados[S.procedimento] || E().vazio(S.procedimento), String(leitor.result), true); S.fonte = "tabela"; desenharDados(); avisar("Arquivo \"" + arq.name + "\" carregado na tabela. Confira antes de interpretar."); };
      leitor.readAsText(arq);
    });
    $("botao-interpretar").addEventListener("click", function () {
      if (S.procedimento && S.fonte === "texto") S.dados[S.procedimento] = E().deTexto(S.procedimento, $("campo-texto").value);
      executar(null);
    });
    $("botao-parametros").addEventListener("click", function () {
      var par = {}; BioInsight.CAMPOS_PARAMETROS.forEach(function (n) { par[n] = num("par-" + n); });
      executar(par);
    });

    // resultado, decisões e relatório
    abasResultado = BioInsight.UI.abas($("abas-resultado"), document.querySelector("[data-tela='resultado']"), function (sub) { history.replaceState(null, "", "#/resultado/" + sub); });
    $("ir-decisoes").addEventListener("click", function () { BioInsight.rotas.ir("decisoes"); });
    ["corpo-ia", "corpo-proposta-ia"].forEach(function (id) {
      $(id).addEventListener("click", function (ev) {
        var b = ev.target.closest && ev.target.closest("[data-camadas]");
        if (b) rodarCamadas(b.getAttribute("data-camadas") === "salvo", b.getAttribute("data-camadas") === "forcar");
        var pp = ev.target.closest && ev.target.closest("[data-pop]");
        if (pp) abrirPop(pp.getAttribute("data-pop"));
      });
    });
    ["corpo-fontes", "corpo-fontes-decisoes"].forEach(function (id) {
      $(id).addEventListener("click", function (ev) {
        var t = ev.target.closest("[data-tentar]"), r = ev.target.closest("[data-rejulgar]"), nv = ev.target.closest("[data-julgar-novas]");
        if (nv) { nv.disabled = true; BioInsight.julgarNovas(); }
        if (t) BioInsight.julgarDeNovo(t.getAttribute("data-tentar"), false);
        if (r) BioInsight.julgarDeNovo(r.getAttribute("data-rejulgar"), true);
      });
    });
    $("registrar-projeto").addEventListener("click", registrarNoProjeto);
    $("nova-analise").addEventListener("click", function () { S.ultimaAnalise = BioInsight.ultimaAnalise = null; S.exemplo = null; BioInsight.rotas.ir("procedimento"); });
    $("botao-pdf").addEventListener("click", BioInsight.imprimir);
    $("botao-json").addEventListener("click", BioInsight.baixarJson);

    BioInsight.rotas.aoMudar.push(aoMudarTela);
    montarEspecies();
    BioInsight.rotas.iniciar();
  });
})();
