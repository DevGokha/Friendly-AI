import {useEffect,useState} from 'react'
import {Mail,ArrowLeft} from 'lucide-react'
import {api} from './account.mts'
import type {Auth} from '@firebase/auth'

type Settings={config?:{apiKey:string,projectId:string,authDomain:string,appId:string},email:boolean}
type Props={settings:Settings,blocked:boolean,complete:()=>Promise<void>,working:(busy:boolean)=>void}
export default function Providers({settings,blocked,complete,working}:Props){
 const [step,setStep]=useState('choose'),[address,setAddress]=useState(''),[otp,setCode]=useState('')
 const [error,warn]=useState(''),[remaining,tick]=useState(0)
 const [client,setClient]=useState<{auth:Auth,sdk:typeof import('@firebase/auth')}|null>(null)
 useEffect(()=>{
  if(!settings.config)return
  let cancelled=false
  Promise.all([import('@firebase/app'),import('@firebase/auth')]).then(([firebase,sdk])=>{
   const app=firebase.getApps()[0]||firebase.initializeApp(settings.config!)
   const auth=sdk.initializeAuth(app,{persistence:sdk.inMemoryPersistence,popupRedirectResolver:sdk.browserPopupRedirectResolver})
   if(!cancelled)setClient({sdk,auth})
  }).catch(()=>warn('Google sign-in could not load. Please reload.'))
  return()=>{cancelled=true}
 },[settings])
 useEffect(()=>{
  if(!remaining)return
  const timer=setTimeout(()=>tick(remaining-1),1000)
  return()=>clearTimeout(timer)
 },[remaining])
 async function run(task:()=>Promise<void>){
  if(blocked)return
  working(true);warn('')
  try{await task()}catch(e){
   const key=(e as {code?:string}).code
   warn(key?'Google sign-in was interrupted. Allow popups and try again.':e instanceof Error?e.message:'Please try again.')
  }finally{working(false)}
 }
 async function google(){
  if(!client)return
  const {sdk,auth}=client
  const provider=new sdk.GoogleAuthProvider()
  provider.setCustomParameters({prompt:'select_account'})
  const result=await sdk.signInWithPopup(auth,provider)
  try{
   await api('firebase',{idToken:await result.user.getIdToken()})
   await complete()
  }finally{await sdk.signOut(auth)}
 }
 async function send(){
  if(remaining)return
  await api('email-send',{email:address.trim()})
  setCode('');setStep('code');tick(60)
 }
 async function verify(){
  await api('email-verify',{code:otp})
  await complete()
 }
 return <div className="providers">
 {step==='choose'?<>
 {settings.config&&<button className="otherAuth" disabled={blocked||!client} onClick={()=>run(google)}>Continue with Google</button>}
 {settings.email&&<button className="otherAuth" disabled={blocked} onClick={()=>{warn('');setStep('email')}}><Mail/>Get a Gmail code</button>}
 </>:<form onSubmit={e=>{e.preventDefault();void run(step==='email'?send:verify)}}>
 {step==='email'?<>
 <label>Gmail address<input type="email" placeholder="you@gmail.com" autoComplete="email" required maxLength={72} value={address} onChange={e=>setAddress(e.target.value)}/></label>
 <button className="primary" disabled={blocked||remaining>0}>{remaining?'Send again in '+remaining+'s':'Send code'}</button>
 </>:<>
 <p>Check {address} for a six-digit code. It expires in five minutes.</p>
 <label>Verification code<input type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" required value={otp} onChange={e=>setCode(e.target.value.replace(/\D/g,''))}/></label>
 <button className="primary" disabled={blocked||otp.length!==6}>Verify code</button>
 <button type="button" disabled={blocked||remaining>0} onClick={()=>run(send)}>{remaining?'Resend in '+remaining+'s':'Resend code'}</button>
 </>}
 <button type="button" disabled={blocked} onClick={()=>{setStep(step==='code'?'email':'choose');warn('');setCode('')}}><ArrowLeft/> Back</button>
 </form>}
 {error&&<p role="alert">{error}</p>}
 <div className="authDivider">or use a passkey</div>
 </div>
}
