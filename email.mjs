const encoder=new TextEncoder()
export function mailReady(env){
 return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(env.MAIL_SCRIPT_URL||'')&&env.MAIL_SECRET?.length>=32
}
async function digest(secret,text){
 const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign'])
 return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign('HMAC',key,encoder.encode(text)))))
}
function randomCode(){
 const value=new Uint32Array(1)
 do{crypto.getRandomValues(value)}while(value[0]>=4294000000)
 return String(value[0]%1000000).padStart(6,'0')
}
export async function beginEmail({env,stmt,now,req,body,fail}){
 const email=String(body.email||'').trim().toLowerCase()
 if(!/^[a-z0-9]+(?:\.[a-z0-9]+)*@gmail\.com$/.test(email)||email.length>72)fail('Enter your Gmail address.')
 const recipient=await digest(env.MAIL_SECRET,'gmail:'+email.split('@')[0].replaceAll('.',''))
 const source=await digest(env.MAIL_SECRET,'source:'+(req.headers.get('CF-Connecting-IP')||'shared'))
 const id=crypto.randomUUID(),code=randomCode()
 const proof=await digest(env.MAIL_SECRET,'code:'+id+':'+code)
 await stmt('DELETE FROM email_challenges WHERE created<=?',now-86400000).run()
 const accepted=await stmt(
  'INSERT INTO email_challenges (id,recipient,source,created,proof) SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM email_challenges)<80 AND (SELECT COUNT(*) FROM email_challenges WHERE source=?)<16 AND (SELECT COUNT(*) FROM email_challenges WHERE recipient=?)<6 AND NOT EXISTS(SELECT 1 FROM email_challenges WHERE recipient=? AND created>?) RETURNING id',
  id,recipient,source,now,proof,source,recipient,recipient,now-60000).first()
 if(!accepted)fail('Email limit reached. Please wait or use a passkey.',429)
 await stmt('UPDATE email_challenges SET proof=NULL WHERE recipient=? AND id<>?',recipient,id).run()
 try{
  const result=await fetch(env.MAIL_SCRIPT_URL,{method:'POST',redirect:'manual',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,code,secret:env.MAIL_SECRET}),signal:AbortSignal.timeout(9000)})
  let response=result
  if(result.status===302||result.status===303){
   const url=new URL(result.headers.get('Location'))
   if(url.origin!=='https://script.googleusercontent.com')throw Error()
   response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(3500)})
  }
  if(!response.ok||(await response.text()).trim()!=='sent')throw Error()
 }catch{
  await stmt('UPDATE email_challenges SET proof=NULL WHERE id=?',id).run()
  fail('Email delivery is unavailable. Use a passkey or try again later.',503)
 }
 return id
}
export async function verifyEmail({env,stmt,now,token,body,fail}){
 const id=token('mail')
 const invalid=()=>fail('Incorrect or expired code. Request a new code if needed.',403)
 if(!id||typeof body.code!=='string'||!/^\d{6}$/.test(body.code))invalid()
 const proof=await digest(env.MAIL_SECRET,'code:'+id+':'+body.code)
 const row=await stmt('UPDATE email_challenges SET tries=tries+1,proof=CASE WHEN proof=? THEN NULL ELSE proof END WHERE id=? AND proof IS NOT NULL AND tries<5 AND created>? RETURNING recipient,proof',proof,id,now-300000).first()
 if(!row||row.proof!==null)invalid()
 return {key:'gmail:'+row.recipient,method:'Gmail code',name:'Learner'}
}
