import {useState,useEffect} from 'react'
import {review} from './Controls'
import {Brand} from './components/Brand'
import Desk from './Desk'
type Person={email:string,role:string,disabled?:boolean,created?:string}
const owner='owner@example.com',samplePassword='OMNIX-preview'
export const local=()=>JSON.parse(sessionStorage.getItem('members')||'[{"email":"employee@example.com","role":"employee"}]')
export const remember=(list:any[])=>sessionStorage.setItem('members',JSON.stringify(list))
async function proof(pass:string,salt:string){
 const enc=new TextEncoder()
 const k=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveBits'])
 return Array.from(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:180000,salt:enc.encode(salt)},k,256))).join('.')
}
export async function api(path:string,method='GET',body?:object){
 const res=await fetch('/api/'+path,{method,headers:{'X-Omneel':'1','Content-Type':'application/json'},body:body&&JSON.stringify(body)})
 if(!res.ok)throw Error(res.status===503?'The workspace is temporarily unavailable. Please retry in a moment.':res.status===429?'Too many attempts. Try again in a minute.':res.status===409?'Account unavailable. Try signing in.':res.status===401?'Check your email and password.':'Unable to complete this action. Please try again.')
 return res.json()
}
export function Members(){
 const [list,update]=useState<Person[]>([]),[message,say]=useState('Loading accounts…'),[q,search]=useState('')
 async function load(){
 try{update(review?local():await api('users'));say('')}catch{say('Cannot load members. Sign in again.')}
 }
 useEffect(()=>{load()},[])
 async function assign(x:Person){
 const role=x.role==='employee'?'member':'employee'
 if(!confirm('Set '+x.email+' to '+role+'? Verify the account holder first. They will need to log in again.'))return
 try{
 if(review)remember(local().map((y:Person)=>y.email===x.email?{...y,role}:y))
 else await api('users?'+new URLSearchParams({email:x.email,role}),'PATCH')
 await load()
 }catch{say('Could not update this role.')}
 }
 async function toggle(x:Person){
 if(!x.disabled&&!confirm('Suspend access for '+x.email+'?'))return
 try{
 if(review)remember(local().map((y:Person)=>y.email===x.email?{...y,disabled:!x.disabled}:y))
 else await api('users?'+new URLSearchParams({email:x.email,disabled:String(!x.disabled)}),'PATCH')
 await load()
 }catch{say('Unable to change account access.')}
 }
 return <section className="control"><h2>Members · {list.length}</h2><input type="text" value={q} onChange={e=>search(e.target.value)} placeholder="Search by email" aria-label="Search members"/>
 {message||(!list.length&&<p>New accounts will appear here.</p>)}
 {list.filter(x=>x.email.includes(q.toLowerCase())).map(x=><div key={x.email} className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-4"><div className="break-all"><b>{x.email}</b><p>{x.disabled?'Suspended':'Active'} · {x.role}</p></div><button className="border px-4 py-2" onClick={()=>assign(x)}>{x.role==='employee'?'Remove employee access':'Grant employee access'}</button><button className="border px-4 py-2" onClick={()=>toggle(x)}>{x.disabled?'Restore access':'Suspend'}</button></div>)}</section>
}
export default function Account(){
 const [reset,recover]=useState(false),[challenge,check]=useState(false),[code,pin]=useState('')
 const [person,enter]=useState<Person|null>(null),[signup,mode]=useState(false),[email,address]=useState(''),[password,pass]=useState(''),[show,reveal]=useState(false),[busy,wait]=useState(true),[error,warn]=useState('')
 const [offline,unavailable]=useState(false)
 useEffect(()=>{
 let active=true
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),10000)
 async function checkSession(){
 try{
 const response=review?null:await fetch('/api/me',{signal:controller.signal})
 if(response?.status===401)return
 if(response&&!response.ok)throw Error()
 const p=response?await response.json():JSON.parse(sessionStorage.getItem('me')||'null')
 if(active&&p?.email)enter(p)
 }catch{if(active)unavailable(true)}finally{clearTimeout(timer);if(active)wait(false)}
 }
 checkSession()
 return ()=>{active=false;controller.abort();clearTimeout(timer)}
 },[])
 async function login(){
 wait(true);warn('')
 try{
 const name=email.trim().toLowerCase()
 let user
 if(review){
 const all=local(),found=all.find((x:Person)=>x.email===name)
 if(signup){
 if(found||name===owner)throw Error('Account unavailable. Try signing in.')
 const salt=crypto.randomUUID()
 remember([...all,{email:name,proof:await proof(password,salt),salt,role:'member'}])
 }else if(name===owner?password!==samplePassword:!found||found.disabled||(name==='employee@example.com'?password!==samplePassword:found.proof!==await proof(password,found.salt)))throw Error('Check your email and password.')
 user={email:name,role:name===owner?'owner':found?.role==='employee'?'employee':'member'}
 sessionStorage.setItem('me',JSON.stringify(user))
 }else {
 user=await api(reset?'reset':signup?'register':'login','POST',{email:name,password,code:challenge?code:undefined})
 if(user.challenge){check(true);return}
 check(false);pin('')
 if(user.reset){recover(false);pass('');warn('Password updated. Sign in with your new password.');return}
 }
 pass('');enter(user)
 }catch(e){warn(challenge?'Unable to verify the code. Check it or restart after one minute.':(e as Error).message)}finally{wait(false)}
 }
 async function logout(){
 try{if(review)sessionStorage.removeItem('me');else await api('logout','POST');location.replace('/login/')}catch{alert('Sign out failed. Please reconnect and try again.')}
 }
 if(person&&['owner','employee'].includes(person.role))return <Desk logout={logout} user={person}/>
 if(person)return <main className="member"><section><div className="mb-8"><Brand light full/></div><h1>Welcome to OMNIX</h1><p>{person.email}</p><p>Your account is ready. An administrator can grant employee access after onboarding.</p><a href="/">Company website</a><button onClick={logout}>Sign out</button></section></main>
 return <main className="login">
 <aside><a href="/" className="word"><Brand light/></a>
 <svg aria-hidden="true" viewBox="-300 -300 600 600" className="orbit">{Array.from({length:88},(_,i)=><ellipse key={i} cx={75*Math.cos(i*Math.PI/44)} cy={75*Math.sin(i*Math.PI/44)} rx="187" ry="91" transform={'rotate('+i*360/88+')'} stroke="white" strokeOpacity=".57" fill="none" strokeWidth=".88"/>)}</svg><div className="mono">OMNIX &nbsp; / &nbsp; WORKSPACE</div></aside>
 <section>{offline?<div className="max-w-md"><div className="mono">OMNIX workspace</div><h1>Sign-in is temporarily unavailable</h1><p role="status">We couldn’t reach the account service. Try again or return to the company website.</p><button className="enter" onClick={()=>location.reload()}>Try again</button><a className="back" href="/">Back to company website</a></div>:<form onSubmit={e=>{e.preventDefault();login()}}>
 <div className="mono">OMNIX workspace</div><h1>{challenge?'Check your email':reset?'Reset password':signup?'Create account':'Welcome back'}</h1>
 <p>{challenge?'If eligible, you will receive an eight-digit code at '+email+'. It expires in ten minutes.':reset?'Enter your email and choose a new password.':signup?'Join the OMNIX workspace.':'Log in to your OMNIX account.'}</p>
 {challenge?<div className="entry"><input aria-label="Email code" required autoFocus inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{8}" placeholder="Eight-digit code" maxLength={8} value={code} onChange={e=>pin(e.target.value)}/></div>:<><label htmlFor="email">Email address</label><div className="entry"><input id="email" required type="email" autoComplete="username" placeholder="you@example.com" value={email} onChange={e=>address(e.target.value)}/></div>
 <label htmlFor="password">{reset?'New password':'Password'}</label><div className="entry"><input id="password" required minLength={12} maxLength={256} type={show?'text':'password'} autoComplete={signup||reset?'new-password':'current-password'} placeholder="At least 12 characters" value={password} onChange={e=>pass(e.target.value)}/><button type="button" onClick={()=>reveal(!show)}>{show?'Hide':'Show'}</button></div></>}
 {error&&<p role="alert">{error}</p>}<button disabled={busy} className="enter">{busy?'Please wait…':challenge?'Verify code':reset?'Request code':signup?'Create account':'Log in'}</button>
 {!review&&!signup&&<button type="button" disabled={busy} onClick={()=>{recover(!challenge&&!reset);check(false);pin('');pass('');warn('');reveal(false)}}>{challenge||reset?'Back to login':'Forgot password?'}</button>}
 {!reset&&<div className="text-center">{signup?'Already registered?':'New to OMNIX?'} <button type="button" className="font-semibold text-cobalt-500" disabled={busy} onClick={()=>{check(false);pin('');mode(!signup);pass('');warn('');reveal(false)}}>{signup?'Log in':'Create account'}</button></div>}
 {review&&<div className="demo mt-6">Demo only. Use fictional details. Accounts last in this tab.{!signup&&<button type="button" className="block mt-2 font-semibold underline" onClick={()=>{address(owner);pass(samplePassword);warn('')}}>Fill sample account</button>}{!signup&&<button type="button" className="block mt-2 font-semibold underline" onClick={()=>{address('employee@example.com');pass(samplePassword);warn('')}}>Fill employee sample</button>}</div>}
 <a href="/" className="back">Back to company website</a></form>}</section></main>
}
