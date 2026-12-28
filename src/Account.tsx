import {useEffect,useRef,useState} from 'react'
import {BookOpen,Gamepad2,Bookmark,ChartNoAxesColumn,ChevronRight,CircleUserRound,Menu,X,LogOut,Fingerprint,UserPlus,ArrowRight,Check,Cloud} from 'lucide-react'
import {api,learner,flush,store} from './account.mts'
import {entries} from './arcade/Arcade'
import './account.css'
const links=[
 ['learn','Tutorials',BookOpen],['games','Games',Gamepad2],['saved','Saved',Bookmark],['progress','My progress',ChartNoAxesColumn]
] as const
type Props={page:string,refresh:()=>Promise<void>}
function Avatar(){return <span className="avatar">{learner?Array.from(learner.name)[0]?.toUpperCase():<CircleUserRound/>}</span>}
export function Drawer({page,refresh}:Props){
 const ref=useRef<HTMLDialogElement>(null)
 const [error,setError]=useState('')
 const close=()=>ref.current?.close()
 useEffect(()=>{window.addEventListener('hashchange',close);return()=>window.removeEventListener('hashchange',close)},[])
 return <><button aria-label="Open menu" aria-haspopup="dialog" className="navIcon" onClick={()=>ref.current?.showModal()}><Menu/></button>
 <dialog className="drawer" ref={ref} aria-label="Friendly AI menu" onClick={e=>{if(e.target===ref.current)close()}}>
 <div className="drawerBody">
 <div className="drawerHead"><a href={learner?'#profile':'#login'} onClick={close}><Avatar/><span>{learner?'Hello, '+learner.name:'Hello, sign in'}<small>{learner?'View profile':'Save your learning across devices'}</small></span></a>
 <button aria-label="Close menu" onClick={close}><X/></button></div>
 <h3>Explore</h3>
 {links.map(([key,title,Icon])=><a key={key} href={'#'+key} onClick={close} aria-current={page===key||(key==='learn'&&page.startsWith('lesson-'))||(key==='games'&&page.startsWith('game-'))?'page':undefined}><Icon/>{title}<ChevronRight/></a>)}
 <hr/><h3>Account</h3><a href="#profile" onClick={close}><CircleUserRound/>My profile<ChevronRight/></a>
 <button onClick={async()=>{try{await signOut(refresh);close()}catch{setError('Reconnect to sign out safely.')}}}><LogOut/>Sign out</button>
 {error&&<p role="alert">{error}</p>}
 </div></dialog></>
}
async function signOut(refresh:Props['refresh']){
 await flush()
 await api('logout')
 location.hash='login'
 window.dispatchEvent(new Event('signed-out'))
 try{localStorage.setItem('account-event',String(Date.now()))}catch{}
}
export function SyncNotice(){
 const [msg,set]=useState('')
 useEffect(()=>{const update=(e:Event)=>set((e as CustomEvent).detail);window.addEventListener('sync-status',update);return()=>window.removeEventListener('sync-status',update)},[])
 return msg?<div className="syncNote" role="status">{msg} {msg.startsWith('Unsaved')&&<button onClick={()=>flush().catch(()=>{})}>Retry</button>}</div>:null
}
export function Profile({page,refresh,done,saved,count}:{done:number,saved:number,count:number}&Props){
 if(!learner)return null
 const [name,setName]=useState(learner?.name||''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[editing,edit]=useState(false)
 const stars=entries.reduce((sum,[id])=>{try{return sum+(Number(store.getItem('lab-'+id))||0)}catch{return sum}},0)
 async function action(fn:()=>Promise<void>){
  if(busy)return
  setBusy(true);setError('')
  try{await fn()}catch(e){setError(e instanceof Error?e.message:'Please try again.')}finally{setBusy(false)}
 }
 async function submit(){
  if(learner){
   await api('rename',{id:learner.id,name:name.trim()})
   learner.name=name.trim();edit(false);await refresh();return
  }
 }
 return <section className="accountPage">
 <div className="profileTop"><Avatar/><h1>{learner.name}</h1><p>Signed in with {learner.method==='passkey'?'a passkey':learner.method}</p></div>
 <div className="stats">{[['progress',done+'/'+count,'Completed'],['saved',saved,'Saved'],['games',stars+'/54','Challenge stars']].map(([key,value,label])=><a key={key} href={'#'+key}><b>{value}</b>{label}</a>)}</div>
 <p className="cloud"><Cloud/> Your tutorials, bookmarks and game scores sync to this account.</p>
 {!editing&&<div className="accountActions"><button onClick={()=>edit(true)}>Edit profile</button><button disabled={busy} onClick={()=>action(()=>signOut(refresh))}><LogOut/>Sign out</button></div>}
 {editing&&<form onSubmit={e=>{e.preventDefault();action(submit)}}>
 <label>Display name<input autoComplete="nickname" value={name} onChange={e=>setName(e.target.value)} required maxLength={40} placeholder="Your name"/></label>
 <button className="primary" disabled={busy||!name.trim()}><Check/>Save changes</button>
 <button type="button" onClick={()=>{edit(false);setName(learner?.name||'')}}>Cancel</button>
 </form>}
 {error&&<p role="alert">{error}</p>}
 <div className="profileLinks">{links.map(([k,l,I])=><a key={k} href={'#'+k}><I/>{l}<ChevronRight/></a>)}</div>
 </section>
}
