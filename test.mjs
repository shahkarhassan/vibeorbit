import {relay} from './app/api/orbit/relay.mjs'
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:');for(const f of fs.readdirSync('migrations').filter(x=>x.endsWith('.sql')).sort())db.exec(fs.readFileSync('migrations/'+f,'utf8'))
const D={prepare:s=>({bind:(...p)=>{let q=db.prepare(s);return {run:()=>q.run(...p),first:()=>q.get(...p),all:()=>({results:q.all(...p)})}}}),batch:qs=>qs.map(q=>q.all())}
for(let priv of [false,true]){
db.exec('DELETE FROM rooms;DELETE FROM blocks;')
let invite=priv?'c'.repeat(32):null
let send=(k,action,x={})=>relay(D,{key:k.repeat(32),action,country:k==='a'?'PK':'CN',invite,...x})
let {id}=await send('a','start',{host:priv})
assert((await send('a','poll',{id})).waiting)
assert.equal((await send('b','start')).id,id)
assert.equal((await send('a','poll',{id})).country,'CN')
assert((await send('d','poll',{id})).closed)
assert((await send('a','send',{id,emoji:'hello'})).error)
await send('b','send',{id,emoji:3})
assert.deepEqual((await send('a','share',{id})).log,[[1,3]])
await send('b','share',{id})
assert((await send('a','poll',{id})).consent)
await send('a','report',{id});assert((await send('b','poll',{id})).closed)
if(!priv){let a=await send('a','start');assert.notEqual(a.id,(await send('b','start')).id)}
console.log('passed',priv?'invite':'random')}
assert.equal((await relay(D,{key:'e'.repeat(32),action:'dashboard'})).error,'Unauthorized')
const user=(action,p={})=>relay(D,{key:'e'.repeat(32),country:'US',action,...p})
for(let i=0;i<6;i++)await user('start')
assert.ok((await user('start')).error)
console.log('access and throttling passed')
const actor=(c,action,p={})=>relay(D,{key:c.repeat(32),country:'XX',action,...p})
const code='1'.repeat(32)
const {id:rid}=await actor('7','start',{host:true,invite:code,profile:13})
assert.equal((await actor('8','start',{invite:code})).id,rid)
const ref={id:rid}
assert.equal((await actor('8','poll',ref)).profile,13)
assert.equal((await actor('7','poll',ref)).profile,0)
assert.ok((await actor('7','gift',{...ref,giftA:50})).error)
import {gifts} from './app/gifts.mjs'
import {recap} from './app/recap.mjs'
const gift={id:rid,emoji:gifts[0],note:'生日快乐！'}
for(const note of ['','https://test.com','x'.repeat(81),'hello@example.com'])assert.ok((await actor('7','gift',{...gift,note})).error)
assert.equal((await actor('7','gift',gift)).log[0][2],gift.note)
assert.ok((await actor('7','gift',gift)).error)
assert.equal((await actor('8','poll',ref)).log[0][2],gift.note)
assert.equal(recap([[0,3],[1,4]]).topic,0)
await actor('8','leave',ref)
assert.equal(db.prepare('SELECT msgs FROM rooms WHERE id=?').get(rid).msgs,'[]')
console.log('Gift privacy, cooldown, profiles and local recap passed')
