// HTTP is the authoritative transport until live WebSocket delivery is validated.
export function connect(id,key,api,receive,fail){
 let done=false,timer,active=false
 async function poll(){
  if(done||active)return
  active=true
  try{const r=await api('poll',{id,key});if(!done){if(r.error)fail();else receive(r)}}catch{if(!done)fail()}
  finally{active=false;if(!done)timer=setTimeout(poll,document.hidden?4000:1200)}
 }
 function resume(){if(!document.hidden){clearTimeout(timer);poll()}}
 document.addEventListener('visibilitychange',resume)
 poll()
 return {close(){done=true;clearTimeout(timer);document.removeEventListener('visibilitychange',resume)},send(){return false}}
}
