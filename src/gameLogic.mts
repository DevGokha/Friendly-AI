const boards=[
 [2,7,11,12,13,18,21],
 [5,6,8,11,13,17,18,23],
 [1,3,6,8,13,15,19,21],
 [2,4,7,9,10,12,15,19,22],
 [1,6,8,13,15,16,18,21,23]
]
export function adjacent(n:number,m:number){
 return Math.abs(n%5-m%5)+Math.abs(Math.floor(n/5)-Math.floor(m/5))===1
}
export function shortest(walls:number[],from=0,to=24){
 const queue=[[from]],seen=new Set([from])
 for(const path of queue){
  const cell=path[path.length-1]
  if(cell===to)return path
  for(let n=0;n<25;n++)if(adjacent(n,cell)&&!walls.includes(n)&&!seen.has(n)){
   queue.push([...path,n]);seen.add(n)
  }
 }
 throw Error('Maze has no path')
}
export function makeRound(round:number,tier=0){
 const walls=boards[round],best=shortest(walls)
 const stops:number[]=[]
 for(let step=0;step<tier;step++){
  const from=stops.at(-1)??0
  let far=0,target=-1
  for(let n=1;n<24;n++){
   if(walls.includes(n)||stops.includes(n))continue
   try{
    const len=shortest(walls,from,n).length+shortest(walls,n).length
    if(len>far){target=n;far=len}
   }catch{}
  }
  stops.push(target)
 }
 const route=[0]
 for(const stop of [...stops,24])route.push(...shortest(walls,route.at(-1),stop).slice(1))
 const points=Array.from({length:9},(_,i)=>{
  const angle=i*2*Math.PI/9+Math.random()*.21
  const radius=32+Math.random()*58
  return {x:150+radius*Math.cos(angle),y:105+radius*Math.sin(angle),radius,blue:Math.random()<.5}
 }).sort((a,b)=>a.radius-b.radius)
 points.forEach((p,i)=>{const r=i<3?35+i*8:70+(i-3)*4; p.x=150+(p.x-150)*r/p.radius;p.y=105+(p.y-105)*r/p.radius;p.radius=r})
 points[3].blue=!points[0].blue
 return {walls,best:tier?route:best,points,stops}
}
