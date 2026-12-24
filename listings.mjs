import {channels,publicListings} from './workspace.mjs'
export async function listings(work,ids){
 const query={kind:{$in:channels},$or:[{status:'Published',archived:false},{id:'omnix-2027'}]}
 if(ids)query.id={$in:ids}
 const rows=await work.find(query,{projection:{_id:0,history:0,email:0}}).toArray()
 const data=publicListings(rows)
 return ids?data.filter(x=>ids.includes(x.id)):data
}

export async function savedListings({users,work},who,req,send){
 const id=new URL(req.url,'https://localhost').searchParams.get('id')
 const account={email:who.email,disabled:{$ne:true}}
 if(req.method==='GET')return send(200,await listings(work,who.savedIds||[]))
 if(!id||!/^[a-z0-9-]{1,64}$/i.test(id))return send(400)
 if(req.method==='DELETE'){
  await users.updateOne(account,{$pull:{savedIds:id}})
  return send(200,{saved:false})
 }
 if(req.method!=='PUT')return send(405)
 if(!(await listings(work,[id])).length)return send(404)
 const result=await users.updateOne({...account,$or:[{'savedIds.199':{$exists:false}},{savedIds:id}]},{$addToSet:{savedIds:id}})
 return send(result.matchedCount?200:409,{saved:!!result.matchedCount})
}
