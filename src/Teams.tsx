import {useEffect,useState,type FormEvent} from 'react'
import {review} from './Controls'
import {activeEvent,advance,present} from '../competition.mjs'
import './teams.css'

type Team={
 id:string;event:string;eventName:string;name:string;phase:string;size:number;rev:number;
 invite?:string;leader:boolean;members?:string[];
 project?:{url:string;summary:string;title:string;at:string};
 grade?:{score:number;feedback:string}
}
type Action={action:string;event:string;id?:string;rev?:number;[key:string]:unknown}
type Options={event?:string;manage?:boolean}
type Page={items:Team[];more:boolean}

function preview({event,manage}:Options,body?:Action){
 const actor=JSON.parse(sessionStorage.getItem('me')||'null')
 if(!actor||manage&&actor.role!=='owner')throw Error('Log in to continue.')
 const rows=JSON.parse(sessionStorage.getItem('company')||'[]')
 const teams=JSON.parse(sessionStorage.getItem('teams')||'[]')
 const record=(id:string)=>rows.find((x:any)=>x.kind==='Community events'&&x.id===id)
 if(body){
  if(['create','join'].includes(body.action)&&teams.some((x:any)=>x.event===event&&x.members.includes(actor.email)))throw Error('Already registered.')
  const old=teams.find((x:any)=>x.event===event&&(body.action==='join'?x.invite===body.invite:x.id===body.id))
  const next=advance(record(event!),old,actor,body)
  const rest=teams.filter((x:any)=>x!==old)
  sessionStorage.setItem('teams',JSON.stringify(next?[next,...rest]:rest))
 }
 return {items:teams.filter((x:any)=>(!event||x.event===event)&&(manage||activeEvent(record(x.event))))
  .map((x:any)=>present(x,record(x.event),actor,manage)).filter(Boolean),more:false}
}
async function request(options:Options,offset:number,body?:Action):Promise<Page>{
 if(review)return preview(options,body)
 const query=new URLSearchParams({offset:String(offset)})
 if(options.event)query.set('event',options.event)
 if(options.manage)query.set('manage','1')
 const res=await fetch('/api/teams?'+query,{method:body?'POST':'GET',headers:{'X-Omneel':'1','Content-Type':'application/json'},body:body&&JSON.stringify(body),signal:AbortSignal.timeout(12000)})
 const data=await res.json()
 if(!res.ok)throw Error(data.error||(res.status===401?'Log in again to continue.':'Request failed. Refresh and try again.'))
 return data
}
function fields(e:FormEvent<HTMLFormElement>){
 e.preventDefault()
 return Object.fromEntries(new FormData(e.currentTarget))
}
function useTeams({event,manage}:Options){
 const [page,set]=useState<Page|null>(null),[offset,move]=useState(0),[version,reload]=useState(0)
 const [error,warn]=useState(''),[busy,lock]=useState(false),[message,say]=useState('')
 useEffect(()=>{
  let current=true
  set(null);warn('')
  request({event,manage},offset).then(data=>{if(current)set(data)}).catch(e=>{if(current)warn(e.message)})
  return()=>{current=false}
 },[event,manage,offset,version])
 async function send(body:Action){
  if(busy)return
  lock(true);warn('');say('')
  try{
   await request({event,manage},offset,body)
   say(body.action==='grade'?'Score saved.':body.action==='submit'?'Project submitted.':'Team updated.')
   reload(n=>n+1)
  }catch(e){warn((e as Error).message)}finally{lock(false)}
 }
 const status=<div role="status">{error?<span>{error} <button className="underline" onClick={()=>reload(v=>v+1)}>Refresh</button></span>:!page?'Loading teams…':message}</div>
 const pages=<div>{offset>0&&<button onClick={()=>move(offset-50)}>← Previous</button>} {page?.more&&<button onClick={()=>move(offset+50)}>Next →</button>}</div>
 return {page,send,busy,status,pages}
}

export function Participation({event,phase}:{event:string;phase:string}){
 const {page,busy,status,send}=useTeams({event})
 const team=page?.items[0]
 const action=(action:string,data={})=>send({action,event,id:team?.id,rev:team?.rev,...data})
 return <div className="team-panel">
 {status}
 {page&&!team&&(phase==='Registration'?<>
  <h3>Register for this event</h3>
  <p>Create a team even if you’re participating solo. Your account email is visible to the organizer.</p>
  <form onSubmit={e=>action('create',fields(e))}><label>Team name<input required name="name" maxLength={80}/></label><button disabled={busy}>Create team</button></form>
  <form onSubmit={e=>action('join',fields(e))}><label>Already invited? Enter the code<input required name="invite" autoComplete="off" maxLength={36}/></label><button disabled={busy}>Join team</button></form>
 </>:<p>Registration is closed.</p>)}
 {team&&<>
  <h3>{team.name}</h3><p>{team.size} registered · {team.leader?'Captain':'Teammate'} · {team.phase}</p>
  {team.invite&&<><label>Private invite code<input readOnly onFocus={e=>e.target.select()} value={team.invite}/></label>
   <button disabled={busy} onClick={()=>{if(confirm('Invalidate the current code and generate another?'))action('rotate')}}>Replace code</button></>}
  {team.phase==='Registration'&&<button disabled={busy} onClick={()=>{if(confirm('Leave this team?'))action('leave')}}>Leave team</button>}
  {team.project&&<p>Submitted · <a target="_blank" rel="noopener noreferrer" className="underline" href={team.project.url}>{team.project.title} ↗</a></p>}
  {team.phase==='Submissions'&&team.leader&&!team.grade&&<form key={team.rev} onSubmit={e=>action('submit',fields(e))}>
   <label>Project title<input name="title" required maxLength={140} defaultValue={team.project?.title}/></label>
   <label>Project URL<input type="url" name="url" placeholder="https://" required maxLength={700} defaultValue={team.project?.url}/></label>
   <label>What did you build?<textarea name="summary" rows={4} required maxLength={2000} defaultValue={team.project?.summary}/></label>
   <button disabled={busy}>{team.project?'Update submission':'Submit project'}</button>
  </form>}
  {team.phase==='Submissions'&&!team.leader&&<p>Your captain manages the project submission.</p>}
  {team.grade&&<p><b>Score · {team.grade.score}/100</b><br/>{team.grade.feedback}</p>}
 </>}
 </div>
}
export function MyTeams(){
 const {page,status,pages}=useTeams({})
 return <div className="mt-8"><h2 className="text-xl font-semibold">My teams</h2>{status}
 {page&&!page.items.length&&<p>No registrations yet. Events hosted on Unstop are managed there.</p>}
 {page?.items.map(t=><article className="my-3 rounded-xl bg-white/5 p-4 wrap-anywhere" key={t.id}>
 <small>{t.eventName} · {t.phase}</small><h3 className="text-xl">{t.name}</h3>
 {t.project&&<div>Submitted · {t.project.title}</div>}{t.grade&&<div>Score · {t.grade.score}/100</div>}
 <a href={'/community#'+t.event}>Open team ↗</a></article>)}{pages}</div>
}
export function TeamManager({events}:{events:{id:string;title:string}[]}){
 const [id,choose]=useState('')
 const event=events.find(x=>x.id===id)||events[0]
 return <section className="box">
 <h2>Registrations and judging</h2>
 <p>Set an event phase in Community events. Only the captain submits. Scores are private until you select Results.</p>
 {event?<><label>Hosted event<select value={event.id} onChange={e=>choose(e.target.value)}>{events.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></label>
 <Review key={event.id} event={event.id}/></>:<p>No events hosted here yet. External registrations stay with their provider.</p>}
 </section>
}
function Review({event}:{event:string}){
 const {page,busy,status,pages,send}=useTeams({event,manage:true})
 return <div className="team-panel">{status}{page&&!page.items.length&&<p>No teams registered.</p>}
 {page?.items.map(t=><details key={t.id}>
  <summary>{t.name} · {t.size} registered · {t.grade?t.grade.score+'/100':t.project?'Submitted':'No project'}</summary>
  <p>{t.members?.join(' · ')}</p>
  {t.project&&<>
   <a href={t.project.url} className="underline" target="_blank" rel="noopener noreferrer">{t.project.title} ↗</a>
   <p>{t.project.summary}</p>
   {t.phase==='Judging'?<form onSubmit={e=>{const data=fields(e);send({event,id:t.id,rev:t.rev,action:'grade',score:Number(data.score),feedback:data.feedback})}}>
    <label>Score out of 100<input name="score" type="number" min={0} max={100} required defaultValue={t.grade?.score}/></label>
    <label>Team feedback<textarea name="feedback" maxLength={1000} rows={3} required defaultValue={t.grade?.feedback}/></label>
    <button disabled={busy}>Save score</button></form>:<p>{t.grade?.feedback}</p>}
  </>}
 </details>)}{pages}</div>
}
