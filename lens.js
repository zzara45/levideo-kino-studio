(()=>{

const root=document.querySelector("#studio").shadowRoot, $=s=>root.querySelector(s), id=s=>$('#'+s), on=(s,f)=>id(s).onclick=f, clamp=n=>Math.min(1,Math.max(0,n)),ease=n=>n*n*(3-2*n), stage=$('section'),person=id('man'),gal=id('gallery'),modal=$('dialog'),copy=$('.copy')
let w,h,d,dx,dy,p=0,frame,seq=0,current=0,v,playing=true,active=false
const items=[['love','История двоих','Свадебный фильм'],['fashion','В движении','Мода'],['concert','Свет сцены','Концерт'],['perfume','Ноты света','Предметная съёмка']]
let queued
function clip(file){
 const video=document.createElement('video')
 video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true
 video.preload='none';video.poster=file+'.jpg';video.src='clips/'+file+'.mp4'
 video.dataset.file=file
 return video
}
function prime(video){
 if(video.preload==='none'){video.preload='auto';if(video.readyState===0)video.load()}
}
function ahead(){
 const file=items[(current+1)%items.length][0]
 if(queued?.dataset.file!==file)queued=clip(file)
 prime(queued)
}
function select(n){
current=(n+4)%4
const [file,title,kind]=items[current],old=v
v=queued?.dataset.file===file?queued:clip(file)
queued=null
id('deck').append(v)
if(active)prime(v)
v.onplaying=()=>{if(v===id('deck').lastElementChild)ahead()}
if(old){const a=v.animate([{clipPath:'polygon(0 0,0 0,-25% 100%,0 100%)'},{clipPath:'polygon(0 0,125% 0,100% 100%,0 100%)'}],{duration:850,easing:'cubic-bezier(.68,0,.2,1)'});a.onfinish=()=>old.remove();old.animate([{transform:'scale(1)'},{transform:'scale(1.16)'}],850)}
if(playing&&active)v.play().catch(()=>{})
$('.filmTitle').textContent=title;$('.filmTitle').animate([{opacity:0,translate:'0 30px'},{opacity:1,translate:'0 0'}],650);id('count').textContent='0'+(current+1)+' / 04　·　'+kind
Array.from(id('strip').children).forEach((el,i)=>el.classList.toggle('active',i===current))
}
items.forEach(([file,title],i)=>{let b=document.createElement('button');b.style.backgroundImage='url('+file+'.jpg)';b.setAttribute('aria-label',title);b.onclick=()=>select(i);id('strip').append(b)})
select(0)
person.decode().catch(()=>{}).then(()=>{measure();if(!navigator.connection?.saveData)prime(v)})
root.host.addEventListener('tourfilm',event=>{
 stop()
 prime(v)
 playing=true
 id('pause').textContent='Ⅱ　Пауза'
 if(current!==event.detail)select(event.detail)
 else if(active)v.play().catch(()=>{})
})
setInterval(()=>{if(!active)return;let t=v.currentTime;id('clock').textContent='00:00:'+String(Math.floor(t)).padStart(2,'0')+':'+String(Math.floor(t%1*25)).padStart(2,'0')},80)
function measure(){
w=stage.clientWidth;h=stage.clientHeight;d=$('.rail').offsetHeight-h
dx=w/2-person.offsetLeft-.0233*person.offsetWidth;dy=h/2-person.offsetTop-.523*person.offsetHeight;render()}
function render(){
p=clamp(Math.max(0,scrollY)/d)
person.style.visibility=p>.876?"hidden":"visible"
let a=ease(clamp(p/.72)),z=ease(clamp((p-.42)/.58)),f=clamp(1-p*3),show=p>.94
person.style.transform='translate('+dx*a+'px,'+dy*a+'px) scale('+(1+1.6*a*a+1.7*z)+')'
id('title').style.transform='translateY('+(-p*85)+'%) scale('+(1+p*.5)+')'
id('pass').style.transform='rotate('+p*65+'deg) translateY('+(-p*120)+'%)'
for(let s of ['info','auto','pass','title']){id(s).style.opacity=f;id(s).style.visibility=f?'visible':'hidden'}
gal.style.visibility=p>.42?'visible':'hidden'
let r=z*Math.hypot(w,h)*.51
gal.style.clipPath=p>=.999?'none':'circle('+r+'px at '+(w/2-dx*(1-a))+'px '+(h/2-dy*(1-a))+'px)'
id('hud').style.opacity=clamp((p-.78)/.22);id('hud').style.visibility=show?'visible':'hidden'
id('back').style.display=show?'block':'none';id('works').style.display=show?'none':'block'
const inView=p>.42&&scrollY<d+h&&!document.hidden;if(active!==inView){active=inView;if(active&&playing){prime(v);v.play().catch(()=>{})}else v.pause()}
}
function stop(){seq++;cancelAnimationFrame(frame)}
function move(to,time=1550){stop();if(to)prime(v);if(matchMedia("(prefers-reduced-motion: reduce)").matches)time=1;let begin=performance.now(),from=scrollY;function step(now){let t=clamp((now-begin)/time);scrollTo({top:from+(d*to-from)*ease(t),behavior:'instant'});if(t<1)frame=requestAnimationFrame(step)}frame=requestAnimationFrame(step)}
addEventListener('resize',measure);addEventListener('scroll',render,{passive:true});addEventListener('wheel',stop,{passive:true});addEventListener('pointerdown',stop);addEventListener('touchstart',stop,{passive:true});addEventListener('keydown',e=>{stop();if(modal.open||!active||document.querySelector("dialog[open]"))return;if(e.key==='ArrowRight')select(current+1);if(e.key==='ArrowLeft')select(current-1)})
let x;gal.ontouchstart=e=>x=e.touches[0].clientX;gal.ontouchend=e=>{let l=x-e.changedTouches[0].clientX;if(Math.abs(l)>60)select(current+Math.sign(l))}
on('works',()=>move(1));on('films',()=>move(1));on('back',()=>move(0));on('next',()=>select(current+1));on('pause',()=>{playing=!playing;if(playing)v.play();else v.pause();id('pause').textContent=playing?'Ⅱ　Пауза':'▷　Смотреть'})
function about(){copy.innerHTML='<small>01　/　ЗА КАМЕРОЙ</small><h2>Левон<br>Бенклян</h2><p>Сначала я слушаю. Прошу вас рассказать, какой момент хочется запомнить или что зритель должен почувствовать.</p><p>Из этого складывается съёмка. Я выбираю свет, ищу ракурс и сам собираю фильм за монтажным столом.</p><button id="ask">Обсудить съёмку　↗</button>';on('ask',contact);modal.showModal()}
function contact(){copy.innerHTML='<small>02　/　ЗАЯВКА НА СЪЁМКУ</small><h2>Что снимаем?</h2><select aria-label="Тип съёмки">'+items.map(t=>'<option>'+t[2]+'</option>').join('')+'<option>Другой проект</option></select><textarea rows="4" placeholder="Город, дата, ваша идея…" aria-label="Детали"></textarea><button id="send">Скопировать заявку　↗</button>';if(active)$('select').selectedIndex=current;on('send',async()=>{let t="Левон, здравствуйте! Хочу обсудить проект — "+$('select').value+". "+$('textarea').value;try{await navigator.clipboard.writeText(t);id('send').textContent='Скопировано ✓'}catch{$('textarea').value=t;$('textarea').select()}});modal.showModal()}
on('pass',about);on('about',()=>location.hash='author');on('contact',()=>{if(active)setTopic(current);location.hash='contact'});on('close',()=>modal.close());modal.onclick=e=>{if(e.target===modal)modal.close()}
function demo(){move(1,2500);let q=seq;[1,2,3,0].forEach((n,i)=>setTimeout(()=>{if(q===seq)select(n)},4800+2800*i));setTimeout(()=>{if(q===seq)move(0,1900)},15400)}
measure();addEventListener('load',()=>{measure();if(location.hash==='#lens'){let q=seq;setTimeout(()=>{if(seq===q)demo()},2100)}})

document.addEventListener('visibilitychange',render);
})()
