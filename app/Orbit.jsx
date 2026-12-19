import {lex,Profile,profileLabel,Insights} from './social'
import {gifts,validNote} from './gifts.mjs'
import {recap} from './recap.mjs'
import {tr,copy,langs} from './strings.mjs'
import {connect} from './transport.mjs'
import {Admin} from './admin'
const demoOnly=typeof DEMO!=='undefined'&&DEMO
import {useState as state,useRef,useEffect} from 'react'
import {Globe} from './globe'
import {icons,codes} from './shared.mjs'
import {replay} from './replay.mjs'
import {Orbit as Logo,BookHeart,CircleHelp,Shuffle,Link2,X,Check,Globe2,ShieldAlert,Video,ChevronDown,Bot,Smile,LoaderCircle,Copy,UsersRound,Compass,LockKeyhole,ScanFace} from 'lucide-react'
const uuid=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
const volatile={}
function storage(name){try{return typeof window!=='undefined'?window[name]:volatile}catch{return volatile}}
const localStorage=storage('localStorage'),session=storage('sessionStorage')
const read=(value,fallback)=>{try{return JSON.parse(value)||fallback}catch{return fallback}}
const saveSession=value=>{try{session.voRoom=JSON.stringify(value)}catch{}}
const clearSession=()=>{try{delete session.voRoom}catch{}}


const flag=c=>c==='XX'?'🌎':String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt()))
let ownInviteKey
async function api(action,body={}){
 let key=body.key||ownInviteKey||localStorage.voKey
 if(!key){key=uuid();try{localStorage.voKey=key}catch{}}
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),12000)
 try{
  const r=await fetch('/api/orbit',{signal:controller.signal,method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,action,...body})})
  if(!r.ok)throw Error('Connection unavailable')
  return await r.json()
 }finally{clearTimeout(timer)}
}
const presets=[['Faces',0,24],['Love',24,42],['Nature',42,64],['Food',64,74],['Fun',74,icons.length]]
export default function Orbit(){
 const [mode,M]=state('home'),[dialog,D]=state(''),[country,C]=state('XX'),[stamps,S]=state([]),[invite,I]=state(''),[room,R]=state(''),[chat,H]=state({}),[error,E]=state(''),[tab,T]=state(0),[copied,K]=state(false),[busy,B]=state(false),[record,F]=state(false),[incoming,J]=state('')
 const [language,L]=state('en'),[admin,A]=state(false),[url,U]=state(''),[progress,P]=state({}),[day,Y]=state(0)
 const t=x=>tr(language,typeof x==='number'?copy[x]:x)
 const region=c=>{if(c==='XX'||!c)return t(43);try{return new Intl.DisplayNames(language,{type:'region'}).of(c)}catch{return c}}
 const [profile,V]=state(0),[gift,G]=state(gifts[0]),[note,N]=state(''),[until,Z]=state(0)
 const u=lex(language)
 const live=useRef(),roomKey=useRef(),activeRoom=useRef(),submitRef=useRef(false)
 const [sending,SW]=state(false),[pending,SP]=state(null),[status,ST]=state('connecting')
 const labels={en:['Connected','Partner away • waiting to reconnect','Reconnecting…','Sending…','Sent to server','Retry message'],zh:['已连接','对方暂离，等待重连','正在重连…','发送中…','已发送到服务器','重试消息'],ja:['接続済み','相手の再接続を待機中','再接続中…','送信中…','サーバー送信済み','再送信'],ko:['연결됨','상대방 재연결 대기','재연결 중…','전송 중…','서버 전송 완료','다시 보내기'],ur:['منسلک','دوسرے صارف کے دوبارہ جڑنے کا انتظار','دوبارہ جڑ رہا ہے…','بھیجا جا رہا ہے…','سرور کو بھیج دیا گیا','دوبارہ بھیجیں']}[language]
 function merge(r){if(r.log)H(h=>h.log&&h.log.length>r.log.length?{...h,asked:h.asked||r.asked,other:h.other||r.other,consent:h.consent||r.consent}:{...r,asked:h.asked||r.asked,other:h.other||r.other,consent:h.consent||r.consent})}

 useEffect(()=>{if(until){const timer=setTimeout(()=>Z(0),Math.max(0,until-Date.now()));return()=>clearTimeout(timer)}},[until])
 const targets=[day%8,24+day%8,42+day%8]
 const sent=progress[day]||[]
 function score(i){
   if(!targets.includes(i)||sent.includes(i))return
   const updated={...progress,[day]:[...sent,i]}
   P(updated);localStorage.voDaily=JSON.stringify(updated)
 }
 useEffect(()=>{
  const lang=localStorage.voLang||navigator.language.split('-')[0]
  if(langs.includes(lang))L(lang)
  const date=()=>Y(Math.floor(Date.now()/86400000));date()
  P(read(localStorage.voDaily,{}))
  if(!demoOnly){A(location.hash==='#admin');api('support').then(r=>{if(/^https:\/\/(www\.)?patreon\.com\//.test(r.url))U(r.url)}).catch(()=>{})}
  const timer=setInterval(date,30000);return()=>clearInterval(timer)
 },[])
 useEffect(()=>{document.documentElement.lang=language;document.documentElement.dir=language==='ur'?'rtl':'ltr'},[language])
 const generation=useRef(0),list=useRef(),box=useRef(),flight=useRef(false)
 const demo=mode==='demo', log=chat.log||[],me=chat.me||0
 useEffect(()=>{
 C(localStorage.voCountry||'XX');S(read(localStorage.voStamps,[]))
 const code=new URLSearchParams(location.search).get('join')||location.hash.slice(1)
 const saved=read(session.voRoom,null)
 if(!demoOnly&&/^[a-f0-9]{32}$/.test(code)){J(code);D('join')}
 else if(!demoOnly&&saved&&/^[a-f0-9]{32}$/.test(saved.id)&&/^[a-f0-9]{32}$/.test(saved.key)){
  roomKey.current=saved.key;activeRoom.current=saved.id;ownInviteKey=saved.key;I(saved.invite||'');R(saved.id);M('waiting')
 }
 },[])
 useEffect(()=>{if(!box.current)return;if(dialog){box.current.showModal()}else box.current.close()},[dialog])
 useEffect(()=>{if(list.current)list.current.scrollTop=list.current.scrollHeight},[log.length,mode])
 useEffect(()=>{
 if(!room)return
 const key=roomKey.current
 live.current=connect(room,key,api,r=>{
 if(activeRoom.current!==room)return
 if(r.error){E(r.error);return}
 if(r.closed){clearSession();activeRoom.current=null;SP(null);N('');V(0);H({});D('');R('');M('ended');return}
 ST(r.waiting?'connecting':r.peerOnline===false?'away':'connected')
 if(!r.waiting){
 merge(r);M('chat')
 if(r.country!=='XX'&&r.log.some(x=>x[0]===0)&&r.log.some(x=>x[0]===1)){
 let a=[...new Set([...read(localStorage.voStamps,[]),r.country])]
 localStorage.voStamps=JSON.stringify(a);S(a)
 }}
 E(e=>e==='Reconnecting…'?'':e)
 },()=>{ST('reconnecting');E('Reconnecting…')})
 return()=>live.current?.close()
 },[room])
 async function start(kind){
 B(true);E('');localStorage.voCountry=country
 let code=kind==='host'?uuid():kind==='join'?incoming:null
 try{
 const key=kind==='join'&&localStorage.voOwn===code?uuid():(localStorage.voKey||(localStorage.voKey=uuid()))
 let r=await api('start',{key,profile,country,invite:code,host:kind==='host'})
 if(!r.id)throw Error(r.error||'Unable to connect')
 if(kind==='host')localStorage.voOwn=code
 const link=kind==='host'?location.origin+location.pathname+'?join='+code:''
 ownInviteKey=key;roomKey.current=key;activeRoom.current=r.id;saveSession({id:r.id,key,invite:link})
 D('');H({});K(false);I(link);R(r.id);M('waiting');ST('connecting');SP(null)
 if(kind==='join')history.replaceState(null,'',location.pathname)
 }catch(e){E(e.message)}finally{B(false)}
 }
 async function end(action='leave',next='home'){
 generation.current++;N('');V(0);Z(0);D('');E('');let id=room;const key=roomKey.current;activeRoom.current=null;clearSession();SP(null);R('');I('');H({});M(next);T(0)
 if(id)try{let r=await api(action,{id,key});if(!r.closed)throw Error()}catch{E('Could not confirm '+action+'.')}
 }
 function practice(){end('leave','demo');H({log:[[1,0]],me:0,consent:true})}
 async function send(emoji){
 E('')
 if(demo){
 score(emoji);const n=generation.current
 H(h=>({...h,log:[...h.log,[0,emoji]].slice(-100)}))
 setTimeout(()=>{if(n===generation.current)H(h=>({...h,log:[...h.log,[1,({0:3,24:30,52:51,64:65,1:2})[emoji]??(emoji+1)%icons.length]].slice(-100)}))},600);return
 }
 await submit({action:'send',emoji,mid:uuid()})
 }
 async function submit(message){
  if(submitRef.current||!activeRoom.current)return false
  const id=activeRoom.current,key=roomKey.current
  submitRef.current=true;SW(true);SP(message);E('')
  try{
   for(let i=0;i<3;i++){
    try{
     const r=await api(message.action,{id,key,emoji:message.emoji,note:message.note,mid:message.mid})
     if(activeRoom.current!==id)return false
     if(r.closed){clearSession();activeRoom.current=null;R('');H({});M('ended');SP(null);D('');return false}
     if(r.error){E(r.error);SP(null);return false}
     if(!r.log||!r.ids?.includes(message.mid))throw Error('Unconfirmed')
     merge(r);SP(null);ST('connected');return true
    }catch{if(i<2)await new Promise(r=>setTimeout(r,600*(i+1)))}
   }
   if(activeRoom.current===id){E('Delivery unconfirmed. Retry the same message.');ST('reconnecting')}
   return false
  }finally{submitRef.current=false;SW(false)}
 }
 async function sendGift(){
  const text=validNote(note)
  if(!text||busy||until||sending||pending)return
  if(demo)H(h=>({...h,log:[...h.log,[0,gift,text]].slice(-100)}))
  else if(!await submit({action:'gift',emoji:gift,note:text,mid:uuid()}))return
  N('');D('');Z(Date.now()+10000)
 }
 async function share(){
 if(!chat.consent){D('share');return}
 F(true);try{await replay(log.map(([a,b])=>[a,b]),me,u(13+recap(log).topic),demo?t(23):'',t(4))}catch{E('Video export unavailable on this browser.')}finally{F(false)}
 }
 useEffect(()=>{if(mode==='chat'&&log.length){let next=new Set(sent);for(let [who,i] of log)if(who===me&&targets.includes(i))next.add(i);if(next.size>sent.length){const updated={...progress,[day]:[...next]};P(updated);localStorage.voDaily=JSON.stringify(updated)}}},[log.length,mode])
 if(admin)return <Admin api={api}/>
 const home=mode==='home'
 const modal=['host','join','random'].includes(dialog)
 function open(d){E('');D(d)}
 return <>
 <header><button className="brand" onClick={()=>home?D(''):open('quit')}><Logo/>VibeOrbit</button>
 <div className="nav"><select className="lang" aria-label="Language" value={language} onChange={e=>{L(e.target.value);localStorage.voLang=e.target.value}}>{langs.map((v,i)=><option key={v} value={v}>{['English','中文','日本語','한국어','اردو'][i]}</option>)}</select><button onClick={()=>open('passport')}><BookHeart/><span>{t(0)}</span><b>{stamps.length}</b></button><button aria-label={t(1)} onClick={()=>open('help')}><CircleHelp/></button></div></header>
 {home?<main><section className="intro">
 <div className="eyebrow"><span/> {t(2)}</div>
 <h1>{t(3)}<br/><em>{t(4)}</em></h1>
 <p>{t(5)}<br/>{t(6)}</p>
 {demoOnly?<a className="launch primary" href="https://vibeorbit-shahkar.shahkarhassan8.chatgpt.site/">{t(64)}</a>:<div className="actions"><button className="primary" onClick={()=>open('random')}><Shuffle/>{t(7)}</button><button className="outline" onClick={()=>open('host')}><Link2/>{t(8)}</button></div>}
 <button className="solo" onClick={practice}><Bot/>{t(9)}</button>
 <button className="goal" onClick={()=>open('passport')}>{t(58)} {day>0&&targets.map(i=><span className={sent.includes(i)?'earned':''} key={i}>{icons[i]}</span>)} {sent.length}/3</button>
 </section><Globe/></main>:mode==='waiting'||mode==='ended'?<section className="center">
 {mode==='waiting'?<><LoaderCircle className="spin"/><h2>{invite?t(10):t(11)}</h2>
 {invite?<><p>{t(12)}</p><input aria-label={t(13)} readOnly onFocus={e=>e.target.select()} value={invite}/><button className="primary" onClick={async()=>{try{await navigator.clipboard.writeText(invite);K(true)}catch{E('Select and copy the link above.')}}}>{copied?<Check/>:<Copy/>}{copied?t(14):t(15)}</button><a className="testlink" target="_blank" rel="noopener noreferrer" href={invite}>{t(16)}</a></>:<p>{t(17)}</p>}
 <button className="solo" onClick={practice}>{t(18)}</button><button onClick={()=>end()}>{t(19)}</button></>:<><h2>{t(20)}</h2><p>{t(21)}</p><button className="primary" onClick={()=>end()}>{t(22)}</button></>}</section>:
 <section className="chat">
 <div className="toolbar"><strong>{demo?t(23):flag(chat.country)+' '+region(chat.country)}</strong>
 <button disabled={!log.length||record} onClick={share}><Video/>{record?t(24):chat.other&&!chat.asked?t(25):chat.asked&&!chat.consent?t(26):t(27)}</button>
 {!demo&&<button aria-label={t(28)} onClick={()=>open('safety')}><ShieldAlert/></button>}<button onClick={()=>open('quit')}><X/>{t(29)}</button></div>
 {!demo&&country!=='XX'&&chat.country!=='XX'&&<div className="route" dir="ltr"><span>{flag(country)} {country}</span><svg viewBox="0 0 200 32"><path d="M4 26Q100 -16 196 26" fill="none" stroke="#a594fc" strokeDasharray="4 4"/><circle fill="#baffee" r="4"><animateMotion dur="2.4s" repeatCount="indefinite" path="M4 26Q100 -16 196 26"/></circle></svg><span>{chat.country} {flag(chat.country)}</span></div>}
 {!demo&&<div className="delivery" role="status">{status==='away'?labels[1]:status==='reconnecting'?labels[2]:labels[0]}{sending?' · '+labels[3]:!pending&&log.some(x=>x[0]===me)?' · '+labels[4]:''}{pending&&!sending&&<button onClick={async()=>{if(await submit(pending)&&pending.action==='gift'){N('');D('');Z(Date.now()+10000)}}}>{labels[5]}</button>}</div>}
 <div className="extras">{!demo&&!!chat.profile&&<small>{profileLabel(chat.profile,u)}</small>}<button onClick={()=>open('gift')}>🎁 {u(7)}</button><button disabled={!log.length} onClick={()=>open('recap')}>✧ {u(11)}</button></div>
 <div ref={list} className="conversation">{!log.length&&<p>{t(30)}</p>}
 {log.map(([who,i,msg],k)=><div key={k} className={(who===me?'mine':'theirs')+(msg?' present':'')}>{icons[i]}{msg&&<><small>🎁 {u(7)}</small><span dir="auto">{msg}</span></>}</div>)}</div>
 <div className="picker"><div className="tabs">{presets.map(([name],i)=><button key={i} aria-pressed={i===tab} onClick={()=>T(i)}>{t(name)}</button>)}</div>
 <div className="grid">{icons.slice(...presets[tab].slice(1)).map((e,i)=><button key={e} disabled={!demo&&(sending||!!pending)} onClick={()=>send(presets[tab][1]+i)}>{e}</button>)}</div></div></section>}
 {home&&<footer><button onClick={()=>open('privacy')}>{t(36)}</button><button onClick={()=>open('terms')}>{t(62)}</button>{url&&<a href={url} target="_blank" rel="noopener noreferrer">{t(63)} ↗</a>}</footer>}
 {error&&!dialog&&<div className="error" role="alert">{tr(language,error)===error&&language!=="en"?t(74):t(error)}</div>}
 <dialog ref={box} onCancel={()=>D('')}><button aria-label={t(37)} className="x" onClick={()=>D('')}><X/></button>
 {dialog==='gift'&&<><h2>{u(8)}</h2><div className="suggest gifts">{gifts.map(i=><button key={i} aria-pressed={gift===i} onClick={()=>G(i)}>{icons[i]}</button>)}</div><textarea dir="auto" aria-label={u(9)} placeholder={u(9)} maxLength={80} rows={3} value={note} onChange={e=>N(e.target.value)}/><small>{note.length}/80</small><p className="note">{u(10)}</p><button className="primary" disabled={busy||sending||!!pending||!!until||!validNote(note)} onClick={sendGift}>{until?'⏳':icons[gift]} {u(8)}</button></>}
 {dialog==='recap'&&<Insights allowed={chat.consent} practice={demo?t(23):''} ending={t(4)} me={me} log={log.map(([a,b])=>[a,b])} u={u} reply={i=>{D('');send(i)}} save={()=>{if(!record){D('');share()}}}/>}
 {modal&&<><h2>{dialog==='host'?t(8):dialog==='join'?t(38):t(7)}</h2><p>{dialog==='random'?t(39):t(40)}</p>
 <label>{t(41)} <small>{t(42)}</small><div className="select"><select value={country} onChange={e=>C(e.target.value)}>{codes.map(c=><option key={c} value={c}>{flag(c)} {region(c)}</option>)}</select><ChevronDown/></div></label>
 <Profile p={profile} set={V} u={u}/><p className="note">{t(65)} <button className="terms" onClick={()=>D('terms')}>{t(62)}</button></p>
 <button disabled={busy} className="primary" onClick={()=>start(dialog)}>{busy?t(44):dialog==='host'?t(45):dialog==='join'?t(46):t(47)}</button></>}
 {dialog==='passport'&&<><h2>{t(48)}</h2><p>{t(59)} · UTC</p><h2>{targets.map(i=><span key={i}>{icons[i]}{sent.includes(i)?'✓ ':''}</span>)}</h2><p>{t(60)} · {Object.values(progress).filter(a=>a.length===3).length}</p><p>{t(61)} · {stamps.length}</p><div className="medals">{[1,3,5,10,25].map((n,i)=><span key={n} className={stamps.length>=n?'earned':''}>{['🌱','🧭','🥉','🥈','🥇'][i]} {n}</span>)}</div><p>{t(71)}</p><div className="stamps">{stamps.length?stamps.map(c=><div key={c}>{flag(c)}<small>{region(c)}</small></div>):<><Compass/>{t(49)}</>}</div><p className="note">{t(50)}</p></>}
 {dialog==='help'&&<><h2>{t(1)}</h2><p>{t(72)}</p><button className="outline" onClick={()=>D('privacy')}>{t(36)}</button></>}
 {dialog==='privacy'&&<><h2>{t(36)}</h2><p>{t(67)}</p><p>{u(26)} {u(10)}</p><p>{u(12)}</p><p>{t(68)}</p><button onClick={()=>D('terms')}>{t(62)}</button></>}
 {dialog==='terms'&&<><h2>{t(62)}</h2><p>{t(66)}</p><button onClick={()=>D('privacy')}>{t(36)}</button></>}
 {dialog==='quit'&&<><h2>{t(51)}</h2><p>{t(52)}</p><button className="primary" onClick={()=>end()}>{t(53)}</button></>}
 {dialog==='safety'&&<><h2>{t(28)}</h2><p>{t(69)}</p><button className="primary" onClick={()=>end('report')}>{t(54)}</button><button onClick={()=>end('block')}>{t(55)}</button></>}
 {dialog==='share'&&<><h2>{t(56)}</h2><p>{t(70)} {u(27)}</p><button className="primary" onClick={async()=>{try{const r=await api('share',{id:room,key:roomKey.current});if(r.error||!r.log)throw Error();merge(r);D('')}catch{E('Try again.')}}}>{t(57)}</button></>}
 {dialog==='gift'&&pending&&!sending&&<button onClick={async()=>{if(await submit(pending)){N('');D('');Z(Date.now()+10000)}}}>{labels[5]}</button>}{error&&<p role="alert">{tr(language,error)===error&&language!=="en"?t(74):t(error)}</p>}
 </dialog></>
}
