import {Menu,X} from 'lucide-react'
import {useState,useRef} from 'react'
import {Brand} from './components/Brand'
import {config} from './Controls'
import './home.css'
import Sculpture from './Sculpture'
import Walkthrough from './Walkthrough'
const parts=[['architecture','OMNIX','A shared foundation for code, agents and knowledge.'],['language','OMNIX Language','A programming language for expressing goals, constraints and checks. We plan to open source it.'],['agents','Agents','Specialised agents that can divide work and ask for approval at the right step.'],['os','Operating system','A workspace designed to carry context across applications.']]
export default function Home(){
 const [open,toggle]=useState(false)
 const button=useRef<HTMLButtonElement>(null)
 const [n,pick]=useState(0)
 const items=parts.filter(x=>!config.hidden.includes(x[0]))
 return <div className="oh"><header onKeyDown={e=>{if(e.key==='Escape'){toggle(false);button.current?.focus()}}}><a href="/" aria-label="Company home"><Brand light/></a><nav id="company-nav" aria-label="Company" className={open?'expanded':''} onClick={()=>toggle(false)}>{items.length>0&&<a href="#product">OMNIX</a>}{!config.hidden.includes('scenarios')&&<a href="#workflow">Examples</a>}<a href="#company">Company</a><a href="/community">Community</a>{!config.hidden.includes('roadmap')&&<a href="/explore#roadmap">Roadmap</a>}</nav><a className="loginlink" href="/login">Log in　↗</a><button className="company-toggle" ref={button} aria-controls="company-nav" aria-expanded={open} aria-label={open?'Close navigation':'Open navigation'} onClick={()=>toggle(!open)}>{open?<X/>:<Menu/>}</button></header>
 {config.notice&&<div className="py-4 text-center">{config.notice}</div>}
 <main><div className="lead"><div className="intro"><small>OMNEEL TECH　 /　 INTELLIGENT COMPUTING</small>
 <h1>{config.line1}<br/><em>{config.line2}</em></h1>
 <p>We’re building OMNIX to bring programming, AI agents and knowledge into one computing environment.</p>
 <div className="flex flex-wrap gap-6 items-center"><a className="ice" href="/explore">Explore OMNIX　↗</a>{!config.paused&&<a href="/explore#access">Request early access　→</a>}</div></div>
 <Sculpture mode={parts.indexOf(items[n])<0?0:parts.indexOf(items[n])}/></div>
 {items.length>0&&<div id="product"><div className="switch">{items.map(([id,name],i)=><button key={id} aria-pressed={i===n} onClick={()=>pick(i)}><small>0{i+1}</small>　{name}</button>)}</div><div className="detail" aria-live="polite"><span key={n}>{items[n][2]}</span>　<a href={'/explore#'+items[n][0]}>Read more ↗</a></div></div>}
 {!config.hidden.includes('scenarios')&&<Walkthrough/>}
 <section data-reveal id="company"><small>01　 /　 COMPANY</small><div><h2>Built in India.<br/>Designed for developers.</h2><p>OMNEEL TECH PRIVATE LIMITED is a software company founded by Divyanshu Mittal. We’re building tools that let developers define what success looks like, inspect the steps an agent proposes and decide what runs.</p><a href="/explore">See our approach →</a></div></section>
 <section data-reveal id="event"><small>02　 /　 COMMUNITY</small><div><h2>OMNEEL Community</h2><p>Explore events, find opportunities and read the latest announcements from OMNEEL TECH.</p><a className="ice" href="/community">Visit community　→</a></div></section>
 </main><footer><Brand light/><span>© 2026 OMNEEL TECH PRIVATE LIMITED</span><a href="#">Back to top ↑</a></footer></div>
}
