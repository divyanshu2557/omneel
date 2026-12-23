import {useState} from 'react'
import {Brand} from './components/Brand'
import {config} from './Controls'
import './home.css'
function Shape({n}:{n:number}){
 return <svg viewBox="-330 -330 660 660" className="weave" aria-hidden="true">
 <defs><linearGradient id="blue" x2="90%" y2="65%"><stop stopColor="#c8fbff"/><stop offset=".43" stopColor="#548aff"/><stop offset=".72" stopColor="#283cf3"/><stop offset="1" stopColor="#afaaff"/></linearGradient></defs>
 <g transform="rotate(-28)" fill="none" stroke="url(#blue)" strokeWidth=".96">{Array.from({length:176},(_,i)=>{
 const a=i*Math.PI/88,r=157+32*Math.sin((n+2)*a)
 return <ellipse key={i} cx={r*Math.cos(a)} cy={r*.76*Math.sin(a)} rx={115+16*Math.cos(a*3)} ry={52+33*Math.cos(a*2)} transform={'rotate('+(i*360/176+48*Math.sin(a*(n+2)))+' '+r*Math.cos(a)+' '+r*.76*Math.sin(a)+')'}/>
 })}</g></svg>
}
const parts=[['architecture','OMNIX','A shared foundation for code, agents and knowledge.'],['language','OMNIX Language','A programming language for expressing goals, constraints and checks. We plan to open source it.'],['agents','Agents','Specialised agents that can divide work and ask for approval at the right step.'],['os','Operating system','A workspace designed to carry context across applications.']]
export default function Home(){
 const [n,pick]=useState(0)
 const items=parts.filter(x=>!config.hidden.includes(x[0]))
 return <div className="oh"><header><Brand light/><nav>{items.length>0&&<a href="#product">OMNIX</a>}<a href="#company">Company</a><a href="#event">Hackathon</a>{!config.hidden.includes('roadmap')&&<a href="/explore/#roadmap">Roadmap</a>}</nav><a className="loginlink" href="/login/">Log in　↗</a></header>
 {config.notice&&<div className="py-4 text-center">{config.notice}</div>}
 <main><div className="lead"><div><small>OMNEEL TECH　 /　 INTELLIGENT COMPUTING</small>
 <h1>{config.line1}<br/><em>{config.line2}</em></h1>
 <p>We’re building OMNIX to bring programming, AI agents and knowledge into one computing environment.</p>
 <div className="flex flex-wrap gap-6 items-center"><a className="ice" href="/explore/">Explore OMNIX　↗</a>{!config.paused&&<a href="/explore/#access">Request early access　→</a>}</div></div>
 <Shape n={n}/></div>
 {items.length>0&&<div id="product"><div className="switch">{items.map(([id,name],i)=><button key={id} aria-pressed={i===n} onClick={()=>pick(i)}><small>0{i+1}</small>　{name}</button>)}</div><div className="detail" aria-live="polite">{items[n][2]}　<a href={'/explore/#'+items[n][0]}>Read more ↗</a></div></div>}
 <section id="company"><small>01　 /　 COMPANY</small><div><h2>Built in India.<br/>Designed for developers.</h2><p>OMNEEL TECH PRIVATE LIMITED is a software company founded by Divyanshu Mittal. Our work starts with a question. How can a developer tell a computer what success looks like and still control each decision?</p><a href="/explore/">See our approach →</a></div></section>
 <section id="event"><small>02　 /　 COMMUNITY</small><div><h2>OMNIX Hackathon</h2><p>Meet fellow builders, test an idea and turn it into a working prototype. Find the full brief, dates and participation details on Unstop.</p><a className="ice" href="https://unstop.com/o/jbhINVT">View hackathon　↗</a></div></section>
 </main><footer><Brand light/><span>© 2026 OMNEEL TECH PRIVATE LIMITED</span><a href="#">Back to top ↑</a></footer></div>
}
