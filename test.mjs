import {relay} from './app/api/orbit/relay.mjs'
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('migrations/0001.sql','utf8'))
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
