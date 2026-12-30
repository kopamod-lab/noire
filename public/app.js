import {templates,choose,page,esc} from './templates.js'
const $=s=>document.querySelector(s)
const icons={
 plus:'M12 5v14M5 12h14',up:'M12 20V4m-7 7 7-7 7 7',down:'m6 9 6 6 6-6',right:'M4 12h16m-6-6 6 6-6 6',left:'M20 12H4m6-6-6 6 6 6',x:'M6 6l12 12M6 18 18 6',menu:'M3 6h18M3 12h18M3 18h18',
 spark:'M10 3q1 9 9 10-8 1-9 9-1-8-9-9 8-1 9-10ZM19 2v6m-3-3h6',mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v4',
 list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 site:'M3 4h18v16H3zM3 9h18M8 9v11',chart:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',bag:'M4 7h16l1 14H3zM9 10V5a3 3 0 0 1 6 0v5',brief:'M3 7h18v13H3zM8 7V4h8v3M3 12q9 4 18 0M12 13v3'}
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
document.querySelectorAll('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)))
let me={},current,timer,plan=false,expanded=false
const input=$('#prompt'),modal=$('dialog'),content=$('#content'),frame=$('#work iframe'),code=$('#code')
function toast(t){clearTimeout(timer);$('#toast').hidden=false;$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').hidden=true,4000)}
async function api(path,data){
 const response=await fetch('/api/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
 const result=await response.json()
 if(!response.ok)throw Error(result.error||'Please try again')
 return result
}
function show(title,body){content.innerHTML='<h2>'+esc(title)+'</h2>'+body;modal.showModal()}
$('#close').onclick=()=>modal.close()
$('#menu').onclick=()=>$('nav').classList.toggle('open')
document.addEventListener('click',e=>{
 if(!e.target.closest('#menu'))$('nav').classList.remove('open')
 if(!e.target.closest('#mode'))$('#modes').hidden=true
})
$('#help').onclick=()=>show('How it works','<p>1. Describe your idea or pick a template. Choose Plan to review a proposed structure first.</p><p>2. Edit your page in Preview or Code. Export downloads an HTML file.</p><p>3. Guest projects stay in this browser. Signed-in projects are saved on this server.</p><b>'+(me.ai?'AI is available for signed-in users. Prompts and page code are sent to OpenAI.':'Template mode is active. Set OPENAI_API_KEY on the server and restart to enable AI for signed-in users.')+'</b>')
function account(){
 $('#account').innerHTML=me.email?'<button>Log out</button>':'<button>Log in</button><button class="dark">Get started</button>'
 $('#account button').onclick=async()=>{if(!me.email)return auth(false);await api('logout',{});me.email=null;account()}
 if(!me.email)$('#account .dark').onclick=()=>auth(true)
}
function auth(signup){
 show(signup?'Create your account':'Welcome back',`<form><input type="email" placeholder="Email address" required autocomplete="email"><input type="password" minlength="8" required placeholder="Password (8+ characters)" autocomplete="${signup?'new':'current'}-password"><p role="alert"></p><button class="dark">${signup?'Create account':'Log in'}</button></form><button id="switch">${signup?'Already registered? Log in':'Create an account'}</button>`)
 $('#switch').onclick=()=>auth(!signup)
 $('#content form').onsubmit=async e=>{
   e.preventDefault()
   const [email,password]=e.target.elements
   try{me=await api(signup?'signup':'login',{email:email.value,password:password.value});modal.close();account();toast('Signed in as '+me.email)}catch(err){$('#content p').textContent=err.message}
 }
}
const guests=()=>JSON.parse(localStorage.bloom||'[]')
$('#projects').onclick=async()=>{
 const items=me.email?await api('projects'):guests()
 show('My projects',items.length?'':'<p>No projects yet. Enter a prompt or choose a template to start.</p>')
 items.forEach(p=>{
   const row=document.createElement('div');row.className='row'
   row.innerHTML='<button>'+esc(p.title)+'</button><button aria-label="Delete project">'+icon('x')+'</button>'
   row.firstChild.onclick=()=>{modal.close();openEditor(p)}
   row.lastChild.onclick=async()=>{
     if(!confirm('Delete this project?'))return
     if(me.email)await api('delete',{id:p.id})
     else localStorage.bloom=JSON.stringify(guests().filter(x=>x.id!==p.id))
     row.remove()
   };content.append(row)
 })
}
function gallery(){
 $('#grid').innerHTML=''
 templates.slice(0,expanded?8:4).forEach(([name,cat],i)=>{
   const b=document.createElement('button')
   b.innerHTML='<div class="shot"><iframe sandbox inert tabindex="-1" title="'+name+'"></iframe></div>'+name+'<small>'+cat+'</small>'
   b.querySelector('iframe').srcdoc=page(i)
   b.onclick=()=>create(i)
   $('#grid').append(b)
 })
}
$('#all').onclick=()=>{expanded=!expanded;$('#all').innerHTML=(expanded?'Show less':'View all')+icon(expanded?'up':'right');gallery();$('#templates').scrollIntoView({behavior:'smooth'})}
const suggestions=['Landing page','Dashboard','Online store','Portfolio']
suggestions.forEach((s,i)=>{
 const b=document.createElement('button')
 b.innerHTML=icon(['site','chart','bag','brief'][i])+s
 b.onclick=()=>{input.value=['Build a landing page for a startup called Pulse','Create a finance dashboard called Balance','Build an online store for headphones called Wave','Create a designer portfolio for Alex Morgan'][i];input.focus()}
 $('#ideas').append(b)
})
$('#mode').onclick=()=>$('#modes').hidden=!$('#modes').hidden
Array.from($('#modes').children).forEach((b,i)=>b.onclick=()=>{plan=!!i;$('#mode').innerHTML=b.innerHTML+icon('down')})
$('#attach').onclick=()=>$('#file').click()
$('#file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 e.target.value=''
 if(f.size>6000||!f.name.match(/\.(txt|md|json|csv)$/i))return toast('Choose a text brief under 6 KB.')
 input.value=(input.value+'\n'+await f.text()).trim().slice(0,6000);input.focus()
}
$('#mic').onclick=()=>{
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Speech)return toast('Voice input is unavailable in this browser.')
 const speech=new Speech()
 speech.onresult=e=>input.value+=(input.value?' ':'')+e.results[0][0].transcript
 speech.onend=()=>$('#mic').classList.remove('active')
 speech.onerror=()=>toast('Voice input failed. Check microphone permissions.')
 speech.start();$('#mic').classList.add('active')
}
input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#composer').requestSubmit()}}
$('#composer').onsubmit=e=>{
 e.preventDefault()
 const s=input.value.trim(),i=choose(s)
 if(!s)return input.focus()
 if(!plan)return create(i,s)
 show('Your build plan','<p>'+esc(s)+'</p><b>'+templates[i][1]+'</b><ol>'+ (templates[i][5]||'Overview|Revenue chart|Key metrics').split('|').map(l=>'<li>'+l+'</li>').join('')+'</ol><button class="dark">Build project</button>')
 $('#content button').onclick=()=>{modal.close();create(i,s)}
}
const useAI=()=>me.email&&me.ai
async function create(i,s=''){
 const title=s.match(/(?:called|named|سميو)\s+(.{1,52})/i)?.[1]||s.match(/for\s+(.{1,52})/i)?.[1]||s.slice(0,44)||templates[i][0]
 let html=page(i,s?title:null)
 if(s&&useAI()){
   show('Building your project…','<p>Creating the layout and interactions.</p>')
   try{html=(await api('build',{prompt:s})).html}catch(e){if(modal.open)content.innerHTML=esc(e.message);return}
   if(!modal.open)return
   modal.close()
 }
 openEditor({id:crypto.randomUUID(),title,html,history:s?[s]:[]})
 await save(false)
}
function openEditor(p){
 current=p
 $('#home').hidden=true;$('#editor').hidden=false
 $('#title').value=p.title;code.value=p.html
 $('#engine').textContent=useAI()?'Bloom AI':'Template mode'
 $('#instruction').placeholder=useAI()?'Describe changes…':'Try “title: My studio”, “color: #675aff” or “dark mode”'
 $('#instruction').value=''
 $('#messages').innerHTML=p.history.map(h=>'<p>'+esc(h)+'</p>').join('')+(useAI()?'':'Use title:, subtitle:, color: or dark mode. You can also edit the HTML in Code.')
 view(0);window.scrollTo(0,0)
}
function view(i){
 Array.from($('#views').children).forEach((b,j)=>b.classList.toggle('active',i===j))
 frame.hidden=i===2;code.hidden=i!==2
 frame.style.maxWidth=i===1?'390px':'100%'
 if(i!==2)frame.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src '+location.origin+' data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; form-action \'none\'">'+code.value
}
Array.from($('#views').children).forEach((b,i)=>b.onclick=()=>view(i))
async function save(notify=true){
 const p={...current,title:$('#title').value.trim()||'Untitled',html:code.value}
 try{
   if(me.email)await api('save',p)
   else localStorage.bloom=JSON.stringify([p,...guests().filter(x=>x.id!==p.id)])
   current=p;if(notify)toast('Project saved');return true
 }catch(e){toast('Could not save. '+e.message);return false}
}
$('#save').onclick=()=>save()
$('#back').onclick=async()=>{if(!await save(false)&&!confirm('Leave without saving?'))return;$('#editor').hidden=true;$('#home').hidden=false;frame.srcdoc='';input.value='';window.scrollTo(0,0)}
$('#edit').onsubmit=async e=>{
 e.preventDefault()
 const s=$('#instruction').value.trim(),p=current
 if(!s)return
 const btn=$('#edit button');btn.disabled=true;btn.textContent='Applying…'
 try{
   let html
   if(useAI())html=(await api('build',{prompt:s,html:code.value})).html
   else{
     const doc=new DOMParser().parseFromString(code.value,'text/html')
     const match=s.match(/^(title|subtitle|color):\s*(.+)$/i)
     const key=match?.[1].toLowerCase(),v=match?.[2]
     const el=doc.querySelector(key==='title'?'h1':'.hero p')
     if(['title','subtitle'].includes(key)&&el)el.textContent=v
     else if(key==='color'&&CSS.supports('color',v))doc.querySelector('h1').style.color=v
     else if(/dark mode/i.test(s))doc.body.style.filter='invert(1) hue-rotate(180deg)'
     else return toast('Try “title: My studio” or edit the HTML in Code.')
     html='<!doctype html>'+doc.documentElement.outerHTML
   }
   if(current!==p||$('#editor').hidden)return
   code.value=html;current.history.push(s);$('#instruction').value='';$('#messages').insertAdjacentHTML('beforeend','<p>'+esc(s)+'</p>');view(0);await save()
 }catch(err){toast(err.message)}finally{btn.disabled=false;btn.textContent='Apply changes'}
}
$('#download').onclick=async()=>{
 let html=code.value
 for(const file of ['/audio.jpg','/hills.jpg','/style.jpg']){
   if(!html.includes(file))continue
   const reader=new FileReader(),blob=await (await fetch(file)).blob()
   const url=await new Promise(resolve=>{reader.onload=()=>resolve(reader.result);reader.readAsDataURL(blob)})
   html=html.replaceAll(file,url)
 }
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download=$('#title').value+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
gallery()
me=await api('me')
account()

