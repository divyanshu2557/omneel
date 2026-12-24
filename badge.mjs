export async function verifyBadge(db,token){
 if(typeof token!=='string'||!/^\w{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(token))return null
 const profile=await db.collection('workspace').findOne({kind:'Employees',badgeToken:token,archived:false})
 if(!profile||!['Onboarding','Active','On leave'].includes(profile.status)||!profile.fields.Department||!profile.fields['Employee ID'])return null
 const user=await db.collection('users').findOne({email:profile.email,disabled:{$ne:true},role:'employee'},{projection:{_id:1}})
 if(!user)return null
 return {name:profile.title,id:profile.fields['Employee ID'],department:profile.fields.Department,position:profile.fields.Position,onboarding:profile.status==='Onboarding'}
}
