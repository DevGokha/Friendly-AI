import {useState,useRef,useEffect} from 'react'
import {Bike,TreePine,Cloud,Sun,Bird,Flower2,Car,House,Box,Check,X} from 'lucide-react'
import type {Props} from './Arcade'
import {recognize} from './logic.mts'
export function Sketch({n,win}:Props){
 const canvas=useRef<HTMLCanvasElement>(null),pen=useRef(false),points=useRef<number[][]>([])
 const [feedback,tell]=useState('')
 const target=['circle','triangle','house'][n]
 return <><p>Draw a {target} on the pad. {n===2?'Use a square with a triangular roof. Leave out windows and doors.':'Make a closed outline.'}</p>
 <canvas className="drawpad" width="400" height="300" aria-label="Drawing pad" ref={canvas} onPointerDown={e=>{pen.current=true;e.currentTarget.setPointerCapture(e.pointerId);const b=e.currentTarget.getBoundingClientRect();const c=e.currentTarget.getContext('2d')!;c.beginPath();c.moveTo((e.clientX-b.left)*400/b.width,(e.clientY-b.top)*300/b.height)}} onPointerMove={e=>{
 if(!pen.current)return
 const b=e.currentTarget.getBoundingClientRect(),c=e.currentTarget.getContext('2d')!,x=(e.clientX-b.left)*400/b.width,y=(e.clientY-b.top)*300/b.height
 points.current.push([x,y]);c.lineTo(x,y);c.lineWidth=6;c.lineCap='round';c.strokeStyle='#4e35c5';c.stroke()
 }} onPointerUp={()=>pen.current=false} onPointerCancel={()=>pen.current=false}/>
 <div className="rack"><button onClick={()=>{points.current=[];canvas.current?.getContext('2d')?.clearRect(0,0,400,300);tell('')}}>Clear pad</button><button className="primary" onClick={()=>{
 const guess=recognize(points.current)
 if(guess===target)win('Recognized a '+guess+'! A nearest-template classifier compared your outline with five reference shapes on your device.')
 else tell(guess?'My guess is '+guess+'. Clear the pad and try a simpler outline.':'Draw a larger, clearer outline and try again.')
 }}>Recognize</button></div><p role="status">{feedback}</p><p>Local shape recognition · Circle, square, triangle, house or heart. Your drawing stays on this device.</p></>
}
const objects=[['Sun',Sun,83,14],['Bird',Bird,31,16],['Cloud',Cloud,52,11],['House',House,65,47],['Tree',TreePine,15,48],['Bike',Bike,32,72],['Car',Car,76,81],['Flower',Flower2,49,57]] as const
export function Vision({n,win}:Props){
 const [found,set]=useState<number[]>([]),[active,focus]=useState(-1),[hint,tell]=useState('')
 const [order]=useState(()=>objects.map((_,i)=>i).sort(()=>Math.random()-.5))
 const targets=[[4,3],[1,5,7,2],[0,1,2,3,4,5,6,7]][n]
 return <><p>Find and label {targets.length} objects. Tap an object, then choose its label.</p>
 <small>{found.length} tagged · {n===0?'Buildings and trees':n===1?'Bird, bike, flower and cloud':'Everything in the scene'}</small>
 <div className="scene">{objects.map(([name,Icon,x,y],i)=><button key={name} style={{left:(n===1?100-x:x)+'%',top:y+'%'}} aria-label={'Object '+(i+1)} disabled={found.includes(i)} className={found.includes(i)?'found':active===i?'picked':''} onClick={()=>{focus(i);tell('')}}><Icon/>{found.includes(i)&&<b>{name}</b>}</button>)}</div>
 <div className="rack">{order.map(i=><button key={i} disabled={active<0||found.includes(i)} onClick={()=>{
 if(!targets.includes(active))return tell('Choose an object from the current mission.')
 if(active!==i)return tell('Look again at the highlighted outline.')
 set([...found,i]);focus(-1);tell('Correct label!')
 if(found.length+1===targets.length)win('Every target has a location and a class. Those two pieces form an object detection annotation.')
 }}>{objects[i][0]}</button>)}</div><p role="status">{hint}</p></>
}
export function FactoryGame({n,win}:Props){
 const [index,set]=useState(0),[hits,score]=useState(0),[active,run]=useState(false),[feedback,tell]=useState(''),[end,finish]=useState(false)
 const total=6+n*2,goal=total-1,duration=4200-n*1050
 const [parts]=useState(()=>Array.from({length:total},(_,i)=>i%2===0?0:1+Math.floor(Math.random()*(n+1))).sort(()=>Math.random()-.5))
 function judge(defect?:boolean){
  const ok=defect===(parts[index]!==0),count=hits+Number(ok)
  score(count);tell(ok?'Correct':defect===undefined?'Too slow!':'Wrong bin')
  if(index+1===total){
   run(false);finish(true)
   if(count>=goal)win(count+' of '+total+' parts sorted correctly. You checked shape, colour and missing features.')
  }else set(index+1)
 }
 const part=parts[index]
 return <><p>Good crates are purple with a white check. Reject an X, a missing check or an orange crate. Sort at least {goal} of {total}.</p>
 <small>Part {index+1}/{total} · {hits} correct</small>
 <div className="belt">{active?<div key={index} className="crate" style={{animationDuration:duration+'ms',background:part===3?'#c54e15':'#7048da'}} onAnimationEnd={()=>judge()}><Box/>{part===1?<X/>:part!==2?<Check/>:null}</div>:<b>{end?'Line stopped. Restart to try again.':'Inspection line ready'}</b>}</div>
 {!active&&!end?<button className="primary" onClick={()=>run(true)}>Start belt</button>:<div className="rack">{['Accept','Reject'].map((s,i)=><button key={i} disabled={!active} onClick={()=>judge(!!i)}>{s}</button>)}</div>}<p role="status">{feedback}</p></>
}
const centres=[[18,24],[81,74],[76,22],[21,77]]
export function Clusters({n,win}:Props){
 const [points]=useState(()=>centres.slice(0,n+2).flatMap(([x,y],group)=>Array.from({length:4},(_,i)=>({x:x+(i%2?8:-8)+Math.random()*3,y:y+(i<2?-10:10)+Math.random()*3,group}))))
 const [assigned,set]=useState<Record<number,number>>({}),[color,choose]=useState(0),[hint,tell]=useState('')
 const labels=['A','B','C','D'].slice(0,n+2),colors=['#6142dc','#ba4224','#006d60','#354761']
 return <><p>Group nearby dots. Pick a team, then tap its dots. Use one team per cluster. Team names can be in any order.</p>
 <div className="rack">{labels.map((s,i)=><button key={s} style={{background:colors[i],color:'white'}} aria-pressed={i===color} onClick={()=>choose(i)}>Team {s}</button>)}</div>
 <div className="scatter">{points.map(({x,y},i)=><button aria-label={'Dot '+(i+1)} key={i} style={{left:x+'%',top:y+'%',background:colors[assigned[i]]||'#fff',color:assigned[i]==null?'#333':'white'}} onClick={()=>set({...assigned,[i]:color})}>{labels[assigned[i]]||'•'}</button>)}</div>
 <button className="primary" onClick={()=>{const groups=labels.map((_,g)=>new Set(points.map((p,i)=>p.group===g?assigned[i]:null).filter(x=>x!==null)))
 if(Object.keys(assigned).length<points.length)return tell('There are unassigned dots.')
 if(groups.every(s=>s.size===1)&&new Set(Object.values(assigned)).size===labels.length)win('All clusters matched! Nearby points form groups even without labels.')
 else tell('One cluster is split or two groups share a label. Tap a dot to repaint it.')
 }}>Check clusters</button><p role="status">{hint}</p></>
}
