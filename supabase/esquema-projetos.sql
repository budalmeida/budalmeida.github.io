-- BioInsight — registro de projetos: a finalidade escolhida e as análises que vão se acumulando
-- até alcançá-la (js/projetos.js, tela Projetos). Rodar no SQL Editor depois de esquema-juiz.sql.
-- Pode ser rodado de novo sem erro.
--
-- Contas: autocadastro por e-mail (Supabase Auth). Cada conta só vê e muda os PRÓPRIOS projetos
-- (RLS). A chave pública sozinha (anon) não lê nem grava nada aqui. Contas do autocadastro não
-- viram curadoras: a curadoria continua só para quem está na tabela "curadores".
-- Contra abuso: no máximo 50 projetos por conta e 500 registros por projeto, e limite de tamanho
-- em cada campo JSON. Registros não se editam (só criar e apagar): o histórico não é reescrito.

create table if not exists public.projetos (
  id               uuid primary key default gen_random_uuid(),
  dono             uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome             text not null check (char_length(nome) between 1 and 120),
  finalidade       text not null check (finalidade ~ '^[a-z0-9.-]{3,60}$'),
  material         text check (char_length(material) <= 120),
  objetivos        jsonb not null default '[]'::jsonb check (jsonb_typeof(objetivos) = 'array' and pg_column_size(objetivos) < 16384),
  versao_catalogo  text check (char_length(versao_catalogo) <= 20),
  arquivado        boolean not null default false,
  criado_em        timestamptz not null default now(),
  atualizado_em    timestamptz not null default now()
);
create index if not exists projetos_dono on public.projetos (dono, atualizado_em desc);

create table if not exists public.registros (
  id             uuid primary key default gen_random_uuid(),
  projeto_id     uuid not null references public.projetos(id) on delete cascade,
  dono           uuid not null default auth.uid() references auth.users(id) on delete cascade,
  procedimento   text not null check (procedimento ~ '^[a-z0-9-]{2,40}$'),
  titulo         text check (char_length(titulo) <= 160),
  trilha_id      text check (char_length(trilha_id) <= 40),
  hash_dado      text check (char_length(hash_dado) <= 80),
  analise_juiz   uuid,                      -- id da análise no juiz (tabela analises), se houve
  meio           jsonb check (meio is null or pg_column_size(meio) < 8192),
  condicoes      jsonb check (condicoes is null or (jsonb_typeof(condicoes) = 'object' and pg_column_size(condicoes) < 8192)),
  metricas       jsonb not null check (jsonb_typeof(metricas) = 'object' and pg_column_size(metricas) < 8192),
  objetivos      jsonb check (objetivos is null or pg_column_size(objetivos) < 8192),
  manuais        jsonb check (manuais is null or (jsonb_typeof(manuais) = 'object' and pg_column_size(manuais) < 2048)),
  versao_motor   text check (char_length(versao_motor) <= 20),
  criado_em      timestamptz not null default now()
);
create index if not exists registros_projeto on public.registros (projeto_id, criado_em);

-- limites por conta e ligação registro → projeto do mesmo dono
create or replace function public.limitar_projetos() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.projetos where dono = new.dono) >= 50 then
    raise exception 'limite de 50 projetos por conta';
  end if;
  return new;
end $$;
drop trigger if exists limitar_projetos on public.projetos;
create trigger limitar_projetos before insert on public.projetos for each row execute function public.limitar_projetos();

create or replace function public.limitar_registros() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.projetos where id = new.projeto_id and dono = new.dono) then
    raise exception 'o projeto é de outra conta';
  end if;
  if (select count(*) from public.registros where projeto_id = new.projeto_id) >= 500 then
    raise exception 'limite de 500 registros por projeto';
  end if;
  update public.projetos set atualizado_em = now() where id = new.projeto_id;
  return new;
end $$;
drop trigger if exists limitar_registros on public.registros;
create trigger limitar_registros before insert on public.registros for each row execute function public.limitar_registros();

-- acesso: só contas logadas, cada uma no que é seu
alter table public.projetos enable row level security;
alter table public.registros enable row level security;
revoke all on public.projetos, public.registros from anon;
grant select, insert, update, delete on public.projetos to authenticated;
grant select, insert, delete on public.registros to authenticated;

drop policy if exists projetos_dono on public.projetos;
create policy projetos_dono on public.projetos for all to authenticated
  using (dono = (select auth.uid())) with check (dono = (select auth.uid()));

drop policy if exists registros_ler on public.registros;
create policy registros_ler on public.registros for select to authenticated using (dono = (select auth.uid()));
drop policy if exists registros_criar on public.registros;
create policy registros_criar on public.registros for insert to authenticated
  with check (dono = (select auth.uid()) and exists (select 1 from public.projetos p where p.id = projeto_id and p.dono = (select auth.uid())));
drop policy if exists registros_apagar on public.registros;
create policy registros_apagar on public.registros for delete to authenticated using (dono = (select auth.uid()));
-- sem política de update em registros: eles não se editam

-- Conferência manual das regras (rodar no SQL Editor, trocando os UUIDs por duas contas reais):
--   set local role authenticated;
--   set local request.jwt.claims = '{"sub":"UUID-DA-CONTA-A","role":"authenticated"}';
--   select count(*) from public.projetos;            -- só os projetos da conta A
--   insert into public.registros (projeto_id, procedimento, metricas) values ('ID-DE-PROJETO-DA-CONTA-B', 'cim', '{}');  -- deve falhar
--   reset role;
