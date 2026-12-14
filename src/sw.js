// Cache para abrir depressa e funcionar sem internet. Aumenta VERSION sempre que mudares ficheiros em src/ (o npm run check avisa).
// Desde a appgym-v28: cada versão guarda TODOS os ficheiros da app de uma vez (install) e serve-os da cache.
//  - abre logo, mesmo com rede fraca no ginásio, e funciona offline desde a primeira vez;
//  - nunca mistura ficheiros de versões diferentes (a cache de uma versão é completa e atómica);
//  - a versão nova descarrega-se em segundo plano; quando fica pronta a página recarrega sozinha (fim do index.html).
// Em localhost (npm run dev / test:cloud / APK) continua «rede primeiro», para os testes verem sempre o código acabado de mudar.
const VERSION='appgym-v103',
JS=['00-core','01-i18n','02-theme','03-exercises','03b-exercises-more','04-state-storage','05-helpers','06-actions','07-timer-picker','08-views-today-habits','09-views-workout','10-settings','11-icons-ui','12-nutrients-data','13a-fastfood-data','13b-gelados-data','13-foods-data','14-nutrition-logic','15-nutrition-view','16-barcode','17-profile','18-extras','19-online-foods','19b-usda-rank','20-cloud','21-food-add','22-coach','23-body','24-more','25-shared-foods','26-food-search','27-swipe','28-cardio','29-feedback','30-account','31-meal-cards','32-workout-bar','33-food-fav','34-share-routine','35-ex-lib','36-hist','37-remind','38-set-prs','39-viewport','40-finish','41-food-edit','42-quick-cardio','43-food-tags','44-password','45-polish','46-routine-sync','47-live','48-food-portions','49-clear-input','50-kcal-cal','51-reorder','52-profile-org','53-overlay-lock','54-caffeine','55-ncards','56-swap-ex','57-set-check','99-main'],
FILES=['./','index.html','style.css','manifest.webmanifest','config.js','vendor/supabase.js','vendor/zxing.min.js','icons/icon.svg','icons/icon-192.png','icons/icon-512.png',...JS.map(f=>'js/'+f+'.js')],
DEV=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const net=q=>fetch(new Request(q.url,{cache:'no-cache'})).then(r=>{if(r.ok){const c=r.clone();caches.open(VERSION).then(x=>x.put(q.url,c))}return r});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
if(DEV)return e.respondWith(net(q).catch(()=>caches.match(q.url,{ignoreSearch:true})));
// página (abrir a app, com ou sem ?parâmetros do link do email): a index.html desta versão
const nav=q.mode==='navigate',key=nav?new URL('index.html',self.registration.scope).href:q.url;
e.respondWith(caches.open(VERSION).then(c=>c.match(key,{ignoreSearch:true})).then(r=>r||net(q).catch(()=>caches.match(key,{ignoreSearch:true}).then(r=>r||Response.error()))))});
// Lembretes (03-12-2026): o servidor envia {title, body, tag}; ao tocar abre a app.
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data&&e.data.text()}}
// Fim do descanso (tag 'wk', 06-12-2026): o iPhone nem sempre substitui a notificação com a mesma tag, por isso fecha a anterior
// antes (nunca ficam duas). Volta a tocar/vibrar (renotify) mesmo que substitua.
const tg=d.tag||'appgym';e.waitUntil(Promise.resolve().then(()=>self.registration.getNotifications({tag:tg})).catch(()=>[]).then(l=>{if(tg=='wk')l.forEach(n=>n.close())})
.then(()=>self.registration.showNotification(d.title||'App Gym',{body:d.body||'',tag:tg,renotify:tg=='wk',silent:false,icon:'icons/icon-192.png',badge:'icons/icon-192.png',data:{url:d.url||'./'}})))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(w=>w.url.startsWith(self.registration.scope));return c?c.focus():self.clients.openWindow(self.registration.scope)}))});
