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
assert.match(await page.text(),/Friendly AI/)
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
const values={'lab-draw':'2',friendlyAI:JSON.stringify({done:[0],saved:[1],last:0,dark:false})}
assert.equal((await api('save',{id:'a',values},a)).status,200)
assert.equal((await api('save',{id:'a',values},b)).status,401)
assert.equal((await api('save',{id:'a',values:{'lab-draw':'6'}},a)).status,400)
assert.equal((await api('rename',{id:'a',name:'Sam'},a)).status,200)
assert.deepEqual(await (await api('me',{},a)).json(),{name:'Sam',id:'a',values})
assert.deepEqual((await (await api('me',{},b)).json()).values,{})
await api('logout',{},a)
assert.equal(await (await api('me',{},a)).json(),null)
console.log('Account routes, profile changes, isolation, sign out and database checks passed')
