export type Learner={id:string,name:string,method:string,values:Record<string,string>}
export let learner:Learner|null=null
export async function api(op:string,body:object={}){
 const r=await fetch('/api/'+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',keepalive:true,signal:AbortSignal.timeout(12000)})
 if(!r.headers.get('Content-Type')?.includes('application/json'))throw Error('Connect to the latest Friendly AI site to use accounts.')
 if(r.status===401)window.dispatchEvent(new Event('signed-out'))
 const result=await r.json()
 if(!r.ok)throw Error(result.error)
 return result
}
let dirty:Record<string,string>={},pending:Promise<void>|null=null
function status(message:string){window.dispatchEvent(new CustomEvent('sync-status',{detail:message}))}
export async function flush(){
 if(pending)return pending
 if(!learner||!Object.keys(dirty).length)return
 const values=dirty;dirty={}
 status('Saving…')
 pending=api('save',{id:learner.id,values}).then(()=>status('')).catch(e=>{
  dirty={...values,...dirty}
  status('Unsaved changes. Reconnect and retry before leaving.')
  throw e
 }).finally(()=>{pending=null})
 await pending
 if(Object.keys(dirty).length)await flush()
}
export function activate(user:Learner|null){learner=user;dirty={}}
export const store={
 getItem(key:string){return learner?.values[key]??null},
 setItem(key:string,value:string){
  if(!learner)return
  if(learner.values[key]===value)return
  learner.values[key]=value;dirty[key]=value
  void flush().catch(()=>{})
 }
}
if(typeof window!=='undefined'){
 window.addEventListener('online',()=>void flush().catch(()=>{}))
 window.addEventListener('beforeunload',e=>{if(pending||Object.keys(dirty).length){e.preventDefault();e.returnValue=true}})
}
