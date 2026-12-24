import {useState,useEffect} from 'react'
export const review=import.meta.env.MODE==='review'||import.meta.env.DEV
const defaults={line1:'Computing built',line2:'around intent.',notice:'',paused:false,maintenance:false,hidden:[] as string[]}
export let config={...defaults}
export async function setup(){
 try{
 const res=review?null:await fetch('/api/site',{signal:AbortSignal.timeout(3000)})
 if(res&&!res.ok)throw Error()
 const loaded=res?await res.json():JSON.parse(sessionStorage.getItem('site-settings')||'{}')
 if(!loaded||typeof loaded!=='object'||(loaded.hidden&&!Array.isArray(loaded.hidden)))throw Error()
 config={...defaults,...loaded}
 }catch{config={...defaults,paused:true}}
}
export function Controls(){
 const [past,show]=useState<any[]>([])
 const [v,set]=useState(config),[result,msg]=useState(''),[busy,wait]=useState(false)
 const [ready,enable]=useState(review)
 useEffect(()=>{
 if(review)return
 let active=true
 fetch('/api/site').then(async r=>{if(!r.ok)throw Error();const data=await r.json();if(active){config={...defaults,...data};set(config);enable(true)}}).catch(()=>msg('Could not load current website settings. Reopen this page to retry.'))
 return ()=>{active=false}
 },[])
 async function publish(){
 if(!ready)return
 if(v.maintenance&&!confirm('Hide the company homepage until maintenance mode is turned off?'))return
 wait(true)
 try{
 if(review){
 sessionStorage.setItem('versions',JSON.stringify([...JSON.parse(sessionStorage.getItem('versions')||'[]'),{data:config,at:new Date()}].slice(-12)))
 sessionStorage.setItem('site-settings',JSON.stringify(v))
 }
 else if(!(await fetch('/api/admin',{method:'PUT',headers:{'Content-Type':'application/json','X-Omneel':'1'},body:JSON.stringify(v)})).ok)throw Error()
 show([]);config=v;msg(review?'Preview updated. Open Company site to see changes in this tab.':'Website updated.')
 }catch{msg('Could not save settings. Try again.')}finally{wait(false)}
 }
 if(!ready)return <p role="status">{result||"Loading settings…"}</p>
 return <form className="control" onSubmit={e=>{e.preventDefault();publish()}}>
 <h2>Homepage</h2>
 {(['line1','line2','notice'] as const).map((k,i)=><label key={k}>{['Headline','Accent line','Announcement (optional)'][i]}<input required={i!==2} type="text" maxLength={i===2?180:48} value={v[k]} onChange={e=>{set({...v,[k]:e.target.value});msg('')}}/></label>)}
 <div className="bg-black text-white p-6 rounded-xl text-3xl">{v.line1}<br/><em className="text-blue-300">{v.line2}</em></div>
 <button type="button" onClick={async()=>{try{const items=review?JSON.parse(sessionStorage.getItem('versions')||'[]'):await (await fetch('/api/admin?versions=1')).json();show(items.reverse());msg(items.length?'Choose a version to preview.':'No previous versions.')}catch{msg('Cannot load history.')}}}>View previous versions</button>
 {past.map(x=><button key={x.at} type="button" onClick={()=>{set({...defaults,...x.data});msg('Previous settings loaded. Save to apply.')}}>{new Date(x.at).toLocaleString()} · {x.data.line1||defaults.line1}</button>)}
 <h2>Visible sections</h2><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
 {['architecture','language','os','agents','intent','scenarios','vision','roadmap'].map(k=><label key={k}><input type="checkbox" checked={!v.hidden.includes(k)} onChange={()=>{set({...v,hidden:v.hidden.includes(k)?v.hidden.filter(y=>y!==k):[...v.hidden,k]});msg('')}}/> {k==='os'?'OS':k[0].toUpperCase()+k.slice(1)}</label>)}</div>
 <h2>Availability</h2>
 <label><input type="checkbox" checked={v.paused} onChange={()=>{set({...v,paused:!v.paused});msg('')}}/> Pause access requests</label>
 <label><input type="checkbox" checked={v.maintenance} onChange={()=>{set({...v,maintenance:!v.maintenance});msg('')}}/> Maintenance mode · Keep admin login available</label>
 <div className="flex flex-wrap gap-5"><button disabled={busy} className="btn-primary px-6 py-3">{review?'Save preview':'Publish changes'}</button><button type="button" onClick={()=>{set(defaults);msg('Default settings loaded. Save to apply.')}}>Restore defaults</button></div><p role="status">{result}</p>
 </form>
}
