-- Lembretes por notificação (03-12-2026). Pode ser corrido de novo sem estragar nada.
-- Precisa também da Edge Function supabase/functions/reminders/index.ts (publicada com «Verify JWT» desligado).

-- 1) Aparelhos com as notificações ligadas (uma linha por aparelho/browser)
create table if not exists public.push_subs (
  endpoint   text primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  sub        jsonb not null,                      -- a subscrição do browser (endpoint + chaves públicas do aparelho)
  tz         text not null default 'Europe/Lisbon',
  lang       text not null default 'pt',
  sent       jsonb not null default '{}'::jsonb,  -- {id do lembrete: dia em que já foi enviado}
  updated_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
drop policy if exists "own push subs" on public.push_subs;
create policy "own push subs" on public.push_subs for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.push_subs to authenticated;
revoke all on public.push_subs from anon;

-- 2) Chaves VAPID do servidor (criadas pela própria função na 1.ª vez). RLS ligado e sem políticas: só o servidor lê.
create table if not exists public.push_vapid (
  id   int primary key default 1 check (id = 1),
  pub  text not null,
  priv text not null
);
alter table public.push_vapid enable row level security;
revoke all on public.push_vapid from anon, authenticated;

-- A função corre como service_role; neste projeto esse papel não tem permissões por defeito nas tabelas: dar só o que precisa
-- (ler os lembretes e os treinos em app_data; gerir push_subs; criar e ler as chaves VAPID).
grant select on public.app_data to service_role;
grant select, insert, update, delete on public.push_subs to service_role;
grant select, insert on public.push_vapid to service_role;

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

-- 3) Chamar a função a cada minuto
-- (Opcional, recomendado) Proteger a varredura: em Supabase → Edge Functions → Secrets criar CRON_SECRET (texto longo e aleatório)
-- e pôr o MESMO valor no cabeçalho abaixo: headers := '{"Content-Type":"application/json","x-cron-secret":"O-TEU-SEGREDO"}'.
-- Só no Supabase, NUNCA neste ficheiro nem no git. Sem CRON_SECRET a função aceita tudo, como até aqui.
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.unschedule(jobid) from cron.job where jobname = 'app-gym-reminders';
select cron.schedule('app-gym-reminders', '* * * * *', $$
  select net.http_post(
    url := 'https://zcqfceygctyqsjexangc.supabase.co/functions/v1/reminders',
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body := '{}'::jsonb,
    timeout_milliseconds := 20000)
$$);
