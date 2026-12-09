-- BioInsight — juiz de fontes, biblioteca que cresce e curadoria (Supabase / PostgreSQL).
-- Rodar no SQL Editor DEPOIS de esquema.sql. Pode ser rodado de novo sem erro.
--
-- Quem escreve o quê:
--   * a função "juiz" (Edge Function, chave de serviço): fontes, passagens, veredictos,
--     analises, historico, propostas, uso_juiz;
--   * curadores logados: só pela função curar() (registra quem, quando e por quê);
--   * o app com a chave pública: só lê o que é público. Nunca escreve aqui.
-- fichas_leitura (livros com direito autoral) não tem nenhuma regra de leitura pública:
-- só a chave de serviço, dentro da função juiz, lê.

create extension if not exists pgcrypto;

-- ---------- fontes ----------
create table if not exists public.fontes (
  id               uuid primary key default gen_random_uuid(),
  chave_externa    text not null unique,          -- "F12", "doi:10.1000/x", "pmid:123", "livro:shuler-kargi-2ed"
  nivel            text not null default 'artigo'
                   check (nivel in ('artigo', 'norma', 'livro_aberto', 'livro_classico')),
  titulo           text not null,
  autores          text,
  ano              int,
  periodico        text,
  doi              text,
  pmid             text,
  pmcid            text,
  url              text,
  licenca          text,                          -- "CC BY 4.0", "domínio público", null = fechado
  texto_aberto     boolean not null default false,
  resumo           text,
  procedimentos    text[] not null default '{}',
  chaves           text[] not null default '{}',  -- conceitos (js/grafo.js, dados/conceitos.js)
  sustenta         text,                          -- resumo próprio do que a fonte mostra
  contexto         jsonb,                         -- {especie, substrato, faixa, condicoes} do estudo
  status           text not null default 'semente'
                   check (status in ('semente', 'aprovada_juiz_pendente', 'aprovada', 'rejeitada')),
  doi_verificado_em timestamptz,
  criado_em        timestamptz not null default now(),
  atualizado_em    timestamptz not null default now()
);
create index if not exists fontes_chaves on public.fontes using gin (chaves);
create index if not exists fontes_status on public.fontes (status);

-- ---------- passagens (só texto com licença aberta) ----------
create table if not exists public.passagens (
  id        bigint generated always as identity primary key,
  fonte_id  uuid not null references public.fontes(id) on delete cascade,
  secao     text,
  ordem     int not null default 0,
  texto     text not null,
  unique (fonte_id, ordem)
);

-- ---------- análises e veredictos ----------
create table if not exists public.analises (
  id            uuid primary key default gen_random_uuid(),
  procedimento  text not null,
  contexto      jsonb not null,
  ctx_hash      text not null,
  afirmacoes    jsonb not null default '[]',
  versao_motor  text,
  criado_em     timestamptz not null default now()
);

create table if not exists public.veredictos (
  hash              text primary key,             -- sha256(fonte ‖ afirmação ‖ contexto canônico ‖ versão do prompt)
  fonte_id          uuid not null references public.fontes(id) on delete cascade,
  afirmacao_id      text not null,
  afirmacao_texto   text not null,
  procedimento      text not null,
  contexto          jsonb not null,               -- contexto EXATO do experimento julgado
  ctx_hash          text not null,
  veredito          text not null
                    check (veredito in ('sustenta', 'sustenta_em_parte', 'nao_sustenta', 'fora_de_contexto')),
  motivo            text not null,
  conexao           text,                         -- como a fonte se liga à interpretação ou decisão
  trecho            text,
  trecho_origem     text check (trecho_origem in ('texto_completo', 'resumo', 'ficha_leitura', 'passagem')),
  secao             text,
  trecho_verificado boolean not null default false,
  contexto_fonte    jsonb,                        -- {especie, substrato, faixa, condicoes} do estudo
  divergencias      jsonb not null default '[]',  -- [{campo, experimento, fonte}]
  relacoes          jsonb not null default '[]',  -- [{id, aplica, porque}]
  modelo_triagem    text,
  modelo_juiz       text,
  versao_prompt     text not null,
  custo_usd         numeric(10, 5),
  status_curadoria  text not null default 'pendente'
                    check (status_curadoria in ('pendente', 'aprovado', 'rejeitado')),
  curado_por        uuid,
  curado_em         timestamptz,
  nota_curadoria    text,
  criado_em         timestamptz not null default now()
);
create index if not exists veredictos_fonte_afirmacao on public.veredictos (fonte_id, afirmacao_id);
create index if not exists veredictos_afirmacao_ctx on public.veredictos (afirmacao_id, ctx_hash);
create index if not exists veredictos_curadoria on public.veredictos (status_curadoria);

create table if not exists public.historico (
  id             bigint generated always as identity primary key,
  analise_id     uuid not null references public.analises(id) on delete cascade,
  afirmacao_id   text not null,
  fonte_id       uuid references public.fontes(id) on delete set null,
  veredicto_hash text references public.veredictos(hash) on delete set null,
  papel          text not null check (papel in ('julgada', 'cache', 'descartada_triagem')),
  nota_triagem   numeric(3, 1),
  motivo_triagem text,
  criado_em      timestamptz not null default now()
);
create index if not exists historico_analise on public.historico (analise_id);

create table if not exists public.propostas (
  id          bigint generated always as identity primary key,
  fonte_id    uuid not null references public.fontes(id) on delete cascade,
  analise_id  uuid references public.analises(id) on delete set null,
  consulta    text,
  motivo      text,
  criado_em   timestamptz not null default now()
);

-- ---------- curadoria ----------
create table if not exists public.curadores (
  user_id   uuid primary key references auth.users(id) on delete cascade,
  nome      text not null,
  criado_em timestamptz not null default now()
);

create table if not exists public.curadoria (
  id              bigint generated always as identity primary key,
  alvo_tipo       text not null check (alvo_tipo in ('fonte', 'veredicto')),
  alvo_id         text not null,
  acao            text not null check (acao in ('aprovar', 'rejeitar')),
  status_anterior text,
  status_novo     text not null,
  curador         uuid not null,
  curador_nome    text not null,
  nota            text,
  em              timestamptz not null default now()
);
create index if not exists curadoria_alvo on public.curadoria (alvo_tipo, alvo_id);

-- ---------- fichas de leitura (livros com direito autoral: privado) ----------
create table if not exists public.fichas_leitura (
  id             uuid primary key default gen_random_uuid(),
  fonte_id       uuid not null references public.fontes(id) on delete cascade,
  edicao         text,
  isbn           text,
  capitulo       text,
  paginas        text not null,
  chaves         text[] not null default '{}',
  resumo_proprio text not null,                   -- nas palavras de quem leu, sem paráfrase próxima
  fatos          jsonb not null default '[]',     -- [{grandeza, valor, unidade, condicao, pagina}]
  citacao        text check (citacao is null or array_length(regexp_split_to_array(btrim(citacao), '\s+'), 1) <= 15),
  autor_ficha    text not null,
  criado_em      timestamptz not null default now()
);

-- ---------- uso e orçamento do juiz ----------
create table if not exists public.uso_juiz (
  dia       date not null,
  ip_hash   text not null,
  chamadas  int not null default 0,
  tokens    int not null default 0,
  custo_usd numeric(10, 5) not null default 0,
  primary key (dia, ip_hash)
);

-- ---------- segurança por linha ----------
alter table public.fontes          enable row level security;
alter table public.passagens       enable row level security;
alter table public.analises        enable row level security;
alter table public.veredictos      enable row level security;
alter table public.historico       enable row level security;
alter table public.propostas       enable row level security;
alter table public.curadores       enable row level security;
alter table public.curadoria       enable row level security;
alter table public.fichas_leitura  enable row level security;
alter table public.uso_juiz        enable row level security;

-- leitura pública do que é público (pareceres, fontes, histórico)
do $$
declare t text;
begin
  foreach t in array array['fontes', 'passagens', 'analises', 'veredictos', 'historico', 'propostas', 'curadoria'] loop
    execute format('drop policy if exists "leitura publica" on public.%I', t);
    execute format('create policy "leitura publica" on public.%I for select to anon, authenticated using (true)', t);
    execute format('revoke insert, update, delete on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to anon, authenticated', t);
  end loop;
end $$;

-- sem nenhuma regra: só a chave de serviço
revoke all on public.fichas_leitura from anon, authenticated;
revoke all on public.uso_juiz from anon, authenticated;
revoke all on public.curadores from anon, authenticated;

-- curador logado pode saber se ele mesmo é curador
drop policy if exists "curador ve a si mesmo" on public.curadores;
create policy "curador ve a si mesmo" on public.curadores for select to authenticated using (user_id = auth.uid());
grant select on public.curadores to authenticated;

-- ---------- única porta de escrita da curadoria ----------
create or replace function public.curar(alvo_tipo text, alvo_id text, acao text, nota text default null)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  quem uuid := auth.uid();
  nome_curador text;
  anterior text;
  novo text;
begin
  select c.nome into nome_curador from public.curadores c where c.user_id = quem;
  if quem is null or nome_curador is null then
    raise exception 'apenas curadores cadastrados podem curar' using errcode = '42501';
  end if;
  if acao not in ('aprovar', 'rejeitar') then
    raise exception 'acao invalida' using errcode = '22023';
  end if;

  if alvo_tipo = 'fonte' then
    select status into anterior from public.fontes where id = alvo_id::uuid;
    if anterior is null then raise exception 'fonte nao encontrada' using errcode = 'P0002'; end if;
    novo := case when acao = 'aprovar' then 'aprovada' else 'rejeitada' end;
    update public.fontes set status = novo, atualizado_em = now() where id = alvo_id::uuid;
  elsif alvo_tipo = 'veredicto' then
    select status_curadoria into anterior from public.veredictos where hash = alvo_id;
    if anterior is null then raise exception 'veredicto nao encontrado' using errcode = 'P0002'; end if;
    novo := case when acao = 'aprovar' then 'aprovado' else 'rejeitado' end;
    update public.veredictos
       set status_curadoria = novo, curado_por = quem, curado_em = now(), nota_curadoria = left(nota, 1000)
     where hash = alvo_id;
  else
    raise exception 'alvo invalido' using errcode = '22023';
  end if;

  insert into public.curadoria (alvo_tipo, alvo_id, acao, status_anterior, status_novo, curador, curador_nome, nota)
  values (alvo_tipo, alvo_id, acao, anterior, novo, quem, nome_curador, left(nota, 1000));

  return json_build_object('alvo_tipo', alvo_tipo, 'alvo_id', alvo_id, 'status_anterior', anterior, 'status_novo', novo, 'curador', nome_curador);
end $$;

revoke all on function public.curar(text, text, text, text) from public, anon;
grant execute on function public.curar(text, text, text, text) to authenticated;

-- ---------- registro de uso atômico (chamado pela função juiz) ----------
-- p_conta = true no início de cada julgamento (conta a chamada); false no fim (só soma custo).
create or replace function public.registrar_uso(p_ip_hash text, p_tokens int, p_custo numeric, p_conta boolean)
returns table (chamadas_ip int, custo_dia numeric)
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.uso_juiz (dia, ip_hash, chamadas, tokens, custo_usd)
  values (current_date, p_ip_hash, case when p_conta then 1 else 0 end, coalesce(p_tokens, 0), coalesce(p_custo, 0))
  on conflict (dia, ip_hash) do update
    set chamadas = uso_juiz.chamadas + case when p_conta then 1 else 0 end,
        tokens = uso_juiz.tokens + coalesce(p_tokens, 0),
        custo_usd = uso_juiz.custo_usd + coalesce(p_custo, 0);
  return query
    select (select u.chamadas from public.uso_juiz u where u.dia = current_date and u.ip_hash = p_ip_hash),
           (select coalesce(sum(u.custo_usd), 0) from public.uso_juiz u where u.dia = current_date);
end $$;

revoke all on function public.registrar_uso(text, int, numeric, boolean) from public, anon, authenticated;
