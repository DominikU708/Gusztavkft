let ctx,on=true;try{on=localStorage.getItem('snd')!=='0'}catch{}
const A=()=>ctx||(ctx=new(window.AudioContext||window.webkitAudioContext)());
const tone=(f,t,d,type='sine',v=.08,to)=>{const c=A(),s=c.currentTime+t,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);
g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.01);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(c.destination);o.start(s);o.stop(s+d+.05)};
const S={tap:()=>tone(520,0,.06,'triangle',.05),pop:()=>tone(300,0,.14,'sine',.09,720),close:()=>tone(620,0,.12,'sine',.07,280),
ok:()=>{tone(660,0,.12,'sine',.08);tone(880,.09,.18,'sine',.08)},err:()=>{tone(220,0,.18,'sawtooth',.05);tone(165,.12,.24,'sawtooth',.05)},
notify:()=>{tone(784,0,.15,'sine',.09);tone(988,.14,.15,'sine',.09);tone(1319,.28,.32,'sine',.09)},login:()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.08,.24,'triangle',.07))};
export const sfx=n=>{if(!on)return;try{if(A().state==='suspended')A().resume();S[n]()}catch{}};
export const sndOn=()=>on;
export const sndToggle=()=>{on=!on;try{localStorage.setItem('snd',on?'1':'0')}catch{}sfx('ok');return on};