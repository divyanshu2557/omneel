import {useEffect,useRef,useState} from 'react'
import {QRCodeCanvas} from 'qrcode.react'
import logo from './official.webp'
import {review} from './Controls'

const link='https://linktr.ee/Omneeltech'
function image(src:string){
 const img=new Image()
 img.src=src
 return img.decode().then(()=>img)
}
export function Portrait({value,update}:{value:string;update:(v:string)=>void}){
 const [error,set]=useState('')
 async function read(file:File){
  const url=URL.createObjectURL(file)
  try{
   if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10000000)throw Error()
   const img=await image(url),size=Math.min(img.width,img.height)
   const c=document.createElement('canvas')
   c.width=c.height=512
   c.getContext('2d')!.drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,512,512)
   for(const quality of [.87,.74,.6,.42,.25]){
    const data=c.toDataURL('image/jpeg',quality)
    if(data.length<40000){update(data);set('');return}
   }
   throw Error()
  }catch{set('Choose a smaller JPEG, PNG or WebP portrait under 10 MB.')}
  finally{URL.revokeObjectURL(url)}
 }
 return <div><label>Card portrait · square crop<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.target.files?.[0];if(f)read(f)}}/></label>
 {value&&<><img className="my-2 w-28 rounded" src={value} alt="Portrait preview"/><button type="button" onClick={()=>update('')}>Remove portrait</button></>}
 <p>Save changes to update the card. The public verification page excludes the photo.</p>{error}</div>
}
export function Card({profile}:{profile:any}){
 const front=useRef<HTMLCanvasElement>(null),back=useRef<HTMLCanvasElement>(null),qr=useRef<HTMLCanvasElement>(null)
 const [ready,set]=useState(false),[error,warn]=useState(false)
 const id=profile.fields['Employee ID']
 useEffect(()=>{
 let current=true
 set(false);warn(false)
 Promise.all([image(logo),profile.portrait?image(profile.portrait):null]).then(([brand,photo])=>{
  if(!current)return
  const cream='#ffecda',ink='#200e09',gold='#d4a16c'
  let ctx=front.current!.getContext('2d')!
  function label(text:string,x:number,y:number,size:number,width:number,color=ink,weight=400){
   ctx.fillStyle=color;ctx.font=weight+' '+size+'px Arial, sans-serif';ctx.fillText(text,x,y,width)
  }
  function panel(x:number,y:number,w:number,h:number,r:number,color:string){
   ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
  }
  function mark(x:number,y:number,w:number,light=false){
   ctx.save();ctx.globalCompositeOperation=light?'screen':'multiply'
   if(light)ctx.filter='invert(1) sepia(1)'
   ctx.drawImage(brand,480,390,580,470,x,y,w,w*.81);ctx.restore()
  }
  panel(0,0,700,1110,38,cream)
  mark(48,59,122);panel(201,58,2,102,0,gold)
  label('OMNEEL TECH',235,112,56,420,ink,900)
  label('P R I V A T E    L I M I T E D',238,151,26,418,ink,600)
  panel(50,204,600,600,24,'#e9cfb5')
  if(photo){ctx.save();ctx.clip();ctx.drawImage(photo,50,204,600,600);ctx.restore()}
  else mark(190,374,320)
  label(profile.title,50,900,76,600,ink,800)
  label(profile.fields.Position||profile.fields.Department,52,957,42,596)
  panel(50,998,600,2,0,gold)
  label('EMPLOYEE ID',50,1054,25,175,ink,600)
  label(id,245,1054,26,review?280:400,ink,600)
  if(review)label('SAMPLE',542,1054,23,108,ink,700)
  ctx=back.current!.getContext('2d')!
  panel(0,0,700,1110,38,ink)
  ctx.strokeStyle='#b89172';ctx.lineWidth=3;ctx.stroke()
  for(let i=0;i<26;i++){
   ctx.beginPath();ctx.ellipse(350,375,218+i*4,306-i*3,i*.067,0,Math.PI*2)
   ctx.lineWidth=1.45;ctx.strokeStyle='rgba(255,202,143,.67)';ctx.stroke()
  }
  mark(237,282,226,true)
  label('OMNEEL TECH PRIVATE LIMITED',44,785,37,612,cream,700)
  ctx.drawImage(qr.current!,44,834)
  label('Scan to visit',300,898,35,360,cream)
  label('linktr.ee/Omneeltech',300,945,35,354,cream,700)
  panel(300,980,354,2,0,gold)
  label('This card is non-transferable.',300,1026,26,355,cream)
  set(true)
 }).catch(()=>{if(current)warn(true)})
 return()=>{current=false}
 },[profile,id])
 function download(side:string){
  const a=document.createElement('a')
  a.href=(side==='front'?front:back).current!.toDataURL()
  a.download=id+'-'+side+'.png';a.click()
 }
 return <div className="rounded-xl bg-black p-3 text-white">
 <div hidden><QRCodeCanvas ref={qr} value={link} size={224} marginSize={4} level="M" bgColor="#ffecda"/></div>
 <div className="grid grid-cols-2 gap-2">
 <canvas ref={front} width={700} height={1110} className="w-full" aria-label={'Employee card for '+profile.title}/>
 <canvas ref={back} width={700} height={1110} className="w-full" aria-label="Company Linktree QR"/>
 {['front','back'].map(side=><button type="button" className="py-2 text-sm underline" key={side} disabled={!ready} onClick={()=>download(side)}>Download {side}</button>)}
 </div>{error&&<p>Unable to render the card. Check the portrait.</p>}
 </div>
}
