import {teamService} from './teams.mjs'
import {makeLimiter} from './limits.mjs'
import {savedListings} from './listings.mjs'
import {onboarding} from './hire.mjs'
import {visible,change,staffRights,outreach,channels,initialEvent} from "./workspace.mjs"
import {scrypt,randomBytes,timingSafeEqual,createHash} from 'node:crypto'
import {promisify} from 'node:util'
const derive=promisify(scrypt)
const hash=async(p,s)=>(await derive(p,s,64,{N:32768,maxmem:67108864})).toString('hex')
const nonce=()=>randomBytes(32).toString('hex')
const digest=x=>createHash('sha256').update(x).digest('hex')
export async function accounts(database,verifyEmail){
 const work=database.collection('workspace')
 await work.createIndex({id:1},{unique:true})
 await work.createIndex({badgeToken:1},{unique:true,sparse:true})
 await work.createIndex({'fields.Employee ID':1},{unique:true,partialFilterExpression:{kind:'Employees',badgeToken:{$exists:true}}})
 const users=database.collection('users'),sessions=database.collection('sessions')
 const email=process.env.OWNER_EMAIL?.trim().toLowerCase()
 if(!email||!email.includes('@'))throw Error('Set OWNER_EMAIL')
 await users.createIndex({email:1},{unique:true})
 await sessions.createIndex({expires:1},{expireAfterSeconds:0})
 let owner=await users.findOne({email})
 if(!owner){
 const password=process.env.OWNER_INITIAL_PASSWORD
 if(!password||password.length<16)throw Error('Set a strong OWNER_INITIAL_PASSWORD for initial setup')
 const salt=nonce()
 await users.insertOne({email,salt,verifier:await hash(password,salt),role:'owner',created:new Date()})
 }else if(owner.role!=='owner')throw Error('Owner address conflicts with an ordinary account')
 const limit=await makeLimiter(database)
 const teams=teamService(database,work,limit)
 async function identity(user){
  if(user.role==='owner'&&user.email===email)return {email:user.email,role:'owner'}
  if(user.role==='employee'){
   const profiles=await work.find({kind:'Employees',email:user.email}).toArray()
   // Legacy employee accounts may not have an HR profile yet.
   if(!profiles.length||profiles.some(x=>!x.archived&&x.status!=='Offboarded')){
    return {email:user.email,role:'employee',...staffRights(profiles,user.email)}
   }
  }
  return {email:user.email,role:'member'}
 }
 return async function auth(req,res,send,path){
 const method=req.method
 const sid=digest(req.headers.cookie?.match(/(?:^|; *)__Host-omneel=([a-f0-9]{64})(?:;|$)/)?.[1]||'')
 const cookie=(value,age)=>res.setHeader('Set-Cookie','__Host-omneel='+value+'; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age='+age)
 if(method!=='GET'&&req.headers['x-omneel']!=='1')return send(403)
 if(path==='/api/logout'&&method==='POST'){
 await sessions.deleteOne({_id:sid});cookie('',0);return send(200)
 }
 if(['/api/login','/api/register','/api/reset'].includes(path)&&method==='POST'){
 const ip=req.omneelClientIp||req.socket.remoteAddress
 if(!await limit('auth',ip,20))return send(429)
 let data=Buffer.alloc(0)
 for await(const chunk of req){if(data.length+chunk.length>4096)return send(413);data=Buffer.concat([data,chunk])}
 let v
 try{v=JSON.parse(data.toString())}catch{return send(400)}
 if(typeof v?.email!=='string'||typeof v.password!=='string'||v.email.length>254||v.password.length>256||v.password.length<12)return send(400)
 const address=v.email.trim().toLowerCase()
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address))return send(400)
 const register=path==='/api/register'
 let user=await users.findOne({email:address})
 const reset=path==='/api/reset'
 if(!/^[a-z0-9._+%-]+@[a-z0-9.-]+[.][a-z]{2,}$/.test(address))return send(400)
 if(reset&&(!user||user.disabled))return send(v.code===undefined?202:400,{challenge:true})
 const salt=reset?nonce():user?.salt||nonce(),verifier=await hash(v.password,salt)
 if(register&&(user||address===email))return send(409)
 if(!register&&!reset&&(!user||user.disabled||!timingSafeEqual(Buffer.from(verifier),Buffer.from(user.verifier))))return send(401)
 const ok=await verifyEmail(address,path,v.code)
 if(ok===null)return send(202,{challenge:true})
 if(ok!==true)return send(400)
 if(reset){
 await users.updateOne({email:address},{$set:{salt,verifier}})
 await sessions.deleteMany({email:address})
 return send(200,{reset:true})
 }
 if(register){
 user={email:address,salt,verifier,role:'member',created:new Date()}
 try{await users.insertOne(user)}catch(err){if(err.code===11000)return send(409);throw err}
 }
 await sessions.deleteOne({_id:sid})
 const value=nonce()
 await sessions.insertOne({_id:digest(value),email:address,expires:new Date(Date.now()+28800000)})
 cookie(value,28800)
 return send(200,await identity(user))
 }
 const session=await sessions.findOne({_id:sid,expires:{$gt:new Date()}})
 const who=session&&await users.findOne({email:session.email,disabled:{$ne:true}})
 if(!who)return send(401)
 const privileged=who.role==='owner'&&who.email===email
 if(path==='/api/teams')return teams(req,send,await identity(who))
 if(path==='/api/saved')return savedListings({users,work},who,req,send)
 if(path==='/api/me')return send(200,await identity(who))
 if(path==='/api/work'){
 const actor=await identity(who)
 if(actor.role==='member')return send(403)
 if(method==='GET'){
 if(privileged||actor.pr)await work.updateOne({id:'omnix-2027'},{$setOnInsert:initialEvent()},{upsert:true})
 const rows=await work.find(privileged?{}:{$or:[{email:who.email},{kind:{$in:['Announcements','Departments','Meetings','Discussions',...(actor.pr?channels:[]),...(actor.outreach?outreach:[])]}}]},{projection:{_id:0}}).toArray()
 return send(200,rows.filter(x=>visible(x,actor)).map(x=>privileged?x:{...x,history:[]}))
 }
 if(method==='POST'){
 let body=Buffer.alloc(0)
 for await(const c of req){if(body.length+c.length>65000)return send(413);body=Buffer.concat([body,c])}
 let v
 try{v=JSON.parse(body.toString())}catch{return send(400)}
 if(!v||typeof v.id!=='string')return send(400)
 const old=v.id?await work.findOne({id:v.id}):null
 if(v.id&&(!old||!visible(old,actor)))return send(404)
 if(old&&old.rev!==v.rev)return send(409)
 let item
 try{item=change(v,old,actor)}catch{return send(400)}
 if(old){
 const result=await work.replaceOne({id:old.id,rev:old.rev},item)
 if(!result.matchedCount)return send(409)
 }else await work.insertOne(item)
 return send(200,{ok:true})
 }
 }
 if(!privileged)return send(403)
 if(path==='/api/hire'&&method==='POST'){
 let data=Buffer.alloc(0)
 for await(const c of req){if(data.length+c.length>16000)return send(413);data=Buffer.concat([data,c])}
 let rows
 try{rows=onboarding(JSON.parse(data.toString()),{email,role:'owner'})}catch{return send(400)}
 const target=rows[0].email,tx=database.client.startSession()
 try{
 await tx.withTransaction(async()=>{
 const result=await users.updateOne({email:target,role:'member',disabled:{$ne:true}},{$set:{role:'employee'}},{session:tx})
 if(!result.matchedCount)throw Error('Account unavailable')
 const id=rows[0].fields['Employee ID']
 if(await work.findOne({kind:'Employees',$or:[{email:target},{'fields.Employee ID':id}]},{session:tx}))throw Error('Duplicate profile')
 await database.collection('employee_ids').insertOne({_id:id,email:target},{session:tx})
 await work.insertMany(rows.map(x=>({...x})),{session:tx})
 await sessions.deleteMany({email:target},{session:tx})
 })
 return send(201,{ok:true,employeeId:rows[0].fields['Employee ID']})
 }catch{return send(409)}finally{await tx.endSession()}
 }
 if(path==='/api/revoke'&&method==='POST'){await sessions.deleteMany({email:{$ne:email}});return send(200)}

 if(path==='/api/users'){
 const q=new URL(req.url,'https://localhost').searchParams
 if(method==='GET')return send(200,await users.find({role:{$in:['member','employee']}},{projection:{role:1,email:1,created:1,disabled:1}}).sort({created:-1}).toArray())
 if(method==='PATCH'){
 const target=q.get('email'),disabled=q.get('disabled')==='true'
 const role=q.get('role')
 if(role&&!['employee','member'].includes(role))return send(400)
 const r=await users.updateOne({email:target,role:{$in:['member','employee']}},{$set:role?{role}:{disabled}})
 if((role||disabled)&&r.matchedCount)await sessions.deleteMany({email:target})
 return send(r.matchedCount?200:404)
 }
 }
 return path==='/api/admin'
 }
}
