import {ready,getRefs,getFaqs,getCompany,getCoupons,checkCoupon,sendQuote,auth} from './db.js';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cats={all:'Mind',geo:'Geometrikus minták',decor:'Dekor / Struktúra',kids:'Gyerekszoba / Egyedi grafika'};
const pal=[['#7C5CFF','#2FD4EC'],['#FF7A59','#F2C94C'],['#2E7D5B','#9BE7C4'],['#6B2D5C','#F4A6C0']];
const art=(i,id)=>{const [a,b]=pal[i%4];return `<svg class="th" viewBox="0 0 300 200"><rect width="300" height="200" fill="#E6E5E1"/><path d="M40 200V90a40 40 0 0 1 80 0v110Z" fill="${a}"/><circle cx="190" cy="100" r="46" fill="${b}"/><path d="M240 200l20-120h30l-20 120Z" fill="${a}" opacity=".85"/></svg>`};
let refs=[],cat='all',picked=null;

const note=t=>{const n=$('#note');n.textContent=t;n.classList.add('on')};
if(!ready)note('Supabase nincs beállítva (supabase-config.js), demó adatok látszanak.');

const arch=[75,240,405].map(x=>`<path d="M${x},300V170a60,60 0 0 1 120,0V300Z"/>`).join('');
$('#guide').innerHTML=arch;
$('#done').innerHTML=[75,240,405].map((x,i)=>`<path d="M${x},300V170a60,60 0 0 1 120,0V300Z" fill="${i%2?'#FF7A59':'#2F4BFF'}"/>`).join('');
const set=v=>{$('.top').style.clipPath=`inset(0 ${100-v}% 0 0)`;$('#hd').style.left=v+'%'};
$('#rng').addEventListener('input',e=>set(e.target.value));

const renderRefs=()=>{
 $('#chips').innerHTML=Object.entries(cats).map(([k,v])=>`<button class="chip" data-c="${k}" aria-pressed="${k===cat}">${v}</button>`).join('');
 $('#cards').innerHTML=refs.filter(r=>cat==='all'||r.category===cat).map(r=>{const i=refs.indexOf(r);return `<button class="card glass" data-i="${i}">${r.after_url?`<img class="th" src="${esc(r.after_url)}" alt="">`:art(i)}<div><h3>${esc(r.title)}</h3><p>${esc(r.est_time)}</p></div></button>`}).join('');
 $('#qref').innerHTML='<option value="">Referencia minta (nem kötelező)</option>'+refs.map(r=>`<option value="${r.id}" ${picked===r.id?'selected':''}>${esc(r.title)}</option>`).join('');
};
$('#chips').addEventListener('click',e=>{const c=e.target.closest('[data-c]');if(c){cat=c.dataset.c;renderRefs()}});
$('#cards').addEventListener('click',e=>{const c=e.target.closest('[data-i]');if(!c)return;const r=refs[c.dataset.i];picked=r.id;
 $('#dbody').innerHTML=`${r.after_url?`<img class="th" src="${esc(r.after_url)}" alt="">`:art(+c.dataset.i)}<h2 style="font-size:28px">${esc(r.title)}</h2><p>${esc(r.description)}</p><p><b>Technika:</b> ${esc(r.technique)}<br><b>Becsült idő:</b> ${esc(r.est_time)}</p>`;$('#dlg').showModal()});
$('#dclose').onclick=()=>$('#dlg').close();
$('#dsend').onclick=()=>{$('#dlg').close();renderRefs();$('#ajanlat').scrollIntoView()};

$('#cb').onclick=async()=>{const c=$('#cc').value.trim();if(!c)return;const r=await checkCoupon(c);const m=$('#cm');
 m.className='msg '+(r.ok?'ok':'err');m.textContent=r.ok?`${r.msg} Kedvezmény: ${r.value}${r.type==='percent'?'%':' Ft'}`:r.msg};
$('#qf').addEventListener('submit',async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));f.reference_id=f.reference_id||null;f.coupon_code=f.coupon_code||null;
 const m=$('#qm');try{await sendQuote(f);m.className='msg full ok';m.textContent='Köszönjük, megkaptuk az ajánlatkérést.';e.target.reset();loadMine()}catch(x){m.className='msg full err';m.textContent=x.message}});

const st={new:'Új',in_progress:'Felmérés alatt',done:'Kész',rejected:'Elutasítva'};
let user=null;
const loadMine=async()=>{const box=$('#mine');if(!user||!ready){box.innerHTML='';return}
 const l=await auth.mine();box.innerHTML=l.length?`<h3>Saját ajánlatkéréseim</h3>`+l.map(q=>`<div class="glass promo"><span>${new Date(q.created_at).toLocaleDateString('hu-HU')} ${esc(q.message||'')}</span><span class="status">${st[q.status]||q.status}</span></div>`).join(''):''};
$('#authBtn').onclick=()=>{if(user)auth.out();else if(ready)$('#adlg').showModal();else note('Előbb állítsd be a Supabase kulcsokat.')};
$('#aclose').onclick=()=>$('#adlg').close();
$('#af').addEventListener('submit',async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));const mode=e.submitter.dataset.m;
 const {error}=mode==='up'?await auth.up(f.email,f.password,f.name):await auth.in(f.email,f.password);const m=$('#am');
 if(error){m.className='msg err';m.textContent=error.message}else{m.className='msg ok';m.textContent=mode==='up'?'Ellenőrizd az e-mailedet a megerősítéshez.':'';if(mode==='in')$('#adlg').close()}});
auth.on(u=>{user=u;$('#authBtn').textContent=u?'Kilépés':'Belépés';loadMine()});
$('#burger').onclick=()=>$('#links').classList.toggle('open');
$('#links').onclick=e=>{if(e.target.tagName==='A')$('#links').classList.remove('open')};

(async()=>{
 try{
  const [r,f,c,p]=await Promise.all([getRefs(),getFaqs(),getCompany(),getCoupons()]);
  refs=r;renderRefs();
  $('#faq').innerHTML=f.map(x=>`<details class="glass"><summary>${esc(x.question)}</summary><p>${esc(x.answer)}</p></details>`).join('');
  $('#co').innerHTML=[['Név',c.name],['Székhely',c.seat],['Adószám',c.tax],['Nyilvántartási szám',c.reg],['Tevékenység',c.teaor],['Garancia',c.warranty],['E-mail',c.email],['Telefon',c.phone]].filter(x=>x[1]).map(x=>`<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('');
  if(p.length){$('#akciok').hidden=false;$('#promoBadge').textContent='Akció';$('#promoBadge').classList.add('on');
   $('#promos').innerHTML=p.map(x=>`<div class="glass promo"><span><b>${esc(x.code)}</b> · ${x.value}${x.type==='percent'?'%':' Ft'} kedvezmény${x.valid_until?', érvényes: '+esc(x.valid_until)+'-ig':''}</span><button class="btn g" data-cp="${esc(x.code)}">Másolás</button></div>`).join('')}
 }catch(e){note('Adatbetöltési hiba: '+e.message)}
 $('#pre').classList.add('off');
})();
$('#promos').addEventListener('click',e=>{const c=e.target.dataset.cp;if(c){navigator.clipboard?.writeText(c);$('#cc').value=c}});
