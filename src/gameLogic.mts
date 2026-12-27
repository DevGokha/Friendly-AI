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
export function shortest(walls:number[]){
 const queue=[[0]],seen=new Set([0])
 for(const path of queue){
  const cell=path[path.length-1]
  if(cell===24)return path
  for(let n=0;n<25;n++)if(adjacent(n,cell)&&!walls.includes(n)&&!seen.has(n)){
   queue.push([...path,n]);seen.add(n)
  }
 }
 throw Error('Maze has no path')
}
export function makeRound(round:number){
 const walls=boards[round],best=shortest(walls)
 const points=Array.from({length:9},(_,i)=>{
  const angle=i*2*Math.PI/9+Math.random()*.21
  const radius=32+Math.random()*58
  return {x:150+radius*Math.cos(angle),y:105+radius*Math.sin(angle),radius,blue:Math.random()<.5}
 }).sort((a,b)=>a.radius-b.radius)
 points.forEach((p,i)=>{const r=i<3?35+i*8:70+(i-3)*4; p.x=150+(p.x-150)*r/p.radius;p.y=105+(p.y-105)*r/p.radius;p.radius=r})
 points[3].blue=!points[0].blue
 return {walls,best,points}
}
