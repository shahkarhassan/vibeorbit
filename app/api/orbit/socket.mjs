import {relay} from './relay.mjs'
export function socket(request,db,peers){
 const u=new URL(request.url),id=u.pathname.split('/').pop()
 if(!/^[a-f0-9]{32}$/.test(id)||request.headers.get('origin')!==u.origin||request.headers.get('upgrade')?.toLowerCase()!=='websocket')return new Response(null,{status:403})
 const [client,ws]=Object.values(new WebSocketPair())
 ws.accept()
 let key='',last='',timer,beat=Date.now(),queue=Promise.resolve(),next=0
 const close=()=>{clearTimeout(timer);peers?.delete(ws);try{ws.close(1000,'Ended')}catch{}}
 const push=o=>{let s=JSON.stringify(o);if(last!==s||o.error){ws.send(s);if(!o.error)last=s}}
 const refresh=async()=>{
  let r=await relay(db,{id,key,action:'poll'})
  push(r)
  if(r.closed||r.error)close()
  return r
 }
 const schedule=()=>{clearTimeout(timer);timer=setTimeout(async()=>{
   if(!key||Date.now()-beat>36000)return close()
   try{await refresh();if(ws.readyState===1)schedule()}catch{close()}
 },!key?7000:peers?14000:1600)}
 const wake=()=>refresh().catch(close)
 ws.addEventListener('close',close);ws.addEventListener('error',close)
 ws.addEventListener('message',e=>{
  if(typeof e.data!=='string'||e.data.length>400)return close()
  if(Date.now()<next){push({error:'Slow down for a moment.'});return}
  next=Date.now()+65
  queue=queue.then(async()=>{
    let m=JSON.parse(e.data)
    beat=Date.now()
    if(!key){
      if(m.action!=='auth'||!/^[a-f0-9]{32}$/.test(m.key))return close()
      key=m.key
      let r=await refresh()
      if(r.closed||r.error)return
      peers?.set(ws,wake);schedule()
    }else if(m.action==='beat'){ws.send('{"alive":true}');return}
    else if(['gift','send','share','leave','block','report'].includes(m.action)){
      const r=await relay(db,{id,key,action:m.action,emoji:m.emoji,note:m.note})
      if(r.error)return push(r)
      await refresh()
    }else return close()
    if(peers)await Promise.all([...peers].filter(([s])=>s!==ws).map(([,notify])=>notify()))
  }).catch(close)
 })
 schedule()
 return new Response(null,{status:101,webSocket:client})
}
