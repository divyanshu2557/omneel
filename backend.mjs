import {verifyBadge} from './badge.mjs'
import {listings} from './listings.mjs'
import {makeLimiter} from './limits.mjs'
import {createVerifier,smtp} from './verification.mjs'
import {accounts} from './accounts.mjs'
import {MongoClient,ObjectId} from 'mongodb'
export async function connectApi(){
const {MONGODB_URI}=process.env
if(!MONGODB_URI||MONGODB_URI.includes('<db_password>'))throw Error('Set MONGODB_URI')
const client=new MongoClient(MONGODB_URI,{maxPoolSize:5,minPoolSize:0,maxIdleTimeMS:30000,serverSelectionTimeoutMS:7000})
try{
await client.connect()
let pendingAuth
async function auth(...args){
 pendingAuth??=(async()=>{
  const db=client.db('omneel')
  return accounts(db,await createVerifier(db,smtp()))
 })().catch(error=>{pendingAuth=undefined;console.error('OMNEEL account setup failed. Check SMTP, owner setup, database permissions and email code secret.');throw error})
 return (await pendingAuth)(...args)
}
const db=client.db('omneel').collection('access_requests')
const settings=client.db('omneel').collection('website')
const getSite=async()=>await settings.findOne({_id:'home'},{projection:{_id:0,versions:0}})||{}
let requestsIndex
let requestsLimiter
return async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('X-Frame-Options','DENY')
 const send=(status,data={})=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
 try{
 const path=req.url.split('?')[0],method=req.method
 if(path==='/api/verify'&&method==='POST'){
 if(req.headers['x-omneel']!=='1')return send(403)
 let token=''
 for await(const chunk of req){token+=chunk.toString();if(token.length>36)return send(400)}
 const badge=await verifyBadge(client.db('omneel'),token)
 return badge?send(200,badge):send(404)
 }
 if(path==='/api/community'&&method==='GET'){
 return send(200,await listings(client.db('omneel').collection('workspace')))
 }
 if(path==='/api/site'&&method==='GET')return send(200,await getSite())
 if(path==='/api/requests'||path==='/api/admin'){
 requestsIndex??=db.createIndex({created:-1}).catch(e=>{requestsIndex=undefined;throw e})
 await requestsIndex
 }
 if(path==='/api/requests'&&method==='POST'){
 const ip=req.omneelClientIp||req.socket.remoteAddress
 requestsLimiter??=makeLimiter(client.db('omneel')).catch(e=>{requestsLimiter=undefined;throw e})
 if(!await (await requestsLimiter)('access',ip,20))return send(429)
 if(!req.headers['content-type']?.startsWith('application/json'))return send(415)
 let chunks=[],n=0
 for await(const b of req){if((n+=b.length)>20000)return send(413);chunks.push(b)}
 let v
 try{v=JSON.parse(Buffer.concat(chunks).toString())}catch{return send(400)}
 const row={}
 for(const [key,max] of Object.entries({name:120,email:254,role:60,goal:4000})){
 if(typeof v?.[key]!=='string'||v[key].length>max||(!v[key].trim()&&key!=='goal'))return send(400)
 row[key]=v[key].trim()
 }
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email))return send(400)
 const site=await getSite();if(site.maintenance||site.paused)return send(409)
 await db.insertOne({...row,created:new Date(),status:'New'})
 return send(201,{saved:true})
 }
 if(path==='/api/saved'&&!req.headers.cookie?.includes('__Host-omneel='))return send(401)
 if(path.startsWith('/api/')&&(await auth(req,res,send,path))!==true){if(!res.writableEnded)send(404);return}
 if(path==='/api/admin'){
 const params=new URL(req.url,'http://localhost').searchParams
 if(method==='GET'&&params.has('versions'))return send(200,(await settings.findOne({_id:'home'}))?.versions||[])
 if(method==='GET'){
 const page=Number(params.get('page')||0)
 if(!Number.isSafeInteger(page)||page<0||page>100000)return send(400)
 return send(200,await db.find().sort({created:-1,_id:-1}).skip(page*50).limit(50).toArray())
 }
 if(method==='PUT'){
 let raw=[]
 for await(const part of req){raw.push(part);if(Buffer.concat(raw).length>5000)return send(413)}
 let v
 try{v=JSON.parse(Buffer.concat(raw).toString())}catch{return send(400)}
 if(!v||!['line1','line2','notice'].every(k=>typeof v[k]==='string'&&v[k].length<=(k==='notice'?180:48))||!v.line1.trim()||!v.line2.trim()||!Array.isArray(v.hidden)||!v.hidden.every(x=>['architecture','language','os','agents','intent','scenarios','vision','roadmap'].includes(x))||typeof v.paused!=='boolean'||typeof v.maintenance!=='boolean')return send(400)
 const {line1,line2,notice,hidden,paused,maintenance}=v
 await settings.updateOne({_id:'home'},{$set:{line1,line2,notice,hidden,paused,maintenance},$push:{versions:{$each:[{at:new Date(),data:await getSite()}],$slice:-12}}},{upsert:true})
 return send(200)
 }
 if(method==='DELETE'){
 const id=params.get('id')
 if(!ObjectId.isValid(id))return send(400)
 const result=await db.deleteOne({_id:new ObjectId(id)})
 return send(result.deletedCount?200:404)
 }
 if(method==='PATCH'){
 const id=params.get('id'),status=params.get('status')
 if(!ObjectId.isValid(id)||!['New','Reviewing','Approved','Declined'].includes(status))return send(400)
 const r=await db.updateOne({_id:new ObjectId(id)},{$set:{status,updated:new Date()}})
 return send(r.matchedCount?200:404)
 }
 }
 send(404)
 }catch{send(503)}
}
}catch(error){await client.close();throw error}
}
let connection
export async function handle(req,res){
 try{
 connection??=connectApi().catch(error=>{connection=undefined;console.error(process.env.MONGODB_URI?'OMNEEL database connection failed. Check URI, Atlas access and network.':'OMNEEL requires MONGODB_URI');throw error})
 const handler=await connection
 await handler(req,res)
 }catch{
 if(!res.writableEnded){
 res.writeHead(503,{'Content-Type':'application/json','Cache-Control':'no-store'})
 res.end(JSON.stringify({error:'Service unavailable'}))
 }
 }
}
