import {store} from '../account.mts'
import {useState} from 'react'
import {Pencil,Network,Bot,MessageSquareText,Puzzle,ScatterChart,ScanEye,Car,Factory,Dna,Heart,Map,ChartLine,Workflow,Brush,Search,Building,Brain,Star,Lock,RotateCcw} from 'lucide-react'
import {Sketch,Vision,FactoryGame,Clusters} from './Visual'
import {Prompt,Tokens,Sentiment,Documents,Agent,Data,Author} from './Language'
import {Neural,Duel,Driving,Evolution,Gradient,Traffic,Rewards} from './Lab'
import './arcade.css'

export type Props={n:number,win:(message:string)=>void}
export const entries=[
 ['draw','AI Drawing Challenge',1,Pencil,'Sketch a shape and see if a tiny classifier can recognize it.',Sketch],
 ['neural','Neural Network Builder',1,Network,'Wire two inputs and tune a neuron until every prediction fits.',Neural],
 ['duel','AI Robot vs Human',2,Bot,'Outthink a robot in a last-crystal strategy duel.',Duel],
 ['prompt','Prompt Master',0,MessageSquareText,'Build an instruction that passes every output check.',Prompt],
 ['tokens','Token Puzzle',0,Puzzle,'Reassemble scrambled sentence fragments.',Tokens],
 ['cluster','Cluster Challenge',0,ScatterChart,'Sort a constellation of points into families.',Clusters],
 ['hunt','Object Detection Hunt',1,ScanEye,'Tag the right objects in a busy park scene.',Vision],
 ['drive','Self-Driving Car Simulator',2,Car,'Teach a car to change lanes, then test it on a new road.',Driving],
 ['factory','Factory Inspector',1,Factory,'Catch faulty parts as they move down the line.',FactoryGame],
 ['evolve','Evolution Simulator',2,Dna,'Breed a colony of creatures to survive a new habitat.',Evolution],
 ['mood','Sentiment Challenge',0,Heart,'Find the feeling behind the customer’s words.',Sentiment],
 ['rag','RAG Treasure Hunt',1,Map,'Retrieve the right clues and unlock the treasure vault.',Documents],
 ['gradient','Gradient Descent Race',1,ChartLine,'Tune your step size to reach the valley before time runs out.',Gradient],
 ['mission','AI Agent Mission',2,Workflow,'Choose tools in the right order with a limited action budget.',Agent],
 ['clean','Data Cleaning Rush',0,Brush,'Find the duplicates, blanks and impossible values.',Data],
 ['author','AI or Human',0,Search,'Spot an original line of classic literature beside an AI imitation.',Author],
 ['city','Smart City Simulator',2,Building,'Tune an adaptive traffic controller and clear the queues.',Traffic],
 ['reward','Robot Learning Arena',2,Brain,'Design rewards and watch a robot learn a route.',Rewards]
] as const
const labels=['Beginner','Medium','Advanced']
function read(key:string){
 try{return Math.min(3,Math.max(0,Number(store.getItem('lab-'+key))||0))}catch{return 0}
}
export function Library(){
 const [filter,set]=useState('All'),[term,search]=useState('')
 const shown=entries.filter(([,title,d])=>(filter==='All'||filter===labels[d])&&title.toLowerCase().includes(term.trim().toLowerCase()))
 return <div className="more">
 <div className="line heading"><h2>AI challenges</h2><label className="search"><Search/><input value={term} onChange={e=>search(e.target.value)} type="search" placeholder="Find a game" aria-label="Find a game"/></label></div>
 <div className="filters">{['All',...labels].map(l=><button key={l} aria-pressed={filter===l} onClick={()=>set(l)}>{l}</button>)}<span>{entries.reduce((s,[id])=>s+read(id),0)} / 54 stars</span></div>
 <div className="cards">{shown.map(([id,title,d,Icon,desc])=><article key={id}><a href={'#game-'+id}><div className={'tileArt c'+d}><Icon strokeWidth={1.7}/><Star/><Star/></div><div className="info"><div className="line"><strong className={'c'+d}>{labels[d]}</strong><span><Star fill="#ffcb46"/>{read(id)}/3</span></div><h3>{title}</h3><p>{desc}</p><span className="primary">{read(id)===3?'Replay':read(id)?'Continue':'Play game'}</span></div></a></article>)}</div>
 {!shown.length&&<button onClick={()=>{set('All');search('')}}>No games found. Clear filters</button>}
 </div>
}
export function Stage({id}:{id:string}){
 const [best,save]=useState(()=>read(id)),[n,set]=useState(()=>Math.min(2,best)),[message,show]=useState(''),[attempt,reset]=useState(0)
 const index=entries.findIndex(g=>g[0]===id)
 const [,title,d,Icon,,Game]=entries[index]
 function start(i:number){set(i);show('');reset(v=>v+1)}
 function win(msg:string){
  const stars=Math.max(n+1,best)
  save(stars);show(msg)
  try{store.setItem('lab-'+id,String(stars))}catch{}
 }
 return <section className="lab"><div className="line"><a href="#games">All games</a><span><Star fill="#ffca46"/>{best}/3 stars</span></div>
 <small><Icon/>{labels[d]}</small><h1>{title}</h1>
 <div className="tiers">{[0,1,2].map(i=><button key={i} onClick={()=>start(i)} aria-pressed={n===i} disabled={i>best}>{i>best?<Lock/>:i<best?<Star fill="#ffc24e"/>:null} Level {i+1}</button>)}</div>
 <div className="board">{message?<div className="won" role="status"><Star fill="#ffcb46"/><h2>{n===2?'Challenge complete!':'Level cleared!'}</h2><p>{message}</p>{n<2?<button className="primary" onClick={()=>start(n+1)}>Play level {n+2}</button>:<a className="primary" href={'#game-'+entries[(index+1)%entries.length][0]}>Try {entries[(index+1)%entries.length][1]}</a>}</div>:<Game key={attempt} n={n} win={win}/>}</div>
 <button className="reset" onClick={()=>start(n)}><RotateCcw/>{message?'Play again':'Restart level'}</button></section>
}
