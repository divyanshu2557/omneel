import {change,modules} from '../workspace.mjs'
export const dateKey=(d=new Date())=>d.toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'})
const day=(n:number)=>dateKey(new Date(Date.now()+86400000*n))
export const employee='employee@example.com'
export function seed(){
 const rows:any[]=[]
 function add(kind:string,title:string,status:string,n:number,fields:string[]=[],amount=0,email=employee,notes=''){
 const data={kind,title,status,day:day(n),email,notes,amount,fields:Object.fromEntries(modules[kind].fields.map((x:string,i:number)=>[x,fields[i]||'']))}
 rows.push(change(data,null,{role:'owner',email:'owner@example.com'},new Date(Date.now()-(rows.length+1)*3600000).toISOString()))
 }
 add('Projects','OMNIX Language','In progress',9,['Anya Shah','Parser review'])
 add('Projects','Developer portal','In progress',12,['Dev Kumar','Beta release'])
 add('Projects','OMNIX Hackathon','Planned',47,['Anya Shah','Sponsor lineup'])
 add('Tasks','Review parser diagnostics','Review',0,['OMNIX Language','High'])
 add('Tasks','Prepare onboarding screens','In progress',1,['Developer portal','High'])
 add('Tasks','Confirm sponsor artwork','To do',2,['OMNIX Hackathon','Medium'])
 add('Tasks','Write compiler examples','In progress',4,['OMNIX Language','Medium'])
 add('Tasks','Publish registration guide','To do',5,['OMNIX Hackathon','Low'])
 ;['Map syntax rules','Plan case studies','Review team entries','Check links','Test type checker','Document installation'].forEach((x,i)=>add('Tasks',x,'Done',-i-1,[['OMNIX Language','Developer portal','OMNIX Hackathon'][i%3],'Medium']))
 add('Employees','Anya Shah','Active',-84,['OM-001','Engineering','Engineer','Divyanshu Mittal'])
 add('Employees','Dev Kumar','Active',-71,['OM-002','Design','Designer'],0,'dev@example.com')
 add('Employees','Leena Roy','Onboarding',0,['OM-003','Operations','Associate'],0,'leena@example.com')
 add('Leave','Personal leave','Pending',3,['Personal',day(4)])
 add('Expenses','Cloud development credits','Pending',0,['Infrastructure'],4500)
 add('Expenses','Design tools','Pending',1,['Software'],2400,'dev@example.com')
 add('Meetings','Engineering sync','Scheduled',0,['11:00'])
 add('Meetings','Hackathon planning','Scheduled',1,['15:30'])
 add('Announcements','Weekly product review','Published',0,[],0,'','Bring one working example and one open question to the next review.')
 add('Departments','Engineering','Active',-50)
 add('Training','TypeScript foundations','In progress',8)
 add('Assets','Engineering laptop','Assigned',-30,['OM-L01'])
 add('Research','Agent routing evaluation','In progress',10,['Router','Latency'])
 add('OMNIX Language','Compiler test suite','In progress',11,['Compiler'])
 add('Hackathons','OMNIX Hackathon 2027','Planning',47)
 add('Sponsors','Example Studio','Interested',3,['Taylor','Design credits','Logo placement','','Requested the event brief',day(0),'Draft','Not started','OMNIX Hackathon'])
 add('Strategy','Launch developer preview','In progress',22)
 add('Leads','Pilot programme','Qualified',7,[],45000)
 add('Compliance','Review filing calendar','Planned',20)
 add('Budgets','Operating budget','Active',30,['Operations'],150000)
 ;[28000,44000,35000,59000,48000,69000].forEach((a,i)=>{add('Income','Product services','Received',-35+7*i,[],a);add('Expenses','Operating costs','Paid',-35+7*i,[],[15000,27000,17000,23000,31000,24000][i],'')})
 return rows
}
