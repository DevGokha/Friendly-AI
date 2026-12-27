import {makeRound,adjacent} from './gameLogic.mts'
import {useState} from 'react'
import {Bot,Flag,RotateCcw,Check,Search,Trophy,Gamepad2,Star,Undo2} from 'lucide-react'
import './games.css'

const games=[
 {key:'robot',title:'Robot Route',topic:'Pathfinding',desc:'Guide a robot through five mazes. Can you match the shortest route?',lesson:43},
 {key:'class',title:'Guess the Class',topic:'Machine learning',desc:'Find the three closest neighbours and predict which team wins their vote.',lesson:11},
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
] as const
function Plot({points,show}:{points:ReturnType<typeof makeRound>['points'],show:boolean}){
 return <svg className="plot" viewBox="0 0 300 210" aria-label="A central star surrounded by blue circles and orange squares" role="img">
 {show&&points.slice(0,3).map(({x,y},i)=><line key={i} x1="150" y1="105" x2={x} y2={y} stroke="#39345f" strokeWidth="2.5" strokeDasharray="4 3"/>)}
 {points.map(({x,y,blue},i)=><g key={i} opacity={show&&i>=3?.35:1} stroke="#292248" strokeWidth="2">{blue?<circle cx={x} cy={y} r="9" fill="#639cfe"/>:<rect x={x-8} y={y-8} width="16" height="16" rx="2" fill="#ffab50"/>}</g>)}
 <path d="M150 89l5 10 12 2-9 8 2 11-10-5-10 5 2-11-9-8 12-2Z" fill="#ffe056" stroke="#292248" strokeWidth="2.5"/>
 </svg>
}
function Cover({id}:{id:number}){
 return <div className={'gameArt c'+id} aria-hidden>
 {id===0?<><Bot/><svg className="trail" viewBox="0 0 120 80"><path d="M0 65h38V21h40v34h35" stroke="#5342a8" strokeWidth="5" fill="none" strokeDasharray="7 5"/></svg><Flag/></>:id===1?<Plot show points={[40,54,62,79,82,85,85,88,90].map((r,i)=>({x:150+r*Math.cos(i*2.4),y:105+r*Math.sin(i*2.4),radius:r,blue:i%2===0}))}/>:<><div className="paper"><Check/><i/><i/><i/></div><Search/></>}
 </div>
}
function record(key:string){
 try{return Number(localStorage.getItem('friendly-best-'+key))||0}catch{return 0}
}
export default function Games({page}:{page:string}){
 const game=games.find(g=>'game-'+g.key===page)
 const [round,setRound]=useState(0),[score,setScore]=useState(0),[feedback,setFeedback]=useState(''),[finished,finish]=useState(false)
 const [board,setBoard]=useState(()=>makeRound(0)),[path,setPath]=useState([0])
 const [deck,setDeck]=useState(()=>shuffle()),[best,setBest]=useState(()=>record(game?.key||''))
 function shuffle(){
  const items=notes.slice()
  for(let n=items.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[items[n],items[j]]=[items[j],items[n]]}
  return items
 }
 if(!game)return <div className="arcade">
 <small><Gamepad2/> Learning arcade</small><h1>AI games</h1>
 <p>Play five rounds, earn a star for each correct answer and beat your best score.</p>
 <div className="cards">{games.map((g,i)=><article key={g.key}><a href={'#game-'+g.key}><Cover id={i}/><div className="info"><div className="line"><strong className={'c'+i}>{g.topic}</strong><span><Trophy/>Best {record(g.key)}/5</span></div><h3>{g.title}</h3><p>{g.desc}</p><span className="primary">Play game</span></div></a></article>)}</div>
 </div>
 const robot=game.key==='robot',classify=game.key==='class',note=deck[round]
 const votes=board.points.slice(0,3).filter(p=>p.blue).length
 const here=path[path.length-1]
 function result(ok:boolean,why:string){
  if(feedback)return
  const total=score+Number(ok)
  setFeedback((ok?'You earned a star! ':'No star this time. ')+why)
  setScore(total)
  if(total>best){setBest(total);try{localStorage.setItem('friendly-best-'+game!.key,String(total))}catch{}}
 }
 function step(n:number){
  const route=[...path,n];setPath(route)
  if(n===24)result(route.length===board.best.length,'You took '+(route.length-1)+' moves. Breadth-first search checks one distance at a time and found a shortest route of '+(board.best.length-1)+' moves. The optimal cells are outlined.')
 }
 function start(n:number){
  setRound(n);setBoard(makeRound(n));setFeedback('');setPath([0]);finish(false)
  if(n===0){setScore(0);setDeck(shuffle())}
 }
 return <section className="play">
 <div className="line"><a href="#games">All games</a><span><Trophy/>Best {best}/5</span></div>
 <small>{game.topic}</small><h1>{game.title}</h1>
 {finished?<aside><h2><Trophy/>{score===5?'Perfect score!':'Game complete'}</h2><p>You earned {score} of 5 stars. Your best is {best}/5.</p><div className="actions"><button className="primary" onClick={()=>start(0)}><RotateCcw/>Play again</button><a href={'#lesson-'+game.lesson}>Review related lesson</a></div></aside>:<>
 <div className="line"><b>Round {round+1} of 5</b><span><Star fill="#ffcf4c"/>{score}/5 stars</span></div>
 {robot?<><p>Tap an adjacent tile to reach the flag in <b>{board.best.length-1} moves</b>. Avoid walls. Diagonal moves are blocked.</p>
 <div className="maze">{Array.from({length:25},(_,n)=>{
 const wall=board.walls.includes(n),canMove=!wall&&adjacent(here,n)&&!feedback
 return <button key={n} aria-label={'Row '+(1+Math.floor(n/5))+', column '+(1+n%5)+(wall?' wall':n===24?' flag':n===here?' robot':'')} disabled={!canMove} className={(wall?'wall':path.includes(n)?'visited':'')+(feedback&&board.best.includes(n)?' optimal':'')} onClick={()=>step(n)}>{here===n?<Bot/>:n===24?<Flag/>:canMove?'•':''}</button>
 })}</div>
 <div className="line"><b>{path.length-1} moves</b><button disabled={!!feedback||path.length===1} onClick={()=>setPath(path.slice(0,-1))}><Undo2/>Undo</button><button disabled={!!feedback} onClick={()=>setPath([0])}><RotateCcw/>Reset route</button></div></>:<>
 {classify?<><p>Which shape has a majority among the <b>three closest neighbours</b> of the star? Compare distances from the centres.</p><div className="plotBox"><Plot points={board.points} show={!!feedback}/></div></>:<><aside><small>Source note</small><p>{note[0]}</p></aside><aside><small>AI summary</small><p>{note[1]}</p></aside><p>Does the note support the entire summary?</p></>}
 <div className="choices">{(classify?['Blue circles','Orange squares']:['Supported','Unsupported']).map((s,i)=><button className="answer" key={s} disabled={!!feedback} onClick={()=>result((i===0)===(classify?votes>=2:note[2]),classify?'The three nearest points include '+votes+' blue and '+(3-votes)+' orange. The majority predicts '+(votes>=2?'blue circles.':'orange squares.'):(note[2]?'Supported. ':'Unsupported. ')+note[3])}>{s}</button>)}</div>
 </>}
 {feedback&&<aside role="status"><p>{feedback}</p><button className="primary" onClick={()=>round===4?finish(true):start(round+1)}>{round===4?'See results':'Next round'}</button></aside>}
 </>}
 </section>
}
