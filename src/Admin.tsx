import {Brand} from "./components/Brand"
import {Controls} from "./Controls"
import {Members} from "./Account"
import {useState,useEffect} from 'react'
export const demo=import.meta.env.MODE==='review'||import.meta.env.DEV
type RequestRow={_id:string,name:string,email:string,role:string,goal:string,status:string,created:string}
const stages=['New','Reviewing','Approved','Declined']
export function samples():RequestRow[]{return JSON.parse(sessionStorage.getItem('sample')||'null')||['Anya Shah','Dev Kumar','Leena Roy'].map((name,i)=>({_id:String(i),name,email:'sample'+i+'@example.com',role:['Engineering','Research','Product'][i],goal:['Review changes to our API before deployment.','Organise notes from our research team.','Draft a weekly summary of customer feedback.'][i],created:new Date().toISOString(),status:stages[i]}))}
export default function Admin({logout,email}:{logout:()=>void,email:string}){
 const [tab,choose]=useState("Requests")
 useEffect(()=>{sync(0)},[])
 const [rows,set]=useState<RequestRow[]|null>(null),[error,warn]=useState(''),[q,query]=useState(''),[page,number]=useState(0),[busy,wait]=useState(false)
 async function sync(p:number,id='',status=''){
  wait(true);warn('')
  try{
   if(demo){const next=samples().filter(x=>status!=="Delete"||x._id!==id).map(x=>x._id===id?{...x,status}:x);sessionStorage.setItem('sample',JSON.stringify(next));set(next);return}
   const headers={'X-Omneel':'1'}
   if(id&&!(await fetch('/api/admin?'+new URLSearchParams({id,status}),{method:status==='Delete'?'DELETE':'PATCH',headers})).ok)throw Error()
   const r=await fetch('/api/admin?page='+p,{headers})
   if(!r.ok)throw Error()
   const list=await r.json()
   if(!Array.isArray(list))throw Error()
   set(list);number(p)
  }catch{warn('Could not access the inbox. Sign in again or check the server connection.')}finally{wait(false)}
 }
 if(!rows)return <main className="p-12">{error||'Loading dashboard…'} <button onClick={logout}>Sign out</button></main>
 return <section className="inbox">
 {error&&<p role="alert">{error}</p>}
  <div className="counts">{stages.map((s,i)=><button key={s} onClick={()=>{choose('Requests');query(s)}}><span>{s}</span><b>{rows.filter(x=>x.status===s).length}</b></button>)}</div>
 <div className="mb-6 flex flex-wrap gap-5"><input className="grow border bg-white p-3" type="search" aria-label="Search this page" placeholder="Search this page by name, email, role or status" value={q} onChange={e=>query(e.target.value)}/><button disabled={busy} onClick={()=>sync(page)}>Refresh</button><button onClick={()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}));a.download='requests-page-'+(page+1)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}}>Export page</button></div>
 {rows.filter(x=>Object.values(x).join(' ').toLowerCase().includes(q.toLowerCase())).map(x=><article key={x._id} className="mb-3 flex flex-wrap items-start justify-between gap-4 border border-black/15 bg-white p-6"><div className="min-w-0 max-w-xl break-words"><h2 className="text-xl font-semibold">{x.name}</h2><p className="my-2 text-sm">{x.email} · {x.role} · {new Date(x.created).toLocaleDateString()}</p><p>{x.goal||'No goal provided'}</p></div><select disabled={busy} className="border p-3 text-cobalt-500" aria-label={'Review '+x.name} value={x.status} onChange={e=>sync(page,x._id,e.target.value)}>{stages.map(s=><option key={s}>{s}</option>)}</select><button disabled={busy} className="text-red-700" onClick={()=>{if(confirm('Permanently delete the request from '+x.name+'?'))sync(page,x._id,'Delete')}}>Delete</button></article>)}
 {!rows.length&&<p>No requests on this page.</p>}<div className="flex justify-between py-5"><button disabled={!page||busy} onClick={()=>sync(page-1)}>Previous</button>Page {page+1}<button disabled={rows.length<50||busy} onClick={()=>sync(page+1)}>Next</button></div>
 </section>
}
