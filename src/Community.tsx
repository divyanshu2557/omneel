import {Participation} from './Teams'
import {SaveButton,useSaved} from './Saved'
import {useEffect,useState} from 'react'
import {ArrowUpRight,ArrowDownRight,CalendarDays,BriefcaseBusiness,Megaphone,Search,Plus,Share2,Users,Code2,Lightbulb,Orbit} from 'lucide-react'
import {Brand} from './components/Brand'
import {review} from './Controls'
import {channels,publicListings,type Listing} from '../workspace.mjs'
import './community.css'

const sections=[
 {label:'Events',id:'events',icon:CalendarDays,day:'Starts',cta:'Registration details',empty:'No events are listed right now.'},
 {label:'Opportunities',id:'opportunities',icon:BriefcaseBusiness,day:'Apply by',cta:'Apply',empty:'Internships, project calls and other openings will appear here when available.'},
 {label:'Updates',id:'updates',icon:Megaphone,day:'Posted',cta:'Read more',empty:'No announcements yet.'}
]
const date=(s:string)=>new Date(s+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
function ListingCard({item,section:s,saved}:{saved:ReturnType<typeof useSaved>,item:Listing,section:typeof sections[number]}){
 const [expanded,expand]=useState(location.hash==='#'+item.id)
 const phase=item.fields['Event phase']
 const [copied,set]=useState('')
 const url=Object.entries(item.fields).find(([key])=>key.endsWith('URL'))?.[1]
 const fields=Object.entries(item.fields).filter(([key])=>!key.endsWith('URL')&&key!=='Category')
 async function share(){
  const link=location.origin+'/community#'+item.id
  try{await navigator.clipboard.writeText(link);set('Link copied')}catch{set(link)}
 }
 return <details id={item.id} className="hub-card" onToggle={e=>expand(e.currentTarget.open)} open={expanded}>
  <summary><span><small>{item.fields.Category||s.label}{item.day&&'   /   '+s.day+' '+date(item.day)}</small><strong>{item.title}</strong></span><Plus/></summary>
  <div className="hub-story"><p>{item.notes}</p>
   {!!fields.length&&<dl>{fields.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
   {phase&&expanded&&(saved.state==='ready'?<Participation event={item.id} phase={phase}/>:saved.state==='guest'?<div className="hub-actions"><a href={'/login?event='+encodeURIComponent(item.id)}>Log in for team access →</a></div>:<p>{saved.state==='error'?'Team access unavailable. Please refresh.':'Checking your account…'}</p>)}
   <div className="hub-actions">{url&&<a href={url} target="_blank" rel="noopener noreferrer">{s.cta}<ArrowUpRight size={17}/></a>}
   <button onClick={share}><Share2 size={16}/>{copied==='Link copied'?copied:'Copy link'}</button><SaveButton item={item} saved={saved}/></div>
   {saved.message&&<p role="alert">{saved.message}</p>}
   {copied.startsWith('http')&&<input aria-label="Share link" readOnly value={copied} onFocus={e=>e.target.select()}/>}
  </div>
 </details>
}
export default function Community(){
 const saved=useSaved()
 const [items,fill]=useState<Listing[]|null>(null),[failed,fail]=useState(false),[q,search]=useState(''),[attempt,retry]=useState(0)
 useEffect(()=>{
  let current=true
  async function load(){
   try{
    const rows=review?publicListings(JSON.parse(sessionStorage.getItem('company')||'[]')):await fetch('/api/community',{signal:AbortSignal.timeout(10000)}).then(r=>{if(!r.ok)throw Error();return r.json()})
    if(!Array.isArray(rows))throw Error()
    if(current)fill(rows)
   }catch{if(current)fail(true)}
  }
  load()
  return()=>{current=false}
 },[attempt])
 useEffect(()=>{
  function focusListing(){
   const target=document.getElementById(location.hash==='#participate'?'events':location.hash.slice(1))
   if(target instanceof HTMLDetailsElement)target.open=true
   if(target)target.scrollIntoView()
  }
  if(items)focusListing()
  window.addEventListener('hashchange',focusListing)
  return()=>window.removeEventListener('hashchange',focusListing)
 },[items])
 return <div className="hub">
 <header><div className="hub-wrap"><a href="/" aria-label="Company home"><Brand/></a><a href="/login">{saved.state==='ready'?'Dashboard':'Log in'} <ArrowUpRight size={15}/></a></div></header>
 <main>
 <div className="hub-hero"><div className="hub-wrap">
 <div><small>OMNEEL TECH　 /　 COMMUNITY</small><h1>Build <em>together.</em></h1>
 <p>Take on a hackathon, find your next project or catch up on news from the OMNEEL community.</p>
 <a href="#events">Browse events <ArrowDownRight size={19}/></a></div>
 <div className="hub-art" aria-hidden="true"><i/><i/><i/><Users/>{[Code2,Lightbulb,Orbit,BriefcaseBusiness].map((Icon,i)=><span key={i}><Icon/></span>)}</div>
 </div></div>
 <nav aria-label="Community"><div className="hub-wrap">{sections.map(s=><a key={s.id} href={'#'+s.id} onClick={()=>search('')}>{s.label}</a>)}
 <label><Search size={17}/><input value={q} type="search" aria-label="Search community" placeholder="Search community" onChange={e=>search(e.target.value)}/></label></div></nav>
 <div className="hub-wrap">
 {failed?<div className="hub-empty" role="alert">Community listings could not load. <button className="underline" onClick={()=>{fail(false);retry(attempt+1)}}>Try again</button></div>:!items?<p className="py-12" role="status">Loading community…</p>:sections.map((s,i)=>{
 const all=items.filter(x=>x.kind===channels[i])
 const matches=all.filter(x=>[x.title,x.notes,...Object.values(x.fields)].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 return <section key={s.id} id={s.id}><h2><s.icon/>{s.label}</h2>
 <div>{matches.length?matches.map(item=><ListingCard key={item.id} item={item} section={s} saved={saved}/>):<div className="hub-empty">{all.length?'No matches in '+s.label.toLowerCase()+'.':s.empty}</div>}</div></section>
 })}
 </div></main>
 <footer className="hub-wrap"><a href="/">← Company home</a><a href="/explore">Explore OMNIX ↗</a></footer></div>
}
