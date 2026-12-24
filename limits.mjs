import {createHash} from 'node:crypto'

// Shared by all function instances. Expiration is cleanup only, never the window boundary.
export async function makeLimiter(database){
 const buckets=database.collection('request_limits')
 await buckets.createIndex({expires:1},{expireAfterSeconds:0})
 return async (scope,key,maximum,now=Date.now())=>{
  const minute=Math.floor(now/60000)
  const _id=createHash('sha256').update(JSON.stringify([scope,key,minute])).digest('hex')
  const result=await buckets.findOneAndUpdate({_id},{$inc:{count:1},$setOnInsert:{expires:new Date((minute+2)*60000)}},{upsert:true,returnDocument:'after',includeResultMetadata:false})
  return result.count<=maximum
 }
}
