export type Actor = {email:string,role:string,pr?:boolean,outreach?:boolean}
export type Item = {
 id:string; kind:string; title:string; email:string; status:string; notes:string
 day:string; amount:number; fields:Record<string,string>; archived:boolean
 rev:number; updated:string; history:{at:string;by:string;action:string}[]
}
export const modules:Record<string,{
 section:string; label:string; status:string[]; fields:string[]; access:string; money:boolean
}>
export function visible(x:Item,user:Actor):boolean
export function change(input:Partial<Item>,old:Item|null|undefined,user:Actor,now?:string):Item
export const channels:string[]
export function isPR(profile:Item):boolean
export function initialEvent():Item
export type Listing=Pick<Item,'kind'|'id'|'title'|'notes'|'day'|'fields'>
export function publicListings(rows:Item[]):Listing[]
export const outreach:string[]
export function staffRights(profiles:Item[],email:string):{pr:boolean,outreach:boolean}
export function needsReview(x:Item):boolean
