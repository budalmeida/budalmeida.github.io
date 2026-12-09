# Como publicar o juiz de fontes

O juiz é uma função que roda no Supabase. Ela lê as fontes, pede o veredicto a um modelo pelo OpenRouter, confere o trecho e o DOI e grava tudo no banco. Com ela publicada, o app não precisa mais do computador de casa: só de internet.

Os passos abaixo são feitos por você. As chaves secretas nunca vão para o app nem para o GitHub.

## 1. Banco: criar as tabelas

No painel do Supabase, abra **SQL Editor** e rode, nesta ordem (copie o conteúdo do arquivo, cole e clique em **Run**):

1. `supabase/esquema.sql`: só se ainda não rodou antes.
2. `supabase/esquema-juiz.sql`: cria as tabelas de fontes, veredictos, histórico e curadoria, e as regras de acesso.
3. `supabase/semente/01-fontes.sql`: as 316 fontes da biblioteca.
4. `supabase/semente/02-passagens-1.sql`, depois `-2`, `-3` e `-4`: os trechos dos textos abertos.

Todos podem ser rodados de novo sem duplicar nada. Se a biblioteca mudar, gere o SQL de novo com:

```powershell
node ferramentas/migrar-fontes.js
```

## 2. Função: publicar

No PowerShell, na pasta do projeto, use a Supabase CLI pelo `npx`, que vem com o Node:

```powershell
npx supabase login
```

O login abre o navegador; entre com a sua conta. Depois:

```powershell
npx supabase functions deploy juiz --no-verify-jwt --project-ref cdkadaffdgesedejgfad
```

A opção `--no-verify-jwt` é necessária. A chave pública do app (`sb_publishable_...`) não é um JWT. Por isso a própria função confere a chave e limita o uso.

**Sem CLI (foi assim que publicamos em 23/11/2026):**
1. Gere o arquivo único com `node ferramentas/empacotar-juiz.js`.
2. No painel, abra **Edge Functions → Deploy a new function → Via Editor**, cole `supabase/painel/juiz-index.ts`, dê o nome `juiz` e publique.
3. Na aba **Settings** da função, desligue **Verify JWT** e salve.

Para atualizar depois, gere o arquivo de novo, cole na aba **Code** e clique em **Deploy updates**.

## 3. Segredos: digitar no painel

Abra **Edge Functions → Secrets** (ou **Project Settings → Edge Functions**) e crie:

| Nome | Valor |
|---|---|
| `OPENROUTER_API_KEY` | sua chave do OpenRouter |
| `GEMINI_API_KEY` | sua chave do Google AI Studio (aistudio.google.com/apikey), para os modelos `gemini-...` |
| `JUIZ_MODELO_TRIAGEM` | modelo barato da triagem (confira o nome exato em openrouter.ai/models; por exemplo, um Claude Haiku) |
| `JUIZ_MODELO_FORTE` | modelo do veredicto (por exemplo, Claude Sonnet ou Opus, pelo nome exato do OpenRouter) |
| `JUIZ_ORCAMENTO_DIA` | limite de gasto por dia, em dólares (ex.: `2`) |
| `JUIZ_LIMITE_IP` | julgamentos por computador por dia (ex.: `80`) |
| `JUIZ_CHAVE_PUBLICA` | a chave pública que está em `js/config.js` (recusa chamadas com outra chave) |

`SUPABASE_URL` e a chave de serviço já existem dentro da função. Não precisa criar.

**Modelos gratuitos (configuração atual, desde 23/11/2026):**
- `JUIZ_MODELO_FORTE` = `gemini-4-hydrogen,gemini-3.8-flash,nvidia/nemotron-3-ultra-550b-a55b:free,google/gemma-4-31b-it:free`
- `JUIZ_MODELO_TRIAGEM` = `gemini-3.5-flash-lite,google/gemma-4-26b-a4b-it:free`
- `JUIZ_SEM_TRIAGEM` = `1`: modo econômico, que pula a triagem e manda ao juiz 3 fontes da biblioteca e 1 nova.

Vários modelos separados por vírgula (até 4) funcionam como reserva: se um estiver fora do ar, sobrecarregado ou no limite, o próximo assume.

- **Gemini direto do Google:** um nome que começa com `gemini-` vai direto ao Google, com a chave `GEMINI_API_KEY`. O plano gratuito não custa nada. Os limites por dia aparecem no AI Studio, e o Google pode usar o conteúdo enviado para melhorar os produtos dele. Deixe o projeto do AI Studio **sem faturamento**: com faturamento ligado, as chamadas passam a ser cobradas, e o orçamento do juiz (`JUIZ_ORCAMENTO_DIA`) não enxerga esse gasto.
- **OpenRouter:** um nome com provedor (`nvidia/...`, `google/gemma-...:free`) vai pelo OpenRouter. Contas sem crédito têm um limite de chamadas gratuitas por dia, em torno de 50.

Cada análise nova usa de 8 a 16 chamadas. Repetir uma análise no mesmo contexto não gasta nada, porque vem do registro.

Para voltar aos modelos pagos, depois de pôr crédito: `anthropic/claude-sonnet-5.5` no forte, `anthropic/claude-haiku-5.5` na triagem e `JUIZ_SEM_TRIAGEM` = `0`.

## 4. Juiz profundo no computador de casa (opcional, recomendado)

Na função do Supabase, cada instância vive no máximo 150 s (plano gratuito). Por isso ela julga em etapas: cada fonte numa chamada própria, ao mesmo tempo, com raciocínio baixo, e depois uma síntese. Para o modelo pensar com calma (raciocínio alto, vários minutos por fonte), o julgamento roda no computador de casa:

1. No **SQL Editor**, rode `supabase/esquema-juiz-casa.sql` (cria a fila `fila_juiz` e o sinal de vida `juiz_casa`; só a chave de serviço acessa).
2. No `programa-casa/.env`, acrescente a linha `GEMINI_API_KEY=` com a sua chave do Google AI Studio (a mesma dos segredos da função serve). Sem ela, a casa usa só os modelos do OpenRouter.
3. **Ligar:** clique duas vezes em `programa-casa\ligar-juiz.cmd`. Abre uma janela preta; deixe-a aberta (pode minimizar). **Desligar:** feche a janela, ou aperte Ctrl+C nela.

O atalho acha o Node.js sozinho: o instalado no computador ou a pasta `node-portatil` ao lado da pasta `bioinsight`. Por isso `node index.js` direto no terminal só funciona onde o Node está instalado.

**No outro computador (o que fica em casa):**
1. Copie a pasta `bioinsight` inteira por pen drive, com o `programa-casa\.env` dentro. O `.env` nunca vai pelo GitHub.
2. Instale o Node.js LTS (nodejs.org, botão de instalação padrão) ou copie também a pasta `node-portatil` para ao lado da pasta `bioinsight`.
3. Clique duas vezes em `programa-casa\ligar-juiz.cmd`.
4. Nas configurações de energia do Windows, deixe a suspensão em "Nunca" enquanto o juiz precisar ficar ligado. Com o computador suspenso, a função volta a julgar sozinha.

Depois de copiar o `.env` para lá, apague a cópia deste computador.

Enquanto o programa está aberto, ele avisa o banco a cada 15 s. A função manda cada julgamento para a fila, e o app mostra "julgando em casa". O resultado volta para o app sozinho, mesmo que a apresentação esteja em outro computador.

Se o programa fechar, a função volta a julgar sozinha em até 45 s. Pedidos que estavam na casa voltam para a função.

Opções no `.env` da casa: `JUIZ_CASA_MODELO_FORTE` e `JUIZ_CASA_MODELO_TRIAGEM` (listas de modelos), `JUIZ_CASA_PARALELO` (julgamentos ao mesmo tempo, padrão 2) e `JUIZ_CASA=0` (desliga o juiz de casa). Na função, o segredo `JUIZ_CASA=0` faz ela nunca usar a fila.

**Como a casa lida com as cotas gratuitas:**
- Julga todas as fontes de uma afirmação numa chamada só, que já traz as relações e a síntese. São cerca de 2 chamadas por afirmação (triagem e juiz), em vez de 5 a 7.
- Limite por minuto ou modelo sobrecarregado: espera o tempo que o Google pede, ou 15 s, 30 s, 1 min e 2 min, e tenta de novo o mesmo modelo.
- Cota do dia esgotada: o modelo sai da lista até a cota voltar, sem gastar outra chamada. O Google zera às 5h de Brasília; o OpenRouter, às 21h.
- As cotas são do projeto do Google, não da chave: a função e a casa dividem a mesma cota do Gemini.

## 4b. Pré-julgar os exemplos (antes da apresentação)

Clique duas vezes em `programa-casa\pre-julgar.cmd`. Ele monta os mesmos pedidos que o app faz ao abrir os exemplos de etanol, micropropagação e CIM e julga um por um, com raciocínio alto. Na apresentação, os veredictos abrem do registro na hora, sem gastar cota.

- Quando as cotas gratuitas acabam, ele escreve a hora em que voltam, espera e continua sozinho. Deixe a janela aberta e o computador sem suspender.
- O que já está no registro não é julgado de novo. Pode fechar e abrir quantas vezes quiser.
- Outros exemplos: `pre-julgar.cmd cim etanol` (só esses) ou `pre-julgar.cmd todos` (todos os que têm exemplo).
- Mudou o texto das instruções do juiz (a versão em `prompts.js`)? Os veredictos antigos deixam de valer. Rode o pré-julgamento de novo.

**O contexto do juiz (desde a v4, 24/11/2026)** leva:
- procedimento, espécie e linhagem;
- a **finalidade** (ex.: "mudas para venda");
- o **meio** e o substrato canônico (ex.: "MS", "sacarose");
- o agente e o gelificante;
- as faixas: açúcar, dose, gelificante, sacarose, pH, inóculo e temperatura.

O objetivo não entra mais: ele só ordena as decisões.

Para acrescentar uma chave nova ao contexto:
1. Ponha a chave em `CAMPOS_CONTEXTO` (`supabase/functions/_shared/contexto.js`). Sem isso, o servidor a descarta em silêncio.
2. Publique a função.
3. Só depois mude o app (`js/afirmacoes.js`, `contextoDe`) e atualize os contextos dourados em `testes/juiz-servidor.mjs`.

## 5. Curadores: criar as contas

1. Em **Authentication → Users → Add user**, crie a conta. Você mesmo define o e-mail e a senha.
2. Copie o **UID** do usuário criado.
3. No **SQL Editor**, troque o UID e o nome e rode:

```sql
insert into public.curadores (user_id, nome) values ('COLE-O-UID-AQUI', 'Nome do curador');
```

Só quem está nessa tabela consegue aprovar ou rejeitar na tela **Curadoria**. Cada ação fica registrada com quem fez e quando.

## 5b. Projetos: registro com login e autocadastro

A tela **Projetos** guarda a finalidade de um projeto e as análises registradas até alcançá-la. Cada objetivo vale pelo resultado mais recente, e o histórico mostra a evolução.

1. No **SQL Editor**, rode `supabase/esquema-projetos.sql`. Ele cria as tabelas `projetos` e `registros` e as regras de acesso: cada conta só vê os próprios projetos, e a chave pública sozinha não lê nada. Também limita cada conta a 50 projetos e cada projeto a 500 registros.
2. Em **Authentication**, ligue o cadastro de novos usuários por e-mail ("Allow new users to sign up") e mantenha a **confirmação de e-mail** ligada.
3. O serviço de e-mail padrão do Supabase é para testes e manda poucos e-mails por hora. Para uma turma inteira se cadastrar, configure um SMTP próprio (Authentication → SMTP / e-mails) e confira o limite que o painel mostrar.

As contas do autocadastro **não** viram curadoras: a curadoria continua só para quem está na tabela `curadores`.

Teste local, sem o Supabase: `node ferramentas/banco-simulado.js` e abra o app com `?banco=http://localhost:8124`. O simulado aceita autocadastro na hora, sem e-mail.

## 6. Conferir

Abra o app, interprete um exemplo (Fermentação alcoólica, por exemplo) e abra **Resultado → Fontes e juiz**. Os veredictos aparecem aos poucos.

- Se aparecer **"juiz indisponível"**, a função não foi publicada ou não há internet.
- Se aparecer **"juiz pausado"**, o orçamento do dia acabou.

## Teste sem gastar nada

O banco simulado imita a função com um modelo falso, que dá sempre o mesmo tipo de resposta:

```powershell
node ferramentas/banco-simulado.js
```

Depois, abra o app com `?banco=http://localhost:8124` no endereço. A conta de curador de teste existe só no simulado: `curador@teste.local`, senha `teste-local`.
