import {useEffect, useRef, useState} from 'react'
import {Download, X} from 'lucide-react'

type InstallPrompt = Event & {prompt:()=>Promise<{outcome:string}>}

export default function Install(){
 const dialog=useRef<HTMLDialogElement>(null)
 const [prompt,setPrompt]=useState<InstallPrompt|null>(null)
 const [installed,setInstalled]=useState(false)
 const [cached,setCached]=useState(false)
 useEffect(()=>{
   const capture=(event:Event)=>{event.preventDefault();setPrompt(event as InstallPrompt)}
   const finish=()=>{dialog.current?.close();setInstalled(true)}
   if(window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone)finish()
   window.addEventListener('beforeinstallprompt',capture)
   window.addEventListener('appinstalled',finish)
   if('serviceWorker' in navigator)navigator.serviceWorker.ready.then(reg=>{
     if(reg.active && new URL(reg.active.scriptURL).pathname==='/sw.js')setCached(true)
   }).catch(()=>{})
   if(location.hash==='#install')dialog.current?.showModal()
   return ()=>{
     window.removeEventListener('beforeinstallprompt',capture)
     window.removeEventListener('appinstalled',finish)
   }
 },[])
 async function install(){
   if(prompt){
     setPrompt(null)
     try{await prompt.prompt();return}catch{}
   }
   dialog.current?.showModal()
 }
 if(installed)return null
 return <>
   <button className="install" onClick={install}><Download/>Install app</button>
   <dialog className="instructions" ref={dialog} aria-labelledby="install-title" onClose={()=>{if(location.hash==='#install')history.replaceState(null,'','#learn')}}>
     <div className="line"><h2 id="install-title">Install Friendly AI</h2><button className="theme" aria-label="Close" onClick={()=>dialog.current?.close()}><X/></button></div>
     <h3>Android</h3><p>In Chrome, open the three-dot menu, choose Add to Home screen, then Install.</p>
     <h3>iPhone or iPad</h3><p>In Safari, tap Share and choose Add to Home Screen. Turn on Open as Web App if shown, then tap Add.</p>
     <h3>Computer</h3><p>In Chrome or Edge, look for the install icon in the address bar or the install option in the browser menu.</p>
     {prompt&&<button className="primary" onClick={install}>Install on this device</button>}
     <p role="status">{cached?'Offline cache ready on this browser.':'You can also continue learning in this browser.'}</p>
   </dialog>
 </>
}
