import assert from 'node:assert/strict'
import {Miniflare} from 'miniflare'
import fs from 'node:fs'
const mf=new Miniflare({modules:true,scriptPath:'worker.mjs',d1Databases:['DB'],compatibilityDate:'2026-05-01'})
try{
const db=await mf.getD1Database('DB')
for(let sql of fs.readFileSync('migrations/0001.sql','utf8').split('--> statement-breakpoint')) await db.prepare(sql).run()
let token=()=>crypto.randomUUID().replaceAll('-','')
let endpoint='http://localhost:8855/api/orbit'
for(let invite of [token(),null]){
 let one=token(),two=token()
 async function call(key,action,x={}){
 let r=await mf.dispatchFetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action,key,invite,country:'PK',...x}),signal:AbortSignal.timeout(8000)})
 let out=await r.text();console.log(action,r.status,out.slice(0,140));return JSON.parse(out)}
 let {id}=await call(one,'start',{host:!!invite});assert(id)
 assert.equal((await call(two,'start')).id,id);await call(one,'send',{id,emoji:1});assert.equal((await call(two,'poll',{id})).log.length,1);await call(one,'leave',{id})
}
} finally {await mf.dispose()}
