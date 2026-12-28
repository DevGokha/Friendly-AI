// Run after npm run build with Node 24+
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_accounts.sql','utf8'))
const DB={
 prepare(sql){const s=db.prepare(sql);return {bind(...args){return {first:()=>s.get(...args),run:()=>s.run(...args),all:()=>({results:s.all(...args)})}}}},
 batch:queries=>queries.map(q=>q.run())
}
const app=(await import('data:text/javascript;base64,'+readFileSync('dist/server/index.js').toString('base64'))).default
const origin='https://learn.example.org'
const api=(op,body={},cookie='',source=origin)=>app.fetch(new Request(origin+'/api/'+op,{method:'POST',headers:{Origin:source,Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify(body)}),{DB})
const page=await app.fetch(new Request(origin),{DB})
const home=await page.text()
assert.match(home,/Friendly AI/)
assert.match(home,/Sign up/)
assert.doesNotMatch(home,/Continue as guest|My progress|id="text-|#saved|#games/)
assert.equal((await api('library')).status,401)
assert.equal((await app.fetch(new Request(origin+'/library/index.html'),{DB})).status,404)
const manifest=readFileSync('dist/client/sw.js','utf8')
assert.doesNotMatch(manifest,/library|_astro\/App\./)
const appPath=readFileSync('dist/server/index.js','utf8').match(/\/_astro\/App\.[a-zA-Z0-9_-]+\.js/)[0]
assert.equal((await app.fetch(new Request(origin+appPath),{DB})).status,401)
assert.equal((await api('save')).status,401)
assert.equal((await api('me',{},'','https://other.example.org')).status,403)
assert.equal(await (await api('me')).json(),null)
for(const mode of ['signup','login']){
 const r=await api('begin',{name:'Demo',mode})
 const data=await r.json()
 assert.ok(data.challenge,JSON.stringify(data))
 assert.ok(r.headers.get('set-cookie').includes('HttpOnly'))
 const cookie=r.headers.get('set-cookie').split(';')[0]
 assert.equal((await api('finish',{response:{id:'no-match'}},cookie)).status,400)
 assert.equal(db.prepare('SELECT count(*) AS n FROM challenges').get().n,0)
}
for(const id of ['a','b']){
 db.prepare('INSERT INTO learners VALUES(?,?,?,?,?)').run(id,'Demo',id,'test',0)
 db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(id,id,Date.now()+60000)
}
const a='__Host-session=a',b='__Host-session=b'
const signedIn=await (await api('library',{},a)).json()
assert.ok(signedIn.html.includes('data-lessons='))
assert.equal(signedIn.html.match(/id="text-\d+"/g)?.length,50)
assert.equal((await app.fetch(new Request(origin+appPath,{headers:{Cookie:a}}),{DB})).status,200)
const values={'lab-draw':'2',friendlyAI:JSON.stringify({done:[0],saved:[1],last:0,dark:false})}
assert.equal((await api('save',{id:'a',values},a)).status,200)
assert.equal((await api('save',{id:'a',values},b)).status,401)
assert.equal((await api('save',{id:'a',values:{'lab-draw':'6'}},a)).status,400)
assert.equal((await api('rename',{id:'a',name:'Sam'},a)).status,200)
assert.deepEqual(await (await api('me',{},a)).json(),{name:'Sam',id:'a',method:'passkey',values})
assert.deepEqual((await (await api('me',{},b)).json()).values,{})
await api('logout',{},a)
assert.equal(await (await api('me',{},a)).json(),null)
assert.equal((await api('library',{},a)).status,401)
assert.equal((await app.fetch(new Request(origin+appPath,{headers:{Cookie:a}}),{DB})).status,401)
console.log('Gate, account routes, profile changes, isolation, sign out and database checks passed')

assert.equal(await (await api('providers')).json(),null)
assert.equal((await api('firebase',{idToken:'invalid'})).status,503)
const {providers,identityFromVerifiedClaims}=await import('./firebase-auth.mjs')
const config={FIREBASE_PROJECT_ID:'demo',FIREBASE_AUTH_DOMAIN:'demo.firebaseapp.com',FIREBASE_APP_ID:'demo',FIREBASE_API_KEY:'demo'}
const base=providers(config)
assert.equal(base.sms,false)
const claims={sub:'uid1',auth_time:Math.floor(Date.now()/1000),email_verified:true,email:'demo@example.org',firebase:{sign_in_provider:'google.com'}}
assert.equal(identityFromVerifiedClaims(claims,base).method,'Google')
assert.throws(()=>identityFromVerifiedClaims({...claims,email_verified:false},base))
assert.throws(()=>identityFromVerifiedClaims({...claims,auth_time:0},base))
const phone={...claims,phone_number:'+12025550100',firebase:{sign_in_provider:'phone'}}
assert.throws(()=>identityFromVerifiedClaims(phone,base))
assert.equal(identityFromVerifiedClaims(phone,{...base,sms:true}).method,'mobile number')
const invalid=await app.fetch(new Request(origin+'/api/firebase',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({idToken:'invalid'})}),{DB,...config})
assert.equal(invalid.status,403)
assert.equal(invalid.headers.get('Set-Cookie'),null)
console.log('Provider configuration and validation tests passed')
