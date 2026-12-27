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
