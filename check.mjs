import {readdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const files=readdirSync('src/lessons').filter(x=>x.endsWith('.mdx'))
const ids=new Set(), orders=new Set(), topics=new Set()
for(const f of files){
 const [,head,body]=readFileSync('src/lessons/'+f,'utf8').split('---')
 const l=Object.fromEntries(head.trim().split('\n').map(line=>{let i=line.indexOf(':');return [line.slice(0,i),JSON.parse(line.slice(i+1))]}))
 assert(body.trim()&&l.title&&l.why&&l.task&&l.question&&l.solution)
 assert(l.options[l.correct]&&new Set(l.options).size===3&&l.flow.length===3)
 ids.add(l.id); orders.add(l.order); topics.add(l.category);assert(l.options.length===3)
}
assert(files.length===50&&topics.size===11&&files.every((_,i)=>orders.has(i))&&files.every((_,i)=>ids.has(i)))
console.log(files.length+' lessons checked')

const {makeRound,adjacent}=await import('./src/gameLogic.mts')
for(let i=0;i<5;i++){
 const {walls,best}=makeRound(i)
 assert.equal(best[0],0)
 assert.equal(best.at(-1),24)
 assert(best.every((cell,n)=>!walls.includes(cell)&&(!n||adjacent(best[n-1],cell))))
 console.log('Maze',i+1,best.length-1,'moves')
 for(let n=0;n<100;n++){
  const {points}=makeRound(i)
  assert(points.length===9 && points[2].radius<points[3].radius)
  assert(points.some(p=>p.blue)&&points.some(p=>!p.blue))
 }
}
const {waves,stage,rank}=await import('./src/sprint.mts')
for(let n=0;n<10;n++){
 const {goal,count}=stage(n)
 assert.equal(rank(n,goal-1),0)
 assert.equal(rank(n,goal),1)
 assert.equal(rank(n,count),3)
 for(let run=0;run<100;run++){
  const rows=waves(n)
  assert.equal(rows.length,count)
  rows.forEach((row,i)=>{
   assert(row.lane!==row.hazard&&row.lane>=0&&row.lane<=2)
   assert(i===0||row.time>rows[i-1].time+.8)
  })
 }
}
for(let tier=1;tier<=2;tier++)for(let i=0;i<5;i++){
 const {best,stops,walls}=makeRound(i,tier)
 assert.equal(stops.length,tier)
 assert(best.every((cell,n)=>!walls.includes(cell)&&(!n||adjacent(best[n-1],cell))))
 assert.equal(best.reduce((i,n)=>n===stops[i]?i+1:i,0),tier)
}
console.log('10 Sprint stages and 15 maze routes checked')

import {recognize,references,policy,traffic,chooseLane,breed} from './src/arcade/logic.mts'
for(const [key,points] of Object.entries(references))assert.equal(recognize(points),key)
for(const [n,weight] of [1,1.4,.7].entries()){
 const path=policy(n+3,10,-10)
 assert.equal(path.at(-1),(n+3)**2-1)
 assert.ok(traffic(n,weight).every(h=>Math.max(h.x,h.y)<=6))
}
assert.equal(chooseLane([[0,1],[1,2]],1),2)
assert.ok(breed([6,4],7).includes(7))
console.log('Arcade simulations passed')
