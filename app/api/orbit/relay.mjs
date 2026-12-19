import {validNote,gifts} from '../../gifts.mjs'
import {icons,codes} from '../../shared.mjs'
export async function relay(db,m,now=Date.now(),ownerDigest=""){
 const {key,action,id,invite,country,emoji}=m,ok=x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x)
 const q=(s,...p)=>db.prepare(s).bind(...p)
 if(!ok(key))return {error:'Session invalid'}
 const a=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))),x=>x.toString(16).padStart(2,'0')).join('')
 const month=30*86400000
 if(action==='support')return {url:(await q("SELECT value FROM settings WHERE id=?",'support').first())?.value||''}
 if(['dashboard','review','suspend','restore','configure'].includes(action)){
  if(a!==ownerDigest)return {error:'Unauthorized'}
  if(action==='configure'){
    if(typeof m.url!=='string'||m.url&&!/^https:\/\/(www\.)?patreon\.com\/(c\/)?[a-zA-Z0-9_-]+\/?$/.test(m.url))return {error:'Use a public Patreon profile URL'}
    await q('INSERT OR REPLACE INTO settings VALUES(?,?)','support',m.url).run()
  }
  if(['review','suspend','restore'].includes(action)){
   let entry=await q('SELECT id FROM blocks WHERE rowid=? AND report>0 AND ts>?',id,now-month).first()
   if(!entry)return {error:'Expired'}
   const target=entry.id.slice(64)
   if(action==='suspend')await q('INSERT OR REPLACE INTO limits VALUES(?,?,?)','ban'+target,now+86400000,0).run()
   if(action==='restore')await q('DELETE FROM limits WHERE id=?','ban'+target).run()
   await q('UPDATE blocks SET report=2 WHERE id=?',entry.id).run()
  }
  return {reports:(await q("SELECT rowid AS ticket, ts, report, substr(id,65,8) AS subject, EXISTS(SELECT 1 FROM limits WHERE limits.id='ban'||substr(blocks.id,65) AND limits.ts>?) AS banned FROM blocks WHERE report>0 AND ts>? ORDER BY report,ts DESC LIMIT 100",now,now-month).all()).results,url:(await q("SELECT value FROM settings WHERE id=?",'support').first())?.value||''}
 }
 const fresh=now-300000
 if(action==='start'){
  const profile=m.profile??0
  if(!Number.isInteger(profile)||profile<0||profile>23)return {error:'Try again.'}
  if((m.host&&!ok(invite))||!codes.includes(country)||invite&&!ok(invite))return {error:'Invalid invitation'}
  if(await q('SELECT id FROM limits WHERE id=? AND ts>?','ban'+a,now).first())return {error:'Paused'}
  const counter=await q('INSERT INTO limits VALUES(?,?,1) ON CONFLICT(id) DO UPDATE SET hits=CASE WHEN ts<=? THEN 1 ELSE hits+1 END, ts=CASE WHEN ts<=? THEN ? ELSE ts END RETURNING hits',a,now+60000,now,now,now+60000).first()
  if(counter.hits>6)return {error:'Slow down for a moment.'}
  await q("DELETE FROM limits WHERE ts<=?",now).run()
  const existing=await q('SELECT id FROM rooms WHERE closed=0 AND ts>? AND (a=? OR b=?) AND invite IS ? ORDER BY ts DESC LIMIT 1',fresh,a,a,invite||null).first()
  if(existing)return {id:existing.id}
  let rid=crypto.randomUUID().replaceAll('-','')
  let batch=[q('DELETE FROM rooms WHERE ts<?',fresh),q('DELETE FROM blocks WHERE ts<?',now-30*86400000)]
  if(!m.host)batch.push(q(`UPDATE rooms SET b=?,cb=?,profileB=?,pingA=?,pingB=?,ts=? WHERE id=(SELECT id FROM rooms WHERE b IS NULL AND closed=0 AND a!=? AND invite IS ? AND NOT EXISTS (SELECT 1 FROM blocks WHERE id=a||? OR id=?||a) ORDER BY ts LIMIT 1) RETURNING *`,a,country,profile,now,now,now,a,invite||null,a,a))
  if(!invite||m.host)batch.push(q(`INSERT INTO rooms(id,a,ca,profileA,invite,ts) SELECT ?,?,?,?,?,? WHERE ? OR changes()=0 RETURNING *`,rid,a,country,profile,invite||null,now,m.host?1:0))
  const r=(await db.batch(batch)).slice(2).flatMap(o=>o.results)[0]
  if(!r)return {error:'Invite taken or expired. Ask for a new link.'}
  return {id:r.id}
 }
 if(!ok(id))return {error:'Invalid room'}
 let r=await q('SELECT * FROM rooms WHERE id=? AND (a=? OR b=?) AND ts>?',id,a,a,fresh).first()
 if(!r)return {closed:true}
 const me=r.a===a?0:1,peer=me?r.a:r.b
 if(r.closed)return {closed:true}
 if(['leave','block','report'].includes(action)){
  if(peer&&action!=='leave')await q('INSERT OR REPLACE INTO blocks VALUES(?,?,?)',a+peer,now,action==='report'?1:0).run()
  await q("UPDATE rooms SET closed=1,msgs='[]',profileA=0,profileB=0 WHERE id=?",id).run()
  return {closed:true}
 }
 if(r.closed)return {closed:true}
 if(!peer){if(now-r.ts>9500)await q('UPDATE rooms SET ts=? WHERE id=? AND closed=0',now,id).run();return {waiting:true}}
 if((me?r.pingA:r.pingB)<fresh){await q("DELETE FROM rooms WHERE id=?",id).run();return {closed:true}}
 if(now-(me?r.pingB:r.pingA)>8500)await q("UPDATE rooms SET "+(me?"pingB":"pingA")+"=?,ts=? WHERE id=?",now,now,id).run()
 let log=JSON.parse(r.msgs)
 if(action==='send'||action==='gift'){
  const note=action==='gift'?validNote(m.note):null
  const mid=m.mid??crypto.randomUUID().replaceAll('-','')
  if(!ok(mid))return {error:'Invalid message'}
  if(!Number.isInteger(emoji)||!icons[emoji])return {error:'Emoji only'}
  if(action==='gift'&&(!note||!gifts.includes(emoji)))return {error:'Try again.'}
  let saved=false
  for(let attempt=0;attempt<12;attempt++){
   if(log.some(x=>x[0]===me&&x[4]===mid)){saved=true;break}
   if(action==='gift'&&log.some(x=>x[0]===me&&x[3]&&x[2]>now-10000))return {error:'Slow down for a moment.'}
   if(log.length>=100)return {error:'100 emoji limit reached. End this chat to start another.'}
   if(log.filter(x=>x[0]===me).slice(-4).filter(x=>x[1]===emoji&&x[2]>now-10000).length>=4)return {error:'Slow down for a moment.'}
   if(log.filter(x=>x[0]===me&&x[2]>now-3000).length>=10)return {error:'Slow down for a moment.'}
   const result=await q("UPDATE rooms SET msgs=json_insert(msgs,'$[#]',json_array(?,?,?,?,?)),ts=max(ts,?) WHERE id=? AND closed=0 AND json_array_length(msgs)=? RETURNING id",me,emoji,now,note,mid,now,id,log.length).first()
   if(result){saved=true;break}
   r=await q('SELECT * FROM rooms WHERE id=? AND closed=0',id).first()
   if(!r)return {closed:true}
   log=JSON.parse(r.msgs)
  }
  if(!saved)return {error:'Try again.'}
 }else if(action==='share')await q('UPDATE rooms SET '+(me?'shareB':'shareA')+'=1 WHERE id=?',id).run()
 else if(now-r.ts>9500)await q('UPDATE rooms SET ts=? WHERE id=?',now,id).run()
 r=await q('SELECT * FROM rooms WHERE id=? AND closed=0',id).first()
 if(!r)return {closed:true}
 log=JSON.parse(r.msgs)
 return {ids:log.map(x=>x[4]||null),peerOnline:now-(me?r.pingA:r.pingB)<20000,profile:me?r.profileA:r.profileB,country:me?r.ca:r.cb,me,log:log.map(x=>x[3]?[x[0],x[1],x[3]]:[x[0],x[1]]),consent:!!(r.shareA&&r.shareB),asked:!!(me?r.shareB:r.shareA),other:!!(me?r.shareA:r.shareB)}
}
