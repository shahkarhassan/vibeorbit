/* HTTP is authoritative on every host, including browsers that block WebSocket upgrades. */
export function connect(id,key,api,receive,fail){
 let done=false,timer,active=false
 async function poll(){
  if(done||active)return
  clearTimeout(timer);active=true
  try{const r=await api('poll',{id,key});if(!done)receive(r)}
  catch{if(!done)fail()}
  finally{active=false;if(!done)timer=setTimeout(poll,document.hidden?5000:1500)}
 }
 const wake=()=>{if(!document.hidden)poll()}
 document.addEventListener('visibilitychange',wake)
 window.addEventListener('online',wake)
 poll()
 return {close(){done=true;clearTimeout(timer);document.removeEventListener('visibilitychange',wake);window.removeEventListener('online',wake)},send(){return false}}
}
