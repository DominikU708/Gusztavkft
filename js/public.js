import{sb,esc,$}from'./db.js';
import{applyTheme}from'./theme.js';
const fill=(id,items,fn,empty)=>{$(id).innerHTML=items?.length?items.map(fn).join(''):`<p class="note">${empty}</p>`};
export async function loadPublic(){
const[r,v,c,p,pr,s]=await Promise.all(['references','videos','completed_projects','pricing_items','promotions','site_settings'].map((t,i)=>{let q=sb.from(t).select('*');if(t==='pricing_items')q=q.order('sort');else if(t!=='site_settings')q=q.order('created_at',{ascending:false});return q.then(x=>x.data||[])}));
const st=Object.fromEntries(s.map(x=>[x.key,x.value]));
applyTheme(st.theme?.name);
fill('#refList',r,x=>`<article class="card"><div class="ba"><img src="${esc(x.after_url)}" alt="Utána"><img class="top" src="${esc(x.before_url)}" alt="Előtte"><b class="tag l">Előtte</b><b class="tag r">Utána</b><input type="range" min="0" max="100" value="50" aria-label="Előtte / utána"></div><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p></article>`,'Hamarosan érkeznek a referenciák.');
document.querySelectorAll('.ba input').forEach(i=>i.oninput=()=>i.parentNode.querySelector('.top').style.clipPath=`inset(0 ${100-i.value}% 0 0)`);
fill('#vidList',v,x=>`<article class="card"><video controls preload="metadata" src="${esc(x.url)}"></video><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p></article>`,'Hamarosan érkeznek a videók.');
fill('#doneList',c,x=>`<article class="card">${x.image_url?`<img src="${esc(x.image_url)}" alt="">`:''}<h3>${esc(x.room)}</h3><p class="note">${esc(x.pattern)}</p><p>${esc(x.description)}</p></article>`,'Az első projektek hamarosan.');
fill('#priceList',p,x=>`<article class="card ${x.highlight?'hl':''}"><h3>${esc(x.name)}</h3><div class="price">${esc(x.price_text)}</div><p>${esc(x.description)}</p></article>`,'Az árak hamarosan.');
$('#pkgSel').innerHTML+=p.map(x=>`<option>${esc(x.name)}</option>`).join('');
const act=pr.filter(x=>x.active);$('#promos').hidden=$('#navPromo').hidden=!act.length;
fill('#promoList',act,x=>`<article class="card hl"><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p></article>`,'');
$('#hours').textContent=st.hours?.text||'';
const b=st.business||{},L=[['Név',b.name],['Székhely',b.seat],['Adószám',b.tax],['Nyilvántartási / cégjegyzékszám',b.reg],['Tevékenységi kör',b.activity],['Telefon',b.phone],['E-mail',b.email],['Garancia / tájékoztató',b.links]];
$('#legalList').innerHTML=L.filter(x=>x[1]).map(x=>`<dt>${x[0]}</dt><dd>${esc(x[1])}</dd>`).join('')||'<dd class="note">Az adatok hamarosan megjelennek.</dd>';
$('#foot').innerHTML=`© ${new Date().getFullYear()} ${esc(b.name||'Guszti')} · ${esc(b.tax?'Adószám: '+b.tax:'')} · <a href="#legal">Hivatalos adatok</a>`;
}
export function initForm(){$('#inqForm').onsubmit=async e=>{e.preventDefault();const f=e.target,b=f.querySelector('.btn'),d=Object.fromEntries(new FormData(f)),bot=d.website;delete d.website;b.disabled=true;b.textContent='Küldés…';
const{error}=bot?{}:await sb.from('inquiries_and_orders').insert(d);b.disabled=false;b.textContent='Küldés';$('#inqMsg').textContent=error?'Nem sikerült elküldeni, kérjük próbáld újra.':'Köszönjük, hamarosan jelentkezünk!';if(!error)f.reset()}}