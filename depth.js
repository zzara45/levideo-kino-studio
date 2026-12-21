const reduce=matchMedia('(prefers-reduced-motion: reduce)'), hero=q('#studio'),stage=q('#stage'),title=q('h1'),works=q('#works'),author=q('#author'),cards=[...document.querySelectorAll('.work')]
for(let i=24;i>0;i-=4){const plate=document.createElement('i');plate.style.transform='translate3d('+i*.23+'px,'+i*.31+'px,-'+i+'px)';title.insertBefore(plate,title.querySelector('img'))}
const clamp=v=>Math.min(1,Math.max(0,v)),smooth=t=>clamp(t)**2*(3-2*clamp(t))
let pointerX=0,pointerY=0,X=0,Y=0
hero.onpointermove=ev=>{pointerX=ev.clientX/innerWidth*2-1;pointerY=ev.clientY/innerHeight*2-1}
hero.onpointerleave=()=>{pointerX=pointerY=0}

let touring=false,needsUpdate=true,heroVisible=true,raf=0,lastPaint=0
function schedule(){if(!raf)raf=requestAnimationFrame(live)}
function update(){needsUpdate=true;schedule()}
function live(t){
 raf=0
 if(touring)runTour(t)
 const motion=!reduce.matches||touring
 if(needsUpdate){
  needsUpdate=false
  const r=works.getBoundingClientRect(),ar=author.getBoundingClientRect()
  heroVisible=hero.getBoundingClientRect().bottom>0
  hero.classList.toggle('outside',!heroVisible)
  q('.reel').classList.toggle('outside',r.top>innerHeight||r.top< -innerWidth*.22)
  if(r.bottom>0&&r.top<innerHeight*1.3)cards.forEach((card,i)=>{
   card.style.setProperty('--dir',i-1.5)
   card.style.setProperty('--lag',motion?smooth((r.top/innerHeight-.13+i*.058)/.68):0)
  })
  if(ar.bottom>0&&ar.top<innerHeight)author.style.setProperty('--pan',motion?clamp((innerHeight-ar.top)/(innerHeight+ar.height)):0)
  develop()
 }
 if(heroVisible&&motion&&t-lastPaint>=30){
  lastPaint=t
  X+=(pointerX-X)*.18;Y+=(pointerY-Y)*.18
  hero.style.setProperty('--x',(X+.82*Math.sin(t*.00094)).toFixed(3))
  hero.style.setProperty('--y',(Y+.52*Math.cos(t*.00082)).toFixed(3))
 }
 if(touring||(heroVisible&&motion&&!document.hidden))schedule()
}
for(const event of ['scroll','resize','pageshow','visibilitychange'])addEventListener(event,update,{passive:true})
reduce.addEventListener('change',update)
schedule()
const captions={love:'Тёплый свет объединяет лица и старый город. В тени остаются детали, которые могли бы отвлечь от улыбки.',fashion:'В этом кадре свет скользит по лицу и серьге. Фон остаётся в тени, и взгляд задерживается на героине.',concert:'Холодные лучи прорезают темноту зала. По силуэтам зрителей у нижней границы кадра чувствуется масштаб сцены.',perfume:'Узкий светлый контур отделяет тёмное стекло от фона. Так можно показать форму флакона и сохранить глубину чёрного.'}
const colors=['#ed9479','#9bc9ad','#91acf1'];let active='fashion',shown=[true,true,true]
function plot(key,series){
 let grid=[1,26,51,76,101].map(y=>'<path stroke="#ffffff22" d="M0 '+y+'h480"/>').join('')
 let lines=series.map((line,i)=>{let color=key==='lum'?'#efd4ac':colors[i],points=line.map((v,j)=>j*480/(line.length-1)+','+(101-v)).join(' ')
 return key==='rgb'&&!shown[i]?'':'<polygon fill="'+color+'" opacity=".082" points="0,102 '+points+' 480,102"/><polyline fill="none" stroke="'+color+'" stroke-width="1.7" points="'+points+'"/>'}).join('')
 q('#'+key).innerHTML='<svg role="img" aria-label="'+(key==='lum'?'Гистограмма яркости':'Интенсивность цвета по ширине кадра')+'" viewBox="0 0 480 104">'+grid+lines+'</svg>'
 if(!reduce.matches)q('#'+key+' svg').animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:790,easing:'ease-out'})
}
function choose(id){
 active=id;let c=tones[id];q('#caption').textContent=captions[id];q('#shot').src=id+'.jpg';q('#shot').alt=data.find(x=>x[0]===id)[1]
 if(!reduce.matches)q('#shot').animate([{opacity:.3,transform:'scale(1.07)'},{opacity:1,transform:'scale(1)'}],{duration:560})
 q('figcaption').innerHTML=c.palette.map(color=>'<i title="'+color+'" style="background:'+color+'"></i>').join('')
 plot('lum',[c.lum]);plot('rgb',c.rgb);document.querySelectorAll('.strip button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.id===id))
}
for(let [id,label] of data){let el=document.createElement('button');el.dataset.id=id;el.innerHTML='<img src="'+id+'.jpg" alt="'+label+'">';el.onclick=()=>choose(id);q('.strip').append(el)}
colors.forEach((col,i)=>{let el=document.createElement('button');el.className='channel';el.style.color=col;el.textContent='RGB'[i];el.setAttribute('aria-pressed',true);el.onclick=()=>{if(shown[i]&&shown.filter(Boolean).length===1)shown=[true,true,true];else shown[i]=!shown[i];document.querySelectorAll('.channel').forEach((btn,j)=>btn.setAttribute('aria-pressed',shown[j]));plot('rgb',tones[active].rgb)};q('.channels').append(el)})
choose(active)
const process=[
['Замысел','Для кого снимаем','Расскажите, кто увидит фильм и что зрителю важно почувствовать. Подойдёт даже одна фотография или песня, которая передаёт настроение.','M6 9H58V43H29L15 55V43H6Z M16 20H48M16 28H40'],
['Подготовка','План съёмки','Выберем локацию и время по свету. Уточним длительность съёмки, количество роликов и форматы. На этом этапе обсудим стоимость и сроки.','M7 15H57V55H7Z M7 25H57M19 8V20M45 8V20M21 39L29 46L44 32'],
['Съёмка','На площадке','Я выставляю свет, выбираю ракурс и помогаю освоиться перед камерой. Сначала снимаем обязательные сцены, затем оставляем время на импровизацию.','M4 17H44V49H4Z M44 27L60 18V48L44 39Z M13 26H32 M13 33H21'],
['Монтаж','Готовый фильм','Собираю историю, выстраиваю ритм, работаю с цветом и звуком. Готовлю согласованные версии для нужных площадок.','M6 14H58V26H6Z M6 35H29V47H6Z M36 35H58V47H36Z M24 8H40L32 16Z M32 16V57']]
function step(i){
 let [name,heading,copy]=process[i];q('#step').innerHTML='<em>'+heading+'</em><p>'+copy+'</p>';if(!reduce.matches)q('#step').animate([{opacity:0,transform:'translateX(18px)'},{opacity:1,transform:'none'}],{duration:450})
 document.querySelectorAll('.timeline button').forEach((el,j)=>{el.setAttribute('aria-selected',i===j);el.tabIndex=i===j?0:-1})
}
process.forEach(([name,h,c,path],i)=>{let el=document.createElement('button');el.setAttribute('role','tab');el.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="'+path+'" stroke="currentColor" fill="none" stroke-width="1.5"/></svg><strong>'+name+'</strong><small>0'+(i+1)+' / 04</small>';el.onclick=()=>step(i);el.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){let j=(i+ (e.key==='ArrowLeft'?3:1))%4;step(j);q('.timeline').children[j].focus()}};q('.timeline').append(el)})
step(0)
q('.iris svg').innerHTML=Array.from({length:8},(_,i)=>'<path transform="rotate('+45*i+' 50 50)" d="M50 4 A46 46 0 0 1 82.53 17.47 L69.1 42.1 58 31 25 12 A46 46 0 0 1 50 4" fill="currentColor" stroke="#181614" stroke-width="1.5"/>').join('')
let topic=0,previous={};let labels=['История пары','Мода','Концерт','Предметная съёмка','Другая идея']
let questions=['Где хочется провести съёмку','Что входит в коллекцию','Площадка и время выступления','Что за продукт и какую деталь показать','Что хочу снять']
function setTopic(i){topic=i;Array.from(q('.topics').children).forEach((a,j)=>a.setAttribute('aria-pressed',i===j));q('.draft small').textContent=labels[i]+' · открыть черновик';if(!reduce.matches)q('.draft small').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:320})}
labels.forEach((name,i)=>{let el=document.createElement('button');el.textContent=name;el.onclick=()=>{setTopic(i);if(!reduce.matches)q('.iris svg').animate([{transform:'rotate(0)'},{transform:'rotate(135deg)'}],{duration:600})};q('.topics').append(el)})
setTopic(4)
ta.oninput=()=>previous[topic]=ta.value
document.querySelectorAll('.draft').forEach(el=>el.onclick=()=>{
 if(p.open){stopTour();setTopic(data.findIndex(row=>row[1]===p.querySelector('h3').textContent));p.close()}
 ta.value=previous[topic]??'Левон, здравствуйте! Хочу обсудить съёмку.'+(topic===4?'':' Мне близко направление «'+labels[topic]+'».')+'\n\n'+questions[topic]+' — \nДата, если известна — \nГде покажем фильм — '
 q('#copy').textContent='Скопировать текст';q('#brief h3').textContent=labels[topic];b.showModal()
})


const button=q('#tour'),stopButton=q('#stop')
let started=0,scene=-1,autoselect=0
const sections=['studio','works','author','color','how','contact'].map(id=>document.getElementById(id))
const height=()=>document.documentElement.clientHeight
function stopTour(){
 if(!touring)return
 if(p.open)q("#filmStop").hidden=true; touring=false;stopButton.hidden=true;document.documentElement.classList.remove('touring')
 pointerX=pointerY=0;needsUpdate=true;cards.forEach(c=>c.querySelector('video').pause())
}
function startTour(){
 touring=true;update();scene=-1;started=performance.now();autoselect=0;stopButton.hidden=false
 document.documentElement.classList.add('touring');scrollTo({top:0,behavior:'instant'})
 choose('fashion');step(0)
}
button.onclick=startTour;stopButton.onclick=stopTour
for(let event of ['touchstart','wheel','pointerdown','keydown'])addEventListener(event,e=>{if(e.target!==button&&e.target!==stopButton&&e.target.id!=='filmStop')stopTour()},{passive:true,capture:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTour()})
function runTour(now){
 const t=(now-started)/1000
 const mobile=innerWidth<=700, factor=mobile?1.38:1
 let elapsed=t/factor
 const entry=5.75
 if(t>=entry*factor && t<entry*factor+13){
   const playTime=t-entry*factor
   if(!p.open && playTime<11.8)openFilm(0,true)
   if(p.open && playTime<11.8){
     if(mobile && playTime>8.5){
       const last=cards[3].getBoundingClientRect()
       if(last.bottom>innerHeight)scrollBy({top:last.bottom-innerHeight+36,behavior:"instant"})
     }
     const index=Math.min(3,Math.floor(playTime/3))
     if(index!==filmIndex)changeFilm(index)
   }else if(p.open&&!leaving)closeFilm()
   return
 }
 if(t>=entry*factor+13){
   if(p.open&&!leaving)closeFilm()
   elapsed-=13/factor
 }
 const starts=[0,2.7,8.3,15.8,21.2,26.7]
 let n=starts.reduce((a,x,i)=>elapsed>=x?i:a,0)
 let local=elapsed-starts[n]
 const pos=i=>i===0?0:sections[i].getBoundingClientRect().top+scrollY
 let target=pos(n),extra=Math.max(0,sections[n].offsetHeight-height())
 const prev=n?pos(n-1)+Math.max(0,sections[n-1].offsetHeight-height()):0
 let y=prev+(target-prev)*smooth(local/1.48)+extra*smooth((local-1.6)/((starts[n+1]||33)-starts[n]-2))
 if(n===1 && mobile && t>=entry*factor+13)y=target+extra
 scrollTo({top:Math.round(y),behavior:'instant'})
 if(!n){pointerX=Math.sin(t*2.35)*.8;pointerY=Math.cos(t*1.6)*.52}
 if(n!==scene){
  scene=n;autoselect=0
  cards.forEach((card,i)=>{const clip=card.querySelector('video');if(n===1&&i===1)clip.play().catch(()=>{});else clip.pause()})
 }
 if(n===3&&local>=2.5+autoselect*1.35&&autoselect<2)choose(['concert','love'][autoselect++])
 if(n===4&&local>=2.3+autoselect*1.05&&autoselect<3)step(++autoselect)
 if(n===5&&local>2.25&&!autoselect){autoselect++;q('.iris svg').animate([{transform:'rotate(0)'},{transform:'rotate(180deg)'}],{duration:950})}
 if(elapsed>=33)stopTour()
}
if('IntersectionObserver' in window){
 let observer=new IntersectionObserver(entries=>{
  for(let {target,isIntersecting} of entries){
   if(!isIntersecting||reduce.matches)continue
   target.classList.add('playing')
   if(target.id==='color')plot('lum',[tones[active].lum]),plot('rgb',tones[active].rgb)
   for(let el of target.querySelectorAll('.head h2')){el.classList.remove('appears');void el.offsetWidth;el.classList.add('appears')}
  }
 },{threshold:.18})
 sections.slice(1).forEach(el=>observer.observe(el))
}
if(location.hash==='#show')window.addEventListener('load',startTour,{once:true})


const reel=q('.reel'), freeze=q('.freeze')
freeze.onclick=()=>{
 const paused=reel.classList.toggle('paused')
 freeze.textContent=paused?'▶':'Ⅱ'
 freeze.setAttribute('aria-label',paused?'Продолжить бегущую строку':'Приостановить бегущую строку')
}
const copy=q('#author .copy'),invitation=q('.invitation')
const heading=copy.querySelector('h2')
heading.setAttribute('aria-label','Сначала я слушаю')
heading.innerHTML=['Сначала','я слушаю'].map(row=>[...row].map(c=>'<span aria-hidden="true" class="'+(c===' '?'space':'letter')+'">'+c+'</span>').join('')).join('<br>')
function reveal(el,delay,duration=500,dy=12){
 el.animate([{opacity:0,transform:'translateY('+dy+'px)',filter:'blur(3px)'},{opacity:1,transform:'none',filter:'blur(0px)'}],{delay,duration,fill:'backwards',easing:'cubic-bezier(.2,.75,.25,1)'})
}
function writeCopy(){
 reveal(copy.querySelector('small'),0)
 let time=90
 for(let letter of heading.querySelectorAll('.letter')){
  reveal(letter,time,310,8);time+=46
 }
 for(let paragraph of copy.querySelectorAll('p')){
  const count=Math.max(1,Math.round(paragraph.offsetHeight/parseFloat(getComputedStyle(paragraph).lineHeight)))
  const frames=[]
  for(let i=0;i<count;i++){
   const a=100*i/count,b=100*(i+1)/count
   for(let x of [0,100])frames.push({clipPath:'polygon(0 0,100% 0,100% '+a+'%,'+x+'% '+a+'%,'+x+'% '+b+'%,0 '+b+'%)'})
  }
  paragraph.animate(frames,{duration:count*122,delay:time,fill:'backwards'})
  time+=count*122+80
 }
 reveal(copy.querySelector('.line'),time,400)
}
function showInvitation(){
 reveal(invitation,0,590,24)
 for(const [i,el] of [...invitation.querySelectorAll('.meta,h2,p,.topics button,.draft')].entries())reveal(el,120+i*85,460)
 invitation.querySelector('.iris svg').animate([{transform:'rotate(-115deg)'},{transform:'rotate(0)'}],{delay:710,duration:950,easing:'ease-out'})
}
if('IntersectionObserver' in window){
 const entering=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting||reduce.matches)continue
   if(entry.target===copy)writeCopy();else showInvitation()
   entering.unobserve(entry.target)
  }
 },{threshold:.22})
 entering.observe(copy);entering.observe(invitation)
}


const contact=q('#contact'),how=q('#how')
function develop(){
 const y=contact.getBoundingClientRect().top
 if(y>innerHeight*2.7)return
 const k=reduce.matches?1:smooth((innerHeight-y)/(.69*innerHeight))
 contact.style.setProperty('--develop',(.15+.85*k).toFixed(3))
 contact.style.setProperty('--zoom',(1.1-.1*k).toFixed(3))
 const light=reduce.matches?.6:clamp(1-how.getBoundingClientRect().top/innerHeight)
 how.style.setProperty('--light',(25+light*53)+'%')
}
update()


const decks=[...p.querySelectorAll('video')],filmTrack=q('#filmTrack')
let filmIndex=0,deck=0,leaving=false,playing=true,filmFrame=0,openedFrom,animation
const filmEase={duration:800,easing:'cubic-bezier(.22,.78,.19,1)'}
data.forEach((row,i)=>{
 const dot=document.createElement('button');dot.setAttribute('aria-label',row[1]);dot.onclick=()=>changeFilm(i);filmTrack.append(dot)
})
function bounds(i){
 const r=cards[i].querySelector('.still').getBoundingClientRect()
 const width=innerWidth,height=innerHeight
 return 'inset('+[Math.max(0,r.top),Math.max(0,width-r.right),Math.max(0,height-r.bottom),Math.max(0,r.left)].map(n=>n+'px').join(' ')+')'
}
function stripPath(t,dir){
 const pts=['0% 100%']
 for(let j=0;j<10;j++){
  let level=100-100*smooth((t-.034*(dir>0?j:9-j))/.694)
  pts.push(j*10+'% '+level+'%',(j+1)*10+'% '+level+'%')
 }
 pts.push('100% 100%')
 return 'polygon('+pts.join(',')+')'
}
function playState(on){
 playing=on;const el=q('#playFilm')
 el.textContent=on?'Ⅱ':'▶';el.setAttribute('aria-label',on?'Приостановить фильм':'Продолжить фильм')
 if(on)decks[deck].play().catch(()=>{if(decks[deck].paused){el.textContent='▶';playing=false}})
 else decks[deck].pause()
}
function changeFilm(index,first=false){
 if(leaving||!p.open)return
 const i=(index+data.length)%data.length
 if(i===filmIndex&&!first)return
 const old=decks[deck],dir=index>filmIndex?1:-1
 animation?.cancel();old.className='outgoing'
 deck=1-deck;filmIndex=i
 const next=decks[deck],row=data[i]
 next.poster=row[0]+'.jpg';next.src=row[0]+'.mp4';next.className='current'
 q('#count').textContent='0'+(i+1)+'    /    04     ·     Демо'
 p.querySelector('h3').textContent=row[1];playState(true)
 if(!first&&!reduce.matches){
  animation=next.animate(Array.from({length:41},(_,n)=>({clipPath:stripPath(n/40,dir)})),{duration:1020,easing:'linear'})
  animation.onfinish=()=>{old.pause();old.className=''}
  p.querySelector('h3').animate([{opacity:0,translate:'0 22px'},{opacity:1,translate:'0 0'}],{duration:520,delay:280,fill:'backwards'})
 }else{old.pause();old.className=''}
}
function updateFilm(){
 if(!p.open)return
 const el=decks[deck]
 Array.from(filmTrack.children).forEach((dot,i)=>dot.style.setProperty('--progress',i<filmIndex?1:i>filmIndex?0:(el.currentTime/el.duration||0)))
 filmFrame=requestAnimationFrame(updateFilm)
}
function openFilm(i,auto=false){
 if(p.open)return
 openedFrom=document.activeElement;leaving=false
 cards.forEach(c=>c.querySelector('video').pause())
 const start=bounds(i)
 p.showModal();q('#filmStop').hidden=!auto;changeFilm(i,true);updateFilm()
 if(!reduce.matches)p.animate([{clipPath:start},{clipPath:'inset(0px 0px 0px 0px)'}],filmEase)
}
function closeFilm(){
 if(!p.open||leaving)return
 leaving=true
 const end=bounds(filmIndex),r=cards[filmIndex].getBoundingClientRect()
 if(reduce.matches||r.top>=innerHeight||r.bottom<=0){p.close();return}
 p.animate([{clipPath:'inset(0px 0px 0px 0px)'},{clipPath:end}],{...filmEase,fill:'forwards'}).onfinish=()=>p.close()
}
p.onclose=()=>{
 p.getAnimations().forEach(a=>a.cancel());animation?.cancel()
 cancelAnimationFrame(filmFrame);decks.forEach(el=>{el.pause();el.className=''});leaving=false
 if(!touring&&!b.open)openedFrom?.focus({preventScroll:true})
}
p.oncancel=e=>{e.preventDefault();stopTour();closeFilm()}
q('#filmStop').onclick=()=>{stopTour();closeFilm()}
p.querySelector('.close').onclick=()=>{stopTour();closeFilm()}
q('#previous').onclick=()=>changeFilm(filmIndex-1)
q('#nextFilm').onclick=()=>changeFilm(filmIndex+1)
q('#playFilm').onclick=()=>playState(!playing)
p.onkeydown=e=>{if(e.key==='ArrowRight')changeFilm(filmIndex+1);if(e.key==='ArrowLeft')changeFilm(filmIndex-1)}
let startTouch
p.addEventListener('touchstart',ev=>{startTouch=ev.touches[0].clientX},{passive:true})
p.addEventListener('touchend',ev=>{const dx=ev.changedTouches[0].clientX-startTouch;if(Math.abs(dx)>54)changeFilm(filmIndex-Math.sign(dx))},{passive:true})
