import assert from 'node:assert/strict'
import {Readable} from 'node:stream'
import {teamService} from './teams.mjs'
import {change,initialEvent} from './workspace.mjs'

const owner={role:'owner',email:'owner@example.org'},pr={role:'employee',pr:true,email:'press@example.org'}
const member=n=>({role:'member',email:'person'+n+'@example.org'})
const captain=member(1),friend=member(2),other=member(3)
let record=change({kind:'Community events',title:'Test challenge',status:'Published',notes:'Build something.',fields:{'Event phase':'Registration','Team limit':'2'}},null,pr)
const phase=(value,actor=owner)=>change({...record,fields:{...record.fields,'Event phase':value}},record,actor)
assert.throws(()=>phase('Results',pr))
assert.throws(()=>phase('Unknown'))
assert.throws(()=>change({...initialEvent(),fields:{'Event phase':'Registration','Registration URL':'https://example.org'}},null,pr))
const entries=[]
const matches=(x,q)=>Object.entries(q).every(([k,v])=>k==='members'?x.members.includes(v):x[k]===v)
const store={
 createIndex(){},
 findOne:q=>entries.find(x=>matches(x,q)),
 find:q=>({sort(){return this},skip(){return this},limit(){return this},toArray:()=>entries.filter(x=>matches(x,q))}),
 insertOne(x){
  if(entries.some(t=>t.event===x.event&&t.members.includes(x.leader)))throw Object.assign(Error(),{code:11000})
  entries.push(x)
 },
 replaceOne(q,x){
  const i=entries.findIndex(row=>matches(row,q))
  if(i===-1)return {matchedCount:0}
  entries[i]=x
  return {matchedCount:1}
 },
 deleteOne(q){const i=entries.findIndex(row=>matches(row,q));if(i<0)return {deletedCount:0};entries.splice(i,1);return {deletedCount:1}}
}
const service=teamService({collection:()=>store},{findOne:()=>record,find:()=>({toArray:()=>[record]})},async()=>true)
async function run(actor,body,manage=false){
 const req=Readable.from(body?[Buffer.from(JSON.stringify({event:record.id,...body}))]:[])
 req.url='/api/teams?event='+record.id+(manage?'&manage=1':'')
 req.method=body?'POST':'GET'
 const result=await service(req,(code,data)=>({code,data}),actor)
 return body||result.code!==200?result.code:result.data.items
}
const create={action:'create',name:'Test'}
assert.equal(await run(captain,create),200)
assert.equal(await run(captain,create),409)
let [team]=await run(captain)
assert(team.invite)
assert.deepEqual(await run(other),[])
assert.equal(await run(pr,null,true),403)
const key=()=>({id:entries[0].id,rev:entries[0].rev})
assert.equal(await run(captain,{...key(),action:'rotate'}),200)
assert.equal(await run(friend,{action:'join',invite:team.invite}),404)
const join={action:'join',invite:entries[0].invite}
assert.equal(await run(friend,join),200)
assert.equal(await run(other,join),400)
assert.equal(await run(captain,{...key(),action:'leave'}),400)
assert.equal(await run(friend,{...key(),action:'leave'}),200)
assert.equal(await run(friend,join),200)
assert(!(await run(friend))[0].invite)
const submit={...key(),action:'submit',title:'Project',summary:'Brief',url:'https://example.org/project'}
assert.equal(await run(captain,submit),400)
record=phase('Submissions')
assert.equal(await run(friend,submit),400)
assert.equal(await run(captain,{...submit,url:'javascript:alert(1)'}),400)
assert.equal(await run(captain,submit),200)
assert.equal(await run(captain,submit),400)
record=phase('Judging')
const grade={...key(),action:'grade',score:92,feedback:'Excellent'}
assert.equal(await run(pr,grade),403)
assert.equal(await run(owner,grade),200)
assert(!(await run(friend))[0].grade)
assert.equal((await run(owner,null,true))[0].grade.score,92)
record=phase('Results')
assert.equal((await run(friend))[0].grade.score,92)
record.status='Closed'
assert.deepEqual(await run(friend),[])
assert.equal(await run(captain,submit),409)
console.log('Team membership, capacity, private submissions, scoring and results passed with in-memory stores')
