import Providers from './Providers'
import {useEffect,useState,useRef} from 'react'
import {Fingerprint,ArrowRight} from 'lucide-react'
import {activate,api,learner} from './account.mts'
import './gate.css'

type Library={App:typeof import('./App')['default'],lessons:any[],html:string}

export default function Gate(){
 const [library,show]=useState<Library|null>(null),[signup,choose]=useState(false)
 const [name,setName]=useState(''),[error,warn]=useState(''),[busy,wait]=useState(true)
 const [canImport,offer]=useState(false),[copy,select]=useState(false)
 const [settings,configure]=useState<React.ComponentProps<typeof Providers>['settings']|null>(null)
 const generation=useRef(0)
 function lock(){
  generation.current++
  activate(null);show(null);wait(false);setName('');select(false)
  if(location.hash!=='#signup')history.replaceState(null,'','#login')
  choose(location.hash==='#signup')
 }
 async function refresh(){
  const n=++generation.current
  try{
   const current=await api('library')
   if(n!==generation.current)return
   const {html,...user}=current
   const catalog=new DOMParser().parseFromString(html,'text/html').getElementById('catalog')
   if(!catalog)throw Error('Lessons unavailable. Reload and try again.')
   const {default:App}=await import('./App')
   if(n!==generation.current)return
   if(['#login','#signup',''].includes(location.hash))history.replaceState(null,'','#learn')
   activate(user)
   show({App,lessons:JSON.parse(catalog.dataset.lessons!),html:catalog.innerHTML})
   warn('')
  }catch(e){
   if(n!==generation.current)return
   lock();warn('Connect to the internet and reload to check your account.')
  }finally{if(n===generation.current)wait(false)}
 }
 useEffect(()=>{
  void api('providers').then(configure).catch(()=>configure(null))
  function route(){
   if(learner)return
   choose(location.hash==='#signup');warn('')
   if(!['#login','#signup'].includes(location.hash))history.replaceState(null,'','#login')
  }
  function changed(e:StorageEvent){if(e.key==='account-event'){lock();void refresh()}}
  function restore(e:PageTransitionEvent){if(e.persisted){lock();void refresh()}}
  function hide(){document.documentElement.classList.add('session-hidden')}
  function reveal(){document.documentElement.classList.remove('session-hidden')}
  async function check(){
   if(document.hidden||!learner)return
   const id=learner.id
   try{const user=await api('me');if(learner?.id===id&&user?.id!==id)lock()}catch{if(learner?.id===id)lock()}
  }
  try{offer(!!localStorage.getItem('friendlyAI'))}catch{}
  choose(location.hash==='#signup')
  window.addEventListener('signed-out',lock)
  window.addEventListener('hashchange',route)
  window.addEventListener('storage',changed)
  window.addEventListener('pagehide',hide)
  window.addEventListener('pageshow',restore)
  window.addEventListener('pageshow',reveal)
  document.addEventListener('visibilitychange',check)
  void refresh()
  return()=>{
   generation.current++
   window.removeEventListener('signed-out',lock)
   window.removeEventListener('hashchange',route)
   window.removeEventListener('storage',changed)
   window.removeEventListener('pagehide',hide)
   window.removeEventListener('pageshow',restore)
   window.removeEventListener('pageshow',reveal)
   document.removeEventListener('visibilitychange',check)
  }
 },[])
 async function submit(){
  if(busy)return
  wait(true);warn('')
  try{
   if(!window.PublicKeyCredential)throw Error('Open Friendly AI in a browser that supports passkeys.')
   const {startRegistration,startAuthentication}=await import('@simplewebauthn/browser')
   const optionsJSON=await api('begin',{mode:signup?'signup':'login',name:name.trim()})
   let response
   try{response=signup?await startRegistration({optionsJSON}):await startAuthentication({optionsJSON})}
   catch{throw Error('Passkey prompt cancelled or unavailable. Try again in your browser.')}
   const {id}=await api('finish',{response,name:name.trim()})
   if(signup&&copy){
    const values:Record<string,string>={}
    for(const key of Object.keys(localStorage)){
     if(key==='friendlyAI'||key==='friendly-sprint'||key.startsWith('lab-')||key.startsWith('friendly-best-')){
      const v=localStorage.getItem(key);if(v)values[key]=v
     }
    }
    if(Object.keys(values).length)await api('save',{id,values})
   }
   await refresh()
   try{localStorage.setItem('account-event',String(Date.now()))}catch{}
  }catch(e){warn(e instanceof Error?e.message:'Please try again.')}
  finally{wait(false)}
 }
 if(library&&learner){
  const {App,lessons,html}=library
  return <App key={learner.id} lessons={lessons} refresh={refresh}><div dangerouslySetInnerHTML={{__html:html}}/></App>
 }
 return <div className="shell access">
 <main className="entry">
  <div className="wordmark"><img src="/icon.svg" alt="" width="40" height="40"/>Friendly <span>AI</span></div>
  <div className="switcher"><a href="#login" aria-current={!signup?'page':undefined}>Sign in</a><a href="#signup" aria-current={signup?'page':undefined}>Sign up</a></div>
  <h1>{signup?'Create your account':'Welcome back'}</h1>
  {settings?<><p>Choose a sign-in method. Your first sign-in creates your profile.</p>
  <Providers key={signup?'signup':'login'} settings={settings} blocked={busy} working={wait} complete={async()=>{
   await refresh()
   try{localStorage.setItem('account-event',String(Date.now()))}catch{}
  }}/></>:<p>{signup?'Choose a display name and create a passkey on your device.':'Use your Friendly AI passkey to continue.'}</p>}
  <form onSubmit={e=>{e.preventDefault();void submit()}}>
   {signup&&<label>Display name<input type="text" required maxLength={40} placeholder="Your name" autoComplete="nickname" value={name} onChange={e=>setName(e.target.value)}/></label>}
   {signup&&canImport&&<label className="importOld"><input type="checkbox" checked={copy} onChange={e=>select(e.target.checked)}/>Import earlier activity from this device</label>}
   <button disabled={busy||(signup&&!name.trim())} className="primary"><Fingerprint/>{busy?'Please waitâ€¦':signup?'Sign up with a passkey':'Sign in with a passkey'}<ArrowRight/></button>
  </form>
  {error&&<p role="alert">{error}</p>}
  <p className="passHelp">{signup?'Keep your passkey for future sign-ins.':'Confirm with your fingerprint, face or device PIN.'}</p>
 </main></div>
}
