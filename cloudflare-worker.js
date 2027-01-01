// masroufi-bank — secret inbox for bank SMS forwarded by iPhone Shortcuts,
// plus Web Push notification when a NEW transaction arrives.
// Secrets (Worker bindings, never in code): VAPID_PRIVATE_JWK (secret_text),
// VAPID_PUBLIC_KEY (plain_text). KV binding: INBOX.
const enc = new TextEncoder();
const dec = new TextDecoder();
async function sha(s){const b=await crypto.subtle.digest("SHA-256",enc.encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
const ALLOWED_ORIGINS=new Set(["https://byyassmin.com","https://www.byyassmin.com","https://turkik69.github.io"]);
function corsHeaders(req){
  const o=req.headers.get("Origin")||"";
  return {"Access-Control-Allow-Origin":ALLOWED_ORIGINS.has(o)?o:"https://byyassmin.com",
    "Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type","Vary":"Origin"};
}
const json=(req,o,st=200)=>new Response(JSON.stringify(o),{status:st,headers:{"Content-Type":"application/json","X-Content-Type-Options":"nosniff","Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY",...corsHeaders(req)}});
const b64u=b=>{let s="";const u=new Uint8Array(b);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const b64uDec=s=>{s=String(s).replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";const bin=atob(s);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u};
const concat=(...arrs)=>{const n=arrs.reduce((a,x)=>a+x.length,0);const out=new Uint8Array(n);let o=0;for(const a of arrs){out.set(a,o);o+=a.length}return out};

/* ---------- كشف البنك من صيغة رسالته (نفس قواعد التطبيق) ---------- */
const BANK_NAMES={bankmuscat:"بنك مسقط",oab:"بنك عمان العربي",nbo:"البنك الوطني العماني",sohar:"صحار الدولي",dhofar:"بنك ظفار",ahli:"البنك الأهلي",housing:"بنك الإسكان العماني",development:"بنك التنمية",oib:"بنك الاستثمار العماني",nizwa:"بنك نزوى",alizz:"بنك العز الإسلامي",meethaq:"ميثاق للصيرفة الإسلامية",muzn:"مزن للصيرفة الإسلامية",soharislamic:"صحار الإسلامي",maisarah:"ميسرة للخدمات المصرفية الإسلامية",ahliislamic:"الأهلي الإسلامي",fab:"بنك أبوظبي الأول",qnb:"بنك قطر الوطني",mashreq:"بنك المشرق",hsbc:"بنك إتش إس بي سي الشرق الأوسط – فرع عُمان",stanchart:"بنك ستاندرد تشارترد",gib:"بنك الخليج الدولي",beirut:"بنك بيروت",sbi:"ستيت بنك أوف إنديا",melli:"بنك ملي إيران",saderat:"بنك صادرات إيران"};
function detectBank(raw){
  const t=" "+String(raw||"").replace(/ـ/g,"").replace(/\s+/g," ")+" ";  // النوافذ الإسلامية وبقية البنوك: بالاسم الصريح في الرسالة فقط، بلا تخمين صيغ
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

/* ---------- السحب النقدي: تحويل من البنك إلى محفظة النقدي، لا مصروف ---------- */
const TRANSFER_CAT="سحب نقدي";
function isAtmWithdrawal(raw){
  const t=" "+String(raw||"").replace(/ـ/g,"").replace(/\s+/g," ")+" ";
  if(/سحب\s*نقدي|سحب\s*من\s*(?:ال)?صراف|صراف\s*(?:آلي|الي)|عملية\s*سحب|تم\s*سحب|سحب\s*مبلغ/i.test(t))return true;
  if(/\bATM\b[^;]{0,60}\b(?:withdraw|withdrawal|withdrawn|wdl|cash)\b/i.test(t))return true;
  if(/\b(?:withdrawal|withdrawn|withdraw)\b[^;]{0,80}\b(?:ATM|cash|a\/c|account)\b/i.test(t))return true;
  if(/cash\s*withdrawal|\bCASH\s*WDL\b|\bATM\s*WDL\b/i.test(t))return true;
  return false;
}
/* ---------- ملخص العملية للإشعار فقط (التحليل الكامل في التطبيق) ---------- */
function summarize(raw,sender){
  let t=String(raw||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/٫/g,".").replace(/٬/g,",").replace(/ـ/g,"").replace(/\s+/g," ").trim();
  const transfer=isAtmWithdrawal(t);
  const income=!transfer&&/received|credited|deposit|إيداع|ايداع|لحسابكم|رواتب|salary|cashback|تحويل وارد|استلمت/i.test(t)&&!/debited|used for|تم خصم|خصم مبلغ/i.test(t);
  const typeKnown=transfer||income||/debited|تم خصم|خصم مبلغ|\bsent\b|transferred|paid|payment|purchase|used for|\bpos\b|deducted|charged|شراء|سحب|دفع|خصم|تحويل صادر|بطاقة/i.test(t);
  // احذف عبارة الرصيد حتى لا يُلتقط مبلغه
  const noBal=t.replace(/(رصيدك الحالي هو|رصيدك الآن|رصيدك المتاح|الرصيد|new available balance(?: is)?|available balance(?: is)?|avl\.?\s*bal\.?|balance(?: is)?)\s*:?\s*(OMR|ر\.ع\.?)?\s*[\d][\d,]*(\.\d+)?\s*(OMR|ر\.ع\.?)?/gi," ");
  let amount=null;
  let m=noBal.match(/(?:OMR|ر\.ع\.?)\s*(\d[\d,]*\.\d+|\.\d+|\d[\d,]*)/i)||noBal.match(/(\d[\d,]*\.\d+|\.\d+|\d[\d,]*)\s*-?\s*(?:OMR|ر\.ع)/i)||noBal.match(/مبلغ\s*(\d[\d,]*\.\d+|\d[\d,]*)/)||noBal.match(/^\s*(\d[\d,]*\.\d{3})\b/)||noBal.match(/(?:إيداع|ايداع|خصم|دفع|سحب|تحويل|credited|debited|deposit|paid|payment|transfer)[^\d]{0,20}(\d[\d,]*(?:\.\d{1,3})?)/i);
  if(m)amount=parseFloat(m[1].replace(/,/g,""));
  let name="";
  const pats=[
    /used for\s+(?:OMR\s*)?[\d.,]+\s+at\s+(.+?)(?:\s+on\s+\d|\.|avl|available balance|balance|$)/i,
    /(?:sent|transferred|paid)\s+OMR\s*[\d.,]+\s+to\s+(.+?)(?:\s+from\s+your|\.|available balance|$)/i,
    /received\s+OMR\s*[\d.,]+\s+from\s+(.+?)(?:\s+in\s+your|\s+to\s+your|\s+using|\.|available balance|$)/i,
    /\bas\s+(?:TRF|POS|ECOM)\/([^\/\.]+)\//i,
    /\bas\s+([A-Za-z][A-Za-z &\-]{2,40}?)(?:\.|available balance|$)/i,
    /بطاقة الخصم المباشر[^.]*?في\s+(.+?)(?:\.|رصيدك|$)/,
    /^\s*[\d,]+\.\d{3}-?\s+(.+?)\s+من حسابكم/,
    /^\s*[\d,]+\.\d{3}\s+(.+?)\s+لحسابكم/,
    /(رواتب)\s+لحسابكم/,
    /credited(?:\s+with)?\s+OMR\s*[\d.,]+\s+(?:from|by)\s+(.+?)(?:\.|available balance|$)/i,
    /\bis\s+credited\s+to\s+your\s+a\/c\s+\S+.*?\bfrom\s+(.+?)(?:\s+on\s+\d|\.|new available balance|$)/i,
    /(?:تحويل وارد|استلمت|تم إيداع|تم ايداع)[^.]*?من\s+(.+?)(?:\.|في حسابك|رصيدك|$)/,
    /(?:لدى|عند)\s+(.+?)(?:\.|رصيدك|الرصيد|$)/,
    /\bat\s+([A-Za-z][A-Za-z0-9 &.\-]{2,40}?)(?:\s+on\s+\d|\.|avl|available balance|balance|$)/i,
  ];
  for(const p of pats){const mm=t.match(p);if(mm&&mm[1]){name=mm[1].trim();break}}
  name=name.replace(/شراء\s*(?:إلكتروني|الكتروني|إلكترون|الكترون)/g,"شراء إلكتروني").replace(/\bOM\d[A-Z0-9]*\b/gi,"").replace(/\bOMBMCT\b/gi,"").replace(/[\d]{6,}/g,"").replace(/\s{2,}/g," ").replace(/[.\s]+$/,"").slice(0,60).trim();
  if(/^(account|حسابك|حسابكم)$/i.test(name))name="";
  let month=null,dm;
  const mk=(y,mo)=>{mo=+mo;return mo>=1&&mo<=12?y+"-"+String(mo).padStart(2,"0"):null};
  if(dm=t.match(/(\d{4})[-\/](\d{1,2})[-\/]\d{1,2}/))month=mk(dm[1],dm[2]);
  else if(dm=t.match(/\d{1,2}[-\/](\d{1,2})[-\/](\d{4})/))month=mk(dm[2],dm[1]);
  else if(dm=t.match(/\d{1,2}[-\/](\d{1,2})\s+(\d{4})/))month=mk(dm[2],dm[1]);
  else if(dm=t.match(/(?:في|on)\s+\d{1,2}[-\/](\d{1,2})(?![-\/\d])/i)){
    const now=new Date(Date.now()+4*3600*1000);let y=now.getUTCFullYear();
    if(+dm[1]===12&&now.getUTCMonth()===0)y--;
    month=mk(y,dm[1]);
  }
  if(!month){const now=new Date(Date.now()+4*3600*1000);month=now.getUTCFullYear()+"-"+String(now.getUTCMonth()+1).padStart(2,"0")}
  let date=null,dd;
  if(dd=t.match(/(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/))date=dd[1]+"-"+String(dd[2]).padStart(2,"0")+"-"+String(dd[3]).padStart(2,"0");
  else if(dd=t.match(/(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/))date=dd[3]+"-"+String(dd[2]).padStart(2,"0")+"-"+String(dd[1]).padStart(2,"0");
  else if(dd=t.match(/(\d{1,2})[-\/](\d{1,2})[-\/](\d{2})\b/))date="20"+dd[3]+"-"+String(dd[2]).padStart(2,"0")+"-"+String(dd[1]).padStart(2,"0");
  if(!date){const now=new Date(Date.now()+4*3600*1000);date=now.toISOString().slice(0,10)}
  // الدورة المالية ٢٠→١٩: مفتاح الدورة شهر بدايتها، فيطابق budgetMonth في التطبيق
  {const[y,mo,d]=date.split("-").map(Number);let cy=y,cm=mo;if(d<20){cm--;if(cm===0){cm=12;cy--}}month=cy+"-"+String(cm).padStart(2,"0")}
  return {income,amount,name:transfer?TRANSFER_CAT:name,typeKnown,month,date,bank:detectBank(String(sender||""))||detectBank(raw),transfer};
}

/* ---------- تجاهل الرسائل غير البنكية + التصنيف التلقائي الواثق (نفس قواعد التطبيق) ---------- */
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
const HINTS=[["مواصلات",["SHELL","OMAN OIL","AL MAHA","ORPIC","PETROL","FUEL","STATION","UBER","CAREEM","TAXI","بنزين","محطة","تاكسي","وقود"]],
["بقالة",["CARREFOUR","LULU","SPAR","NESTO","HYPERMARKET","SUPERMARKET","MARKET","كارفور","لولو","سلطان","سوبرماركت","بقالة","نستو"]],
["مطاعم ومقاهي",["CAFE","RESTAURANT","COFFEE","GRILL","BAKERY","KITCHEN","مطعم","كافيه","قهوة"]],
["فواتير",["OMANTEL","OOREDOO","VODAFONE","AWASR","ELECTRICITY","MAJAN","MAZOON","TANWEER","WATER","عمانتل","أوريدو","كهرباء","مياه"]],
["صحة",["PHARMACY","HOSPITAL","CLINIC","صيدلية","مستشفى"]],
["تسوق",["MALL","STORE","SHOP","ECOMMERCE","E-COMMERCE","مول","متجر","شراء إلكتروني"]],
["ترفيه",["CINEMA","VOX","سينما"]]];
const normMerchant=s=>String(s||"").toUpperCase().replace(/[^\p{L}\p{N} ]/gu," ").replace(/\s+/g," ").trim();
const DEFAULT_CATS=["بقالة","مواصلات","سكن","ترفيه","فواتير","مطاعم ومقاهي","أخرى"];
/* بصمة موحّدة للعملية نفسها مهما اختلف نصها (رسالة بنك أو تنبيه بريدي):
   بنك + اتجاه + مبلغ + تاريخ + جهة، حتى لا تتسجل العملية مرتين من مسارين. */
function canonicalFp(sum){
  if(!sum||!(sum.amount>0))return "";
  const dir=sum.transfer?"transfer":(sum.income?"in":"out");
  const who=normMerchant(sum.name||"");
  if(!who)return "";
  return [sum.bank||"",dir,sum.amount.toFixed(3),sum.date||"",who].join("|");
}
function classifyBank(sum,text,cfg){
  const names=(cfg&&cfg.categories&&cfg.categories.length)?cfg.categories:DEFAULT_CATS;
  const learned=(cfg&&cfg.learned)||{};
  const has=c=>names.includes(c);
  const merchant=(sum.name||"").trim();
  const t=" "+String(text||"").replace(/ـ/g,"")+" ";
  const review=reason=>({auto:false,category:sum.income?"دخل":"أخرى",note:merchant,reason});
  if(sum.transfer&&sum.amount>0)return{auto:true,category:TRANSFER_CAT,note:TRANSFER_CAT,reason:"سحب نقدي من الصراف",transfer:true};
  if(!sum.amount||!(sum.amount>0))return review("المبلغ غير واضح");
  if(!sum.typeKnown)return review("نوع الحركة غير واضح");
  if(sum.income){
    if(/رواتب|راتب|salary/i.test(merchant+" "+t))return{auto:true,category:"دخل",note:merchant||"رواتب",reason:"راتب"};
    if(/cashback|كاش ?باك/i.test(merchant+" "+t))return{auto:true,category:"دخل",note:merchant||"كاش باك",reason:"كاش باك"};
    if(merchant.length>=3&&!/\d{4,}/.test(merchant))return{auto:true,category:"دخل",note:merchant,reason:"تحويل وارد من جهة واضحة"};
    return review("مصدر الدخل غير واضح");
  }
  if(/MIN BAL CHRG|\bCHRG\b|\bCHARGE\b|\bFEE\b|رسوم|عمولة/i.test(merchant+" "+t)){
    const cat=["رسوم","رسوم بنكية","بنك","فواتير","أخرى"].find(has);
    if(cat)return{auto:true,category:cat,note:merchant||"رسوم بنكية",reason:"رسوم بنكية"};
    return review("لا تصنيف مناسب للرسوم");
  }
  if(!merchant){const r=review("الجهة غير واضحة");if(/debited|خصم|sent|transferred/i.test(t))r.note="تحويل صادر";return r}
  const learnedCat=learned[normMerchant(merchant)];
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
/* ---------- تنبيهات الميزانية عند الوصول (٨٠٪ و١٠٠٪، مرة لكل حد في الدورة ٢٠→١٩) ---------- */
const fmtOMR=n=>Number(n||0).toLocaleString("ar-OM",{minimumFractionDigits:3,maximumFractionDigits:3});
function budgetAlertPayload(a){
  return{title:a.thr>=100?"مصروفي: تجاوزت حد «"+a.name+"»":"مصروفي: اقتربت من حد «"+a.name+"»",
    body:"صرفت "+fmtOMR(a.spent)+" من "+fmtOMR(a.limit)+" ر.ع ("+Math.round(a.pct)+"٪)"+(a.remaining>=0?" — المتبقي "+fmtOMR(a.remaining)+" ر.ع":" — التجاوز "+fmtOMR(-a.remaining)+" ر.ع"),
    url:"./",tag:"masroufi-budget-"+a.key};
}
function applyBudgetArrival(cfg,sum,decision){
  const alerts=[];
  if(!cfg||cfg.budgetAlerts===false||!decision||!decision.auto||sum.income||sum.transfer||decision.transfer||!sum.amount)return alerts;
  if(cfg.budgetMonth!==sum.month)return alerts;
  cfg.spent=(cfg.spent&&typeof cfg.spent==="object")?cfg.spent:{};
  cfg.alerted=Array.isArray(cfg.alerted)?cfg.alerted:[];
  cfg.spent[decision.category]=(+cfg.spent[decision.category]||0)+sum.amount;
  cfg.totalSpent=(+cfg.totalSpent||0)+sum.amount;
  const rows=[];
  const lim=(cfg.budgets||[]).find(b=>b.name===decision.category);
  if(lim&&+lim.limit>0)rows.push({name:decision.category,spent:cfg.spent[decision.category],limit:+lim.limit});
  if(+cfg.monthlyBudget>0)rows.push({name:"ميزانية الدورة كاملة",spent:cfg.totalSpent,limit:+cfg.monthlyBudget});
  for(const r of rows){
    const pct=r.spent/r.limit*100;
    const crossed=[80,100].filter(thr=>pct>=thr&&!cfg.alerted.includes(sum.month+"|"+r.name+"|"+thr));
    if(!crossed.length)continue;
    for(const thr of crossed)cfg.alerted.push(sum.month+"|"+r.name+"|"+thr);
    alerts.push({key:sum.month+"|"+r.name+"|"+Math.max(...crossed),name:r.name,thr:Math.max(...crossed),spent:r.spent,limit:r.limit,pct,remaining:r.limit-r.spent});
  }
  return alerts;
}
function pushPayload(text,decision,sender){
  const s=summarize(text,sender);
  if(decision&&decision.bank)s.bank=decision.bank;
  const title=s.transfer?"مصروفي: سحب نقدي":s.income?"مصروفي: إيداع جديد":"مصروفي: خصم جديد";
  const amt=s.amount!=null?s.amount.toFixed(3)+" ر.ع":"عملية جديدة";
  const filed=decision&&decision.auto;
  const body=s.transfer
    ? amt+(s.bank&&BANK_NAMES[s.bank]?" · "+BANK_NAMES[s.bank]:"")+" — تحويل إلى محفظة النقدي، لا يُحسب مصروفًا"+(filed?"، سُجّل تلقائيًا":"، بانتظار مراجعتك")
    : amt+(s.name?" · "+s.name:"")+(s.bank&&BANK_NAMES[s.bank]?" · "+BANK_NAMES[s.bank]:"")+(filed?" — سُجّلت تلقائيًا في «"+decision.category+"»":" — بانتظار مراجعتك");
  return {title,body,url:filed?"./":"./?review=1",tag:"masroufi-bank-"+Date.now()};
}

/* ---------- Web Push (RFC 8291 aes128gcm + VAPID) ---------- */
async function hkdfExpand(prk,info,len){
  const key=await crypto.subtle.importKey("raw",prk,"HKDF",false,["deriveBits"]);
  // HKDF-Expand via deriveBits with empty salt is not the same; do HMAC manually (len<=32 here)
  const out=[];let prev=new Uint8Array(0);let done=0;
  for(let i=1;done<len;i++){
    const k=await crypto.subtle.importKey("raw",prk,{name:"HMAC",hash:"SHA-256"},false,["sign"]);
    prev=new Uint8Array(await crypto.subtle.sign("HMAC",k,concat(prev,info,new Uint8Array([i]))));
    out.push(prev);done+=prev.length;
  }
  return concat(...out).slice(0,len);
}
async function hkdfExtract(salt,ikm){
  const k=await crypto.subtle.importKey("raw",salt,{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC",k,ikm));
}
async function encryptPayload(sub,payloadObj){
  const uaPublic=b64uDec(sub.keys.p256dh);
  const authSecret=b64uDec(sub.keys.auth);
  const eph=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},true,["deriveBits"]);
  const asPublic=new Uint8Array(await crypto.subtle.exportKey("raw",eph.publicKey));
  const uaKey=await crypto.subtle.importKey("raw",uaPublic,{name:"ECDH",namedCurve:"P-256"},false,[]);
  const ecdh=new Uint8Array(await crypto.subtle.deriveBits({name:"ECDH",public:uaKey},eph.privateKey,256));
  const prkKey=await hkdfExtract(authSecret,ecdh);
  const keyInfo=concat(enc.encode("WebPush: info\0"),uaPublic,asPublic);
  const ikm=await hkdfExpand(prkKey,keyInfo,32);
  const salt=crypto.getRandomValues(new Uint8Array(16));
  const prk=await hkdfExtract(salt,ikm);
  const cek=await hkdfExpand(prk,enc.encode("Content-Encoding: aes128gcm\0"),16);
  const nonce=await hkdfExpand(prk,enc.encode("Content-Encoding: nonce\0"),12);
  const plain=concat(enc.encode(JSON.stringify(payloadObj)),new Uint8Array([2]));
  const aesKey=await crypto.subtle.importKey("raw",cek,{name:"AES-GCM"},false,["encrypt"]);
  const cipher=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:nonce},aesKey,plain));
  const rs=new Uint8Array(4);new DataView(rs.buffer).setUint32(0,4096);
  return concat(salt,rs,new Uint8Array([asPublic.length]),asPublic,cipher);
}
async function vapidAuth(env,endpoint){
  const aud=new URL(endpoint).origin;
  const header=b64u(enc.encode(JSON.stringify({typ:"JWT",alg:"ES256"})));
  const claims=b64u(enc.encode(JSON.stringify({aud,exp:Math.floor(Date.now()/1000)+12*3600,sub:"mailto:support@byyassmin.com"})));
  const unsigned=header+"."+claims;
  const jwk=JSON.parse(env.VAPID_PRIVATE_JWK);
  const key=await crypto.subtle.importKey("jwk",jwk,{name:"ECDSA",namedCurve:"P-256"},false,["sign"]);
  const sig=await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},key,enc.encode(unsigned));
  return "vapid t="+unsigned+"."+b64u(sig)+", k="+env.VAPID_PUBLIC_KEY;
}
function validPushEndpoint(endpoint){let u;try{u=new URL(endpoint)}catch(e){return false}
  if(u.protocol!=="https:")return false;const h=u.hostname.toLowerCase();
  return h==="fcm.googleapis.com"||h.endsWith(".push.apple.com")||h==="updates.push.services.mozilla.com"||h.endsWith(".notify.windows.com");}
async function sendPush(env,sub,payloadObj){
  if(!validPushEndpoint(sub.endpoint))return 410;
  const body=await encryptPayload(sub,payloadObj);
  const r=await fetch(sub.endpoint,{method:"POST",headers:{
    "Content-Encoding":"aes128gcm","Content-Type":"application/octet-stream",
    "TTL":"86400","Urgency":"high","Authorization":await vapidAuth(env,sub.endpoint)},body});
  return r.status;
}
/* اشتراكات الإشعار تُجمع من المصفوفة القديمة ومفاتيح كل جهاز، وأثناء مهلة
   تدوير الرابط من الرابط القديم أيضًا: كتابة الترحيل في KV قد تتأخر في الوصول
   لبعض المواقع، فلا يضيع إشعار عملية وصلت بعد التدوير مباشرة. */
async function gatherSubs(env,id){
  const byEp=new Map();
  const addArr=async(k)=>{try{for(const x of JSON.parse(await env.INBOX.get(k)||"[]"))if(x&&x.endpoint)byEp.set(x.endpoint,x)}catch(e){}};
  const addItems=async(prefix)=>{try{let cursor;do{const page=await env.INBOX.list({prefix,cursor});cursor=page.list_complete?undefined:page.cursor;
    for(const k of page.keys){try{const x=JSON.parse(await env.INBOX.get(k.name)||"null");if(x&&x.endpoint)byEp.set(x.endpoint,x)}catch(e){}}}while(cursor)}catch(e){}};
  await addArr("sub:"+id);await addItems("subitem:"+id+":");
  try{const g=JSON.parse(await env.INBOX.get("grace:"+id)||"null");
    if(g&&g.from){await addArr("sub:"+g.from);await addItems("subitem:"+g.from+":")}}catch(e){}
  return[...byEp.values()].slice(-5);
}
async function notifyAll(env,id,payloadObj){
  const subs=await gatherSubs(env,id);
  let sent=0;const dead=[];
  for(const sub of subs){
    try{
      const st=await sendPush(env,sub,payloadObj);
      if(st>=200&&st<300)sent++;
      else if(st===404||st===410)dead.push(sub.endpoint);
    }catch(e){}
  }
  for(const ep of dead){
    const eh=await sha(ep);
    await env.INBOX.delete("subitem:"+id+":"+eh).catch(()=>{});
    try{const arr=JSON.parse(await env.INBOX.get("sub:"+id)||"[]").filter(x=>x.endpoint!==ep);
      if(arr.length)await env.INBOX.put("sub:"+id,JSON.stringify(arr));else await env.INBOX.delete("sub:"+id)}catch(e){}
  }
  return sent;
}

const MONTH_NAMES=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
export default{
async scheduled(event,env,ctx){
  // يوم ٢٠ من كل شهر ٠٩:٠٠ بتوقيت مسقط (المشغّل 0 5 20 * * UTC): ملخص الدورة المنتهية (٢٠→١٩) جاهز
  const now=new Date(Date.now()+4*3600*1000);
  if(now.getUTCDate()!==20)return;
  const prev=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-1,20));
  const pk=prev.getUTCFullYear()+"-"+String(prev.getUTCMonth()+1).padStart(2,"0");
  const label="دورة ٢٠ "+MONTH_NAMES[prev.getUTCMonth()]+" – ١٩ "+MONTH_NAMES[now.getUTCMonth()]+" "+now.getUTCFullYear();
  const ids=new Set();let cursor;
  do{
    const page=await env.INBOX.list({prefix:"sub:",cursor});
    cursor=page.list_complete?undefined:page.cursor;
    for(const k of page.keys)ids.add(k.name.slice(4));
  }while(cursor);
  cursor=undefined;
  do{
    const page=await env.INBOX.list({prefix:"subitem:",cursor});
    cursor=page.list_complete?undefined:page.cursor;
    for(const k of page.keys)ids.add(k.name.split(":")[1]);
  }while(cursor);
  {
    for(const id of ids){
      const cfg=JSON.parse(await env.INBOX.get("cfg:"+id)||"null");
      if(cfg&&cfg.summaryPush===false)continue;
      const sentKey="summarySent:"+id+":"+pk;
      if(await env.INBOX.get(sentKey))continue;
      await env.INBOX.put(sentKey,"1",{expirationTtl:60*60*24*70});
      await notifyAll(env,id,{title:"مصروفي: ملخص دورتك جاهز",
        body:"ملخص "+label+" بانتظارك: دخلك ومصروفك وأعلى تصنيفاتك مقارنة بما قبله.",
        url:"./?summary=1",tag:"masroufi-summary-"+pk});
    }
  }
},
async fetch(req,env,ctx){
  const url=new URL(req.url);
  if(req.method==="OPTIONS")return new Response(null,{headers:corsHeaders(req)});
  if(url.pathname==="/health")return json(req,{ok:true,service:"masroufi-bank",push:true,autoClassify:true,noiseFilter:true,budgetAlerts:true,monthlySummary:true,connectionStatus:true,bankLogos:true,allOmanBanks:true,commercialBanksOnly:true,favoriteBanks:true,atmWithdrawal:true,cardPurchase:true,linkRotation:true,debitedTransfer:true,inboxV2:true,keyNormalized:true,partialBankMatch:true,bankNameRule:true,existingAutomationCompat:true,emailBackup:true,canonicalDedupe:true,graceDiagnostics:true,cycle20:true});
  /* توافق مع الأتمتات الحالية كما هي: لو التصق رابطان في حقل الرابط أو زادت
     مسافة/علامة بعد المفتاح، نستخرج أول مفتاح سداسي عشري كامل بدل فتح صندوق
     يتيم بصمت. مفاتيح التطبيق ٤٨ حرفًا؛ رابطان ملتصقان بلا فاصل = ٩٦. */
  const rawKey=(url.searchParams.get("key")||"").trim().toLowerCase();
  const keyRun=(rawKey.match(/[a-f0-9]{32,}/)||[""])[0];
  const key=keyRun.length===96||keyRun.length>128?keyRun.slice(0,48):keyRun;
  if(key.length<32)return json(req,{error:"unauthorized"},401);
  const rawId=await sha(key);
  /* تدوير الرابط السري: الجديد هو المرجع (صندوق/إشعارات/إعدادات تُرحَّل إليه)،
     والقديم يبقى للإرسال فقط مؤقتًا حتى يحدّث المستخدم كل أتمتاته ثم ينهيه،
     فلا تضيع عملية بصمت أثناء التحديث. القديم لا يقرأ ولا يشترك ولا يدوّر. */
  const readAlias=async(aid)=>{
    try{let r=JSON.parse(await env.INBOX.get("alias:"+aid)||"null");
      if(!r||!r.to)return null;
      if(r.until&&Date.now()>Date.parse(r.until)){
        if(r.ended){await env.INBOX.delete("alias:"+aid);return null}
        // انتهت مهلة القديم: يصير مرفوضًا نهائيًا بدل أن يفتح صندوقًا يتيمًا بصمت
        r={...r,ended:true,until:new Date(Date.now()+365*24*3600*1000).toISOString()};
        await env.INBOX.put("alias:"+aid,JSON.stringify(r),{expirationTtl:60*60*24*366});
      }
      return r}catch(e){return null}};
  const resolveAlias=async(aid)=>{let cur=aid;for(let i=0;i<5;i++){const r=await readAlias(cur);if(!r)return cur;if(r.ended)return null;cur=r.to}return cur};
  const aliasRec=await readAlias(rawId);
  const isOldLink=!!aliasRec;
  if(url.pathname==="/rotate"&&req.method==="POST"){
    let body={};try{body=await req.json()}catch(e){}
    const newKey=String(body.newKey||"").trim().toLowerCase();
    if(!/^[a-f0-9]{32,128}$/.test(newKey))return json(req,{error:"bad new key"},400);
    const newId=await sha(newKey);
    if(newId===rawId)return json(req,{error:"same key"},400);
    if(isOldLink){
      if(!aliasRec.ended&&aliasRec.to===newId)return json(req,{ok:true,already:true,graceUntil:aliasRec.until});
      return json(req,{error:"rotated"},410);
    }
    if(await readAlias(newId))return json(req,{error:"new key already rotated"},409);
    const until=new Date(Date.now()+30*24*3600*1000).toISOString();
    const mergeArr=async(prefix,keyFn,cap,ttl)=>{
      const old=JSON.parse(await env.INBOX.get(prefix+rawId)||"[]");
      const cur=JSON.parse(await env.INBOX.get(prefix+newId)||"[]");
      const seenSet=new Set(cur.map(keyFn));const merged=[...cur];
      for(const x of old){const k=keyFn(x);if(!seenSet.has(k)){seenSet.add(k);merged.push(x)}}
      const out=merged.slice(-cap);
      if(out.length)await env.INBOX.put(prefix+newId,JSON.stringify(out),ttl?{expirationTtl:ttl}:undefined);
      return out.length};
    await mergeArr("box:",i=>i.hash||i.id,50,60*60*24*30);
    await mergeArr("seen:",h=>h,200,60*60*24*90);
    await mergeArr("sub:",x=>x.endpoint,5,0);
    // مفاتيح لكل رسالة/بصمة/جهاز: مصفوفة KV واحدة تُقرأ وتُكتب قد تفقد رسالة
    // وصلت بعد التدوير مباشرة بسبب اتساق KV التدريجي بين المواقع.
    const copyItems=async(prefix,ttl)=>{let cursor;do{const page=await env.INBOX.list({prefix:prefix+rawId+":",cursor});
      cursor=page.list_complete?undefined:page.cursor;
      for(const k of page.keys){const v=await env.INBOX.get(k.name);if(v!=null)
        await env.INBOX.put(prefix+newId+":"+k.name.slice(prefix.length+rawId.length+1),v,ttl?{expirationTtl:ttl}:undefined)}}while(cursor)};
    await copyItems("boxitem:",60*60*24*30);
    await copyItems("seenitem:",60*60*24*90);
    await copyItems("subitem:",0);
    for(const it of JSON.parse(await env.INBOX.get("box:"+newId)||"[]"))
      if(it&&it.hash)await env.INBOX.put("boxitem:"+newId+":"+it.hash,JSON.stringify(it),{expirationTtl:60*60*24*30});
    for(const h of JSON.parse(await env.INBOX.get("seen:"+newId)||"[]"))
      await env.INBOX.put("seenitem:"+newId+":"+h,"1",{expirationTtl:60*60*24*90});
    for(const x of JSON.parse(await env.INBOX.get("sub:"+newId)||"[]"))
      if(x&&x.endpoint)await env.INBOX.put("subitem:"+newId+":"+await sha(x.endpoint),JSON.stringify(x));
    const oldCfg=await env.INBOX.get("cfg:"+rawId);
    if(oldCfg&&!(await env.INBOX.get("cfg:"+newId)))await env.INBOX.put("cfg:"+newId,oldCfg);
    const ign=(parseInt(await env.INBOX.get("ignored:"+rawId)||"0",10)||0)+(parseInt(await env.INBOX.get("ignored:"+newId)||"0",10)||0);
    if(ign)await env.INBOX.put("ignored:"+newId,String(ign));
    const oldMeta=JSON.parse(await env.INBOX.get("meta:"+rawId)||"{}");
    const newMeta=JSON.parse(await env.INBOX.get("meta:"+newId)||"{}");
    await env.INBOX.put("meta:"+newId,JSON.stringify({...oldMeta,...newMeta,rotatedAt:new Date().toISOString(),graceUntil:until}),{expirationTtl:60*60*24*180});
    await env.INBOX.delete("grace:"+rawId);
    await env.INBOX.put("alias:"+rawId,JSON.stringify({to:newId,until}),{expirationTtl:60*60*24*31});
    await env.INBOX.put("grace:"+newId,JSON.stringify({from:rawId,until}),{expirationTtl:60*60*24*31});
    return json(req,{ok:true,graceUntil:until});
  }
  if(isOldLink&&aliasRec.ended){
    // تشخيص صامت لا يحدث بعد اليوم: أتمتة ما زالت على الرابط المنتهي تُسجَّل
    // محاولتها في فحص الاتصال بدل أن تُرفض بلا أثر.
    if(url.pathname==="/inbox"&&req.method==="POST"&&aliasRec.to){
      try{const at=new Date().toISOString();
        await env.INBOX.put("metafield:"+aliasRec.to+":lastOldLinkRejectedAt",JSON.stringify(at),{expirationTtl:60*60*24*180});
        const old=JSON.parse(await env.INBOX.get("meta:"+aliasRec.to)||"{}");
        await env.INBOX.put("meta:"+aliasRec.to,JSON.stringify({...old,lastOldLinkRejectedAt:at}),{expirationTtl:60*60*24*180});
      }catch(e){}
    }
    return json(req,{error:"link ended"},410)}
  if(isOldLink&&!(url.pathname==="/inbox"&&req.method==="POST"))return json(req,{error:"rotated"},410);
  const id=isOldLink?await resolveAlias(rawId):rawId;
  if(!id)return json(req,{error:"link ended"},410);
  const box="box:"+id, subKey="sub:"+id, seenKey="seen:"+id, cfgKey="cfg:"+id, ignKey="ignored:"+id, metaKey="meta:"+id;
  const touchMeta=async(patch)=>{try{
    // كل حقل بمفتاحه حتى لا يمحو تحديثان متزامنان (وصول + إشعار) بعضهما في KV
    for(const[k,v]of Object.entries(patch))
      await env.INBOX.put("metafield:"+id+":"+k,JSON.stringify(v),{expirationTtl:60*60*24*180});
    const old=JSON.parse(await env.INBOX.get(metaKey)||"{}");
    await env.INBOX.put(metaKey,JSON.stringify({...old,...patch}),{expirationTtl:60*60*24*180})}catch(e){}};
  const readMeta=async()=>{const meta=JSON.parse(await env.INBOX.get(metaKey)||"{}");
    let cursor;do{const page=await env.INBOX.list({prefix:"metafield:"+id+":",cursor});
      cursor=page.list_complete?undefined:page.cursor;
      for(const k of page.keys){try{meta[k.name.slice(("metafield:"+id+":").length)]=
        JSON.parse(await env.INBOX.get(k.name)||"null")}catch(e){}}}while(cursor);
    return meta};
  const viaPatch=(at)=>isOldLink?{lastReceivedViaOldAt:at}:{lastReceivedViaNewAt:at};
  const readItems=async()=>{const byHash=new Map();
    for(const it of JSON.parse(await env.INBOX.get(box)||"[]"))if(it&&it.hash)byHash.set(it.hash,it);
    let cursor;do{const page=await env.INBOX.list({prefix:"boxitem:"+id+":",cursor});
      cursor=page.list_complete?undefined:page.cursor;
      for(const k of page.keys){try{const it=JSON.parse(await env.INBOX.get(k.name)||"null");
        if(it&&it.hash)byHash.set(it.hash,it)}catch(e){}}}while(cursor);
    return[...byHash.values()].sort((a,b)=>String(a.at)<String(b.at)?-1:1)};
  if(url.pathname==="/end-grace"&&req.method==="POST"){
    const g=JSON.parse(await env.INBOX.get("grace:"+id)||"null");
    if(g&&g.from)await env.INBOX.put("alias:"+g.from,JSON.stringify({to:id,ended:true,until:new Date(Date.now()+365*24*3600*1000).toISOString()}),{expirationTtl:60*60*24*366});
    await env.INBOX.delete("grace:"+id);
    await touchMeta({graceUntil:null,graceEndedAt:new Date().toISOString()});
    return json(req,{ok:true,ended:!!g});
  }
  if(url.pathname==="/subscribe"&&req.method==="POST"){
    let body={};try{body=await req.json()}catch(e){}
    const sub=body.subscription;
    if(!sub||!sub.endpoint||!sub.keys||!sub.keys.p256dh||!sub.keys.auth||!validPushEndpoint(sub.endpoint))return json(req,{error:"bad subscription"},400);
    const subs=JSON.parse(await env.INBOX.get(subKey)||"[]").filter(s=>s.endpoint!==sub.endpoint);
    subs.push({endpoint:sub.endpoint,keys:{p256dh:sub.keys.p256dh,auth:sub.keys.auth},at:new Date().toISOString()});
    await env.INBOX.put(subKey,JSON.stringify(subs.slice(-5)));
    await env.INBOX.put("subitem:"+id+":"+await sha(sub.endpoint),JSON.stringify(subs[subs.length-1]));
    await touchMeta({lastSubscribeAt:new Date().toISOString(),pushSubscriptions:Math.min(subs.length,5)});
    return json(req,{ok:true,subs:Math.min(subs.length,5)});
  }
  if(url.pathname==="/unsubscribe"&&req.method==="POST"){
    let body={};try{body=await req.json()}catch(e){}
    const subs=JSON.parse(await env.INBOX.get(subKey)||"[]").filter(s=>s.endpoint!==body.endpoint);
    if(subs.length)await env.INBOX.put(subKey,JSON.stringify(subs));else await env.INBOX.delete(subKey);
    if(body.endpoint)await env.INBOX.delete("subitem:"+id+":"+await sha(body.endpoint)).catch(()=>{});
    return json(req,{ok:true,subs:subs.length});
  }
  if(url.pathname==="/test-push"&&req.method==="POST"){
    const sent=await notifyAll(env,id,{title:"مصروفي: إشعار تجريبي",body:"الإشعارات تعمل ✅ سيصلك تنبيه عند كل خصم أو إيداع جديد.",url:"./?review=1",tag:"masroufi-test"});
    await touchMeta({lastTestPushAt:new Date().toISOString(),lastTestPushSent:sent});
    return json(req,{ok:true,sent});
  }
  if(url.pathname==="/config"&&req.method==="POST"){
    let body={};try{body=await req.json()}catch(e){}
    const old=JSON.parse(await env.INBOX.get(cfgKey)||"null");
    const budgetMonth=/^\d{4}-\d{2}$/.test(body.budgetMonth||"")?body.budgetMonth:null;
    const incomingAlerted=Array.isArray(body.alerted)?body.alerted.filter(x=>typeof x==="string").slice(0,200):[];
    // لا ننسى حدًا أُنذر به من العامل ولو زامَن التطبيق قبل ترحيل العملية
    const alerted=[...new Set([...(old&&old.budgetMonth===budgetMonth&&Array.isArray(old.alerted)?old.alerted:[]),...incomingAlerted])].slice(-200);
    const cfg={auto:body.auto!==false,
      categories:Array.isArray(body.categories)?body.categories.filter(x=>typeof x==="string").slice(0,60):DEFAULT_CATS,
      learned:(body.learned&&typeof body.learned==="object")?Object.fromEntries(Object.entries(body.learned).filter(([k,v])=>typeof k==="string"&&typeof v==="string").slice(0,300)):{},
      budgetAlerts:body.budgetAlerts!==false,summaryPush:body.summaryPush!==false,
      monthlyBudget:Math.max(0,+body.monthlyBudget||0),
      budgets:Array.isArray(body.budgets)?body.budgets.filter(b=>b&&typeof b.name==="string").slice(0,60).map(b=>({name:b.name.slice(0,60),limit:Math.max(0,+b.limit||0)})):[],
      budgetMonth,
      spent:(body.spent&&typeof body.spent==="object")?Object.fromEntries(Object.entries(body.spent).filter(([k,v])=>typeof k==="string"&&isFinite(+v)).slice(0,60).map(([k,v])=>[k.slice(0,60),+v])):{},
      totalSpent:Math.max(0,+body.totalSpent||0),alerted};
    await env.INBOX.put(cfgKey,JSON.stringify(cfg));
    return json(req,{ok:true});
  }
  if(url.pathname==="/budget-alert"&&req.method==="POST"){
    let body={};try{body=await req.json()}catch(e){}
    const cfg=JSON.parse(await env.INBOX.get(cfgKey)||"null")||{};
    cfg.alerted=Array.isArray(cfg.alerted)?cfg.alerted:[];
    let sent=0;const fresh=[];
    for(const a of (Array.isArray(body.alerts)?body.alerts:[]).slice(0,5)){
      if(!a||typeof a.key!=="string"||!/^\d{4}-\d{2}\|[^|]{1,60}\|(80|100)$/.test(a.key))continue;
      if(cfg.alerted.includes(a.key))continue;
      cfg.alerted.push(a.key);fresh.push(a);
    }
    if(fresh.length){
      await env.INBOX.put(cfgKey,JSON.stringify(cfg));
      for(const a of fresh)sent+=await notifyAll(env,id,{title:String(a.title||"مصروفي: تنبيه ميزانية").slice(0,120),
        body:String(a.body||"").slice(0,240),url:"./",tag:"masroufi-budget-"+a.key});
    }
    return json(req,{ok:true,alerts:fresh.length,sent});
  }
  if(url.pathname==="/status"&&req.method==="GET"){
    const meta=await readMeta();
    const items=await readItems();
    const subs=await gatherSubs(env,id);
    const grace=JSON.parse(await env.INBOX.get("grace:"+id)||"null");
    return json(req,{ok:true,...meta,graceUntil:grace?grace.until:null,queued:items.length,pushSubscriptions:subs.length,
      lastQueuedAt:items.length?items[items.length-1].at:null,
      ignoredTotal:parseInt(await env.INBOX.get(ignKey)||"0",10)});
  }
  if(url.pathname==="/inbox"&&req.method==="POST"){
    /* توافق مع إجراءات الاختصارات الحالية مهما كان شكل إرسالها: JSON بحقل
       text وحده أو مع sender، أو قيمة متداخلة (محتوى/مرسل ككائن)، أو نموذج،
       أو نص خام. لا نطلب من المستخدم تعديل أتمتته لتناسب الخادم. */
    let body={};const rawBody=(await req.text().catch(()=>"")).slice(0,65536);
    try{body=JSON.parse(rawBody||"{}")}catch(e){
      const form=new URLSearchParams(rawBody);
      if(form.get("text")||form.get("message"))body={text:form.get("text")||form.get("message"),sender:form.get("sender")||""};
      else if(rawBody.trim())body={text:rawBody};
    }
    if(!body||typeof body!=="object")body={text:String(body||"")};
    const pickStr=v=>{
      if(typeof v==="string")return v;
      if(v&&typeof v==="object")return pickStr(v.content??v.text??v.message??v.body??v.value??v.name??v.address??"");
      return v==null?"":String(v)};
    const text=pickStr(body.text??body.message??body.content??body.body).trim().slice(0,2000);
    const senderStr=pickStr(body.sender??body.from).slice(0,80);
    if(!text)return json(req,{error:"empty"},400);
    const receivedAt=new Date().toISOString();
    if(isBankNoise(text,senderStr)){
      // إعلان/صيانة/اكتتاب/رمز دخول: تجاهل كلي بلا تخزين محتوى ولا إشعار (عدّاد إجمالي فقط)
      const n=parseInt(await env.INBOX.get(ignKey)||"0",10)+1;
      await env.INBOX.put(ignKey,String(n));
      await touchMeta({lastReceivedAt:receivedAt,lastIgnoredAt:receivedAt,lastOutcome:"ignored",...viaPatch(receivedAt)});
      return json(req,{ok:true,ignored:true});
    }
    const h=await sha(text.toLowerCase().replace(/\s+/g," "));
    const seenLegacy=JSON.parse(await env.INBOX.get(seenKey)||"[]");
    if(seenLegacy.includes(h)||await env.INBOX.get("seenitem:"+id+":"+h)||await env.INBOX.get("boxitem:"+id+":"+h)){
      await touchMeta({lastReceivedAt:receivedAt,lastDuplicateAt:receivedAt,lastOutcome:"duplicate",...viaPatch(receivedAt)});
      return json(req,{ok:true,duplicate:true});
    }
    const cfg=JSON.parse(await env.INBOX.get(cfgKey)||"null");
    const sum=summarize(text,senderStr);
    const fp=canonicalFp(sum);
    if(fp&&await env.INBOX.get("seenitem:"+id+":fp:"+await sha(fp))){
      await touchMeta({lastReceivedAt:receivedAt,lastDuplicateAt:receivedAt,lastOutcome:"duplicate",...viaPatch(receivedAt)});
      return json(req,{ok:true,duplicate:true,canonical:true});
    }
    const senderBank=detectBank(senderStr);
    const decision={...classifyBank(sum,text,cfg),bank:senderBank||sum.bank};
    if(cfg&&cfg.auto===false)decision.auto=false;
    const budgetAlerts=applyBudgetArrival(cfg,sum,decision);
    if(budgetAlerts.length)await env.INBOX.put(cfgKey,JSON.stringify(cfg));
    const item={id:Date.now()+"-"+h.slice(0,8),hash:h,text,at:receivedAt,decision,...(isOldLink?{viaOldLink:true}:{})};
    await env.INBOX.put("boxitem:"+id+":"+h,JSON.stringify(item),{expirationTtl:60*60*24*30});
    await env.INBOX.put("seenitem:"+id+":"+h,"1",{expirationTtl:60*60*24*90});
    if(fp)await env.INBOX.put("seenitem:"+id+":fp:"+await sha(fp),"1",{expirationTtl:60*60*24*90});
    // إشعار فوري للعملية الجديدة فقط (المكرر لا يُشعِر)، ونتيجته تُسجَّل في فحص
    // الاتصال حتى يفرّق المستخدم بين «لم تصل» و«وصلت ولم يُرسل إشعارها».
    await touchMeta({lastReceivedAt:receivedAt,lastAcceptedAt:receivedAt,lastOutcome:decision.auto?"filed":"review",...viaPatch(receivedAt)});
    ctx.waitUntil((async()=>{const subsFound=(await gatherSubs(env,id)).length;
      const sent=await notifyAll(env,id,pushPayload(text,decision,senderStr));
      await touchMeta({lastPushAt:new Date().toISOString(),lastPushSent:sent,lastPushSubs:subsFound});
      for(const a of budgetAlerts)await notifyAll(env,id,budgetAlertPayload(a))})().catch(()=>{}));
    return json(req,{ok:true,queued:(await readItems()).length,budgetAlerts:budgetAlerts.length});
  }
  if(url.pathname==="/inbox"&&req.method==="GET"){
    return json(req,{items:await readItems()});
  }
  if(url.pathname==="/ack"&&req.method==="POST"){
    let body={};try{body=await req.json()}catch(e){}
    const ids=new Set(body.ids||[]);
    const all=await readItems();
    for(const it of all)if(ids.has(it.id))await env.INBOX.delete("boxitem:"+id+":"+it.hash).catch(()=>{});
    const items=JSON.parse(await env.INBOX.get(box)||"[]").filter(i=>!ids.has(i.id));
    if(items.length)await env.INBOX.put(box,JSON.stringify(items),{expirationTtl:60*60*24*30});
    else await env.INBOX.delete(box);
    return json(req,{ok:true,left:all.filter(i=>!ids.has(i.id)).length});
  }
  return json(req,{error:"not found"},404);
}};
