import {sb,ready} from './db.js';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ST=[['new','Új'],['in_progress','Folyamatban'],['done','Kész'],['rejected','Elutasítva']];
const T={
quotes:{t:'quote_requests',l:'Ajánlatkérések',nw:0,ord:'created_at',f:[['name','Név','ro'],['email','E-mail','ro'],['phone','Telefon','ro'],['city','Település','ro'],['room','Helyiség','ro'],['coupon_code','Kupon','ro'],['message','Üzenet','ro'],['status','Státusz','sel',ST],['admin_note','Belső jegyzet','area']]},
refs:{t:'references',l:'Referenciák',ord:'created_at',f:[['title','Cím'],['category','Kategória','sel',[['geo','Geometrikus'],['decor','Dekor / Struktúra'],['kids','Gyerekszoba']]],['description','Leírás','area'],['technique','Technika'],['est_time','Becsült idő'],['before_url','Előtte kép URL'],['after_url','Utána kép URL'],['featured','Kiemelt','ck']]},
coupons:{t:'coupons',l:'Kuponok',ord:'code',f:[['code','Kód'],['type','Típus','sel',[['percent','%'],['fixed','Ft']]],['value','Érték','number'],['valid_until','Érvényes eddig','date'],['usage_limit','Limit','number'],['active','Aktív','ck']]},
faqs:{t:'faqs',l:'GYIK',ord:'position',asc:1,f:[['question','Kérdés'],['answer','Válasz','area'],['position','Sorrend','number']]}};
const CO=[['name','Cégnév'],['seat','Székhely'],['tax','Adószám'],['reg','Nyilvántartási szám'],['teaor','TEÁOR'],['warranty','Garancia'],['email','E-mail'],['phone','Telefon']];
const note=t=>{const n=$('#note');n.textContent=t;n.classList.add('on');setTimeout(()=>n.classList.remove('on'),3000)};
const fld=(f,v)=>{const [k,l,t,o]=f;const a=`data-k="${k}" data-t="${t||'text'}"`;
 if(t==='ro')return `<div><small>${l}</small>${esc(v)||'–'}</div>`;
 if(t==='ck')return `<label class="ck"><input type="checkbox" ${a} ${v?'checked':''}> ${l}</label>`;
 if(t==='sel')return `<div><small>${l}</small><select ${a}>${o.map(x=>`<option value="${x[0]}" ${x[0]===v?'selected':''}>${x[1]}</option>`).join('')}</select></div>`;
 if(t==='area')return `<div><small>${l}</small><textarea rows="3" ${a}>${esc(v)}</textarea></div>`;
 return `<div><small>${l}</small><input type="${t||'text'}" ${a} value="${esc(v)}"></div>`};
const collect=el=>{const o={};el.querySelectorAll('[data-k]').forEach(i=>{let v=i.type==='checkbox'?i.checked:i.value;if(i.dataset.t==='number')v=v===''?null:Number(v);else if(v==='')v=null;o[i.dataset.k]=v});return o};
const run=async(p,msg)=>{const {error}=await p;if(error)note('Hiba: '+error.message);else if(msg)note(msg);return !error};

async function dash(){
 const c=(t,q)=>{let r=sb.from(t).select('*',{count:'exact',head:true});return (q?q(r):r).then(x=>x.count??0)};
 const [a,b,d,e]=await Promise.all([c('quote_requests'),c('quote_requests',r=>r.eq('status','new')),c('coupons',r=>r.eq('active',true)),c('references')]);
 const s=[[a,'Összes ajánlatkérés'],[b,'Új megkeresés'],[d,'Aktív kupon'],[e,'Referencia']];
 $('#view').innerHTML=`<div class="stats">${s.map(x=>`<div class="glass stat"><b>${x[0]}</b>${x[1]}</div>`).join('')}</div>`;
}
async function company(){
 const {data}=await sb.from('site_settings').select('value').eq('key','company').maybeSingle();const v=data?.value||{};
 $('#view').innerHTML=`<div class="glass rc" id="co">${CO.map(f=>fld(f,v[f[0]])).join('')}<button class="btn" id="cs">Mentés</button></div>`;
 $('#cs').onclick=()=>run(sb.from('site_settings').upsert({key:'company',value:collect($('#co'))}),'Mentve');
}
async function list(k){
 const c=T[k];const {data,error}=await sb.from(c.t).select('*').order(c.ord,{ascending:!!c.asc});
 if(error){note('Hiba: '+error.message);return}
 const add=c.nw===0?'':`<details class="glass rc" style="margin-bottom:14px"><summary>+ Új hozzáadása</summary><div id="new" class="rc">${c.f.map(f=>fld(f,f[2]==='ck'?true:'')).join('')}<button class="btn" data-a="add">Hozzáadás</button></div></details>`;
 $('#view').innerHTML=add+`<div class="rows">${data.map(r=>`<div class="glass rc" data-id="${r.id}">${c.f.map(f=>fld(f,r[f[0]])).join('')}<div class="bar2"><button class="btn" data-a="save">Mentés</button><button class="btn d" data-a="del">Törlés</button></div></div>`).join('')||'<p>Nincs adat.</p>'}</div>`;
 $('#view').onclick=async e=>{const a=e.target.dataset.a;if(!a)return;
  if(a==='add'){if(await run(sb.from(c.t).insert(collect($('#new'))),'Hozzáadva'))list(k)}
  else{const card=e.target.closest('[data-id]');
   if(a==='save')run(sb.from(c.t).update(collect(card)).eq('id',card.dataset.id),'Mentve');
   if(a==='del'&&confirm('Biztosan törlöd?')&&await run(sb.from(c.t).delete().eq('id',card.dataset.id),'Törölve'))list(k)}}
}
const tabs=[['dash','Áttekintés',dash],...Object.keys(T).map(k=>[k,T[k].l,()=>list(k)]),['co','Cégadatok',company]];
function show(id){$('#tabs').innerHTML=tabs.map(t=>`<button class="chip" data-t="${t[0]}" aria-pressed="${t[0]===id}">${t[1]}</button>`).join('');tabs.find(t=>t[0]===id)[2]()}
$('#tabs').onclick=e=>{const t=e.target.dataset.t;if(t)show(t)};

async function start(){
 if(!ready){note('Supabase nincs beállítva.');return}
 const {data:{session}}=await sb.auth.getSession();
 if(!session){$('#gate').style.display='grid';return}
 const {data:p}=await sb.from('profiles').select('role').eq('id',session.user.id).maybeSingle();
 if(p?.role!=='admin'){$('#gate').style.display='grid';$('#gm').textContent='Ehhez a fiókhoz nincs admin jogosultság.';return}
 $('#gate').style.display='none';$('#app').hidden=false;show('dash');
}
$('#gb').onclick=async()=>{const {error}=await sb.auth.signInWithPassword({email:$('#ge').value,password:$('#gp').value});if(error)$('#gm').textContent=error.message;else start()};
start();
