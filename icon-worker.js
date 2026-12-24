// masroufi-icon — serves the red 3D Omani rial symbol PNG icons (framed tile + frameless in-app symbol) same-origin under
// byyassmin.com/expense-tracker/icon-*.png (Worker routes:
// byyassmin.com/expense-tracker/icon-* and .../favicon-*, plus www variants).
// PNG bytes live base64-chunked in KV namespace "masroufi-icon" (binding ICONS)
// because the GitHub connector for this repo pushes UTF-8 text only, and iOS
// home-screen icons require PNG — the previous SVG apple-touch-icon was
// ignored by iOS, so the coin icon vanished on re-adding to the home screen.
function bytes(b64){const bin=atob(b64);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u}
export default{async fetch(req,env){
  const name=new URL(req.url).pathname.split("/").pop();
  if(!/^(icon-(180|192|512)|icon-maskable-512|icon-symbol-512|favicon-64)\.png$/.test(name))return new Response("not found",{status:404});
  const n=parseInt(await env.ICONS.get(name+":n")||"0",10);
  if(!n)return new Response("not found",{status:404});
  let b64="";
  for(let i=0;i<n;i++)b64+=await env.ICONS.get(name+":"+i)||"";
  return new Response(bytes(b64),{headers:{"Content-Type":"image/png","Cache-Control":"public, max-age=86400, immutable"}});
}};
