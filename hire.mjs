import {change} from './workspace.mjs'
export function onboarding(v,actor){
 if(actor.role!=='owner'||v.accepted!==true||!['name','email','position','department','employeeId','day'].every(k=>typeof v[k]==='string'&&v[k].trim())||!/^\S+@\S+\.\S+$/.test(v.email)||!/^\d{4}-\d\d-\d\d$/.test(v.day))throw Error('Incomplete profile')
 const make=data=>change({...data,email:v.email,day:v.day},null,actor)
 return [make({kind:'Employees',title:v.name,status:'Onboarding',fields:{'Employee ID':v.employeeId.trim().toUpperCase(),Department:v.department,Position:v.position}}),
 ...['Complete your employee profile','Review company policies','Confirm workspace access','Meet your team lead'].map(title=>make({kind:'Tasks',title,status:'To do',fields:{Project:'Onboarding',Priority:'High'}}))]
}
