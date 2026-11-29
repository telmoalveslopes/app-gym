// Supabase falso para testes: "base de dados" em localStorage['MOCKDB'] (sobrevive a recarregar a página).
// Imita as regras de segurança (RLS) de supabase/schema.sql, incluindo PT/alunos:
//  app_data: o próprio lê e escreve; o PT ligado só lê. app_backups: só o próprio.
//  profiles: sem escrita direta (só pelas funções). coach_links: criar só com join_coach; os dois lados veem e apagam.
//  coach_plans: o PT escreve para alunos ligados; o aluno só lê.
// MOCK.setRole('email','coach'|'admin'|'user') faz o papel do SQL Editor do Supabase.
(function(){
const db=()=>{const d=JSON.parse(localStorage.getItem('MOCKDB')||'{"app_data":[],"app_backups":[],"users":{}}');['profiles','coach_links','coach_plans','foods_shared','app_feedback'].forEach(k=>d[k]=d[k]||[]);return d},put=d=>localStorage.setItem('MOCKDB',JSON.stringify(d));
const sess=()=>JSON.parse(localStorage.getItem('MOCKSES')||'null');let cbs=[];const emit=(ev,s)=>cbs.forEach(c=>c(ev,s));
const R=(data,error)=>Promise.resolve(error?{data:null,error:{message:error}}:{data,error:null});
const isCoach=(d,u)=>d.profiles.some(p=>p.user_id===u&&(p.role=='coach'||p.role=='admin')),isAdmin=(d,u)=>d.profiles.some(p=>p.user_id===u&&p.role=='admin');
const linked=(d,c,s)=>isCoach(d,c)&&d.coach_links.some(l=>l.coach_id===c&&l.student_id===s);
const emailOf=(d,id)=>Object.keys(d.users).find(e=>d.users[e].id===id);
// quem pode ver cada linha
const canSee={app_data:(d,u,r)=>r.user_id===u||linked(d,u,r.user_id),app_backups:(d,u,r)=>r.user_id===u,
profiles:(d,u,r)=>r.user_id===u||d.coach_links.some(l=>(l.coach_id===u&&l.student_id===r.user_id)||(l.student_id===u&&l.coach_id===r.user_id)),
coach_links:(d,u,r)=>r.coach_id===u||r.student_id===u,coach_plans:(d,u,r)=>r.coach_id===u||r.student_id===u,foods_shared:(d,u,r)=>!r.hidden||r.created_by===u||isAdmin(d,u),app_feedback:(d,u,r)=>r.user_id===u||isAdmin(d,u)};
const keyOf={app_data:r=>r.user_id,app_backups:r=>r.user_id+'|'+r.day,coach_plans:r=>r.coach_id+'|'+r.student_id};
window.MOCK={fail:false,calls:[],setRole(email,role){const d=db(),u=d.users[email];if(!u)throw 'no user';const p=d.profiles.find(z=>z.user_id===u.id);if(p)p.role=role;else d.profiles.push({user_id:u.id,role,name:null,coach_code:null});put(d)}};
function q(t){const st={t,f:[],inf:[],op:'select',row:null,one:0,maybe:0};const api={
select(){return api},eq(k,v){st.f.push([k,v]);return api},ilike(k,v){st.il=[k,String(v).toLowerCase()];return api},order(k,o){st.ord=[k,o&&o.ascending===false?-1:1];return api},limit(n){st.lim=n;return api},in(k,v){st.inf.push([k,v]);return api},
maybeSingle(){st.maybe=1;return api},single(){st.one=1;return api},
upsert(r){st.op='upsert';st.row=r;return api},delete(){st.op='delete';return api},
then(res,rej){MOCK.calls.push(st.op+':'+t);if(MOCK.fail)return R(null,'network').then(res,rej);
const d=db(),s=sess();if(!s)return R(null,'not authenticated').then(res,rej);const u=s.user.id;d[t]=d[t]||[];const rows=d[t];
const ilk=(x,[k,p])=>{const v=String(x[k]||'').toLowerCase(),parts=p.split('%');let i=0;return parts.every((z,j)=>{if(!z)return true;const at=v.indexOf(z,i);if(at<0||(j==0&&at!==0)||(j==parts.length-1&&at+z.length!==v.length&&parts.length>1))return false;i=at+z.length;return true})}; // ilike simples: '%' = qualquer coisa
const match=x=>st.f.every(([k,v])=>x[k]===v)&&st.inf.every(([k,v])=>v.includes(x[k]))&&(!st.il||ilk(x,st.il));
if(st.op=='upsert'){const r={...st.row};
 const ok=t=='app_data'||t=='app_backups'?r.user_id===u:t=='coach_plans'?r.coach_id===u&&linked(d,u,r.student_id):false;
 if(!ok)return R(null,'new row violates row-level security policy').then(res,rej);
 if(t=='app_data')r.updated_at=new Date(Date.parse(r.updated_at||Date.now())).toISOString().replace('Z','+00:00');
 if(t=='coach_plans')r.updated_at=r.updated_at||new Date().toISOString();
 const k=keyOf[t](r),i=rows.findIndex(x=>keyOf[t](x)===k);if(i>=0)rows[i]={...rows[i],...r};else rows.push(r);put(d);
 return R(st.one?r:[r]).then(res,rej)}
if(st.op=='delete'){if(t!='coach_links'&&t!='coach_plans'&&t!='foods_shared')return R(null,'permission denied').then(res,rej);
 const del=rows.filter(x=>match(x)&&(t=='coach_links'?canSee.coach_links(d,u,x):t=='foods_shared'?x.created_by===u||isAdmin(d,u):x.coach_id===u));d[t]=rows.filter(x=>!del.includes(x));put(d);return R(del).then(res,rej)}
let out=rows.filter(x=>match(x)&&canSee[t](d,u,x));if(st.ord){const [k,o]=st.ord;out=out.slice().sort((a,b)=>(a[k]>b[k]?1:a[k]<b[k]?-1:0)*o)}if(st.lim)out=out.slice(0,st.lim);
if(st.maybe)return R(out[0]||null).then(res,rej);
if(st.one)return (out[0]?R(out[0]):R(null,'no rows')).then(res,rej);
return R(out).then(res,rej)}};return api}
// funções do servidor (as mesmas de supabase/schema.sql)
const fnorm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim();
const RPC={
share_food(d,u,a){const p=a.p||{},n=String(p.name||'').trim().slice(0,120),v=p.v,s=p.src;if(!n)throw 'bad name';if(!['off','usda','user'].includes(s))throw 'bad src';
 if(!Array.isArray(v)||v.length<5||v.length>120||v.some(z=>typeof z!='number'||z<0||z>100000)||v[0]>1000||v[1]>100||v[2]>100||v[3]>100||v[1]+v[2]+v[3]>105)throw 'bad values';if(s!='usda'&&!v[0]&&!v[1]&&!v[2]&&!v[3])throw 'empty values';
 const kok=Math.abs(v[0]-(4*v[1]+4*v[2]+9*v[3]))<=Math.max(40,.2*v[0]),bc=String(p.barcode||'').replace(/\D/g,'').slice(0,20)||null,vok=s=='usda'?true:s=='off'?kok:((kok&&!!bc)||(!!bc&&d.foods_shared.some(o=>o.barcode===bc&&o.src=='off'&&!o.hidden&&Math.abs(o.v[0]-v[0])<=Math.max(15,.1*v[0]))));
 const ext=String(p.ext||'').replace(/\D/g,''),k=s=='user'?'user:'+u+':'+fnorm(n):s+':'+ext;if(s!='user'&&!ext)throw 'bad id';
 const ex=d.foods_shared.find(z=>z.k===k);if(ex){ex.uses++;if(ex.created_by===u){if(ex.src=='user'&&JSON.stringify(ex.v)!==JSON.stringify(v)){ex.verified=kok&&!!(ex.barcode||bc)&&!ex.reports;ex.confirmed_by=[]}ex.name=n;ex.name_n=fnorm(n);ex.v=v}if(!ex.barcode&&p.barcode)ex.barcode=String(p.barcode).replace(/\D/g,'')}
 else{if(d.foods_shared.filter(z=>z.created_by===u).length>=3000)throw 'too many';d.foods_shared.push({id:d.foods_shared.length+1,k,name:n,name_n:fnorm(n),brand:p.brand||null,barcode:bc,src:s,unit:Math.min(2000,Math.max(1,+p.unit||100)),v,uses:1,created_by:u,verified:vok,reports:0,reported_by:[],hidden:false,confirmed_by:[]})}
 put(d);return null},
report_food(d,u,a){const f=d.foods_shared.find(z=>z.id===a.p_id);if(f&&!f.hidden&&f.created_by!==u&&!(f.reported_by||[]).includes(u)){f.reports=(f.reports||0)+1;f.reported_by=(f.reported_by||[]).concat(u);f.verified=false;if(f.reports>=2)f.hidden=true;put(d)}return null},
confirm_food(d,u,a){const f=d.foods_shared.find(z=>z.id===a.p_id),c=f&&(f.confirmed_by||[]);if(f&&!f.hidden&&f.created_by!==u&&!c.includes(u)&&!(f.reported_by||[]).includes(u)){f.confirmed_by=c.concat(u);if(!f.reports&&f.confirmed_by.length>=(f.src=='user'?1:2))f.verified=true;put(d)}return null},
send_feedback(d,u,a){const m=String(a.p_msg||'').trim().slice(0,2000);if(!m)throw 'empty';if(d.app_feedback.filter(z=>z.user_id===u&&Date.now()-Date.parse(z.created_at)<864e5).length>=30)throw 'too many';d.app_feedback.push({id:d.app_feedback.length+1,user_id:u,kind:['bug','idea','other'].includes(a.p_kind)?a.p_kind:'bug',msg:m,info:a.p_info||{},status:'new',created_at:new Date().toISOString()});put(d);return null},
admin_feedback(d,u,a){if(!isAdmin(d,u))throw 'not allowed';if(a.p_status=='delete')d.app_feedback=d.app_feedback.filter(z=>z.id!==a.p_id);else{const r=d.app_feedback.find(z=>z.id===a.p_id);if(r)r.status=a.p_status}put(d);return null},
delete_my_account(d,u){if(isAdmin(d,u))throw 'admin account';const em=Object.keys(d.users).find(k=>d.users[k].id===u);if(em)delete d.users[em];['app_data','app_backups','profiles','app_feedback'].forEach(k=>d[k]=d[k].filter(z=>z.user_id!==u));d.coach_links=d.coach_links.filter(z=>z.coach_id!==u&&z.student_id!==u);d.coach_plans=d.coach_plans.filter(z=>z.coach_id!==u&&z.student_id!==u);d.foods_shared.forEach(z=>{if(z.created_by===u)z.created_by=null});put(d);return null},
admin_food(d,u,a){if(!isAdmin(d,u))throw 'not allowed';const f=d.foods_shared.find(z=>z.id===a.p_id);if(f){f.verified=!!a.p_ok;f.hidden=!a.p_ok;if(a.p_ok){f.reports=0;f.reported_by=[]}put(d)}return null},
ensure_profile(d,u,a){let p=d.profiles.find(z=>z.user_id===u);if(!p){p={user_id:u,role:'user',name:null,coach_code:null};d.profiles.push(p)}const n=(a.p_name||'').trim().slice(0,60);if(n)p.name=n;
 if((p.role=='coach'||p.role=='admin')&&!p.coach_code)p.coach_code=Math.random().toString(16).slice(2,10).toUpperCase().padEnd(8,'0');return p},
join_coach(d,u,a){const c=d.profiles.find(p=>p.coach_code===String(a.p_code||'').trim().toUpperCase()&&(p.role=='coach'||p.role=='admin'));if(!c)throw 'invalid code';if(c.user_id===u)throw 'own code';
 if(!d.profiles.some(p=>p.user_id===u))d.profiles.push({user_id:u,role:'user',name:null,coach_code:null});if(!d.coach_links.some(l=>l.coach_id===c.user_id&&l.student_id===u))d.coach_links.push({coach_id:c.user_id,student_id:u,created_at:new Date().toISOString()});return{coach_id:c.user_id,name:c.name}},
my_students(d,u){if(!isCoach(d,u))return[];return d.coach_links.filter(l=>l.coach_id===u).map(l=>({student_id:l.student_id,name:(d.profiles.find(p=>p.user_id===l.student_id)||{}).name||null,email:emailOf(d,l.student_id),since:l.created_at}))},
my_coaches(d,u){return d.coach_links.filter(l=>l.student_id===u&&isCoach(d,l.coach_id)).map(l=>({coach_id:l.coach_id,name:(d.profiles.find(p=>p.user_id===l.coach_id)||{}).name||null,since:l.created_at}))},
admin_set_role(d,u,a){if(!isAdmin(d,u))throw 'not allowed';if(!['user','coach'].includes(a.p_role))throw 'bad role';const e=Object.keys(d.users).find(k=>k.toLowerCase()===String(a.p_email||'').trim().toLowerCase());if(!e)throw 'no user';const id=d.users[e].id;if(isAdmin(d,id))throw 'is admin';
 const p=d.profiles.find(z=>z.user_id===id);if(p)p.role=a.p_role;else d.profiles.push({user_id:id,role:a.p_role,name:null,coach_code:null});return null},
admin_list(d,u){if(!isAdmin(d,u))throw 'not allowed';return d.profiles.filter(p=>p.role!='user').map(p=>({email:emailOf(d,p.user_id),role:p.role,name:p.name,students:d.coach_links.filter(l=>l.coach_id===p.user_id).length}))}};
window.supabase={createClient(){return{
auth:{onAuthStateChange(cb){cbs.push(cb);setTimeout(()=>cb('INITIAL_SESSION',sess()),0);return{data:{subscription:{unsubscribe(){}}}}},
// código do email (verifyOtp): no teste o código certo é sempre 123456
async verifyOtp({email,token,type}){const d=db(),u=d.users[email];if(!u||String(token)!=='123456')return{data:{},error:{message:'Token has expired or is invalid'}};const s={user:{id:u.id,email}};localStorage.setItem('MOCKSES',JSON.stringify(s));emit(type=='recovery'?'PASSWORD_RECOVERY':'SIGNED_IN',s);if(type=='recovery')emit('SIGNED_IN',s);return{data:{session:s},error:null}},
async signInWithPassword({email,password}){const d=db();const u=d.users[email];if(!u||u.pw!==password)return{data:{},error:{message:'Invalid login credentials'}};const s={user:{id:u.id,email}};localStorage.setItem('MOCKSES',JSON.stringify(s));emit('SIGNED_IN',s);return{data:{session:s},error:null}},
async signUp({email,password}){const d=db();if(d.users[email])return{data:{},error:{message:'User already registered'}};d.users[email]={id:'uid-'+email.replace(/\W/g,''),pw:password};put(d);return{data:{session:null,user:{email}},error:null}},
async signOut(){localStorage.removeItem('MOCKSES');emit('SIGNED_OUT',null);return{error:null}},
async resetPasswordForEmail(){return{error:null}},async updateUser(){return{error:null}}},
from:q,
async rpc(name,args){MOCK.calls.push('rpc:'+name);if(MOCK.fail)return{data:null,error:{message:'network'}};const s=sess();if(!s)return{data:null,error:{message:'not authenticated'}};const f=RPC[name];if(!f)return{data:null,error:{message:'no function'}};
 const d=db();try{const r=f(d,s.user.id,args||{});put(d);return{data:JSON.parse(JSON.stringify(r)),error:null}}catch(e){return{data:null,error:{message:String(e)}}}}}}};
})();
