import{sb,esc,$,upload}from'./db.js';
import{THEMES}from'./config.js';
import{applyTheme}from'./theme.js';
const SECS={
refs:{l:'Referenciák',t:'references',p:'content',f:[['title','Cím'],['description','Leírás','area'],['before_url','Előtte kép','file'],['after_url','Utána kép','file']]},
vids:{l:'Videók',t:'videos',p:'content',f:[['title','Cím'],['description','Leírás','area'],['url','Videó','file']]},
done:{l:'Elkészült projektek',t:'completed_projects',p:'content',f:[['room','Helyiség'],['pattern','Minta'],['description','Leírás','area'],['image_url','Kép','file']]},
price:{l:'Ártábla',t:'pricing_items',p:'content',f:[['name','Csomag'],['price_text','Ár (szöveg)'],['description','Leírás','area'],['highlight','Kiemelt','check'],['sort','Sorrend','num']]},
promo:{l:'Akciók',t:'promotions',p:'promotions',f:[['title','Cím'],['description','Leírás','area'],['active','Aktív','check']]}};
const PERMS={content:'Tartalom',promotions:'Akciók',themes:'Témák',tickets:'Ticketek',inquiries:'Ajánlatkérések',users:'Felhasználók'};
let me,can;
const field=([n,l,t],v)=>t==='area'?`<label>${l}<textarea name="${n}" rows="3">${esc(v)}</textarea></label>`:t==='file'?`<label>${l}<input type="file" name="${n}"></label>`:t==='check'?`<label><input type="checkbox" name="${n}" ${v?'checked':''} style="width:auto"> ${l}</label>`:`<label>${l}<input name="${n}" ${t==='num'?'type="number"':''} value="${esc(v)}"></label>`;
async function formData(form,fields){const o={};for(const[n,,t]of fields){const el=form.elements[n];if(t==='file'){if(el.files[0])o[n]=await upload(el.files[0])}else if(t==='check')o[n]=el.checked;else if(t==='num')o[n]=+el.value||0;else o[n]=el.value}return o}
async function crud(k,box){const s=SECS[k],{data=[]}=await sb.from(s.t).select('*').order('id',{ascending:false});
box.innerHTML=`<form class="form card">${s.f.map(f=>field(f,'')).join('')}<button class="btn">Mentés</button></form><div class="tbl"><table>${data.map(r=>`<tr><td>${esc(r[s.f[0][0]])}</td>${s.t==='promotions'?`<td><button class="btn sm" data-t="${r.id}">${r.active?'Kikapcs':'Bekapcs'}</button></td>`:''}<td><button class="btn sm red" data-d="${r.id}">Törlés</button></td></tr>`).join('')}</table></div>`;
box.querySelector('form').onsubmit=async e=>{e.preventDefault();const{error}=await sb.from(s.t).insert(await formData(e.target,s.f));error?alert(error.message):crud(k,box)};
box.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.d&&confirm('Biztosan törlöd?'))await sb.from(s.t).delete().eq('id',b.dataset.d);if(b.dataset.t)await sb.from(s.t).update({active:b.textContent==='Bekapcs'}).eq('id',b.dataset.t);crud(k,box)}}
async function settings(box,key,fields){const{data}=await sb.from('site_settings').select('value').eq('key',key).maybeSingle(),v=data?.value||{};
box.innerHTML=`<form class="form card">${fields.map(f=>field(f,v[f[0]])).join('')}<button class="btn">Mentés</button></form>`;
box.querySelector('form').onsubmit=async e=>{e.preventDefault();const o=await formData(e.target,fields);const{error}=await sb.from('site_settings').upsert({key,value:o});alert(error?error.message:'Mentve')}}
function themes(box){box.innerHTML=`<div class="thm">${Object.entries(THEMES).map(([k,[n,i]])=>`<button class="btn ghost" data-k="${k}">${i} ${n}</button>`).join('')}</div>`;
box.onclick=async e=>{const k=e.target.dataset.k;if(!k)return;const{error}=await sb.from('site_settings').upsert({key:'theme',value:{name:k}});error?alert(error.message):applyTheme(k)}}
async function inquiries(box){const{data=[]}=await sb.from('inquiries_and_orders').select('*').order('id',{ascending:false});
box.innerHTML=`<div class="tbl"><table>${data.map(r=>`<tr><td>${r.kind==='order'?'Rendelés':'Kérdés'}<br><small>${new Date(r.created_at).toLocaleDateString('hu')}</small></td><td><b>${esc(r.name)}</b><br>${esc(r.contact)}<br>${esc(r.location)} ${esc(r.package)}<br>${esc(r.message)}</td><td><select data-s="${r.id}">${['new','in_progress','done'].map(s=>`<option ${s===r.status?'selected':''}>${s}</option>`)}</select></td></tr>`).join('')}</table></div>`;
box.onchange=e=>e.target.dataset.s&&sb.from('inquiries_and_orders').update({status:e.target.value}).eq('id',e.target.dataset.s)}
async function tickets(box,id){if(id){const{data=[]}=await sb.from('ticket_messages').select('*').eq('ticket_id',id).order('id');
box.innerHTML=`<button class="btn ghost sm" id="bk">← Vissza</button><div class="card">${data.map(m=>`<div class="m ${m.sender==='staff'?'v':''}"><small>${m.sender}</small><br>${esc(m.body)}</div>`).join('')}<form class="form"><textarea name="b" rows="3" required></textarea><button class="btn">Válasz</button></form></div>`;
$('#bk',box).onclick=()=>tickets(box);box.querySelector('form').onsubmit=async e=>{e.preventDefault();await sb.from('ticket_messages').insert({ticket_id:id,sender:'staff',body:e.target.b.value});await sb.from('tickets').update({status:'answered'}).eq('id',id);tickets(box,id)};return}
const{data=[]}=await sb.from('tickets').select('*').order('id',{ascending:false});
box.innerHTML=`<div class="tbl"><table>${data.map(t=>`<tr><td><b>${esc(t.name)}</b><br>${esc(t.contact)}</td><td>${esc(t.subject)}</td><td>${t.status}</td><td><button class="btn sm" data-o="${t.id}">Megnyit</button></td></tr>`).join('')}</table></div>`;
box.onclick=e=>e.target.dataset.o&&tickets(box,e.target.dataset.o)}
async function users(box){const[{data:u=[]},{data:p=[]}]=await Promise.all([sb.from('profiles').select('*'),sb.from('permissions').select('*')]);
box.innerHTML=`<p class="note">Az új munkatárs először regisztrál, utána itt állítod be a jogait.</p><div class="tbl"><table>${u.map(x=>`<tr><td>${esc(x.email)}<br><select data-r="${x.id}">${['owner','admin','staff'].map(r=>`<option ${r===x.role?'selected':''}>${r}</option>`)}</select></td><td>${Object.entries(PERMS).map(([k,n])=>`<label><input type="checkbox" style="width:auto" data-u="${x.id}" data-p="${k}" ${p.some(q=>q.user_id===x.id&&q.permission===k)?'checked':''}> ${n}</label>`).join('<br>')}</td></tr>`).join('')}</table></div>`;
box.onchange=async e=>{const d=e.target.dataset;if(d.r)await sb.from('profiles').update({role:e.target.value}).eq('id',d.r);if(d.p)await(e.target.checked?sb.from('permissions').insert({user_id:d.u,permission:d.p}):sb.from('permissions').delete().eq('user_id',d.u).eq('permission',d.p))}}
const BIZ=[['name','Név'],['seat','Székhely'],['tax','Adószám'],['reg','Nyilvántartási / cégjegyzékszám'],['activity','Tevékenységi kör'],['phone','Telefon'],['email','E-mail'],['links','Garancia / tájékoztató linkek']];
const TABS={...Object.fromEntries(Object.entries(SECS).map(([k,s])=>[k,[s.l,s.p,b=>crud(k,b)]])),
hours:['Nyitvatartás','content',b=>settings(b,'hours',[['text','Nyitvatartás','area']])],biz:['Hivatalos adatok','content',b=>settings(b,'business',BIZ)],
theme:['Ünnepi téma','themes',themes],inq:['Ajánlatkérések','inquiries',inquiries],tick:['Ticketek','tickets',tickets],users:['Felhasználók','users',users]};
export async function openAdmin(profile,perms,root){me=profile;can=p=>['owner','admin'].includes(me.role)||perms.includes(p);
const tabs=Object.entries(TABS).filter(([,t])=>can(t[1]));root.hidden=false;
root.innerHTML=`<div class="adm"><div class="row" style="justify-content:space-between"><h2>Admin – ${esc(me.full_name||me.email)}</h2><div class="row"><button class="btn ghost sm" id="home">Weboldal</button><button class="btn red sm" id="out">Kilépés</button></div></div><div class="tabs">${tabs.map(([k,t])=>`<button class="btn ghost sm" data-k="${k}">${t[0]}</button>`).join('')}</div><div id="pane"></div></div>`;
const show=k=>TABS[k][2]($('#pane'));root.querySelector('.tabs').onclick=e=>e.target.dataset.k&&show(e.target.dataset.k);
$('#home').onclick=()=>{root.hidden=true;location.hash='top';location.reload()};$('#out').onclick=async()=>{await sb.auth.signOut();location.hash='top';location.reload()};
if(tabs[0])show(tabs[0][0])}
