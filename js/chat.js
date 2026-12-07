import{sb,$}from'./db.js';
const FAQ=[[/ár|költ|mennyi|csomag/i,'Az árak tájékoztató jellegűek, a pontos összeg a faltól, mintától, festéktől, mérettől és előkészítéstől függ. Nézd meg az Ártáblát, vagy kérj ajánlatot!'],[/quest|vr|szemüveg|folyamat|hogyan/i,'A mintát Meta Quest 3-mal a falra illesztjük mixed realityben, jóváhagyod, majd a valós falon kifestjük.'],[/nyitva|mikor|hívhat|telefon/i,'A nyitvatartást a Kapcsolat szekcióban találod.'],[/minta|dekor/i,'Mintákat a Referenciák és az Elkészült projektek között nézhetsz.']];
let T=null,seen=0,staff=0,step=null,nm='',pend='';
try{T=JSON.parse(localStorage.getItem('gt'))}catch{}
const add=(t,v,s)=>{const d=document.createElement('div');d.className='m'+(v?' v':'');d.textContent=(s?'Munkatárs: ':'')+t;$('#chatLog').append(d);d.scrollIntoView()};
const intro=()=>add('Szia! Kérdezz árról, a Quest 3 folyamatról, nyitvatartásról vagy mintákról.');
async function sync(){if(!T)return;const{data}=await sb.rpc('get_ticket_messages',{p_id:T.id,p_token:T.token});if(!data||data.length===seen)return;
seen=data.length;$('#chatLog').innerHTML='';intro();data.forEach(m=>add(m.body,m.sender==='visitor',m.sender==='staff'));
const n=data.filter(m=>m.sender==='staff').length;if(n>staff&&$('#chat').hidden)$('#chatBtn').classList.add('ping');staff=n}
export function initChat(){
$('#chatBtn').onclick=()=>{const h=$('#chat').hidden=!$('#chat').hidden;$('#chatBtn').classList.remove('ping');if(!h){if(!$('#chatLog').children.length)intro();sync()}};
$('#chatX').onclick=()=>$('#chat').hidden=true;
setInterval(sync,10000);sync();
$('#chatForm').onsubmit=async e=>{e.preventDefault();const t=$('#chatIn').value.trim();if(!t)return;$('#chatIn').value='';add(t,1);
if(step==='name'){nm=t;step='contact';return add('Telefonszám vagy e-mail, ahol elérünk?')}
if(step==='contact'){step=null;const{data,error}=await sb.rpc('create_ticket',{p_name:nm,p_contact:t,p_subject:pend.slice(0,80),p_body:pend});
if(error)return add('Nem sikerült továbbítani, kérjük próbáld újra később.');T={id:data[0].id,token:data[0].token};localStorage.setItem('gt',JSON.stringify(T));
add('Továbbítottam a kérdésed Gusztiéknak. A válasz ide is megérkezik, ha később visszanézel.');return sync()}
if(T){await sb.rpc('add_ticket_message',{p_id:T.id,p_token:T.token,p_body:t});return sync()}
const hit=FAQ.find(f=>f[0].test(t));
if(hit)add(hit[1]);else{pend=t;step='name';add('Erre emberi válasz kell, kapcsolom a munkatársat. Mi a neved?')}}}