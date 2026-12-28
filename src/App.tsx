import {Drawer,Profile,SyncNotice} from './Account.tsx'
import {learner,activate,api,store} from './account.mts'
import {CircleUserRound} from 'lucide-react'
import Games from './Games'
import {Gamepad2} from 'lucide-react'
import Install from './Install'
import React,{useState,useEffect} from 'react'
import {Bookmark,BookOpen,ChartNoAxesColumn,Clock3,Search,CheckCircle2,Play,Download,Upload,Sun,Moon,FlaskConical} from 'lucide-react'
import Practice from './Practice'
import {Art} from './Art'
type Lesson={order:number,id:number,category:string,title:string,summary:string,flow:string[],task:string,solution:string,question:string,options:string[],correct:number,why:string}
type Data={done:number[],saved:number[],last:number,dark:boolean}
const initial:Data={done:[],saved:[],last:-1,dark:false}
function validate(d:Data,length:number){
 const ok=(x:number)=>Number.isInteger(x)&&x>=0&&x<length
 if(![d.saved,d.done].every(a=>Array.isArray(a)&&a.every(ok))||!(d.last===-1||ok(d.last))) throw Error()
 return {saved:[...new Set(d.saved)],done:[...new Set(d.done)],last:d.last,dark:!!d.dark}
}
function Lab(){
 const [limit,set]=useState(80)
 return <aside><h2><FlaskConical/> Test a spam filter</h2><p>These are sample scores. Move the cutoff to decide which emails go to spam.</p>
 <label>Spam cutoff <b>{(limit/100).toFixed(2)}</b><input type="range" min="0" max="100" value={limit} onChange={e=>set(+e.target.value)}/></label>
 <div aria-live="polite">{([['Free for lunch?',18],['Your free event ticket',64],['Claim your prize now',82]] as const).map(([t,s])=><div className="mail" key={s}>{t} · {s/100}<b>{s>=limit?'Spam':'Inbox'}</b></div>)}</div></aside>
}
type Input={lessons:Lesson[],children:React.ReactNode}
export default function App(props:Input){
 const [identity,setIdentity]=useState('starting')
 async function refresh(){
  const current=await api('me')
  activate(current)
  setIdentity(current?.id||'guest')
 }
 useEffect(()=>{
  refresh().catch(()=>setIdentity('guest'))
  const changed=()=>{if(localStorage.getItem('account-event'))location.reload()}
  const onStorage=(e:StorageEvent)=>{if(e.key==='account-event')changed()}
  window.addEventListener('storage',onStorage)
  return()=>window.removeEventListener('storage',onStorage)
 },[])
 const update=async()=>{await refresh();try{localStorage.setItem('account-event',String(Date.now()))}catch{}}
 return <Learning key={identity} {...props} refresh={update} starting={identity==='starting'}/>
}
function Learning({lessons,children,refresh,starting}:Input&{refresh:()=>Promise<void>,starting:boolean}){


 const [data,set]=useState(initial), [page,go]=useState('learn'),[q,search]=useState(''),[cat,pick]=useState('All topics'),[ans,answer]=useState(-1),[msg,say]=useState(''),[ready,init]=useState(false)
 const account=['profile','login','signup'].includes(page)
 const gaming=page==='games'||page.startsWith('game-')
 const count=lessons.length, item=lessons.find(l=>'lesson-'+l.id===page), progress=page==='progress',saved=page==='saved'
 useEffect(()=>{
 if(starting)return
 try{set(validate(JSON.parse(store.getItem('friendlyAI')||(!learner&&localStorage.sprout)||'null')||initial,count))}catch{say('Could not read your progress. Check your browser storage.')}
 function sync(){const name=location.hash.slice(1)||'learn';go(name);answer(-1);search('');window.scrollTo(0,0)
 const current=lessons.find(l=>'lesson-'+l.id===name)
 if(current)set(d=>({...d,last:current.id}))}
 sync();init(true);window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)
 },[])
 useEffect(()=>{if(ready)try{store.setItem('friendlyAI',JSON.stringify(data))}catch{say('Progress is temporary. Export a backup before closing.')}},[data,ready])
 const topics=Array.from(new Set(lessons.map(l=>l.category)))
 const done=data.done.length,resume=lessons.find(l=>l.id===data.last&&!data.done.includes(l.id))??lessons.find(l=>!data.done.includes(l.id))
 const next=item?lessons[item.order+1]??resume:resume
 const list=lessons.filter(l=>(!saved||data.saved.includes(l.id))&&(!progress||data.done.includes(l.id))&&(cat==='All topics'||cat===l.category)&&[l.title,l.summary,l.category,...l.flow].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 function mark(l:Lesson){const on=data.saved.includes(l.id)
 return <button className="mark" aria-label={(on?'Unsave ':'Save ')+l.title} aria-pressed={on} onClick={()=>set({...data,saved:on?data.saved.filter(n=>n!==l.id):[...data.saved,l.id]})}><Bookmark size={19} fill={on?'#6747e6':'none'}/></button>}
 return <div className={data.dark?'shell night':'shell'}>
 <header><nav><Drawer page={page} refresh={refresh}/><a className="brand" href="#learn"><img width="38" src="/icon.svg" alt=""/>Friendly <em>AI</em></a>
 <div className="links"><a className={!account&&!gaming&&!saved&&!progress?'active':''} href="#learn"><BookOpen/>Tutorials</a><a className={gaming?'active':''} href="#games"><Gamepad2/>Games</a><a className={saved?'active':''} href="#saved"><Bookmark/>Saved</a><a className={progress?'active':''} href="#progress"><ChartNoAxesColumn/>My progress</a></div>
 <Install/><button className="theme" aria-label="Toggle dark mode" onClick={()=>set({...data,dark:!data.dark})}>{data.dark?<Sun/>:<Moon/>}</button><a href="#profile" className="accountLink" aria-label="My profile">{learner?Array.from(learner.name)[0].toUpperCase():<CircleUserRound/>}</a></nav></header>
 <main><SyncNotice/>{msg&&<p role="status">{msg} <button onClick={()=>say('')}>Dismiss</button></p>}
 {account?<Profile key={page} page={page} refresh={refresh} done={done} saved={data.saved.length} count={count}/>:gaming?<Games key={page} page={page}/>:item?<section key={item.id}>
 <div className="line"><a href="#learn">All tutorials</a>{mark(item)}</div><small>{item.category} · Lesson {item.order+1} of {count}</small><h1>{item.title}</h1>
 <div className="steps"><div className={"pic c"+item.order%3}><Art id={item.id}/></div><div className="flow">{item.flow.map(f=><b key={f}>{f}</b>)}</div></div>
 <div className="copy"><style>{'.copy #text-'+item.id+'{display:block}'}</style>{children}</div>
 {item.id===0&&<Lab/>}
 <Practice order={item.order}/><h2>Try it yourself</h2><p>{item.task}</p><details><summary>Check your work</summary>{item.solution}</details>
 <h2>Quick check</h2><p>{item.question}</p>
 {item.options.map((o,i)=><button key={i} className={'answer '+(ans===i?(i===item.correct?'right':'wrong'):'')} disabled={ans===item.correct} onClick={()=>{answer(i);if(i===item.correct&&!data.done.includes(item.id))set({...data,done:[...data.done,item.id]})}}>{o}</button>)}
 {ans>=0&&<p role="status"><b>{ans===item.correct?'Correct! ':'Try again. '}</b>{item.why}</p>}
 {ans===item.correct&&<a className="primary" href={next?'#lesson-'+next.id:'#progress'}>{next?'Next lesson · '+next.title:'View completed course'}</a>}
 </section>:<>
 {!saved&&!progress&&<div className="hero"><div><small><span/> {topics.length} topics · {count} tutorials</small><h1>Learn AI by doing</h1>
 <p>Start with the basics and work up to AI agents through examples, experiments and quizzes.</p>
 <div className="actions"><a className="primary" href={'#lesson-'+(next?.id??0)}><Play fill="currentColor"/>{!next?'Review course':data.last<0?'Start learning':'Continue learning'}</a><div className="course"><span>{done} of {count} completed</span><progress max={count} value={done}/></div></div></div><img src="/reader.svg" alt="A friendly robot reading a purple book"/></div>}
 {progress&&<aside><h2>{done} of {count} lessons complete</h2><p>Pass a quick check to finish a lesson. {learner?'Progress syncs to your profile.':'Progress is stored on this device.'} Importing a backup replaces your progress and bookmarks.</p><div className="actions"><a className="primary" href={'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(data))} download="friendly-ai.json"><Download/>Export backup</a><label className="primary"><Upload/>Import backup<input type="file" accept=".json" className="sr-only" onChange={async e=>{const file=e.target.files?.[0];e.target.value='';if(file)try{const d=validate(JSON.parse(await file.text()),count);if(confirm('Replace current progress and saved tutorials?')){set(d);say('Backup restored.')}}catch{say('Invalid backup. Your progress is unchanged.')}}}/></label></div></aside>}
 <div className="line heading"><h2>{saved?'Saved tutorials':progress?'Completed tutorials':'Explore tutorials'}</h2><label className="search"><Search/><input type="search" aria-label="Search tutorials" placeholder="Search tutorials..." value={q} onChange={e=>search(e.target.value)}/></label></div>
 <div className="filters">{['All topics',...topics].map(c=><button key={c} aria-pressed={cat===c} onClick={()=>pick(c)}>{c}</button>)}</div>
 {cat!=='All topics'&&<p className="result">{list.length} matching · {lessons.filter(l=>l.category===cat&&data.done.includes(l.id)).length} of {lessons.filter(l=>l.category===cat).length} complete in {cat}</p>}<div className="cards">{list.map(l=><article key={l.id}><a href={'#lesson-'+l.id}><div className={'pic c'+l.order%3}><Art id={l.id}/></div><div className="info"><div className="line"><strong className={'c'+l.order%3}>{l.category}</strong><span>{data.done.includes(l.id)?<><CheckCircle2/>Complete</>:<><Clock3/>3 min</>}</span></div><h3>{l.title}</h3><p>{l.summary}</p></div></a>{mark(l)}</article>)}</div>
 {!list.length&&<aside>{q||cat!=='All topics'?<button onClick={()=>{pick('All topics');search('')}}>No matches. Clear filters</button>:<a href="#learn">{saved?'Bookmark a tutorial to save it here.':'Complete your first quiz to see it here.'} Browse tutorials</a>}</aside>}
 </>}
 </main></div>
}
