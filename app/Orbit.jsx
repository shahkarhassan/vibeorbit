import {useState as state,useRef,useEffect} from 'react'
import {Globe} from './globe'
import {icons,codes} from './shared.mjs'
import {replay} from './replay.mjs'
import {Orbit as Logo,BookHeart,CircleHelp,Shuffle,Link2,X,Check,Globe2,ShieldAlert,Video,ChevronDown,Bot,Smile,LoaderCircle,Copy,UsersRound,Compass,LockKeyhole,ScanFace} from 'lucide-react'
const uuid=()=>crypto.randomUUID().replaceAll('-','')
const region=c=>c==='XX'?'Hidden region':new Intl.DisplayNames('en',{type:'region'}).of(c)
const flag=c=>c==='XX'?'🌎':String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt()))
let ownInviteKey
async function api(action,body={}){
 let key=localStorage.voKey||(localStorage.voKey=uuid())
 if(action==='start')ownInviteKey=body.invite&&!body.host&&localStorage.voOwn===body.invite?uuid():null
 if(ownInviteKey)key=ownInviteKey
 const r=await fetch('/api/orbit',{signal:AbortSignal.timeout(11000),method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,action,...body}),keepalive:action==='leave'})
 return r.json()
}
const presets=[['Faces',0,24],['Love',24,42],['Nature',42,64],['Food',64,74],['Fun',74,icons.length]]
export default function Orbit(){
 const [mode,M]=state('home'),[dialog,D]=state(''),[country,C]=state('XX'),[stamps,S]=state([]),[invite,I]=state(''),[room,R]=state(''),[chat,H]=state({}),[error,E]=state(''),[tab,T]=state(0),[copied,K]=state(false),[busy,B]=state(false),[record,F]=state(false),[incoming,J]=state('')
 const generation=useRef(0),list=useRef(),box=useRef(),flight=useRef(false)
 const demo=mode==='demo', log=chat.log||[],me=chat.me||0
 useEffect(()=>{C(localStorage.voCountry||'XX');S(JSON.parse(localStorage.voStamps||'[]'));let code=location.hash.slice(1);if(!DEMO&&/^[a-f0-9]{32}$/.test(code)){J(code);D('join')}},[])
 useEffect(()=>{if(dialog){box.current.showModal()}else box.current.close()},[dialog])
 useEffect(()=>{if(list.current)list.current.scrollTop=list.current.scrollHeight},[log.length,mode])
 useEffect(()=>{
 if(!room)return
 let done=false,timer,waiting=true;const rDelay=()=>document.hidden?7000:waiting?3000:1500
 async function poll(){
 try{
 let r=await api('poll',{id:room})
 if(done)return
 if(r.error)throw Error()
 if(r.closed){R('');M('ended');return}
 if(!r.waiting){waiting=false;
 H(r);M('chat')
 if(r.country!=='XX'&&r.log.some(x=>x[0]===0)&&r.log.some(x=>x[0]===1)){
 let a=[...new Set([...JSON.parse(localStorage.voStamps||'[]'),r.country])]
 localStorage.voStamps=JSON.stringify(a);S(a)
 }}
 E(e=>e==='Reconnecting…'?'':e)
 }catch{if(!done)E('Reconnecting…')}
 if(!done)timer=setTimeout(poll,rDelay())
 }
 poll()
 const leave=()=>api('leave',{id:room}).catch(()=>{})
 window.addEventListener('pagehide',leave)
 return()=>{done=true;clearTimeout(timer);window.removeEventListener('pagehide',leave)}
 },[room])
 async function start(kind){
 B(true);E('');localStorage.voCountry=country
 let code=kind==='host'?uuid():kind==='join'?incoming:null
 try{
 let r=await api('start',{country,invite:code,host:kind==='host'})
 if(!r.id)throw Error(r.error||'Unable to connect')
 if(kind==='host')localStorage.voOwn=code;D('');H({});K(false);I(kind==='host'?location.origin+location.pathname+'#'+code:'');R(r.id);M('waiting')
 if(kind==='join')history.replaceState(null,'',location.pathname)
 }catch(e){E(e.message)}finally{B(false)}
 }
 async function end(action='leave',next='home'){
 generation.current++;D('');E('');let id=room;R('');I('');H({});M(next);T(0)
 if(id)try{let r=await api(action,{id});if(!r.closed)throw Error()}catch{E('Could not confirm '+action+'.')}
 }
 function practice(){end('leave','demo');H({log:[[1,0]],me:0,consent:true})}
 async function send(emoji){
 E('')
 if(demo){
 const n=generation.current
 H(h=>({...h,log:[...h.log,[0,emoji]].slice(-100)}))
 setTimeout(()=>{if(n===generation.current)H(h=>({...h,log:[...h.log,[1,({0:3,24:30,52:51,64:65,1:2})[emoji]??(emoji+1)%icons.length]].slice(-100)}))},600);return
 }
 if(flight.current)return
 flight.current=true
 try{let r=await api('send',{id:room,emoji});if(r.error)E(r.error)}catch{E('Could not send. Try again.')}finally{flight.current=false}
 }
 async function share(){
 if(!chat.consent){D('share');return}
 F(true);try{await replay(log,me)}catch{E('Video export unavailable on this browser.')}finally{F(false)}
 }
 const home=mode==='home'
 const modal=['host','join','random'].includes(dialog)
 function open(d){E('');D(d)}
 return <>
 <header><button className="brand" onClick={()=>home?D(''):open('quit')}><Logo/>VibeOrbit</button>
 <div className="nav"><button onClick={()=>open('passport')}><BookHeart/>Passport <b>{stamps.length}</b></button><button aria-label="How it works" onClick={()=>open('help')}><CircleHelp/></button></div></header>
 {home?<main><section className="intro">
 <div className="eyebrow"><span/> EMOJI-ONLY CHAT</div>
 <h1>Say hello.<br/><em>No words.</em></h1>
 {DEMO?<><p>Chat with a friend using just emoji.<br/>How much can you say?</p><div className="actions"><a className="primary launch" href="https://vibeorbit-shahkar.shahkarhassan8.chatgpt.site/"><Globe2/>Open live chat</a><button className="outline" onClick={practice}><Bot/>Try a practice chat</button></div><p className="note">Live chat opens VibeOrbit · 18+</p></>:<><p>Meet someone anywhere in the world.<br/>One-on-one chats, entirely in emoji.</p>
 <div className="actions"><button className="primary" onClick={()=>open('random')}><Shuffle/>Meet someone</button><button className="outline" onClick={()=>open('host')}><Link2/>Invite a friend</button></div>
 <button className="solo" onClick={practice}><Bot/>Try a practice chat</button></>}
 </section><Globe/></main>:mode==='waiting'||mode==='ended'?<section className="center">
 {mode==='waiting'?<><LoaderCircle className="spin"/><h2>{invite?'Waiting for your friend':'Looking for a match'}</h2>
 {invite?<><p>Send this link to one friend. Keep this tab open until they join.</p><input aria-label="Invite link" readOnly onFocus={e=>e.target.select()} value={invite}/><button className="primary" onClick={async()=>{try{await navigator.clipboard.writeText(invite);K(true)}catch{E('Select and copy the link above.')}}}>{copied?<Check/>:<Copy/>}{copied?'Copied':'Copy invite link'}</button><a className="testlink" target="_blank" rel="noopener noreferrer" href={invite}>Test in a second tab</a></>:<p>Both people need to be here at the same time. You can practice while the community grows.</p>}
 <button className="solo" onClick={practice}>Switch to practice</button><button onClick={()=>end()}>Cancel</button></>:<><h2>Chat ended</h2><p>Your partner left or the connection expired.</p><button className="primary" onClick={()=>end()}>Back home</button></>}</section>:
 <section className="chat">
 <div className="toolbar"><strong>{demo?'🤖 Practice bot':flag(chat.country)+' '+region(chat.country)}</strong>
 <button disabled={!log.length||record} onClick={share}><Video/>{record?'Saving…':chat.other&&!chat.asked?'Review request':chat.asked&&!chat.consent?'Requested':'Replay'}</button>
 {!demo&&<button aria-label="Safety" onClick={()=>open('safety')}><ShieldAlert/></button>}<button onClick={()=>open('quit')}><X/>End</button></div>
 <div ref={list} className="conversation">{!log.length&&<p>You're connected! Send a wave to start.</p>}
 {log.map(([who,i],k)=><div key={k} className={who===me?'mine':'theirs'}>{icons[i]}</div>)}</div>
 <div className="picker"><div className="tabs">{presets.map(([name],i)=><button key={i} aria-pressed={i===tab} onClick={()=>T(i)}>{name}</button>)}</div>
 <div className="grid">{icons.slice(...presets[tab].slice(1)).map((e,i)=><button key={e} onClick={()=>send(presets[tab][1]+i)}>{e}</button>)}</div></div></section>}
 {home&&<footer><span><LockKeyhole/>No profile needed</span><span><Globe2/>Across languages</span><button onClick={()=>open('privacy')}>Privacy & safety</button></footer>}
 {error&&!dialog&&<div className="error" role="alert">{error}</div>}
 <dialog ref={box} onCancel={()=>D('')}><button aria-label="Close" className="x" onClick={()=>D('')}><X/></button>
 {modal&&<><h2>{dialog==='host'?'Invite a friend':dialog==='join'?'Join your friend':'Meet someone'}</h2><p>{dialog==='random'?'Match with a real person who is also waiting.':'Use a one-time link for a private chat.'}</p>
 <label>Share a region <small>Optional</small><div className="select"><select value={country} onChange={e=>C(e.target.value)}>{codes.map(c=><option key={c} value={c}>{flag(c)} {region(c)}</option>)}</select><ChevronDown/></div></label>
 <p className="note">By continuing you confirm you are 18 or older. No harassment, spam or solicitation. Regions are self-selected. Messages are temporarily stored. Your partner can take screenshots.</p>
 <button disabled={busy} className="primary" onClick={()=>start(dialog)}>{busy?'Connecting…':dialog==='host'?'Create invite':dialog==='join'?'Join chat':'Start matching'}</button></>}
 {dialog==='passport'&&<><h2>Your passport</h2><p>Exchange emoji with someone who shares a region to collect a stamp on this device.</p><div className="stamps">{stamps.length?stamps.map(c=><div key={c}>{flag(c)}<small>{region(c)}</small></div>):<><Compass/>No stamps yet</>}</div><p className="note">Practice chats don't earn stamps.</p></>}
 {dialog==='help'&&<><h2>How it works</h2><p>{DEMO?'Spin the globe, then try a chat with the practice bot. Select Open live chat for friend invites, passport stamps and random matching.':'Spin the globe. Choose a random match, invite a friend, or try the practice bot.'}</p><p>Tap an emoji to send it. Exchange at least one each to earn a region stamp. Use Replay to save a vertical recap with mutual consent.</p><button className="outline" onClick={()=>D('privacy')}>Privacy & safety</button></>}
 {dialog==='privacy'&&<><h2>Privacy & safety</h2><p>Chat uses a random browser identifier. Region and stamps stay on your device unless you choose to share your region.</p><p>Ending a chat clears its messages. Inactive rooms expire after 45 seconds and are cleaned up on new matches or every ten minutes. Reports flag the anonymous pair for review and block rematching. Blocks expire after 30 days and can be bypassed by clearing browser data.</p><p>Pilot for adults. No live moderation. Use End or the shield to leave an uncomfortable chat.</p></>}
 {dialog==='quit'&&<><h2>Leave this chat?</h2><p>Save your replay before leaving. You can't reopen this conversation.</p><button className="primary" onClick={()=>end()}>Leave chat</button></>}
 {dialog==='safety'&&<><h2>Safety</h2><p>Both options end the chat and block this browser pair for 30 days. Reporting also flags the match without saving messages.</p><button className="primary" onClick={()=>end('report')}>Report and block</button><button onClick={()=>end('block')}>Block only</button></>}
 {dialog==='share'&&<><h2>Allow a replay?</h2><p>When you both agree, either person can download the conversation as a vertical replay. Consent lasts for the rest of this chat. Unsupported browsers save a still image.</p><button className="primary" onClick={async()=>{try{await api('share',{id:room});D('')}catch{E('Try again.')}}}>Allow replay</button></>}
 {error&&<p role="alert">{error}</p>}
 </dialog></>
}
