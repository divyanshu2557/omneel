import {demo,samples} from "../Admin";
import { useRef, useState } from "react";

const ROLES = ["Engineering", "Operations", "Finance", "Product", "Founder / Exec", "Research"];

export default function Access() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(ROLES[0]);
  const [goal, setGoal] = useState("");
  const [sending,busy]=useState(false)
  const [sent,done]=useState(false)
  async function submit(){
    busy(true)
    try{
      if(demo){sessionStorage.setItem("sample",JSON.stringify([{name,email,role,goal,status:"New",created:new Date().toISOString(),_id:crypto.randomUUID()},...samples()]));done(true);setStatus("Saved to the demo requests inbox.");return}
      const r=await fetch('/api/requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,email,role,goal})})
      if(r.status!==201||!(await r.json()).saved)throw Error()
      done(true);setStatus('Request received. Our team will review it.')
    }catch{setStatus('Submission could not be confirmed. Save a copy of your draft and try again later.')}
    finally{busy(false)}
  }
  const [prepared, setPrepared] = useState(false);
  const [status, setStatus] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const draft = `Omneel Tech — early access request\n\nName: ${name.trim()}\nEmail: ${email.trim()}\nRole: ${role}\n\nFirst intent:\n${goal.trim() || "To be discussed"}`;

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft);
      setStatus("Draft copied. It has not been sent to Omneel.");
    } catch {
      setStatus("Copy is unavailable. Select the draft text below or download it instead.");
    }
  }

  function downloadDraft() {
    const url = URL.createObjectURL(new Blob([draft], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "omneel-access-request.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("Draft download started. It has not been sent to Omneel.");
  }

  return (
    <section id="access" aria-labelledby="access-title" className="relative scroll-mt-20 border-t border-soot-950/12 py-16 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-8">
        <div className="panel-ink relative overflow-hidden">
          <div aria-hidden className="grid-fine pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-2 lg:gap-16 lg:p-16">
            <div>
              <p className="label text-brass-400">Build around your intent</p>
              <h2 id="access-title" className="display-soft mt-6 text-[clamp(2rem,4.5vw,4rem)] text-mist-50">
                Bring us one goal<br /><span className="text-cobalt-300">you can't automate today.</span>
              </h2>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-mist-300">Start with the outcome. Describe the work, the applications involved, and where you need a human to stay in control.</p>
              <ul className="mt-8 divide-y divide-white/15 border-y border-white/15 text-base text-mist-100">
                <li className="py-5">What should a successful outcome look like?</li>
                <li className="py-5">Which tools and information does it depend on?</li>
                <li className="py-5">What needs your review before it happens?</li>
              </ul>
              <p className="mt-8 text-sm leading-relaxed text-mist-300">{demo?'Use fictional details. Requests stay in this tab.':'We use submitted details to review your request and contact you about OMNIX. Please leave out confidential information.'}</p>
            </div>
            <div className="border border-white/20 bg-soot-950/70 p-5 sm:p-8">
              <h3 ref={heading} tabIndex={-1} className="display-soft text-2xl text-mist-50">{sent ? "Request received" : prepared ? "Your request draft" : "Prepare an access request"}</h3>
              {sent ? <p className="mt-5 text-white">Thank you for your interest in OMNIX.</p> : prepared ? (
                <div className="mt-6">
                  <label htmlFor="request-draft" className="mb-2 block text-sm text-mist-300">Review and save your draft</label>
                  <textarea id="request-draft" readOnly value={draft} rows={11} className="access-input resize-y" />
                  <div className="mt-5 flex flex-wrap gap-3">
                    {<button disabled={sending} type="button" className="btn-cobalt px-5 py-3" onClick={submit}>{sending?'Submitting…':'Submit request'}</button>}
                    <button type="button" onClick={copyDraft} className="btn-cobalt px-5 py-3">Copy draft</button>
                    <button type="button" onClick={downloadDraft} className="btn-ghost-ink px-5 py-3">Download .txt</button>
                  </div>
                  <button disabled={sending} type="button" className="mt-6 min-h-11 text-sm text-cobalt-300 underline underline-offset-4" onClick={() => {
                    setPrepared(false);
                    setStatus("");
                    requestAnimationFrame(() => nameInput.current?.focus());
                  }}>Edit your request</button>
                </div>
              ) : (
                <form className="mt-6 space-y-5" onSubmit={(event) => {
                  event.preventDefault();
                  setPrepared(true);
                  setStatus("Draft prepared on this device. Nothing has been submitted.");
                  requestAnimationFrame(() => heading.current?.focus());
                }}>
                  <div>
                    <label htmlFor="name" className="mb-2 block text-sm text-mist-100">Name</label>
                    <input ref={nameInput} id="name" name="name" autoComplete="name" required pattern=".*\S.*" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className="access-input" />
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm text-mist-100">Work email</label>
                    <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} className="access-input" />
                  </div>
                  <fieldset>
                    <legend className="mb-2 text-sm text-mist-100">Your role</legend>
                    <div className="flex flex-wrap gap-2">
                      {ROLES.map((item) => <label key={item} className="role-option">
                        <input type="radio" name="role" value={item} checked={role === item} onChange={() => setRole(item)} />
                        <span>{item}</span>
                      </label>)}
                    </div>
                  </fieldset>
                  <div>
                    <label htmlFor="goal" className="mb-2 block text-sm text-mist-100">Your first intent <span className="text-mist-300">(optional)</span></label>
                    <textarea id="goal" name="goal" rows={4} maxLength={4000} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Reconcile month-end across three ledgers and draft the variance memo for my review." className="access-input resize-y" />
                  </div>
                  <button type="submit" className="btn-cobalt min-h-12 w-full px-5 py-3 font-medium">Review request</button>
                  <p className="text-sm leading-relaxed text-mist-300">Review your details before sharing. Reloading clears the draft.</p>
                </form>
              )}
              <p role="status" className="mt-4 text-sm leading-relaxed text-pine-300">{status}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
