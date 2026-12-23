const socials=[
['SoundCloud','https://soundcloud.com/indentation','M2 12V16M5 10V18M8 8V18M11 18H19A4 4 0 1 0 18 10A6 6 0 0 0 11 5Z'],
['Facebook','https://www.facebook.com/Indentation-169192976429168','M10 22V13H7V9H10V6Q10 2 15 2H18V6H15Q14 6 14 8V9H18L17 13H14V22Z'],
['Instagram · Impressions San Diego','https://www.instagram.com/impressionssandiego/','M8 2H16Q22 2 22 8V16Q22 22 16 22H8Q2 22 2 16V8Q2 2 8 2M12 8a4 4 0 1 0 .01 0M17.5 6h.1']]
document.querySelectorAll('.social').forEach(s=>s.innerHTML=socials.map(([name,url,path])=>'<a href="'+url+'" target=_blank rel=noopener><svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'+name+'</a>').join(''))
document.querySelectorAll('.contact').forEach(b=>b.onclick=()=>$('contactSheet').showModal())
function notify(msg){clearTimeout(timer);$('note').textContent=msg;$('note').hidden=false;timer=setTimeout(()=>$('note').hidden=true,2600)}
$('email').onclick=async()=>{let addr='info@impressionssandiego.com';try{await navigator.clipboard.writeText(addr);$('email').textContent='Email copied';setTimeout(()=>$('email').innerHTML=addr+' '+icon('copy'),2000)}catch{prompt('Copy email',addr)}}
function read(id,fallback){try{return JSON.parse(localStorage.getItem('il-'+id))||fallback}catch{return fallback}}
function write(id,data){try{localStorage.setItem('il-'+id,JSON.stringify(data));return true}catch{return false}}
let marks=read('marks',[]),last=read('last',null),draft,pending=null,shared=null,lastWrite=0
function valid(m){return m&&keys.includes(m.k)&&Number.isInteger(m.n)&&catalog[m.k][m.n]&&Number.isFinite(m.t)&&m.t>=0&&m.t<86400}
function capture(){return {k:current,n:part,t:Math.floor(audio.currentTime)}}
function describe(m){return date(m.k)+(catalog[m.k].length>1?' · Part '+(m.n+1):'')+' · '+clock(m.t)}
function remember(){
if(!current||audio.error||!audio.readyState||pending!==null)return
if(audio.ended){last=null;write('last',null);return}
if(audio.currentTime<1)return
last=capture();write('last',last)
}
audio.addEventListener('loadedmetadata',()=>{
if(pending!==null&&pending>0&&Number.isFinite(audio.duration))audio.currentTime=Math.min(pending,Math.max(0,audio.duration-1))
pending=null
})
audio.addEventListener('pause',remember)
audio.addEventListener('seeked',remember)
audio.addEventListener('timeupdate',()=>{if(Date.now()-lastWrite>4000){lastWrite=Date.now();remember()}})
window.addEventListener('pagehide',remember)
document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()})
function launch(m){if(valid(m)){play(m.k,m.n,false,m.t);shared=null}}
function extras(){
$('saved').textContent=savedOnly?'All episodes':'Saved'
$('resume').hidden=!!current||!valid(last)||!!shared||savedOnly
if(valid(last))$('last').textContent=describe(last)
$('stash').hidden=!savedOnly||!marks.length
$('marks').replaceChildren()
if(savedOnly)for(let m of marks.filter(valid)){
let el=document.createElement('div');el.className='flex moment'
el.innerHTML='<button aria-label="Play saved moment" class=round>'+icon('play')+'</button><div><b></b><sub></sub></div><button aria-label="Share saved moment">'+icon('link')+'</button><button aria-label="Delete saved moment">'+icon('close')+'</button>'
el.querySelector('b').textContent=m.label||'Saved moment';el.querySelector('sub').textContent=describe(m)
let [start,share,del]=el.querySelectorAll('button')
start.onclick=()=>launch(m);share.onclick=()=>shareMoment(m)
del.onclick=()=>{if(confirm('Remove this moment from Saved?')){marks=marks.filter(x=>x!==m);write('marks',marks);extras()}}
$('marks').append(el)
}
}
$('saved').onclick=()=>view(!savedOnly)
$('resumePlay').onclick=()=>launch(last)
$('bookmark').onclick=()=>{
if(!current||!audio.readyState)return notify('Wait for the recording to load')
draft=capture();$('stamp').textContent=describe(draft);$('labelText').value='';$('marker').showModal();$('labelText').focus()
}
$('markForm').onsubmit=e=>{
e.preventDefault();draft.label=$('labelText').value.trim()
marks=[draft,...marks.filter(m=>m.k!==draft.k||m.n!==draft.n||m.t!==draft.t)]
$('marker').close();extras();notify(write('marks',marks)?'Moment added to Saved':'Saved for this session only')
}
async function shareMoment(m){
let url=location.href.split('#')[0]+'#ep'+m.k+'?part='+(m.n+1)+'&t='+m.t
try{await navigator.clipboard.writeText(url);notify('Link copied at '+clock(m.t))}catch{prompt('Copy link to this moment',url)}
}
$('shareTime').onclick=()=>shareMoment(capture())
$('randomize').onclick=()=>{
let pool=filtered.filter(k=>k!==current)
if(!pool.length)pool=filtered
if(!pool.length)return notify('No matches. Clear your filters first.')
let k=pool[Math.floor(Math.random()*pool.length)]
play(k,0,false,0)
queue=[k,...pool.filter(x=>x!==k)]
for(let i=queue.length-1;i>1;i--){let j=1+Math.floor(Math.random()*i);[queue[j],queue[i]]=[queue[i],queue[j]]}
sync()
}
if('mediaSession' in navigator){
for(let [action,run] of Object.entries({play:engage,pause:()=>audio.pause(),nexttrack:()=>step(1),previoustrack:()=>step(-1),seekto:e=>{audio.currentTime=e.seekTime},seekbackward:e=>audio.currentTime=Math.max(0,audio.currentTime-(e.seekOffset||15)),seekforward:e=>audio.currentTime=Math.min(audio.duration,audio.currentTime+(e.seekOffset||15))})){
try{navigator.mediaSession.setActionHandler(action,e=>{if(current)run(e)})}catch{}
}}
function route(){
shared=null;$('jump').hidden=true
let [k,str]=location.hash.slice(3).split('?')
if(!str){extras();return deep()}
let params=new URLSearchParams(str),m={k,n:Number(params.get('part'))-1,t:Number(params.get('t'))}
if(!valid(m))return
shared=m;view(false);$('jumpText').textContent=describe(m);$('jump').hidden=false;$('jump').scrollIntoView({block:'center'})
}
$('jumpPlay').onclick=()=>launch(shared)
$('dismiss').onclick=()=>{shared=null;$('jump').hidden=true;history.replaceState(null,'',location.pathname+location.search);extras()}
render();route();window.onhashchange=route
