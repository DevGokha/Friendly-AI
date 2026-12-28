import {store} from './account.mts'
export const names=['First light','Neon docks','Twin peaks','Solar drift','Mirror bay','Signal switch','Nova pass','Prism storm','Orbit rush','Last transmission']
export function stage(n:number){
 const count=10+n
 const interval=1.54-n*.076
 const goal=Math.ceil(count*(.5+n*.025))
 return {count,interval,goal}
}
export function waves(n:number){
 const {count,interval}=stage(n)
 let lane=1
 return Array.from({length:count},(_,i)=>{
  const other=[0,1,2].filter(x=>x!==lane)
  lane=i===0?1:other[Math.floor(Math.random()*2)]
  const target=n<3?0:n<5?1:Math.floor(i/(n<8?5:4))%2
  const hazard=(lane+1+Math.floor(Math.random()*2))%3
  return {time:2.8+i*interval,lane,target,hazard,third:n<2?-1:n<4?2:1-target}
 })
}
export function rank(n:number,hits:number){
 const {count,goal}=stage(n)
 return hits<goal?0:hits===count?3:hits>=Math.ceil(count*.85)?2:1
}
export function records(){
 try{const a=JSON.parse(store.getItem('friendly-sprint')||'[]')
 return names.map((_,i)=>Number.isInteger(a[i])&&a[i]>=0&&a[i]<=3?a[i]:0)}
 catch{return names.map(()=>0)}
}
