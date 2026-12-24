import {useState,useEffect} from 'react'
import {review} from './Controls'
import {local,remember,api} from './Account'
import {onboarding} from '../hire.mjs'
import {Brand} from './components/Brand'
export default function People({rows,user,refresh}:any){
 const [members,list]=useState<any[]>([]),[msg,say]=useState(''),[busy,wait]=useState(false)
 const empty={name:'',email:'',department:'',position:'',day:''}
 const [data,set]=useState<any>(empty)
 async function load(){try{list((review?local():await api('users')).filter((x:any)=>x.role==='member'&&!x.disabled))}catch{say('Unable to load accounts.')}}
 useEffect(()=>{load()},[])
 async function save(e:any){
 e.preventDefault()
 const v={...data,accepted:true}
 wait(true)
 try{
 let id
 if(review){
 const next=onboarding(v,user);id=next[0].fields['Employee ID']
 const all=local(),records=JSON.parse(sessionStorage.getItem('company')||'[]')
 if(!all.some((x:any)=>x.email===v.email&&x.role==='member'&&!x.disabled)||records.some((x:any)=>x.kind==='Employees'&&(x.email===v.email||x.fields['Employee ID']===next[0].fields['Employee ID'])))throw Error()
 sessionStorage.setItem('company',JSON.stringify([...next,...records]))
 remember(all.map((x:any)=>x.email===v.email?{...x,role:'employee'}:x))
 }else id=(await api('hire','POST',v)).employeeId
 say('Employee '+id+' created. QR available under Employees. Four tasks assigned.');set(empty);await load();await refresh()
 }catch{say('Could not activate. Check the account and employee profile.')}finally{wait(false)}
 }
 return <section className="grid gap-6 lg:grid-cols-2"><form onSubmit={save} className="control">
 <h2>New employee</h2><p>Assign a department to generate the employee ID and verification QR. Scanning shows the name, ID, position and department.</p><p>{members.length?'Choose a registered account.':'Create a member account first using the shared login.'}</p>
 <label>Candidate (optional)<select defaultValue="" onChange={e=>{const c=rows.find((x:any)=>x.id===e.target.value);if(c)set({...data,name:c.title,position:c.fields.Position||''})}}><option value="">Enter manually</option>{rows.filter((x:any)=>x.kind==='Recruitment').map((x:any)=><option value={x.id} key={x.id}>{x.title}</option>)}</select></label>
 <label>Account<select required value={data.email} onChange={e=>set({...data,email:e.target.value})}><option value="">Select account</option>{members.map(x=><option key={x.email}>{x.email}</option>)}</select></label>
 {Object.entries({name:'Full name',position:'Position',department:'Department',day:'Start date'}).map(([k,v])=><label key={k}>{v}<input type={k==='day'?'date':'text'} maxLength={120} required value={data[k]} onChange={e=>set({...data,[k]:e.target.value})}/></label>)}
 <label><input key={JSON.stringify(data)} type="checkbox" required/> I verified this account and the candidate accepted the offer.</label>
 <button disabled={busy} className="btn-primary p-3">Activate and assign tasks</button><p role="status">{msg}</p></form>
 <div><article id="offer" className="bg-white text-black p-8 leading-8"><Brand/><h2 className="my-8 text-xl text-black">Draft offer letter</h2>Dear {data.name||'[Name]'},<br/><br/>We would like to offer you the position of {data.position||'[Position]'} in {data.department||'[Department]'} at OMNEEL TECH PRIVATE LIMITED. Your proposed start date is {data.day||'[Date]'}.<br/><br/>Compensation and employment terms remain subject to a separate written agreement.<br/><br/>OMNEEL TECH PRIVATE LIMITED</article>
 <button className="p-4 underline" onClick={()=>window.print()}>Print draft</button></div></section>
}
