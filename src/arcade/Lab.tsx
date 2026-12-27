import {useEffect,useState} from 'react'
import {Bot,Car,Flag,OctagonX,Gem,TreePine,Bug,TrafficCone} from 'lucide-react'
import {policy,traffic,breed,chooseLane} from './logic.mts'
import type {Props} from './Arcade'
function Range({title,v,set,min=0,max=10,step=1}:{title:string,v:number,set:(x:number)=>void,min?:number,max?:number,step?:number}){
 return <label className="tune">{title} <b>{v}</b><input type="range" min={min} max={max} step={step} value={v} onChange={e=>set(+e.target.value)}/></label>
}
export function Neural({n,win}:Props){
 const [weights,set]=useState([0,0]),[threshold,tune]=useState(1)
 const inputs=[[0,0],[1,0],[0,1],[1,1]]
 const outputs=inputs.map(([x,y])=>Number(weights[0]*x+weights[1]*y>=threshold))
 const targets=[[0,1,1,1],[0,0,0,1],[0,1,0,0]][n]
 return <><p>Make the neuron predict {['A OR B','A AND B','A AND NOT B'][n]}. Tap each input to cycle through disconnected, +1 and −1. An output fires when the weighted sum reaches the threshold.</p>
 <div className="wires">{weights.map((w,i)=><button key={i} onClick={()=>set(weights.map((v,j)=>i===j?(v===1?-1:v+1):v))}>{i?'B':'A'} · {w===0?'Off':w>0?'+1':'−1'}</button>)}<div>Σ ≥ {threshold}</div></div>
 <Range title="Threshold" min={1} max={2} v={threshold} set={tune}/>
 <table><thead><tr><th>A</th><th>B</th><th>Goal</th><th>Output</th></tr></thead><tbody>{inputs.map(([x,y],i)=><tr key={i}><td>{x}</td><td>{y}</td><td>{targets[i]}</td><td>{outputs[i]} {outputs[i]===targets[i]?'✓':'×'}</td></tr>)}</tbody></table>
 <button className="primary" disabled={!outputs.every((o,i)=>o===targets[i])} onClick={()=>win('All four predictions match. Weights control each connection and the threshold decides when the neuron fires.')}>Verify network</button></>
}
export function Duel({n,win}:Props){
 const max=n+2,[left,set]=useState((max+1)*(n+2)+1+n),[log,tell]=useState('Your move.')
 function take(k:number){
  const next=left-k
  if(!next)return win('Last crystal secured! Leaving a multiple of '+(max+1)+' forces the robot into a losing position.')
  const ai=next%(max+1)||1+Math.floor(Math.random()*Math.min(next,max))
  set(next-ai);tell('You took '+k+'. The robot took '+ai+'. '+(next===ai?'Robot wins. Restart for a rematch.':'Your move.'))
 }
 return <><p>Grab the last crystal to win. Take 1 to {max} per turn. The robot looks for a move that forces a win.</p><small>{left} crystals left</small><div className="gems">{Array.from({length:left},(_,i)=><Gem key={i}/>)}</div><p role="status">{log}</p><div className="rack">{Array.from({length:max},(_,i)=><button key={i} disabled={left<=i} onClick={()=>take(i+1)}>Take {i+1}</button>)}</div><details><summary>Strategy hint</summary>Leave a multiple of {max+1}. After each robot move, take enough to make the two moves add up to {max+1}.</details></>
}
export function Driving({n,win}:Props){
 const lanes=3+n, [samples,set]=useState<number[][]>([]),[road,change]=useState<number[]>([]),[i,move]=useState(-1)
 const running=i>=0&&i<road.length,blocked=running?road[i]:samples.length%lanes
 const lane=chooseLane(samples,blocked),safe=(a:number,b:number)=>a!==b&&Math.abs(a-b)<=1
 useEffect(()=>{
  if(!running)return
  const timer=setTimeout(()=>{
   if(!safe(blocked,lane))move(-2)
   else if(i===road.length-1){move(-1);win('The car passed all '+road.length+' tests. Its lookup policy memorized the safe action for each obstacle position. It cannot handle unseen road rules.')}
   else move(i+1)
  },630)
  return ()=>clearTimeout(timer)
 },[i,road])
 return <><p>Teach a simple steering policy. For each cone, select a neighbouring lane, exactly one lane away. Then run a random test course.</p>
 <small>{running?'Test '+(i+1)+' of '+road.length:'Training examples '+samples.length+'/'+lanes}</small>
 <div className="highway">{Array.from({length:lanes},(_,j)=><button key={j} disabled={running||samples.length===lanes} onClick={()=>set([...samples,[blocked,j]])}>{j===blocked&&<TrafficCone/>}{j===(running?lane:blocked)&&<Car/>}<b>{j+1}</b></button>)}</div>
 <p>{samples.map(([x,y])=>'Cone '+(x+1)+' → '+(y+1)).join(' · ')}</p>
 {i===-2&&<p>Test failed. A lane choice hit a cone or crossed too far. Clear the examples and teach again.</p>}
 <div className="rack"><button disabled={running} onClick={()=>{set([]);move(-1)}}>Clear examples</button><button disabled={running||samples.length!==lanes} onClick={()=>{change(Array.from({length:lanes*2},(_,i)=>i%lanes).sort(()=>Math.random()-.5));move(0)}}>Test drive</button></div></>
}
export function Evolution({n,win}:Props){
 const target=[7,2,11][n],limit=[5,6,7][n]
 const [pop,set]=useState(n===1?[9,8,6,10,7,11]:[1,2,3,4,2,5]),[gen,advance]=useState(0),[sel,pick]=useState<number[]>([])
 const fit=(v:number)=>Math.max(0,100-10*Math.abs(v-target))
 function grow(){
  const parents=sel.map(i=>pop[i]),next=breed(parents,target)
  set(next);advance(gen+1);pick([])
  if(next.includes(target))win('A creature reached 100% fitness in '+(gen+1)+' generations. Selection, crossover and mutation moved the population toward the habitat target.')
 }
 return <><p>Breed a beetle with wing size {target} in {limit} generations. Select two parents. The fitter parent survives, and offspring inherit a mix of traits with mutations.</p><small>Generation {gen}/{limit} · Target {target}</small>
 <div className="bugs">{pop.map((v,i)=><button key={i} aria-pressed={sel.includes(i)} onClick={()=>pick(sel.includes(i)?sel.filter(x=>x!==i):[...sel.slice(-1),i])}><Bug style={{width:24+v*2,height:28+v,color:sel.includes(i)?'white':'hsl('+v*26+',60%,44%)'}}/>{v} · {fit(v)}%</button>)}</div>
 <button disabled={sel.length!==2||gen>=limit} className="primary" onClick={grow}>Breed next generation</button>{gen===limit&&<p>Generation limit reached. Restart and pick parents closer to the target.</p>}</>
}
export function Gradient({n,win}:Props){
 const [x,set]=useState(4),[rate,tune]=useState(.1),[moves,step]=useState(0),[trail,add]=useState([4])
 const a=[1,2,3][n],limit=5-n
 function descend(){
  const value=x-rate*2*a*x
  set(value);step(moves+1);add([...trail,value])
  if(Math.abs(value)<.18)win('Reached the valley in '+(moves+1)+' steps. The gradient was 2 × '+a+' × x. Subtracting a scaled gradient moved you toward zero.')
 }
 return <><p>Get within 0.18 of zero in {limit} steps. Loss = {a} × x². A big learning rate can overshoot the minimum.</p>
 <svg className="valley" viewBox="0 0 300 150"><path d="M15 12Q150 264 285 12" stroke="#6e4cd6" strokeWidth="4" fill="none"/>{trail.map((v,i)=><circle key={i} cx={150+30*v} cy={138-6.222*v*v} r={i===moves?8:4} fill={i===moves?'#e55b26':'#6846db'}/>)}</svg>
 <p>Position {x.toFixed(2)} · Loss {(a*x*x).toFixed(2)} · {limit-moves} steps left</p><Range title="Learning rate" min={.01} max={.6} step={.01} v={rate} set={tune}/>
 <button disabled={moves>=limit||Math.abs(x)>4.5} className="primary" onClick={descend}>Take a step</button>{(moves>=limit||Math.abs(x)>4.5)&&<p>Off course. Restart and try a rate near 1 divided by {2*a}.</p>}</>
}
export function Traffic({n,win}:Props){
 const [weight,tune]=useState(.3),[frame,set]=useState(-1)
 const history=traffic(n,weight),limit=[6,6,6][n],active=frame>=0&&frame<12
 const view=history[Math.min(frame,11)]||{x:3,y:3,horizontal:false}
 const peak=Math.max(...history.map(h=>Math.max(h.x,h.y)))
 useEffect(()=>{
  if(!active)return
  const timer=setTimeout(()=>{if(frame===11&&peak<=limit)win('Twelve cycles cleared. Your rule served the highest weighted queue and kept the longest wait line at '+peak+' cars.');else set(frame+1)},320)
  return ()=>clearTimeout(timer)
 },[frame])
 return <><p>Keep both queues at {limit} cars or fewer for 12 cycles. The controller picks east if its queue × weight is at least as large as the north queue. Each green clears up to six cars.</p>
 <small>{['Balanced traffic','East rush hour','North rush hour'][n]} · Cycle {Math.min(frame+1,12)}</small>
 {[view.x,view.y].map((v,i)=><div className="queue" key={i}><b>{i?'North':'East'} · {v} {frame>=0&&view.horizontal===(i===0)?'🟢':'🔴'}</b><div>{Array.from({length:v},(_,j)=><Car key={j}/>)}</div></div>)}
 {!active&&<><Range title="East weight" min={.1} max={3} step={.1} v={weight} set={v=>{tune(v);set(-1)}}/><button className="primary" onClick={()=>set(0)}>Run simulation</button></>}
 {frame===12&&<p>Peak queue was {peak}. Try a weight near {[1,1.4,0.7][n]}.</p>}</>
}
export function Rewards({n,win}:Props){
 const size=n+3,goal=size*size-1
 const [reward,set]=useState(0),[trap,tune]=useState(8),[path,show]=useState<number[]>([]),[i,step]=useState(0)
 const moving=i<path.length-1
 useEffect(()=>{
  if(!moving)return
  const timer=setTimeout(()=>{if(i+2===path.length&&path[i+1]===goal)win('Your robot reached the flag. Q-learning used repeated trial runs to estimate which moves lead to higher future rewards.');else step(i+1)},240)
  return ()=>clearTimeout(timer)
 },[i,path])
 return <><p>Train a robot to reach the flag and avoid the red trap. Every step costs 0.2. Set the terminal rewards, then watch its learned route.</p>
 <div className="maze" style={{gridTemplateColumns:'repeat('+size+',1fr)'}}>{Array.from({length:goal+1},(_,j)=><button key={j} disabled className={path.slice(0,i).includes(j)?'visited':''}>{j===(path[i]??0)?<Bot/>:j===goal?<Flag/>:j===goal-1?<OctagonX color="#dc2048"/>:null}</button>)}</div>
 {!moving&&<><Range title="Flag reward" min={-10} v={reward} set={set}/><Range title="Trap reward" min={-10} v={trap} set={tune}/><button className="primary" onClick={()=>{step(0);show(policy(size,reward,trap))}}>Train 800 episodes</button>{path.length>0&&<p>Try increasing the flag reward and making the trap penalty negative.</p>}</>}
 </>
}
