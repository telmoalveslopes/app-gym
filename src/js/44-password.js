// ===== Regras da palavra-passe (06-12-2026, pedido do Telmo depois de um vídeo sobre segurança) =====
// Ao criar conta e ao mudar a palavra-passe: pelo menos 8 caracteres, com letras E números, que não seja das mais usadas
// (12345678, password, benfica123…) nem tenha o nome do email. A regra a sério também tem de estar no Supabase
// (Authentication → Sign In / Providers → Email → Password requirements), senão alguém pode passar por cima da app.
const PWCOM=new Set(['12345678','123456789','1234567890','87654321','11111111','00000000','12341234','11223344','password','password1','password123','passw0rd','qwerty123','qwertyuiop','abc12345','abcd1234','a1b2c3d4','iloveyou','iloveyou1','admin123','welcome1','letmein1','senha123','palavrapasse','portugal1','portugal123','benfica1','benfica123','sporting1','sporting123','fcporto1','porto123','lisboa123','ginasio123','gym12345','fitness1','teste123','test1234','qwerty12','asdf1234','zxcvbnm1','1q2w3e4r','1qaz2wsx','q1w2e3r4']);
function pwBad(pw,em){pw=String(pw||'');if(pw.length<8)return x('pw8');if(!/[a-zA-ZÀ-ÿ]/.test(pw)||!/\d/.test(pw))return x('pw_ld');
const l=pw.toLowerCase();if(PWCOM.has(l)||new Set(l).size<4||/^(0123456789|123456789|abcdefgh|qwertyui)/.test(l))return x('pw_weak');
const u=String(em||'').toLowerCase().split('@')[0].replace(/[^a-z0-9]/g,'');if(u.length>=4&&l.replace(/[^a-z0-9]/g,'').includes(u))return x('pw_em');return ''}
// dica ao escrever: diz o que falta (ou ✓)
function pwHint(v,id){const e=$('#'+(id||'apwh'));if(!e)return;if(!v){e.textContent=x('pw_h8');e.style.color='';return}const b=pwBad(v,($('#aem')||{}).value||(typeof CU!='undefined'&&CU&&CU.email)||'');e.textContent=b?'⚠️ '+b:'✓ '+x('pw_ok');e.style.color=b?'#e5534b':'#2dc58a'}
Object.assign(D,{pw_ld:['Usa letras e números na palavra-passe.','Use letters and numbers in the password.'],pw_weak:['Essa palavra-passe é demasiado fácil de adivinhar. Escolhe outra.','That password is too easy to guess. Pick another.'],pw_em:['Não uses o teu email na palavra-passe.','Do not use your email in the password.'],pw_ok:['Boa palavra-passe','Good password']});
