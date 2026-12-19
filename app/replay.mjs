import {icons} from './shared.mjs'
export async function replay(log,me,tag,practice){
 const c=document.createElement('canvas');c.width=1080;c.height=1920
 const g=c.getContext('2d');g.scale(2,2)
 let b=g.createRadialGradient(190,250,0,250,440,740)
 b.addColorStop(0,'#543499');b.addColorStop(.68,'#171335');b.addColorStop(1,'#080716')
 function frame(progress){
 const pos=Math.min(log.length-.001,progress*log.length),n=Math.floor(pos)+1,ease=Math.min(1,(pos%1)*2.3)
 g.fillStyle=b;g.fillRect(0,0,540,960)
 for(let j=0;j<125;j++){
  g.fillStyle='rgba(238,228,255,'+(.3+.23*Math.sin(j+progress*16))+')'
  g.fillRect((j*83)%540,(j*79+progress*115)%960,j%3+1,j%3+1)}
 g.textAlign='center';g.fillStyle='#a7f8ed';g.font='bold 20px sans-serif';g.fillText(practice||'VibeOrbit',270,112,390)
 g.fillStyle='white';g.font='bold 43px sans-serif';g.fillText(tag,270,176,390)
 g.fillStyle='#ffffff33';g.fillRect(95,205,350,3);g.fillStyle='#a7f8ed';g.fillRect(95,205,350*Math.min(1,progress),3)
 log.slice(Math.max(0,n-6),n).forEach(([s,e],i,arr)=>{
 let last=i===arr.length-1,x=s===me?362:155,y=285+83*i+(n>6?83*(1-ease):0)
 g.save();g.translate(x,y);if(last){let size=.65+.35*ease+.15*Math.sin(ease*Math.PI);g.scale(size,size)}
 g.fillStyle=s===me?'#8855ed':'#ffffff29';g.beginPath();g.roundRect(-59,-36,118,72,s===me?[28,28,6,28]:[28,28,28,6]);g.fill()
 g.font='48px sans-serif';g.fillText(icons[e],0,17);g.restore()})
 g.fillStyle='#e5deff';g.font='bold 20px sans-serif';g.fillText('VibeOrbit   ·   '+n+' / '+log.length,260,790)
 }
 function save(blob,ext){let a=document.createElement('a');a.download='VibeOrbit.'+ext;a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
 if(!window.MediaRecorder||!c.captureStream){frame(1);return c.toBlob(b=>save(b,'png'))}
 const stream=c.captureStream(30),mimeType=['video/mp4;codecs=avc1.42E028','video/mp4','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
 try{
 const r=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:5500000}),chunks=[]
 r.ondataavailable=e=>chunks.push(e.data)
 await new Promise((resolve,reject)=>{
 let start=performance.now(),duration=Math.min(22000,Math.max(3000,log.length*650))
 r.onerror=reject;r.onstop=resolve;r.start()
 function step(){if(r.state==='inactive')return
 let elapsed=performance.now()-start;frame(elapsed/duration)
 if(elapsed<duration+950)setTimeout(step,33);else r.stop()}
 step()})
 if(!chunks.length)throw Error()
 save(new Blob(chunks,{type:r.mimeType}),r.mimeType.includes('mp4')?'mp4':'webm')
 }finally{stream.getTracks().forEach(t=>t.stop())}
}
