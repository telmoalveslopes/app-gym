// Lembretes por notificação da App Gym (03-12-2026).
// Corre a cada minuto (pg_cron em supabase/reminders.sql). Para cada aparelho em push_subs lê os lembretes da pessoa
// (S.rem, dentro de app_data.data) e envia os que chegaram à hora, na hora local do aparelho (push_subs.tz).
// Cada lembrete só vai uma vez por dia (push_subs.sent). O «Hora de treinar» (k='wk') não vai se já treinou nesse dia.
// As chaves VAPID criam-se aqui na 1.ª vez e ficam na tabela push_vapid (só o servidor lê; ninguém as copia à mão).
// GET ?pk=1 → chave pública (a app precisa dela para ligar as notificações). POST {test:endpoint} → envia um teste.
// Treino em curso (06-12-2026): POST {live:{ep,now?,rest?,in?}} ao sair da app a meio do treino → envia já `now` (tag 'wk')
// e guarda `rest` em push_live para enviar AO SEGUNDO quando o descanso acaba (`in` = ms que faltam, contados no servidor).
// Sem atraso: a função fica à espera (EdgeRuntime.waitUntil) até à hora certa; descansos longos são apanhados pelo cron de
// minuto a minuto quando faltam ≤ 70 s. POST {live_off:ep} ao voltar à app → cancela. Só envia uma vez (apaga a linha ao enviar).
// Publicar: Supabase → Edge Functions → reminders (colar este ficheiro), com «Verify JWT» DESLIGADO (o cron chama sem login).
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2';

const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Content-Type': 'application/json' };
const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: H });

async function keys() {
  let { data } = await sb.from('push_vapid').select('pub,priv').eq('id', 1).maybeSingle();
  if (!data) {
    const k = webpush.generateVAPIDKeys();
    await sb.from('push_vapid').upsert({ id: 1, pub: k.publicKey, priv: k.privateKey }, { onConflict: 'id', ignoreDuplicates: true });
    ({ data } = await sb.from('push_vapid').select('pub,priv').eq('id', 1).single());
  }
  return data!;
}

// dia, minuto do dia e dia da semana (0 = domingo) no fuso do aparelho
function local(tz: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false,
  }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, min: (+p.hour % 24) * 60 + +p.minute, dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday) };
}

async function send(s: any, msg: Record<string, string>) {
  try { await webpush.sendNotification(s.sub, JSON.stringify(msg), { TTL: 3600 }); return 1; }
  catch (e: any) {
    // aparelho que desligou as notificações ou apagou a app: tira-se da lista
    if (e?.statusCode === 404 || e?.statusCode === 410) { await sb.from('push_subs').delete().eq('endpoint', s.endpoint); return -1; }
    console.error('push', e?.statusCode, e?.body); return 0;
  }
}

const T = (v: unknown, n: number) => String(v ?? '').slice(0, n);
const wait = (ms: number) => new Promise((r) => setTimeout(r, Math.max(0, ms)));
const bg = (p: Promise<unknown>) => { try { (globalThis as any).EdgeRuntime.waitUntil(p); } catch { /* local */ } };
// espera até à hora do fim do descanso e envia, se ninguém cancelou nem mudou entretanto (tok)
async function fire(ep: string, tok: string, at: number) {
  await wait(at - Date.now());
  const { data } = await sb.from('push_live').delete().eq('endpoint', ep).eq('tok', tok).select('msg');
  if (!data?.length) return;
  const { data: s } = await sb.from('push_subs').select('*').eq('endpoint', ep).maybeSingle();
  if (s) await send(s, data[0].msg);
}
const MAXW = 130000; // limite de vida da função (150 s no plano grátis), com margem

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: H });
  const k = await keys();
  if (new URL(req.url).searchParams.has('pk')) return J({ pk: k.pub });
  webpush.setVapidDetails('https://telmoalveslopes.github.io/app-gym/', k.pub, k.priv);
  let body: any = {};
  try { body = await req.json(); } catch { /* sem corpo */ }

  if (body?.test) {
    const { data: s } = await sb.from('push_subs').select('*').eq('endpoint', String(body.test)).maybeSingle();
    if (!s) return J({ ok: false, error: 'not found' }, 404);
    const r = await send(s, { title: 'App Gym', body: s.lang === 'en' ? 'Notifications are on ✓' : 'Notificações ligadas ✓', tag: 'test' });
    return J({ ok: r > 0 });
  }

  if (body?.live_off) {
    await sb.from('push_live').delete().eq('endpoint', String(body.live_off));
    return J({ ok: true });
  }
  if (body?.live) {
    const l = body.live, ep = String(l.ep || '');
    const { data: s } = await sb.from('push_subs').select('*').eq('endpoint', ep).maybeSingle();
    if (!s) return J({ ok: false, error: 'not found' }, 404);
    await sb.from('push_live').delete().eq('endpoint', ep);
    const ms = Math.min(+l.in || 0, 30 * 60000);
    if (l.rest && ms > 0) {
      const tok = crypto.randomUUID(), at = Date.now() + ms;
      await sb.from('push_live').insert({ endpoint: ep, at: new Date(at).toISOString(), tok, msg: { title: T(l.rest.title, 80), body: T(l.rest.body, 160), tag: 'wk' } });
      if (ms <= MAXW) bg(fire(ep, tok, at));
    }
    if (l.now) await send(s, { title: T(l.now.title, 80), body: T(l.now.body, 160), tag: 'wk' });
    return J({ ok: true });
  }

  // Varredura completa (só o cron a deve chamar): se o segredo CRON_SECRET existir, exige o cabeçalho x-cron-secret certo.
  // Sem CRON_SECRET definido o comportamento é o de sempre (nada muda até o Telmo o criar; ver supabase/reminders.sql).
  const cs = Deno.env.get('CRON_SECRET');
  if (cs && req.headers.get('x-cron-secret') !== cs) return J({ ok: false, error: 'unauthorized' }, 401);

  // fins de descanso que acabam no próximo minuto (os mais curtos já estão à espera desde o pedido)
  {
    const { data: lv } = await sb.from('push_live').select('endpoint,tok,at').lte('at', new Date(Date.now() + 70000).toISOString());
    for (const r of lv || []) {
      const at = Date.parse(r.at);
      if (Date.now() - at > 120000) await sb.from('push_live').delete().eq('endpoint', r.endpoint).eq('tok', r.tok); // ficou para trás
      else bg(fire(r.endpoint, r.tok, at));
    }
  }

  const { data: subs } = await sb.from('push_subs').select('*');
  if (!subs?.length) return J({ ok: true, sent: 0 });
  const ids = [...new Set(subs.map((s) => s.user_id))];
  const { data: rows } = await sb.from('app_data').select('user_id,data').in('user_id', ids);
  const D = new Map((rows || []).map((r) => [r.user_id, r.data]));
  let n = 0;
  for (const s of subs) {
    const d: any = D.get(s.user_id) || {};
    const rem = (Array.isArray(d.rem) ? d.rem : []).filter((r: any) => r && r.on !== 0 && /^\d\d:\d\d$/.test(r.t || ''));
    if (!rem.length) continue;
    let L; try { L = local(s.tz || 'Europe/Lisbon'); } catch { L = local('Europe/Lisbon'); }
    const sent: Record<string, string> = {}; for (const [a, b] of Object.entries(s.sent || {})) if (b === L.day) sent[a] = b as string;
    let ch = false, gone = false;
    for (const r of rem) {
      const at = +r.t.slice(0, 2) * 60 + +r.t.slice(3, 5);
      if (Array.isArray(r.d) && r.d.length && !r.d.includes(L.dow)) continue;
      if (L.min < at || L.min - at >= 20 || sent[r.id] === L.day) continue; // até 20 min de atraso se o servidor falhar um minuto
      sent[r.id] = L.day; ch = true;
      if (r.k === 'wk' && (d.workouts || []).some((w: any) => w.date === L.day)) continue; // já treinou hoje
      const res = await send(s, { title: r.m || 'App Gym', body: r.b || '', tag: 'r' + r.id });
      if (res < 0) { gone = true; break; }
      n += res;
    }
    if (ch && !gone) await sb.from('push_subs').update({ sent }).eq('endpoint', s.endpoint);
  }
  return J({ ok: true, sent: n });
});
