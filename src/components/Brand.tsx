import {useId} from "react"
import logo from '../official.webp'
export function Brand({full=false,light=false}:{full?:boolean,light?:boolean}){
 const id='ink'+useId().replace(/[^a-z0-9]/gi,'')
 const part=(box:string,key:string)=><svg aria-hidden="true" viewBox={box}><defs><filter id={id+key} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={'0 0 0 0 '+(light?1:.13)+' 0 0 0 0 '+(light?1:.1)+' 0 0 0 0 '+(light?1:.075)+' -0.29 -0.88 -0.09 0 1.18'}/></filter></defs><image filter={'url(#'+id+key+')'} href={logo} width="1536" height="1536"/></svg>
 return <span role="img" aria-label="OMNEEL TECH PRIVATE LIMITED" className={'om-brand'+(light?' om-light':'')+(full?' om-full':'')}>
 {full?part("270 390 1000 755","all"):<>{part("484 392 572 464","om")}{part("272 936 996 208","name")}</>}
 </span>
}
