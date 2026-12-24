// Shared rules for the production API and the isolated local preview.
export const stages=['Registration','Submissions','Judging','Results']
export function activeEvent(event){
 return event?.kind==='Community events'&&!event.archived&&event.status==='Published'&&stages.includes(event.fields['Event phase'])
}
export function rosterLimit(event){return Number(event.fields['Team limit']||4)}
function text(value,max){
 if(typeof value!=='string'||!value.trim()||value.length>max)throw Error('Check the required fields and their lengths.')
 return value.trim()
}
export function advance(event,team,actor,body,now=new Date().toISOString()){
 if(!activeEvent(event))throw Error('This event is unavailable.')
 const phase=event.fields['Event phase']
 const {action}=body
 if(team&&team.event!==event.id)throw Error('Unknown team.')
 if(action==='create'&&!team&&phase==='Registration'){
  return {event:event.id,id:crypto.randomUUID(),name:text(body.name,80),leader:actor.email,
   members:[actor.email],invite:crypto.randomUUID(),rev:1,created:now,updated:now}
 }
 if(!team||action!=='join'&&team.rev!==body.rev)throw Error('Team changed. Refresh and try again.')
 const next={...team,rev:team.rev+1,updated:now}
 if(action==='join'&&phase==='Registration'&&body.invite===team.invite){
  if(team.members.includes(actor.email)||team.members.length>=rosterLimit(event))throw Error('This team is full or you already joined.')
  return {...next,members:[...team.members,actor.email]}
 }
 if(action==='leave'&&phase==='Registration'&&team.members.includes(actor.email)){
  if(team.leader===actor.email){
   if(team.members.length>1)throw Error('Teammates must leave before the captain can withdraw.')
   return null
  }
  return {...next,members:team.members.filter(x=>x!==actor.email)}
 }
 if(action==='rotate'&&phase==='Registration'&&team.leader===actor.email)return {...next,invite:crypto.randomUUID()}
 if(action==='submit'&&phase==='Submissions'&&team.leader===actor.email&&!team.grade){
  let url
  try{url=new URL(text(body.url,700))}catch{throw Error('Enter the full HTTPS project URL.')}
  if(url.protocol!=='https:'||url.username||url.password)throw Error('Use an HTTPS project URL without credentials.')
  return {...next,project:{title:text(body.title,140),summary:text(body.summary,2000),url:url.href,at:now}}
 }
 if(action==='grade'&&phase==='Judging'&&actor.role==='owner'&&team.project){
  if(!Number.isInteger(body.score)||body.score<0||body.score>100)throw Error('Score must be 0–100.')
  return {...next,grade:{score:body.score,feedback:text(body.feedback,1000),at:now}}
 }
 throw Error('This action is unavailable for your role or the current event phase.')
}
export function present(team,event,actor,manage=false){
 const admin=manage&&actor.role==='owner'
 if(!admin&&!team.members.includes(actor.email))return null
 const leader=team.leader===actor.email
 const phase=activeEvent(event)?event.fields['Event phase']:'Closed'
 return {event:team.event,eventName:event?.title||'Event',phase,id:team.id,name:team.name,rev:team.rev,
  size:team.members.length,leader,created:team.created,project:team.project,
  ...(admin?{members:team.members}:{}),
  ...(leader&&!admin&&phase==='Registration'?{invite:team.invite}:{}),
  ...(admin||phase==='Results'?{grade:team.grade}:{})}
}
