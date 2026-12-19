import {icons} from './shared.mjs'
import {recap} from './recap.mjs'
export function renderer(c,log,me,tag,practice,ending){
 const info=recap(log)
 c.width=1080;c.height=1920
 const g=c.getContext('2d');g.scale(2,2)
 let b=g.createRadialGradient(190,250,0,250,440,740)
 b.addColorStop(0,'#543499');b.addColorStop(.68,'#171335');b.addColorStop(1,'#080716')
 return function frame(progress){
 const pos=Math.min(log.length-.001,progress*log.length),n=Math.floor(pos)+1,ease=Math.min(1,(pos%1)*2.3)
 g.fillStyle=b;g.fillRect(0,0,540,960)
 for(let j=0;j<125;j++){
  g.fillStyle='rgba(238,228,255,'+(.3+.23*Math.sin(j+progress*16))+')'
  g.fillRect((j*83)%540,(j*79+progress*115)%960,j%3+1,j%3+1)}
 g.textAlign='center';g.fillStyle='#a7f8ed';g.font='bold 20px sans-serif';g.fillText(practice||'VibeOrbit',270,112,390)
 if(progress>=1){
  const q=Math.min(1,(progress-1)*5)
  g.save();g.translate(260,395);g.rotate(q*.45)
  for(let j=0;j<3;j++){
   g.beginPath();g.ellipse(0,0,210,86,Math.PI*j/3,0,Math.PI*2);g.strokeStyle='#cfbeff66';g.stroke()
   g.beginPath();g.arc(210*Math.cos(j*Math.PI/3),210*Math.sin(j*Math.PI/3),5,0,Math.PI*2);g.fill()
  }
  g.restore();g.font='82px sans-serif';g.fillText(info.popular.join(''),260,420,330)
  g.fillStyle='white';g.font='bold 38px sans-serif';g.fillText(tag,260,675,380)
  g.font='24px sans-serif';g.fillStyle='#bdffed';g.fillText(ending,260,725,380)
  g.font='bold 20px sans-serif';g.fillText('VibeOrbit',260,790);return
 }
 g.fillStyle='white';g.font='bold 43px sans-serif';g.fillText(tag,270,176,390)
 g.fillStyle='#ffffff33';g.fillRect(95,205,350,3);g.fillStyle='#a7f8ed';g.fillRect(95,205,350*Math.min(1,progress),3)
 log.slice(Math.max(0,n-6),n).forEach(([s,e],i,arr)=>{
 let last=i===arr.length-1,x=s===me?362:155,y=285+83*i+(n>6?83*(1-ease):0)
 g.save();g.translate(x,y);if(last){let size=.65+.35*ease+.15*Math.sin(ease*Math.PI);g.scale(size,size)}
 g.fillStyle=s===me?'#8855ed':'#ffffff29';g.beginPath();g.roundRect(-59,-36,118,72,s===me?[28,28,6,28]:[28,28,28,6]);g.fill()
 g.font='48px sans-serif';g.fillText(icons[e],0,17);g.restore()})
 g.fillStyle='#e5deff';g.font='bold 20px sans-serif';g.fillText('VibeOrbit   ·   '+n+' / '+log.length,260,790)
 }
}
export async function replay(log,me,tag,practice,ending){
 const c=document.createElement('canvas'), frame=renderer(c,log,me,tag,practice,ending)
 function save(blob,ext){let a=document.createElement('a');a.download='VibeOrbit.'+ext;a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
 if(!window.MediaRecorder||!c.captureStream){frame(1);return c.toBlob(b=>save(b,'png'))}
 const stream=c.captureStream(30),mimeType=['video/mp4;codecs=avc1.42E028','video/mp4','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
 let ctx,audio
 try{
 try{
  ctx=new AudioContext()
  await ctx.resume()
  audio=ctx.createMediaStreamDestination()
  stream.addTrack(audio.stream.getAudioTracks()[0])
 }catch{}
 let r
 try{r=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:5500000})}
 catch{r=new MediaRecorder(stream)}
 let chunks=[],previous=-1
 function tone(n){
 if(!audio||n===previous||n%Math.ceil(log.length/40)!==0)return
 previous=n
 const osc=ctx.createOscillator(),gain=ctx.createGain(),at=ctx.currentTime
 osc.frequency.value=[392,494,587,659,784][log[n][1]%5]*(log[n][0]===me?1:.75)
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.08,at+.012);gain.gain.exponentialRampToValueAtTime(.0001,at+.32)
 osc.connect(gain);gain.connect(audio);osc.start(at);osc.stop(at+.35)
 }
 r.ondataavailable=e=>chunks.push(e.data)
 await new Promise((resolve,reject)=>{
 let start=performance.now(),duration=Math.min(22000,Math.max(3000,log.length*650))
 r.onerror=reject;r.onstop=resolve;r.start()
 function step(){if(r.state==='inactive')return
 let elapsed=performance.now()-start;frame(elapsed/duration);tone(Math.min(log.length-1,Math.floor(elapsed/duration*log.length)))
 if(elapsed<duration+1900)setTimeout(step,33);else r.stop()}
 step()})
 if(!chunks.length)throw Error()
 save(new Blob(chunks,{type:r.mimeType}),r.mimeType.includes('mp4')?'mp4':'webm')
 }finally{ctx?.close();stream.getTracks().forEach(t=>t.stop())}
}
