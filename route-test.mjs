import {strict as assert} from 'node:assert'
import {resolvePage} from './src/route.ts'
for(const [url,page] of [
 ['/community','community'],['/community/','community'],['/community?from=menu#participate','community'],
 ['/','home'],['/index.html','home'],['/index.html?utm_source=linkedin#event','home'],
 ['/?ref=home','home'],['/#product','home'],['/explore','tour'],['/explore/#roadmap','tour'],
 ['/login/','account'],['/admin','account'],['/#admin','account']
]){
 const {pathname,hash}=new URL(url,'https://www.omneeltech.world')
 assert.equal(resolvePage(pathname,hash),page,url)
}
console.log('Company homepage, product tour, anchors and login routing passed')
