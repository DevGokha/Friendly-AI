import {useState} from 'react'
import type {Props} from './Arcade'

function Order({parts,decoys=[],title,win,why,agent=false}:{parts:string[],decoys?:string[],title:string,win:Props['win'],why:string,agent?:boolean}){
 const [chosen,set]=useState<number[]>([]),[hint,tell]=useState('')
 const [choices]=useState(()=>[...parts,...decoys].map((_,i)=>i).sort(()=>Math.random()-.5).reverse())
 const words=[...parts,...decoys]
 function add(i:number){
  const next=[...chosen,i];set(next);tell('')
  if(next.length===parts.length){
   const bad=next.findIndex((v,j)=>words[v]!==parts[j])
   if(bad<0)win(why)
   else tell('Review position '+(bad+1)+'. Try starting that step with “'+parts[bad].split(' ')[0]+'”. Tap a selected piece to remove it.')
  }
 }
 return <><p>{title}</p><small>{agent?'Action budget':'Your sequence'} · {chosen.length}/{parts.length}</small>
 <div className="slots">{chosen.map((i,j)=><button key={i} onClick={()=>{set(chosen.filter(a=>a!==i));tell('')}}>{agent?j+1+'. ':''}{words[i]}</button>)}</div>
 <div className="rack">{choices.map(i=><button key={i} disabled={chosen.includes(i)||chosen.length===parts.length} onClick={()=>add(i)}>{words[i]}</button>)}</div>
 <p role="status">{hint}</p></>
}
export function Tokens({n,win}:Props){
 const sentence=['Robots can learn from examples.','A helpful assistant checks facts before replying.','When data changes, a model may need retraining.'][n]
 return <Order title="Tap the word tokens in order to form a sentence. Tap a placed token to take it back." parts={sentence.split(' ')} win={win} why={sentence+' Here we split on spaces. Real language models can also split words into smaller pieces.'}/>
}
export function Agent({n,win}:Props){
 const [title,...parts]=[
 ['Find the next bus to campus. Ask where the rider is before checking the schedule.','Ask for origin','Look up route','Check timetable','Report departure'],
 ['Draft a reply to a missing parcel enquiry. Verify access before retrieving tracking data.','Read order ID','Verify ownership','Fetch tracking','Draft reply','Request review'],
 ['Schedule a demo with approval. Check availability first and verify the booking before announcing it.','Check calendars','Choose shared slot','Ask for approval','Book room','Verify result','Notify attendees']
 ][n]
 return <Order agent title={title+' Plan the steps in order.'} parts={parts} decoys={['Guess result','Repeat last tool','Skip checks'].slice(0,n+1)} win={win} why="Each tool now has the information and permission it needs. These actions were simulated."/>
}
export function Prompt({n,win}:Props){
 const tasks=[
 ['Summarize a story for a young reader in two bullets.','Summarize the story','For a 9-year-old','Use two bullets'],
 ['Create three beginner quiz questions using only the passage. Put answers last.','Write a quiz','For beginners','Use only the passage','Three questions','Answers at the end'],
 ['Extract events from notes as JSON. Include date and owner, use null for gaps and return no prose.','Extract events','Only from these notes','Return JSON','Include date and owner','Missing values are null','No extra text']
 ][n]
 const [sel,set]=useState<string[]>([]),[hint,tell]=useState('')
 const [choices]=useState(()=>[...tasks.slice(1),'Invent missing details','Use a paragraph','Write for experts','Add commentary'].sort(()=>Math.random()-.5))
 return <><small>Target output</small><p>{tasks[0]}</p><div className="slots">{sel.join('. ')||'Pick instructions to improve your prompt.'}</div><div className="rack">{choices.map(s=><button key={s} aria-pressed={sel.includes(s)} onClick={()=>{set(sel.includes(s)?sel.filter(x=>x!==s):[...sel,s]);tell('')}}>{s}</button>)}</div>
 <button className="primary" onClick={()=>{const extra=sel.find(x=>!tasks.includes(x)),missing=tasks.slice(1).filter(x=>!sel.includes(x));if(extra)tell('Conflicting instruction: '+extra);else if(missing.length)tell(missing.length+' missing requirements. Check the audience, source and format.');else win('Your prompt passed every rule. The output requirements are now explicit.')}}>Test prompt</button><p role="status">{hint}</p><small>Rule-based scoring</small></>
}
export function Sentiment({n,win}:Props){
 const sets=[
 [['My new lamp is perfect!',0],['The box arrived broken.',1],['The box has two cables.',2]],
 [['Great camera, terrible battery.',3],['I expected worse. This is lovely!',0],['I waited all week and it never arrived.',1],['The café opens at 8.',2]],
 [['Wonderful, another crash during my presentation.',1],['The wait was awful but the staff saved the day.',3],['I cannot recommend this enough!',0],['The replacement weighs 2 kg.',2],['I love the fit but the seams tore.',3]]
 ] as const
 const [i,next]=useState(0),[hint,tell]=useState('')
 const [line,answer]=sets[n][i]
 return <><small>Review {i+1} of {sets[n].length}</small><blockquote>“{line}”</blockquote><p>Which sentiment fits the whole review?</p><div className="rack">{['Positive','Negative','Neutral','Mixed'].map((s,j)=><button key={s} onClick={()=>{if(j!==answer)return tell('Look at the entire message, including any contrast or sarcasm.');if(i+1===sets[n].length)win('You distinguished opinions, mixed reactions and plain facts.');else{tell('Correct!');next(i+1)}}}>{s}</button>)}</div><p role="status">{hint}</p></>
}
export function Documents({n,win}:Props){
 const docs=['The brass key opens the east tower.','The blue chest is on floor 4.','The vault code starts with 8.','The vault code ends with the chest floor.','The west tower closes at 4.','The copper key opens the garden.','The red chest is on floor 2.']
 const [q,needed,answers]=[
 ['Which tower does the brass key open?',[0],['West','East','Garden']],
 ['Which tower does the brass key open, and what is the blue chest’s floor?',[0,1],['East · 4','West · 4','East · 2']],
 ['The two-digit vault code uses the blue chest. What is it?',[1,2,3],['82','48','84']]
 ] as const satisfies readonly (readonly [string,readonly number[],readonly string[]])[]
 const [picked,set]=useState<number[]>([]),[hint,tell]=useState('')
 const [order]=useState(()=>[0,1,2,3,4,5,6].sort(()=>Math.random()-.5))
 return <><p>{q}</p><small>Retrieve {needed.length} clues · {picked.length} selected</small><div className="rack">{order.map(i=><button key={i} aria-pressed={picked.includes(i)} onClick={()=>{set(picked.includes(i)?picked.filter(x=>x!==i):[...picked,i]);tell('')}}>{docs[i]}</button>)}</div>
 <small>Unlock the vault</small><div className="rack">{answers.map((s,i)=><button key={s} onClick={()=>{if(picked.length!==needed.length||!needed.every(x=>picked.includes(x)))tell('Choose only the passages needed to justify your answer.');else if(i!==[1,0,2][n])tell('Your evidence is right. Check the answer.');else win('You found the answer and retrieved every passage needed to support it.')}}>{s}</button>)}</div><p role="status">{hint}</p></>
}
export function Data({n,win}:Props){
 const [rows]=useState(()=>['A · 25','B · 16','A · 25','C · —','D · 88',...['E · −4','F · 101','B · 16','G · —'].slice(0,n*2)].sort(()=>Math.random()-.5))
 const [gone,set]=useState<number[]>([]),[hint,tell]=useState('')
 const [start]=useState(Date.now)
 return <><p>Race the clock. Tap to cross out missing scores, scores outside 0–100 and duplicate rows. Keep one copy of each valid row.</p><div className="rack">{rows.map((r,i)=><button className={gone.includes(i)?'strike':''} key={i} onClick={()=>set(gone.includes(i)?gone.filter(j=>j!==i):[...gone,i])}>{r}</button>)}</div>
 <button className="primary" onClick={()=>{const left=rows.filter((_,i)=>!gone.includes(i));if(left.length===3&&['A · 25','B · 16','D · 88'].every(x=>left.includes(x)))win('Clean dataset in '+((Date.now()-start)/1000).toFixed(1)+' seconds. Three distinct valid records remain.');else tell('Check the range and make sure A, B and D each appear once.')}}>Check dataset</button><p role="status">{hint}</p></>
}
export function Author({n,win}:Props){
 const [line,generated,credit]=[
 ['Call me Ishmael.','Call me the last sailor of autumn.','Herman Melville, Moby-Dick (1851)'],
 ['Marley was dead: to begin with.','Dawn shook a little gold into the empty square.','Charles Dickens, A Christmas Carol (1843)'],
 ['It was the best of times, it was the worst of times,','It was a sharp grey noon in March, and every bell was silent.','Charles Dickens, A Tale of Two Cities (1859)']
 ][n]
 const [flip]=useState(()=>Math.random()<.5),[hint,tell]=useState('')
 return <><p>Which line is from a published human author? Its partner was written by AI for this game.</p>{(flip?[generated,line]:[line,generated]).map(s=><button key={s} className="answer" onClick={()=>s===line?win(credit+'. The source establishes authorship. Style alone cannot reliably identify AI writing.'):tell('That was the generated line. Try the other one.')}>{s}</button>)}<p role="status">{hint}</p></>
}
