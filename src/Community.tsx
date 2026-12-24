import {useState} from 'react'
import {Brand} from './components/Brand'
import Sculpture from './Sculpture'
import {config} from './Controls'
import {ArrowUpRight,Copy,Check} from 'lucide-react'

const eventUrl='https://unstop.com/o/jbhINVT'
export default function Community(){
 const [status,setStatus]=useState('')
 async function copy(){
  try{
   await navigator.clipboard.writeText(eventUrl)
   setStatus('Copied')
  }catch{setStatus('Manual')}
 }
 return <div className="oh community">
  <header>
   <a href="/" aria-label="OMNEEL TECH home"><Brand light/></a>
   <a className="loginlink" href="/login">Log in　↗</a>
  </header>
  <main>
   <div className="lead">
    <div className="intro">
     <a href="/" className="text-blue-200">← Company home</a>
     <h1>OMNEEL<br/><em>Community</em></h1>
     <p>Find a project, bring a teammate and build a prototype at the OMNIX Hackathon.</p>
     <div className="flex flex-wrap gap-5 items-center">
      <a className="ice" href={eventUrl}>View hackathon on Unstop <ArrowUpRight className="inline ml-1" size={18}/></a>
      <button className="flex gap-2 items-center min-h-11" onClick={copy} aria-live="polite">{status==='Copied'?<><Check size={17}/>Link copied</>:<><Copy size={17}/>Copy invite link</>}</button>
     </div>
     {status==='Manual'&&<label className="block mt-4">Copy this event link<input className="block p-3 border rounded-lg my-2 w-full" readOnly value={eventUrl} onFocus={e=>e.target.select()}/></label>}
    </div>
    <Sculpture mode={2}/>
   </div>
   <section id="participate"><small>01　 /　 GET INVOLVED</small>
    <div><h2>OMNIX Hackathon</h2>
     <p>Check the event brief, eligibility, team size and submission dates on Unstop. Use the invite link above to share the same listing with your team.</p>
     <a href={eventUrl}>Open event details ↗</a>
    </div>
   </section>
   <section><small>02　 /　 OMNIX</small><div><h2>Explore the technology</h2>
    <p>Get to know the language, agents and operating system behind OMNIX.</p>
    <div className="flex flex-wrap gap-6"><a href="/explore">Take the product tour →</a>{!config.paused&&<a href="/explore#access">Request early access →</a>}</div>
   </div></section>
  </main>
  <footer><a href="/">← Company home</a><span>© 2026 OMNEEL TECH PRIVATE LIMITED</span></footer>
 </div>
}
