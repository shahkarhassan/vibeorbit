import {useState} from 'react'
export function Admin({api}){
 const [key,K]=useState(''),[data,S]=useState(),[err,E]=useState(''),[url,U]=useState('')
 async function run(action,id){
 E('')
 try{let r=await api(action,{key,id,url});if(r.error)throw Error(r.error);S(r);U(r.url)}catch(e){E(e.message)}
 }
 return <section className="center desk"><h2>VibeOrbit · Moderation</h2>
 {!data?<form onSubmit={e=>{e.preventDefault();run('dashboard')}}><input type="password" autoComplete="off" aria-label="Owner key" placeholder="Owner key" value={key} onChange={e=>K(e.target.value)}/><button className="primary">Unlock</button></form>:<>
 <button onClick={()=>location.assign(location.pathname+'?home')}>Lock and exit</button>
 <label>Public Patreon profile<input type="url" value={url} onChange={e=>U(e.target.value)}/></label><button className="outline" onClick={()=>run('configure')}>Save link · clear to hide</button>
 <p>{data.url||'Support button hidden'}</p>
 <button onClick={()=>run('dashboard')}>Refresh reports</button>
 <small>Up to 100 reports from the last 30 days. No message content. Browser suspensions prevent new chats for 24 hours.</small>
 {!data.reports.length&&<p>No reports</p>}
 {data.reports.map(r=><article key={r.ticket}><hr/>#{r.ticket} · {r.subject} · {new Date(r.ts).toLocaleString()} · {r.report===2?'Reviewed':'Open'}
 {r.report===1&&<button onClick={()=>run('review',r.ticket)}>Mark reviewed</button>}
 <button onClick={()=>confirm('Change access for this browser?')&&run(r.banned?'restore':'suspend',r.ticket)}>{r.banned?'Restore':'Suspend 24h'}</button></article>)}</>}
 <p role="alert">{err}</p></section>
}
