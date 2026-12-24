import {setup,review,config} from "./Controls";
import {Component,StrictMode,lazy,Suspense,useEffect,type ComponentType,type ReactNode} from "react";
import {createRoot} from "react-dom/client";
import {Brand} from "./components/Brand";
import {resolvePage} from "./route";
import {useRevealObserver} from "./lib/hooks";
import "./index.css";

if(location.pathname==='/index.html')history.replaceState(history.state,'','/'+location.search+location.hash)
const page=resolvePage(location.pathname,location.hash)
const routes={
 verify:{title:'Verify employee | OMNEEL TECH',load:()=>import('./Badge')},
 home:{title:'OMNEEL TECH PRIVATE LIMITED | OMNIX',load:()=>import('./App')},
 tour:{title:'Explore OMNIX | OMNEEL TECH',load:()=>import('./App')},
 community:{title:'Community | OMNEEL TECH',load:()=>import('./Community')},
 account:{title:'Account | OMNEEL TECH',load:()=>import('./Account')}
}
const legacy:Record<string,string>={'#product':'#architecture','#workflow':'#scenarios','#event':'/community#events'}
if(page==='home'&&legacy[location.hash]){
 if(location.hash==='#event')location.replace('/community'+location.search+'#events')
 else history.replaceState(history.state,'',location.pathname+location.search+legacy[location.hash])
}
document.title=routes[page].title
if(page==='account'||page==='verify'){
 const robots=document.createElement('meta')
 robots.name='robots';robots.content='noindex, nofollow';document.head.append(robots)
}
const Page=lazy(async()=>{
 const [module]=await Promise.all([routes[page].load(),page!=='account'&&page!=='verify'||review?setup():null])
 return {default:()=> <Screen Route={module.default}/>}
})
class Recovery extends Component<{children:ReactNode}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){
  if(!this.state.failed)return this.props.children
  return <main className="min-h-screen bg-soot-950 p-10 text-white"><Brand light/><h1 className="my-8 text-3xl">This page couldn’t load.</h1>
   <button className="underline" onClick={()=>location.reload()}>Try again</button>　<a href="/">Company home</a></main>
 }
}
function Content({Route}:{Route:ComponentType}){
 useRevealObserver()
 useEffect(()=>{
  if(page!=='community'&&location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
 },[])
 return <Route/>
}
function Screen({Route}:{Route:ComponentType}){
 if(page!=='account'&&config.maintenance)return <main className="min-h-screen bg-soot-950 p-12 text-white"><Brand light/><h1 className="my-10 text-4xl">We’re updating our website.</h1><a href="/login">Log in</a></main>
 return <Content Route={Route}/>
}
createRoot(document.getElementById('root')!).render(<StrictMode><Recovery><Suspense fallback={<div role="status" className="min-h-screen grid place-items-center bg-soot-950 text-white"><Brand light/></div>}><Page/></Suspense></Recovery></StrictMode>)
