export const templates=[
 ['Roam','Travel & tourism','hills','Explore Iceland','Discover the raw beauty of the North.','Destinations|Experiences|Our story'],
 ['Orbit','Analytics dashboard','','Overview','',''],
 ['Forma','E-commerce','audio','Pure sound.','Studio-grade wireless headphones.','Shop|Technology|About'],
 ['Studio N°7','Creative portfolio','style','STUDIO N°7','Art direction & digital design — Paris','Index|Work|Contact'],
 ['Mila Chen','Personal portfolio','','Hello, I’m Mila.','An independent product designer based in London.','Projects|Experience|Contact'],
 ['Altitude','Outdoor journal','hills','Into the wild','Field notes from the mountains.','Journal|Gear|About'],
 ['Signal','SaaS landing page','','One shared inbox.','Support your customers together.','Features|Integrations|Pricing'],
 ['Outline','Fashion','style','Outline®','Collection 01 — Ready to wear','Collections|Lookbook|Studio']
]
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function choose(s){
 return /dashboard|analytics|finance|admin|لوحة/i.test(s)?1:/store|commerce|shop|product|متجر/i.test(s)?2:/portfolio|designer|photograph/i.test(s)?4:/travel|mountain|سفر/i.test(s)?0:/fashion|studio/i.test(s)?3:6
}
const analytics=`<aside>◉ &nbsp; Orbit<br><br><br><b>▦ &nbsp; Overview</b><p>⌁ &nbsp; Analytics</p><p>◫ &nbsp; Transactions</p><p>◎ &nbsp; Customers</p></aside>
<article><small>Workspace &nbsp; / &nbsp; Dashboard</small><h1>Overview</h1>
<div class="stats">${['Total revenue','Subscriptions','Active users'].map((x,i)=>'<section>'+x+'<h2>'+['$48,250','2,420','8,164'][i]+'</h2><small style="color:green">↗ 12.4%</small></section>').join('')}</div>
<section>Revenue overview<select onchange="document.querySelector('svg').style.transform=this.selectedIndex?'scaleX(-1)':'none'"><option>This month</option><option>Last month</option></select>
<svg viewBox="0 0 700 240"><defs><linearGradient id="l" x2="0" y2="1"><stop stop-color="#8261fe" stop-opacity=".45"/><stop offset="1" stop-color="#8261fe" stop-opacity="0"/></linearGradient></defs><path fill="url(#l)" stroke="#8058f6" stroke-width="4" d="M0 200 Q50 120 80 150 T150 120 T230 112 T300 86 T390 117 T480 95 T550 72 T640 51 L700 12 V250 H0"/></svg></section></article>`
export function page(i,title){
 const [brand,,photo,headline,sub,links]=templates[i],nav=links.split('|'),dark=[0,3,5,7].includes(i)
 const bg=['#203222','#f8f9fc','#eaeaea','#ca2112','#eeebd8','#284442','#eceaff','#c41412'][i]
 const name=esc(title||brand)
 return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name}</title>
<style>
*{box-sizing:border-box}html{scrollbar-width:none}body{margin:0;font:1.6vw Arial,sans-serif;color:#181821;background:${bg};--accent:${dark?'white':'#161619'}}
main{min-height:100vh;position:relative;color:${dark?'white':'#131315'};background:${[0,5].includes(i)?'linear-gradient(#0003,#0004),':''}${photo?'url(/'+photo+'.jpg) center/cover':i===6?'radial-gradient(ellipse at bottom,#9982ff,transparent 70%)':bg}}
header{display:flex;align-items:center;justify-content:space-between;padding:3vw 5vw}strong{font-size:2.5vw;letter-spacing:-.1vw}a{color:inherit;text-decoration:none;margin-left:3vw}
.hero{padding:10vw 6vw;text-align:${[0,6].includes(i)?'center':'left'};max-width:${i===2?'58%':'100%'}}
h1{font-size:${i===3?'11':'8'}vw;line-height:1;letter-spacing:-.06em;margin:0 0 2vw;font-weight:${[0,5].includes(i)?'400':'600'};font-family:${[0,4,5].includes(i)?'Georgia':'Arial'};overflow-wrap:anywhere}
p{margin-bottom:4vw}.cta{margin:0;background:var(--accent);color:${dark?'#151516':'white'};padding:1.3vw 2.5vw;border-radius:4vw}
footer{background:white;padding:6vw;font-size:2.6vw}details{border-bottom:1px solid #ddd;padding:2vw}summary{cursor:pointer}
aside{position:fixed;width:19%;height:100%;background:white;padding:3vw 2vw;font-weight:bold;border-right:1px solid #ddd}aside b{display:block;background:#ece8ff;color:#653dce;border-radius:8px;padding:1vw}aside p{font-weight:400;margin:2vw 0;color:#666}article{margin-left:19%;padding:3vw}article h1{font-size:3.6vw;margin:3vw 0}.stats{display:flex;gap:1vw}section{background:white;padding:2vw;border:1px solid #e8e8ee;flex:1;border-radius:1.3vw;margin-bottom:1vw}h2{margin:1vw 0;font-size:3vw}select{float:right;font:inherit}svg{display:block;width:100%;margin-top:2vw}
@media(max-width:600px){body{font-size:3.4vw}header{padding:6vw 4vw}strong{font-size:4.4vw}.hero{padding-top:32vh}h1{font-size:10vw}main{background-position:60% center}footer{font-size:5vw}aside{display:none}article{margin:0}.cta{display:inline-block;padding:3vw 5vw}.stats{flex-wrap:wrap}article h1,h2{font-size:6vw}}
</style></head><body>${i===1?analytics.replace('Overview</h1>',()=>esc(title||'Overview')+'</h1>'):`<main><header><strong>${name}</strong><nav>${nav.map((l,k)=>'<a href="#item'+k+'">'+l+'</a>').join('')}</nav></header>
<div class="hero"><h1>${esc(title||headline)}</h1><p>${sub}</p><a class="cta" href="#item0">${i===2?'Shop now':'Explore'} &nbsp; ↗</a></div></main>
<footer>${nav.map((l,k)=>'<details id="item'+k+'"><summary>'+l+'</summary><p>'+[sub,'Discover the latest from '+name,'Contact us at hello@example.com'][k]+'</p></details>').join('')}</footer><script>document.querySelectorAll('a').forEach(a=>a.onclick=()=>document.querySelector(a.hash).open=true)</script>`}</body></html>`
}

