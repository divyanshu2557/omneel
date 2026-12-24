import {dateKey} from './sample'
import {useState} from 'react'
const templates=[
 ['Introduction','Hi {contact},\n\nWould {company} like to partner with OMNEEL TECH PRIVATE LIMITED for {event}? We’d love to discuss what you can offer participants and how we can recognise your support.\n\nCould we schedule a short call?'],
 ['Follow-up','Hi {contact},\n\nI’m following up on our invitation to {event}. Would it help if I sent a brief overview of the sponsorship options for {company}?'],
 ['Confirmation','Hi {contact},\n\nThank you for supporting {event} with {contribution}. Could you confirm the redemption terms and share the approved {company} logo and LinkedIn handle for our announcement?']]
export default function Sponsors({rows,edit,custom}:any){
 const [id,choose]=useState(''),[index,pick]=useState(0),[msg,say]=useState('')
 const today=dateKey()
 const due=rows.filter((x:any)=>x.fields['Next follow-up']?x.fields['Next follow-up']<=today:x.status==='Follow-up needed')
 .sort((a:any,b:any)=>(a.fields['Next follow-up']||'9999').localeCompare(b.fields['Next follow-up']||'9999'))
 const s=rows.find((x:any)=>x.id===id)||rows[0]
 const choices=[...templates,...custom.map((x:any)=>[x.title,x.notes])]
 const draft=(choices[index]||templates[0])[1].replaceAll('{contact}',s?.fields.Contact||'[Contact]').replaceAll('{company}',s?.title||'[Company]').replaceAll('{event}',s?.fields.Event||'OMNIX Hackathon').replaceAll('{contribution}',s?.fields.Contribution||'[Contribution]')
 return <section className="box mb-5"><h2>Follow-ups due · {due.length}</h2>
 {due.length?due.map((x:any)=><button className="record" key={x.id} onClick={()=>edit(x)}><b>{x.title}</b><span className="grow">{x.fields.Contact}</span><span className="badge amber">{x.fields['Next follow-up']===today?'Today':x.fields['Next follow-up']||'No date'}</span></button>):<p>No follow-ups due in this view.</p>}
 <details className="mt-5" open><summary className="cursor-pointer font-semibold">Compare benefits and publicity</summary><div className="overflow-auto"><table className="w-full text-left text-sm"><thead><tr>{['Sponsor','Status','Contribution','Benefits promised','Poster','LinkedIn post','Next follow-up'].map(k=><th className="p-3" key={k}>{k}</th>)}</tr></thead><tbody>{rows.map((x:any)=><tr className="border-t border-gray-500/25" key={x.id}><td className="p-3"><button className="underline" onClick={()=>edit(x)}>{x.title}</button>{/^https:\/\//i.test(x.fields['Logo URL']||'')&&<a className="block text-xs underline" target="_blank" rel="noreferrer" href={x.fields['Logo URL']}>Logo ↗</a>}</td>{[x.status,...['Contribution','Benefits promised','Poster','LinkedIn post','Next follow-up'].map(k=>x.fields[k])].map((v,i)=><td className="p-3 min-w-28" key={i}>{v||'—'}</td>)}</tr>)}</tbody></table></div></details>
 <details className="mt-5"><summary className="cursor-pointer font-semibold">Prepare outreach</summary><div className="toolbar"><select aria-label="Sponsor" value={s?.id||''} onChange={e=>choose(e.target.value)}>{rows.map((x:any)=><option key={x.id} value={x.id}>{x.title}</option>)}</select><select aria-label="Template" onChange={e=>pick(+e.target.value)}>{choices.map(([t],i)=><option key={i} value={i}>{t}</option>)}</select></div>
 <textarea key={draft} id="outreach" className="w-full p-4" rows={7} defaultValue={draft}/><button className="outline" onClick={async()=>{try{await navigator.clipboard.writeText((document.getElementById('outreach') as HTMLTextAreaElement).value);say('Copied')}catch{say('Select and copy the text above.')}}}>Copy message</button> {msg}<p>Save reusable text in Outreach templates under Notes. Use {'{company}, {contact}, {event} and {contribution}'}.</p></details></section>
}
