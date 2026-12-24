import {strict as assert} from 'node:assert'
import {change,visible,modules} from './workspace.mjs'
const admin={role:'owner',email:'owner@example.com'},e={role:'employee',email:'one@example.com'},other={...e,email:'two@example.com'},member={role:'member',email:e.email}
for(const [kind,m] of Object.entries(modules)){
 const x=change({kind,title:'Example',email:e.email,status:m.status[0],amount:20},null,admin)
 assert(visible(x,admin));assert(!visible(x,member))
 if(m.access==='private')assert(!visible(x,e))
 if(['request','assigned','task','clock'].includes(m.access))assert(!visible(x,other))
 assert.throws(()=>change(x,x,member))
}
const leave=change({kind:'Leave',title:'Personal',status:'Approved',email:other.email},null,e)
assert.equal(leave.status,'Pending');assert.equal(leave.email,e.email)
assert.throws(()=>change({...leave,status:'Approved'},leave,e))
assert.throws(()=>change({...leave,kind:'Tasks'},leave,e))
const task=change({kind:'Tasks',title:'Assigned',email:e.email,status:'To do'},null,admin)
const result=change({...task,title:'Renamed',email:other.email,status:'Review'},task,e)
assert.equal(result.title,task.title);assert.equal(result.email,e.email);assert.equal(result.status,'Review')
assert.throws(()=>change(task,task,other))
const reply=change({...leave,status:'Approved'},leave,admin)
assert.equal(reply.history.length,2)
console.log('Passed role, assignment, workflow and history checks across '+Object.keys(modules).length+' modules')

import {onboarding} from './hire.mjs'
{
 const profile={email:'test@example.com',day:'2026-12-25',name:'Test',position:'Developer',department:'Engineering',employeeId:'OT-1',accepted:true}
 const actor={role:'owner',email:'boss@example.com'}
 const created=onboarding(profile,actor)
 if(created.length!==5||created.slice(1).some(x=>x.kind!=='Tasks'||x.email!==profile.email))throw Error('Missing assignments')
 for(const [v,user] of [[profile,{role:'member'}],[{...profile,accepted:false},actor]]){
 let refused=false
 try{onboarding(v,user)}catch{refused=true}
 if(!refused)throw Error('Invalid hire')
 }
 console.log('Onboarding profile, assignment and permission checks passed')
}

{
 const actor={role:'owner',email:'owner@example.com'}
 const fields={Contact:'Example','Next follow-up':'2026-12-25',Contribution:'Credits',Poster:'Draft','LinkedIn post':'Approved'}
 const initial=change({kind:'Sponsors',title:'Example Studio',status:'Interested',fields},null,actor)
 const saved=change({...initial,fields:{...initial.fields,Poster:'Published'}},initial,actor)
 for(const [k,v] of Object.entries({...fields,Poster:'Published'}))if(saved.fields[k]!==v)throw Error('Lost sponsor field '+k)
 console.log('Sponsor field updates and retention passed')
}

import {publicListings,initialEvent} from './workspace.mjs'
const pr={...e,pr:true}
const starter=initialEvent()
assert(visible(starter,pr)&&!visible(starter,e))
const closed=change({...starter,status:'Closed'},starter,pr)
assert.deepEqual(publicListings([closed]),[])
const post=change({kind:'Community updates',status:'Review',title:'News',notes:'Hello'},null,pr)
assert.deepEqual(publicListings([closed,post]),[])
const published=change({...post,status:'Published'},post,admin)
assert.deepEqual(Object.keys(publicListings([closed,published])[0]).sort(),['day','fields','id','kind','notes','title'])
assert.throws(()=>change({...post,fields:{'Read more URL':'javascript:alert(1)'}},post,pr))
assert.throws(()=>change({...post,kind:'Payroll'},post,pr))
assert.throws(()=>change({...starter,status:'Published'},starter,e))
console.log('Community moderation and public projection passed')
import {needsReview,staffRights} from './workspace.mjs'
assert(needsReview(post))
assert(!needsReview(published))
assert(!needsReview({...post,archived:true}))
const profileRecord=change({kind:'Employees',email:e.email,status:'Active',title:'PR lead',fields:{Department:'PR','Outreach access':'Granted'}},null,admin)
assert(staffRights([profileRecord],e.email).outreach)
assert(!staffRights([profileRecord,profileRecord],e.email).pr)
assert(!staffRights([change({...profileRecord,email:other.email},profileRecord,admin)],other.email).outreach)
assert.throws(()=>change({...profileRecord,fields:{Department:'PR'}},profileRecord,e))
import {savedListings} from './listings.mjs'
const account={email:e.email,savedIds:[]}
let available=[published,closed]
const store={work:{find:()=>({toArray:()=>available})},users:{updateOne:(q,patch)=>{
 assert.equal(q.email,e.email)
 if(patch.$addToSet)account.savedIds.push(patch.$addToSet.savedIds)
 if(patch.$pull)account.savedIds=account.savedIds.filter(x=>x!==patch.$pull.savedIds)
 return {matchedCount:1}
}}}
const bookmark=(method,id='')=>savedListings(store,account,{method,url:'/api/saved?id='+id},(code,data)=>({code,data}))
assert.equal((await bookmark('PUT',closed.id)).code,404)
assert.equal((await bookmark('PUT',published.id)).code,200)
assert.equal((await bookmark('GET')).data[0].title,published.title)
available=[post,closed]
assert.deepEqual((await bookmark('GET')).data,[])
await bookmark('DELETE',published.id)
assert.deepEqual(account.savedIds,[])
console.log('Approval routing, employee grants and saved listing visibility passed')
