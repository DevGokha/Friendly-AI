import {mailReady,beginEmail,verifyEmail} from './email.mjs'
import {providers,verifyIdentity} from './firebase-auth.mjs'
import {generateRegistrationOptions,generateAuthenticationOptions,verifyRegistrationResponse,verifyAuthenticationResponse} from '@simplewebauthn/server'
const assets=STATIC_FILES
const cookie=(key,val,age)=>'__Host-'+key+'='+val+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age
const fail=(message,status=400)=>{throw new Response(JSON.stringify({error:message}),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})}
const nameOf=value=>{
 if(typeof value!=='string'||!value.trim()||value.length>40||/[\x00-\x1f]/.test(value))fail('Use a name with 1 to 40 characters.')
 return value.trim()
}
const validScore=(key,v)=>{
 if(typeof v!=='string'||v.length>2500)return false
 const score=n=>Number.isInteger(n)&&n>=0&&n<=3
 const lesson=n=>Number.isInteger(n)&&n>=0&&n<50
 try{
  const x=JSON.parse(v)
  if(key==='friendlyAI')return [x.saved,x.done].every(a=>Array.isArray(a)&&a.length<=50&&a.every(lesson))&&(x.last===-1||lesson(x.last))&&typeof x.dark==='boolean'
  if(key==='friendly-sprint')return Array.isArray(x)&&x.length===10&&x.every(score)
  if(/^friendly-best-(robot|class|detective)(-[12])?$/.test(key))return Number.isInteger(x)&&x>=0&&x<=5
  return /^lab-(draw|neural|duel|prompt|tokens|cluster|hunt|drive|factory|evolve|mood|rag|gradient|mission|clean|author|city|reward)$/.test(key)&&score(x)
 }catch{return false}
}
async function account(req,db,url,env){
 const now=Date.now(), rpID=url.hostname, op=url.pathname.slice(5)
 const stmt=(q,...args)=>db.prepare(q).bind(...args)
 const token=k=>(req.headers.get('Cookie')||'').split(/; */).find(v=>v.startsWith('__Host-'+k+'='))?.split('=')[1]||''
 const reply=(data,header)=>Response.json(data,{headers:{'Cache-Control':'private, no-store',...(header?{'Set-Cookie':header}:{})}})
 if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||req.headers.get('Content-Type')!=='application/json')fail('Open Friendly AI directly to continue.',403)
 if(Number(req.headers.get('content-length'))>32000)fail('Request too large.')
 const raw=await req.text()
 if(raw.length>32000)fail('Request too large.')
 const body=JSON.parse(raw)
 async function startSession(id,writes){
  const key=crypto.randomUUID(),age=30*86400
  await db.batch([...writes,stmt('DELETE FROM sessions WHERE token=?',token('session')),stmt('INSERT INTO sessions VALUES(?,?,?)',key,id,now+age*1000)])
  return reply({id},cookie('session',key,age))
 }
 async function externalSession(identity){
  const existing=await stmt('SELECT id FROM learners WHERE credential=?',identity.key).first()
  if(existing)return startSession(existing.id,[])
  const id=crypto.randomUUID()
  const name=identity.name||'Learner'
  return startSession(id,[stmt('INSERT INTO learners VALUES(?,?,?,?,?)',id,name,identity.key,identity.method,0)])
 }
 if(op==='providers'){
  const google=providers(env)
  return reply(google||mailReady(env)?{...google,email:!!mailReady(env)}:null)
 }
 if(op==='email-send'||op==='email-verify'){
  if(!mailReady(env))fail('Email is unavailable. Use a passkey.',503)
  const context={env,stmt,now,req,body,fail,token}
  if(op==='email-send'){
   const id=await beginEmail(context)
   return reply({sent:true},cookie('mail',id,300))
  }
  return externalSession(await verifyEmail(context))
 }
 if(op==='firebase'){
  const settings=providers(env)
  if(!settings)fail('Google sign-in is not configured.',503)
  if(typeof body.idToken!=='string'||body.idToken.length>12000)fail('Invalid sign-in.')
  const identity=await verifyIdentity(body.idToken,settings).catch(()=>null)
  if(!identity)fail('Unable to verify this sign-in. Please try again.',403)
  return externalSession(identity)
 }
 if(op==='begin'){
  const mode=body.mode
  if(!['signup','login'].includes(mode))fail('Choose sign in or sign up.')
  const options=mode==='signup'?await generateRegistrationOptions({rpID,rpName:'Friendly AI',userName:nameOf(body.name),authenticatorSelection:{residentKey:'required',userVerification:'required'},attestationType:'none'}):await generateAuthenticationOptions({rpID,userVerification:'required'})
  const key=crypto.randomUUID()
  await db.batch([stmt('DELETE FROM challenges WHERE expires < ?',now),stmt('DELETE FROM sessions WHERE expires < ?',now),stmt('INSERT INTO challenges VALUES(?,?,?,?)',key,options.challenge,mode,now+180000)])
  return reply(options,cookie('challenge',key,180))
 }
 if(op==='finish'){
  const challenge=await stmt('DELETE FROM challenges WHERE token=? AND expires>? RETURNING *',token('challenge'),now).first()
  if(!challenge)fail('Your request expired. Please try again.')
  const opts={response:body.response,expectedChallenge:challenge.challenge,expectedOrigin:url.origin,expectedRPID:rpID,requireUserVerification:true}
  let id,write
  if(challenge.mode==='signup'){
   const result=await verifyRegistrationResponse(opts).catch(()=>null)
   if(!result?.verified)fail('Could not register this passkey.')
   const cred=result.registrationInfo.credential
   id=crypto.randomUUID()
   write=stmt('INSERT INTO learners VALUES(?,?,?,?,?)',id,nameOf(body.name),cred.id,btoa(String.fromCharCode(...cred.publicKey)),cred.counter)
  }else{
   const row=await stmt('SELECT * FROM learners WHERE credential=?',body.response.id).first()
   if(!row)fail('No profile matches this passkey. Try another or sign up.')
   const result=await verifyAuthenticationResponse({...opts,credential:{id:row.credential,publicKey:Uint8Array.from(atob(row.publickey),c=>c.charCodeAt(0)),counter:row.counter}}).catch(()=>null)
   if(!result?.verified)fail('Could not verify your passkey.')
   id=row.id
   write=stmt('UPDATE learners SET counter=? WHERE id=?',result.authenticationInfo.newCounter,id)
  }
  return startSession(id,[write])
 }
 const session=token('session')
 if(op==='logout'){
  await stmt('DELETE FROM sessions WHERE token=?',session).run()
  return reply({},cookie('session','',0))
 }
 const user=session?await stmt("SELECT id,name,CASE WHEN credential LIKE 'firebase:%' OR credential LIKE 'gmail:%' THEN publickey ELSE 'passkey' END AS method FROM learners JOIN sessions ON learner=id WHERE token=? AND expires>?",session,now).first():null
 if(op==='library'&&!user)fail('Sign in to continue.',401)
 if(op==='library'||op==='me'){
  if(!user)return reply(null)
  const rows=await stmt('SELECT field,value FROM learning WHERE learner=?',user.id).all()
  return reply({...user,html:op==='library'?LESSON_HTML:undefined,values:Object.fromEntries(rows.results.map(x=>[x.field,x.value]))})
 }
 if(!user||user.id!==body.id)fail('Please sign in again.',401)
 if(op==='rename')await stmt('UPDATE learners SET name=? WHERE id=?',nameOf(body.name),user.id).run()
 else if(op==='save'){
  const values=Object.entries(body.values)
  if(!values.length||values.length>32||!values.every(([k,v])=>validScore(k,v)))fail('Invalid progress data.')
  await db.batch(values.map(([k,v])=>stmt('INSERT INTO learning VALUES(?,?,?) ON CONFLICT(learner,field) DO UPDATE SET value=excluded.value',user.id,k,v)))
 }else fail('Unknown request.',404)
 return reply({})
}
export default {async fetch(req,env){
 const url=new URL(req.url)
 if(url.pathname.startsWith('/api/')){
  try{return await account(req,env.DB,url,env)}catch(e){if(e instanceof Response)return e;return Response.json({error:'Unable to complete this request. Please try again.'},{status:500,headers:{'Cache-Control':'no-store'}})}
 }
 if(url.pathname.startsWith('/_astro/App.')&&url.pathname.endsWith('.js')){
  const token=(req.headers.get('Cookie')||'').split(/; */).find(v=>v.startsWith('__Host-session='))?.split('=')[1]
  if(!token||!await env.DB.prepare('SELECT learner FROM sessions WHERE token=? AND expires>?').bind(token,Date.now()).first())return new Response('Sign in required',{status:401,headers:{'Cache-Control':'no-store'}})
 }
 const file=assets[url.pathname==='/'?'/index.html':url.pathname]
 if(!Array.isArray(file))return new Response('Not found',{status:404})
 return new Response(Uint8Array.from(atob(file[1]),c=>c.charCodeAt(0)),{headers:{'Content-Type':file[0],'Cache-Control':url.pathname.startsWith('/_astro/App.')?'private, no-store':'no-cache'}})
}}
