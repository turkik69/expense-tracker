"use strict";
const SB_URL="https://vpsoxbvafsmbphuszxnt.supabase.co";
const SB_KEY="sb_publishable_MPCLUT72GUEjpXeV91x0Ow_rPvBAIwT";
const WORKER="https://masroufi-bank.turki-k69.workers.dev";
const VERSION="20270101-1";
const VAPID_PUBLIC="BGsPMFMtajwctzBI3wVw8QYs5CYjWfRlSvvNnhDvV9P9KYs0alsWf_HE1CiSIBCIk3OWd07jQOf73M1S0yVz8YA";
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>Number(n||0).toLocaleString("ar-OM",{minimumFractionDigits:3,maximumFractionDigits:3});
const fmt0=n=>Number(n||0).toLocaleString("ar-OM",{maximumFractionDigits:0});
// الدورة المالية: من يوم ٢٠ إلى يوم ١٩ من الشهر التالي بتوقيت مسقط (طلب تركي ٢٠٢٧-٠١-٠١)
const today=()=>{try{return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Muscat",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())}catch(e){const d=new Date(Date.now()+4*3600*1000);return d.toISOString().slice(0,10)}};
// مفتاح الدورة = شهر بدايتها: ٢٠ ديسمبر–١٩ يناير مفتاحها 2026-12
const monthKey=d=>{const m=String(d).match(/^(\d{4})-(\d{2})-(\d{2})/);if(!m)return String(d).slice(0,7);let y=+m[1],mo=+m[2];if(+m[3]<20){mo--;if(mo===0){mo=12;y--}}return y+"-"+String(mo).padStart(2,"0")};
function fmtDate(d){try{return new Date(d+"T12:00:00").toLocaleDateString("ar-OM",{weekday:"long",day:"numeric",month:"long"})}catch(e){return d}}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3200)}

/* ---------- أيقونات مرسومة ---------- */
const P={
home:'<path d="M4 11.5 12 4l8 7.5"/><path d="M6 9.5V20h4v-5h4v5h4V9.5"/>',
list:'<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1.4" fill="currentColor"/><circle cx="4" cy="12" r="1.4" fill="currentColor"/><circle cx="4" cy="18" r="1.4" fill="currentColor"/>',
chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
wallet:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18"/><circle cx="17" cy="15" r="1.5" fill="currentColor"/>',
gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
cart:'<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2.5 3h3l2.6 12.5a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.2L21.5 7H6"/>',
fuel:'<path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16"/><path d="M3 21h14"/><path d="M15 9h2.5A1.5 1.5 0 0 1 19 10.5V16a2 2 0 0 0 4 0V9.8a2 2 0 0 0-.6-1.4L20 6"/><rect x="8" y="6" width="4" height="4" rx="1"/>',
car:'<path d="M4 16 5.6 9.5A2 2 0 0 1 7.5 8h9a2 2 0 0 1 1.9 1.5L20 16"/><path d="M3 16h18v4h-2.5M3 20h2.5"/><circle cx="7.5" cy="18" r="1.8"/><circle cx="16.5" cy="18" r="1.8"/>',
house:'<path d="M4 11.5 12 4l8 7.5"/><path d="M6 9.5V20h12V9.5"/><rect x="10" y="14" width="4" height="6"/>',
film:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 9h18M3 15h18M8 5v14M16 5v14"/>',
heart:'<path d="M12 20.5S3.5 15 3.5 9A4.6 4.6 0 0 1 12 6.4 4.6 4.6 0 0 1 20.5 9c0 6-8.5 11.5-8.5 11.5Z"/><path d="M6 12h4l1.5-3 2 5L15 12h3"/>',
bag:'<path d="M5 8h14l-1.2 12a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/>',
bill:'<path d="M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21V3Z"/><path d="M9 8h6M9 12h6"/>',
food:'<path d="M6 3v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3M8 3v18"/><path d="M17 3c-1.8 1.6-2.5 4-2.5 6.5 0 2 1 3.5 2.5 3.5v8"/>',
box:'<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5v-9Z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
bolt:'<path d="M13 2.5 4.5 13.5H11L9.5 21.5 19 10h-6.5L13 2.5Z"/>',
drop:'<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3Z"/>',
plane:'<path d="M3 11.5 21 3l-6.5 18-3-7.5L3 11.5Z"/><path d="M11.5 13.5 21 3"/>',
book:'<path d="M5 4a2 2 0 0 1 2-2h13v18H7a2 2 0 0 0-2 2V4Z"/><path d="M5 18a2 2 0 0 1 2-2h13"/>',
gift:'<rect x="4" y="10" width="16" height="4"/><path d="M6 14v7h12v-7M12 10v11"/><path d="M12 10a3 3 0 1 1 3-3c0 2-3 3-3 3ZM12 10a3 3 0 1 0-3-3c0 2 3 3 3 3Z"/>',
shirt:'<path d="M8 4 3 8l3 3 2-1.5V20h8V9.5L18 11l3-3-5-4a4 4 0 0 1-8 0Z"/>',
game:'<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M8 11v4M6 13h4"/><circle cx="16" cy="11.5" r="1.2" fill="currentColor"/><circle cx="18.5" cy="14.5" r="1.2" fill="currentColor"/>',
coin:'<circle cx="12" cy="12" r="9"/><path d="M12 6.5v11M15 8.5c-.7-1-1.8-1.4-3-1.4-1.8 0-3 1-3 2.4 0 3.4 6.2 1.8 6.2 4.6 0 1.5-1.4 2.5-3.2 2.5-1.3 0-2.5-.5-3.2-1.6"/>',
bank:'<path d="M3 9.5 12 4l9 5.5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 20.5h18"/>',
bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15L6 16Z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.8-4.8"/>',
edit:'<path d="M4 20h4.5L20 8.5a2.4 2.4 0 0 0-3.4-3.4L5 16.6 4 20Z"/><path d="m14.5 7 3.4 3.4"/>',
trash:'<path d="M4 7h16M9.5 7V4h5v3M6.5 7l1 13h9l1-13"/><path d="M10 11v6M14 11v6"/>',
check:'<path d="m4.5 12.5 5 5L19.5 6.5"/>',
x:'<path d="M6 6l12 12M18 6 6 18"/>',
apple:'<path d="M12 7c.2-2 1.4-3.6 3.5-4.2.2 2.2-1.2 4-3.5 4.2Z"/><path d="M12 8.5c-1.2-1.3-3-2-4.7-1.4C4.6 8 3.6 11 4.4 14.4c.8 3.6 3 7.1 4.9 7.1 1 0 1.5-.5 2.7-.5s1.7.5 2.7.5c1.9 0 4.1-3.5 4.9-7.1.8-3.4-.2-6.4-2.9-7.3-1.7-.6-3.5.1-4.7 1.4Z"/>',
leaf:'<path d="M5 19C5 11 10 5.5 19.5 4.5 19 14 14 19.5 6.5 19.5"/><path d="M5 19c1-5 4-9 9-12"/>',
coffee:'<path d="M4.5 9h13v6a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5V9Z"/><path d="M17.5 10.5h1.7a2.8 2.8 0 0 1 0 5.6h-1.7"/><path d="M8 3.5c0 1.2-1 1.6-1 2.8M12.5 3.5c0 1.2-1 1.6-1 2.8"/>',
cal:'<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
users:'<circle cx="9" cy="8.5" r="3.5"/><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5"/><circle cx="17" cy="9.5" r="2.8"/><path d="M16.5 15.2c2.6.2 4.2 1.7 4.7 4.3"/>',
tool:'<path d="M14.5 6.5a4.2 4.2 0 0 1 5.6-4L17.6 5l1.4 2.4 2.9-.5a4.2 4.2 0 0 1-5.4 4.4L7 21a2 2 0 0 1-2.8-2.8l9.5-9.5a4.2 4.2 0 0 1 .8-2.2Z"/>',
ball:'<circle cx="12" cy="12" r="9"/><path d="M12 8l3.4 2.5-1.3 4h-4.2l-1.3-4L12 8ZM12 3v5M20.5 9.5l-5.1 1M17 19l-2.9-4.5M7 19l2.9-4.5M3.5 9.5l5.1 1"/>',
download:'<path d="M12 4v11M7 10.5 12 15.5l5-5"/><path d="M4 19.5h16"/>',
logout:'<path d="M14 4h-7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7"/><path d="M10 12h11M17.5 8 21 12l-3.5 4"/>',
shield:'<path d="M12 3l7.5 3v6c0 4.5-3.2 7.6-7.5 9-4.3-1.4-7.5-4.5-7.5-9V6L12 3Z"/><path d="m9 11.8 2.2 2.2L15.5 9.5"/>',
msg:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9a2.5 2.5 0 0 1-2.5 2.5H9l-5 4v-15.5Z"/><path d="M8 8h8M8 11.5h5"/>',
spark:'<path d="M12 3l1.8 5.7L19.5 10l-5.7 1.8L12 17.5l-1.8-5.7L4.5 10l5.7-1.3L12 3Z"/><path d="M19 16.5l.8 2.2 2.2.8-2.2.8L19 22.5l-.8-2.2-2.2-.8 2.2-.8L19 16.5Z"/>'
};
const icon=(n,sw=1.9)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]||P.box}</svg>`;
const CAT_STYLE=[
[/بقالة|سوبر|راشن|خضار|فواكه/,"cart","#e2f5ea","#159a6c"],
[/مواصلات|وقود|بنزين|سيارة/,"fuel","#fdeee9","#d9634a"],
[/سكن|بيت|إيجار/,"house","#e8eefc","#3b62c4"],
[/ترفيه|سينما|طلعة/,"film","#f3e8fd","#8b46c7"],
[/صحة|دواء|مستشفى/,"heart","#fde8ef","#d13d6e"],
[/تسوق|ملابس/,"bag","#fff3d9","#b9822e"],
[/فواتير|كهرباء|ماء|اتصال|هاتف/,"bill","#e0f2f7","#12809c"],
[/مطاعم|مقاهي|قهوة|أكل/,"food","#fdeee9","#d9634a"],
[/سفر|طيران/,"plane","#e8eefc","#3b62c4"],
[/تعليم|كتب|دراسة/,"book","#e2f5ea","#159a6c"],
[/عائلة|أولاد|هدايا/,"users","#f3e8fd","#8b46c7"],
[/دخل|راتب/,"coin","#e2f5ea","#159a6c"],
[/بنك/,"bank","#e8eefc","#3b62c4"],
[/رياضة|كرة/,"ball","#e2f5ea","#159a6c"]
];
function catStyle(name){for(const[r,i,bg,fg]of CAT_STYLE)if(r.test(name||""))return{i,bg,fg};return{i:"box",bg:"#f1ead9",fg:"#96690f"}}
const tile=(name,sm)=>{const s=catStyle(name);return `<span class="tile${sm?" sm":""}" style="background:${s.bg};color:${s.fg}">${icon(s.i)}</span>`};
const tileIcon=(i,bg,fg,sm)=>`<span class="tile${sm?" sm":""}" style="background:${bg};color:${fg}">${icon(i)}</span>`;

/* ---------- البنوك وشعاراتها ---------- */
const BANKS=[
 {id:"bankmuscat",name:"بنك مسقط",short:"مسقط",group:"بنوك محلية"},
 {id:"oab",name:"بنك عمان العربي",short:"عمان العربي",group:"بنوك محلية"},
 {id:"nbo",name:"البنك الوطني العماني",short:"الوطني",group:"بنوك محلية"},
 {id:"sohar",name:"صحار الدولي",short:"صحار",group:"بنوك محلية"},
 {id:"dhofar",name:"بنك ظفار",short:"ظفار",group:"بنوك محلية"},
 {id:"ahli",name:"البنك الأهلي",short:"الأهلي",group:"بنوك محلية"},
 {id:"housing",name:"بنك الإسكان العماني",short:"الإسكان",group:"بنوك محلية"},
 {id:"development",name:"بنك التنمية",short:"التنمية",group:"بنوك محلية"},
 {id:"oib",name:"بنك الاستثمار العماني",short:"الاستثمار العماني",group:"بنوك محلية"},
 {id:"nizwa",name:"بنك نزوى",short:"نزوى",group:"بنوك إسلامية ونوافذها"},
 {id:"alizz",name:"بنك العز الإسلامي",short:"العز الإسلامي",group:"بنوك إسلامية ونوافذها"},
 {id:"meethaq",name:"ميثاق للصيرفة الإسلامية",short:"ميثاق",group:"بنوك إسلامية ونوافذها"},
 {id:"muzn",name:"مزن للصيرفة الإسلامية",short:"مزن",group:"بنوك إسلامية ونوافذها"},
 {id:"soharislamic",name:"صحار الإسلامي",short:"صحار الإسلامي",group:"بنوك إسلامية ونوافذها"},
 {id:"maisarah",name:"ميسرة للخدمات المصرفية الإسلامية",short:"ميسرة",group:"بنوك إسلامية ونوافذها"},
 {id:"ahliislamic",name:"الأهلي الإسلامي",short:"الأهلي الإسلامي",group:"بنوك إسلامية ونوافذها"},
 {id:"fab",name:"بنك أبوظبي الأول",short:"أبوظبي الأول",group:"فروع بنوك أجنبية"},
 {id:"qnb",name:"بنك قطر الوطني",short:"قطر الوطني",group:"فروع بنوك أجنبية"},
 {id:"mashreq",name:"بنك المشرق",short:"المشرق",group:"فروع بنوك أجنبية"},
 {id:"hsbc",name:"بنك إتش إس بي سي الشرق الأوسط – فرع عُمان",short:"HSBC",group:"فروع بنوك أجنبية"},
 {id:"stanchart",name:"بنك ستاندرد تشارترد",short:"ستاندرد تشارترد",group:"فروع بنوك أجنبية"},
 {id:"gib",name:"بنك الخليج الدولي",short:"الخليج الدولي",group:"فروع بنوك أجنبية"},
 {id:"beirut",name:"بنك بيروت",short:"بيروت",group:"فروع بنوك أجنبية"},
 {id:"sbi",name:"ستيت بنك أوف إنديا",short:"SBI",group:"فروع بنوك أجنبية"},
 {id:"melli",name:"بنك ملي إيران",short:"ملي إيران",group:"فروع بنوك أجنبية"},
 {id:"saderat",name:"بنك صادرات إيران",short:"صادرات إيران",group:"فروع بنوك أجنبية"},
 {id:"cash",name:"نقدي / بدون بنك",short:"نقدي",group:"أخرى"}];
const bankName=id=>(BANKS.find(b=>b.id===id)||{}).name||"";
const bankShort=id=>(BANKS.find(b=>b.id===id)||{}).short||bankName(id);
const bankLogo=id=>(window.BANK_LOGOS||{})[id]||"";
/* البنوك التجارية فقط هي القابلة للاختيار في «بنوكي» (محلية تجارية + إسلامية تجارية ونوافذها).
   بقية البنوك (متخصصة/استثمار/فروع أجنبية) تبقى في BANKS لعرض شعارات عمليات قديمة موسومة بها فقط. */
const COMMERCIAL_BANKS=["bankmuscat","oab","nbo","sohar","dhofar","ahli","nizwa","alizz","meethaq","muzn","soharislamic","maisarah","ahliislamic"];
const isCommercialBank=id=>COMMERCIAL_BANKS.includes(id);
const commercialBanks=()=>COMMERCIAL_BANKS.map(id=>BANKS.find(b=>b.id===id)).filter(Boolean);
/* «بنوكي»: قائمة المستخدم المفضلة — تُحفظ محليًا وفي صف مخفي بحسابه (presets) كخريطة البنوك */
let favBanks=null;try{const f=JSON.parse(localStorage.getItem("masroufi_fav_banks")||"null");if(Array.isArray(f))favBanks=f.filter(isCommercialBank)}catch(e){}
let favBanksRow=null;
const FAV_BANKS_LABEL="__masroufi_fav_banks__";
const favBankList=()=>commercialBanks().filter(b=>(favBanks||[]).includes(b.id));
async function saveFavBanks(){
  try{localStorage.setItem("masroufi_fav_banks",JSON.stringify(favBanks||[]))}catch(e){}
  if(!session)return;
  try{
    const payload={label:FAV_BANKS_LABEL,category:"__bank__",icon:JSON.stringify(favBanks||[]),user_id:userId};
    if(favBanksRow&&favBanksRow.id)await sb("/rest/v1/presets?id=eq."+favBanksRow.id,{method:"PATCH",body:JSON.stringify({icon:payload.icon})});
    else{const r=await sb("/rest/v1/presets",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify(payload)});if(r&&r[0])favBanksRow=r[0]}
  }catch(e){}
}
async function toggleFavBank(id){
  if(!isCommercialBank(id))return;
  favBanks=favBanks||[];
  favBanks=favBanks.includes(id)?favBanks.filter(x=>x!==id):[...favBanks,id];
  await saveFavBanks();
}
/* أول مرة: البنوك التجارية المستعملة فعلًا في عملياته تصبح مفضلة تلقائيًا حتى لا يختفي ما يستعمله؛
   وإن لم يستعمل أي بنك بعد تبقى القائمة فارغة ويُوجَّه لاختيار بنوكه بنفسه — لا زرع صامت. */
function seedFavBanksFromUse(){
  if(favBanks!==null)return false;
  const used=new Set();
  for(const t of txs){const b=txBank(t);if(isCommercialBank(b))used.add(b)}
  for(const b of Object.values(bankMap))if(isCommercialBank(b))used.add(b);
  for(const p of pending){const b=p.bank||detectBank(p.raw||"");if(isCommercialBank(b))used.add(b)}
  favBanks=COMMERCIAL_BANKS.filter(id=>used.has(id));
  return used.size>0;
}
function bankTile(id,sm){
  if(bankLogo(id))return `<span class="tile bank-tile${sm?" sm":""}" title="${esc(bankName(id))}"><img src="${bankLogo(id)}" alt="${esc(bankName(id))}"></span>`;
  if(id==="cash")return tileIcon("wallet","#f1ead9","#96690f",sm);
  return "";
}
/* ---------- السحب النقدي: تحويل من البنك إلى محفظة النقدي، لا مصروف ---------- */
const TRANSFER_CAT="سحب نقدي";
const OWN_CAT="تحويل بين حساباتي";
const isTransfer=t=>!!t&&(t.category===OWN_CAT||(t.type!=="income"&&t.category===TRANSFER_CAT));
function isAtmWithdrawal(text){
  const t=" "+String(text||"").replace(/ـ/g,"").replace(/\s+/g," ")+" ";
  if(/سحب\s*نقدي|سحب\s*من\s*(?:ال)?صراف|صراف\s*(?:آلي|الي)|عملية\s*سحب|تم\s*سحب|سحب\s*مبلغ/i.test(t))return true;
  if(/\bATM\b[^;]{0,60}\b(?:withdraw|withdrawal|withdrawn|wdl|cash)\b/i.test(t))return true;
  if(/\b(?:withdrawal|withdrawn|withdraw)\b[^;]{0,80}\b(?:ATM|cash|a\/c|account)\b/i.test(t))return true;
  if(/cash\s*withdrawal|\bCASH\s*WDL\b|\bATM\s*WDL\b/i.test(t))return true;
  return false;
}
// كشف البنك من صيغة رسالته نفسها (كل بنك له صيغته المميزة) — بلا تخمين عند الغموض
function detectBank(text){
  const rawId=String(text||"").trim().toLowerCase();
  if(["bankmuscat","oab","nbo","sohar","dhofar","ahli","nizwa","alizz","meethaq","muzn","soharislamic","maisarah","ahliislamic"].includes(rawId))return rawId;
  const t=" "+String(text||"").replace(/ـ/g,"").replace(/\s+/g," ")+" ";  // النوافذ الإسلامية وبقية البنوك: بالاسم الصريح في الرسالة فقط، بلا تخمين صيغ
  if(/ميثاق|meethaq/i.test(t))return "meethaq";
  if(/مزن للصيرفة|muzn/i.test(t))return "muzn";
  if(/صحار الإسلامي|sohar islamic/i.test(t))return "soharislamic";
  if(/ميسرة|maisarah/i.test(t))return "maisarah";
  if(/الأهلي الإسلامي|ahli islamic/i.test(t))return "ahliislamic";
  if(/بنك نزوى|bank nizwa/i.test(t))return "nizwa";
  if(/العز الإسلامي|alizz|al izz/i.test(t))return "alizz";
  if(/بنك ظفار|bank ?dhofar/i.test(t))return "dhofar";
  if(/البنك الأهلي|ahli ?bank/i.test(t))return "ahli";
  if(/صحار|sohar|MIN BAL CHRG|\bas (?:TRF|POS|ECOM)\/|account\s+\S+\s+is credited/i.test(t))return "sohar";
  if(/بنك مسقط|bank\s?muscat|OMBMCT|you have (?:sent|received|withdrawn)|is (?:credited|debited) (?:to|from) your a\/c|new available balance|card of a\/c|avl\.?\s*bal|withdrawn from your a\/c/i.test(t))return "bankmuscat";
  if(/البنك الوطني|\bNBO\b|تم خصم\s*OMR|تم إيداع\s*OMR|تم ايداع\s*OMR|رصيدك الآن\s*OMR/i.test(t))return "nbo";
  if(/عمان العربي|oman arab|لحسابكم|من حسابكم|بطاقة الخصم المباشر|شراء\s*(?:إلكتروني|الكتروني|إلكترون|الكترون)/i.test(t))return "oab";
  // كشف جزئي: بعض حروف اسم البنك تكفي (SoharIntl/Sohar.Intl/bankmuscat/مسقط/الوطني/العربي)
  // بعد تجريد المسافات والنقاط وعلامات الترقيم وحالة الأحرف، مع حرّاس ضد النسبة الخاطئة.
  const c=t.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]/g,"");
  if(c.includes("soharislamic")||c.includes("صحارالاسلامي")||c.includes("صحارالإسلامي"))return "soharislamic";
  if(c.includes("ahliislamic")||c.includes("الأهليالاسلامي")||c.includes("الأهليالإسلامي"))return "ahliislamic";
  if(c.includes("sohar")||c.includes("صحار"))return "sohar";
  if(c.includes("omanarab")||c.includes("عمانالعربي")||c.includes("العربي"))return "oab";
  if(c.includes("muscat")||c.includes("مسقط"))return "bankmuscat";
  if((c.includes("nbo")||c.includes("الوطني"))&&!c.includes("قطر"))return "nbo";
  return "";
}
let bankMap={};try{bankMap=JSON.parse(localStorage.getItem("masroufi_tx_banks")||"{}")}catch(e){bankMap={}}
let bankMapRow=null,bankColumnOk=null;
const BANK_MAP_LABEL="__masroufi_bank_map__";
function txBank(t){return (t&&t.bank)||bankMap[String(t&&t.id)]||detectBank((t&&t.note||""))||""}
async function saveBankMap(){
  try{localStorage.setItem("masroufi_tx_banks",JSON.stringify(bankMap))}catch(e){}
  if(!session)return;
  try{
    const payload={label:BANK_MAP_LABEL,category:"__bank__",icon:JSON.stringify(bankMap),user_id:userId};
    if(bankMapRow&&bankMapRow.id)await sb("/rest/v1/presets?id=eq."+bankMapRow.id,{method:"PATCH",body:JSON.stringify({icon:payload.icon})});
    else{const d=await sb("/rest/v1/presets",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify(payload)});if(d&&d[0])bankMapRow=d[0]}
  }catch(e){}
}
async function setTxBank(id,bank){
  if(!id)return;
  if(bank)bankMap[String(id)]=bank;else delete bankMap[String(id)];
  await saveBankMap();
}
// إدخال/تعديل عملية مع بنكها: عمود bank إن وُجد، وإلا خريطة محفوظة في الحساب
async function insertTx(row,bank){
  let data;
  if(bank&&bankColumnOk!==false){
    try{data=await sb("/rest/v1/transactions",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify({...row,bank})});bankColumnOk=true}
    catch(e){if(!/bank|column|schema/i.test(e.message||""))throw e;bankColumnOk=false}
  }
  if(!data)data=await sb("/rest/v1/transactions",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify(row)});
  const saved=data&&data[0];
  if(saved&&bank)await setTxBank(saved.id,bank);
  return saved;
}
async function patchTx(id,patch,bank){
  let done=false;
  if(bank!==undefined&&bankColumnOk!==false){
    try{await sb("/rest/v1/transactions?id=eq."+id,{method:"PATCH",body:JSON.stringify({...patch,bank:bank||null})});bankColumnOk=true;done=true}
    catch(e){if(!/bank|column|schema/i.test(e.message||""))throw e;bankColumnOk=false}
  }
  if(!done)await sb("/rest/v1/transactions?id=eq."+id,{method:"PATCH",body:JSON.stringify(patch)});
  if(bank!==undefined)await setTxBank(id,bank);
}
function bankPickBtn(b,sel,act,extra,note){
  return `<button type="button" class="bank-pick ${sel===b.id?"on":""}" data-act="${act}" data-id="${b.id}" ${extra||""} aria-label="${esc(b.name)}">${bankLogo(b.id)?`<img src="${bankLogo(b.id)}" alt="">`:icon("wallet")}<span>${esc(b.name)}${note?`<small class="bank-note">${note}</small>`:""}</span></button>`;
}
function bankPicker(sel,act,extra){
  const favs=favBankList();
  let html="";
  if(!favs.length)html+=`<p class="hint fav-hint">لم تختر بنوكك بعد. اضغط «إضافة بنك» واختر البنوك التجارية التي تستعملها لتظهر هنا دائمًا.</p>`;
  html+=`<div class="bank-grid">`;
  for(const b of favs)html+=bankPickBtn(b,sel,act,extra);
  // عملية موسومة ببنك خارج المفضلة (أو مكتشف من رسالة): يبقى ظاهرًا ومختارًا حتى لا تضيع نسبته
  if(sel&&sel!=="cash"&&!(favBanks||[]).includes(sel)){
    const b=BANKS.find(x=>x.id===sel);
    if(b)html+=bankPickBtn(b,sel,act,extra,"خارج بنوكك");
  }
  html+=bankPickBtn(BANKS.find(b=>b.id==="cash"),sel,act,extra);
  html+=`<button type="button" class="bank-pick bank-add" data-act="openFavBanks" aria-label="إضافة بنك إلى بنوكك">${icon("plus")}<span>إضافة بنك</span></button>`;
  return html+"</div>";
}
/* شاشة «بنوكي»: كل البنوك التجارية في عُمان، يضغط المستخدم ما يستعمله فيدخل مفضلته */
let favBanksReturn=null;
function openFavBanks(){
  const favs=favBanks||[];
  let lastGroup="",grid="";
  for(const b of commercialBanks()){
    const g=b.group==="بنوك إسلامية ونوافذها"?b.group:"بنوك تجارية";
    if(g!==lastGroup){if(lastGroup)grid+="</div>";grid+=`<div class="bank-group-head">${esc(g)}</div><div class="bank-grid">`;lastGroup=g}
    const on=favs.includes(b.id);
    grid+=`<button type="button" class="bank-pick ${on?"on":""}" data-act="toggleFavBank" data-id="${b.id}" aria-pressed="${on}" aria-label="${esc(b.name)}">${bankLogo(b.id)?`<img src="${bankLogo(b.id)}" alt="">`:icon("wallet")}<span>${esc(b.name)}<small class="bank-note">${on?"في بنوكك ✓":"اضغط للإضافة"}</small></span></button>`;
  }
  grid+="</div>";
  openSheet(`<h2>بنوكي</h2><p class="hint">اختر البنوك التجارية التي تستعملها في عُمان، وستظهر وحدها عند إدخال أي عملية وفلترتها. اضغط البنك مرة أخرى لإزالته من قائمتك.</p>
  ${grid}
  <button class="primary" data-act="closeFavBanks">تم</button>`);
}
function bankTotals(list){
  const m={};
  const row=b=>m[b]=m[b]||{id:b,expense:0,income:0,transferOut:0,transferIn:0,count:0};
  for(const t of list){const b=txBank(t);
    if(isTransfer(t)){if(b&&b!=="cash"){row(b).transferOut+=+t.amount;row(b).count++}row("cash").transferIn+=+t.amount;continue}
    if(!b)continue;row(b);
    if(t.type==="income")m[b].income+=+t.amount;else m[b].expense+=+t.amount;m[b].count++}
  return BANKS.map(b=>m[b.id]).filter(Boolean);
}
function bankCard(list,title){
  const totals=Object.fromEntries(bankTotals(list).map(r=>[r.id,r]));
  const ids=[...favBankList().map(b=>b.id),...Object.keys(totals).filter(id=>!(favBanks||[]).includes(id))];
  if(!ids.length)return `<div class="section-head"><h2>${title}</h2></div><div class="card"><p class="hint fav-hint" style="margin:0 0 10px">لم تختر بنوكك بعد. اختر البنوك التجارية التي تستعملها ليظهر صرف كل حساب هنا.</p><button class="ghost" data-act="openFavBanks" style="margin:0">إضافة بنك</button></div>`;
  const rows=ids.map(id=>totals[id]||{id,expense:0,income:0,count:0});
  const max=Math.max(...rows.map(r=>r.expense),1);
  return `<div class="section-head"><h2>${title}</h2><button class="link" data-act="openFavBanks">بنوكي</button></div><div class="card">${rows.map(r=>`<div class="bar-row"><div class="bar-top">${bankTile(r.id,1)}<b>${esc(bankShort(r.id))}</b><span>${fmt(r.expense)} ر.ع مصروف${r.income?" · +"+fmt(r.income)+" دخل":""}${r.transferOut?" · سحب نقدي "+fmt(r.transferOut):""}${r.transferIn?" · دخلها سحب نقدي "+fmt(r.transferIn):""}</span></div><div class="bar"><i style="width:${r.expense/max*100}%;background:var(--emerald)"></i></div></div>`).join("")}</div>`;
}

/* ---------- الحالة ---------- */
let session=null,userId=null,username="";
let txs=[],cats=[],presets=[],archives=[],monthlyBudget=0,periodStart=null;
let screen="home",filterCat="الكل",filterType="الكل",filterBank="الكل",searchQ="";
let pending=JSON.parse(localStorage.getItem("masroufi_pending")||"[]");
let autoIds=JSON.parse(localStorage.getItem("masroufi_auto_ids")||"[]");
const saveAutoIds=()=>localStorage.setItem("masroufi_auto_ids",JSON.stringify(autoIds.slice(-300)));
const autoClassifyOn=()=>localStorage.getItem("masroufi_auto_classify")!=="0";
const budgetAlertsOn=()=>localStorage.getItem("masroufi_budget_alerts")!=="0";
const summaryPushOn=()=>localStorage.getItem("masroufi_summary_push")!=="0";
let summaryMonth=null;
let budgetAlerted=JSON.parse(localStorage.getItem("masroufi_budget_alerted")||"[]");
const saveBudgetAlerted=()=>localStorage.setItem("masroufi_budget_alerted",JSON.stringify(budgetAlerted.slice(-200)));
let seenHashes=JSON.parse(localStorage.getItem("masroufi_seen")||"[]");
const savePending=()=>{localStorage.setItem("masroufi_pending",JSON.stringify(pending));localStorage.setItem("masroufi_seen",JSON.stringify(seenHashes.slice(-400)))};

function usernameToEmail(u){const c=u.trim().toLowerCase();const a=c.replace(/[^a-z0-9]/g,"").slice(0,20);let h=0;for(let i=0;i<c.length;i++)h=((h<<5)-h+c.charCodeAt(i))|0;return `${a||"user"}_${Math.abs(h).toString(36)}@masroofy.local`}
const isEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v||"").trim());
const authRedirect=()=>location.origin+location.pathname;
function rememberUsername(u,email){if(!u||!isEmail(email)||/@masroofy\.local$/i.test(email))return;try{const m=JSON.parse(localStorage.getItem("masroufi_user_emails")||"{}");m[u.trim().toLowerCase()]=email.trim().toLowerCase();localStorage.setItem("masroufi_user_emails",JSON.stringify(m))}catch(e){}}
function emailForLogin(id){const v=id.trim();if(isEmail(v))return v.toLowerCase();try{const m=JSON.parse(localStorage.getItem("masroufi_user_emails")||"{}");if(m[v.toLowerCase()])return m[v.toLowerCase()]}catch(e){}return usernameToEmail(v)}
const NET_ERR="تعذر الاتصال بخادم مصروفي الآن. تأكد من اتصالك بالإنترنت ثم حاول مرة أخرى.";
async function sb(path,opts={}){
  const h={apikey:SB_KEY,"Content-Type":"application/json",...(opts.headers||{})};
  if(session?.access_token)h.Authorization="Bearer "+session.access_token;
  let r;
  try{r=await fetch(SB_URL+path,{...opts,headers:h})}
  catch(e){const err=new Error(NET_ERR);err.code="network";throw err}
  const txt=await r.text();let data=null;try{data=txt?JSON.parse(txt):null}catch(e){}
  if(!r.ok){const e=new Error(data?.msg||data?.message||data?.error_description||("خطأ "+r.status));e.code=data?.error_code||data?.code||"";throw e}
  return data;
}
async function refreshSession(){
  if(!session?.refresh_token)return false;
  try{const d=await sb("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:JSON.stringify({refresh_token:session.refresh_token})});
  session=d;localStorage.setItem("masroufi_session",JSON.stringify(d));return true}catch(e){return false}
}
/* ---------- استعادة كلمة المرور من رابط البريد ---------- */
let recoveryMode=false,recoveryError="";
function recoveryParams(){
  const p=new URLSearchParams(location.search);
  const h=new URLSearchParams(location.hash.replace(/^#/,""));
  for(const[k,v]of h)if(!p.has(k))p.set(k,v);
  return p;
}
async function enterRecovery(){
  const p=recoveryParams();
  const err=p.get("error"),code=p.get("error_code")||"";
  const type=p.get("type"),at=p.get("access_token"),th=p.get("token_hash");
  if(!err&&type!=="recovery")return false;
  history.replaceState(null,"",location.pathname);
  if(err){
    recoveryError=(code==="otp_expired"||/expired/i.test(p.get("error_description")||""))
      ?"رابط الاستعادة منتهي الصلاحية. اطلب رابطًا جديدًا ثم افتحه مباشرة."
      :"رابط الاستعادة غير صالح أو سبق استخدامه. اطلب رابطًا جديدًا وحاول مرة أخرى.";
    return true;
  }
  try{
    let s=null;
    if(at){
      s={access_token:at,refresh_token:p.get("refresh_token")||"",expires_at:Math.floor(Date.now()/1000)+Number(p.get("expires_in")||3600)};
    }else if(th){
      s=await sb("/auth/v1/verify",{method:"POST",body:JSON.stringify({type:"recovery",token_hash:th})});
    }else{
      recoveryError="رابط الاستعادة ناقص أو غير صالح. اطلب رابطًا جديدًا وحاول مرة أخرى.";
      return true;
    }
    const prev=session;session=s;
    try{s.user=await sb("/auth/v1/user")}catch(e){session=prev;throw e}
    session=s;recoveryMode=true;
  }catch(e){
    recoveryError="رابط الاستعادة منتهي الصلاحية أو غير صالح. اطلب رابطًا جديدًا ثم افتحه مباشرة.";
  }
  return true;
}
function renderRecovery(){
  $("#bottomNav").hidden=true;
  const name=session?.user?.user_metadata?.username||"";
  $("#app").innerHTML=`<div class="auth"><div class="auth-hero"><img class="brand-mark" src="icon-symbol-512.png?v=20270101-1" alt="مصروفي"><h1>مصروفي</h1><p>استعادة كلمة المرور</p></div>
  <div class="card">
  <p style="line-height:1.9;font-weight:600;color:var(--muted)">${name?`أهلًا <b>${esc(name)}</b>، `:""}ضع كلمة مرور جديدة من اختيارك، وبعد حفظها تدخل حسابك مباشرة وبياناتك كما هي.</p>
  <label>كلمة المرور الجديدة</label><input id="recPass" type="password" autocomplete="new-password" placeholder="٦ أحرف على الأقل">
  <label>تأكيد كلمة المرور</label><input id="recPass2" type="password" autocomplete="new-password" placeholder="••••••••">
  <div id="recMsg"></div>
  <button class="primary" id="recBtn">حفظ كلمة المرور والدخول</button>
  <button class="link" id="recCancel" style="display:block;margin:14px auto 0">إلغاء والعودة لتسجيل الدخول</button></div>
  <p class="support">احفظ كلمتك الجديدة في تطبيق «كلمات المرور» بآيفونك</p></div>`;
  $("#recCancel").onclick=()=>{recoveryMode=false;session=null;render()};
  $("#recBtn").onclick=async()=>{
    const a=$("#recPass").value,b=$("#recPass2").value,msg=$("#recMsg");
    if(a.length<6){msg.innerHTML=`<div class="err">كلمة المرور ٦ أحرف على الأقل</div>`;return}
    if(a!==b){msg.innerHTML=`<div class="err">كلمتا المرور غير متطابقتين</div>`;return}
    $("#recBtn").disabled=true;
    try{
      await sb("/auth/v1/user",{method:"PUT",body:JSON.stringify({password:a})});
      recoveryMode=false;
      localStorage.setItem("masroufi_session",JSON.stringify(session));
      await loadAll();screen="home";render();checkInbox(false);
      toast("تم حفظ كلمة المرور، أهلًا بك في مصروفي");
    }catch(e){
      msg.innerHTML=`<div class="err">تعذر حفظ كلمة المرور، فقد يكون رابط الاستعادة انتهى. اطلب رابطًا جديدًا وحاول مرة أخرى.</div>`;
      $("#recBtn").disabled=false;
    }
  };
}
/* ---------- تأكيد البريد من رابط الرسالة ---------- */
let authNotice="";
async function enterConfirm(){
  const p=recoveryParams();
  const type=p.get("type"),at=p.get("access_token");
  if(type!=="signup"||!at)return false;
  history.replaceState(null,"",location.pathname);
  try{
    const s={access_token:at,refresh_token:p.get("refresh_token")||"",expires_at:Math.floor(Date.now()/1000)+Number(p.get("expires_in")||3600)};
    const prev=session;session=s;
    try{s.user=await sb("/auth/v1/user")}catch(e){session=prev;throw e}
    session=s;localStorage.setItem("masroufi_session",JSON.stringify(s));
    rememberUsername(s.user?.user_metadata?.username,s.user?.email);
    authNotice="تم تأكيد بريدك بنجاح، أهلًا بك في مصروفي";
  }catch(e){
    authNotice="";
    recoveryError="رابط تأكيد البريد منتهي الصلاحية أو سبق استخدامه. سجّل دخولك، وإن طلب تأكيد البريد أعد إرسال الرسالة.";
  }
  return true;
}
async function loadAll(){
  userId=session.user.id;username=session.user.user_metadata?.username||"";
  rememberUsername(username,session.user.email);
  const [c,p,st,ar,t]=await Promise.all([
    sb("/rest/v1/categories?select=*&order=sort_order.asc,created_at.asc"),
    sb("/rest/v1/presets?select=*&order=created_at.asc"),
    sb("/rest/v1/app_settings?select=*&user_id=eq."+userId),
    sb("/rest/v1/monthly_archives?select=*&order=period_end.desc"),
    sb("/rest/v1/transactions?select=*&order=date.desc,created_at.desc")
  ]);
  cats=c||[];archives=ar||[];txs=t||[];
  const allPresets=p||[];
  bankMapRow=allPresets.find(x=>x.label===BANK_MAP_LABEL)||null;
  favBanksRow=allPresets.find(x=>x.label===FAV_BANKS_LABEL)||null;
  presets=allPresets.filter(x=>x.label!==BANK_MAP_LABEL&&x.label!==FAV_BANKS_LABEL);
  if(bankMapRow&&bankMapRow.icon){try{bankMap={...JSON.parse(bankMapRow.icon),...bankMap}}catch(e){}}
  if(favBanksRow&&favBanksRow.icon){try{const f=JSON.parse(favBanksRow.icon);if(Array.isArray(f))favBanks=f.filter(isCommercialBank)}catch(e){}}
  if(seedFavBanksFromUse())await saveFavBanks();
  if(!cats.length){
    const seed=[["بقالة",150],["مواصلات",80],["سكن",170],["ترفيه",100],["فواتير",60],["مطاعم ومقاهي",40],["أخرى",50]].map((x,i)=>({name:x[0],limit_amount:x[1],sort_order:i,user_id:userId}));
    cats=await sb("/rest/v1/categories",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify(seed)})||[];
  }
  if(!presets.length){
    const seed=[["وقود","مواصلات"],["راشن","بقالة"],["فواكه","بقالة"],["خضار","بقالة"],["طلعة للعائلة","ترفيه"],["مصروف أسبوعي","أخرى"],["مصروف شهري","أخرى"]].map(x=>({label:x[0],category:x[1],icon:"",user_id:userId}));
    presets=await sb("/rest/v1/presets",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify(seed)})||[];
  }
  // سحوبات صراف سابقة سُجّلت مصروفًا قبل قاعدة السحب النقدي: تُعاد تصنيفها تحويلًا حيث الدليل صريح
  let reclassified=0;
  for(const t of txs){
    if(t.type!=="income"&&!isTransfer(t)&&isAtmWithdrawal((t.note||"")+" "+(t.category||""))){
      t.category=TRANSFER_CAT;if(!t.note)t.note=TRANSFER_CAT;reclassified++;
      try{await sb("/rest/v1/transactions?id=eq."+t.id,{method:"PATCH",body:JSON.stringify({category:TRANSFER_CAT,note:t.note})})}catch(e){}
    }
  }
  let pendingTouched=false;
  for(const p of pending){if(!p.transfer&&isAtmWithdrawal(p.raw||"")){p.transfer=true;p.type="expense";p.category=TRANSFER_CAT;if(!p.merchant)p.merchant=TRANSFER_CAT;pendingTouched=true}}
  if(pendingTouched)savePending();
  monthlyBudget=Number(st?.[0]?.monthly_budget||0);
  periodStart=st?.[0]?.period_start||session.user.created_at;
  await syncBankSecretWithAccount();
}
const curMonth=()=>monthKey(today());
const monthTxs=()=>txs.filter(t=>monthKey(t.date)===curMonth());
function totals(list){let e=0,i=0,tr=0;for(const t of list){if(isTransfer(t))tr+=+t.amount;else if(t.type==="income")i+=+t.amount;else e+=+t.amount}return{expense:e,income:i,net:i-e,transfers:tr}}
function catTotals(list){const m={};for(const t of list)if(t.type!=="income"&&!isTransfer(t))m[t.category]=(m[t.category]||0)+ +t.amount;return Object.entries(m).map(([name,total])=>({name,total})).sort((a,b)=>b.total-a.total)}

/* ---------- تنبيهات الميزانية والملخص الشهري ---------- */
const txsOfMonth=k=>txs.filter(t=>monthKey(t.date)===k);
function shiftMonth(k,n){const[y,m]=k.split("-").map(Number);const d=new Date(y,m-1+n,1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")}
function monthLabel(k){const[y,m]=k.split("-").map(Number);const a=new Date(y,m-1,20),b=new Date(y,m,19);const f=(d,yr)=>d.toLocaleDateString("ar-OM",{day:"numeric",month:"long",...(yr?{year:"numeric"}:{})});return "دورة "+f(a,a.getFullYear()!==b.getFullYear())+" – "+f(b,true)}
function cycleShort(k){const[y,m]=k.split("-").map(Number);return new Date(y,m-1,20).toLocaleDateString("ar-OM",{day:"numeric",month:"short"})}
function budgetRows(month){
  const list=txsOfMonth(month),ct=Object.fromEntries(catTotals(list).map(c=>[c.name,c.total]));
  const rows=cats.filter(c=>+c.limit_amount>0).map(c=>{const spent=ct[c.name]||0,limit=+c.limit_amount;return{name:c.name,spent,limit,pct:spent/limit*100,remaining:limit-spent}});
  if(monthlyBudget>0){const spent=totals(list).expense;rows.push({name:"ميزانية الدورة كاملة",spent,limit:monthlyBudget,pct:spent/monthlyBudget*100,remaining:monthlyBudget-spent,total:true})}
  return rows;
}
const budgetAlertKey=(month,name,thr)=>month+"|"+name+"|"+thr;
function budgetAlertText(a){
  const over=a.thr>=100;
  return{title:over?"مصروفي: تجاوزت حد «"+a.name+"»":"مصروفي: اقتربت من حد «"+a.name+"»",
    body:"صرفت "+fmt(a.spent)+" من "+fmt(a.limit)+" ر.ع ("+fmt0(a.pct)+"٪)"+(a.remaining>=0?" — المتبقي "+fmt(a.remaining)+" ر.ع":" — التجاوز "+fmt(-a.remaining)+" ر.ع")};
}
async function evaluateBudgetAlerts(){
  if(!budgetAlertsOn()||!session)return[];
  const month=curMonth(),alerts=[];
  for(const r of budgetRows(month)){
    const crossed=[80,100].filter(thr=>r.pct>=thr&&!budgetAlerted.includes(budgetAlertKey(month,r.name,thr)));
    if(!crossed.length)continue;
    for(const thr of crossed)budgetAlerted.push(budgetAlertKey(month,r.name,thr));
    alerts.push({key:budgetAlertKey(month,r.name,Math.max(...crossed)),month,name:r.name,thr:Math.max(...crossed),spent:r.spent,limit:r.limit,pct:r.pct,remaining:r.remaining});
  }
  if(!alerts.length)return[];
  saveBudgetAlerted();
  const first=budgetAlertText(alerts[0]);
  setTimeout(()=>toast(first.title+" — "+first.body),650);
  try{await fetch(WORKER+"/budget-alert?key="+encodeURIComponent(bankSecret()),{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({alerts:alerts.map(a=>({key:a.key,...budgetAlertText(a)}))})})}catch(e){}
  await syncBankConfig();
  return alerts;
}

/* ---------- تحليل رسائل البنك ---------- */
const HINTS=[["مواصلات",["SHELL","OMAN OIL","AL MAHA","ORPIC","PETROL","FUEL","STATION","UBER","CAREEM","TAXI","بنزين","محطة","تاكسي","وقود"]],
["بقالة",["CARREFOUR","LULU","SPAR","NESTO","HYPERMARKET","SUPERMARKET","MARKET","كارفور","لولو","سلطان","سوبرماركت","بقالة","نستو"]],
["مطاعم ومقاهي",["CAFE","RESTAURANT","COFFEE","GRILL","BAKERY","KITCHEN","مطعم","كافيه","قهوة"]],
["فواتير",["OMANTEL","OOREDOO","VODAFONE","AWASR","ELECTRICITY","MAJAN","MAZOON","TANWEER","WATER","عمانتل","أوريدو","كهرباء","مياه"]],
["صحة",["PHARMACY","HOSPITAL","CLINIC","صيدلية","مستشفى"]],
["تسوق",["MALL","STORE","SHOP","ECOMMERCE","E-COMMERCE","مول","متجر","شراء إلكتروني"]],
["ترفيه",["CINEMA","VOX","سينما"]]];
function guessCat(text){const up=(text||"").toUpperCase();for(const[c,ks]of HINTS)if(ks.some(k=>up.includes(k.toUpperCase()))&&cats.some(x=>x.name===c))return c;return cats.find(x=>x.name==="أخرى")?.name||cats[0]?.name||"أخرى"}

/* ---------- التصنيف التلقائي الواثق + تجاهل الرسائل غير البنكية ---------- */
// رسالة ليست عملية: إعلان/خبر/صيانة/اكتتاب/تهنئة/رمز دخول -> تُتجاهل كليًا بلا تسجيل ولا إشعار.
// العملية الحقيقية (مبلغ + حركة خصم/إيداع صريحة) تمر دائمًا ولو فيها ذيل ترويجي.
// قاعدة تركي: أي رسالة تتعلق باسم بنك أو جزء من اسمه (في المرسل أو النص)
  // وتتضمن مبلغًا وحركة (إيداع/سحب/دفع/خصم/تحويل/شراء...) تُفهم وتُصنّف،
  // ولو بلا عملة وبلا صيغة معروفة: تصنيف واثق أو «بانتظار المراجعة» مع إشعار.
  // الإعلان/الصيانة/الاكتتاب/رمز التحقق يبقى متجاهلًا ولو ذكر بنكًا ومبلغًا،
  // ما لم يحمل حركة منجزة صريحة (تم خصم/تم إيداع/debited/credited...).
function isBankNoise(text,sender){
  const t=" "+String(text||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/٫/g,".").replace(/٬/g,",").replace(/ـ/g,"").replace(/\s+/g," ").trim()+" ";
  const hasAmount=/(?:OMR|ر\.?\s?ع\.?|ريال)\s*[\d,.]+|[\d,]+(?:\.\d{1,3})?\s*-?\s*(?:OMR|ر\.?\s?ع|ريال)/i.test(t)||/^\s*[\d,]+\.\d{3}\s*-?\s+.+?\s+(?:لحسابكم|من حسابكم|من حسابك)/.test(t)||/(?:withdrawal|withdrawn|سحب)[^\d]{0,30}[\d,]+(?:\.\d{1,3})?/i.test(t);
  // مبلغ مجرد بلا عملة: عشري بكسور الريال، أو رقم ملاصق لفعل حركة/كلمة مبلغ
  const bareAmount=/\b[\d,]+\.\d{1,3}\b/.test(t)||/(?:إيداع|ايداع|خصم|دفع|سحب|تحويل|شراء|مبلغ|credited|debited|deposit|withdrawal|withdrawn|paid|payment|transfer|purchase|amount)[^\d]{0,20}[\d,]+(?:\.\d{1,3})?/i.test(t)||/[\d,]+(?:\.\d{1,3})?[^\d]{0,15}(?:إيداع|ايداع|خصم|دفع|سحب|تحويل|credited|debited|deposit|paid|payment|transfer)/i.test(t);
  const strongMove=/تم خصم|خصم مبلغ|تم إيداع|تم ايداع|لحسابكم|رواتب|راتب|debited|credited|\bsent\b|\breceived\b|transferred|paid OMR|deposit|withdrawal|withdrawn|used for|card of a\/c|card ending|\bpos\b|point of sale|deducted|charged|عملية شراء|استخدام البطاقة|نقاط البيع/i.test(t);
  const completedMove=/تم خصم|خصم مبلغ|تم إيداع|تم ايداع|debited|credited|withdrawn|used for|is debited|is credited/i.test(t);
  const hardNoise=/رمز التحقق|رمز الدخول|رمز التأكيد|\bOTP\b|one[- ]time (?:code|password)|verification code|do not share/i.test(t);
  if(hardNoise&&!completedMove)return true;
  if(hasAmount&&strongMove)return false;
  const promo=/عرض خاص|عروض|تخفيض|احصل على|استمتع|لفترة محدودة|اشترك الآن|اشترك الان|اربح|فزت|جائزة|صيانة|توقف الخدمة|انقطاع الخدمة|maintenance|service interruption|اكتتاب|طرح عام|IPO|كل عام وأنتم|عيد مبارك|رمضان كريم|تهنئة|أخبار|نشرة/i.test(t);
  if(promo&&!completedMove)return true;
  const moveAny=/إيداع|ايداع|خصم|سحب|دفع|تحويل|شراء|استلمت|وارد|صادر|راتب|رواتب|رسوم|عمولة|بطاقة|cashback|credited|debited|deposit|withdraw|paid|payment|transfer|purchase|\bsent\b|\breceived\b|charged|deducted|spent|\bATM\b|\bPOS\b|\bTRF\b/i.test(t);
  const bankRelated=!!detectBank(String(sender||"")+" "+t)||/بنك|bank/i.test(String(sender||"")+" "+t);
  if(bankRelated&&moveAny&&(hasAmount||bareAmount))return false;
  const weakMove=/خصم|شراء|سحب|إيداع|ايداع|دفع|بطاقة|cashback|purchase|salary|تحويل وارد|استلمت|withdraw|\bATM\b|\bcard\b|payment|spent/i.test(t);
  if(hasAmount&&weakMove)return false;
  // شبكة أمان: مبلغ + مرجع حساب/بطاقة + رصيد أو تاريخ = عملية محتملة بصيغة جديدة -> مراجعة مع إشعار، لا تجاهل صامت أبدًا
  if(hasAmount&&/a\/c|account|acct|card|حساب|بطاقة/i.test(t)&&/avl\.?\s*bal|available balance|balance|رصيد|\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/i.test(t))return false;
  return true;
}
const normMerchant=s=>String(s||"").toUpperCase().replace(/[^\p{L}\p{N} ]/gu," ").replace(/\s+/g," ").trim();
function learnedMap(){
  const map={},conflict=new Set();
  const add=(note,cat)=>{const k=normMerchant(note);if(!k||!cat||cat==="أخرى"||!cats.some(c=>c.name===cat))return;
    if(map[k]&&map[k]!==cat)conflict.add(k);else map[k]=cat};
  for(const t of txs)if(t.type!=="income"&&!isTransfer(t))add(t.note,t.category);
  for(const pr of presets)add(pr.label,pr.category);
  for(const k of conflict)delete map[k];
  return map;
}
// يُعيد {auto,category,note,reason}: auto فقط عند ثقة عالية، وإلا تبقى العملية بانتظار المراجعة
function classifyBank(p,text,catNames,learned){
  const names=catNames||cats.map(c=>c.name);
  const has=c=>names.includes(c);
  const merchant=(p.merchant||"").trim();
  const t=" "+String(text||"").replace(/ـ/g,"")+" ";
  const review=reason=>({auto:false,category:p.category,note:merchant,reason});
  if(p.transfer&&p.amount>0)return{auto:true,category:TRANSFER_CAT,note:TRANSFER_CAT,reason:"سحب نقدي من الصراف",transfer:true};
  if(!p.amount||!(p.amount>0))return review("المبلغ غير واضح");
  if(!p.typeKnown)return review("نوع الحركة غير واضح");
  if(p.type==="income"){
    if(/رواتب|راتب|salary/i.test(merchant+" "+t))return{auto:true,category:"دخل",note:merchant||"رواتب",reason:"راتب"};
    if(/cashback|كاش ?باك/i.test(merchant+" "+t))return{auto:true,category:"دخل",note:merchant||"كاش باك",reason:"كاش باك"};
    if(merchant.length>=3&&!/\d{4,}/.test(merchant))return{auto:true,category:"دخل",note:merchant,reason:"تحويل وارد من جهة واضحة"};
    return review("مصدر الدخل غير واضح");
  }
  // مصروف
  if(/MIN BAL CHRG|\bCHRG\b|\bCHARGE\b|\bFEE\b|رسوم|عمولة/i.test(merchant+" "+t)){
    const cat=["رسوم","رسوم بنكية","بنك","فواتير","أخرى"].find(has);
    if(cat)return{auto:true,category:cat,note:merchant||"رسوم بنكية",reason:"رسوم بنكية"};
    return review("لا تصنيف مناسب للرسوم");
  }
  if(!merchant){const r=review("الجهة غير واضحة");if(/debited|خصم|sent|transferred/i.test(t))r.note="تحويل صادر";return r}
  const learnedCat=(learned||{})[normMerchant(merchant)];
  if(learnedCat&&has(learnedCat))return{auto:true,category:learnedCat,note:merchant,reason:"صنّفتها بنفسك من قبل"};
  const up=merchant.toUpperCase();
  for(const[c,ks]of HINTS){
    if(ks.some(k=>up.includes(k.toUpperCase()))){
      if(has(c))return{auto:true,category:c,note:merchant,reason:"جهة معروفة"};
      return review("لا تصنيف «"+c+"» عندك بعد");
    }
  }
  return review("جهة غير معروفة");
}
async function syncBankConfig(){
  try{
    await fetch(WORKER+"/config?key="+encodeURIComponent(bankSecret()),{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({auto:autoClassifyOn(),categories:cats.map(c=>c.name),learned:learnedMap(),
      budgetAlerts:budgetAlertsOn(),summaryPush:summaryPushOn(),monthlyBudget,
      budgets:cats.map(c=>({name:c.name,limit:+c.limit_amount||0})),
      budgetMonth:curMonth(),spent:Object.fromEntries(catTotals(monthTxs()).map(c=>[c.name,c.total])),
      totalSpent:totals(monthTxs()).expense,
      alerted:budgetAlerted.filter(k=>k.startsWith(curMonth()+"|"))})});
  }catch(e){}
}
function parseBank(text){
  const normDigits=s=>s.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/٫/g,".").replace(/٬/g,",");
  const t=" "+normDigits(text).replace(/ـ/g,"").replace(/\s+/g," ").trim()+" ";
  const NUM="(?:[\\d,]+(?:\\.\\d{1,3})?|\\.\\d{1,3})";
  let m;
  let balance=null, tNoBal=t;
  m=t.match(new RegExp("(?:الرصيد(?:\\s+الحالي|\\s+المتاح)?|رصيدك(?:\\s+الحالي|\\s+المتاح|\\s+الآن)?|رصيد|available\\s+balance|avl\\.?\\s*bal\\.?|balance|bal\\.?)[^\\d]{0,25}?("+NUM+")","i"));
  if(m){balance=parseFloat(m[1].replace(/,/g,""));tNoBal=t.replace(m[0]," ")}
  let amount=null;
  const amtPats=[
    new RegExp("(?:OMR|ر\\.?\\s?ع\\.?|ريال(?:\\s+عماني)?)\\s*("+NUM+")-?","i"),
    new RegExp("("+NUM+")-?\\s*(?:OMR|ر\\.?\\s?ع\\.?|ريال)","i"),
    // عمان العربي: مبلغ أول الرسالة بلا عملة ثم الجهة ثم «لحسابكم»
    new RegExp("^\\s*("+NUM+")\\s+.+?\\s+لحسابكم"),
    // عمان العربي خصم: مبلغ أول الرسالة بشرطة لاحقة ثم الجهة ثم «من حسابكم» (بلا عملة)
    new RegExp("^\\s*("+NUM+")\\s*-\\s+"),
    new RegExp("^\\s*("+NUM+")\\s+.+?\\s+من حسابكم"),
    new RegExp("(?:إيداع|ايداع|خصم|شراء|دفع|سحب|تحويل|مبلغ|credited|debited|deposit|paid|payment|transfer|purchase|used for|pos|amount|withdrawal|withdrawn|withdraw)[:\\s]*(?:OMR|ر\\.?\\s?ع\\.?)?\\s*("+NUM+")-?","i"),
    // مبلغ مجرد بعد فعل حركة بلا عملة (قاعدة اسم البنك + مبلغ + حركة)
    new RegExp("(?:إيداع|ايداع|خصم|دفع|سحب|تحويل|credited|debited|deposit|paid|payment|transfer)[^\\d]{0,20}("+NUM+")","i")];
  for(const p of amtPats){m=tNoBal.match(p);if(m){amount=parseFloat(m[1].replace(/,/g,""));break}}
  let date=today();
  const mkDate=(y,mo,d)=>{y=+y;mo=+mo;d=+d;if(mo<1||mo>12||d<1||d>31)return null;return y+"-"+String(mo).padStart(2,"0")+"-"+String(d).padStart(2,"0")};
  m=t.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if(m)date=mkDate(m[1],m[2],m[3])||date;
  else if(m=t.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{4})/))date=mkDate(m[3],m[2],m[1])||date;
  else if(m=t.match(/(\d{1,2})[-/](\d{1,2})\s+(\d{4})/))date=mkDate(m[3],m[2],m[1])||date;
  else if(m=t.match(/(?:في|on)\s+(\d{1,2})[-/](\d{1,2})(?![-\/\d])/i)){
    // تاريخ بلا سنة (الوطني): سنة اليوم، وإن كان مستقبليًا بأكثر من يومين فهو من السنة الماضية
    let y=+today().slice(0,4),cand=mkDate(y,m[2],m[1]);
    if(cand&&cand>today()){const diff=(new Date(cand)-new Date(today()))/864e5;if(diff>2)cand=mkDate(y-1,m[2],m[1])}
    if(cand)date=cand;
  }
  let merchant="";
  const merPats=[
    // صيغة بنك مسقط: You have sent OMR .. to NAME from your a/c
    /\bsent\s+(?:OMR\s*)?[\d,]+(?:\.\d{1,3})?\s+to\s+([A-Za-z\u0621-\u064A][A-Za-z0-9\u0621-\u064A &.\-]{1,40}?)(?=\s+from\s+your|\s+using|\.|,|$)/i,
    // الإيداع الوارد: You have received OMR .. from NAME
    /\breceived\s+(?:OMR\s*)?[\d,]+(?:\.\d{1,3})?\s+from\s+([A-Za-z\u0621-\u064A][A-Za-z0-9\u0621-\u064A &.\-]{1,40}?)(?=\s+to\s+your|\s+in\s+your|\s+using|\s+on\s+\d|\.|,|$)/i,
    /(?:transferred|paid)\s+(?:OMR\s*)?[\d,]+(?:\.\d{1,3})?\s+to\s+([A-Za-z\u0621-\u064A][A-Za-z0-9\u0621-\u064A &.\-]{1,40}?)(?=\s+from|\s+using|\.|,|$)/i,
    // صحار الدولي: as TRF/NAME/refs أو as MIN BAL CHRG
    /\bas\s+(?:TRF\/|POS\/|ECOM\/)?([A-Za-z\u0621-\u064A][A-Za-z0-9\u0621-\u064A &.\-]{1,40}?)(?=\/|\.|,|$)/i,
    // عمان العربي إيداع: مبلغ ثم الجهة ثم «لحسابكم»
    /^\s*[\d,.]+\s+(.+?)\s+لحسابكم/,
    // عمان العربي خصم: مبلغ ثم الجهة ثم «من حسابكم» (مثل شراءالكترون)
    /^\s*[\d,.]+-?\s+(.+?)\s+من حسابكم/,
    // عمان العربي خصم بالبطاقة: ... بطاقة الخصم المباشر المنتهية بـ NNNN في MERCHANT
    /بطاقة[^.]*?\sفي\s+([A-Za-z\u0621-\u064A][A-Za-z0-9\u0621-\u064A &.\-]{2,40}?)(?=\.|،|,|\s+رصيد|$)/,
    /(?:credited|deposited)(?:\s+with)?\s+(?:OMR\s*)?[\d,]+(?:\.\d{1,3})?(?:\s+(?:from|by)\s+([A-Za-z\u0621-\u064A][A-Za-z0-9\u0621-\u064A &.\-]{1,40}?)(?=\s+to\s+your|\s+using|\.|,|$))?/i,
    // حوالة واردة بصيغة OMR .. is credited to your a/c .. from NAME
    /\bis\s+credited\s+to\s+your\s+a\/c\s+\S+.*?\bfrom\s+([A-Za-z\u0621-\u064A][A-Za-z0-9\u0621-\u064A &.\-]{1,40}?)(?=\s+on\s+\d|\.|,|$)/i,
    /(?:لدى|عند|at|merchant)[:\s]+([A-Za-z\u0621-\u064A][A-Za-z0-9\u0621-\u064A &.\-]{2,40}?)(?=\.|،|,|\s+(?:بتاريخ|رصيد|on|balance|ref|رقم)|$)/i,
    /(?:POS|شراء|purchase)\s+(?:OMR\s*[\d.]+\s+)?(?:at\s+)?([A-Za-z][A-Za-z0-9 &.\-]{2,40}?)(?=\.|,|\s+(?:on|balance|ref)|$)/i,
    /(?:في|من)[:\s]+([A-Za-z\u0621-\u064A][A-Za-z0-9\u0621-\u064A &.\-]{2,40}?)(?=\.|،|,|\s+(?:بتاريخ|رصيد|on|balance|ref|رقم)|$)/i];
  for(const p of merPats){m=t.match(p);if(m&&m[1]){const cand=m[1].trim().replace(/\s+/g," ");if(!/^\d/.test(cand)&&!/^حساب/.test(cand)){merchant=cand;break}}}
  // تنظيف اسم المرسِل/الجهة من عبارات التحويل حوله حتى يظهر الاسم وحده في خانة «من أين دخل»
  merchant=merchant.replace(/شراء\s*(?:إلكتروني|الكتروني|إلكترون|الكترون)/g,"شراء إلكتروني")
    .replace(/^(?:تحويل(?:\s+وارد)?|إيداع|ايداع)\s+من\s+/,"").replace(/^من\s+/,"")
    .replace(/\s+في\s+(?:حسابك|حسابكم|حسابي).*$/,"").replace(/\s+في\s+\d.*$/,"").trim();
  const transfer=isAtmWithdrawal(text);
  const expense=transfer||/\bsent\b|\bdebited?\b|\bpurchase\b|used for|\bpos\b|deducted|charged|\bpaid\b|\bpayment\b|تحويل صادر|خصم|شراء|سحب|دفع|استخدام البطاقة|عملية شراء|حوّلت|حولت|أرسلت|ارسلت/i.test(t);
  const income=!expense&&/إيداع|ايداع|راتب|رواتب|لحسابكم|cashback|credited|deposit|salary|تحويل وارد|أُضيف|اضيف|\breceived\b|استلمت|وارد/i.test(t);
  if(transfer)merchant=TRANSFER_CAT;
  return{amount,merchant,date,balance,bank:detectBank(text),transfer,type:income?"income":"expense",typeKnown:expense||income,category:transfer?TRANSFER_CAT:income?"دخل":guessCat(merchant+" "+t)};
}
async function hashText(s){try{const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s.trim().toLowerCase()));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(e){let h=0;for(const c of s)h=((h<<5)-h+c.charCodeAt(0))|0;return"h"+h}}
async function addPendingFromText(text,source,decision){
  if(isBankNoise(text,decision&&decision.bank?decision.bank:""))return"ignored";
  const h=await hashText(text);
  if(seenHashes.includes(h)||pending.some(p=>p.hash===h))return"dup";
  const p=parseBank(text);
  // تحويل بين حساباته: خصم من بنك وإيداع بنفس المبلغ والتاريخ في بنك آخر
  // (رسالتا البنكين) لا يُحسب مصروفًا ودخلًا معًا؛ يُعلَّم الطرفان تحويلًا
  // ويبقيان بانتظار مراجعته ليؤكد قبل الاعتماد.
  const pairBank=p.bank||detectBank(text);
  const pair=(!p.transfer&&p.amount>0&&pairBank)?pending.find(x=>!x.transfer&&x.amount===p.amount&&
    x.date===p.date&&x.type!==p.type&&(x.bank||detectBank(x.raw||""))&&
    (x.bank||detectBank(x.raw||""))!==pairBank):null;
  if(pair){
    pair.transfer=true;pair.ownTransfer=true;pair.category=OWN_CAT;
    pending.unshift({id:Date.now()+"-"+Math.random().toString(36).slice(2,7),hash:h,raw:text.trim(),source,...p,
      transfer:true,ownTransfer:true,bank:pairBank,category:OWN_CAT});
    savePending();return"ok";
  }
  let cls=decision&&typeof decision.auto==="boolean"?decision:classifyBank(p,text);
  if(p.transfer||(decision&&decision.transfer))cls={auto:true,category:TRANSFER_CAT,note:TRANSFER_CAT,reason:"سحب نقدي من الصراف",transfer:true};
  if(autoClassifyOn()&&cls.auto&&session){
    const row={type:p.type,amount:p.amount,category:cls.transfer?TRANSFER_CAT:p.type==="income"?"دخل":cls.category,note:cls.note||p.merchant||"",date:p.date,user_id:userId};
    const bank=(decision&&decision.bank)||p.bank||detectBank(text);
    const saved=await insertTx(row,bank);
    if(saved){txs.unshift(saved);autoIds.push(String(saved.id));saveAutoIds()}
    seenHashes.push(h);savePending();
    if(row.type!=="income"&&!cls.transfer)await evaluateBudgetAlerts();
    return{status:"filed",category:row.category,transfer:!!cls.transfer};
  }
  pending.unshift({id:Date.now()+"-"+Math.random().toString(36).slice(2,7),hash:h,raw:text.trim(),source,...p,transfer:!!(p.transfer||(decision&&decision.transfer)),bank:(decision&&decision.bank)||p.bank||detectBank(text),category:cls.category||p.category});
  savePending();return"ok";
}

/* ---------- العرض ---------- */
function topBar(title,sub){
  return `<div class="topbar"><div class="brand"><img class="brand-mark" src="icon-symbol-512.png?v=20270101-1" alt="مصروفي"><div><h1>${esc(title)}</h1><small>${esc(sub||"")}</small></div></div>
  <button class="icon-btn" data-act="review" aria-label="بانتظار المراجعة" style="color:var(--deep)">${icon("bell")}${pending.length?`<span class="badge">${pending.length}</span>`:""}</button></div>`;
}
function txRow(t){
  const inc=t.type==="income",bank=txBank(t),tr=isTransfer(t);
  return `<button class="tx" data-act="editTx" data-id="${t.id}" aria-label="${esc(t.note||t.category)}${bank?" · "+esc(bankName(bank)):""}">${bank?bankTile(bank,1):tile(inc?"دخل":t.category,1)}
  <span class="tx-main"><b>${esc(t.note||t.category)}</b><small>${tr?"تحويل إلى محفظة النقدي":esc(t.category)}${bank?" · "+esc(bankName(bank)):""} · ${fmtDate(t.date)}${autoIds.includes(String(t.id))?' · <span class="auto-pill">صُنّفت تلقائيًا</span>':""}</small></span>
  <span class="tx-amt ${tr?"amt-trf":inc?"amt-inc":"amt-exp"}">${tr?"⇄ ":inc?"+":"−"}${fmt(t.amount)} <small>ر.ع</small></span></button>`;
}
function render(){
  const nav=$("#bottomNav");
  if(recoveryMode){nav.hidden=true;renderRecovery();return}
  if(!session){nav.hidden=true;renderAuth();return}
  nav.hidden=false;
  const items=[["home","الرئيسية","home"],["txs","العمليات","list"],["add","","plus"],["stats","الإحصائيات","chart"],["budget","الميزانيات","wallet"]];
  nav.innerHTML=`<div class="nav-inner">${items.map(([id,label,ic])=>id==="add"
    ?`<div class="nav-add-wrap"><button class="nav-add" data-act="nav" data-id="add" aria-label="إضافة عملية">${icon("plus",2.4)}</button>إضافة</div>`
    :`<button class="nav-btn ${screen===id?"active":""}" data-act="nav" data-id="${id}">${icon(ic)}${label}</button>`).join("")}</div>`;
  ({home:renderHome,txs:renderTxs,add:renderAdd,stats:renderStats,budget:renderBudget,summary:renderSummary,settings:renderSettings}[screen]||renderHome)();
}
function renderHome(){
  const mt=monthTxs(),tot=totals(mt);
  const remain=monthlyBudget?monthlyBudget-tot.expense:tot.net;
  const pct=monthlyBudget?Math.min(100,tot.expense/monthlyBudget*100):0;
  const top=catTotals(mt).slice(0,4),max=top[0]?.total||1;
  const recent=[...txs].sort((a,b)=>a.date<b.date?1:-1).slice(0,5);
  $("#app").innerHTML=`<div class="screen">${topBar("مصروفي",username?"أهلًا "+username:"")}
  <section class="hero"><p class="hello">${monthLabel(curMonth())}</p>
  <div class="balance">${fmt(Math.abs(remain))} <small>ر.ع</small></div>
  <p class="sub">${monthlyBudget?(remain>=0?"المتبقي من ميزانية الدورة":"تجاوزت ميزانية الدورة بـ "+fmt(-remain)+" ر.ع"):"صافي هذه الدورة (الدخل − المصروف)"}</p>
  <div class="hero-stats">
    <div class="hero-stat"><small>المصروف</small><b>${fmt(tot.expense)}</b></div>
    <div class="hero-stat"><small>الدخل</small><b>${fmt(tot.income)}</b></div>
  </div>
  ${monthlyBudget?`<div class="progress"><i style="width:${pct}%"></i></div><p class="progress-note">صرفت ${fmt0(pct)}٪ من ميزانيتك ${fmt(monthlyBudget)} ر.ع</p>`:""}
  </section>
  ${pending.length?`<button class="card review-card" data-act="review" style="width:100%;text-align:start;display:flex;gap:13px;align-items:center">${tileIcon("msg","#fdf0d5","#96690f")}<span style="flex:1"><b>${pending.length} عملية من رسائل البنك بانتظار مراجعتك</b><br><small style="color:var(--muted);font-weight:700">راجعها وعدّل العنصر ثم اعتمدها</small></span>${icon("check")}</button>`:""}
  ${(()=>{const hot=budgetRows(curMonth()).filter(r=>r.pct>=80);return hot.length?`<button class="card budget-alert-card" data-act="nav" data-id="budget" style="width:100%;text-align:start;display:flex;gap:13px;align-items:center">${tileIcon("bell","#fdf0d5","#96690f")}<span style="flex:1"><b>تنبيه ميزانية: ${hot.map(r=>"«"+esc(r.name)+"» "+fmt0(r.pct)+"٪").join("، ")}</b><br><small style="color:var(--muted);font-weight:700">اضغط لمراجعة حدودك والمتبقي لكل تصنيف</small></span></button>`:""})()}
  ${!(favBanks||[]).length?`<button class="card review-card" data-act="openFavBanks" style="width:100%;text-align:start;display:flex;gap:13px;align-items:center">${tileIcon("bank","#e8eefc","#3b62c4")}<span style="flex:1"><b>اختر بنوكك</b><br><small style="color:var(--muted);font-weight:700">أضف البنوك التجارية التي تستعملها لتظهر وحدها عند إدخال عملياتك</small></span>${icon("plus")}</button>`:""}
  <button class="card summary-entry" data-act="openSummary" style="width:100%;text-align:start;display:flex;gap:13px;align-items:center">${tileIcon("chart","#e2f5ea","#159a6c")}<span style="flex:1"><b>ملخص الدورة</b><br><small style="color:var(--muted);font-weight:700">دخلك ومصروفك وأعلى تصنيفاتك مقارنة بالدورة الماضية (٢٠ إلى ١٩)</small></span><b style="color:var(--emerald)">افتح</b></button>
  <div class="section-head"><h2>إضافة سريعة</h2><button class="link" data-act="paste">لصق رسالة بنك</button></div>
  <div class="quick-grid">${presets.slice(0,8).map(p=>`<button class="quick" data-act="preset" data-id="${p.id}">${tile(p.label)}${esc(p.label)}</button>`).join("")}</div>
  <div class="section-head"><h2>أين يذهب مالك؟</h2><button class="link" data-act="nav" data-id="stats">الكل</button></div>
  <div class="card">${top.length?top.map(c=>{const s=catStyle(c.name);return `<div class="bar-row"><div class="bar-top">${tile(c.name,1)}<b>${esc(c.name)}</b><span>${fmt(c.total)} ر.ع</span></div><div class="bar"><i style="width:${c.total/max*100}%;background:${s.fg}"></i></div></div>`}).join(""):`<div class="empty">${tileIcon("spark","#e2f5ea","#159a6c")}لا مصروفات في هذه الدورة بعد</div>`}</div>
  ${bankCard(mt,"حسب الحساب هذه الدورة")}
  <div class="section-head"><h2>آخر العمليات</h2><button class="link" data-act="nav" data-id="txs">الكل</button></div>
  ${recent.length?recent.map(txRow).join(""):`<div class="card empty">${tileIcon("wallet","#e2f5ea","#159a6c")}اضغط زر الإضافة وسجّل أول عملية</div>`}
  </div>`;
}
function renderTxs(){
  let list=[...txs].sort((a,b)=>a.date<b.date?1:-1);
  if(filterCat!=="الكل")list=list.filter(t=>t.category===filterCat);
  if(filterBank!=="الكل")list=list.filter(t=>txBank(t)===filterBank);
  if(filterType==="سحب نقدي")list=list.filter(isTransfer);else if(filterType!=="الكل")list=list.filter(t=>!isTransfer(t)&&t.type===(filterType==="دخل"?"income":"expense"));
  if(searchQ)list=list.filter(t=>(t.note+" "+t.category+" "+bankName(txBank(t))).includes(searchQ));
  const tot=totals(list);
  let html="",lastDay="";
  for(const t of list){if(t.date!==lastDay){lastDay=t.date;html+=`<div class="day-head">${fmtDate(t.date)}</div>`}html+=txRow(t)}
  $("#app").innerHTML=`<div class="screen">${topBar("العمليات",list.length+" عملية · مصروف "+fmt(tot.expense)+" ر.ع")}
  <div class="search-wrap">${icon("search")}<input id="searchInput" placeholder="ابحث بالعنصر أو التصنيف…" value="${esc(searchQ)}"></div>
  <div class="chips">${["الكل","مصروف","دخل","سحب نقدي"].map(x=>`<button class="chip ${filterType===x?"on":""}" data-act="ftype" data-id="${x}">${x}</button>`).join("")}
  ${cats.map(c=>`<button class="chip ${filterCat===c.name?"on":""}" data-act="fcat" data-id="${esc(c.name)}">${esc(c.name)}</button>`).join("")}</div>
  <div class="chips bank-chips">${[...favBankList(),...(filterBank!=="الكل"&&filterBank!=="cash"&&!(favBanks||[]).includes(filterBank)?[BANKS.find(b=>b.id===filterBank)].filter(Boolean):[]),BANKS.find(b=>b.id==="cash")].map(b=>`<button class="chip bank-chip ${filterBank===b.id?"on":""}" data-act="fbank" data-id="${b.id}">${bankLogo(b.id)?`<img src="${bankLogo(b.id)}" alt="">`:icon("wallet")}${esc(b.name)}</button>`).join("")}<button class="chip bank-chip" data-act="openFavBanks">${icon("plus")}إضافة بنك</button></div>
  ${html||`<div class="card empty">${tileIcon("search","#f1ead9","#96690f")}لا عمليات مطابقة</div>`}</div>`;
  const si=$("#searchInput");si.addEventListener("input",()=>{searchQ=si.value;const pos=si.selectionStart;renderTxs();const n=$("#searchInput");n.focus();n.setSelectionRange(pos,pos)});
}
let addState={type:"expense",category:null,note:"",amount:"",date:today(),bank:""};
function renderAdd(){
  if(!addState.category)addState.category=cats[0]?.name||"أخرى";
  $("#app").innerHTML=`<div class="screen">${topBar("عملية جديدة","سجّلها في ثوانٍ")}
  <button class="card review-card" data-act="paste" style="width:100%;text-align:start;display:flex;gap:13px;align-items:center">${tileIcon("bank","#e8eefc","#3b62c4")}<span style="flex:1"><b>عندك رسالة خصم من البنك؟</b><br><small style="color:var(--muted);font-weight:700">الصقها ونستخرج المبلغ والجهة عنك</small></span></button>
  <div class="card">
  <div class="seg"><button data-act="atype" data-id="expense" class="${addState.type==="expense"?"on-exp":""}">مصروف</button><button data-act="atype" data-id="income" class="${addState.type==="income"?"on-inc":""}">دخل</button><button data-act="atype" data-id="transfer" class="${addState.type==="transfer"?"on-trf":""}">سحب نقدي</button></div>
  <label>المبلغ</label><div class="amount-wrap"><input id="amtInput" inputmode="decimal" placeholder="0.000" value="${esc(addState.amount)}"><span>ر.ع</span></div>
  ${addState.type==="transfer"?`<p class="hint" style="margin:4px 0 10px">سحب من الصراف: تحويل من حسابك البنكي إلى محفظة النقدي، لا يُحسب مصروفًا ولا يدخل في الميزانية. المصروف ينسجل وقت ما تصرف الكاش تحت «نقدي».</p>`:""}
  <label>${addState.type==="income"?"من أين دخل المبلغ / المرسِل":addState.type==="transfer"?"ملاحظة (اختياري)":"العنصر المصروف لأجله / الجهة"}</label><input id="noteInput" placeholder="${addState.type==="income"?"اسم الشخص أو الجهة المرسِلة":addState.type==="transfer"?"سحب نقدي":"مثال: وقود، راشن البيت، فاتورة الكهرباء"}" value="${esc(addState.note)}">
  ${addState.type==="expense"?`<label>التصنيف</label><div class="cat-grid">${cats.map(c=>`<button class="cat-pick ${addState.category===c.name?"on":""}" data-act="acat" data-id="${esc(c.name)}">${tile(c.name)}${esc(c.name)}</button>`).join("")}</div>`:""}
  <label>الحساب / البنك</label>${bankPicker(addState.bank,"abank")}
  <label>التاريخ</label><input id="dateInput" type="date" value="${addState.date}">
  <button class="primary" data-act="saveAdd">حفظ العملية</button></div>
  <div class="section-head"><h2>اختصاراتك</h2></div>
  <div class="quick-grid">${presets.map(p=>`<button class="quick" data-act="preset" data-id="${p.id}">${tile(p.label)}${esc(p.label)}</button>`).join("")}</div>
  </div>`;
}
function renderStats(){
  const mt=monthTxs(),tot=totals(mt),ct=catTotals(mt);
  const colors=["#159a6c","#d9634a","#3b62c4","#8b46c7","#d9a94f","#12809c","#d13d6e","#96690f"];
  let acc=0;const total=ct.reduce((s,c)=>s+c.total,0)||1;
  const grad=ct.length?ct.map((c,i)=>{const from=acc/total*360;acc+=c.total;return `${colors[i%8]} ${from}deg ${acc/total*360}deg`}).join(","):"#e5ddcb 0deg 360deg";
  const months=[];
  for(let i=5;i>=0;i--){const k=shiftMonth(curMonth(),-i);
    months.push({label:cycleShort(k),val:totals(txsOfMonth(k)).expense,now:i===0})}
  const maxM=Math.max(...months.map(m=>m.val),1);
  $("#app").innerHTML=`<div class="screen">${topBar("الإحصائيات",monthLabel(curMonth()))}
  <button class="card summary-entry" data-act="openSummary" style="width:100%;text-align:start;display:flex;gap:13px;align-items:center">${tileIcon("cal","#e2f5ea","#159a6c")}<span style="flex:1"><b>ملخص الدورة الكامل</b><br><small style="color:var(--muted);font-weight:700">الأعلى صرفًا والمقارنة بالدورة الماضية والالتزام بالميزانيات</small></span><b style="color:var(--emerald)">افتح</b></button>
  <div class="card"><div class="donut-wrap"><div class="donut" style="background:conic-gradient(${grad})"><div class="donut-hole">${fmt(tot.expense)}<br><small>ر.ع مصروف</small></div></div>
  <div class="legend">${ct.slice(0,6).map((c,i)=>`<div><span class="dot" style="background:${colors[i%8]}"></span>${esc(c.name)}<b>${fmt0(c.total/total*100)}٪</b></div>`).join("")||"<div>لا مصروفات بعد</div>"}</div></div></div>
  <div class="card"><div class="row-between"><span>الدخل</span><b class="amt-inc">+${fmt(tot.income)} ر.ع</b></div>
  <div class="row-between"><span>المصروف</span><b class="amt-exp">−${fmt(tot.expense)} ر.ع</b></div>
  <div class="row-between"><span>الصافي</span><b>${fmt(tot.net)} ر.ع</b></div>
  ${tot.transfers?`<div class="row-between"><span>سحوبات نقدية (تحويل للنقدي)</span><b class="amt-trf">⇄ ${fmt(tot.transfers)} ر.ع</b></div>`:""}<div class="row-between"><span>عدد العمليات</span><b>${mt.length}</b></div></div>
  ${bankCard(mt,"حسب الحساب هذه الدورة")}
  <div class="section-head"><h2>المصروف آخر ٦ دورات</h2></div>
  <div class="card"><div class="month-bars">${months.map(m=>`<div class="month-col ${m.now?"now":""}"><small>${fmt0(m.val)}</small><i style="height:${Math.max(4,m.val/maxM*78)}%"></i><small>${m.label}</small></div>`).join("")}</div></div>
  <div class="section-head"><h2>فترات سابقة</h2></div>
  ${archives.length?archives.map(a=>`<div class="card"><div class="row-between"><span>${fmtDate(String(a.period_start).slice(0,10))} — ${fmtDate(String(a.period_end).slice(0,10))}</span></div>
  <div class="row-between"><span>المصروف</span><b>${fmt(a.total_expense)} ر.ع</b></div>
  <div class="row-between"><span>الميزانية</span><b>${fmt(a.budget)} ر.ع</b></div></div>`).join(""):`<div class="card empty">لا فترات مؤرشفة بعد</div>`}
  </div>`;
}
function renderSummary(){
  if(!summaryMonth)summaryMonth=curMonth();
  const month=summaryMonth,prev=shiftMonth(month,-1);
  const list=txsOfMonth(month),plist=txsOfMonth(prev);
  const tot=totals(list),ptot=totals(plist),hasPrev=plist.length>0;
  const ct=catTotals(list),pctMap=Object.fromEntries(catTotals(plist).map(c=>[c.name,c.total]));
  const top=ct.slice(0,6),max=top[0]?.total||1;
  const largest=list.filter(t=>t.type!=="income"&&!isTransfer(t)).sort((a,b)=>+b.amount-+a.amount).slice(0,5);
  const rows=budgetRows(month);
  const delta=(cur,old,goodUp)=>{if(!hasPrev)return `<small class="delta-flat">لا بيانات للدورة السابقة</small>`;
    const d=cur-old;if(Math.abs(d)<0.0005)return `<small class="delta-flat">مثل الدورة الماضية</small>`;
    const good=goodUp?d>0:d<0,pct=old?Math.abs(d/old*100):null;
    return `<small class="${good?"delta-good":"delta-bad"}">${d>0?"▲":"▼"} ${fmt(Math.abs(d))} ر.ع${pct!=null?" ("+fmt0(pct)+"٪)":""} عن الدورة الماضية</small>`};
  $("#app").innerHTML=`<div class="screen">${topBar("ملخص الدورة","من يوم ٢٠ إلى يوم ١٩ من الشهر التالي")}
  <div class="card month-picker"><button class="month-nav" data-act="summaryPrev" aria-label="الدورة السابقة">›</button>
  <div><b>${monthLabel(month)}</b><small>${list.length} عملية${month===curMonth()?" · الدورة الحالية":""}</small></div>
  <button class="month-nav" data-act="summaryNext" aria-label="الدورة التالية" ${month>=curMonth()?"disabled":""}>‹</button></div>
  ${list.length?`
  <section class="hero summary-hero"><p class="hello">${tot.net>=0?"وفّرت في هذه الدورة":"تجاوز مصروفك دخلك بـ"}</p>
  <div class="balance">${fmt(Math.abs(tot.net))} <small>ر.ع</small></div>
  <p class="sub">${tot.income>0?"نسبة الادخار "+fmt0(Math.max(0,tot.net/tot.income*100))+"٪ من الدخل":"لا دخل مسجل في هذه الدورة"}</p>
  <div class="hero-stats">
    <div class="hero-stat"><small>الدخل</small><b>${fmt(tot.income)}</b></div>
    <div class="hero-stat"><small>المصروف</small><b>${fmt(tot.expense)}</b></div>
  </div></section>
  <div class="card">
    <div class="row-between"><span>الدخل</span><span style="text-align:end"><b class="amt-inc">+${fmt(tot.income)} ر.ع</b><br>${delta(tot.income,ptot.income,true)}</span></div>
    <div class="row-between"><span>المصروف</span><span style="text-align:end"><b class="amt-exp">−${fmt(tot.expense)} ر.ع</b><br>${delta(tot.expense,ptot.expense,false)}</span></div>
    <div class="row-between"><span>الصافي</span><span style="text-align:end"><b>${fmt(tot.net)} ر.ع</b><br>${delta(tot.net,ptot.net,true)}</span></div>
    ${tot.transfers?`<div class="row-between"><span>سحوبات نقدية (تحويل لمحفظة النقدي، لا تُحسب مصروفًا)</span><b class="amt-trf">⇄ ${fmt(tot.transfers)} ر.ع</b></div>`:""}
  </div>
  <div class="section-head"><h2>أعلى تصنيفات الصرف</h2></div>
  <div class="card">${top.length?top.map(c=>{const s=catStyle(c.name),old=pctMap[c.name]||0,share=tot.expense?c.total/tot.expense*100:0;
    return `<div class="bar-row"><div class="bar-top">${tile(c.name,1)}<b>${esc(c.name)}</b><span>${fmt(c.total)} ر.ع · ${fmt0(share)}٪</span></div>
    <div class="bar"><i style="width:${c.total/max*100}%;background:${s.fg}"></i></div>
    <small class="summary-delta">${hasPrev?(old?delta(c.total,old,false):"جديد في هذه الدورة"):"لا بيانات للدورة السابقة للمقارنة"}</small></div>`}).join(""):`<div class="empty">لا مصروفات في هذه الدورة</div>`}</div>
  <div class="section-head"><h2>أكبر عمليات الصرف</h2></div>
  ${largest.length?largest.map(txRow).join(""):`<div class="card empty">لا عمليات صرف</div>`}
  ${bankCard(list,"حسب الحساب")}
  <div class="section-head"><h2>الالتزام بالميزانيات</h2><button class="link" data-act="nav" data-id="budget">الحدود</button></div>
  <div class="card">${rows.length?rows.map(r=>`<div class="budget-row">${tile(r.total?"دخل":r.name,1)}<div class="grow"><b>${esc(r.name)}</b>
    <div class="mini-bar"><i style="width:${Math.min(100,r.pct)}%;background:${r.pct>=100?"var(--coral)":r.pct>=80?"#d9a94f":"var(--emerald)"}"></i></div>
    <small style="color:var(--muted);font-weight:700">${fmt(r.spent)} من ${fmt(r.limit)} ر.ع · ${fmt0(r.pct)}٪${r.remaining>=0?" · المتبقي "+fmt(r.remaining):" · التجاوز "+fmt(-r.remaining)}</small></div>
    <span class="budget-pill ${r.pct>=100?"bad":r.pct>=80?"warn":"ok"}">${r.pct>=100?"تجاوز":r.pct>=80?"تنبيه":"ضمن الحد"}</span></div>`).join(""):`<div class="empty">لا حدود ميزانية محددة بعد — حدّدها من تبويب «الميزانيات»</div>`}
  ${month!==curMonth()&&rows.length?`<p class="hint" style="margin-top:10px">تُحسب بحدودك الحالية.</p>`:""}</div>
  `:`<div class="card empty">${tileIcon("cal","#f1ead9","#96690f")}لا عمليات مسجلة في ${monthLabel(month)} بعد</div>`}
  </div>`;
}

function renderBudget(){
  const mt=monthTxs(),tot=totals(mt),ct=Object.fromEntries(catTotals(mt).map(c=>[c.name,c.total]));
  const hot=budgetRows(curMonth()).filter(r=>r.pct>=80);
  $("#app").innerHTML=`<div class="screen">${topBar("الميزانيات","حدّد سقفك وراقب تقدمك")}
  ${hot.length?`<div class="card budget-alert-card"><b>⚠ تنبيه ميزانية</b><p style="line-height:1.9;font-weight:700;color:var(--muted);margin:6px 0 0">${hot.map(r=>"«"+esc(r.name)+"» بلغ "+fmt0(r.pct)+"٪ ("+fmt(r.spent)+" من "+fmt(r.limit)+" ر.ع"+(r.remaining>=0?"، المتبقي "+fmt(r.remaining):"، التجاوز "+fmt(-r.remaining))+")").join("<br>")}</p></div>`:""}
  <div class="card"><div class="row-between" style="border:0;padding:0"><span><b>تنبيهات الميزانية</b><br><small style="color:var(--muted);font-weight:700">إشعار عند بلوغ ٨٠٪ و١٠٠٪ من حد أي تصنيف، مرة واحدة لكل حد في الدورة (٢٠ إلى ١٩).</small></span>
  <button class="ghost" data-act="toggleBudgetAlerts" style="width:auto;flex:none;margin:0">${budgetAlertsOn()?"مفعّلة ✅":"موقوفة"}</button></div></div>
  <div class="card"><label style="margin-top:0">ميزانية الدورة كاملة (ر.ع) — من ٢٠ إلى ١٩</label>
  <div class="copy-row"><input id="monthBudgetInput" inputmode="decimal" value="${monthlyBudget||""}" placeholder="مثال: 650"><button data-act="saveMonthBudget">حفظ</button></div>
  ${monthlyBudget?`<div class="mini-bar" style="height:12px;margin-top:14px"><i style="width:${Math.min(100,tot.expense/monthlyBudget*100)}%;background:${tot.expense>monthlyBudget?"var(--coral)":"linear-gradient(90deg,var(--emerald),var(--gold))"}"></i></div>
  <p style="font-weight:700;color:var(--muted)">صرفت ${fmt(tot.expense)} من ${fmt(monthlyBudget)} ر.ع</p>`:""}</div>
  <div class="card"><div class="section-head" style="margin-top:0"><h2>حدود التصنيفات</h2></div>
  ${cats.map(c=>{const spent=ct[c.name]||0,lim=+c.limit_amount||0,pct=lim?Math.min(100,spent/lim*100):0,s=catStyle(c.name);
    return `<div class="budget-row">${tile(c.name,1)}<div class="grow"><b>${esc(c.name)}</b>
    <div class="mini-bar"><i style="width:${pct}%;background:${lim&&spent>=lim?"var(--coral)":lim&&spent>=lim*.8?"#d9a94f":s.fg}"></i></div>
    <small class="${lim&&spent>lim?"over":""}" style="color:var(--muted);font-weight:700">${fmt(spent)}${lim?" من "+fmt(lim)+" ر.ع · "+fmt0(spent/lim*100)+"٪":" ر.ع"}${lim&&spent>=lim?' <span class="budget-pill bad">تجاوزت الحد</span>':lim&&spent>=lim*.8?' <span class="budget-pill warn">تنبيه: اقتربت من الحد</span>':""}</small></div>
    <input inputmode="decimal" data-limit="${c.id}" value="${lim||""}" placeholder="الحد"></div>`}).join("")}
  <button class="primary" data-act="saveLimits">حفظ الحدود</button></div>
  <div class="card"><div class="section-head" style="margin-top:0"><h2>تصنيف جديد</h2></div>
  <input id="newCatName" placeholder="اسم التصنيف، مثال: صحة">
  <button class="ghost" data-act="addCat">إضافة التصنيف</button></div>
  </div>`;
}

/* ---------- إشعارات العمليات البنكية ---------- */
function urlB64ToUint8(s){const pad="=".repeat((4-s.length%4)%4);const b=atob((s+pad).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(b,c=>c.charCodeAt(0))}
function pushSupported(){return "serviceWorker"in navigator&&"PushManager"in window&&"Notification"in window}
async function currentPushSub(){if(!pushSupported())return null;const reg=await navigator.serviceWorker.ready;return reg.pushManager.getSubscription()}
async function updatePushStatus(){
  const el=$("#pushStatus");if(!el)return;
  if(!pushSupported()){el.textContent="هذا المتصفح لا يدعم الإشعارات. افتح «مصروفي» من أيقونته على الشاشة الرئيسية؛ إن لم تكن مثبتة: زر المشاركة في سفاري ← «إضافة إلى الشاشة الرئيسية»، ثم افتحه من الأيقونة وفعّل الإشعارات هنا.";return}
  if(Notification.permission==="denied"){el.textContent="الإشعارات محظورة لهذا التطبيق. فعّلها من إعدادات آيفون ← الإشعارات ← مصروفي، ثم عد واضغط «تفعيل الإشعارات».";return}
  try{const sub=await currentPushSub();el.textContent=sub?"الإشعارات مفعّلة على هذا الهاتف ✅ سيصلك تنبيه عند كل خصم أو إيداع جديد.":"الإشعارات غير مفعّلة بعد. اضغط «تفعيل الإشعارات» ووافق على السماح."}
  catch(e){el.textContent="تعذر فحص حالة الإشعارات الآن."}
}
async function enablePush(){
  if(!pushSupported()){toast("افتح مصروفي من أيقونته على الشاشة الرئيسية لتفعيل الإشعارات");updatePushStatus();return}
  const perm=await Notification.requestPermission();
  if(perm!=="granted"){toast("لم يُسمح بالإشعارات");updatePushStatus();return}
  const reg=await navigator.serviceWorker.ready;
  let sub=await reg.pushManager.getSubscription();
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlB64ToUint8(VAPID_PUBLIC)});
  const r=await fetch(WORKER+"/subscribe?key="+encodeURIComponent(bankSecret()),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({subscription:sub.toJSON()})});
  if(!r.ok)throw new Error("subscribe");
  toast("فُعّلت الإشعارات ✅ جرّب «إرسال إشعار تجريبي»");
  updatePushStatus();
}
async function disablePush(){
  const sub=await currentPushSub();
  if(sub){
    await fetch(WORKER+"/unsubscribe?key="+encodeURIComponent(bankSecret()),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({endpoint:sub.endpoint})}).catch(()=>{});
    await sub.unsubscribe().catch(()=>{});
  }
  toast("أُوقفت الإشعارات على هذا الهاتف");updatePushStatus();
}
async function testPush(){
  const sub=await currentPushSub();
  if(!sub){toast("فعّل الإشعارات أولًا");return}
  const r=await fetch(WORKER+"/test-push?key="+encodeURIComponent(bankSecret()),{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"});
  const d=await r.json().catch(()=>({}));
  toast(d.sent?"أُرسل الإشعار التجريبي، انظر أعلى شاشتك":"تعذر إرسال الإشعار التجريبي الآن");
}
function fmtConnTime(iso){
  if(!iso)return "لا يوجد بعد";
  try{return new Intl.DateTimeFormat("ar-OM",{timeZone:"Asia/Muscat",dateStyle:"medium",timeStyle:"short"}).format(new Date(iso))}catch(e){return iso}
}
async function updateConnectionStatus(){
  const el=$("#connStatus");if(!el)return;
  el.textContent="جارٍ فحص الاتصال…";
  try{
    const r=await fetch(WORKER+"/status?key="+encodeURIComponent(bankSecret()));
    if(!r.ok)throw new Error("status");
    const d=await r.json();
    const outcome={filed:"سُجّلت تلقائيًا",review:"بانتظار المراجعة",duplicate:"مكررة (لم تُشعِر)",ignored:"متجاهلة (إعلان/تنبيه)"}[d.lastOutcome]||"—";
    el.innerHTML="آخر رسالة وصلت من أتمتاتك: <b>"+esc(fmtConnTime(d.lastReceivedAt))+"</b><br>آخر عملية مقبولة: <b>"+esc(fmtConnTime(d.lastAcceptedAt))+"</b> · نتيجتها: <b>"+esc(outcome)+"</b><br>رسائل منتظرة في الصندوق: <b>"+esc(d.queued??0)+"</b> · اشتراكات إشعارات مسجلة: <b>"+esc(d.pushSubscriptions??0)+"</b><br>آخر إشعار تجريبي: <b>"+esc(fmtConnTime(d.lastTestPushAt))+"</b>"+(d.lastTestPushAt?" · أُرسل إلى <b>"+esc(d.lastTestPushSent??0)+"</b> جهاز":"")+(d.lastPushAt?"<br>إشعار آخر عملية: <b>"+esc(fmtConnTime(d.lastPushAt))+"</b> · أُرسل إلى <b>"+esc(d.lastPushSent??0)+"</b> جهاز"+((d.lastPushSent??0)===0?" — ⚠️ وصلت العملية ولم يخرج إشعارها: فعّل الإشعارات من قسمها أسفل ثم «إرسال إشعار تجريبي»":""):"")+(d.lastReceivedViaNewAt?"<br>آخر رسالة عبر الرابط الجديد: <b>"+esc(fmtConnTime(d.lastReceivedViaNewAt))+"</b>":"")+(d.lastOldLinkRejectedAt?"<br>⚠️ أتمتة حاولت الإرسال عبر الرابط القديم المنتهي: <b>"+esc(fmtConnTime(d.lastOldLinkRejectedAt))+"</b>":"")+"<br>مسار البريد الاحتياطي: <b>مفعّل لبنك مسقط</b> (تنبيهات البريد فقط، وصحار لا تصله تنبيهات بريدية)"+(d.lastEmailBackupAt?"<br>آخر عملية سجّلها البريد الاحتياطي: <b>"+esc(fmtConnTime(d.lastEmailBackupAt))+"</b>":"")+"<br><small>إن وصلتك رسالة بنك ولم يتغير «آخر رسالة وصلت»، فالأتمتة لم تنطلق أو رابطها مختلف.</small>";
    const gb=$("#graceBox"),eb=$("#endGraceBtn");
    if(gb&&eb){
      if(d.graceUntil){gb.hidden=false;eb.hidden=false;
        gb.innerHTML="⚠️ الرابط القديم ما زال يستقبل مؤقتًا (إرسال فقط) حتى <b>"+esc(fmtConnTime(d.graceUntil))+"</b> أو حتى تنهيه بنفسك. حدّث كل أتمتاتك بالرابط الجديد أعلاه، ثم اضغط «إنهاء الرابط القديم نهائيًا»."+(d.lastReceivedViaOldAt?"<br>آخر رسالة وصلت عبر الرابط القديم: <b>"+esc(fmtConnTime(d.lastReceivedViaOldAt))+"</b> — إن كانت بعد تحديثك، فأتمتة ما زالت على القديم.":"");
      }else{gb.hidden=true;eb.hidden=true}
    }
  }catch(e){el.textContent="تعذر فحص الاتصال الآن، جرّب لاحقًا."}
}
function bankSecret(){let s=localStorage.getItem("masroufi_bank_secret");if(!s){const a=new Uint8Array(24);crypto.getRandomValues(a);s=[...a].map(x=>x.toString(16).padStart(2,"0")).join("");localStorage.setItem("masroufi_bank_secret",s)}return s}
/* المفتاح مربوط بالحساب لا بالجهاز: حذف الأيقونة وإعادة إضافتها كان يولّد مفتاحًا جديدًا
   بينما الأتمتات ترسل للقديم، فلا تصل العمليات ولا الإشعارات. يُحفظ في بيانات الحساب
   ويُستعاد عند كل دخول، ويمكن استرجاع رابط الأتمتات القديم بلصقه في الإعدادات. */
const validBankSecret=s=>/^[a-f0-9]{32,128}$/i.test(String(s||""));
async function persistBankSecret(s){
  s=String(s).toLowerCase();
  try{const u=await sb("/auth/v1/user",{method:"PUT",body:JSON.stringify({data:{...(session.user.user_metadata||{}),masroufi_bank_secret:s}})});
    if(!u||!u.user_metadata||String(u.user_metadata.masroufi_bank_secret||"").toLowerCase()!==s)return false;
    session.user.user_metadata=u.user_metadata;
    localStorage.setItem("masroufi_session",JSON.stringify(session));return true}catch(e){return false}
}
async function syncBankSecretWithAccount(){
  const meta=session?.user?.user_metadata?.masroufi_bank_secret;
  const local=localStorage.getItem("masroufi_bank_secret");
  // بعد تدوير الرابط: إن لم يثبت حفظ الجديد في الحساب بعد، لا نرجع للقديم من بيانات الحساب
  if(localStorage.getItem("masroufi_bank_secret_pending")&&validBankSecret(local)){
    if(validBankSecret(meta)&&String(meta).toLowerCase()===local.toLowerCase()){localStorage.removeItem("masroufi_bank_secret_pending");return}
    if(await persistBankSecret(local))localStorage.removeItem("masroufi_bank_secret_pending");
    return;
  }
  if(validBankSecret(meta)){const key=String(meta).toLowerCase();if(localStorage.getItem("masroufi_bank_secret")!==key)localStorage.setItem("masroufi_bank_secret",key);return}
  await persistBankSecret(bankSecret());
}
async function ensurePushRegistered(){
  try{if(!pushSupported()||Notification.permission!=="granted")return;
    const sub=await currentPushSub();if(!sub)return;
    await fetch(WORKER+"/subscribe?key="+encodeURIComponent(bankSecret()),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({subscription:sub.toJSON()})});
  }catch(e){}
}
async function restoreBankLink(raw){
  const m=String(raw||"").match(/[?&]key=([a-f0-9]{32,128})/i)||String(raw||"").trim().match(/^([a-f0-9]{32,128})$/i);
  if(!m||!validBankSecret(m[1])){toast("الصق رابط الاستقبال كاملًا من إحدى أتمتاتك في الاختصارات");return false}
  const previous=localStorage.getItem("masroufi_bank_secret");
  const restored=m[1].toLowerCase();
  localStorage.setItem("masroufi_bank_secret",restored);
  if(!await persistBankSecret(restored)){
    if(previous)localStorage.setItem("masroufi_bank_secret",previous);else localStorage.removeItem("masroufi_bank_secret");
    toast("تعذر حفظ الرابط في حسابك، فلم يتغير رابط التطبيق. جرّب الاستعادة مرة أخرى");
    return false;
  }
  await ensurePushRegistered();
  await syncBankConfig();
  render();
  toast("استُعيد رابط أتمتاتك ✅ أفحص الرسائل الواصلة الآن");
  await checkInbox(true);
  return true;
}
function newBankSecret(){const a=new Uint8Array(24);crypto.getRandomValues(a);return[...a].map(x=>x.toString(16).padStart(2,"0")).join("")}
/* تدوير الرابط السري: الجديد يصير مرجع الحساب والصندوق والإشعارات، والقديم يبقى
   يستقبل من الأتمتات مؤقتًا (إرسال فقط) حتى يحدّثها كلها ثم ينهيه بنفسه. */
async function rotateBankLink(){
  if(!confirm("إنشاء رابط سري جديد؟\n\n• انسخ الرابط الجديد من هنا والصقه في كل أتمتاتك في «الاختصارات» بدل القديم، دون تغيير أي شيء آخر فيها.\n• الرابط القديم يبقى يستقبل رسائل الأتمتات مؤقتًا حتى تحدّثها كلها، ثم اضغط «إنهاء الرابط القديم» فيوقف نهائيًا.\n• لا تصوّر الرابط الجديد ولا ترسله لأحد."))return;
  const prev=bankSecret();const next=newBankSecret();
  try{
    const r=await fetch(WORKER+"/rotate?key="+encodeURIComponent(prev),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({newKey:next})});
    const d=await r.json().catch(()=>({}));
    if(!r.ok||!d.ok)throw new Error("rotate");
  }catch(e){toast("تعذر إنشاء الرابط الجديد، لم يتغير رابطك الحالي. جرّب مرة أخرى");return}
  localStorage.setItem("masroufi_bank_secret",next);
  localStorage.setItem("masroufi_bank_secret_pending","1");
  if(await persistBankSecret(next))localStorage.removeItem("masroufi_bank_secret_pending");
  await ensurePushRegistered();
  await syncBankConfig();
  render();
  try{await navigator.clipboard.writeText(WORKER+"/inbox?key="+next);toast("أُنشئ رابطك السري الجديد ونُسخ ✅ الصقه في كل أتمتاتك")}catch(e){toast("أُنشئ رابطك السري الجديد ✅ اضغط «نسخ» والصقه في كل أتمتاتك")}
  await checkInbox(false);
}
async function endOldBankLink(){
  if(!confirm("هل حدّثت كل أتمتاتك بالرابط الجديد؟\nإنهاء الرابط القديم يوقفه نهائيًا، وأي أتمتة ما زالت عليه لن تصل رسائلها."))return;
  try{
    const r=await fetch(WORKER+"/end-grace?key="+encodeURIComponent(bankSecret()),{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"});
    const d=await r.json().catch(()=>({}));
    if(!r.ok||!d.ok)throw new Error("end");
  }catch(e){toast("تعذر إنهاء الرابط القديم الآن، جرّب مرة أخرى");return}
  toast("أُنهي الرابط القديم نهائيًا ✅ رابطك الجديد وحده يعمل الآن");
  render();
}
function renderSettings(){
  const url=WORKER+"/inbox?key="+bankSecret();
  $("#app").innerHTML=`<div class="screen">${topBar("الإعدادات",username)}
  <div class="card"><div class="section-head" style="margin-top:0"><h2>بنوكي</h2></div>
  <p style="line-height:1.9;font-weight:600;color:var(--muted)">قائمتك المفضلة من البنوك التجارية في عُمان. ما تختاره هنا يظهر وحده عند إدخال العمليات وفلترتها وحسب الحساب.</p>
  ${favBankList().length?`<div class="chips bank-chips" style="margin:6px 0">${favBankList().map(b=>`<span class="chip bank-chip on">${bankLogo(b.id)?`<img src="${bankLogo(b.id)}" alt="">`:""}${esc(b.name)}</span>`).join("")}</div>`:`<p class="hint fav-hint">لم تختر أي بنك بعد.</p>`}
  <button class="ghost" data-act="openFavBanks">إضافة / تعديل بنوكي</button></div>
  <div class="card"><div class="section-head" style="margin-top:0"><h2>رسائل البنك التلقائية</h2></div>
  <p style="line-height:1.9;font-weight:600;color:var(--muted)">آيفون يمنع قراءة رسائل SMS من التطبيقات، فالحل أتمتة «الاختصارات» مرة واحدة: عند وصول رسالة من بنكك ترسلها لمصروفي فيسجل الواضحة في مكانها الصحيح ويترك المبهمة بانتظار مراجعتك، ويتجاهل الإعلانات والتنبيهات.</p>
  <ol class="steps">
  <li>افتح تطبيق <b>الاختصارات</b> ← تبويب <b>الأتمتة</b> ← <b>+</b> ← <b>رسالة</b>.</li>
  <li>في «المرسل» اختر اسم/رقم بنكك، وفعّل <b>تشغيل فورًا</b> دون سؤال.</li>
  <li>أضف إجراء <b>إحضار محتويات الرابط</b> والصق الرابط السري أسفل.</li>
  <li>غيّر الطريقة إلى <b>POST</b>، وفي «نص الطلب» اختر <b>JSON</b>، أضف حقلًا اسمه <b>text</b> وقيمته متغير <b>رسالة</b> ثم اختر <b>المحتوى</b>.</li>
  <li>احفظ. العملية الواضحة تُسجَّل تلقائيًا في تصنيفها، والمبهمة تصلك هنا في «بانتظار المراجعة».</li></ol>
  <label>رابطك السري الخاص (لا تشاركه)</label>
  <div class="copy-row"><input id="bankUrl" readonly value="${esc(url)}"><button data-act="copyBank">نسخ</button></div>
  <button class="ghost" data-act="rotateBank">إنشاء رابط سري جديد</button>
  <div id="graceBox" class="info" hidden></div>
  <button class="ghost" id="endGraceBtn" data-act="endOldBank" hidden>حدّثت كل أتمتاتي — إنهاء الرابط القديم نهائيًا</button>
  <label>عندك أتمتات مبنية برابط سابق؟ الصق رابطها هنا مرة واحدة ليعود التطبيق والأتمتات على نفس الرابط (انسخه من إجراء «إحضار محتويات الرابط» في إحدى أتمتاتك، ولا ترسله لأحد)</label>
  <div class="copy-row"><input id="restoreBankUrl" dir="ltr" placeholder="https://…/inbox?key=…"><button data-act="restoreBank">استعادة</button></div>
  <button class="ghost" data-act="checkInbox">فحص الرسائل الواصلة الآن</button>
  <div id="connStatus" class="info">فحص الاتصال: اضغط الزر أسفل لعرض آخر رسالة وصلت من أتمتاتك.</div>
  <button class="ghost" data-act="connStatus">فحص الاتصال</button>
  <button class="ghost" data-act="paste">لصق رسالة بنك يدويًا</button>
  <div class="row-between" style="margin-top:14px"><span><b>التصنيف التلقائي</b><br><small style="color:var(--muted);font-weight:700">العملية الواضحة (راتب، كاش باك، رسوم، جهة معروفة أو صنّفتها من قبل، تحويل من شخص) تُسجَّل في مكانها الصحيح وتُعلَّم «صُنّفت تلقائيًا»؛ والمبهمة تبقى بانتظار مراجعتك. رسائل الإعلانات والصيانة والاكتتاب تُتجاهل كليًا.</small></span>
  <button class="ghost" data-act="toggleAuto" style="width:auto;flex:none">${autoClassifyOn()?"مفعّل ✅":"موقوف"}</button></div>
  <div class="row-between" style="margin-top:14px"><span><b>تنبيهات الميزانية</b><br><small style="color:var(--muted);font-weight:700">إشعار عند بلوغ ٨٠٪ و١٠٠٪ من حد أي تصنيف أو ميزانية الدورة، مرة واحدة لكل حد في الدورة.</small></span>
  <button class="ghost" data-act="toggleBudgetAlerts" style="width:auto;flex:none">${budgetAlertsOn()?"مفعّلة ✅":"موقوفة"}</button></div>
  <div class="row-between" style="margin-top:14px"><span><b>إشعار ملخص نهاية الدورة</b><br><small style="color:var(--muted);font-weight:700">يوم ٢٠ من كل شهر يصلك إشعار أن ملخص الدورة المنتهية (٢٠ إلى ١٩) جاهز في «ملخص الدورة».</small></span>
  <button class="ghost" data-act="toggleSummaryPush" style="width:auto;flex:none">${summaryPushOn()?"مفعّل ✅":"موقوف"}</button></div></div>
  <div class="card"><div class="section-head" style="margin-top:0"><h2>إشعارات العمليات البنكية</h2></div>
  <p style="line-height:1.9;font-weight:600;color:var(--muted)">فعّلها ليصلك إشعار فوري على هاتفك عند وصول خصم أو إيداع جديد من بنوكك، دون فتح التطبيق. تعمل من أيقونة «مصروفي» المثبتة على الشاشة الرئيسية.</p>
  <div id="pushStatus" class="info">جارٍ فحص حالة الإشعارات…</div>
  <button class="primary" data-act="enablePush">تفعيل الإشعارات</button>
  <button class="ghost" data-act="testPush">إرسال إشعار تجريبي</button>
  <button class="ghost" data-act="disablePush">إيقاف الإشعارات</button></div>
  <div class="card"><div class="section-head" style="margin-top:0"><h2>حسابك وكلمة المرور</h2></div>
  <p style="line-height:1.9;font-weight:600;color:var(--muted)">اسم مستخدمك: <b>${esc(username||"—")}</b>${session?.user?.email&&!/@masroofy\.local$/i.test(session.user.email)?`<br>بريدك: <b dir="ltr">${esc(session.user.email)}</b> — تدخل به أو باسم المستخدم، واستعادة كلمة المرور تصله.`:" — حساب قديم باسم مجرد غير مربوط ببريد."}<br>غيّر كلمة مرورك هنا وأنت مسجّل، واحفظها في تطبيق «كلمات المرور» بآيفونك.</p>
  <label>كلمة المرور الجديدة</label><input id="newPass" type="password" autocomplete="new-password" placeholder="٦ أحرف على الأقل">
  <label>تأكيد كلمة المرور</label><input id="newPass2" type="password" autocomplete="new-password" placeholder="••••••••">
  <button class="ghost" data-act="changePass">تغيير كلمة المرور</button></div>
  <div class="card"><div class="row-between"><span>عدد العمليات</span><b>${txs.length}</b></div>
  <div class="row-between"><span>بانتظار المراجعة</span><b>${pending.length}</b></div>
  <button class="ghost" data-act="export">${"تصدير بياناتي (JSON)"}</button>
  <button class="ghost" data-act="closePeriod">إغلاق الفترة وأرشفتها</button>
  <button class="danger-btn" data-act="logout">تسجيل الخروج</button></div>
  <p class="support">للدعم: support@byyassmin.com</p></div>`;
  setTimeout(()=>{updatePushStatus();updateConnectionStatus()},0);
}
function renderConfirmEmail(email){
  $("#bottomNav").hidden=true;
  $("#app").innerHTML=`<div class="auth"><div class="auth-hero"><img class="brand-mark" src="icon-symbol-512.png?v=20270101-1" alt="مصروفي"><h1>مصروفي</h1><p>تأكيد البريد الإلكتروني</p></div>
  <div class="card">
  <div class="info" style="line-height:1.9;text-align:start">أرسلنا رابط التأكيد إلى بريدك <b dir="ltr">${esc(email)}</b>، افتحه ثم سجّل دخولك. إن لم تجد الرسالة ابحث في «البريد غير المرغوب».</div>
  <div id="confirmMsg"></div>
  <button class="primary" id="confirmLoginBtn">فتحت الرابط، سجّل دخولي</button>
  <button class="ghost" id="resendBtn">إعادة إرسال رسالة التأكيد</button>
  </div>
  <p class="support">للدعم: support@byyassmin.com</p></div>`;
  $("#confirmLoginBtn").onclick=()=>renderAuth();
  $("#resendBtn").onclick=async()=>{
    const msg=$("#confirmMsg"),btn=$("#resendBtn");btn.disabled=true;
    try{
      await sb("/auth/v1/resend?redirect_to="+encodeURIComponent(authRedirect()),{method:"POST",body:JSON.stringify({type:"signup",email})});
      msg.innerHTML=`<div class="info">أعدنا إرسال رابط التأكيد إلى بريدك، افتحه ثم سجّل دخولك.</div>`;
    }catch(e){
      msg.innerHTML=`<div class="err">${/rate|too many|seconds/i.test(e.message)?"انتظر قليلًا ثم أعد الإرسال، فالرسائل محدودة بوقت بين كل رسالة وأخرى.":"تعذر إعادة الإرسال الآن، حاول بعد قليل."}</div>`;
    }
    setTimeout(()=>{btn.disabled=false},30000);
  };
}
function renderAuth(){
  $("#app").innerHTML=`<div class="auth"><div class="auth-hero"><img class="brand-mark" src="icon-symbol-512.png?v=20270101-1" alt="مصروفي"><h1>مصروفي</h1><p>مصروفاتك مرتبة، ورسائل بنكك تُسجَّل عنك</p></div>
  <div class="card"><div class="seg"><button id="tabLogin" class="on-inc">تسجيل الدخول</button><button id="tabSignup">حساب جديد</button></div>
  <label id="authUserLabel">اسم المستخدم أو البريد الإلكتروني</label><input id="authUser" autocomplete="username" placeholder="اسمك أو بريدك">
  <div id="emailRow" hidden><label>البريد الإلكتروني</label><input id="authEmail" type="email" autocomplete="email" inputmode="email" dir="ltr" style="text-align:left" placeholder="name@example.com">
  <p class="hint" style="margin-top:6px">يصلك رابط تأكيد على هذا البريد لتفعيل حسابك، وبه تستعيد كلمة المرور إن نسيتها.</p></div>
  <label>كلمة المرور</label><input id="authPass" type="password" autocomplete="current-password" placeholder="••••••••">
  <div id="authMsg">${recoveryError?`<div class="err">${esc(recoveryError)}</div>`:""}</div>
  <button class="primary" id="authBtn">دخول</button>
  <button class="link" id="forgotBtn" style="display:block;margin:14px auto 0">نسيت اسم المستخدم أو كلمة المرور؟</button>
  <div id="forgotBox" hidden><div class="info" style="line-height:1.9;text-align:start"><b>حسابك الجديد ببريد حقيقي؟</b> اكتب بريدك أسفل وسنرسل لك رابط استعادة كلمة المرور.<br><b>حسابك القديم باسم مجرد؟</b> اسم المستخدم هو الاسم الذي اخترته عند إنشاء الحساب، وحروف الإنجليزية الكبيرة والصغيرة لا تفرق، وهو غير مربوط ببريد فلا تصله رسالة استعادة. ابحث في تطبيق «كلمات المرور» بآيفونك عن turkik69.github.io فقد تكون كلمة المرور محفوظة، وإن تعذّر كل ذلك أنشئ حسابًا جديدًا ببريدك أو تواصل مع الدعم: support@byyassmin.com</div>
  <label>بريدك الإلكتروني لاستعادة كلمة المرور</label><input id="forgotEmail" type="email" autocomplete="email" inputmode="email" dir="ltr" style="text-align:left" placeholder="name@example.com">
  <button class="ghost" id="recoverBtn">أرسل رابط استعادة كلمة المرور</button>
  <div id="recoverMsg"></div></div></div>
  <p class="support">بياناتك محفوظة في حسابك، ولا يراها غيرك</p></div>`;
  let mode="login";
  const setMode=m=>{mode=m;$("#tabLogin").className=m==="login"?"on-inc":"";$("#tabSignup").className=m==="signup"?"on-inc":"";$("#authBtn").textContent=m==="login"?"دخول":"إنشاء الحساب";$("#emailRow").hidden=m!=="signup";$("#authUserLabel").textContent=m==="login"?"اسم المستخدم أو البريد الإلكتروني":"اسم المستخدم";$("#authUser").placeholder=m==="login"?"اسمك أو بريدك":"اسمك";$("#authPass").autocomplete=m==="login"?"current-password":"new-password"};
  $("#tabLogin").onclick=()=>setMode("login");$("#tabSignup").onclick=()=>setMode("signup");
  $("#forgotBtn").onclick=()=>{const b=$("#forgotBox");b.hidden=!b.hidden;if(!b.hidden&&isEmail($("#authUser").value))$("#forgotEmail").value=$("#authUser").value.trim()};
  $("#recoverBtn").onclick=async()=>{
    const email=$("#forgotEmail").value.trim().toLowerCase(),msg=$("#recoverMsg");
    if(!isEmail(email)){msg.innerHTML=`<div class="err">اكتب بريدًا إلكترونيًا صحيحًا</div>`;return}
    $("#recoverBtn").disabled=true;
    try{
      await sb("/auth/v1/recover?redirect_to="+encodeURIComponent(authRedirect()),{method:"POST",body:JSON.stringify({email})});
      msg.innerHTML=`<div class="info">إن كان هذا البريد مسجلًا في مصروفي، فسيصلك رابط استعادة كلمة المرور. افتحه وضع كلمة جديدة.</div>`;
    }catch(e){
      msg.innerHTML=`<div class="err">${/rate|too many|seconds/i.test(e.message)?"انتظر قليلًا ثم حاول مرة أخرى، فالرسائل محدودة بوقت بين كل رسالة وأخرى.":"تعذر إرسال رابط الاستعادة الآن، حاول بعد قليل."}</div>`;
    }
    setTimeout(()=>{$("#recoverBtn").disabled=false},30000);
  };
  $("#authBtn").onclick=async()=>{
    const u=$("#authUser").value.trim(),p=$("#authPass").value,msg=$("#authMsg");
    const email=mode==="signup"?$("#authEmail").value.trim().toLowerCase():"";
    if(!u||!p){msg.innerHTML=`<div class="err">اكتب اسم المستخدم وكلمة المرور</div>`;return}
    if(mode==="signup"&&!isEmail(email)){msg.innerHTML=`<div class="err">اكتب بريدًا إلكترونيًا صحيحًا، فعليه يصلك رابط تأكيد حسابك</div>`;return}
    if(mode==="signup"&&p.length<6){msg.innerHTML=`<div class="err">كلمة المرور ٦ أحرف على الأقل</div>`;return}
    $("#authBtn").disabled=true;
    try{
      if(mode==="signup"){
        const d=await sb("/auth/v1/signup?redirect_to="+encodeURIComponent(authRedirect()),{method:"POST",body:JSON.stringify({email,password:p,data:{username:u}})});
        rememberUsername(u,email);
        if(d?.access_token){
          session=d;localStorage.setItem("masroufi_session",JSON.stringify(session));
          await loadAll();screen="home";render();checkInbox(false);toast("تم إنشاء حسابك، أهلًا بك في مصروفي");
          return;
        }
        if(d?.user&&Array.isArray(d.user.identities)&&d.user.identities.length===0){
          msg.innerHTML=`<div class="err">هذا البريد مسجل في مصروفي من قبل. سجّل دخولك به، أو استعد كلمة المرور من «نسيت اسم المستخدم أو كلمة المرور؟» أسفل.</div>`;
          $("#authBtn").disabled=false;return;
        }
        renderConfirmEmail(email);return;
      }else{
        const loginEmail=emailForLogin(u);
        try{
          session=await sb("/auth/v1/token?grant_type=password",{method:"POST",body:JSON.stringify({email:loginEmail,password:p})});
        }catch(e){
          if(e.code==="email_not_confirmed"||/email not confirmed/i.test(e.message)){renderConfirmEmail(loginEmail);return}
          throw e;
        }
        localStorage.setItem("masroufi_session",JSON.stringify(session));
        await loadAll();screen="home";render();checkInbox(false);toast("أهلًا بك في مصروفي");
      }
    }catch(e){
      const m=e.message||"";
      msg.innerHTML=`<div class="err">${e.code==="network"?NET_ERR:mode==="login"?"اسم المستخدم أو البريد أو كلمة المرور غير صحيحة":/already registered|already exists/i.test(m)?"هذا البريد مسجل في مصروفي من قبل، سجّل دخولك به":/password/i.test(m)?"كلمة المرور ضعيفة، اجعلها ٦ أحرف على الأقل":/invalid.*email|email.*invalid/i.test(m)?"البريد الإلكتروني غير صحيح":/rate|too many/i.test(m)?"محاولات كثيرة، انتظر قليلًا ثم حاول مرة أخرى":"تعذر إتمام العملية الآن، حاول مرة أخرى بعد قليل."}</div>`;
    }
    $("#authBtn").disabled=false;
  };
}
/* ---------- النوافذ ---------- */
function openSheet(html){$("#sheetRoot").innerHTML=`<div class="sheet-back" data-act="closeSheet"><div class="sheet"><div class="sheet-grab"></div>${html}</div></div>`}
function closeSheet(){$("#sheetRoot").innerHTML=""}
function catOptions(sel){const extra=[TRANSFER_CAT,OWN_CAT].filter(c=>sel===c&&!cats.some(x=>x.name===c)).map(c=>`<option selected>${c}</option>`).join("");return extra+cats.map(c=>`<option ${c.name===sel?"selected":""}>${esc(c.name)}</option>`).join("")}
function openPaste(){
  openSheet(`<h2>لصق رسالة البنك</h2><p class="hint">الصق نص رسالة البنك كما وصلتك: الواضحة تُسجَّل في تصنيفها الصحيح، والمبهمة تنتظر مراجعتك، والإعلانية تُتجاهل.</p>
  <textarea id="smsText" rows="5" placeholder="مثال: تم خصم OMR 12.500 لدى LULU HYPERMARKET بتاريخ 2026-12-23. الرصيد OMR 340.200"></textarea>
  <button class="primary" data-act="parsePaste">استخراج وتسجيل</button>`);
  setTimeout(()=>$("#smsText")?.focus(),80);
}
function openReview(){
  if(!pending.length){openSheet(`<h2>بانتظار المراجعة</h2><div class="empty">${tileIcon("check","#e2f5ea","#159a6c")}لا عمليات بانتظار المراجعة</div>
  <button class="ghost" data-act="paste">لصق رسالة بنك</button>`);return}
  openSheet(`<h2>بانتظار المراجعة (${pending.length})</h2><p class="hint">عدّل العنصر المصروف لأجله والتصنيف والمبلغ، ثم اعتمد العملية لتُحسب في مصروفاتك.</p>
  ${pending.map(p=>`<div class="card review-card" data-pid="${p.id}">
    <span class="pill">${icon("bank",2)} ${p.source==="shortcut"?"وصلت تلقائيًا من البنك":"رسالة ملصوقة"}</span>
    ${p.transfer?`<span class="pill pill-trf">⇄ ${p.ownTransfer?"تحويل بين حساباتك — لا يُحسب مصروفًا ولا دخلًا":"سحب نقدي — تحويل إلى محفظة النقدي، لا يُحسب مصروفًا"}</span>`:""}
    <label>المبلغ (ر.ع)</label><input class="p-amt" inputmode="decimal" value="${p.amount??""}" placeholder="لم يُستخرج، اكتبه">
    <label>${p.type==="income"?"من أين دخل المبلغ / المرسِل":p.transfer?"ملاحظة":"العنصر المصروف لأجله / الجهة"}</label><input class="p-note" value="${esc(p.merchant||"")}" placeholder="${p.type==="income"?"اسم الشخص أو الجهة المرسِلة":"مثال: وقود، راشن، فاتورة"}">
    ${p.transfer?"":`<label>التصنيف</label><select class="p-cat">${catOptions(p.category)}</select>`}
    <button class="ghost" data-act="ptype" data-id="${p.id}" style="margin-top:10px">${p.transfer?"ليس سحبًا نقديًا، اعتبره مصروفًا":"اعتباره سحبًا نقديًا (تحويل للنقدي)"}</button>
    <label>الحساب / البنك</label>${bankPicker(p.bank||detectBank(p.raw||""),"pbank")}
    <label>التاريخ</label><input class="p-date" type="date" value="${p.date}">
    ${p.balance!=null?`<p style="font-weight:700;color:var(--muted)">الرصيد بعد العملية: ${fmt(p.balance)} ر.ع</p>`:""}
    <div class="raw">${esc(p.raw)}</div>
    <button class="primary" data-act="approvePending" data-id="${p.id}">اعتماد وتسجيل</button>
    <button class="danger-btn" data-act="rejectPending" data-id="${p.id}">تجاهل هذه العملية</button>
  </div>`).join("")}`);
}
function openEditTx(t){
  openSheet(`<h2>تحرير العملية</h2><p class="hint">عدّل أي عنصر ثم احفظ.</p>
  <div class="seg"><button id="eTypeExp" class="${t.type!=="income"&&!isTransfer(t)?"on-exp":""}">مصروف</button><button id="eTypeInc" class="${t.type==="income"?"on-inc":""}">دخل</button><button id="eTypeTrf" class="${isTransfer(t)?"on-trf":""}">سحب نقدي</button></div>
  <label>المبلغ (ر.ع)</label><input id="eAmt" inputmode="decimal" value="${t.amount}">
  <label>${t.type==="income"?"من أين دخل المبلغ / المرسِل":"العنصر المصروف لأجله / الجهة"}</label><input id="eNote" value="${esc(t.note||"")}">
  <label>التصنيف</label><select id="eCat">${catOptions(t.category)}</select>
  <label>الحساب / البنك</label>${bankPicker(txBank(t),"ebank")}
  <label>التاريخ</label><input id="eDate" type="date" value="${t.date}">
  <button class="primary" data-act="saveTx" data-id="${t.id}">حفظ التعديل</button>
  <button class="danger-btn" data-act="deleteTx" data-id="${t.id}">حذف العملية</button>`);
  let type=isTransfer(t)?"transfer":t.type,bank=txBank(t);
  openEditTx._bank=()=>bank;openEditTx._setBank=v=>{bank=v};
  const segOn=()=>{$("#eTypeExp").className=type==="expense"?"on-exp":"";$("#eTypeInc").className=type==="income"?"on-inc":"";$("#eTypeTrf").className=type==="transfer"?"on-trf":""};
  $("#eTypeExp").onclick=()=>{type="expense";segOn()};
  $("#eTypeInc").onclick=()=>{type="income";segOn()};
  $("#eTypeTrf").onclick=()=>{type="transfer";segOn()};
  openEditTx._type=()=>type;
}

/* ---------- صندوق البنك ---------- */
async function checkInbox(announce=true){
  try{
    const r=await fetch(WORKER+"/inbox?key="+encodeURIComponent(bankSecret()));
    if(!r.ok)throw new Error("inbox");
    const d=await r.json();let added=0,filed=0;
    for(const item of d.items||[]){const res=await addPendingFromText(item.text,"shortcut",item.decision);
      if(res==="ok")added++;else if(res&&res.status==="filed")filed++}
    if((d.items||[]).length)await fetch(WORKER+"/ack?key="+encodeURIComponent(bankSecret()),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ids:(d.items||[]).map(i=>i.id)})});
    if(added||filed){render();await syncBankConfig();toast([filed?filed+" عملية سُجّلت تلقائيًا في تصنيفها":"",added?added+" عملية بانتظار مراجعتك":""].filter(Boolean).join("، "))}
    else if(announce)toast("لا رسائل جديدة واصلة");
    return added;
  }catch(e){if(announce)toast("تعذر فحص الرسائل، جرّب لاحقًا")}
}

/* ---------- الأحداث ---------- */
document.addEventListener("click",async e=>{
  const el=e.target.closest("[data-act]");if(!el)return;
  const act=el.dataset.act,id=el.dataset.id;
  try{
    if(act==="nav"){screen=id;if(id==="add"){addState={type:"expense",category:cats[0]?.name,note:"",amount:"",date:today(),bank:""}}render();window.scrollTo(0,0)}
    else if(act==="closeSheet"){if(e.target===el)closeSheet()}
    else if(act==="review")openReview();
    else if(act==="openSummary"){summaryMonth=curMonth();screen="summary";render();window.scrollTo(0,0)}
    else if(act==="summaryPrev"){summaryMonth=shiftMonth(summaryMonth||curMonth(),-1);renderSummary()}
    else if(act==="summaryNext"){const n=shiftMonth(summaryMonth||curMonth(),1);if(n<=curMonth()){summaryMonth=n;renderSummary()}}
    else if(act==="toggleBudgetAlerts"){localStorage.setItem("masroufi_budget_alerts",budgetAlertsOn()?"0":"1");await syncBankConfig();render();toast(budgetAlertsOn()?"فُعّلت تنبيهات الميزانية عند ٨٠٪ و١٠٠٪":"أُوقفت تنبيهات الميزانية");if(budgetAlertsOn())await evaluateBudgetAlerts()}
    else if(act==="toggleSummaryPush"){localStorage.setItem("masroufi_summary_push",summaryPushOn()?"0":"1");await syncBankConfig();render();toast(summaryPushOn()?"فُعّل إشعار ملخص نهاية الدورة":"أُوقف إشعار ملخص نهاية الدورة")}
    else if(act==="toggleAuto"){localStorage.setItem("masroufi_auto_classify",autoClassifyOn()?"0":"1");await syncBankConfig();render();toast(autoClassifyOn()?"فُعّل التصنيف التلقائي":"أُوقف التصنيف التلقائي، كل عملية ستنتظر مراجعتك")}
    else if(act==="paste")openPaste();
    else if(act==="parsePaste"){
      const text=$("#smsText").value.trim();if(!text){toast("الصق نص الرسالة أولًا");return}
      const r=await addPendingFromText(text,"paste");
      if(r==="dup"){toast("هذه الرسالة مسجلة من قبل، لن تتكرر");closeSheet();render()}
      else if(r==="ignored"){toast("هذه رسالة إعلانية أو تنبيه، تم تجاهلها");closeSheet();render()}
      else if(r&&r.status==="filed"){toast("سُجّلت تلقائيًا في «"+r.category+"»");closeSheet();render()}
      else{openReview();render()}
    }
    else if(act==="ptype"){const card=el.closest("[data-pid]"),p=pending.find(x=>x.id===id);
      if(p){const a=parseFloat(card.querySelector(".p-amt").value);if(a>0)p.amount=a;
        p.merchant=card.querySelector(".p-note").value;p.date=card.querySelector(".p-date").value;
        const catEl=card.querySelector(".p-cat");if(catEl)p.category=catEl.value;
        p.transfer=!p.transfer;if(p.transfer){p.type="expense";p.category=TRANSFER_CAT;if(!p.merchant)p.merchant=TRANSFER_CAT}
        savePending();openReview();}}
    else if(act==="approvePending"){
      const card=el.closest("[data-pid]"),p=pending.find(x=>x.id===id);
      const amount=parseFloat(card.querySelector(".p-amt").value);
      if(!amount||amount<=0){toast("اكتب المبلغ أولًا");return}
      const row={type:p.transfer?"expense":p.type,amount,category:p.transfer?(p.ownTransfer?OWN_CAT:TRANSFER_CAT):p.type==="income"?"دخل":card.querySelector(".p-cat").value,note:card.querySelector(".p-note").value.trim()||(p.transfer?(p.ownTransfer?OWN_CAT:TRANSFER_CAT):""),date:card.querySelector(".p-date").value||today(),user_id:userId};
      const saved=await insertTx(row,p.bank||detectBank(p.raw||""));
      if(saved)txs.unshift(saved);seenHashes.push(p.hash);pending=pending.filter(x=>x.id!==id);savePending();
      toast(p.ownTransfer?"سُجّل تحويلًا بين حساباتك، لا مصروفًا ولا دخلًا":p.transfer?"سُجّل السحب النقدي تحويلًا إلى محفظة النقدي":"سُجّلت العملية في مصروفاتك");pending.length?openReview():closeSheet();render();if(!p.transfer)await evaluateBudgetAlerts();await syncBankConfig();
    }
    else if(act==="rejectPending"){const p=pending.find(x=>x.id===id);if(p)seenHashes.push(p.hash);pending=pending.filter(x=>x.id!==id);savePending();pending.length?openReview():closeSheet();render();toast("تم تجاهلها")}
    else if(act==="preset"){const p=presets.find(x=>String(x.id)===id);addState={type:"expense",category:p.category,note:p.label,amount:"",date:today(),bank:""};screen="add";render();setTimeout(()=>$("#amtInput")?.focus(),80)}
    else if(act==="atype"){addState.type=id;addState.amount=$("#amtInput").value;addState.note=$("#noteInput").value;addState.date=$("#dateInput").value;renderAdd()}
    else if(act==="acat"){addState.category=id;addState.amount=$("#amtInput").value;addState.note=$("#noteInput").value;addState.date=$("#dateInput").value;renderAdd()}
    else if(act==="abank"){addState.bank=addState.bank===id?"":id;addState.amount=$("#amtInput").value;addState.note=$("#noteInput").value;addState.date=$("#dateInput").value;renderAdd()}
    else if(act==="ebank"){const cur=openEditTx._bank?openEditTx._bank():"";const v=cur===id?"":id;if(openEditTx._setBank)openEditTx._setBank(v);
      el.closest(".bank-grid").querySelectorAll(".bank-pick").forEach(b=>b.classList.toggle("on",b.dataset.id===v))}
    else if(act==="pbank"){const card=el.closest("[data-pid]"),p=pending.find(x=>x.id===card.dataset.pid);if(p){p.bank=p.bank===id?"":id;savePending();
      el.closest(".bank-grid").querySelectorAll(".bank-pick").forEach(b=>b.classList.toggle("on",b.dataset.id===p.bank))}}
    else if(act==="saveAdd"){
      const amount=parseFloat($("#amtInput").value);
      if(!amount||amount<=0){toast("اكتب المبلغ أولًا");return}
      const tr=addState.type==="transfer";
      const row={type:tr?"expense":addState.type,amount,category:tr?TRANSFER_CAT:addState.type==="income"?"دخل":addState.category,note:$("#noteInput").value.trim()||(tr?TRANSFER_CAT:""),date:$("#dateInput").value||today(),user_id:userId};
      el.disabled=true;
      const saved=await insertTx(row,addState.bank||"");
      if(saved)txs.unshift(saved);screen="home";render();toast(tr?"سُجّل السحب النقدي تحويلًا إلى محفظة النقدي":"حُفظت العملية");if(!tr)await evaluateBudgetAlerts();await syncBankConfig();
    }
    else if(act==="editTx"){const t=txs.find(x=>String(x.id)===id);if(t)openEditTx(t)}
    else if(act==="saveTx"){
      const amount=parseFloat($("#eAmt").value);if(!amount||amount<=0){toast("اكتب مبلغًا صحيحًا");return}
      const type=openEditTx._type();
      const patch={type:type==="transfer"?"expense":type,amount,note:$("#eNote").value.trim()||(type==="transfer"?TRANSFER_CAT:""),category:type==="transfer"?TRANSFER_CAT:type==="income"?"دخل":$("#eCat").value,date:$("#eDate").value};
      const bank=openEditTx._bank?openEditTx._bank():"";
      await patchTx(id,patch,bank);
      txs=txs.map(t=>String(t.id)===id?{...t,...patch,bank}:t);closeSheet();render();toast("حُفظ التعديل");await evaluateBudgetAlerts();await syncBankConfig();
    }
    else if(act==="deleteTx"){
      if(!confirm("حذف هذه العملية نهائيًا؟"))return;
      await sb("/rest/v1/transactions?id=eq."+id,{method:"DELETE"});
      txs=txs.filter(t=>String(t.id)!==id);await setTxBank(id,"");closeSheet();render();toast("حُذفت العملية");await syncBankConfig();
    }
    else if(act==="openFavBanks"){
      // احفظ سياق الشاشة الحالية حتى نعود إليها كما هي بعد اختيار البنوك
      if($("#eAmt")){const t=txs.find(x=>String(x.id)===($("[data-act=saveTx]")||{}).dataset?.id)||{};
        const draft={...t,amount:$("#eAmt").value,note:$("#eNote").value,date:$("#eDate").value,type:openEditTx._type?(openEditTx._type()==="transfer"?"expense":openEditTx._type()):t.type,category:openEditTx._type&&openEditTx._type()==="transfer"?TRANSFER_CAT:$("#eCat").value,bank:openEditTx._bank?openEditTx._bank():""};
        favBanksReturn=()=>openEditTx(draft);}
      else if(document.querySelector("[data-pid]")){
        for(const card of document.querySelectorAll("[data-pid]")){const p=pending.find(x=>x.id===card.dataset.pid);if(!p)continue;
          const a=parseFloat(card.querySelector(".p-amt").value);if(a>0)p.amount=a;
          p.merchant=card.querySelector(".p-note").value;p.category=card.querySelector(".p-cat").value;p.date=card.querySelector(".p-date").value;}
        savePending();favBanksReturn=()=>openReview();}
      else if($("#amtInput")){addState.amount=$("#amtInput").value;addState.note=$("#noteInput").value;addState.date=$("#dateInput").value;
        favBanksReturn=()=>{closeSheet();renderAdd()};}
      else favBanksReturn=()=>{closeSheet();render()};
      openFavBanks();
    }
    else if(act==="toggleFavBank"){await toggleFavBank(id);openFavBanks();
      toast((favBanks||[]).includes(id)?"أُضيف «"+bankName(id)+"» إلى بنوكك":"أُزيل «"+bankName(id)+"» من بنوكك");}
    else if(act==="closeFavBanks"){const back=favBanksReturn;favBanksReturn=null;if(back)back();else{closeSheet();render()}}
    else if(act==="ftype"){filterType=id;renderTxs()}
    else if(act==="fcat"){filterCat=filterCat===id?"الكل":id;renderTxs()}
    else if(act==="fbank"){filterBank=filterBank===id?"الكل":id;renderTxs()}
    else if(act==="saveMonthBudget"){
      const v=parseFloat($("#monthBudgetInput").value)||0;
      await sb("/rest/v1/app_settings?on_conflict=user_id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates"},body:JSON.stringify({user_id:userId,monthly_budget:v,period_start:periodStart})});
      monthlyBudget=v;render();toast("حُفظت ميزانية الدورة");await evaluateBudgetAlerts();await syncBankConfig();
    }
    else if(act==="saveLimits"){
      for(const inp of document.querySelectorAll("[data-limit]")){
        const v=parseFloat(inp.value)||0;
        await sb("/rest/v1/categories?id=eq."+inp.dataset.limit,{method:"PATCH",body:JSON.stringify({limit_amount:v})});
        const c=cats.find(x=>String(x.id)===inp.dataset.limit);if(c)c.limit_amount=v;
      }
      render();toast("حُفظت حدود التصنيفات");await evaluateBudgetAlerts();await syncBankConfig();
    }
    else if(act==="addCat"){
      const name=$("#newCatName").value.trim();if(!name){toast("اكتب اسم التصنيف");return}
      const data=await sb("/rest/v1/categories",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify({name,limit_amount:0,sort_order:cats.length,user_id:userId})});
      cats.push(data[0]);render();toast("أُضيف التصنيف");await syncBankConfig();
    }
    else if(act==="changePass"){
      const a=$("#newPass").value,b=$("#newPass2").value;
      if(a.length<6){toast("كلمة المرور ٦ أحرف على الأقل");return}
      if(a!==b){toast("كلمتا المرور غير متطابقتين");return}
      await sb("/auth/v1/user",{method:"PUT",body:JSON.stringify({password:a})});
      $("#newPass").value="";$("#newPass2").value="";toast("تم تغيير كلمة المرور، احفظها في آيفونك");
    }
    else if(act==="copyBank"){await navigator.clipboard.writeText($("#bankUrl").value);toast("نُسخ رابطك السري")}
    else if(act==="checkInbox")checkInbox(true);
    else if(act==="connStatus")updateConnectionStatus();
    else if(act==="restoreBank")await restoreBankLink($("#restoreBankUrl").value);
    else if(act==="rotateBank")await rotateBankLink();
    else if(act==="endOldBank")await endOldBankLink();
    else if(act==="enablePush")await enablePush();
    else if(act==="disablePush")await disablePush();
    else if(act==="testPush")await testPush();
    else if(act==="export"){
      const blob=new Blob([JSON.stringify({transactions:txs.map(t=>({...t,bank:txBank(t)||null})),categories:cats,presets,archives,exported_at:new Date().toISOString()},null,2)],{type:"application/json"});
      const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="بياناتي-المالية.json";a.click();URL.revokeObjectURL(a.href);
    }
    else if(act==="closePeriod"){
      if(!confirm("إغلاق الفترة الحالية وأرشفة ملخصها وبدء فترة جديدة؟ عملياتك تبقى محفوظة."))return;
      const list=txs.filter(t=>new Date(t.date)>=new Date(String(periodStart).slice(0,10)));
      const tot=totals(list);
      const summary={total_expense:tot.expense,budget:monthlyBudget,category_breakdown:catTotals(list).map(c=>({name:c.name,icon:"",total:c.total}))};
      const data=await sb("/rest/v1/monthly_archives",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify({user_id:userId,period_start:periodStart,period_end:new Date().toISOString(),...summary})});
      archives.unshift(data[0]);
      periodStart=new Date().toISOString();
      await sb("/rest/v1/app_settings?on_conflict=user_id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates"},body:JSON.stringify({user_id:userId,monthly_budget:monthlyBudget,period_start:periodStart})});
      screen="stats";render();toast("أُرشفت الفترة وبدأت فترة جديدة");
    }
    else if(act==="logout"){session=null;localStorage.removeItem("masroufi_session");localStorage.removeItem("sb-zsauxbixkcmsuugeekzu-auth-token");screen="home";render()}
  }catch(err){toast(err.code==="network"?NET_ERR:"تعذر إتمام العملية الآن، حاول مرة أخرى بعد قليل.")}
});
/* زر الإعدادات في الشريط العلوي عبر الضغط على العلامة */
document.addEventListener("click",e=>{if(e.target.closest(".brand")&&session){screen="settings";render();window.scrollTo(0,0)}});


/* شاشة الافتتاح: أنميشن الرمز ~ثانيتين، لا تحجب التحميل، وتُتخطى باللمس */
const splashStart=performance.now();
let splashSkipped=false;
function hideSplash(){
  const el=$("#splash");if(!el||el.classList.contains("hide"))return;
  const reduced=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait=splashSkipped||reduced?0:Math.max(0,1500-(performance.now()-splashStart));
  setTimeout(()=>{el.classList.add("hide");setTimeout(()=>el.remove(),600)},wait);
}
document.addEventListener("pointerdown",()=>{splashSkipped=true;if(window.__splashReady)hideSplash()});
setTimeout(()=>{const el=$("#splash");if(el&&document.querySelector("#app").children.length)hideSplash()},3500);
/* ---------- الإقلاع والتحديث ---------- */
async function boot(){
  try{session=JSON.parse(localStorage.getItem("masroufi_session")||"null")}catch(e){session=null}
  if(await enterRecovery()){
    if(recoveryError)session=null;
    render();
    window.__splashReady=true;hideSplash();
    if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js?v="+VERSION).catch(()=>{});
    return;
  }
  await enterConfirm();
  if(!session){try{const legacy=JSON.parse(localStorage.getItem("sb-zsauxbixkcmsuugeekzu-auth-token")||"null");const cand=legacy?.currentSession||legacy;if(cand?.refresh_token&&cand?.user){session=cand;localStorage.setItem("masroufi_session",JSON.stringify(cand))}}catch(e){}}
  if(session){
    if(session.expires_at&&session.expires_at*1000<Date.now()+60000)await refreshSession();
    try{await loadAll()}catch(e){if(await refreshSession()){try{await loadAll()}catch(e2){session=null}}else session=null}
  }
  render();
  window.__splashReady=true;hideSplash();
  if(authNotice)toast(authNotice);
  if(session){const q=new URLSearchParams(location.search);const wantReview=q.get("review")==="1",wantSummary=q.get("summary")==="1";
    if(wantSummary){summaryMonth=shiftMonth(curMonth(),-1);screen="summary";render()}
    ensurePushRegistered();
    checkInbox(false).then(async()=>{await evaluateBudgetAlerts();await syncBankConfig();
      if(wantReview||wantSummary)history.replaceState(null,"",location.pathname);
      if(wantReview)openReview();if(wantSummary){summaryMonth=shiftMonth(curMonth(),-1);screen="summary";render()}})}
  if("serviceWorker"in navigator)navigator.serviceWorker.addEventListener("message",e=>{if(!session)return;
    if(e.data&&e.data.type==="open-review")checkInbox(false).then(()=>openReview());
    if(e.data&&e.data.type==="open-summary"){summaryMonth=shiftMonth(curMonth(),-1);screen="summary";render();window.scrollTo(0,0)}});
  if("serviceWorker"in navigator){
    navigator.serviceWorker.register("sw.js?v="+VERSION).then(reg=>{
      document.addEventListener("visibilitychange",()=>{if(!document.hidden){reg.update();if(session)checkInbox(false).then(async()=>{await evaluateBudgetAlerts();await syncBankConfig()})}});
    }).catch(()=>{});
    let reloaded=false;
    navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!reloaded){reloaded=true;location.reload()}});
  }
}
boot();
