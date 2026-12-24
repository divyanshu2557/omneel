import {MyTeams} from './Teams'
import {useEffect,useState} from 'react'
import {Bookmark,BookmarkCheck} from 'lucide-react'
import {publicListings,type Listing} from '../workspace.mjs'
import {Brand} from './components/Brand'
import {review} from './Controls'

async function savedRequest(id='',save=false){
 if(review){
  const me=JSON.parse(sessionStorage.getItem('me')||'null')
  if(!me)return null
  const key='saved:'+me.email
  const ids=new Set<string>(JSON.parse(sessionStorage.getItem(key)||'[]'))
  if(id){
   if(save)ids.add(id);else ids.delete(id)
   sessionStorage.setItem(key,JSON.stringify([...ids]))
  }
  return publicListings(JSON.parse(sessionStorage.getItem('company')||'[]')).filter(x=>ids.has(x.id))
 }
 const r=await fetch('/api/saved'+(id?'?id='+encodeURIComponent(id):''),{
  method:id?save?'PUT':'DELETE':'GET',headers:{'X-Omneel':'1'},signal:AbortSignal.timeout(10000)
 })
 if(r.status===401)return null
 if(!r.ok)throw Error(r.status===409?'Your list is full. Remove a saved item first.':'Could not update saved listings. Try again.')
 return r.json()
}
export function useSaved(){
 const [items,set]=useState<Listing[]>([]),[state,status]=useState('loading'),[busy,lock]=useState(''),[message,say]=useState('')
 useEffect(()=>{
  let current=true
  savedRequest().then(data=>{
   if(!current)return
   set(data||[]);status(data?'ready':'guest')
  }).catch(()=>{if(current)status('error')})
  return()=>{current=false}
 },[])
 async function toggle(item:Listing){
  const adding=!items.some(x=>x.id===item.id)
  lock(item.id);say('')
  try{
   if(!await savedRequest(item.id,adding)){set([]);status('guest');return}
   set(prev=>adding?[item,...prev]:prev.filter(x=>x.id!==item.id))
  }catch(e){say((e as Error).message)}finally{lock('')}
 }
 return {items,state,busy,message,toggle}
}
export function SaveButton({item,saved}:{item:Listing,saved:ReturnType<typeof useSaved>}){
 const selected=saved.items.some(x=>x.id===item.id)
 if(saved.state==='guest')return <a href={'/login?event='+encodeURIComponent(item.id)}>Log in to save</a>
 if(saved.state==='error')return <span>Saving unavailable</span>
 return <button disabled={saved.state==='loading'||!!saved.busy} aria-pressed={selected} onClick={()=>saved.toggle(item)}>
 {selected?<BookmarkCheck size={17}/>:<Bookmark size={17}/>}{saved.busy===item.id?'Updating…':selected?'Remove from saved':'Save'}</button>
}
export default function Member({email,logout}:{email:string,logout:()=>void}){
 const saved=useSaved()
 return <main className="member"><section className="w-full">
 <Brand light/><p>{email}</p>
 <h1>My community</h1>
 <div className="mt-5"><a href="/community#events">Events</a><a href="/community#opportunities">Opportunities</a><a href="/community#updates">Updates</a></div>
 <MyTeams/>
 <h2 className="mt-9 text-xl font-semibold">Saved listings</h2>
 {saved.state==='loading'?<p>Loading…</p>:saved.state==='guest'?<p>Session expired. <a href="/login">Log in again</a></p>:saved.state==='error'?<p>Could not load saved listings. <button onClick={()=>location.reload()}>Retry</button></p>:!saved.items.length?<p>Save an event or opportunity from Community to find it here. Only published listings appear.</p>:saved.items.map(item=>
 <article key={item.id} className="my-4 rounded-xl bg-white/5 p-4 wrap-anywhere">
 <small>{item.kind} {item.day&&' · '+item.day}</small>
 <h3 className="my-2 text-xl font-semibold">{item.title}</h3>
 <a href={'/community#'+item.id}>View details ↗</a><SaveButton item={item} saved={saved}/>
 </article>)}
 <div role="status">{saved.message}</div>
 <div className="mt-8 border-t border-white/20 pt-4"><a href="/">Company home</a><button onClick={logout}>Sign out</button></div>
 </section></main>
}
