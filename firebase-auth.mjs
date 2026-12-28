import {importX509,jwtVerify} from 'jose'

export function providers(env){
 const {FIREBASE_API_KEY:apiKey,FIREBASE_AUTH_DOMAIN:authDomain,FIREBASE_PROJECT_ID:projectId,FIREBASE_APP_ID:appId}=env
 if(!apiKey||!authDomain||!projectId||!appId)return null
 return {config:{apiKey,authDomain,projectId,appId},sms:env.FIREBASE_SMS_ENABLED==='true'}
}

let cache
async function googleKey({kid,alg}){
 if(typeof kid!=='string'||alg!=='RS256')throw Error('Invalid header')
 if(!cache||cache.until<=Date.now()){
  const response=await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com')
  if(!response.ok)throw Error('Signing keys unavailable')
  const seconds=Number(response.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1]||0)
  cache={certs:await response.json(),until:Date.now()+seconds*1000}
 }
 if(!Object.hasOwn(cache.certs,kid))throw Error('Unknown key')
 return importX509(cache.certs[kid],'RS256')
}
export async function verifyIdentity(token,settings){
 const project=settings.config.projectId
 const {payload}=await jwtVerify(token,googleKey,{
  algorithms:['RS256'],issuer:'https://securetoken.google.com/'+project,audience:project,
  requiredClaims:['sub','exp','iat','auth_time'],maxTokenAge:'5 minutes',clockTolerance:5
 })
 return identityFromVerifiedClaims(payload,settings)
}
export function identityFromVerifiedClaims(payload,settings){
 const now=Math.floor(Date.now()/1000)
 if(typeof payload.sub!=='string'||!payload.sub.length||payload.sub.length>128||
    !Number.isInteger(payload.auth_time)||payload.auth_time>now+5||now-payload.auth_time>300)throw Error('Stale sign-in')
 const provider=payload.firebase?.sign_in_provider
 if(provider==='google.com'){
  if(!payload.email_verified||typeof payload.email!=='string'||!payload.email)throw Error('Unverified email')
 }else if(provider==='phone'){
  if(!settings.sms||!/^\+[1-9]\d{7,14}$/.test(payload.phone_number))throw Error('Phone sign-in unavailable')
 }else throw Error('Unsupported identity')
 return {key:'firebase:'+settings.config.projectId+':'+payload.sub,method:provider==='phone'?'mobile number':'Google',
  name:typeof payload.name==='string'?payload.name.replace(/[\x00-\x1f]/g,'').trim().slice(0,40):''}
}
