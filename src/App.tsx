import Community from "./Community"
import {useEffect} from 'react'
import Home from "./Home"
import {Brand} from "./components/Brand"
import {config} from "./Controls"
import { Ambient } from "./components/Ambient";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Architecture from "./components/Architecture";
import Language from "./components/Language";
import OS from "./components/OS";
import Agents from "./components/Agents";
import Intent from "./components/Intent";
import Scenarios from "./components/Scenarios";
import Vision from "./components/Vision";
import Roadmap from "./components/Roadmap";
import Access from "./components/Access";
import Footer from "./components/Footer";
import { useRevealObserver } from "./lib/hooks";

export default function App({page}: {page: "home" | "tour" | "community"}) {
  useRevealObserver();
  useEffect(()=>{if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()},[])

  if(config.maintenance)return <main className="min-h-screen bg-soot-950 p-12 text-white"><Brand light/><h1 className="my-10 text-4xl">We’re updating our website.</h1><p>Please check back soon.</p><a href="/login/" className="mt-10 inline-block underline">Log in</a></main>
  if(page==="community")return <Community/>
  if(page==="home")return <Home/>
  return (
    <div className="relative min-h-screen w-full max-w-full overflow-x-hidden bg-ivory-100">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Ambient />
      <Nav />
      <main id="main-content" tabIndex={-1} className="relative z-10 w-full max-w-full overflow-x-hidden">
        <Hero />
        {!config.hidden.includes("architecture")&&<Architecture />}
        {!config.hidden.includes("language")&&<Language />}
        {!config.hidden.includes("os")&&<OS />}
        {!config.hidden.includes("agents")&&<Agents />}
        {!config.hidden.includes("intent")&&<Intent />}
        {!config.hidden.includes("scenarios")&&<Scenarios />}
        {!config.hidden.includes("vision")&&<Vision />}
        {!config.hidden.includes("roadmap")&&<Roadmap />}
        {config.paused?<section className="p-12 text-center text-xl" id="access">Early access requests are currently paused.</section>:<Access />}
      </main>
      <Footer />
    </div>
  );
}
