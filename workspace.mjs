import {stages as phases} from './competition.mjs'
// Record metadata is shared between the browser and the server.
export const modules={}
function add(section,kind,label,status,fields='',access='private',money=false){
 modules[kind]={section,label,status:status.split('|'),fields:fields?fields.split('|'):[],access,money}
}
const flow='Planned|In progress|Blocked|Done'
const approval='Pending|Approved|Declined'
const active='Draft|Active|On hold|Closed'
add('Organisation','Employees','Employee name','Onboarding|Active|On leave|Offboarded','Employee ID|Department|Position|Manager|Work location|Outreach access','assigned')
add('Organisation','Departments','Department',active,'Department lead|Mission','shared')
add('Organisation','Recruitment','Candidate','Applied|Interview|Offer|Hired|Declined','Position|Contact|Interview notes|Portfolio URL')
add('Organisation','Attendance','Attendance','Checked in|Checked out','Start|End','clock')
add('Organisation','Leave','Leave request',approval,'Leave type|End date','request')
add('Organisation','Performance','Review',flow,'Review period|Objectives|Feedback','assigned')
add('Organisation','Training','Course',flow,'Provider|Course URL|Certificate URL','task')
add('Workspace','Projects','Project',flow,'Lead|Milestone|Repository URL|Priority','assigned')
add('Workspace','Tasks','Task','To do|In progress|Review|Done','Project|Priority|Deliverable URL','task')
add('Workspace','Meetings','Meeting','Scheduled|Completed|Cancelled','Time (IST)|Meeting URL|Agenda','shared')
add('Workspace','Announcements','Announcement','Draft|Published|Closed','Audience note','published')
add('Workspace','Discussions','Topic','Open|Closed','Channel','discussion')
add('Workspace','Ideas','Idea','Submitted|Under review|Accepted|Declined','Expected impact','request')
add('Workspace','Support','Support ticket','Open|In progress|Resolved','Category|Response','request')
add('Workspace','Documents','Document',active,'Category|Document URL','assigned')
add('Workspace','Assets','Asset','Available|Assigned|Repair|Returned','Asset ID|Serial number|Supplier','assigned')
add('Business','Leads','Opportunity','New|Qualified|Proposal|Won|Lost','Contact|Company|Next action','private',true)
add('Business','Clients','Client',active,'Contact|Service|Agreement URL')
add('Business','Partnerships','Partner',active,'Contact|Terms|Deliverables')
add('Finance','Income','Income','Expected|Received|Cancelled','Source|Reference','private',true)
add('Finance','Expenses','Expense','Pending|Approved|Declined|Paid','Category|Receipt URL','request',true)
add('Finance','Invoices','Invoice','Draft|Sent|Paid|Overdue','Customer|Invoice number|Invoice URL','private',true)
add('Finance','Payroll','Payslip','Draft|Approved|Paid','Period|Payslip URL','assigned',true)
add('Finance','Budgets','Budget',active,'Category|Period','private',true)
add('Technology','Repositories','Repository',active,'Repository URL|Branch|Service')
add('Technology','Releases','Release','Development|Testing|Staging|Production|Rolled back','Version|Commit URL|Release notes')
add('Technology','Incidents','Incident','Open|Investigating|Monitoring|Resolved','Severity|Service|Resolution')
add('Technology','Research','Experiment',flow,'Model or dataset|Metric|Result|Research URL')
add('Technology','OMNIX Language','Language milestone',flow,'Component|Version|Benchmark|Proposal URL')
add('Technology','AI models','Model','Evaluating|Testing|Active|Retired','Version|Provider|Evaluation|Usage','private',true)
add('Events','Hackathons','Event','Planning|Registration|Live|Completed','Event URL|Format|Eligibility')
add('Events','Outreach templates','Template name','Active|Draft')
add('Events','Sponsors','Sponsor','Contacted|Interested|Confirmed|Follow-up needed','Contact|Contribution|Benefits promised|Logo URL|Response|Next follow-up|Poster|LinkedIn post|Event')
add('Events','Submissions','Team','Received|Judging|Selected|Declined','Event|Project URL|Judge|Score')
add('Events','Certificates','Certificate','Draft|Issued|Revoked','Recipient|Certificate ID|Verification URL')
add('Governance','Contracts','Contract',active,'Counterparty|Contract URL|Renewal terms')
add('Governance','Compliance','Filing',flow,'Authority|Reference|Evidence URL')
add('Governance','Grants','Opportunity','Research|Applying|Submitted|Awarded|Declined','Eligibility|Programme URL','private',true)
add('Governance','IP register','Intellectual property','Research|Filed|Granted|Expired','Category|Filing ID|Owner')
add('Founder','Strategy','Objective',flow,'Key result|Quarter|Risk')
add('Founder','Investors','Investor','Identified|Meeting|Due diligence|Committed|Passed','Firm|Contact|Next action','private',true)
add('Founder','Decisions','Decision','Considering|Decided|Revisited','Rationale|Alternatives')
export function visible(x,user){
 if(user.role==='owner')return true
 if(user.role!=='employee'||x.archived)return false
 const a=modules[x.kind]?.access
 if(outreach.includes(x.kind))return user.pr===true&&user.outreach===true
 if(a==='community')return user.pr===true
 return a==='shared'||a==='discussion'||(a==='published'&&x.status==='Published')||(['task','request','assigned','clock'].includes(a)&&x.email===user.email)
}
export function change(input,old,user,now=new Date().toISOString()){
 const bad=()=>{throw Error('Invalid or unauthorised change')}
 if(!input||typeof input.kind!=='string'||!Object.hasOwn(modules,input.kind)||old&&old.kind!==input.kind)bad()
 const m=modules[input.kind],admin=user.role==='owner'
 if(!admin&&(user.role!=='employee'||(old&&!visible(old,user))))bad()
 const clean=(s,n=300)=>{if(typeof s!=='string'||s.length>n)bad();return s.trim()}
 let item={kind:input.kind,title:clean(input.title,150),notes:clean(input.notes||'',4500),email:clean(input.email||'').toLowerCase(),status:clean(input.status),day:clean(input.day||'',10),amount:m.money?Number(input.amount):0,fields:{},archived:!!input.archived}
 if(!item.title||!m.status.includes(item.status)||!Number.isFinite(item.amount)||item.amount<0||item.amount>1e12||item.day&&!/^\d{4}-\d{2}-\d{2}$/.test(item.day))bad()
 for(const f of m.fields)item.fields[f]=clean(input.fields?.[f]||'',700)
 if(m.access==='community'){
 if(!admin&&!user.pr)bad()
 item.email=''
 for(const [k,v] of Object.entries(item.fields)){
 if(k.endsWith('URL')&&v){
 const url=new URL(v)
 if(!/^https:\/\//i.test(v)||url.protocol!=='https:'||url.username||url.password)bad()
 }
 }
 const phase=item.fields['Event phase']
 const cap=item.fields['Team limit']
 if(phase&&!phases.includes(phase)||cap&&!/^([1-9]|1[0-2])$/.test(cap))bad()
 if(phase&&item.fields['Registration URL'])bad()
 if(!admin&&phase!==old?.fields?.['Event phase']&&(phase==='Results'||old?.fields?.['Event phase']==='Results'))bad()
 if(old?.fields?.['Event phase']&&!phase)bad()
 if(item.status==='Published'&&(!item.notes||(item.kind===channels[1]&&!item.fields['Application URL'])||(item.kind===channels[0]&&!phase&&!item.fields['Registration URL'])))bad()
 }else if(outreach.includes(item.kind)){
 if(!admin&&(!user.pr||!user.outreach||item.archived))bad()
 }else if(!admin){
 if(!old){
 if(!['request','clock','discussion'].includes(m.access))bad()
 item.email=user.email;item.archived=false;item.status=m.status[0]
 if(item.kind==='Support')item.fields.Response=''
 }else if(m.access==='task')item={...old,status:item.status,notes:item.notes}
 else if(m.access==='clock'&&old.status==='Checked in')item={...old,status:'Checked out',fields:{...old.fields,End:now}}
 else if(m.access==='discussion'&&old.status==='Open')item={...old,notes:clean(old.notes+'\n'+user.email+' · '+clean(input.reply,500),4500)}
 else bad()
 }
 if(!old&&m.access==='clock'){item.fields={Start:now,End:''};item.status='Checked in';item.day=new Date(now).toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'})}
 if(item.kind==='Employees'){
 const portrait=input.portrait??old?.portrait
 if(portrait){
 if(typeof portrait!=='string'||portrait.length>40000||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(portrait))bad()
 item.portrait=portrait
 }
 const assigned=item.email&&item.fields.Department
 const previous=old?.fields['Employee ID']
 item.fields['Employee ID']=previous||(assigned?'OM-'+crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase():'')
 if(assigned&&!item.archived&&item.status!=='Offboarded'){
  item.badgeToken=old?.badgeToken&&old.email===item.email&&!input.reissueBadge?old.badgeToken:crypto.randomUUID()
 }
 }
 if(item.kind==='Employees'&&(!isPR(item)||old&&old.email!==item.email))item.fields['Outreach access']=''
 const action=item.kind==='Employees'&&input.reissueBadge?'QR replaced':!old?'Created':item.archived!==old.archived?item.archived?'Archived':'Restored':item.status!==old.status?item.status:'Edited'
 return {...item,id:old?.id||crypto.randomUUID(),rev:(old?.rev||0)+1,updated:now,history:[{at:now,by:user.email,action},...(old?.history||[])].slice(0,100)}
}
add('Workspace','Feedback','Feedback','Submitted|Under review|Resolved','Category|Follow-up','request')
add('Workspace','Mentoring','Mentoring goal',flow,'Mentor|Skills|Next step','task')
add('Workspace','Recognition','Recognition','Draft|Published|Closed','Recipient|Contribution','published')
add('Organisation','Interviews','Interview','Scheduled|Completed|Cancelled','Candidate|Interviewer|Time (IST)|Scorecard')
add('Organisation','Equipment requests','Equipment',approval,'Reason|Model','request')
add('Finance','Subscriptions','Subscription',active,'Vendor|Billing cycle|Renewal owner','private',true)
add('Business','Proposals','Proposal','Draft|Sent|Accepted|Declined','Client|Contact|Proposal URL','private',true)
add('Technology','Datasets','Dataset',active,'Provenance|Licence|Location URL|Version')
add('Technology','Services','Service','Healthy|Degraded|Outage|Maintenance','Environment|Monitoring URL|Owner')
add('Technology','Agents','Agent',active,'Model|Purpose|Permissions|Evaluation URL')
add('Governance','Policies','Policy','Draft|Published|Closed','Version|Policy URL','published')
add('Founder','Risk register','Risk','Identified|Mitigating|Monitoring|Closed','Likelihood|Impact|Mitigation')
add('Business','Editorial','Post','Draft|Review|Ready|Published','Channel|Campaign|Asset URL|Published URL')

export const channels=['Community events','Opportunities','Community updates']
const stages='Draft|Review|Published|Closed'
add('Community',channels[0],'Event name',stages,'Category|Event phase|Team limit|Format|Venue|Start time (IST)|End date|Registration deadline|Eligibility|Team size|Entry fee|Tracks|Schedule|Submission requirements|Judging criteria|Rules|Rewards|Sponsors|FAQ|Public contact|Registration URL','community')
add('Community',channels[1],'Opportunity',stages,'Category|Organisation|Location|Duration|Eligibility|Responsibilities|Benefits|Selection process|Public contact|Application URL','community')
add('Community',channels[2],'Headline',stages,'Category|Read more URL','community')

export function isPR(profile){
 return profile?.kind==='Employees' && !profile.archived && profile.status==='Active' &&
 /^(pr|public relations)$/i.test(profile.fields?.Department?.trim()||'')
}
export function initialEvent(){
 const event=change({kind:channels[0],title:'OMNIX Hackathon 2027',status:'Published',
 day:'2027-03-07',
 notes:'48 Hours of Innovation is an online hackathon hosted by OMNEEL TECH PRIVATE LIMITED. Build a working software prototype in 48 hours. Check Unstop for registration access, deadlines and submission instructions.',
 fields:{Category:'Hackathon',Format:'Online',Venue:'Unstop',Eligibility:'Students and early-career developers across India','Team size':'Solo or teams of up to 4',Schedule:'48 hours',Rewards:'Internship opportunities, certificates of excellence, participation letters and digital participation certificates.', 'Registration URL':'https://unstop.com/o/jbhINVT'}
 },null,{role:'owner',email:'System'})
 return {...event,id:'omnix-2027',updated:'',history:[]}
}
export function publicListings(rows){
 const data=rows.some(x=>x.id==='omnix-2027')?rows:[...rows,initialEvent()]
 return data.filter(x=>channels.includes(x.kind)&&!x.archived&&x.status==='Published')
 .sort((a,b)=>b.updated.localeCompare(a.updated))
 .map(({kind,id,title,notes,day,fields})=>({kind,id,title,notes,day,
 fields:Object.fromEntries(modules[kind].fields.filter(k=>fields[k]).map(k=>[k,fields[k]]))}))
}

export const outreach=['Sponsors','Outreach templates','Editorial']
export function staffRights(profiles,email){
 const active=profiles.filter(x=>x.email===email&&x.kind==='Employees'&&!x.archived)
 const pr=active.length===1&&isPR(active[0])
 return {pr,outreach:pr&&active[0].fields['Outreach access']==='Granted'}
}
export function needsReview(x){
 return !x.archived&&(x.status==='Pending'||x.status==='Submitted'&&['Feedback','Ideas'].includes(x.kind)
 ||x.status==='Review'&&['Tasks','Editorial',...channels].includes(x.kind))
}
