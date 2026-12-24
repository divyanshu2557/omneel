import {useState} from 'react'
import {review} from './Controls'
import {dateKey} from './sample'
import {change} from '../workspace.mjs'
const patterns:Record<string,string[]>={
 'Employee onboarding':['Confirm the employee record and manager','Review required access with the team lead','Assign equipment and training','Schedule a first-week check-in'],
 'Sponsor onboarding':['Verify contribution and terms','Request written logo approval','Prepare the announcement for review','Share agreed benefits with eligible participants'],
 'Hackathon launch':['Review eligibility and judging rules','Confirm sponsor commitments','Test registration and submission forms','Brief mentors and judges','Prepare certificate and feedback forms'],
 'Software release':['Confirm release scope','Run regression checks','Review staging and rollback plan','Obtain approval and schedule release','Check service health after deployment'],
 'Monthly finance review':['Reconcile invoices and receipts','Review outstanding claims','Check payroll totals','Update cash-flow assumptions']
}
export default function Flows({rows,user,refresh}:any){
 const [template,pick]=useState(Object.keys(patterns)[0]),[text,write]=useState(patterns[template].join('\n')),[email,assign]=useState(''),[date,when]=useState(dateKey()),[project,select]=useState(''),[message,say]=useState(''),[busy,wait]=useState(false)
 const steps=Array.from(new Set(text.split('\n').map(x=>x.trim()).filter(Boolean)))
 async function run(){
 if(!steps.length||steps.length>20||steps.some(s=>s.length>150)){say('Enter 1–20 tasks, up to 150 characters each.');return}
 if(!confirm('Create '+steps.length+' tasks for '+email+'?'))return
 wait(true);say('')
 const tasks=steps.map(title=>({id:'',kind:'Tasks',title,email,status:'To do',day:date,fields:{Project:project,Priority:'Medium'},notes:template}))
 let created=0
 try{
 for(const task of tasks){
 if(review){
 const all=JSON.parse(sessionStorage.getItem('company')||'[]')
 sessionStorage.setItem('company',JSON.stringify([change(task,null,user),...all]))
 }else{
 const r=await fetch('/api/work',{method:'POST',headers:{'X-Omneel':'1','Content-Type':'application/json'},body:JSON.stringify(task)})
 if(!r.ok)throw Error()
 }
 created++
 }
 say(created+' tasks created. View them in Workspace → Tasks.');write('')
 }catch{say(created+' saved. Check Tasks before retrying.');write(steps.slice(created).join('\n'))}
 finally{await refresh();wait(false)}
 }
 return <form className="control" onSubmit={e=>{e.preventDefault();run()}}>
 <h2>Create a task checklist</h2><p>Choose a starting point and edit the steps. This creates assigned tasks only. It does not send messages, grant permissions or move money.</p>
 <label>Template<select value={template} onChange={e=>{pick(e.target.value);write(patterns[e.target.value].join('\n'));say('')}}>{Object.keys(patterns).map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Tasks · one per line<textarea rows={6} required value={text} onChange={e=>write(e.target.value)}/></label>
 <div className="grid2"><label>Assign to<input required type="email" list="team" value={email} onChange={e=>assign(e.target.value)}/></label><label>Due date<input required type="date" value={date} onChange={e=>when(e.target.value)}/></label></div>
 <datalist id="team">{rows.filter((x:any)=>x.kind==='Employees').map((x:any)=><option key={x.id} value={x.email}>{x.title}</option>)}</datalist>
 <label>Project<select value={project} onChange={e=>select(e.target.value)}><option value="">No project</option>{rows.filter((x:any)=>x.kind==='Projects').map((x:any)=><option key={x.id}>{x.title}</option>)}</select></label>
 <button disabled={busy||!steps.length} className="primary">{busy?'Saving…':'Create '+steps.length+' tasks'}</button><p role="status">{message}</p>
 </form>
}
