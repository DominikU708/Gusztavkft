import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
import {SUPABASE_URL as U,SUPABASE_ANON_KEY as K} from './supabase-config.js';
export const ready=!U.startsWith('YOUR')&&!K.startsWith('YOUR');
export const sb=ready?createClient(U,K):null;
const demo={
refs:[{id:'1',title:'Ívek a nappaliban',category:'geo',description:'Három ív, két színnel.',technique:'Mixed reality vetítés',est_time:'1 nap'},{id:'2',title:'Körös akcentfal',category:'geo',description:'Átfedő körök.',technique:'Mixed reality vetítés',est_time:'1 nap'},{id:'3',title:'Dekor struktúrafal',category:'decor',description:'Mélyített csíkminta.',technique:'Strukturált festés',est_time:'2 nap'},{id:'4',title:'Gyerekszoba erdő',category:'kids',description:'Egyedi grafika.',technique:'Kézi festés, MR illesztés',est_time:'2 nap'}],
faqs:[{question:'Kell sötétíteni?',answer:'Nem, normál szobafényben is működik.'},{question:'Mennyire pontos?',answer:'Néhány milliméteres illesztés.'}],
company:{name:'Mintafal',seat:'Székhely: kitöltendő',tax:'Adószám: kitöltendő',reg:'Nyilvántartási szám: kitöltendő'}};
const run=async(q,fallback)=>{if(!ready)return fallback;const {data,error}=await q;if(error)throw error;return data};
export const getRefs=()=>run(sb?.from('references').select('*').order('created_at',{ascending:false}),demo.refs);
export const getFaqs=()=>run(sb?.from('faqs').select('*').order('position'),demo.faqs);
export const getCompany=async()=>{const d=await run(sb?.from('site_settings').select('value').eq('key','company').maybeSingle(),{value:demo.company});return d?.value||demo.company};
export const getCoupons=()=>run(sb?.from('coupons').select('code,type,value,valid_until'),[]);
export const checkCoupon=async c=>{if(!ready)return{ok:false,msg:'A Supabase még nincs beállítva.'};const {data,error}=await sb.rpc('validate_coupon',{p_code:c});return error?{ok:false,msg:'Hiba az ellenőrzésnél.'}:data};
export const sendQuote=async q=>{if(!ready)throw new Error('A Supabase még nincs beállítva.');const {data:{user}}=await sb.auth.getUser();const {error}=await sb.from('quote_requests').insert({...q,user_id:user?.id??null});if(error)throw error};
export const auth={
up:(email,password,name)=>sb.auth.signUp({email,password,options:{data:{name}}}),
in:(email,password)=>sb.auth.signInWithPassword({email,password}),
out:()=>sb.auth.signOut(),
on:cb=>sb?.auth.onAuthStateChange((_,s)=>cb(s?.user??null)),
mine:()=>run(sb.from('quote_requests').select('id,status,created_at,message').order('created_at',{ascending:false}),[])};
