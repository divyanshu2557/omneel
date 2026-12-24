import {accounts} from './accounts.mjs'
import assert from 'node:assert/strict'
import {Readable} from 'node:stream'
import {randomBytes} from 'node:crypto'
const tables={}
function collection(name){
 const rows=tables[name]??=[]
 const match=(r,q)=>Object.keys(q).every(k=>q[k]?.$gt?r[k]>q[k].$gt:q[k]?.$ne?r[k]!==q[k].$ne:r[k]===q[k])
 return {createIndex(){},
 findOneAndUpdate({_id},ops){
 let row=rows.find(x=>x._id===_id)
 if(!row){row={_id,count:0,...ops.$setOnInsert};rows.push(row)}
 row.count+=ops.$inc.count
 return row
 },
 find:q=>({toArray:()=>rows.filter(x=>match(x,q))}),
 findOne:q=>rows.find(x=>match(x,q)),insertOne:r=>rows.push(r),deleteOne:q=>{let i=rows.findIndex(x=>match(x,q));if(i>=0)rows.splice(i,1)}}
}
process.env.OWNER_EMAIL='owner@example.com'
const password=process.env.OWNER_INITIAL_PASSWORD=randomBytes(24).toString('hex')
const auth=await accounts({collection},async()=>true)
async function test(path,email='',cookie='',pass=password){
 let code,output,next
 const req=Readable.from([Buffer.from(JSON.stringify({email,password:pass,role:'owner'}))])
 Object.assign(req,{method:email?'POST':'GET',headers:{cookie,'x-omneel':'1'},socket:{remoteAddress:'local'}})
 const allowed=await auth(req,{setHeader:(k,v)=>{next=v.split(';')[0]}},(c,o)=>{code=c;output=o},'/api/'+path)
 return {code,output,next,allowed}
}
assert.equal((await test('admin')).code,401)
assert.equal((await test('register',process.env.OWNER_EMAIL)).code,409)
assert.equal((await test('login',process.env.OWNER_EMAIL,'','incorrect-password')).code,401)
const member=await test('register','member@example.com')
assert.equal(member.output.role,'member')
assert.equal((await test('admin','',member.next)).code,403)
assert.equal((await test('users','',member.next)).code,403)
const owner=await test('login',process.env.OWNER_EMAIL)
assert.equal((await test('admin','',owner.next)).allowed,true)
await test('logout','test',owner.next)
assert.equal((await test('admin','',owner.next)).code,401)
console.log('Permission checks passed with in-memory collection doubles')
assert.equal((await test('work','',member.next)).code,403)
await test('login',process.env.OWNER_EMAIL)
tables.users.find(u=>u.email==='member@example.com').role='employee'
assert.equal((await test('admin','',member.next)).code,403)
assert.equal((await test('users','',member.next)).code,403)
async function write(cookie,record){
 const req=Readable.from([Buffer.from(JSON.stringify(record))])
 Object.assign(req,{method:'POST',headers:{cookie,'x-omneel':'1'}})
 let code
 await auth(req,{},c=>{code=c},'/api/work')
 return code
}
const request={id:'',kind:'Leave',email:'test@example.com',title:'Time off',status:'Approved'}
assert.equal(await write(member.next,request),200)
assert.equal(tables.workspace[0].status,'Pending')
assert.equal(tables.workspace[0].email,'member@example.com')
assert.equal(await write(member.next,{...tables.workspace[0],status:'Approved'}),400)
assert.equal(await write(member.next,{...request,kind:'Strategy',status:'Planned'}),400)
console.log('Server checks passed for member and employee access')

const story={kind:'Opportunities',id:'',title:'Internship',status:'Published',notes:'Public brief',fields:{'Application URL':'https://example.org/apply'}}
assert.equal(await write(member.next,{...story,pr:true}),400)
const profile={kind:'Employees',email:'member@example.com',status:'Active',archived:false,fields:{Department:'Public Relations'}}
tables.workspace.push(profile)
assert.equal(await write(member.next,story),200)
assert.equal(await write(member.next,{...request,kind:'Strategy',status:'Planned'}),400)
profile.status='Offboarded'
assert.equal(await write(member.next,story),403)
assert.equal((await test('me','',member.next)).output.role,'member')
assert.equal((await test('work','',member.next)).code,403)
console.log('PR authorization and revocation checks passed')
profile.status='Active'
const sponsor={id:'',kind:'Sponsors',status:'Contacted',title:'Example'}
assert.equal(await write(member.next,{...sponsor,outreach:true}),400)
profile.fields['Outreach access']='Granted'
assert.equal(await write(member.next,sponsor),200)
assert.equal(await write(member.next,{...sponsor,kind:'Payroll',status:'Paid'}),400)
profile.archived=true
assert.equal(await write(member.next,sponsor),403)
assert.equal(await write(member.next,story),403)
assert.equal((await test('saved')).code,401)
import {makeLimiter} from './limits.mjs'
const a=await makeLimiter({collection}),b=await makeLimiter({collection})
assert(await a('auth','test',2,100))
assert(await b('auth','test',2,200))
assert(!await a('auth','test',2,300))
assert(await b('auth','test',2,60100))
console.log('Scoped outreach, revocation and shared throttling passed')
