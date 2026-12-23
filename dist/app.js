const $=id=>document.getElementById(id),icons={shuffle:'M3 5H6Q9 5 12 12T18 19H22M18 15L22 19L18 23M3 19H6Q8 19 10 16M14 8Q16 5 18 5H22M18 1L22 5L18 9',mark:'M5 3H19V22L12 17L5 22Z',copy:'M8 8H21V21H8ZM4 16H2V2H16V4',out:'M5 19L19 5M6 5H19V18',radio:'M8 7Q3 12 8 17M16 7Q21 12 16 17M5 4Q-3 12 5 20M19 4Q27 12 19 20M12 10a2 2 0 1 0 .01 0',search:'M17 17L22 22M10.5 2a8.5 8.5 0 1 0 .01 0',play:'M6 4L20 12L6 20Z',pause:'M6 4H9V20H6ZM15 4H18V20H15Z',heart:'M12 21L3 12C-3 4 7 0 12 6C17 0 27 4 21 12Z',link:'M9 14L15 8M7 11L4 14A5 5 0 0 0 11 21L15 17M17 13L20 10A5 5 0 0 0 13 3L9 7',close:'M5 5L19 19M5 19L19 5',prev:'M5 4V20M19 4L8 12L19 20Z',next:'M19 4V20M5 4L16 12L5 20Z'}
function icon(k){return '<svg style="display:block" aria-hidden="true" viewBox="0 0 24 24"><path fill="'+(['pause','play'].includes(k)?'currentColor':'none')+'" d="'+icons[k]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i))
$('eq').innerHTML=[14,29,49,23,66,41,25,51,18,9].map(n=>'<b style="height:.'+String(n).padStart(2,'0')+'em"></b>').join('')
const keys=Object.keys(catalog).sort().reverse(),audio=new Audio(),nums={20260409:749,20260226:743,20240516:660,20240328:653,20231221:639,20230518:618,20230330:612,20230309:609,20230302:606},names={20180419:'Birthday Rinse Out',20230330:'12th Anniversary with APX-1'}
let likes=new Set(),current='',part=0,limit=12,savedOnly=false,filtered=[],queue=[],timer
try{likes=new Set(JSON.parse(localStorage.impressions||'[]'))}catch{}
for(const y of new Set(keys.map(k=>k.slice(0,4))))$('year').add(new Option(y,y))
function date(k){return new Date(+k.slice(0,4),+k.slice(4,6)-1,+k.slice(6)).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}
function subtitle(k){return (names[k]||'Impressions Live')+(nums[k]?' • #'+nums[k]:'')+(catalog[k].length>1?' • 2 parts':'')}
function cover(k){
let i=keys.indexOf(k),h=[263,188,335,29,228,148][i%6],r=rand(+k)
return '<svg class="cover" viewBox="0 0 64 64" style="background:radial-gradient(ellipse at 60% 35%,hsl('+h+' 98% 81%),hsl('+h+' 87% 50%) 38%,#080820 80%);stroke:none"><circle cx="37" cy="26" r="12" fill="white" opacity=".75"/>'+[0,1,2,3,4].map(j=>'<path fill="hsl('+h+' 60% '+(37-j*8)+'%)" d="M0 64 '+Array.from({length:34},(_,x)=>'L'+x*2+' '+(29+j*6+6*Math.sin(x*.18+i+j)+r()*3)).join('')+' V64Z"/>').join('')+'</svg>'
}
function wave(k){let r=rand(+k);return '<div class=wave aria-hidden=true>'+Array.from({length:124},(_,i)=>'<i style="height:'+Math.floor(6+89*r()*(.55+.45*Math.sin(i*.17+k)**2))+'%"></i>').join('')+'</div>'}
function render(){extras()
const query=$('q').value.trim().toLowerCase().replace(/^episode +/,'')
filtered=keys.filter(k=>(!savedOnly||likes.has(k))&&k.startsWith($('year').value)&&[date(k),subtitle(k),k.length===query.length?k:'','Indentation',k.slice(0,4)+'-'+k.slice(4,6)+'-'+k.slice(6)].join(' ').toLowerCase().includes(query))
$('count').textContent=filtered.length;$('heading').textContent=savedOnly?'Saved episodes':'Episode archive'
$('more').hidden=filtered.length<=limit
$('list').innerHTML=filtered.slice(0,limit).map(k=>'<article id="ep'+k+'"><button class="round" data-play="'+k+'"></button>'+cover(k)+'<button class=name data-play="'+k+'">'+date(k)+'<sub>'+subtitle(k)+'</sub></button>'+wave(k)+'<button class="heart '+(likes.has(k)?'liked':'')+'" aria-label="Save '+date(k)+'" aria-pressed="'+likes.has(k)+'" data-save="'+k+'">'+icon('heart')+'</button><button class=link aria-label="Share '+date(k)+'" data-link="'+k+'">'+icon('link')+'</button></article>').join('')||'<p>'+(savedOnly&&!likes.size?'Tap the heart on an episode to save it on this device.':'No episodes match these filters.')+'</p>'
sync()
}
function sync(){
let live=!audio.paused
document.querySelectorAll('article').forEach(e=>{let b=e.firstElementChild,k=b.dataset.play,on=k===current&&live;e.classList.toggle('active',on);b.innerHTML=icon(on?'pause':'play');b.ariaLabel=(on?'Pause ':'Play ')+date(k)})
let latest=current===keys[0]&&live
$('latest').innerHTML=icon(latest?'pause':'play')+(latest?'Pause latest':'Play latest')
$('toggle').innerHTML=icon(live?'pause':'play');$('toggle').ariaLabel=live?'Pause':'Play'
$('prev').disabled=!part&&queue.indexOf(current)<=0
$('next').disabled=!!current&&part===catalog[current].length-1&&queue.indexOf(current)===queue.length-1
}
function engage(){audio.play().catch(e=>{if(e.name!=='AbortError')$('status').textContent='Unable to play. Try ↗'})}
function play(k,n=0,advance=false,at=null){
if(at===null&&!advance&&current===k)return audio.paused?engage():audio.pause()
if(!advance)queue=filtered.includes(k)?filtered:keys
remember();current=k;part=n;pending=at; $('resume').hidden=true; $('jump').hidden=true;
if('mediaSession' in navigator && window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:date(k),artist:'Indentation',album:'Impressions Live'})
$('player').hidden=false;$('titleText').textContent=date(k)
$('status').textContent='Loading…';audio.src=$('source').href=catalog[k][n];if(at>0)audio.currentTime=at;engage();sync();progress()
}
function step(a){let n=part+a;if(catalog[current][n])return play(current,n,true)
let k=queue[queue.indexOf(current)+a];if(k)play(k,a===1?0:catalog[k].length-1,true)}
function clock(s){return isFinite(s)?new Date(s*1000).toISOString().slice(11,19):'--:--:--'}
function progress(){$('elapsed').textContent=clock(audio.currentTime);$('duration').textContent=clock(audio.duration);$('seek').value=audio.currentTime/audio.duration*1000||0}
audio.ontimeupdate=audio.ondurationchange=progress
$('seek').oninput=e=>{if(isFinite(audio.duration))audio.currentTime=e.target.value*audio.duration/1000}
audio.onplay=audio.onpause=sync
audio.onplaying=()=>{$('status').textContent=catalog[current].length>1?'Part '+(part+1)+' of 2':'Impressions Live'}
audio.onended=()=>{remember();step(1)}
audio.onerror=()=>{if(current)$('status').textContent='Stream unavailable. Try ↗'}
$('latest').onclick=()=>play(keys[0]);$('toggle').onclick=()=>play(current)
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1)
$('closePlayer').onclick=()=>{remember();audio.pause();current='';extras();audio.removeAttribute('src');audio.load();$('player').hidden=true;sync()}
$('more').onclick=()=>{limit+=18;render()}
$('q').oninput=$('year').onchange=()=>{limit=12;render()}
function view(saved){savedOnly=saved;$('q').value=$('year').value='';limit=12;render()}
$('saved').onclick=()=>view(true);$('all').onclick=()=>view(false)
$('list').onclick=async e=>{
let b=e.target.closest('button');if(!b)return
let {play:k,save,link}=b.dataset
if(k)return play(k)
if(save){if(likes.has(save))likes.delete(save);else likes.add(save);try{localStorage.impressions=JSON.stringify([...likes])}catch{}render()}
if(link){let url=location.href.split('#')[0]+'#ep'+link
try{await navigator.clipboard.writeText(url);$('note').hidden=false;$('note').textContent='Episode link copied';clearTimeout(timer);timer=setTimeout(()=>$('note').hidden=true,2400)}catch{prompt('Copy episode link',url)}}}
function deep(){let k=location.hash.slice(3);if(keys.includes(k)){view(false);limit=Math.max(12,keys.indexOf(k)+1);render();$('ep'+k).scrollIntoView({block:'center'});$('ep'+k).firstElementChild.focus()}}
