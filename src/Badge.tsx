import {Card} from './Card'
import {useEffect,useState,useRef} from 'react'
import {QRCodeSVG} from 'qrcode.react'
import {Brand} from './components/Brand'
import {review} from './Controls'

function Identity({data}:{data:any}){
 return <div className="my-5 wrap-anywhere">
 <h2 className="text-2xl font-semibold" style={{color:'#17191e'}}>{data.name}</h2>
 <div>{[data.position,data.department].filter(Boolean).join(' · ')}</div>
 <div className="mt-3 font-mono tracking-wider">{data.id}</div></div>
}
export function Badge({profile,replace}:{profile:any;replace?:()=>void}){
 const qr=useRef<SVGSVGElement>(null)
 const url=location.origin+'/verify#'+profile.badgeToken
 const id=profile.fields['Employee ID']
 function download(){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(qr.current!)],{type:'image/svg+xml'}))
  a.download=id+'-QR.svg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 return <div>
 <Card profile={profile}/>
 <div className="mt-4 mx-auto max-w-sm rounded-2xl bg-[#faf7ef] p-6 text-center text-[#17191e]">
 <Brand/><div className="mt-5 border-y border-black/20 py-2 text-xs tracking-widest">EMPLOYEE VERIFICATION</div>
 <Identity data={{id,name:profile.title,position:profile.fields.Position,department:profile.fields.Department}}/>
 <QRCodeSVG ref={qr} className="mx-auto" value={url} size={180} level="M" marginSize={4}/>
 <a href={url} target="_blank" rel="noreferrer" className="underline">{review?'Preview only':'Verify employee ↗'}</a>
 </div>
 <div className="flex flex-wrap gap-3 py-3"><button type="button" className="outline" onClick={download}>Download verification QR</button>
 {replace&&<button type="button" className="outline" onClick={replace}>Replace QR</button>}</div>
 </div>
}
export default function Verify(){
 const [data,set]=useState<any>(null),[message,say]=useState('Checking employee ID…')
 useEffect(()=>{
 let current=true
 async function check(){
 try{
 if(review){say('Preview only. Live verification requires the company website.');return}
 const res=await fetch('/api/verify',{method:'POST',headers:{'X-Omneel':'1'},body:location.hash.slice(1),signal:AbortSignal.timeout(95000)})
 if(res.status===404||res.status===400){if(current)say('Invalid or inactive employee ID');return}
 if(!res.ok)throw Error()
 const result=await res.json()
 if(current){set(result);say(result.onboarding?'Verified · Onboarding':'Employee verified')}
 }catch{if(current)say('Verification unavailable. Please retry.')}
 }
 const reload=()=>location.reload()
 const restore=(e:PageTransitionEvent)=>{if(e.persisted)reload()}
 check();window.addEventListener('hashchange',reload);window.addEventListener('pageshow',restore)
 return()=>{current=false;window.removeEventListener('hashchange',reload);window.removeEventListener('pageshow',restore)}
 },[])
 return <main className="min-h-dvh grid place-items-center bg-[#10131e] p-5">
 <section className="w-full max-w-md rounded-2xl bg-[#faf7ef] p-8 text-center text-[#17191e]">
 <Brand/><h1 role="status" className={'mt-8 border-t pt-6 text-xl font-semibold '+(data?'text-emerald-800':'')}>{message}</h1>
 {data&&<Identity data={data}/>}
 <button className="my-5 underline" onClick={()=>location.reload()}>Check again</button>
 <a className="block text-sm" href="/">OMNEEL TECH PRIVATE LIMITED</a>
 </section></main>
}
