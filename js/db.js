import{createClient}from'https://esm.sh/@supabase/supabase-js@2';
import{SUPABASE_URL,SUPABASE_ANON_KEY}from'./config.js';
export const sb=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const $=(s,r=document)=>r.querySelector(s);
const shrink=f=>/^image\/(jpeg|png|webp)$/.test(f.type)?new Promise(r=>{const i=new Image();i.onload=()=>{const k=Math.min(1,1600/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);c.toBlob(b=>r(b||f),'image/jpeg',.85)};i.onerror=()=>r(f);i.src=URL.createObjectURL(f)}):Promise.resolve(f);
export async function upload(file){const b=await shrink(file),ext=b!==file?'.jpg':(file.name.match(/\.\w+$/)||[''])[0],p=`${Date.now()}-${file.name.replace(/\.\w+$/,'').replace(/[^\w-]/g,'_')}${ext}`;
const{error}=await sb.storage.from('media').upload(p,b,{contentType:b.type||file.type});if(error)throw error;return sb.storage.from('media').getPublicUrl(p).data.publicUrl}