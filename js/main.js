import{sb,$}from'./db.js';
import{loadPublic,initForm}from'./public.js';
import{initChat}from'./chat.js';
import{openAdmin}from'./admin.js';
import{openAccount}from'./account.js';
const isStaff=s=>['owner','admin'].includes(s.profile.role)||s.perms.length>0;
const enter=(s,root)=>isStaff(s)?openAdmin(s.profile,s.perms,root):openAccount(s.profile,root);
async function session(){const{data:{session}}=await sb.auth.getSession();if(!session)return null;
const{data:profile}=await sb.from('profiles').select('*').eq('id',session.user.id).single();
const{data:p=[]}=await sb.from('permissions').select('permission').eq('user_id',session.user.id);return profile?{profile,perms:p.map(x=>x.permission)}:null}
function authForm(root){root.hidden=false;let reg=false;const draw=()=>{root.innerHTML=`<div class="adm"><form class="card form" style="max-width:380px;margin:10vh auto"><h2>${reg?'Regisztráció':'Bejelentkezés'}</h2>${reg?'<input name="n" placeholder="Név">':''}<input name="e" type="email" placeholder="E-mail" required><input name="p" type="password" placeholder="Jelszó (min. 6)" required minlength="6"><button class="btn">${reg?'Regisztrálok':'Belépek'}</button><button type="button" class="btn ghost" id="sw">${reg?'Már van fiókom':'Új fiók'}</button>${reg?'':'<button type="button" class="btn ghost" id="fg">Elfelejtett jelszó</button>'}<button type="button" class="btn ghost" id="cl">Vissza</button><p id="am" class="note"></p></form></div>`;
$('#sw').onclick=()=>{reg=!reg;draw()};$('#cl').onclick=()=>{root.hidden=true;location.hash='top'};
const fg=$('#fg');if(fg)fg.onclick=async()=>{const m=root.querySelector('[name=e]').value;if(!m)return $('#am').textContent='Írd be az e-mail címed fent.';
const{error}=await sb.auth.resetPasswordForEmail(m,{redirectTo:location.origin+location.pathname});$('#am').textContent=error?error.message:'Elküldtük a jelszó-visszaállító levelet.'};
root.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=e.target,c={email:f.e.value,password:f.p.value};
const{error}=reg?await sb.auth.signUp({...c,options:{data:{full_name:f.n.value}}}):await sb.auth.signInWithPassword(c);
if(error)return $('#am').textContent=error.message;const s=await session();s?enter(s,root):$('#am').textContent='Ellenőrizd az e-mailed a megerősítéshez.'}};draw()}
function resetForm(root){root.hidden=false;root.innerHTML=`<div class="adm"><form class="card form" style="max-width:380px;margin:10vh auto"><h2>Új jelszó</h2><input name="p" type="password" minlength="6" required placeholder="Új jelszó (min. 6)"><button class="btn">Jelszó mentése</button><p id="am" class="note"></p></form></div>`;
root.querySelector('form').onsubmit=async e=>{e.preventDefault();const{error}=await sb.auth.updateUser({password:e.target.p.value});if(error)return $('#am').textContent=error.message;location.hash='#admin';location.reload()}}
async function route(){if(location.hash!=='#admin')return;const root=$('#adminRoot'),s=await session();s?enter(s,root):authForm(root)}
sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY')resetForm($('#adminRoot'))});
document.addEventListener('click',e=>{const i=e.target.closest('#doneList img');if(!i)return;const o=document.createElement('div');o.className='lb';o.innerHTML=`<img src="${i.src}" alt="">`;o.onclick=()=>o.remove();document.body.append(o)});
$('#burger').onclick=()=>$('#menu').classList.toggle('open');$('#menu').onclick=()=>$('#menu').classList.remove('open');
window.onhashchange=route;initForm();initChat();
try{await loadPublic()}catch(e){console.error(e)}
const s=await session().catch(()=>null);if(s)$('#navAuth').textContent=(isStaff(s)?'Admin':'Fiókom')+' ('+(s.profile.full_name||'én')+')';
$('#loader').classList.add('off');route();
const rm=matchMedia('(prefers-reduced-motion:reduce)').matches,io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.1});
document.querySelectorAll('section h2,.steps li,#refList,#vidList,#doneList,#priceList,#promoList,.split,.legal').forEach(el=>{el.classList.add('rv');rm?el.classList.add('in'):io.observe(el)});
const links=[...document.querySelectorAll('#menu a[href^="#"]')],spy=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+x.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('main section[id]').forEach(s=>spy.observe(s));