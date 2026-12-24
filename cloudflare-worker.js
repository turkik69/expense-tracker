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
const json=(req,o,st=200)=>new Response(JSON.stringify(o),{status:st,headers:{"Content-Type":"application/json",...corsHeaders(req)}});
const b64u=b=>{let s="";const u=new Uint8Array(b);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const b64uDec=s=>{s=String(s).replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";const bin=atob(s);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u};
const concat=(...arrs)=>{const n=arrs.reduce((a,x)=>a+x.length,0);const out=new Uint8Array(n);let o=0;for(const a of arrs){out.set(a,o);o+=a.length}return out};

/* ---------- ملخص العملية للإشعار فقط (التحليل الكامل في التطبيق) ---------- */
function summarize(raw){
  let t=String(raw||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/ـ/g,"").replace(/\s+/g," ").trim();
  const income=/received|credited|إيداع|ايداع|لحسابكم|رواتب|salary|cashback/i.test(t)&&!/debited|تم خصم|خصم مبلغ/i.test(t);
  // احذف عبارة الرصيد حتى لا يُلتقط مبلغه
  const noBal=t.replace(/(رصيدك الحالي هو|رصيدك الآن|رصيدك المتاح|الرصيد|available balance(?: is)?|balance(?: is)?)\s*:?\s*(OMR|ر\.ع\.?)?\s*[\d][\d,]*(\.\d+)?\s*(OMR|ر\.ع\.?)?/gi," ");
  let amount=null;
  let m=noBal.match(/(?:OMR|ر\.ع\.?)\s*(\d[\d,]*\.\d+|\.\d+|\d[\d,]*)/i)||noBal.match(/(\d[\d,]*\.\d+|\.\d+|\d[\d,]*)\s*-?\s*(?:OMR|ر\.ع)/i)||noBal.match(/مبلغ\s*(\d[\d,]*\.\d+|\d[\d,]*)/)||noBal.match(/^\s*(\d[\d,]*\.\d{3})\b/);
  if(m)amount=parseFloat(m[1].replace(/,/g,""));
  let name="";
  const pats=[
    /(?:sent|transferred|paid)\s+OMR\s*[\d.,]+\s+to\s+(.+?)(?:\.|available balance|$)/i,
    /received\s+OMR\s*[\d.,]+\s+from\s+(.+?)(?:\.|available balance|$)/i,
    /\bas\s+TRF\/([^\/\.]+)\//i,
    /\bas\s+([A-Za-z][A-Za-z &\-]{2,40}?)(?:\.|available balance|$)/i,
    /بطاقة الخصم المباشر[^.]*?في\s+(.+?)(?:\.|رصيدك|$)/,
    /^\s*[\d,]+\.\d{3}\s+(.+?)\s+لحسابكم/,
    /(رواتب)\s+لحسابكم/,
  ];
  for(const p of pats){const mm=t.match(p);if(mm&&mm[1]){name=mm[1].trim();break}}
  name=name.replace(/\b(OM|OMBMCT)[A-Z0-9]*\b/gi,"").replace(/[\d]{6,}/g,"").replace(/\s{2,}/g," ").replace(/[.\s]+$/,"").slice(0,60).trim();
  if(/^(account|حسابك|حسابكم)$/i.test(name))name="";
  return {income,amount,name};
}
function pushPayload(text){
  const s=summarize(text);
  const title=s.income?"مصروفي: إيداع جديد":"مصروفي: خصم جديد";
  const amt=s.amount!=null?s.amount.toFixed(3)+" ر.ع":"عملية جديدة";
  const body=amt+(s.name?" · "+s.name:"")+" — بانتظار مراجعتك";
  return {title,body,url:"./?review=1",tag:"masroufi-bank-"+Date.now()};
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
async function sendPush(env,sub,payloadObj){
  const body=await encryptPayload(sub,payloadObj);
  const r=await fetch(sub.endpoint,{method:"POST",headers:{
    "Content-Encoding":"aes128gcm","Content-Type":"application/octet-stream",
    "TTL":"86400","Urgency":"high","Authorization":await vapidAuth(env,sub.endpoint)},body});
  return r.status;
}
async function notifyAll(env,subKey,payloadObj){
  const subs=JSON.parse(await env.INBOX.get(subKey)||"[]");
  let sent=0;const keep=[];
  for(const sub of subs){
    try{
      const st=await sendPush(env,sub,payloadObj);
      if(st>=200&&st<300){sent++;keep.push(sub)}
      else if(st===404||st===410){/* اشتراك منتهٍ: احذفه */}
      else keep.push(sub);
    }catch(e){keep.push(sub)}
  }
  if(keep.length!==subs.length){
    if(keep.length)await env.INBOX.put(subKey,JSON.stringify(keep));
    else await env.INBOX.delete(subKey);
  }
  return sent;
}

export default{async fetch(req,env,ctx){
  const url=new URL(req.url);
  if(req.method==="OPTIONS")return new Response(null,{headers:corsHeaders(req)});
  if(url.pathname==="/health")return json(req,{ok:true,service:"masroufi-bank",push:true});
  const key=url.searchParams.get("key")||"";
  if(key.length<32)return json(req,{error:"unauthorized"},401);
  const id=await sha(key);
  const box="box:"+id, subKey="sub:"+id, seenKey="seen:"+id;
  if(url.pathname==="/subscribe"&&req.method==="POST"){
    let body={};try{body=await req.json()}catch(e){}
    const sub=body.subscription;
    if(!sub||!sub.endpoint||!sub.keys||!sub.keys.p256dh||!sub.keys.auth)return json(req,{error:"bad subscription"},400);
    const subs=JSON.parse(await env.INBOX.get(subKey)||"[]").filter(s=>s.endpoint!==sub.endpoint);
    subs.push({endpoint:sub.endpoint,keys:{p256dh:sub.keys.p256dh,auth:sub.keys.auth},at:new Date().toISOString()});
    await env.INBOX.put(subKey,JSON.stringify(subs.slice(-5)));
    return json(req,{ok:true,subs:Math.min(subs.length,5)});
  }
  if(url.pathname==="/unsubscribe"&&req.method==="POST"){
    let body={};try{body=await req.json()}catch(e){}
    const subs=JSON.parse(await env.INBOX.get(subKey)||"[]").filter(s=>s.endpoint!==body.endpoint);
    if(subs.length)await env.INBOX.put(subKey,JSON.stringify(subs));else await env.INBOX.delete(subKey);
    return json(req,{ok:true,subs:subs.length});
  }
  if(url.pathname==="/test-push"&&req.method==="POST"){
    const sent=await notifyAll(env,subKey,{title:"مصروفي: إشعار تجريبي",body:"الإشعارات تعمل ✅ سيصلك تنبيه عند كل خصم أو إيداع جديد.",url:"./?review=1",tag:"masroufi-test"});
    return json(req,{ok:true,sent});
  }
  if(url.pathname==="/inbox"&&req.method==="POST"){
    let body={};try{body=await req.json()}catch(e){}
    const text=String(body.text||body.message||"").trim().slice(0,2000);
    if(!text)return json(req,{error:"empty"},400);
    const items=JSON.parse(await env.INBOX.get(box)||"[]");
    const h=await sha(text.toLowerCase());
    const seen=JSON.parse(await env.INBOX.get(seenKey)||"[]");
    if(items.some(i=>i.hash===h)||seen.includes(h))return json(req,{ok:true,duplicate:true});
    items.push({id:Date.now()+"-"+h.slice(0,8),hash:h,text,at:new Date().toISOString()});
    await env.INBOX.put(box,JSON.stringify(items.slice(-50)),{expirationTtl:60*60*24*30});
    seen.push(h);
    await env.INBOX.put(seenKey,JSON.stringify(seen.slice(-200)),{expirationTtl:60*60*24*90});
    // إشعار فوري للعملية الجديدة فقط (المكرر لا يُشعِر)
    ctx.waitUntil(notifyAll(env,subKey,pushPayload(text)).catch(()=>{}));
    return json(req,{ok:true,queued:items.length});
  }
  if(url.pathname==="/inbox"&&req.method==="GET"){
    const items=JSON.parse(await env.INBOX.get(box)||"[]");
    return json(req,{items});
  }
  if(url.pathname==="/ack"&&req.method==="POST"){
    let body={};try{body=await req.json()}catch(e){}
    const ids=new Set(body.ids||[]);
    const items=JSON.parse(await env.INBOX.get(box)||"[]").filter(i=>!ids.has(i.id));
    if(items.length)await env.INBOX.put(box,JSON.stringify(items),{expirationTtl:60*60*24*30});
    else await env.INBOX.delete(box);
    return json(req,{ok:true,left:items.length});
  }
  return json(req,{error:"not found"},404);
}};
