import assert from 'node:assert/strict'
import {Miniflare} from 'miniflare'
import fs from 'node:fs'
const mf=new Miniflare({modules:true,scriptPath:'worker.mjs',durableObjects:{ROOMS:'ChatRoom'},d1Databases:['DB'],compatibilityDate:'2026-05-01'})
try{
const db=await mf.getD1Database('DB')
for(let f of ['0001','0002','0003'])for(let sql of fs.readFileSync('migrations/'+f+'.sql','utf8').split('--> statement-breakpoint')) await db.prepare(sql).run()
let token=()=>crypto.randomUUID().replaceAll('-','')
let endpoint='http://localhost:8855/api/orbit'
for(let invite of [token(),null]){
 let one=token(),two=token()
 async function call(key,action,x={}){
 let r=await mf.dispatchFetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action,key,invite,country:'PK',...x}),signal:AbortSignal.timeout(8000)})
 let out=await r.text();console.log(action,r.status,out.slice(0,140));return JSON.parse(out)}
 let {id}=await call(one,'start',{host:!!invite});assert(id)
 assert.equal((await call(two,'start')).id,id);await call(one,'send',{id,emoji:1});assert.equal((await call(two,'poll',{id})).log.length,1)
 const clients=[]
 for(let key of [one,two]){
 const res=await mf.dispatchFetch('http://localhost:8855/live/'+id,{headers:{Upgrade:'websocket',Origin:'http://localhost:8855'}})
 assert.equal(res.status,101)
 const ws=res.webSocket;ws.accept();clients.push(ws)
 const got=new Promise(resolve=>ws.addEventListener('message',e=>resolve(JSON.parse(e.data)),{once:true}))
 ws.send(JSON.stringify({action:'auth',key}))
 assert.equal((await got).log.length,1)
 }
 const got=new Promise(resolve=>clients[1].addEventListener('message',e=>resolve(JSON.parse(e.data)),{once:true}))
 await new Promise(ok=>setTimeout(ok,100))
 clients[0].send(JSON.stringify({action:'send',emoji:3}))
 assert.deepEqual((await got).log,[[0,1],[0,3]])
 console.log('WebSocket broadcast passed')
 clients.forEach(c=>c.close())
 await call(one,'leave',{id})
}
} finally {await mf.dispose()}
