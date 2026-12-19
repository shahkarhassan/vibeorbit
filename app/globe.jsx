import {useRef,useEffect} from 'react'
import land from './land.json'
const {sin,cos,PI}=Math
export function Globe(){
 const c=useRef()
 useEffect(()=>{
 const canvas=c.current,g=canvas.getContext('2d'),step=PI/180,pts=[]
 for(let v=8;v<173;v+=1.46){
 let b=(90-v)*step
 for(let u=0;u<360;u+=1.46/cos(b))if(land[v|0][u|0]==='1')pts.push([(u-180)*step,sin(b),cos(b)])}
 let spin=-.95,speed=0,x=null,frame,last=0
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x=e.clientX}
 canvas.onpointermove=e=>{if(x!==null){speed=(e.clientX-x)*.006;spin+=speed;x=e.clientX}}
 canvas.onlostpointercapture=()=>x=null
 const slow=matchMedia('(prefers-reduced-motion: reduce)').matches
 function paint(t){
 frame=requestAnimationFrame(paint)
 if(t-last<32&&x===null)return
 last=t
 if(x===null){spin+=speed+(slow?0:.0016);speed*=.89}
 g.clearRect(0,0,1000,1000)
 g.save();g.translate(500,500);g.rotate(-.16)
 let count=0
 for(let [a,y,r] of pts){a+=spin;let z=r*cos(a),d=z*.94+y*.34;if(d<=0)continue
 let X=r*sin(a)*488,Y=(.34*z-y*.94)*488,s=2.65+1.25*d
 g.fillStyle=d>.65?"#d5cbff":"#a492ff"
 g.fillRect(X-s*.88,Y-s*.88,s*1.76,s*1.76);count++}
 if(count>50)canvas.style.backgroundImage="none"
 g.restore()}
 paint(35);return()=>cancelAnimationFrame(frame)
 },[])
 return <div className="space">
 <div className="planet"><canvas width="1000" height="1000" ref={c} aria-label="Drag to spin Earth"/></div>
 <svg className="paths" viewBox="0 0 600 600" fill="none">
 <g stroke="#b8a7ff" opacity=".4"><ellipse cx="300" cy="300" rx="310" ry="95" transform="rotate(-30 300 300)" strokeDasharray="4 8"/><ellipse cx="300" cy="300" rx="297" ry="150" transform="rotate(27 300 300)" opacity=".55"/></g>
 {['M97 184Q208 38 332 234','M332 234Q486 108 497 290','M332 234Q208 249 192 413','M192 413Q340 520 497 290'].map((p,i)=><g key={i}><path d={p} stroke="white" strokeOpacity=".65" strokeWidth="1.35" strokeDasharray="4 5"/><circle r="3" fill="white"><animateMotion dur={4+i+'s'} repeatCount="indefinite" path={p}/></circle></g>)}
 {[[97,184],[332,234],[497,290],[192,413]].map(([x,y])=><g key={x}><circle cx={x} cy={y} r="13" fill="#fff3"/><circle cx={x} cy={y} r="6" fill="#fff"/></g>)}
 </svg>
 {['👋','😂','💜','😎'].map((e,i)=><div aria-hidden key={i} className={'bubble b'+i}>{e}</div>)}
 </div>
}
