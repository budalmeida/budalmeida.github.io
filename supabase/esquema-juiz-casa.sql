-- BioInsight — juiz profundo no computador de casa (rodar depois de esquema-juiz.sql).
-- Pode ser rodado de novo sem erro.
--
-- Com o computador de casa ligado, a função "juiz" põe cada julgamento nesta fila; o programa
-- de casa pega o pedido, julga com raciocínio alto e sem limite de tempo, e grava o resultado.
-- O app acompanha pela própria função (modo "situacao"). Nada aqui é acessível com a chave
-- pública: só a chave de serviço (função e programa de casa) lê e escreve.

create table if not exists public.fila_juiz (
  id            uuid primary key default gen_random_uuid(),
  criado_em     timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),   -- o programa de casa renova enquanto julga
  status        text not null default 'pendente'
                check (status in ('pendente', 'processando', 'pronto', 'erro', 'expirado')),
  pedido        jsonb not null,                        -- o pedido "julgar" já validado pela função
  resultado     jsonb,                                 -- a mesma resposta que a função daria
  erro          text,
  ip_hash       text
);
create index if not exists fila_juiz_pendentes on public.fila_juiz (criado_em) where status = 'pendente';

-- sinal de vida do computador de casa (uma linha só)
create table if not exists public.juiz_casa (
  id            int primary key default 1 check (id = 1),
  ultimo_sinal  timestamptz,
  versao        text,
  modelos       text,
  julgando      int not null default 0
);

alter table public.fila_juiz enable row level security;
alter table public.juiz_casa enable row level security;
revoke all on public.fila_juiz from anon, authenticated;
revoke all on public.juiz_casa from anon, authenticated;
