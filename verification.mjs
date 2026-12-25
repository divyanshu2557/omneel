import {randomInt,createHmac} from 'node:crypto'
import nodemailer from 'nodemailer'
export function smtp(){
 const {OMNEEL_MAIL_RELAY_URL,OMNEEL_MAIL_RELAY_SECRET}=process.env
 if(OMNEEL_MAIL_RELAY_URL){
  const url=new URL(OMNEEL_MAIL_RELAY_URL)
  if(url.protocol!=='https:'||!['omneel.vercel.app','www.omneeltech.world'].includes(url.hostname)||url.port||url.username||url.password||url.pathname!=='/api/mail-relay'||url.search||url.hash||!OMNEEL_MAIL_RELAY_SECRET||OMNEEL_MAIL_RELAY_SECRET.length<32)throw Error('Configure mail relay')
  return async(address,purpose,code)=>{
   const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Omneel-Mail-Key':OMNEEL_MAIL_RELAY_SECRET},body:JSON.stringify({address,purpose,code}),redirect:'error',signal:AbortSignal.timeout(20000)})
   if(!res.ok)throw Error('Mail unavailable')
  }
 }
 const {SMTP_HOST,SMTP_USER,SMTP_PASSWORD,MAIL_FROM}=process.env
 if(!SMTP_HOST||!SMTP_USER||!SMTP_PASSWORD||!MAIL_FROM)throw Error('Configure SMTP mail delivery')
 const mail=nodemailer.createTransport({host:SMTP_HOST,port:465,secure:true,auth:{user:SMTP_USER,pass:SMTP_PASSWORD}})
 return (address,purpose,code)=>mail.sendMail({from:MAIL_FROM,to:{address,name:''},subject:'OMNEEL TECH · '+purpose,text:'Your '+purpose+' code is '+code+'. It expires in 10 minutes. Never share it. If you did not request this, ignore this email.'})
}
export async function createVerifier(db,send,key=process.env.EMAIL_CODE_SECRET){
 if(!key||key.length<32)throw Error('Set EMAIL_CODE_SECRET')
 const codes=db.collection('email_codes')
 await codes.createIndex({expires:1},{expireAfterSeconds:0})
 return async(address,path,code)=>{
  const _id=path+'|'+address
  const digest=value=>createHmac('sha256',key).update(_id+'|'+value).digest('hex')
  if(code!==undefined){
   if(typeof code!=='string'||!/^\d{8}$/.test(code))return false
   const ticket=await codes.updateOne({_id,expires:{$gt:new Date()},attempts:{$lt:5}},{$inc:{attempts:1}})
   if(!ticket.matchedCount)return false
   return (await codes.deleteOne({_id,digest:digest(code),expires:{$gt:new Date()}})).deletedCount===1
  }
  const value=String(randomInt(100000000)).padStart(8,'0')
  try{
   await codes.updateOne({_id,issued:{$lt:new Date(Date.now()-60000)}},{$set:{digest:digest(value),expires:new Date(Date.now()+600000),issued:new Date(),attempts:0}},{upsert:true})
  }catch(e){if(e.code===11000)return null;throw e}
  try{await send(address,({'/api/login':'sign-in','/api/reset':'password reset','/api/register':'registration'})[path],value)}
  catch{await codes.deleteOne({_id,digest:digest(value)});throw Error('Mail unavailable')}
  return null
 }
}
