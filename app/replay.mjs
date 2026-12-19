export async function replay(log,me){
 const c=document.createElement('canvas');c.width=540;c.height=960
 const g=c.getContext('2d')
 function frame(n){
 let b=g.createLinearGradient(0,0,540,960);b.addColorStop(0,'#322165');b.addColorStop(1,'#080716');g.fillStyle=b;g.fillRect(0,0,540,960)
 g.fillStyle='white';g.textAlign='center';g.font='bold 42px sans-serif';g.fillText('VibeOrbit',270,104)
 g.font='26px sans-serif';g.fillStyle='#cebcff';g.fillText('No words needed.',270,150)
 log.slice(Math.max(0,n-8),n).forEach(([s,e],i)=>{let x=s===me?390:60,y=211+i*87;g.fillStyle=s===me?'#835be0':'#ffffff26';g.beginPath();g.roundRect(x,y,91,74,28);g.fill();g.font='45px sans-serif';g.fillText(icons[e],x+46,y+53)})
 }
 function save(blob,ext){let a=document.createElement('a');a.download='VibeOrbit.'+ext;a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
 if(!window.MediaRecorder||!c.captureStream){frame(log.length);return c.toBlob(b=>save(b,'png'))}
 const stream=c.captureStream(24),r=new MediaRecorder(stream),chunks=[]
 r.ondataavailable=e=>chunks.push(e.data)
 r.onstop=()=>{save(new Blob(chunks,{type:r.mimeType}),r.mimeType.includes('mp4')?'mp4':'webm');stream.getTracks().forEach(t=>t.stop())}
 r.start()
 for(let i=1;i<=log.length;i++){frame(i);await new Promise(r=>setTimeout(r,Math.min(510,14000/log.length)))}
 await new Promise(r=>setTimeout(r,900));r.stop()
}
import {icons} from './shared.mjs'
