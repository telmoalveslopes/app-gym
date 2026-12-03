-- App Gym: estrutura da base de dados (Supabase / Postgres).
-- Correr uma vez no Supabase → SQL Editor → New query → colar tudo → Run. Pode ser corrido de novo sem estragar nada.

-- Dados atuais de cada pessoa (uma linha por conta)
create table if not exists public.app_data (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  device     text
);

-- Uma cópia por dia de cada pessoa (para recuperar se algo correr mal)
create table if not exists public.app_backups (
  user_id    uuid not null references auth.users(id) on delete cascade,
  day        date not null,
  data       jsonb not null,
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);

-- Segurança: cada pessoa só vê e altera os SEUS dados
alter table public.app_data    enable row level security;
alter table public.app_backups enable row level security;

drop policy if exists "own data"    on public.app_data;
drop policy if exists "own backups" on public.app_backups;
create policy "own data"    on public.app_data    for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own backups" on public.app_backups for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update, delete on public.app_data, public.app_backups to authenticated;

-- =====================================================================
-- Personal trainer (PT) e alunos  (acrescentado a 27-11-2026)
-- Regras de segurança:
--  * O estatuto (role) de cada conta só muda pelo admin (função admin_set_role) ou aqui no SQL Editor.
--    Ninguém consegue dar-se a si próprio o estatuto de PT: a tabela profiles não aceita escrita direta.
--  * É o ALUNO que se liga ao PT (join_coach com o código do PT). O aluno ou o PT podem terminar a ligação.
--  * O PT só LÊ os dados dos seus alunos (app_data). Nunca os altera nem apaga.
--  * O plano do PT (metas, rotinas, hábitos, refeições, pesagens, nota) fica em coach_plans;
--    a app do aluno lê-o e só ACRESCENTA aos dados do aluno.
--  * Cópias na nuvem (app_backups) continuam visíveis só para o próprio.
-- Primeiro admin (uma vez, depois de entrares na app com a tua conta; troca O_TEU_EMAIL):
--   insert into public.profiles (user_id, role) select id, 'admin' from auth.users where email = 'O_TEU_EMAIL'
--     on conflict (user_id) do update set role = 'admin';
-- =====================================================================
create table if not exists public.profiles (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  role       text not null default 'user' check (role in ('user','coach','admin')),
  name       text,
  coach_code text unique,
  created_at timestamptz not null default now()
);
create table if not exists public.coach_links (
  coach_id   uuid not null references auth.users(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (coach_id, student_id),
  check (coach_id <> student_id)
);
create table if not exists public.coach_plans (
  coach_id   uuid not null references auth.users(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  plan       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (coach_id, student_id)
);
alter table public.profiles    enable row level security;
alter table public.coach_links enable row level security;
alter table public.coach_plans enable row level security;

-- funções auxiliares (correm com permissões do dono, mas só respondem sim/não)
create or replace function public.is_coach(u uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where user_id = u and role in ('coach','admin')) $$;
create or replace function public.is_admin(u uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where user_id = u and role = 'admin') $$;
create or replace function public.coaches_student(c uuid, s uuid) returns boolean language sql stable security definer set search_path = public as $$
  select public.is_coach(c) and exists (select 1 from public.coach_links where coach_id = c and student_id = s) $$;

-- profiles: cada um vê o seu; PT e aluno ligados veem o perfil um do outro. Sem escrita direta.
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated using (
  user_id = auth.uid()
  or exists (select 1 from public.coach_links l where (l.coach_id = auth.uid() and l.student_id = profiles.user_id) or (l.student_id = auth.uid() and l.coach_id = profiles.user_id)));
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

-- coach_links: os dois lados veem e podem terminar a ligação. Criar só com join_coach (feito pelo aluno).
drop policy if exists "links read" on public.coach_links;
drop policy if exists "links end" on public.coach_links;
create policy "links read" on public.coach_links for select to authenticated using (coach_id = auth.uid() or student_id = auth.uid());
create policy "links end"  on public.coach_links for delete to authenticated using (coach_id = auth.uid() or student_id = auth.uid());
revoke all on public.coach_links from anon, authenticated;
grant select, delete on public.coach_links to authenticated;

-- coach_plans: o PT escreve o plano dos SEUS alunos; o aluno só lê o seu.
drop policy if exists "plans read" on public.coach_plans;
drop policy if exists "plans write" on public.coach_plans;
drop policy if exists "plans update" on public.coach_plans;
drop policy if exists "plans delete" on public.coach_plans;
create policy "plans read"   on public.coach_plans for select to authenticated using (coach_id = auth.uid() or student_id = auth.uid());
create policy "plans write"  on public.coach_plans for insert to authenticated with check (coach_id = auth.uid() and public.coaches_student(auth.uid(), student_id));
create policy "plans update" on public.coach_plans for update to authenticated using (coach_id = auth.uid() and public.coaches_student(auth.uid(), student_id)) with check (coach_id = auth.uid() and public.coaches_student(auth.uid(), student_id));
create policy "plans delete" on public.coach_plans for delete to authenticated using (coach_id = auth.uid());
revoke all on public.coach_plans from anon, authenticated;
grant select, insert, update, delete on public.coach_plans to authenticated;

-- app_data: além do próprio, o PT LIGADO pode LER (só ler) os dados do aluno
drop policy if exists "coach reads student" on public.app_data;
create policy "coach reads student" on public.app_data for select to authenticated using (public.coaches_student(auth.uid(), user_id));
revoke all on public.app_data, public.app_backups from anon;

-- cria/atualiza o meu perfil (nome) e, se eu for PT, gera o meu código
create or replace function public.ensure_profile(p_name text default null) returns public.profiles
language plpgsql security definer set search_path = public as $$
declare r public.profiles; begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  insert into public.profiles (user_id, name) values (auth.uid(), nullif(left(trim(p_name), 60), ''))
    on conflict (user_id) do update set name = coalesce(nullif(left(trim(excluded.name), 60), ''), public.profiles.name)
    returning * into r;
  while r.role in ('coach','admin') and r.coach_code is null loop
    begin
      update public.profiles set coach_code = upper(substr(md5(random()::text || clock_timestamp()::text || auth.uid()::text), 1, 8))
        where user_id = auth.uid() returning * into r;
    exception when unique_violation then null; end;
  end loop;
  return r;
end $$;

-- o ALUNO liga-se a um PT com o código dele
create or replace function public.join_coach(p_code text) returns json
language plpgsql security definer set search_path = public as $$
declare c uuid; n text; begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select user_id, name into c, n from public.profiles where coach_code = upper(trim(p_code)) and role in ('coach','admin');
  if c is null then raise exception 'invalid code'; end if;
  if c = auth.uid() then raise exception 'own code'; end if;
  insert into public.profiles (user_id) values (auth.uid()) on conflict do nothing;
  insert into public.coach_links (coach_id, student_id) values (c, auth.uid()) on conflict do nothing;
  return json_build_object('coach_id', c, 'name', n);
end $$;

-- os meus alunos (só para PT) e os meus PT (para o aluno)
create or replace function public.my_students() returns table (student_id uuid, name text, email text, since timestamptz)
language sql stable security definer set search_path = public as $$
  select l.student_id, p.name, u.email::text, l.created_at
  from public.coach_links l join auth.users u on u.id = l.student_id left join public.profiles p on p.user_id = l.student_id
  where l.coach_id = auth.uid() and public.is_coach(auth.uid()) order by l.created_at $$;
create or replace function public.my_coaches() returns table (coach_id uuid, name text, since timestamptz)
language sql stable security definer set search_path = public as $$
  select l.coach_id, p.name, l.created_at from public.coach_links l left join public.profiles p on p.user_id = l.coach_id
  where l.student_id = auth.uid() and public.is_coach(l.coach_id) order by l.created_at $$;

-- admin: dar ou tirar o estatuto de PT (o estatuto de admin só se dá aqui no SQL Editor)
create or replace function public.admin_set_role(p_email text, p_role text) returns void
language plpgsql security definer set search_path = public as $$
declare u uuid; begin
  if not public.is_admin(auth.uid()) then raise exception 'not allowed'; end if;
  if p_role not in ('user','coach') then raise exception 'bad role'; end if;
  select id into u from auth.users where lower(email) = lower(trim(p_email));
  if u is null then raise exception 'no user'; end if;
  if public.is_admin(u) then raise exception 'is admin'; end if;
  insert into public.profiles (user_id, role) values (u, p_role) on conflict (user_id) do update set role = excluded.role;
end $$;
create or replace function public.admin_list() returns table (email text, role text, name text, students bigint)
language plpgsql stable security definer set search_path = public as $$ begin
  if not public.is_admin(auth.uid()) then raise exception 'not allowed'; end if;
  return query select u.email::text, p.role, p.name, (select count(*) from public.coach_links l where l.coach_id = p.user_id)
    from public.profiles p join auth.users u on u.id = p.user_id where p.role in ('coach','admin') order by p.role, u.email::text;
end $$;

revoke execute on function public.ensure_profile(text), public.join_coach(text), public.my_students(), public.my_coaches(),
  public.admin_set_role(text, text), public.admin_list(), public.is_coach(uuid), public.is_admin(uuid), public.coaches_student(uuid, uuid) from public, anon;
grant execute on function public.ensure_profile(text), public.join_coach(text), public.my_students(), public.my_coaches(),
  public.admin_set_role(text, text), public.admin_list(), public.is_coach(uuid), public.is_admin(uuid), public.coaches_student(uuid, uuid) to authenticated;

-- =====================================================================
-- Alimentos da comunidade (acrescentado a 28-11-2026)
-- Cache partilhada: quando alguém escolhe um alimento do Open Food Facts ou do USDA, ou cria um com rótulo,
-- ele fica aqui e passa a aparecer na pesquisa de todos. Não tem dados pessoais (só o alimento e quem o criou).
-- Regras de segurança:
--  * Com conta lê-se tudo o que não está ESCONDIDO (ver «Confiança automática» abaixo), mais os seus. Sem conta (anónimo) não lê nada.
--  * Escrever só pela função share_food, que valida tudo (nome, valores, origem) e limita a 3000 alimentos por conta.
--  * Um alimento só é corrigido por quem o criou; os outros só fazem subir o contador de usos.
--  * Apagar: quem o criou ou o admin.
-- =====================================================================
create or replace function public.food_norm(t text) returns text language sql immutable as $$
  select trim(regexp_replace(translate(lower(coalesce(t,'')), 'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn'), '\s+', ' ', 'g')) $$;
create table if not exists public.foods_shared (
  id         bigint generated always as identity primary key,
  k          text not null unique,          -- off:<código> | usda:<número> | user:<conta>:<nome>
  name       text not null check (char_length(name) between 1 and 120),
  name_n     text not null,                 -- nome em minúsculas e sem acentos (pesquisa)
  brand      text,
  barcode    text,
  src        text not null check (src in ('off','usda','user')),
  unit       numeric not null default 100,  -- porção sugerida (g)
  v          jsonb not null,                -- valores por 100 g, na ordem da app (kcal, proteína, hidratos, gordura, fibra, …)
  uses       integer not null default 1,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Verificação (acrescentado a 28-11-2026, 2.ª versão): para não aparecerem a todos alimentos com dados errados
--  * USDA (tabela oficial): visível logo.
--  * Open Food Facts: visível logo só se as calorias baterem certo com as macros (4P + 4H + 9G, margem de 20 % ou 40 kcal).
--  * (2.ª versão, substituída a 29-11-2026: criados à mão só visíveis depois de o admin aprovar; 1 reporte escondia.)
alter table public.foods_shared add column if not exists verified boolean not null default false;
alter table public.foods_shared add column if not exists reports integer not null default 0;
alter table public.foods_shared add column if not exists reported_by uuid[] not null default '{}';
-- Confiança automática (29-11-2026, 3.ª versão; substitui a aprovação obrigatória do admin):
--  * Todos os alimentos aparecem a todos (com conta), menos os ESCONDIDOS (hidden).
--  * verified passa a querer dizer «✓ confirmado» (sobe na pesquisa); os outros aparecem como «⏳ por confirmar».
--  * ✓ logo: USDA; Open Food Facts com calorias certas; criado à mão com calorias certas E código de barras,
--    ou com o mesmo código de barras e calorias parecidas a um do Open Food Facts.
--  * ✓ por confirmação (confirm_food): criado à mão → 1 outra conta confirma (2 contas de acordo); Open Food Facts com calorias
--    estranhas → 2 contas confirmam. Um alimento com reportes não fica ✓ por confirmações (só o admin).
--  * Esconder: 2 reportes de contas diferentes (report_food), ou o admin. O admin pode voltar a mostrar e confirmar.
alter table public.foods_shared add column if not exists hidden boolean not null default false;
alter table public.foods_shared add column if not exists confirmed_by uuid[] not null default '{}';
create index if not exists foods_shared_name_n on public.foods_shared (name_n);
create index if not exists foods_shared_barcode on public.foods_shared (barcode);
alter table public.foods_shared enable row level security;
drop policy if exists "foods read" on public.foods_shared;
drop policy if exists "foods delete" on public.foods_shared;
create policy "foods read"   on public.foods_shared for select to authenticated using (not hidden or created_by = auth.uid() or public.is_admin(auth.uid()));
create policy "foods delete" on public.foods_shared for delete to authenticated using (created_by = auth.uid() or public.is_admin(auth.uid()));
revoke all on public.foods_shared from anon, authenticated;
grant select, delete on public.foods_shared to authenticated;

-- as calorias batem certo com as macros?
create or replace function public.food_kcal_ok(v jsonb) returns boolean language sql immutable as $$
  select abs((v->>0)::numeric - (4*(v->>1)::numeric + 4*(v->>2)::numeric + 9*(v->>3)::numeric))
         <= greatest(40, 0.2 * (v->>0)::numeric) $$;

create or replace function public.share_food(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_k text; v_s text := p->>'src'; v_n text := left(trim(p->>'name'), 120); v_v jsonb := p->'v'; v_u numeric; v_c int; v_ok boolean; v_b text; begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if v_n is null or v_n = '' then raise exception 'bad name'; end if;
  if v_s is null or v_s not in ('off','usda','user') then raise exception 'bad src'; end if;
  if jsonb_typeof(v_v) is distinct from 'array' or jsonb_array_length(v_v) < 5 or jsonb_array_length(v_v) > 120 then raise exception 'bad values'; end if;
  if exists (select 1 from jsonb_array_elements(v_v) e where jsonb_typeof(e) <> 'number' or (e #>> '{}')::numeric < 0 or (e #>> '{}')::numeric > 100000) then raise exception 'bad values'; end if;
  if (v_v ->> 0)::numeric > 1000 or (v_v ->> 1)::numeric > 100 or (v_v ->> 2)::numeric > 100 or (v_v ->> 3)::numeric > 100
     or (v_v ->> 1)::numeric + (v_v ->> 2)::numeric + (v_v ->> 3)::numeric > 105 then raise exception 'bad values'; end if;
  -- sem valores nenhuns (produto do Open Food Facts por preencher): não entra na comunidade (29-11-2026)
  if v_s <> 'usda' and (v_v ->> 0)::numeric = 0 and (v_v ->> 1)::numeric = 0 and (v_v ->> 2)::numeric = 0 and (v_v ->> 3)::numeric = 0 then raise exception 'empty values'; end if;
  v_u := least(greatest(coalesce(nullif(regexp_replace(coalesce(p->>'unit',''), '[^0-9.]', '', 'g'), '')::numeric, 100), 1), 2000);
  v_k := case v_s when 'off'  then 'off:'  || regexp_replace(coalesce(p->>'ext',''), '\D', '', 'g')
                  when 'usda' then 'usda:' || regexp_replace(coalesce(p->>'ext',''), '\D', '', 'g')
                  else 'user:' || auth.uid()::text || ':' || public.food_norm(v_n) end;
  if v_k in ('off:','usda:') then raise exception 'bad id'; end if;
  v_b := nullif(left(regexp_replace(coalesce(p->>'barcode',''), '\D', '', 'g'), 20), '');
  v_ok := case v_s when 'usda' then true when 'off' then public.food_kcal_ok(v_v)
          else public.food_kcal_ok(v_v) and v_b is not null end
          or (v_s = 'user' and v_b is not null and exists (select 1 from public.foods_shared o where o.barcode = v_b and o.src = 'off' and not o.hidden
                and abs((o.v->>0)::numeric - (v_v->>0)::numeric) <= greatest(15, 0.1 * (v_v->>0)::numeric)));
  if not exists (select 1 from public.foods_shared where k = v_k) then
    select count(*) into v_c from public.foods_shared where created_by = auth.uid();
    if v_c >= 3000 then raise exception 'too many'; end if;
  end if;
  insert into public.foods_shared (k, name, name_n, brand, barcode, src, unit, v, created_by, verified)
  values (v_k, v_n, public.food_norm(v_n), nullif(left(trim(coalesce(p->>'brand','')), 80), ''),
          v_b, v_s, v_u, v_v, auth.uid(), v_ok)
  on conflict (k) do update set uses = public.foods_shared.uses + 1, updated_at = now(),
    name   = case when public.foods_shared.created_by = auth.uid() then excluded.name   else public.foods_shared.name end,
    name_n = case when public.foods_shared.created_by = auth.uid() then excluded.name_n else public.foods_shared.name_n end,
    v      = case when public.foods_shared.created_by = auth.uid() then excluded.v      else public.foods_shared.v end,
    unit   = case when public.foods_shared.created_by = auth.uid() then excluded.unit   else public.foods_shared.unit end,
    -- se o criador mudar os valores de um alimento criado à mão, as confirmações dos outros deixam de valer
    verified = case when public.foods_shared.created_by = auth.uid() and public.foods_shared.src = 'user' and excluded.v is distinct from public.foods_shared.v
                    then public.food_kcal_ok(excluded.v) and coalesce(public.foods_shared.barcode, excluded.barcode) is not null and public.foods_shared.reports = 0
                    else public.foods_shared.verified end,
    confirmed_by = case when public.foods_shared.created_by = auth.uid() and public.foods_shared.src = 'user' and excluded.v is distinct from public.foods_shared.v
                    then '{}' else public.foods_shared.confirmed_by end,
    barcode= coalesce(public.foods_shared.barcode, excluded.barcode);
end $$;

-- reportar um erro (uma vez por conta, só alimentos de outros): perde o ✓; com 2 reportes de contas diferentes fica escondido
create or replace function public.report_food(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$ begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  update public.foods_shared set reports = reports + 1, reported_by = array_append(reported_by, auth.uid()), verified = false,
         hidden = hidden or reports + 1 >= 2
   where id = p_id and not hidden and created_by is distinct from auth.uid() and not (auth.uid() = any(reported_by));
end $$;
-- confirmar que os valores estão certos (uma vez por conta, só alimentos de outros, não escondidos)
create or replace function public.confirm_food(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$ begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  update public.foods_shared set confirmed_by = array_append(confirmed_by, auth.uid()),
         verified = verified or (reports = 0 and cardinality(confirmed_by) + 1 >= case when src = 'user' then 1 else 2 end)
   where id = p_id and not hidden and created_by is distinct from auth.uid()
     and not (auth.uid() = any(confirmed_by)) and not (auth.uid() = any(reported_by));
end $$;
-- admin: confirmar e voltar a mostrar (p_ok = true) ou esconder (p_ok = false) um alimento; para apagar usa-se delete
create or replace function public.admin_food(p_id bigint, p_ok boolean) returns void
language plpgsql security definer set search_path = public as $$ begin
  if not public.is_admin(auth.uid()) then raise exception 'not allowed'; end if;
  update public.foods_shared set verified = p_ok, hidden = not p_ok,
         reports = case when p_ok then 0 else reports end, reported_by = case when p_ok then '{}' else reported_by end where id = p_id;
end $$;
-- passagem para a 3.ª versão (pode correr várias vezes): esconder os que têm 2+ reportes; dar ✓ aos criados à mão com código de barras e calorias certas
update public.foods_shared set hidden = true where reports >= 2 and not hidden and not verified;
update public.foods_shared set hidden = true, verified = false where src <> 'usda' and not hidden and (v->>0)::numeric = 0 and (v->>1)::numeric = 0 and (v->>2)::numeric = 0 and (v->>3)::numeric = 0;
update public.foods_shared set verified = true where src = 'user' and not verified and not hidden and reports = 0 and barcode is not null and public.food_kcal_ok(v);
revoke execute on function public.report_food(bigint), public.confirm_food(bigint), public.admin_food(bigint, boolean), public.food_kcal_ok(jsonb) from public, anon;
grant execute on function public.report_food(bigint), public.confirm_food(bigint), public.admin_food(bigint, boolean), public.food_kcal_ok(jsonb) to authenticated;
revoke execute on function public.share_food(jsonb), public.food_norm(text) from public, anon;
grant execute on function public.share_food(jsonb), public.food_norm(text) to authenticated;

-- =====================================================================
-- Reportes de problemas (30-11-2026): testadores enviam pela app (Definições → Conta → «Reportar um problema»)
-- uma mensagem e informação técnica (versão da app, aparelho, últimos erros). Nada dos dados de treino/alimentação vai junto.
-- Regras: só quem enviou e o admin leem; escrever só pela função send_feedback (valida o tamanho, máx. 30 por dia por conta);
-- o admin marca como visto/resolvido ou apaga com admin_feedback. Sem conta (anónimo) não lê nem envia nada.
-- =====================================================================
create table if not exists public.app_feedback (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind       text not null default 'bug' check (kind in ('bug','idea','other')),
  msg        text not null check (char_length(msg) between 1 and 2000),
  info       jsonb not null default '{}'::jsonb check (pg_column_size(info) < 20000),
  status     text not null default 'new' check (status in ('new','seen','done','later')),
  created_at timestamptz not null default now()
);
-- 03-12-2026: estado 'later' (adiado: não dá agora, p.ex. numa web app) para tabelas já criadas
alter table public.app_feedback drop constraint if exists app_feedback_status_check;
alter table public.app_feedback add constraint app_feedback_status_check check (status in ('new','seen','done','later'));
create index if not exists app_feedback_user on public.app_feedback (user_id, created_at);
alter table public.app_feedback enable row level security;
drop policy if exists "feedback read" on public.app_feedback;
create policy "feedback read" on public.app_feedback for select to authenticated using (user_id = auth.uid() or public.is_admin(auth.uid()));
revoke all on public.app_feedback from anon, authenticated;
grant select on public.app_feedback to authenticated;
create or replace function public.send_feedback(p_kind text, p_msg text, p_info jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not allowed'; end if;
  if (select count(*) from public.app_feedback where user_id = auth.uid() and created_at > now() - interval '1 day') >= 30 then raise exception 'too many'; end if;
  insert into public.app_feedback (user_id, kind, msg, info)
  values (auth.uid(), case when p_kind in ('bug','idea','other') then p_kind else 'bug' end, left(trim(coalesce(p_msg,'')), 2000), coalesce(p_info, '{}'::jsonb));
end $$;
create or replace function public.admin_feedback(p_id bigint, p_status text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin(auth.uid()) then raise exception 'not allowed'; end if;
  if p_status = 'delete' then delete from public.app_feedback where id = p_id;
  else update public.app_feedback set status = p_status where id = p_id; end if;
end $$;
revoke execute on function public.send_feedback(text, text, jsonb), public.admin_feedback(bigint, text) from public, anon;
grant execute on function public.send_feedback(text, text, jsonb), public.admin_feedback(bigint, text) to authenticated;

-- =====================================================================
-- Apagar a própria conta (30-11-2026, RGPD): Definições → Conta → «Apagar conta».
-- Apaga a conta em auth.users; em cascata vão app_data, app_backups, profiles, coach_links, coach_plans e app_feedback.
-- Os alimentos partilhados na comunidade ficam, mas sem autor (created_by passa a null).
-- Só apaga a conta de quem chama (auth.uid()). A conta admin não se apaga por aqui (para o Telmo não ficar sem acesso).
-- =====================================================================
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'not allowed'; end if;
  if public.is_admin(u) then raise exception 'admin account'; end if;
  delete from auth.users where id = u;
end $$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
