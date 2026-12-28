import {store} from './account.mts'
import {Library,Stage,entries} from './arcade/Arcade'
import Sprint,{SprintBanner} from './Sprint.tsx'
import {makeRound,adjacent} from './gameLogic.mts'
import {useState} from 'react'
import {Bot,Flag,RotateCcw,Check,Search,Trophy,Gamepad2,Star,Undo2} from 'lucide-react'
import './games.css'

const games=[
 {key:'robot',title:'Robot Route',topic:'Pathfinding',desc:'Guide a robot through five mazes. Can you match the shortest route?',lesson:43},
 {key:'class',title:'Guess the Class',topic:'Machine learning',desc:'Find the closest neighbours and predict which team wins their vote.',lesson:11},
 {key:'detective',title:'Fact Detective',topic:'Generative AI',desc:'Compare a generated summary with the evidence. Spot the invented details.',lesson:7}
]
const notes=[
 ['The science fair is on Friday. The venue is still being discussed.','The science fair will take place in the main hall on Friday.',false,'The day is confirmed, but the note gives no venue.'],
 ['The library lends four books to each student for two weeks.','Students may borrow up to four books for 14 days.',true,'Two weeks is 14 days, and the limit is four books.'],
 ['A robot inspected six ducts before lunch and four more after lunch.','The robot inspected ten ducts in total.',true,'Six plus four gives ten inspections. A valid calculation can support a claim.'],
 ['Nina suggested moving the coding class to Tuesday. The group will vote tomorrow.','The group agreed to move the class to Tuesday.',false,'A proposal is not a decision. The vote has yet to happen.'],
 ['Of the 30 workshop attendees, 18 used Python.','The other 12 attendees used JavaScript.',false,'Twelve did not use Python. There is no evidence about which language they used.'],
 ['The café sold 15 cakes on Monday and 12 on Tuesday.','Tuesday sales were 20% lower than Monday sales.',true,'The drop was 3 out of 15 cakes, which is 20%.'],
 ['A camera flagged 20 frames. Reviewers found scratches in 16 of them.','The camera found every scratch in the footage.',false,'We need to check the unflagged frames for missed scratches.'],
 ['Sam booked two seats for the morning show. The booking confirmation lists row C.','Both reserved seats are in row C.',true,'The booking covers two seats and specifies row C.']
,
 ['The tour lasts 45 minutes. It starts at 9 am.','The tour ends at 9:45 am.',true,'Add 45 minutes to the start time.'],
 ['A bus stopped at the station. The driver waved.','The driver stopped to pick up a passenger.',false,'There is no information about why the bus stopped.'],
 ['Ava missed the call and later sent a message.','Ava sent her message after missing the call.',true,'The two events have the same order in both accounts.'],
 ['Only staff can enter the lab. Jo is a staff member.','Jo entered the lab.',false,'Permission does not establish that Jo went inside.'],
 ['The team tested 50 images in May and 60 in June.','The team ran more image tests in June than in May.',true,'60 is greater than 50.'],
 ['The survey included 80 people. 60 liked the demo.','Three quarters of respondents liked the demo.',true,'60 divided by 80 is 0.75.'],
 ['Only the red and blue cars finished. The green car started.','The green car finished third.',false,'Only the other two colours finished.'],
 ['An alert score rose from 40% to 50%.','The score rose by 10% relative to its starting value.',false,'It rose 10 percentage points, a 25% relative gain.'],
 ['The average of four scores is 75.','At least one score must be 75.',false,'Two 70s and two 80s also average 75.'],
 ['Each of 12 models was evaluated twice.','The team ran 24 evaluations.',true,'12 models times two evaluations gives 24.'],
 ['Sales increased after a logo change. The shop also opened two branches.','The logo caused the sales increase.',false,'Timing alone cannot establish a cause.'],
 ['All 30 test cases passed on Friday. No tests ran over the weekend.','The latest test run as of Sunday passed every case.',true,'The latest run was on Friday.']
] as const
const decks=[[0,1,3,7,8,9,10],[2,4,5,11,12,13,14],[6,15,16,17,18,19]]
const tiers=['Rookie','Pro','Expert']
function Plot({points,show,k=3}:{k?:number,points:ReturnType<typeof makeRound>['points'],show:boolean}){
 return <svg className="plot" viewBox="0 0 300 210" aria-label="A central star surrounded by blue circles and orange squares" role="img">
 {show&&points.slice(0,k).map(({x,y},i)=><line key={i} x1="150" y1="105" x2={x} y2={y} stroke="#39345f" strokeWidth="2.5" strokeDasharray="4 3"/>)}
 {points.map(({x,y,blue},i)=><g key={i} opacity={show&&i>=k?.35:1} stroke="#292248" strokeWidth="2">{blue?<circle cx={x} cy={y} r="9" fill="#639cfe"/>:<rect x={x-8} y={y-8} width="16" height="16" rx="2" fill="#ffab50"/>}</g>)}
 <path d="M150 89l5 10 12 2-9 8 2 11-10-5-10 5 2-11-9-8 12-2Z" fill="#ffe056" stroke="#292248" strokeWidth="2.5"/>
 </svg>
}
function Cover({id}:{id:number}){
 return <div className={'gameArt c'+id} aria-hidden>
 {id===0?<><Bot/><svg className="trail" viewBox="0 0 120 80"><path d="M0 65h38V21h40v34h35" stroke="#5342a8" strokeWidth="5" fill="none" strokeDasharray="7 5"/></svg><Flag/></>:id===1?<Plot show points={[40,54,62,79,82,85,85,88,90].map((r,i)=>({x:150+r*Math.cos(i*2.4),y:105+r*Math.sin(i*2.4),radius:r,blue:i%2===0}))}/>:<><div className="paper"><Check/><i/><i/><i/></div><Search/></>}
 </div>
}
function record(key:string){
 try{return Number(store.getItem('friendly-best-'+key))||0}catch{return 0}
}
export default function Games({page}:{page:string}){
 const game=games.find(g=>'game-'+g.key===page)
 const [tier,setTier]=useState(0)
 const k=3+tier*2
 const key=(i:number)=>game?.key+(i?'-'+i:'')
 const [round,setRound]=useState(0),[score,setScore]=useState(0),[feedback,setFeedback]=useState(''),[finished,finish]=useState(false)
 const [board,setBoard]=useState(()=>makeRound(0)),[path,setPath]=useState([0])
 const [deck,setDeck]=useState(()=>shuffle()),[best,setBest]=useState(()=>record(game?.key||''))
 function shuffle(i=0){
  const items=decks[i].map(n=>notes[n])
  for(let n=items.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[items[n],items[j]]=[items[j],items[n]]}
  return items
 }
 if(page==="game-sprint")return <Sprint/>
 if(entries.some(([id])=>'game-'+id===page))return <Stage id={page.slice(5)}/>
 if(!game)return <div className="arcade">
 <small><Gamepad2/> Learning arcade</small><h1>AI games</h1>
 <SprintBanner/><Library/><h2 className="sub">Skill challenges</h2><p>Earn three stars in five rounds to unlock the next difficulty.</p>
 <div className="cards">{games.map((g,i)=><article key={g.key}><a href={'#game-'+g.key}><Cover id={i}/><div className="info"><div className="line"><strong className={'c'+i}>{g.topic}</strong><span><Trophy/>Best {record(g.key)}/5</span></div><h3>{g.title}</h3><p>{g.desc}</p><span className="primary">Play game</span></div></a></article>)}</div>
 </div>
 const robot=game.key==='robot',classify=game.key==='class',note=deck[round]
 const votes=board.points.slice(0,k).filter(p=>p.blue).length
 const here=path[path.length-1]
 const reached=path.reduce((i,n)=>n===board.stops[i]?i+1:i,0)
 const ready=reached===board.stops.length
 const majority=votes>k/2
 function result(ok:boolean,why:string){
  if(feedback)return
  const total=score+Number(ok)
  setFeedback((ok?'You earned a star! ':'No star this time. ')+why)
  setScore(total)
  if(total>best){setBest(total);try{store.setItem('friendly-best-'+key(tier),String(total))}catch{}}
 }
 function step(n:number){
  const route=[...path,n];setPath(route)
  if(n===24&&ready)result(route.length===board.best.length,'You took '+(route.length-1)+' moves. Breadth-first search checks one distance at a time and found a shortest route of '+(board.best.length-1)+' moves. The optimal cells are outlined.')
 }
 function start(n:number,d=tier){
  setTier(d);setBest(record(key(d)))
  setRound(n);setBoard(makeRound(n,d));setFeedback('');setPath([0]);finish(false)
  if(n===0){setScore(0);setDeck(shuffle(d))}
 }
 return <section className="play">
 <div className="line"><a href="#games">All games</a><span><Trophy/>Best {best}/5</span></div>
 <small>{game.topic}</small><h1>{game.title}</h1>
 <div className="tiers">{tiers.map((name,i)=>{
 const locked=i>0&&record(key(i-1))<3
 return <button key={i} disabled={locked} aria-pressed={i===tier} onClick={()=>start(0,i)}>{name} · {locked?'Locked':record(key(i))+'/5'}</button>})}</div>
 {finished?<aside><h2><Trophy/>{score===5?'Perfect score!':'Game complete'}</h2><p>You earned {score} of 5 stars. Your best is {best}/5.</p>{tier<2&&<p>{best>=3?tiers[tier+1]+" unlocked!":"Earn at least three stars to advance."}</p>}<div className="actions">{tier<2&&best>=3&&<button className="primary" onClick={()=>start(0,tier+1)}>Play {tiers[tier+1]}</button>}<button className="primary" onClick={()=>start(0)}><RotateCcw/>Play again</button><a href={'#lesson-'+game.lesson}>Review related lesson</a></div></aside>:<>
 <div className="line"><b>Round {round+1} of 5</b><span><Star fill="#ffcf4c"/>{score}/5 stars</span></div>
 {robot?<><p>Tap an adjacent tile to reach the flag in <b>{board.best.length-1} moves</b>.  {tier===0?'Avoid walls. Diagonal moves are blocked.':ready?'All checkpoints reached. Return to the flag.':'Visit checkpoint '+(reached+1)+' before finishing. Follow the numbers in order.'}</p>
 <div className="maze">{Array.from({length:25},(_,n)=>{
 const wall=board.walls.includes(n),canMove=!wall&&adjacent(here,n)&&!feedback
 return <button key={n} aria-label={'Row '+(1+Math.floor(n/5))+', column '+(1+n%5)+(wall?' wall':n===24?' flag':board.stops.includes(n)?' checkpoint '+(board.stops.indexOf(n)+1):n===here?' robot':'')} disabled={!canMove} className={(wall?'wall':path.includes(n)?'visited':'')+(feedback&&board.best.includes(n)?' optimal':'')} onClick={()=>step(n)}>{here===n?<Bot/>:n===24?<Flag/>:board.stops.includes(n)?<b>{board.stops.indexOf(n)<reached?'✓':board.stops.indexOf(n)+1}</b>:canMove?'•':''}</button>
 })}</div>
 <div className="line"><b>{path.length-1} moves</b><button disabled={!!feedback||path.length===1} onClick={()=>setPath(path.slice(0,-1))}><Undo2/>Undo</button><button disabled={!!feedback} onClick={()=>setPath([0])}><RotateCcw/>Reset route</button></div></>:<>
 {classify?<><p>Which shape has a majority among the <b>{k} closest neighbours</b> of the star? Compare distances from the centres.</p><div className="plotBox"><Plot k={k} points={board.points} show={!!feedback}/></div></>:<><aside><small>Source note</small><p>{note[0]}</p></aside><aside><small>AI summary</small><p>{note[1]}</p></aside><p>Does the note support the entire summary?</p></>}
 <div className="choices">{(classify?['Blue circles','Orange squares']:['Supported','Unsupported']).map((s,i)=><button className="answer" key={s} disabled={!!feedback} onClick={()=>result((i===0)===(classify?majority:note[2]),classify?'The '+k+' nearest points include '+votes+' blue and '+(k-votes)+' orange. The majority predicts '+(majority?'blue circles.':'orange squares.'):(note[2]?'Supported. ':'Unsupported. ')+note[3])}>{s}</button>)}</div>
 </>}
 {feedback&&<aside role="status"><p>{feedback}</p><button className="primary" onClick={()=>round===4?finish(true):start(round+1)}>{round===4?'See results':'Next round'}</button></aside>}
 </>}
 </section>
}
