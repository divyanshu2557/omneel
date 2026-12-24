import {advance,present,activeEvent} from './competition.mjs'

export function teamService(database,work,limit){
 const teams=database.collection('event_teams')
 let indexes
 async function prepare(){
  await teams.createIndex({event:1,members:1},{unique:true})
  await teams.createIndex({id:1},{unique:true})
  await teams.createIndex({members:1})
  await teams.createIndex({invite:1},{unique:true})
 }
 return async function handle(req,send,actor){
  const params=new URL(req.url,'https://localhost').searchParams
  const manage=params.has('manage')
  if(manage&&actor.role!=='owner')return send(403)
  indexes??=prepare().catch(error=>{indexes=undefined;throw error})
  await indexes
  if(req.method==='GET'){
   const event=params.get('event')
   if(manage&&!event)return send(400)
   const filter=manage?{event}:{members:actor.email,...(event?{event}:{})}
   const offset=Number(params.get('offset')||0)
   if(!Number.isSafeInteger(offset)||offset<0||offset>1000000)return send(400)
   const rows=await teams.find(filter,{projection:{_id:0}}).sort({created:-1,id:1}).skip(offset).limit(51).toArray()
   const ids=[...new Set(rows.map(x=>x.event))]
   const events=await work.find({kind:'Community events',id:{$in:ids}}).toArray()
   const byId=new Map(events.map(x=>[x.id,x]))
   const items=rows.slice(0,50).filter(x=>manage||activeEvent(byId.get(x.event))).map(x=>present(x,byId.get(x.event),actor,manage))
   return send(200,{items,more:rows.length>50})
  }
  if(req.method!=='POST')return send(405)
  if(!await limit('teams',actor.email,30))return send(429)
  let bytes=Buffer.alloc(0)
  for await(const chunk of req){
   if(bytes.length+chunk.length>16000)return send(413)
   bytes=Buffer.concat([bytes,chunk])
  }
  let body
  try{body=JSON.parse(bytes.toString())}catch{return send(400)}
  if(typeof body?.event!=='string'||typeof body.action!=='string')return send(400)
  const {event,action}=body
  if(action==='grade'&&actor.role!=='owner')return send(403)
  const record=await work.findOne({kind:'Community events',id:event})
  if(!activeEvent(record))return send(409,{error:'Event closed or unavailable.'})
  let team=null
  if(action==='join'){
   if(typeof body.invite!=='string'||body.invite.length!==36)return send(400,{error:'Check your invite code.'})
   team=await teams.findOne({event,invite:body.invite})
  }else if(action!=='create'){
   if(typeof body.id!=='string')return send(400)
   team=await teams.findOne({event,id:body.id,...(action==='grade'?{}:{members:actor.email})})
  }
  if(action!=='create'&&!team)return send(404,{error:'Team or invite unavailable.'})
  let next
  try{next=advance(record,team,actor,body)}catch(error){return send(400,{error:error.message})}
  try{
   if(!team)await teams.insertOne(next)
   else{
    const key={id:team.id,event,rev:team.rev}
    const success=next?(await teams.replaceOne(key,next)).matchedCount:(await teams.deleteOne(key)).deletedCount
    if(!success)return send(409,{error:'Someone changed the team. Refresh and try again.'})
   }
   return send(200,{ok:true})
  }catch(error){
   if(error.code===11000)return send(409,{error:'You already belong to a team for this event.'})
   throw error
  }
 }
}
