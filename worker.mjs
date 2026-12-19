import { relay } from './app/api/orbit/relay.mjs'
export default {
 async fetch(req,env){
  const url=new URL(req.url)
  if(url.pathname!='/api/orbit')return new Response(null,{status:404})
  if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return new Response(null,{status:405})
  if(req.headers.get('origin') && req.headers.get('origin')!==url.origin)return new Response(null,{status:403})
  if(+req.headers.get('content-length')>512)return new Response(null,{status:413})
  try{
    const s=await req.text()
    if(s.length>512)return new Response(null,{status:413})
    return Response.json(await relay(env.DB,JSON.parse(s)),{headers:{'Cache-Control':'no-store'}})
  }catch{return Response.json({error:'Could not connect. Try again.'},{status:400})}
 },
 async scheduled(event,env){
  const now=Date.now()
  await env.DB.batch([env.DB.prepare('DELETE FROM rooms WHERE ts<? OR closed=1').bind(now-45000),env.DB.prepare('DELETE FROM blocks WHERE ts<?').bind(now-30*86400000)])
 }
}
