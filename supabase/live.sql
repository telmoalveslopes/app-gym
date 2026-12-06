-- Corre isto UMA vez no Supabase → SQL Editor (pode repetir-se sem estragar nada). Depois publicar a função reminders.
-- 2b) Treino em curso (06-12-2026): fim do descanso por enviar (um por aparelho). Só o servidor mexe.
create table if not exists public.push_live (
  endpoint text primary key references public.push_subs(endpoint) on delete cascade,
  at       timestamptz not null,   -- quando o descanso acaba
  tok      text not null,          -- muda a cada pedido: um aviso antigo não sai se o descanso mudou
  msg      jsonb not null
);
alter table public.push_live enable row level security;
revoke all on public.push_live from anon, authenticated;
grant select, insert, update, delete on public.push_live to service_role;
