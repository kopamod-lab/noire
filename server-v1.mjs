import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {DatabaseSync} from 'node:sqlite'
import {randomUUID,scrypt,timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'

const db=new DatabaseSync('bloom.db')
db.exec(`CREATE TABLE IF NOT EXISTS users(email TEXT PRIMARY KEY,salt TEXT,hash BLOB);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,email TEXT,expiry INTEGER);
CREATE TABLE IF NOT EXISTS projects(id TEXT PRIMARY KEY,owner TEXT,data TEXT,updated INTEGER)`)
const query=sql=>db.prepare(sql)
const ai=!!process.env.OPENAI_API_KEY
const types={html:'text/html',js:'text/javascript',css:'text/css',jpg:'image/jpeg',svg:'image/svg+xml'}
const hits=new Map()
http.createServer(async(req,res)=>{
 const send=(data,status=200)=>{
   res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'})
   res.end(JSON.stringify(data))
 }
 try{
 const path=req.url.split('?')[0]
 if(!path.startsWith('/api/')){
   const file=path==='/'?'index.html':path.slice(1)
   if(!/^[\w-]+\.(html|js|css|jpg|svg)$/.test(file))return send({},404)
   const bytes=await readFile('public/'+file)
   res.writeHead(200,{'Content-Type':types[file.split('.')[1]],'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'})
   return res.end(bytes)
 }
 const token=req.headers.cookie?.match(/(?:^|; )bloom=([\w-]+)/)?.[1]||''
 const owner=query('SELECT email FROM sessions WHERE token=? AND expiry>?').get(token,Date.now())?.email
 if(req.method==='GET'&&path==='/api/me')return send({email:owner,ai})
 if(req.method==='GET'&&path==='/api/projects')return send(owner?query('SELECT data FROM projects WHERE owner=? ORDER BY updated DESC').all(owner).map(r=>JSON.parse(r.data)):[])
 if(req.method!=='POST'||req.headers['content-type']!=='application/json'||(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host))return send({},403)
 let body=''
 req.setEncoding('utf8')
 for await(const chunk of req){body+=chunk;if(body.length>4000000)return send({error:'Project too large'},413)}
 const data=JSON.parse(body)
 if(['/api/login','/api/signup','/api/build'].includes(path)){
   const ip=req.socket.remoteAddress
   hits.set(ip,(hits.get(ip)||0)+1)
   if(hits.get(ip)>20)return send({error:'Please try again in a minute.'},429)
 }
 if(path==='/api/logout'){
   query('DELETE FROM sessions WHERE token=?').run(token)
   res.setHeader('Set-Cookie','bloom=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0')
   return send({})
 }
 if(path==='/api/login'||path==='/api/signup'){
   const email=String(data.email).trim().toLowerCase(),pw=String(data.password||'')
   if(!/^\S+@\S+\.\S+$/.test(email)||pw.length<8||pw.length>256)return send({error:'Use a valid email and 8–256 character password.'},400)
   const user=query('SELECT * FROM users WHERE email=?').get(email)
   const salt=user?.salt||randomUUID(),hash=await promisify(scrypt)(pw,salt,64)
   if(path==='/api/signup'){
     if(!query('INSERT OR IGNORE INTO users VALUES(?,?,?)').run(email,salt,hash).changes)return send({error:'Account already exists. Log in instead.'},409)
   }else if(!user||!timingSafeEqual(hash,user.hash))return send({error:'Incorrect email or password.'},401)
   const id=randomUUID()
   query('INSERT INTO sessions VALUES(?,?,?)').run(id,email,Date.now()+2592000000)
   res.setHeader('Set-Cookie','bloom='+id+'; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000')
   return send({email,ai})
 }
 if(!owner)return send({error:'Log in to continue.'},401)
 if(path==='/api/build'&&ai){
   const result=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({
     model:process.env.OPENAI_MODEL||'gpt-4.1-mini',instructions:'Return only a complete self-contained responsive HTML document with polished visual design, inline CSS and functional inline JavaScript. No markdown. No network requests. You can use /hills.jpg (mountains), /style.jpg (fashion), /audio.jpg (headphones). Preserve existing content unless asked to change it.',input:String(data.prompt).slice(0,8000)+'\nExisting page:\n'+String(data.html||'').slice(0,80000)
   }),signal:AbortSignal.timeout(100000)})
   const json=await result.json()
   const html=json.output?.flatMap(o=>o.content||[]).find(x=>x.type==='output_text')?.text
   if(!html)return send({error:'AI unavailable. Check your API configuration.'},502)
   return send({html:html.replace(/^```(html)?|```$/gi,'')})
 }
 if(!/^[a-f0-9-]{36}$/.test(data.id))return send({},400)
 if(path==='/api/save'&&typeof data.html==='string'&&typeof data.title==='string'){
   const r=query('INSERT INTO projects VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,updated=excluded.updated WHERE projects.owner=excluded.owner').run(data.id,owner,body,Date.now())
   return send(r.changes?{}:{error:'Project conflict'},r.changes?200:409)
 }
 if(path==='/api/delete'){query('DELETE FROM projects WHERE id=? AND owner=?').run(data.id,owner);return send({})}
 send({},404)
 }catch(e){send({error:e.code==='ENOENT'?'File missing':'Unable to complete request.'},e.code==='ENOENT'?404:500)}
}).listen(process.env.PORT||3000,'127.0.0.1',()=>console.log('Bloom running on localhost'))
setInterval(()=>hits.clear(),60000).unref()
