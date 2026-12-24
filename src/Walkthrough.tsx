import {useState} from 'react'
const examples=[
 ['Engineering','Review a release','Check the changes since the last release. Flag anything that could break an integration.','Compare the API definitions, inspect failing checks and draft release notes.','One endpoint changed its response format. Ask the API owner to confirm compatibility before publishing.'],
 ['Hackathon','Prepare a sponsor update','Find confirmed partners still waiting for a thank-you post.','Match the sponsor list against publishing dates and logo permissions.','Two drafts are ready to review. Hold the third until the sponsor approves its logo.'],
 ['Research','Compare experiments','Which experiment improved accuracy without increasing latency?','Compare runs with the same test set and hardware. Exclude incomplete results.','Run B meets both conditions. Review the evaluation data before choosing a model.']
]
export default function Walkthrough(){
 const [i,select]=useState(0)
 const item=examples[i]
 return <section className="walk" data-reveal id="workflow"><div><small>OMNIX　 /　 INTERACTIVE EXAMPLE</small><h2>From a request<br/>to a decision.</h2>
 <p>Choose a scenario to see how we envision OMNIX working. These examples use sample data.</p>
 <div className="cases">{examples.map(([name],j)=><button key={name} aria-pressed={i===j} onClick={()=>select(j)}>{name}</button>)}</div></div>
 <article aria-live="polite"><h3>{item[1]}</h3><ol key={i}>{['Your request','Proposed steps','Your review'].map((s,j)=><li key={s}><small>{s}</small><p>{item[j+2]}</p></li>)}</ol></article></section>
}
