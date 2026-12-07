import{sb,esc,$}from'./db.js';
import{loadPublic,initForm}from'./public.js';
import{initChat}from'./chat.js';
import{openAdmin}from'./admin.js';
async function session(){const{data:{session}}=await sb.auth.getSession();if(!session)return null;
const{data:profile}=await sb.from('profiles').select('*').eq('id',session.user.id).single();
const{data:p=[]}=await sb.from('permissions').select('permission').eq('user_id',session.user.id);return profile?{profile,perms:p.map(x=>x.permission)}:null}
function authForm(root){root.hidden=false;let reg=false;const draw=()=>{root.innerHTML=`<div class="adm"><form class="card form" style="max-width:380px;margin:10vh auto"><h2>${reg?'Regisztráció':'Bejelentkezés'}</h2>${reg?'<input name="n" placeholder="Név">':''}<input name="e" type="email" placeholder="E-mail" required><input name="p" type="password" placeholder="Jelszó (min. 6)" required minlength="6"><button class="btn">${reg?'Regisztrálok':'Belépek'}</button><button type="button" class="btn ghost" id="sw">${reg?'Már van fiókom':'Új fiók'}</button><button type="button" class="btn ghost" id="cl">Vissza</button><p id="am" class="note"></p></form></div>`;
$('#sw').onclick=()=>{reg=!reg;draw()};$('#cl').onclick=()=>{root.hidden=true;location.hash='top'};
root.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=e.target,c={email:f.e.value,password:f.p.value};
const{error}=reg?await sb.auth.signUp({...c,options:{data:{full_name:f.n.value}}}):await sb.auth.signInWithPassword(c);
if(error)return $('#am').textContent=error.message;const s=await session();s?openAdmin(s.profile,s.perms,root):$('#am').textContent='Ellenőrizd az e-mailed a megerősítéshez.'}};draw()}
async function route(){if(location.hash!=='#admin')return;const root=$('#adminRoot'),s=await session();s?openAdmin(s.profile,s.perms,root):authForm(root)}
$('#burger').onclick=()=>$('#menu').classList.toggle('open');$('#menu').onclick=()=>$('#menu').classList.remove('open');
window.onhashchange=route;initForm();initChat();
try{await loadPublic()}catch(e){console.error(e)}
const s=await session().catch(()=>null);if(s)$('#navAuth').textContent='Admin ('+(s.profile.full_name||'én')+')';
$('#loader').classList.add('off');route();
