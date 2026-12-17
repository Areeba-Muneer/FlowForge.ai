const headers={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':'no-store','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'"};
function json(x,status=200){return new Response(JSON.stringify(x),{status,headers:{...headers,'content-type':'application/json;charset=utf-8'}})}
export default {async fetch(req,env){const u=new URL(req.url);if(u.pathname==='/api/status'&&req.method==='GET')return json({live:hasModel(env)});
if(u.pathname==='/api/run'&&req.method==='POST'){try{const len=Number(req.headers.get('content-length')||0);if(len>250000)return json({error:'Request too large'},413);const body=await req.text();if(body.length>250000)return json({error:'Request too large'},413);return json(await execute(JSON.parse(body),env))}catch(e){return json({error:e.message},400)}}
if(req.method!=='GET')return json({error:'Method not allowed'},405);
const page=u.pathname==='/'?assets['/']:assets[u.pathname];return page?new Response(page[1],{headers:{...headers,'content-type':page[0]}}):new Response('Not found',{status:404,headers});}};
