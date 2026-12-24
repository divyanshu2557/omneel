import {useEffect,useRef,useState} from 'react'
import {Pause,Play} from 'lucide-react'

export default function Sculpture({mode}:{mode:number}){
 const canvas=useRef<HTMLCanvasElement>(null)
 const target=useRef(mode)
 const pose=useRef({time:0,x:0,y:0,phase:mode})
 const [playing,set]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)
 const render=useRef(()=>{})
 useEffect(()=>{target.current=mode;render.current()},[mode])
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const change=()=>set(!media.matches)
  media.addEventListener('change',change)
  return ()=>media.removeEventListener('change',change)
 },[])
 useEffect(()=>{
  const el=canvas.current!,ctx=el.getContext('2d')
  if(!ctx)return
  const {cos,sin,PI}=Math
  let frame=0,visible=true,last=0,dx=0,dy=0
  let {time,x,y,phase}=pose.current
  function draw(now:number){
   if(!visible||document.hidden)return
   if(playing)frame=requestAnimationFrame(draw)
   if(playing&&last&&now-last<32)return
   const delta=Math.min(60,now-last)/1000
   last=now
   if(playing)time+=delta*.42
   phase+=(target.current-phase)*(playing?1-Math.exp(-delta*6):1)
   if(playing){x+=(dx-x)*.09;y+=(dy-y)*.09}
   pose.current={time,x,y,phase}
   const c=ctx!,size=el.width
   c.setTransform(size/660,0,0,size/660,size/2,size/2)
   c.clearRect(-330,-330,660,660)
   c.rotate(-.46+.12*sin(time)+x*.18)
   const tilt=.72+.17*cos(time*.74)+y*.23
   const grad=c.createLinearGradient(-245,-170,235,165)
   ;['#dcfaff','#78ccff','#5776ff','#654bff','#afcfff'].forEach((color,i)=>grad.addColorStop(i/4,color))
   c.strokeStyle=grad
   const rings=el.clientWidth<460?132:192
   for(let i=0;i<rings;i++){
    const a=i*2*PI/rings,lo=Math.floor(phase)+2,k=phase%1
    const wave=(1-k)*sin(lo*a+time)+k*sin((lo+1)*a+time)
    const r=161+21*wave,z=54*wave
    const twist=1.5*a+time*.72+.35*wave
    c.beginPath()
    for(let j=0;j<=64;j++){
     const b=j*PI/32,u=105*cos(b),v=56*sin(b)
     const radius=r+u*cos(twist)-v*sin(twist)
     const height=z+u*sin(twist)+v*cos(twist)
     const px=radius*cos(a),py=radius*sin(a)*cos(tilt)-height*sin(tilt)
     if(j)c.lineTo(px,py);else c.moveTo(px,py)
    }
    c.globalAlpha=.6+.28*sin(a)+.1*cos(time+a*4)
    c.lineWidth=1+.24*sin(a)
    c.stroke()
   }
  }
  const restart=()=>{cancelAnimationFrame(frame);last=0;draw(performance.now())}
  render.current=restart
  const resize=new ResizeObserver(()=>{
   el.width=el.height=Math.min(1500,Math.max(1,Math.round(el.clientWidth*Math.min(devicePixelRatio,2))))
   restart()
  })
  const watch=new IntersectionObserver(([e])=>{visible=e.isIntersecting;restart()})
  const move=(e:PointerEvent)=>{if(e.pointerType==='mouse'){const b=el.getBoundingClientRect();dx=(e.clientX-b.left)/b.width-.5;dy=(e.clientY-b.top)/b.height-.5}}
  const leave=()=>{dx=dy=0}
  el.addEventListener('pointermove',move);el.addEventListener('pointerleave',leave)
  resize.observe(el);watch.observe(el);document.addEventListener('visibilitychange',restart)
  return ()=>{cancelAnimationFrame(frame);watch.disconnect();resize.disconnect();el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave);document.removeEventListener('visibilitychange',restart)}
 },[playing])
 return <figure className="weave"><canvas aria-hidden="true" ref={canvas}/>
 <button className="motion-toggle" aria-label={playing?'Pause animation':'Play animation'} onClick={()=>set(!playing)}>{playing?<Pause size={15}/>:<Play size={15}/>}</button></figure>
}
