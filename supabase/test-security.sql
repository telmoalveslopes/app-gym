-- Teste das regras de segurança (RLS) na base de dados REAL, sem criar contas a sério.
-- Cria utilizadores falsos, faz-se passar por cada um (admin, PT, aluno, intruso, anónimo) e tenta o que deve
-- ser permitido e o que deve ser bloqueado. No fim desfaz TUDO (nada fica gravado). Correr no SQL Editor.
-- Cada linha do resultado deve dizer "ok" (77 linhas desde 30-11-2026).
create temp table if not exists t_out (n int, result text);
truncate t_out;
do $$
declare a uuid := gen_random_uuid(); p uuid := gen_random_uuid(); s uuid := gen_random_uuid(); x uuid := gen_random_uuid();
  o text := ''; code text; n int;
begin
  begin
    insert into auth.users (id, email, aud, role) values
      (a, 't-admin@teste.invalid', 'authenticated', 'authenticated'), (p, 't-pt@teste.invalid', 'authenticated', 'authenticated'),
      (s, 't-aluno@teste.invalid', 'authenticated', 'authenticated'), (x, 't-intruso@teste.invalid', 'authenticated', 'authenticated');
    insert into public.profiles (user_id, role) values (a, 'admin');
    perform set_config('role', 'authenticated', true);
    -- intruso tenta promover-se
    perform set_config('request.jwt.claims', json_build_object('sub', x, 'role', 'authenticated')::text, true);
    begin perform public.admin_set_role('t-intruso@teste.invalid', 'coach'); o := o || '01 intruso usa admin_set_role: FALHOU|'; exception when others then o := o || '01 intruso não usa admin_set_role: ok|'; end;
    begin insert into public.profiles (user_id, role) values (x, 'coach'); o := o || '02 intruso escreve profiles: FALHOU|'; exception when others then o := o || '02 intruso não escreve profiles: ok|'; end;
    perform public.ensure_profile('Intruso');
    select role into code from public.profiles where user_id = x; o := o || '03 ensure_profile não dá estatuto: ' || case when code = 'user' then 'ok' else 'FALHOU' end || '|';
    -- admin
    perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
    perform public.admin_set_role('t-pt@teste.invalid', 'coach'); o := o || '04 admin promove PT: ok|';
    begin perform public.admin_set_role('t-admin@teste.invalid', 'user'); o := o || '05 admin despromove admin: FALHOU|'; exception when others then o := o || '05 admin não despromove admin: ok|'; end;
    select count(*) into n from public.admin_list() where email like 't-%@teste.invalid'; o := o || '06 admin_list: ' || case when n = 2 then 'ok' else 'FALHOU ' || n end || '|';
    -- aluno grava os seus dados
    perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated')::text, true);
    insert into public.app_data (user_id, data) values (s, '{"habits":[]}'); insert into public.app_backups (user_id, day, data) values (s, current_date, '{"habits":[]}');
    o := o || '07 aluno grava os seus dados: ok|';
    begin insert into public.app_data (user_id, data) values (x, '{"habits":[]}'); o := o || '08 aluno grava dados de outro: FALHOU|'; exception when others then o := o || '08 aluno não grava dados de outro: ok|'; end;
    -- PT antes da ligação
    perform set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
    select (public.ensure_profile('PT teste')).coach_code into code; o := o || '09 PT recebe código: ' || case when length(code) = 8 then 'ok' else 'FALHOU' end || '|';
    select count(*) into n from public.app_data where user_id = s; o := o || '10 PT sem ligação não lê aluno: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    begin insert into public.coach_plans (coach_id, student_id, plan) values (p, s, '{}'); o := o || '11 PT sem ligação escreve plano: FALHOU|'; exception when others then o := o || '11 PT sem ligação não escreve plano: ok|'; end;
    begin insert into public.coach_links (coach_id, student_id) values (p, s); o := o || '12 PT cria ligação sozinho: FALHOU|'; exception when others then o := o || '12 PT não cria ligação sozinho: ok|'; end;
    -- aluno liga-se
    perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated')::text, true);
    begin perform public.join_coach('ZZZZZZZZ'); o := o || '13 código errado: FALHOU|'; exception when others then o := o || '13 código errado recusado: ok|'; end;
    perform public.join_coach(lower(code)); o := o || '14 aluno liga-se com o código: ok|';
    -- PT com ligação
    perform set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
    select count(*) into n from public.app_data where user_id = s; o := o || '15 PT lê dados do aluno: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    select count(*) into n from public.my_students(); o := o || '16 PT vê o aluno na lista: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    insert into public.coach_plans (coach_id, student_id, plan) values (p, s, '{"note":"teste"}');
    update public.coach_plans set plan = '{"note":"teste 2"}' where coach_id = p and student_id = s; o := o || '17 PT escreve e muda o plano: ok|';
    update public.app_data set data = '{"habits":[1]}' where user_id = s; get diagnostics n = row_count; o := o || '18 PT não altera dados do aluno: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    delete from public.app_data where user_id = s; get diagnostics n = row_count; o := o || '19 PT não apaga dados do aluno: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    select count(*) into n from public.app_backups where user_id = s; o := o || '20 PT não lê cópias do aluno: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    begin update public.profiles set role = 'admin' where user_id = p; get diagnostics n = row_count; o := o || '21 PT promove-se a admin: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|'; exception when others then o := o || '21 PT não se promove a admin: ok|'; end;
    -- intruso
    perform set_config('request.jwt.claims', json_build_object('sub', x, 'role', 'authenticated')::text, true);
    select count(*) into n from public.app_data where user_id <> x; o := o || '22 intruso não lê dados de outros: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    select count(*) into n from public.coach_plans; o := o || '23 intruso não lê planos: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    select count(*) into n from public.profiles where user_id <> x; o := o || '24 intruso não lê perfis de outros: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    select count(*) into n from public.my_students(); o := o || '25 intruso sem alunos: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    begin perform public.admin_list(); o := o || '26 intruso usa admin_list: FALHOU|'; exception when others then o := o || '26 intruso não usa admin_list: ok|'; end;
    delete from public.coach_links where student_id = s; get diagnostics n = row_count; o := o || '27 intruso não apaga ligações: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    -- aluno lê o plano e termina a ligação
    perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated')::text, true);
    select count(*) into n from public.coach_plans where student_id = s; o := o || '28 aluno lê o plano: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    begin update public.coach_plans set plan = '{}' where student_id = s; get diagnostics n = row_count; o := o || '29 aluno não muda o plano: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|'; exception when others then o := o || '29 aluno não muda o plano: ok|'; end;
    select count(*) into n from public.my_coaches(); o := o || '30 aluno vê o PT: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    delete from public.coach_links where student_id = s; get diagnostics n = row_count; o := o || '31 aluno termina a ligação: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    perform set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
    select count(*) into n from public.app_data where user_id = s; o := o || '32 PT perde o acesso: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    -- alimentos da comunidade (28-11-2026)
    perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated')::text, true);
    perform public.share_food('{"src":"off","ext":"5600000000001","name":"Teste iogurte","unit":125,"v":[60,4,7,1.5,0]}'::jsonb);
    select count(*) into n from public.foods_shared where k = 'off:5600000000001'; o := o || '35 aluno partilha alimento: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    perform set_config('request.jwt.claims', json_build_object('sub', x, 'role', 'authenticated')::text, true);
    select count(*) into n from public.foods_shared where k = 'off:5600000000001'; o := o || '36 outra conta lê o alimento: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    perform public.share_food('{"src":"off","ext":"5600000000001","name":"NOME ESTRAGADO","v":[999,0,0,0,0]}'::jsonb);
    select count(*) into n from public.foods_shared where k = 'off:5600000000001' and name = 'Teste iogurte' and uses = 2 and (v->>0)::numeric = 60;
    o := o || '37 outra conta não estraga o alimento (só conta o uso): ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    begin insert into public.foods_shared (k, name, name_n, src, v) values ('off:1', 'x', 'x', 'off', '[1,1,1,1,1]'); o := o || '38 escreve direto na tabela: FALHOU|'; exception when others then o := o || '38 não escreve direto na tabela: ok|'; end;
    delete from public.foods_shared where k = 'off:5600000000001'; get diagnostics n = row_count; o := o || '39 outra conta não apaga: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    begin perform public.share_food('{"src":"user","name":"Mau","v":[5000,0,0,0,0]}'::jsonb); o := o || '40 valores impossíveis: FALHOU|'; exception when others then o := o || '40 valores impossíveis recusados: ok|'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated')::text, true);
    delete from public.foods_shared where k = 'off:5600000000001'; get diagnostics n = row_count; o := o || '41 quem criou apaga: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    perform public.share_food('{"src":"usda","ext":"123","name":"Teste arroz","v":[130,2.7,28,0.3,0.4]}'::jsonb);
    -- confiança automática (29-11-2026, 3.ª versão): todos aparecem; ✓ automático ou por confirmação; 2 reportes escondem
    perform public.share_food('{"src":"user","name":"Teste bolo caseiro","v":[350,6,50,14,2]}'::jsonb);
    perform public.share_food('{"src":"off","ext":"5600000000002","name":"Teste rótulo errado","v":[900,1,1,1,0]}'::jsonb);
    perform public.share_food('{"src":"user","name":"Teste barra","barcode":"5600000000003","v":[400,20,40,18,3]}'::jsonb);
    select count(*) into n from public.foods_shared where name like 'Teste %'; o := o || '44 quem cria vê os seus: ' || case when n = 4 then 'ok' else 'FALHOU ' || n end || '|';
    perform public.confirm_food((select id from public.foods_shared where name = 'Teste bolo caseiro'));
    select count(*) into n from public.foods_shared where name = 'Teste bolo caseiro' and not verified; o := o || '51 quem criou não confirma o seu: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    perform public.report_food((select id from public.foods_shared where name = 'Teste bolo caseiro'));
    select count(*) into n from public.foods_shared where name = 'Teste bolo caseiro' and reports = 0; o := o || '52 quem criou não reporta o seu: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    perform set_config('request.jwt.claims', json_build_object('sub', x, 'role', 'authenticated')::text, true);
    select count(*) into n from public.foods_shared where name = 'Teste bolo caseiro' and not verified; o := o || '45 criado à mão aparece a outros como por confirmar: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    select count(*) into n from public.foods_shared where name = 'Teste rótulo errado' and not verified; o := o || '46 rótulo com calorias impossíveis aparece sem ✓: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    select count(*) into n from public.foods_shared where name = 'Teste arroz' and verified; o := o || '47 USDA aparece a todos com ✓: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    select count(*) into n from public.foods_shared where name = 'Teste barra' and verified; o := o || '53 criado à mão com código de barras e calorias certas tem ✓ logo: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    begin perform public.admin_food((select id from public.foods_shared where name = 'Teste arroz'), true); o := o || '48 conta normal usa admin_food: FALHOU|'; exception when others then o := o || '48 conta normal não usa admin_food: ok|'; end;
    perform public.confirm_food((select id from public.foods_shared where name = 'Teste bolo caseiro'));
    perform public.confirm_food((select id from public.foods_shared where name = 'Teste bolo caseiro'));
    select count(*) into n from public.foods_shared where name = 'Teste bolo caseiro' and verified and cardinality(confirmed_by) = 1; o := o || '54 outra conta confirma (uma só vez) e fica ✓: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    perform public.confirm_food((select id from public.foods_shared where name = 'Teste rótulo errado'));
    select count(*) into n from public.foods_shared where name = 'Teste rótulo errado' and not verified; o := o || '55 Open Food Facts estranho precisa de 2 confirmações: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    perform public.report_food((select id from public.foods_shared where name = 'Teste arroz'));
    perform public.report_food((select id from public.foods_shared where name = 'Teste arroz'));
    select count(*) into n from public.foods_shared where name = 'Teste arroz' and not verified and reports = 1; o := o || '49 1 reporte tira o ✓ mas não esconde (e não conta 2×): ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    perform set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated')::text, true);
    perform public.report_food((select id from public.foods_shared where name = 'Teste arroz'));
    perform set_config('request.jwt.claims', json_build_object('sub', x, 'role', 'authenticated')::text, true);
    select count(*) into n from public.foods_shared where name = 'Teste arroz'; o := o || '56 2 reportes de contas diferentes escondem: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated')::text, true);
    select count(*) into n from public.foods_shared where name = 'Teste arroz'; o := o || '57 quem criou continua a ver o escondido: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
    perform public.admin_food((select id from public.foods_shared where name = 'Teste arroz'), true);
    perform public.admin_food((select id from public.foods_shared where name = 'Teste rótulo errado'), false);
    perform set_config('request.jwt.claims', json_build_object('sub', x, 'role', 'authenticated')::text, true);
    select count(*) into n from public.foods_shared where name = 'Teste arroz' and verified; o := o || '50 admin volta a mostrar com ✓: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    select count(*) into n from public.foods_shared where name = 'Teste rótulo errado'; o := o || '58 escondido pelo admin não aparece: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    begin update public.foods_shared set verified = true where name = 'Teste rótulo errado'; get diagnostics n = row_count; o := o || '59 não se dá ✓ direto na tabela: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|'; exception when others then o := o || '59 não se dá ✓ direto na tabela: ok|'; end;
    begin perform public.share_food('{"src":"off","ext":"5600000000004","name":"Teste vazio","v":[0,0,0,0,0]}'::jsonb); o := o || '60 alimento sem valores: FALHOU|'; exception when others then o := o || '60 alimento sem valores recusado: ok|'; end;
    -- reportes de problemas (30-11-2026)
    perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated')::text, true);
    perform public.send_feedback('bug', 'Teste: o botão não funciona', '{"v":"teste"}'::jsonb); o := o || '61 conta envia reporte: ok|';
    begin perform public.send_feedback('bug', '   ', '{}'::jsonb); o := o || '62 reporte vazio: FALHOU|'; exception when others then o := o || '62 reporte vazio recusado: ok|'; end;
    begin insert into public.app_feedback (user_id, msg) values (s, 'direto'); o := o || '63 escrever direto na tabela: FALHOU|'; exception when others then o := o || '63 não se escreve direto na tabela: ok|'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', x, 'role', 'authenticated')::text, true);
    select count(*) into n from public.app_feedback where msg like 'Teste: %'; o := o || '64 outra conta não lê o reporte: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    begin perform public.admin_feedback((select max(id) from public.app_feedback), 'delete'); o := o || '65 conta normal usa admin_feedback: FALHOU|'; exception when others then o := o || '65 conta normal não usa admin_feedback: ok|'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
    select count(*) into n from public.app_feedback where msg like 'Teste: %' and user_id = s; o := o || '66 admin lê o reporte: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    perform public.admin_feedback((select id from public.app_feedback where msg like 'Teste: %' and user_id = s), 'done');
    select count(*) into n from public.app_feedback where msg like 'Teste: %' and status = 'done'; o := o || '67 admin marca como resolvido: ' || case when n = 1 then 'ok' else 'FALHOU' end || '|';
    -- apagar a própria conta (30-11-2026)
    perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
    begin perform public.delete_my_account(); o := o || '70 admin apaga a própria conta: FALHOU|'; exception when others then o := o || '70 admin não se apaga por engano: ok|'; end;
    perform set_config('request.jwt.claims', json_build_object('sub', x, 'role', 'authenticated')::text, true);
    perform public.delete_my_account();
    perform set_config('role', 'postgres', true);
    select count(*) into n from auth.users where id = x; o := o || '71 conta apaga-se a si própria: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    select count(*) into n from auth.users where id in (a, p, s); o := o || '72 as outras contas ficam: ' || case when n = 3 then 'ok' else 'FALHOU ' || n end || '|';
    select count(*) into n from public.app_data where user_id = s; o := o || '73 dados das outras contas ficam: ' || case when n = 1 then 'ok' else 'FALHOU ' || n end || '|';
    perform set_config('role', 'authenticated', true);
    perform set_config('request.jwt.claims', json_build_object('sub', s, 'role', 'authenticated')::text, true);
    perform public.delete_my_account();
    perform set_config('role', 'postgres', true);
    select count(*) into n from public.app_data where user_id = s; o := o || '74 ao apagar, os dados vão junto: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    select count(*) into n from public.app_backups where user_id = s; o := o || '75 e as cópias na nuvem também: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    select count(*) into n from public.coach_links where student_id = s; o := o || '76 e as ligações ao PT: ' || case when n = 0 then 'ok' else 'FALHOU' end || '|';
    perform set_config('role', 'authenticated', true);
    perform set_config('role', 'anon', true); perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    begin select count(*) into n from public.app_data; o := o || '33 anónimo lê app_data: ' || case when n = 0 then 'ok (0 linhas)' else 'FALHOU' end || '|'; exception when others then o := o || '33 anónimo bloqueado: ok|'; end;
    begin perform public.join_coach(code); o := o || '34 anónimo usa funções: FALHOU|'; exception when others then o := o || '34 anónimo não usa funções: ok|'; end;
    begin select count(*) into n from public.foods_shared; o := o || '42 anónimo lê alimentos: ' || case when n = 0 then 'ok (0 linhas)' else 'FALHOU' end || '|'; exception when others then o := o || '42 anónimo não lê alimentos: ok|'; end;
    begin perform public.share_food('{"src":"user","name":"Anon","v":[1,1,1,1,1]}'::jsonb); o := o || '43 anónimo partilha: FALHOU|'; exception when others then o := o || '43 anónimo não partilha: ok|'; end;
    begin perform public.send_feedback('bug', 'Anon', '{}'::jsonb); o := o || '68 anónimo envia reporte: FALHOU|'; exception when others then o := o || '68 anónimo não envia reporte: ok|'; end;
    begin select count(*) into n from public.app_feedback; o := o || '69 anónimo lê reportes: ' || case when n = 0 then 'ok (0 linhas)' else 'FALHOU' end || '|'; exception when others then o := o || '69 anónimo não lê reportes: ok|'; end;
    begin perform public.delete_my_account(); o := o || '77 anónimo apaga contas: FALHOU|'; exception when others then o := o || '77 anónimo não apaga contas: ok|'; end;
    raise exception 'FIM_DO_TESTE';
  exception when others then
    if sqlerrm <> 'FIM_DO_TESTE' then o := o || 'ERRO: ' || sqlerrm || '|'; end if;
  end;
  insert into t_out select ord, v from unnest(string_to_array(trim(trailing '|' from o), '|')) with ordinality as z(v, ord);
end $$;
select result from t_out order by n;
-- resumo (a tabela acima tem as 77 linhas; aqui só o total e o que falhou)
select count(*) filter (where result not like '%FALHOU%' and result not like 'ERRO%') as ok, count(*) as total,
  coalesce(string_agg(result, ' | ') filter (where result like '%FALHOU%' or result like 'ERRO%'), 'nenhuma falha') as falhas from t_out;
