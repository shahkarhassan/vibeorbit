export function connect(id,key,api,receive,fail){
 let done=false,ws,timeout,ping,backup=false,last=Date.now()
 async function fallback(){
  if(backup||done)return
  backup=true;clearInterval(ping);clearTimeout(timeout);ws?.close()
  while(!done){
   try{let r=await api('poll',{id});if(!done)receive(r)}catch{if(!done)fail()}
   await new Promise(r=>setTimeout(r,document.hidden?6000:2000))
  }
 }
 try{
 ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/live/'+id)
 timeout=setTimeout(fallback,5500)
 ws.onopen=()=>ws.send(JSON.stringify({action:'auth',key}))
 ws.onmessage=e=>{
  if(done||backup)return
  clearTimeout(timeout);last=Date.now()
  let m=JSON.parse(e.data)
  if(!m.alive)receive(m)
 }
 ws.onclose=fallback
 ping=setInterval(()=>{if(Date.now()-last>28000)return fallback();if(ws.readyState===1)ws.send('{"action":"beat"}')},12000)
 }catch{fallback()}
 return {close(){done=true;clearTimeout(timeout);clearInterval(ping);ws?.close()},send(action,emoji,note){
 if(backup||done||ws?.readyState!==1)return false
 ws.send(JSON.stringify({action,emoji,note}));return true
 }}
}
