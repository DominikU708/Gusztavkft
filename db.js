import{createClient}from'https://esm.sh/@supabase/supabase-js@2';
import{SUPABASE_URL,SUPABASE_ANON_KEY}from'./config.js';
export const sb=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const $=(s,r=document)=>r.querySelector(s);
export async function upload(file){const p=`${Date.now()}-${file.name.replace(/[^\w.-]/g,'_')}`;const{error}=await sb.storage.from('media').upload(p,file);if(error)throw error;return sb.storage.from('media').getPublicUrl(p).data.publicUrl}
