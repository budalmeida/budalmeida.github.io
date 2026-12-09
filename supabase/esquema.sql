-- BioInsight — estrutura do banco (Supabase / PostgreSQL).
-- Rodar uma vez no SQL Editor do projeto. Pode ser rodado de novo sem erro.
--
-- A tabela "pedidos" é a fila entre o app (que cria o pedido) e o programa de
-- casa (que processa e grava o resultado).

create table if not exists public.pedidos (
  id            uuid primary key default gen_random_uuid(),
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  status        text not null default 'pendente'
                check (status in ('pendente', 'processando', 'concluido', 'erro')),
  entrada       jsonb not null,   -- parâmetros ajustados, organismo, substrato (nunca o arquivo bruto)
  resultado     jsonb,            -- referências e interpretação, gravados pelo programa de casa
  erro          text
);

create index if not exists pedidos_pendentes on public.pedidos (criado_em) where status = 'pendente';

-- Segurança por linha. O app usa a chave pública ("anon") e só pode:
--   1. criar pedidos pendentes e sem resultado;
--   2. ler pedidos.
-- Alterar um pedido exige a chave "service_role", que fica só no computador de casa.
alter table public.pedidos enable row level security;

drop policy if exists "app cria pedido pendente" on public.pedidos;
create policy "app cria pedido pendente" on public.pedidos
  for insert to anon
  with check (status = 'pendente' and resultado is null and erro is null);

-- Protótipo: qualquer portador da chave pública lê os pedidos. Eles contêm só
-- parâmetros de demonstração. Em produção, a leitura seria por usuário autenticado.
drop policy if exists "app le pedidos" on public.pedidos;
create policy "app le pedidos" on public.pedidos
  for select to anon
  using (true);

grant insert, select on public.pedidos to anon;
