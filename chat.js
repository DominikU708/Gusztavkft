import{sb,esc,$}from'./db.js';
const FAQ=[[/ár|költ|mennyi|csomag/i,'Az árak tájékoztató jellegűek, a pontos összeg a faltól, mintától, festéktől, mérettől és előkészítéstől függ. Nézd meg az Ártáblát, vagy kérj ajánlatot!'],[/quest|vr|szemüveg|folyamat|hogyan/i,'A mintát Meta Quest 3-mal a falra illesztjük mixed realityben, jóváhagyod, majd a valós falon kifestjük.'],[/nyitva|mikor|hívhat|telefon/i,'A nyitvatartást a Kapcsolat szekcióban találod.'],[/minta|dekor/i,'Mintákat a Referenciák és az Elkészült projektek között nézhetsz.']];
let ticket=null,asked=false;
const add=(t,v)=>{const d=document.createElement('div');d.className='m'+(v?' v':'');d.textContent=t;$('#chatLog').append(d);d.scrollIntoView()};
const save=async(sender,body)=>{if(ticket)await sb.from('ticket_messages').insert({ticket_id:ticket,sender,body})};
async function handoff(text){
const name=prompt('Neved?')||'Vendég',contact=prompt('Telefon vagy e-mail, ahol elérünk?')||'';
const{data}=await sb.from('tickets').insert({name,contact,subject:text.slice(0,80)}).select('id').single();
ticket=data?.id;await save('visitor',text);add('Továbbítottam a kérdésed Gusztiéknak, a megadott elérhetőségen válaszolnak.')}
export function initChat(){
$('#chatBtn').onclick=()=>{const h=$('#chat').hidden=!$('#chat').hidden;if(!h&&!$('#chatLog').children.length)add('Szia! Kérdezz árról, a Quest 3 folyamatról, nyitvatartásról vagy mintákról.')};
$('#chatX').onclick=()=>$('#chat').hidden=true;
$('#chatForm').onsubmit=async e=>{e.preventDefault();const t=$('#chatIn').value.trim();if(!t)return;$('#chatIn').value='';add(t,1);
if(ticket){await save('visitor',t);return add('Kollégánk megkapta az üzenetet.')}
const hit=FAQ.find(f=>f[0].test(t));
if(hit)add(hit[1]);else{add('Ebben emberi segítség kell, kapcsolom a munkatársat.');await handoff(t)}}}
