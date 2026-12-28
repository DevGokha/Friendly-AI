import {useEffect,useRef,useState} from 'react'
import {Smartphone,ArrowLeft} from 'lucide-react'
import {api} from './account.mts'
import type {Auth,ConfirmationResult,RecaptchaVerifier,UserCredential} from '@firebase/auth'

type Settings={config:{apiKey:string,projectId:string,authDomain:string,appId:string},sms:boolean}
type Props={settings:Settings,blocked:boolean,complete:()=>Promise<void>,working:(busy:boolean)=>void}
export default function Providers({settings,blocked,complete,working}:Props){
 const [mobile,toggle]=useState(false),[number,phone]=useState('+91 '),[otp,code]=useState(''),[consent,allow]=useState(false)
 const [error,warn]=useState(''),[confirmation,sent]=useState<ConfirmationResult|null>(null)
 const [remaining,tick]=useState(0)
 const container=useRef<HTMLDivElement>(null),captcha=useRef<RecaptchaVerifier|null>(null)
 const [client,setClient]=useState<{auth:Auth,sdk:typeof import('@firebase/auth')}|null>(null)
 useEffect(()=>{
  let cancelled=false
  Promise.all([import('@firebase/app'),import('@firebase/auth')]).then(([firebase,sdk])=>{
   const app=firebase.getApps()[0]||firebase.initializeApp(settings.config)
   const auth=sdk.initializeAuth(app,{persistence:sdk.inMemoryPersistence,popupRedirectResolver:sdk.browserPopupRedirectResolver})
   if(!cancelled)setClient({sdk,auth})
  }).catch(()=>warn('Unable to load Google sign-in. Please reload.'))
  return()=>{cancelled=true;captcha.current?.clear()}
 },[])
 useEffect(()=>{
  if(!remaining)return
  const t=setTimeout(()=>tick(remaining-1),1000)
  return()=>clearTimeout(t)
 },[remaining])
 async function finish(result:UserCredential){
  try{
   await api('firebase',{idToken:await result.user.getIdToken()})
   await complete()
  }finally{await client!.sdk.signOut(client!.auth)}
 }
 async function run(task:()=>Promise<void>){
  if(!client||blocked)return
  working(true);warn('')
  try{await task()}catch(e){
   const key=(e as {code?:string}).code
   const messages:Record<string,string>={
    'auth/popup-closed-by-user':'The Google window was closed. Try again when ready.',
    'auth/popup-blocked':'Allow popups or open Friendly AI in your browser.',
    'auth/invalid-verification-code':'Incorrect code. Check the six digits and retry.',
    'auth/code-expired':'Code expired. Request another code.',
    'auth/invalid-phone-number':'Enter a valid mobile number including the country code.',
    'auth/too-many-requests':'Too many requests. Please wait before trying again.',
    'auth/unauthorized-domain':'This site is not authorized in Firebase.',
    'auth/operation-not-allowed':'This sign-in method is not enabled in Firebase.'
   }
   warn(key?messages[key]||'Sign-in failed. Try again in your browser.':e instanceof Error?e.message:'Sign-in failed.')
  }finally{working(false)}
 }
 function send(){
  const value=number.replace(/[ ()-]/g,'')
  if(!consent||remaining||!settings.sms)return
  if(!/^\+[1-9]\d{7,14}$/.test(value)){warn('Include your country code, such as +91.');return}
  void run(async()=>{
   const {auth,sdk}=client!
   const verifier=new sdk.RecaptchaVerifier(auth,container.current!,{size:'invisible'})
   captcha.current=verifier
   try{
    const result=await sdk.signInWithPhoneNumber(auth,value,verifier)
    sent(result);code('');tick(60)
   }finally{verifier.clear();captcha.current=null}
  })
 }
 return <div className="providers">
 {!mobile?<><button className="otherAuth" disabled={blocked||!client} onClick={()=>run(async()=>{
  const {sdk,auth}=client!
  const provider=new sdk.GoogleAuthProvider()
  provider.setCustomParameters({prompt:'select_account'})
  await finish(await sdk.signInWithPopup(auth,provider))
 })}>Continue with Google</button>
 {settings.sms&&<button className="otherAuth" disabled={blocked||!client} onClick={()=>{warn('');toggle(true)}}><Smartphone/>Continue with mobile number</button>}</>:
 <form onSubmit={e=>{e.preventDefault();if(confirmation)void run(async()=>finish(await confirmation.confirm(otp)));else send()}}>
 {confirmation?<><label>SMS code sent to {number}<input type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" required value={otp} onChange={e=>code(e.target.value.replace(/\D/g,''))}/></label>
 <button className="primary" disabled={blocked||otp.length!==6}>Verify code</button>
 <button type="button" disabled={blocked||remaining>0} onClick={send}>{remaining?'Resend in '+remaining+'s':'Resend code'}</button></>:<>
 <label>Mobile number<input type="tel" autoComplete="tel" required value={number} onChange={e=>phone(e.target.value)}/></label>
 <label className="importOld"><input type="checkbox" checked={consent} onChange={e=>allow(e.target.checked)}/>I agree to receive a verification SMS and to Google storing my number for spam and abuse prevention. Carrier rates may apply.</label>
 <button className="primary" disabled={!consent||blocked||remaining>0}>{remaining?'Send again in '+remaining+'s':'Send verification code'}</button></>}
 <button type="button" disabled={blocked} onClick={()=>{if(confirmation)sent(null);else toggle(false);warn('');code('')}}><ArrowLeft/> Back</button>
 </form>}
 <div ref={container}></div>
 {error&&<p role="alert">{error}</p>}
 <div className="authDivider">or use a passkey</div>
 </div>
}
