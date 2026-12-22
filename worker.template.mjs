function createShop(snapshot){
let db=snapshot,dirty=false;const factories={};
/* MODULES */
const routes=[],cache={config,express:{Router(){
 const register=method=>(path,fn)=>routes.push({method,path:'/api'+path,fn});
 return {get:register('GET'),post:register('POST')};
}}};
function load(name){
 const key=name.replace('../','').replace('./','lib/');
 if(!cache[key]){
  const module={exports:{}};
  factories[key](load,module,module.exports);
  cache[key]=module.exports;
 }
 return cache[key];
}
for(const router of ['customers','products','orders','reports']) load('routes/'+router);
function dispatch(method,url,body){
 const parts=url.pathname.split('/');
 for(const r of routes){
  const shape=r.path.split('/');
  if(r.method!==method||shape.length!==parts.length||!shape.every((x,i)=>x===parts[i]||(x===':id'&&/^\d+$/.test(parts[i]))))continue;
  let status=200,data;
  const res={status(n){status=n;return res},json(obj){data=obj}};
  r.fn({params:{id:parts[3]},body,query:Object.fromEntries(url.searchParams)},res);
  return {status,data};
 }
 return {status:404,data:{error:'Not found'}};
}
if(!db){
 load('seed')(dispatch, value=>{db=value});
 dirty=false;
}
return {db,dispatch,changed:()=>dirty,invoice(id){const order=load('./orders').get(db,id);return order&&load('./invoice').render(order)}};
}
function validate(body){
 if(!body||Array.isArray(body)||typeof body!=='object')return false;
 for(const key of ['customer','note','reason','coupon','mode','status','paymentMode']){
  if(body[key]!=null&&(typeof body[key]!=='string'||body[key].length>100||/[<>&"\x00-\x1f]/.test(body[key])))return false;
 }
 if(body.amount!=null){body.amount=Number(body.amount);if(!Number.isFinite(body.amount)||body.amount<=0||body.amount>1000000)return false}
 if(body.customerId!=null&&![1,2,3].includes(Number(body.customerId)))return false;
 if(body.items!=null&&(!Array.isArray(body.items)||body.items.length>12||body.items.some(x=>!x||!Number.isInteger(+x.id)||!Number.isInteger(+x.qty)||x.qty<1||x.qty>9999)||new Set(body.items.map(x=>+x.id)).size!==body.items.length))return false;
 return ['cash','upi','khata'].includes(body.paymentMode||'cash')&&['completed','pending'].includes(body.status||'completed')&&['upi','cash','neft'].includes(body.mode||'upi');
}
export default {async fetch(request,env){
 const url=new URL(request.url),path=url.pathname,method=request.method;
 const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
 const send=(data,status=200,type='application/json')=>new Response(type==='application/json'?JSON.stringify(data):data,{status,headers:{...headers,'Content-Type':type+'; charset=utf-8'}});
 if(path==='/css/style.css'||path==='/js/app.js')return send(assets[path],200,path.endsWith('css')?'text/css':'application/javascript');
 const existing=(request.headers.get('cookie')||'').match(/(?:^|; )sl_demo=([a-f0-9-]{36})(?:;|$)/);
 const id=existing?existing[1]:crypto.randomUUID();
 headers['Set-Cookie']='sl_demo='+id+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=86400';
 if(path==='/')return send(assets['/'],200,'text/html');
 const invoice=path.match(/^\/orders\/(\d+)\/invoice$/);
 if(!invoice&&!path.startsWith('/api/')&&!['/demo-export','/demo-reset'].includes(path))return send({},404);
 if(method!=='GET'&&method!=='POST')return send({},405);
 let body={};
 if(method==='POST'){
  if(request.headers.get('origin')&&request.headers.get('origin')!==url.origin)return send({},403);
  if(!request.headers.get('content-type')?.startsWith('application/json'))return send({},415);
  try{const raw=await request.text();if(raw.length>8192)throw Error();body=JSON.parse(raw);if(!validate(body))throw Error()}catch{return send({error:'Check your demo input.'},400)}
 }
 const sql=(q,...args)=>env.DB.prepare(q).bind(...args);
 const now=Date.now();
 if(path==='/demo-reset'&&method==='POST'){
  await sql('DELETE FROM shops WHERE id=?',id).run();
  return send({ok:true});
 }
 const old=await sql('SELECT snapshot,revision FROM shops WHERE id=? AND expires>?',id,now).first();
 const shop=createShop(old?JSON.parse(old.snapshot):null);
 if(invoice){const html=shop.invoice(invoice[1]);return html?send(html,200,'text/html'):send({error:'Order not found'},404)}
 if(path==='/demo-export'){headers['Content-Disposition']='attachment; filename="shopledger-demo.json"';return send(shop.db)}
 const result=shop.dispatch(method,url,body);
 if(shop.changed()){
  const json=JSON.stringify(shop.db);
  if(json.length>450000)return send({error:'Demo full. Reset the demo to start again.'},409);
  const out=await sql('INSERT INTO shops VALUES(?,?,1,?) ON CONFLICT(id) DO UPDATE SET snapshot=excluded.snapshot,revision=shops.revision+1,expires=excluded.expires WHERE shops.revision=? OR shops.expires<=?',id,json,now+86400000,old?.revision||0,now).run();
  if(!out.meta.changes)return send({error:'Another sale was saved. Refresh and try again.'},409);
  await sql('DELETE FROM shops WHERE expires<=?',now).run();
 }
 return send(result.data,result.status);
}};
