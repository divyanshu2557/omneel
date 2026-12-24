import {Portrait} from './Card'
import {Badge} from './Badge'
import {TeamManager} from './Teams'
import {stages} from '../competition.mjs'
import Sponsors from './Sponsors'
import People from './People'
import Flows from "./Flows"
import {useState,useEffect,useRef} from 'react'
import {LayoutDashboard,Users,BriefcaseBusiness,Code2,CalendarDays,Wallet,FileCheck2,Search,Plus,ChevronDown,ChevronRight,Menu,X,LogOut,CheckSquare,Layers,Clock3,Bell,Sun,Moon,Globe2,History,Archive,ShieldCheck,FolderKanban,Download,Building2,ClipboardList,Activity,RefreshCw} from 'lucide-react'
import {modules,visible,change,staffRights,needsReview,outreach,initialEvent} from '../workspace.mjs'
import {review,Controls} from './Controls'
import {Members} from './Account'
import {Brand} from './components/Brand'
import {dateKey,seed} from './sample'
import Admin from './Admin'
import './desk.css'
const groups:any={Community:Globe2,Organisation:Users,Workspace:BriefcaseBusiness,Business:Building2,Finance:Wallet,Technology:Code2,Events:CalendarDays,Governance:FileCheck2,Founder:ShieldCheck}
const money=(n:number)=>n.toLocaleString('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0})
const fmt=(v:string)=>v?new Date(v).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'}):'—'
const labels=Object.keys(modules)
const entry=(kind:string,email='')=>({id:'',kind,email,title:'',notes:'',fields:{},day:dateKey(),status:modules[kind].status[0],amount:0})
const tone=(s:string)=>['Done','Active','Paid','Approved','Published','Received','Confirmed','Won','Completed'].includes(s)?'green':['Declined','Blocked','Overdue','Lost'].includes(s)?'red':['Review','Pending','Onboarding','Investigating','New'].includes(s)?'amber':'blue'
const status=(s:string)=><span className={'badge '+tone(s)}>{s}</span>
const done=(x:any)=>['Done','Completed','Closed','Paid','Approved','Declined','Resolved','Cancelled','Received','Returned','Checked out'].includes(x.status)
const short=(s:string)=>s.split(' ').slice(0,2).map(x=>x[0]).join('').toUpperCase()
const sum=(rows:any[])=>rows.reduce((a,x)=>a+Number(x.amount||0),0)
const recent=(a:any,b:any)=>(a.day||'9999').localeCompare(b.day||'9999')
function Panel({name,children,close}:any){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const d=ref.current!;d.showModal();return ()=>d.close()},[])
 return <dialog ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}><div><div className="spread"><h2>{name}</h2><button aria-label="Close" onClick={close}><X/></button></div>{children}</div></dialog>
}
function Ribbon(){
 return <svg className="ribbon" viewBox="0 0 640 200" preserveAspectRatio="none" aria-hidden><defs><linearGradient id="beam"><stop stopColor="#6859fc" stopOpacity="0"/><stop offset=".5" stopColor="#b19aff"/><stop offset="1" stopColor="#726bff"/></linearGradient></defs>
 {Array.from({length:70},(_,i)=><path key={i} d={'M0 '+(130+i*1.7)+' C200 '+(250-i*3)+' 250 '+(-150+i*5.5)+' 420 '+(94+i*1.3)+' S640 '+(150-i*6)+' 710 '+(-100+i*2)} fill="none" stroke="url(#beam)" strokeWidth=".8" opacity={.85-i*.008}/>)}
 </svg>
}
export default function Desk({user,logout}:any){
 const owner=user.role==='owner',today=dateKey()
 const [view,go]=useState('Overview'),[open,expand]=useState(''),[rows,setRows]=useState<any[]>([]),[draft,edit]=useState<any>(null),[filter,filterBy]=useState(''),[q,search]=useState(''),[modal,pop]=useState(''),[mobile,menu]=useState(false),[msg,say]=useState(''),[busy,wait]=useState(false),[error,warn]=useState(''),[board,kanban]=useState(false),[light,theme]=useState(localStorage.getItem('deskTheme')==='light'),[cost,budget]=useState(0),[cash,balance]=useState(0)
 const rights=staffRights(rows,user.email)
 const pr=user.role==='employee'&&rights.pr
 const canOutreach=(k:string)=>pr&&rights.outreach&&outreach.includes(k)
 const allowed=labels.filter(k=>owner||canOutreach(k)||(modules[k].access==='community'?pr:modules[k].access!=='private'))
 const permitted=(k:string)=>owner||canOutreach(k)||(pr&&modules[k]?.access==='community')||['request','clock','discussion'].includes(modules[k]?.access)
 const main=rows.filter(x=>!x.archived),forKind=(k:string)=>main.filter(x=>x.kind===k)
 const tasks=forKind('Tasks'),projects=forKind('Projects'),employees=forKind('Employees')
 const due=main.filter(x=>x.day&&!done(x)&&['Tasks','Projects','Meetings','Compliance','Contracts','Training','Grants','Releases','Hackathons','Invoices'].includes(x.kind)).sort(recent)
 const pending=main.filter(needsReview).sort(recent)
 const notices=forKind('Announcements').filter(x=>x.status==='Published')
 const openClock=forKind('Attendance').find(x=>x.email===user.email&&x.status==='Checked in')
 const paid=forKind('Expenses').filter(x=>x.status==='Paid'),received=forKind('Income').filter(x=>x.status==='Received')
 const alerts=[...pending,...due.filter(x=>x.day<=today),...notices].filter((x,i,a)=>a.indexOf(x)===i)
 const meta=modules[view],moneyField=meta?.money
 const accessible=owner?['Overview','Event teams','Approvals','Calendar','Analytics','Workflows','Onboarding','Requests','Members','Website settings','Activity','Archive','Security',...allowed]:['Overview','Calendar',...allowed]
 async function load(){
  try{
   if(review){const all=JSON.parse(sessionStorage.getItem('company')||'null')||seed();if(!all.some((x:any)=>x.id==='omnix-2027'))all.push(initialEvent());const actor={...user,...staffRights(all,user.email)};sessionStorage.setItem('company',JSON.stringify(all));setRows(all.filter((x:any)=>visible(x,actor)).map((x:any)=>owner?x:{...x,history:[]}))}
   else{const r=await fetch('/api/work');if(r.status===401||r.status===403){location.replace('/login');return}if(!r.ok)throw Error();setRows(await r.json())}
  }catch{setRows([]);edit(null);pop('');say('Workspace unavailable. Refresh or sign in again.')}
 }
 useEffect(()=>{load();function key(e:KeyboardEvent){if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!document.querySelector('dialog[open]')){search('');pop('Search')}}}window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[])
 useEffect(()=>{if(msg){const t=setTimeout(()=>say(''),3600);return()=>clearTimeout(t)}},[msg])
 function nav(s:string){go(s);expand(modules[s]?.section||'');menu(false);search('');filterBy('');pop('');kanban(false);window.scrollTo(0,0)}
 function show(x:any){edit({...x,history:undefined});warn('');pop('edit')}
 function add(k:string){if(k==='Attendance'){if(openClock){show(openClock);return}show({...entry(k,user.email),title:'Workday · '+today});return}if(modules[k].access==='community'){show({...entry(k),day:''});return}show(entry(k,owner||canOutreach(k)?'':user.email))}
 async function save(x:any){
  if(busy)return
  if(modules[x.kind].access==='community'){
   if(x.fields['Event phase']==='Results'&&rows.find(row=>row.id===x.id)?.fields['Event phase']!=='Results'&&!confirm('Release saved scores and feedback to each team?'))return
   const hosted=x.fields['Event phase']
   if(hosted&&x.fields['Registration URL']){warn('Clear the registration URL to host teams here.');return}
   if(x.fields['Team limit']&&!/^([1-9]|1[0-2])$/.test(x.fields['Team limit'])){warn('Choose a team limit from 1 to 12.');return}
   const link=x.kind==='Community events'&&!hosted?'Registration URL':x.kind==='Opportunities'?'Application URL':''
   if(x.status==='Published'&&(!x.notes.trim()||(link&&!x.fields[link]?.trim()))){warn('Add a public description'+(link?' and '+link:'')+' before publishing.');return}
   if(Object.entries(x.fields).some(([k,v])=>k.endsWith('URL')&&v&&!/^https:\/\//i.test(String(v)))){warn('Use HTTPS links only.');return}
  }
  wait(true);warn('')
  try{
   if(review){
    const all=JSON.parse(sessionStorage.getItem('company')||'[]'),old=all.find((a:any)=>a.id===x.id)
    if(old&&old.rev!==x.rev)throw Error('This record changed. Refresh and try again.')
    const next=change(x,old,{...user,...staffRights(all,user.email)})
    sessionStorage.setItem('company',JSON.stringify([next,...all.filter((a:any)=>a.id!==x.id)]))
   }else{
    const r=await fetch('/api/work',{method:'POST',headers:{'X-Omneel':'1','Content-Type':'application/json'},body:JSON.stringify(x)})
    if(r.status===401||r.status===403){location.replace('/login');return}
    if(!r.ok)throw Error(r.status===409?'Record changed. Refresh before editing.':'Could not save. Check the fields and your permissions.')
   }
   await load();pop('');edit(null);say('Changes saved')
  }catch(e){warn((e as Error).message);say((e as Error).message)}finally{wait(false)}
 }
 const IconButton=({name,icon:Icon,badge}:any)=><button className={'sidebutton '+(view===name?'current':'')} onClick={()=>nav(name)}><Icon/>{name}{!!badge&&<em>{badge}</em>}</button>
 const list=view==='Approvals'?pending:view==='Calendar'?due:view==='Archive'?rows.filter(x=>x.archived):forKind(view)
 const match=(x:any)=>[x.kind,x.title,x.email,x.status,x.notes,...Object.values(x.fields)].join(' ').toLowerCase().includes(q.toLowerCase())
 const results=list.filter(x=>match(x)&&(!filter||x.status===filter))
 const staffName=(email:string)=>employees.find(e=>e.email===email)?.title||email||'Unassigned'
 function output(data:any[]){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='OMNEEL-'+view+'-'+today+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 const empty=<div className="nothing">No matching records</div>
 function lines(items:any[]){return items.length?items.map(x=><button key={x.id} className="record" onClick={()=>show(x)}><span className={'tile '+tone(x.status)}>{short(x.kind)}</span><span className="grow"><b>{x.title}</b><small>{x.kind} · {fmt(x.day)}</small></span>{x.amount>0?<strong>{money(x.amount)}</strong>:status(x.status)}</button>):empty}
 function project(x:any){
 const related=tasks.filter(t=>t.fields.Project===x.title),completed=related.filter(done).length,pct=related.length?Math.round(100*completed/related.length):0
 return <button className="project" key={x.id} onClick={()=>{nav('Tasks');search(x.title)}}><div className="spread"><b>{x.title}</b><small>{related.length?completed+' / '+related.length+' tasks':'No tasks'}</small></div><div className="track"><div style={{width:pct+'%'}}/></div></button>
 }
 const card=(title:string,target:string,body:any)=><section className="box"><div className="spread"><h2>{title}</h2><button className="quiet" onClick={()=>nav(target)}>View all</button></div>{body}</section>
 const metrics=owner?[[Users,'Active employees',employees.filter(x=>x.status==='Active').length,'Employees'],[FolderKanban,'Open projects',projects.filter(x=>!done(x)).length,'Projects'],[CheckSquare,'Tasks completed',tasks.filter(done).length,'Tasks'],[Clock3,'Awaiting review',pending.length,'Approvals']]:[[CheckSquare,'Open tasks',tasks.filter(x=>!done(x)).length,'Tasks'],[FolderKanban,'My projects',projects.length,'Projects'],[CalendarDays,'Meetings',forKind('Meetings').length,'Meetings'],[Clock3,'Leave requests',forKind('Leave').length,'Leave']]
 const activity=rows.flatMap(x=>(x.history||[]).map((h:any)=>({...h,x}))).sort((a,b)=>b.at.localeCompare(a.at))
 const dm=draft&&modules[draft.kind],publishing=dm?.access==='community',editor=owner||(pr&&publishing)||canOutreach(draft?.kind),locked=!editor&&draft?.id&&dm?.access!=='task'
 const update=(k:string,v:any)=>edit({...draft,[k]:v})
 const field=(k:string,label:string,type='text',extra=false,disabled=false)=><label key={k}>{label}<input type={type} step={type==='number'?'0.01':undefined} min={type==='number'?0:undefined} list={['Poster','LinkedIn post'].includes(k)?'creative-stages':k==='email'?'people':k==='Project'?'projects':undefined} required={k==='title'||k==='amount'} maxLength={extra?700:k==='title'?150:300} disabled={disabled} value={(extra?draft.fields[k]:draft[k])??''} onChange={e=>extra?update('fields',{...draft.fields,[k]:e.target.value}):update(k,e.target.value)}/></label>
 const updates=(n:number)=>activity.slice(0,n).map((a,i)=><button key={i} className="record" onClick={()=>show(a.x)}><span className="tile blue"><Activity/></span><span className="grow"><b>{a.action} · {a.x.title}</b><small>{a.by} · {new Date(a.at).toLocaleString('en-IN')}</small></span></button>)
 return <div className={'desk '+(light?'day ':'')+(mobile?'drawer':'')}>
 {mobile&&<button aria-label="Close navigation" className="veil" onClick={()=>menu(false)}/>}
 <aside><a href="/" className="logo"><Brand light={!light}/></a><div className="sideScroll">
 <small>Workspace</small>
 <IconButton name="Overview" icon={LayoutDashboard}/>
 {owner&&<IconButton name="Approvals" icon={CheckSquare} badge={pending.length}/>}
 {owner&&<IconButton name="Event teams" icon={Users}/>}
 <IconButton name="Calendar" icon={CalendarDays}/>
 {owner&&<><IconButton name="Analytics" icon={Activity}/><IconButton name="Workflows" icon={Layers}/></>}
 <small>Modules</small>
 {Object.keys(groups).filter(g=>allowed.some(k=>modules[k].section===g)).map(g=>{const Icon=groups[g];return <div key={g}><button aria-expanded={open===g} className="sidebutton" onClick={()=>expand(open===g?'':g)}><Icon/>{g}{open===g?<ChevronDown/>:<ChevronRight/>}</button>{open===g&&allowed.filter(k=>modules[k].section===g).map(k=><button className={'sidebutton sub '+(k===view?'current':'')} key={k} onClick={()=>nav(k)}>{k}</button>)}</div>})}
 {owner&&<><small>Administration</small><IconButton name="Onboarding" icon={BriefcaseBusiness}/><IconButton name="Members" icon={Users}/><IconButton name="Requests" icon={ClipboardList}/><IconButton name="Website settings" icon={Globe2}/><IconButton name="Activity" icon={History}/><IconButton name="Archive" icon={Archive}/><IconButton name="Security" icon={ShieldCheck}/></>}
 </div><div className="user"><span>{owner?'DM':short(staffName(user.email))}</span><div><b>{owner&&review?'Divyanshu Mittal':staffName(user.email)}</b><small>{owner?'Super Admin':'Employee'}</small></div><button title="Sign out" aria-label="Sign out" onClick={logout}><LogOut/></button></div></aside>
 <main><header><button className="hamb" aria-label="Menu" onClick={()=>menu(true)}><Menu/></button><b>{view}</b>{review&&<span className="test">Demo</span>}<div className="spacer"/>
 <button className="finder" aria-label="Search workspace" onClick={()=>{search('');pop('Search')}}><Search/><span>Search workspace</span><kbd>Ctrl K</kbd></button>
 <button title="Refresh" aria-label="Refresh" onClick={load}><RefreshCw/></button>
 <button aria-label="Toggle theme" onClick={()=>{theme(!light);localStorage.setItem('deskTheme',light?'dark':'light')}}>{light?<Moon/>:<Sun/>}</button>
 <button className="bell" aria-label="Notifications" onClick={()=>pop('Notifications')}><Bell/>{alerts.length>0&&<i/>}</button>
 <button className="primary" onClick={()=>{if(meta&&permitted(view))add(view);else {search('');pop('Create record')}}}><Plus/>New</button></header>
 <div className="work" key={view}>
 {view==='Overview'?<>
 <div className="welcome"><Ribbon/><div><small>{new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'Asia/Kolkata'})}</small><h1>Welcome back{review&&owner?', Divyanshu':''}</h1><p>{owner?pending.length+' items awaiting review':tasks.filter(x=>!done(x)).length+' open tasks'} · {due.filter(x=>x.day===today).length} due today</p></div></div>
 {!owner&&employees.some(x=>x.badgeToken)&&<button className="outline" onClick={()=>show(employees.find(x=>x.badgeToken))}>View my employee ID</button>}
 <div className="metrics">{metrics.map(([Icon,title,value,target]:any,i)=><button key={title} onClick={()=>{nav(target);if(title==='Tasks completed')filterBy('Done');if(title==='Active employees')filterBy('Active')}}><span className={'tile '+['blue','violet','green','amber'][i]}><Icon/></span><small>{title}</small><b>{value}</b></button>)}</div>
 {!owner&&<div className="box spread"><h2>{openClock?'Checked in':'Attendance'}</h2><button className="primary" disabled={busy} onClick={()=>save(openClock?{...openClock,status:'Checked out'}:{...entry('Attendance',user.email),title:'Workday · '+today})}>{openClock?'Check out':'Check in'}</button></div>}
 <div className="duo">{card(owner?'Review queue':'My tasks',owner?'Approvals':'Tasks',lines((owner?pending:tasks.filter(x=>!done(x))).slice(0,5)))}
 {card('Project progress','Projects',projects.length?projects.slice(0,5).map(project):empty)}
 {card('Coming up','Calendar',lines(due.slice(0,5)))}
 {owner?card('Recent activity','Activity',updates(5)):card('Announcements','Announcements',lines(notices))}</div>
 </>:<>
 <div className="spread heading"><h1>{view==='Requests'?'Early access requests':view}</h1>{(meta||['Approvals','Calendar','Activity','Archive'].includes(view))&&<button className="outline" onClick={()=>output(view==='Activity'?activity:results)}><Download/>Export</button>}</div>
 {owner&&view==='Event teams'?<TeamManager events={forKind('Community events').filter(x=>x.fields['Event phase'])}/>:owner&&view==='Onboarding'?<People rows={main} user={user} refresh={load}/>:view==='Workflows'?<Flows rows={main} user={user} refresh={load}/>:view==='Requests'?<Admin logout={logout} email={user.email}/>:view==='Members'?<Members/>:view==='Website settings'?<Controls/>:view==='Activity'?<section className="box"><p>Record history · Up to 100 changes per record</p>{activity.length?updates(activity.length):empty}</section>:view==='Security'?<section className="box"><h2>Session controls</h2><p>{user.email} · Super Admin</p><p>End all member and employee sessions. They will need to log in again.</p><button className="outline" disabled={review} onClick={async()=>{if(confirm('End all non-owner sessions?')){try{const r=await fetch('/api/revoke',{method:'POST',headers:{'X-Omneel':'1'}});say(r.ok?'Sessions revoked':'Could not revoke sessions')}catch{say('Connection failed')}}}}>Revoke non-owner sessions</button>{review&&<p>Requires the MongoDB server.</p>}</section>:view==='Analytics'?<>
 <div className="duo"><section className="box"><h2>Cash flow · last 6 weeks</h2><p>Received income and paid expenses in INR</p>
 {Array.from({length:6},(_,i)=>{const from=dateKey(new Date(Date.now()-(41-i*7)*86400000)),to=dateKey(new Date(Date.now()-(35-i*7)*86400000)),within=(x:any)=>x.day>=from&&x.day<=to
 const a=sum(received.filter(within)),b=sum(paid.filter(within)),max=Math.max(1,sum(received),sum(paid))
 return <div className="bars" key={i}><small>{fmt(from).slice(0,6)}</small><div><i style={{width:100*a/max+'%'}}/><i style={{width:100*b/max+'%'}}/></div><small>{money(a)} / {money(b)}</small></div>})}</section>
 <section className="box"><h2>Runway calculator</h2><p>Use your projected monthly net spending after income.</p><label>Cash available (₹)<input type="number" min="0" value={cash} onChange={e=>balance(Number(e.target.value))}/></label><label>Monthly net spending (₹)<input type="number" min="0" value={cost} onChange={e=>budget(Number(e.target.value))}/></label><h1>{cost>0&&cash>=0?(cash/cost).toFixed(1)+' months':'—'}</h1></section>
 {card('All-time cash flow','Income',<><p>Received · {money(sum(received))}</p><p>Paid · {money(sum(paid))}</p><h2>Net · {money(sum(received)-sum(paid))}</h2></>)}
 {card('Sales pipeline','Leads',modules.Leads.status.map((s:string)=><p key={s}>{s} · {money(sum(forKind('Leads').filter(x=>x.status===s)))}</p>))}</div>
 </>:<>
 {meta?.access==='community'&&<section className="box"><h2>Community publishing</h2><p>Use New to create a draft. Review sends the item to Super Admin approvals and keeps it private. Published appears on the community page immediately. Choose Closed to remove a listing.</p><a className="underline" href="/community" target="_blank" rel="noreferrer">View community ↗</a></section>}
 <div className="toolbar"><input type="search" value={q} placeholder="Search records" onChange={e=>search(e.target.value)}/><select value={filter} aria-label="Filter status" onChange={e=>filterBy(e.target.value)}><option value="">All statuses</option>{Array.from(new Set(list.map(x=>x.status))).map(s=><option key={s}>{s}</option>)}</select>{meta&&<button className="outline" onClick={()=>kanban(!board)}><Layers/>{board?'List':'Board'}</button>}</div>
 {view==='Sponsors'&&(owner||canOutreach(view))&&<Sponsors rows={results} edit={show} custom={forKind('Outreach templates').filter(x=>x.status==='Active')}/>}
 {view==='Calendar'&&<p>Upcoming and overdue work, ordered by date.</p>}
 {meta&&board?<div className="board">{meta.status.map((s:string)=><section key={s} className="box"><h2>{s}</h2>{lines(results.filter(x=>x.status===s))}</section>)}</div>:<section className="box tablebox">{results.length?results.map(x=><button key={x.id} className="rowitem" onClick={()=>show(x)}><span><b>{x.title}</b><small>{meta?.access==='community'?x.fields.Category||x.kind:meta?staffName(x.email):x.kind}</small></span>{status(x.status)}<small>{fmt(x.day)}</small>{moneyField&&<b>{money(x.amount)}</b>}<ChevronRight/></button>):empty}</section>}
 </>}
 </>}
 {review&&<footer>Private preview · Fictional records · Changes stay in this tab</footer>}
 </div></main>
 {modal&&<Panel name={modal==='edit'?(draft.id?draft.kind:'New · '+draft.kind):modal} close={()=>pop('')}>
 {modal==='edit'?<form onSubmit={e=>{e.preventDefault();save(draft)}}>
 {draft.kind==='Employees'&&rows.find(x=>x.id===draft.id)?.badgeToken&&<Badge profile={rows.find(x=>x.id===draft.id)} replace={owner?()=>{if(confirm('Replace the QR and invalidate the old printed code?'))save({...draft,reissueBadge:true})}:undefined}/>}
 {draft.kind==='Employees'&&owner&&<Portrait value={draft.portrait} update={v=>update('portrait',v)}/>}
 {draft.kind==='Employees'&&owner&&<p>Assign an employee account and department to issue an ID and QR automatically. Active employees in PR or Public Relations can publish community content. Grant outreach access only to trusted PR staff to manage private sponsors, outreach templates and editorial records. Changing the account email clears this grant.</p>}
 {publishing&&<p>All content below is public when published. Add a description. Use HTTPS links for external events and applications. Leave unknown dates blank.</p>}
 {field('title',dm.label,'text',false,!editor&&!!draft.id)}
 <div className="grid2">{field('day',publishing?(draft.kind==='Opportunities'?'Application deadline':draft.kind==='Community events'?'Start date':'Announcement date'):draft.kind==='Leave'?'Start date':['Tasks','Projects'].includes(draft.kind)?'Due date':'Date','date',false,!editor&&!!draft.id)}
 <label>Status<select disabled={!editor&&(!draft.id||locked)} value={draft.status} onChange={e=>update('status',e.target.value)}>{dm.status.map((s:string)=><option key={s}>{s}</option>)}</select></label></div>
 {editor&&!publishing&&field('email',['assigned','task','clock','request'].includes(dm.access)?'Employee account email':'Contact email','email')}
 <datalist id="creative-stages">{['Not started','Draft','In review','Approved','Published'].map(stage=><option key={stage} value={stage}/>)}</datalist>
 <datalist id="people">{employees.map(e=><option key={e.id} value={e.email}>{e.title}</option>)}</datalist>
 <datalist id="projects">{projects.map(e=><option key={e.id} value={e.title}/>)}</datalist>
 {dm.money&&field('amount','Amount (₹)','number',false,locked)}
 {dm.fields.map((k:string)=>k==='Employee ID'?field(k,'Employee ID · automatic','text',true,true):k==='Event phase'?<label key={k}>Event phase<select disabled={!owner&&draft.fields[k]==='Results'} value={draft.fields[k]||''} onChange={e=>update('fields',{...draft.fields,[k]:e.target.value,'Team limit':e.target.value?draft.fields['Team limit']||'4':''})}>
 <option value="" disabled={!!rows.find(x=>x.id===draft.id)?.fields[k]}>External registration</option>
 {stages.map(stage=><option key={stage} disabled={stage==='Results'&&!owner}>{stage}</option>)}</select>
 <small>Choose Registration to host teams here. Move through phases manually. Only Super Admin releases results. A hosted event cannot switch back to external registration.</small></label>
 :k==='Team limit'&&!draft.fields['Event phase']||k==='Registration URL'&&draft.fields['Event phase']&&!draft.fields[k]?null
 :k==='Outreach access'?<label key={k}>Outreach access<select disabled={!owner} value={draft.fields[k]||''} onChange={e=>update('fields',{...draft.fields,[k]:e.target.value})}><option value="">No access</option><option value="Granted">Granted</option></select></label>:publishing&&['Tracks','Schedule','Submission requirements','Judging criteria','Rules','Rewards','Sponsors','FAQ','Eligibility','Responsibilities','Benefits','Selection process'].includes(k)?<label key={k}>{k}<textarea rows={3} maxLength={700} value={draft.fields[k]||''} onChange={e=>update('fields',{...draft.fields,[k]:e.target.value})}/></label>:field(k,k,k.endsWith('URL')?'url':['Next follow-up','End date'].includes(k)?'date':'text',true,!editor&&(!!draft.id||k==='Response'||dm.access==='clock')))}
 <label>{publishing?'Public description':draft.kind==='Discussions'?'Conversation':'Notes'}<textarea rows={4} value={draft.notes} maxLength={4500} disabled={locked} onChange={e=>update('notes',e.target.value)}/></label>
 {locked&&dm.access==='discussion'&&draft.status==='Open'&&<label>Reply<input required maxLength={500} value={draft.reply||''} onChange={e=>update('reply',e.target.value)}/></label>}
 {draft.id&&['Invoices','Payroll','Certificates','Employees'].includes(draft.kind)&&<button type="button" className="outline" onClick={()=>window.print()}>Print record</button>}
 {error&&<p role="alert">{error}</p>}
 <div className="spread">{draft.id&&owner?<button type="button" disabled={busy} className="quiet" onClick={()=>save({...draft,archived:!draft.archived})}>{draft.archived?'Restore':'Archive'}</button>:<span/>}
 {(!locked||dm.access==='discussion'&&draft.status==='Open'||dm.access==='clock'&&draft.status==='Checked in')&&<button className="primary" disabled={busy}>{busy?'Saving…':locked?dm.access==='clock'?'Check out':'Reply':'Save changes'}</button>}</div></form>
 :modal==='Notifications'?lines(alerts):<><input autoFocus placeholder={modal==='Search'?'Search records and modules':'Find a module'} value={q} onChange={e=>search(e.target.value)}/>
 <div className="quick">{(modal==='Search'?accessible:allowed.filter(permitted)).filter(s=>s.toLowerCase().includes(q.toLowerCase())).map(s=><button key={s} className="outline" onClick={()=>{if(modal==='Search')nav(s);else{search('');add(s)}}}>{s}</button>)}</div>
 {modal==='Search'&&lines(main.filter(match).slice(0,30))}</>}
 </Panel>}
 {msg&&<div className="flash" role="status">{msg}</div>}
 </div>
}
