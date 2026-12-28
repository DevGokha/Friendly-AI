import {store} from './account.mts'
import {useState,useRef,useEffect} from 'react'
import {Lock,Star,Pause,Play,Volume2,VolumeX,Trophy} from 'lucide-react'
import {stage,rank,names,records,waves} from './sprint.mts'
import {track,type Race} from './track'
import './sprint.css'

function race(level:number):Race{
 return {time:0,rows:waves(level),index:0,lane:1,pos:1,hits:0,combo:0,lives:3,flash:'',until:0,shield:false,streak:0}
}
export function SprintBanner(){
 const ref=useRef<HTMLCanvasElement>(null)
 const scores=records(),cleared=scores.filter(Boolean).length
 useEffect(()=>{
  const run=race(0)
  run.time=1.95;run.rows[0].lane=0;run.rows[0].hazard=2
  track(ref.current!,run,0,true)
 },[])
 return <a className="feature" href="#game-sprint">
 <div><small>Arcade challenge · 10 levels</small><h2>Signal Sprint</h2><p>Fly through a neon city. Catch the right signals, dodge corrupted data and build a shield.</p>
 <div className="launch"><b>{cleared?'Continue':'Play now'}</b><span>{cleared}/10 cleared</span></div></div>
 <canvas ref={ref} width={920} height={530} aria-hidden/>
 </a>
}
function Stars({n}:{n:number}){return <span className="medals" aria-label={n+' of 3 stars'}>{[1,2,3].map(i=><Star key={i} size={16} fill={i<=n?'#ffd45c':'none'} color={i<=n?'#ffcb42':'#998ccd'}/>)}</span>}
type State='ready'|'active'|'paused'|'won'|'lost'
export default function Sprint(){
 const [scores,save]=useState(records)
 const [level,select]=useState(()=>Math.min(9,scores.filter(Boolean).length))
 const [mode,change]=useState<State>('ready')
 const [audio,toggle]=useState(false)
 const canvas=useRef<HTMLCanvasElement>(null),ctx=useRef<AudioContext|null>(null)
 const run=useRef(race(level))
 const [,render]=useState(0)
 const r=run.current
 const {goal,count}=stage(level)
 const total=scores.reduce((a,b)=>a+b,0)
 const current=r.rows[r.index]
 function beep(ok:boolean){
  if(!audio||!ctx.current)return
  const ac=ctx.current,osc=ac.createOscillator(),gain=ac.createGain()
  osc.type=ok?'sine':'triangle';osc.frequency.value=ok?530:152
  osc.frequency.exponentialRampToValueAtTime(ok?920:54,ac.currentTime+.095)
  gain.gain.value=.08;gain.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.15)
  osc.connect(gain).connect(ac.destination);osc.start();osc.stop(ac.currentTime+.16)
 }
 function start(n:number,play=true){
  run.current=race(n);select(n);change(play?'active':'ready');render(v=>v+1)
  if(play)requestAnimationFrame(()=>canvas.current?.parentElement?.scrollIntoView({block:'center'}))
 }
 useEffect(()=>()=>{ctx.current?.close()},[])
 useEffect(()=>{
  const el=canvas.current!,state=run.current
  let frame=0,last=performance.now()
  function key(e:KeyboardEvent){
   if(mode!=='active')return
   if(e.key==='Escape'||e.key==='p')change('paused')
   if(['ArrowLeft','ArrowRight','a','d','1','2','3'].includes(e.key)){
    e.preventDefault()
    if(!e.repeat)state.lane=/[123]/.test(e.key)?Number(e.key)-1:Math.min(2,Math.max(0,state.lane+(['a','ArrowLeft'].includes(e.key)?-1:1)))
   }
  }
  function pause(){if(document.hidden&&mode==='active')change('paused')}
  function tick(now:number){
   const dt=Math.min(.25,Math.max(0,(now-last)/1000))
   last=now;state.time+=dt
   state.pos+=(state.lane-state.pos)*(1-Math.exp(-22*dt))
   const row=state.rows[state.index]
   if(state.time>=row.time){
    const ok=state.lane===row.lane
    const danger=state.lane===row.hazard||(!ok&&row.third===2)
    if(ok){
     state.hits++;state.combo++;state.streak=Math.max(state.combo,state.streak)
     state.flash=state.combo>1?'×'+state.combo+' streak':'+1 signal'
     if(state.combo%4===0&&!state.shield){state.shield=true;state.flash='Shield charged'}
    }else{
     state.combo=0
     state.flash=state.shield&&danger?'Shield absorbed hit':danger?'−1 heart':'Missed signal'
     if(danger){if(state.shield)state.shield=false;else state.lives--}
    }
    state.until=state.time+.55;state.index++;beep(ok);render(v=>v+1)
    if(!state.lives||state.index===count){
     const earned=state.lives?rank(level,state.hits):0
     if(earned>scores[level]){
      const updated=scores.slice();updated[level]=earned;save(updated)
      try{store.setItem('friendly-sprint',JSON.stringify(updated))}catch{}
     }
     change(earned?'won':'lost')
     return
    }
   }
   track(el,state,level);frame=requestAnimationFrame(tick)
  }
  track(el,state,level)
  if(mode==='active')frame=requestAnimationFrame(tick)
  window.addEventListener('keydown',key);document.addEventListener('visibilitychange',pause)
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',pause)}
 },[mode,level,audio,r])
 const win=mode==='won',end=win||mode==='lost'
 return <div className="sprint">
 <div className="line"><a href="#games">All games</a><b><Trophy/>{total}/30 stars</b></div>
 <div className="cockpit">
 <div className="console">
 <div className="hud"><b>Lv {level+1} · {names[level]}</b><span aria-label={r.lives+' hearts'}>{'♥'.repeat(r.lives)}{r.shield?' 🛡':''}</span>
 {typeof window!=='undefined'&&window.AudioContext&&<button aria-label={audio?'Mute effects':'Enable effects'} onClick={()=>{if(!ctx.current)ctx.current=new AudioContext();ctx.current.resume();toggle(!audio)}}>{audio?<Volume2/>:<VolumeX/>}</button>}
 {mode==='active'&&<button aria-label="Pause" onClick={()=>change('paused')}><Pause/></button>}</div>
 <div className="hud lower"><strong style={{color:current?.target?'#ffdf57':'#67feff'}}>{current?.target?'◎ Gold rings':'◆ Blue diamonds'}</strong><span>{r.hits}/{goal} goal</span><span>{count-r.index} left</span></div>
 <div className="road">
 <canvas ref={canvas} width="540" height="600" aria-label="Three lanes. Collect the indicated shape and avoid pink crosses." onPointerDown={e=>{const b=e.currentTarget.getBoundingClientRect();r.lane=Math.max(0,Math.min(2,Math.floor((e.clientX-b.left)*3/b.width)))}}/>
 {mode!=='active'&&<div className="screen"><small>{end?'Level '+(level+1):'Signal Sprint'}</small>
 <h2>{end?(win?(level===9?'All levels cleared!':'Level cleared!'):'Try again'):mode==='paused'?'Paused':names[level]}</h2>
 {end?<><Stars n={win?rank(level,r.hits):0}/><p>{r.hits} of {count} collected · Best streak {r.streak}</p><p>{!r.lives?'Avoid the pink crosses to keep your hearts.':!win?'Collect '+(goal-r.hits)+' more to unlock the next stage.':r.hits===count?'Perfect run!':count-r.hits+' missed. Collect them all for three stars.'}</p></>:<p>{mode==='paused'?'Your run is on hold.':'Catch '+goal+' of '+count+' signals. '+(level>=5?'Watch the target change. ':level===4?'Ignore the blue decoys. ':'')+'Avoid pink crosses.'}</p>}
 <button className="primary" onClick={()=>mode==='paused'?change('active'):start(win&&level<9?level+1:level)}><Play/>{mode==='paused'?'Resume':win&&level<9?'Next level':end?'Play again':'Start level'}</button>
 {(win&&level<9||mode==='paused')&&<button className="retry" onClick={()=>start(level)}>Restart level</button>}
 </div>}
 </div>
 <div className="pads">{['Left','Centre','Right'].map((l,i)=><button key={l} disabled={mode!=='active'} onClick={()=>r.lane=i}>{l}</button>)}</div>
 </div>
 <div className="map">
 <small>Campaign · {scores.filter(Boolean).length}/10 cleared</small><h1>Signal Sprint</h1>
 <p>Tap a lane or use the arrow keys to steer. Four catches in a row charge a shield. Press P to pause.</p>
 <div className="levels">{names.map((name,i)=><button key={name} aria-label={'Level '+(i+1)+' '+name} aria-pressed={i===level} disabled={mode==='active'||(i>0&&!scores[i-1])} onClick={()=>start(i,false)}><b>{i+1}</b>{i>0&&!scores[i-1]?<Lock/>:<Stars n={scores[i]}/>}</button>)}</div>
 <p><b>Star targets</b> · {goal} for one, {Math.ceil(count*.85)} for two, {count} for three. Finish with at least one heart.</p>
 <details><summary>What does this teach?</summary>Each signal has a colour and shape. Use these features to classify it as a target, decoy or hazard. When the target changes, the same signal gets a new label. <a href="#lesson-11">Explore classification</a></details>
 </div></div></div>
}
