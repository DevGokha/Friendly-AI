const pi=Math.PI
export const references:Record<string,number[][]>={
 circle:Array.from({length:41},(_,i)=>[50+50*Math.cos(i*pi/20),50+50*Math.sin(i*pi/20)]),
 triangle:[[50,0],[0,100],[100,100],[50,0]],
 square:[[0,0],[100,0],[100,100],[0,100],[0,0]],
 house:[[0,40],[50,0],[100,40],[100,100],[0,100],[0,40],[100,40]],
 heart:[[50,20],[30,0],[5,12],[0,40],[50,100],[100,40],[95,12],[70,0],[50,20]]
}
function densify(path:number[][]){
 return path.slice(1).flatMap(([x,y],i)=>Array.from({length:Math.ceil(Math.hypot(x-path[i][0],y-path[i][1])/3)},(_,j)=>{const t=j/Math.ceil(Math.hypot(x-path[i][0],y-path[i][1])/3);return [x+(path[i][0]-x)*t,y+(path[i][1]-y)*t]}))
}
function distance(a:number[][],b:number[][]){
 return a.reduce((sum,[x,y])=>sum+Math.min(...b.map(([u,v])=>Math.hypot(x-u,y-v))),0)/a.length
}
export function recognize(input:number[][]){
 const points=input.slice(0,2000)
 if(points.length<3)return ''
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y
 if(Math.min(w,h)<22)return ''
 const norm=densify(points.map(([a,b])=>[(a-x)*100/w,(b-y)*100/h]))
 const sample=norm.filter((_,i)=>i%Math.ceil(norm.length/250)===0)
 let best=19,label=''
 for(const [name,shape] of Object.entries(references)){
  const model=densify(shape)
  const d=distance(model,sample)+distance(sample,model)
  if(d<best){best=d;label=name}
 }
 return label
}
export function policy(size:number,reward:number,penalty:number){
 // Learn state-action values by exploring a small grid, then follow the greedy policy.
 const goal=size*size-1,trap=goal-1
 const q=Array.from({length:goal+1},()=>[0,0,0,0])
 function move(s:number,a:number){
  return [s%size===size-1?s:s+1,s>=goal-size+1?s:s+size,s%size?s-1:s,s<size?s:s-size][a]
 }
 let seed=21
 function rand(){seed=(seed*16807)%2147483647;return seed%4}
 for(let episode=0;episode<800;episode++){
  let s=0
  for(let j=0;j<60;j++){
   const a=rand(),to=move(s,a),done=to===goal||to===trap
   const target=done?(to===goal?reward:penalty):-.2+.9*Math.max(...q[to])
   q[s][a]+=.45*(target-q[s][a])
   s=to
   if(done)break
  }
 }
 const path=[0]
 for(let j=0;j<goal+2;j++){
  const s=path[path.length-1],next=move(s,q[s].indexOf(Math.max(...q[s])))
  path.push(next)
  if(next===goal||next===trap)break
 }
 return path
}
export function traffic(n:number,weight:number){
 let x=3,y=3
 const history=[]
 for(let i=0;i<12;i++){
  const horizontal=x*weight>=y
  x=Math.max(0,x-(horizontal?6:0));y=Math.max(0,y-(horizontal?0:6))
  x+=[2,3,1][n]+Number(i%(n===2?3:4)===0)
  y+=[2,1,3][n]+Number(i%(n===2?4:3)===0)
  history.push({x,y,horizontal})
 }
 return history
}
export function breed(pop:number[],target:number){
 const sorted=pop.slice().sort((a,b)=>Math.abs(target-a)-Math.abs(target-b))
 const [a,b]=sorted
 return [a,b,Math.round((a+b)/2),a-1,a+1,a+(Math.random()<.5?2:-2)].map(v=>Math.max(1,Math.min(12,v)))
}
export function chooseLane(samples:number[][],blocked:number){
 const known=samples.find(([x])=>x===blocked)
 return known?.[1]??1
}
