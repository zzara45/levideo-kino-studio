const reduce=matchMedia('(prefers-reduced-motion: reduce)'), hero=q('#studio'), author=q('#author')
const clamp=v=>Math.min(1,Math.max(0,v)),smooth=t=>clamp(t)**2*(3-2*clamp(t))
let touring=false,needsUpdate=true,raf=0
function schedule(){if(!raf)raf=requestAnimationFrame(live)}
function update(){needsUpdate=true;schedule()}
function live(t){
 raf=0
 if(touring)runTour(t)
 const motion=!reduce.matches||touring
 if(needsUpdate){
  needsUpdate=false
  const ar=author.getBoundingClientRect()
  if(ar.bottom>0&&ar.top<innerHeight)author.style.setProperty('--pan',motion?clamp((innerHeight-ar.top)/(innerHeight+ar.height)):0)
  develop()
 }
 if(touring)schedule()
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
 ta.value=previous[topic]??'Левон, здравствуйте! Хочу обсудить съёмку.'+(topic===4?'':' Мне близко направление «'+labels[topic]+'».')+'\n\n'+questions[topic]+' — \nДата, если известна — \nГде покажем фильм — '
 q('#copy').textContent='Скопировать текст';q('#brief h3').textContent=labels[topic];b.showModal()
})


const button=q('#tour'),stopButton=q('#stop')
let started=0,scene=-1,autoselect=0
const sections=['studio','works','author','color','how','contact'].map(id=>document.getElementById(id))
const height=()=>document.documentElement.clientHeight
function stopTour(){
 if(!touring)return
 hero.classList.remove('showing');touring=false;stopButton.hidden=true;document.documentElement.classList.remove('touring');needsUpdate=true
}
function startTour(){
 hero.classList.add('showing');touring=true;update();scene=-1;started=performance.now();autoselect=0;stopButton.hidden=false
 document.documentElement.classList.add('touring');scrollTo({top:0,behavior:'instant'})
 choose('fashion');step(0)
}
button.onclick=startTour;stopButton.onclick=stopTour
for(let event of ['touchstart','wheel','pointerdown','keydown'])addEventListener(event,e=>{if(e.target!==button&&e.target!==stopButton)stopTour()},{passive:true,capture:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTour()})
function runTour(now){
 const t=(now-started)/1000
 const factor=innerWidth<=700?1.25:1
 const entry=4.8*factor
 const index=Math.max(0,Math.min(3,Math.floor((t-entry)/3)))
 if(t<entry+12){
   if(index!==scene){scene=index;hero.dispatchEvent(new CustomEvent('tourfilm',{detail:index}))}
   const end=sections[1].getBoundingClientRect().top+scrollY
   scrollTo({top:end*smooth((t/factor-2.6)/2.2),behavior:'instant'})
   return
 }
 const elapsed=(t-12)/factor
 const starts=[0,2.6,4.8,12.3,17.7,23.2]
 const n=starts.reduce((a,x,i)=>elapsed>=x?i:a,0)
 const local=elapsed-starts[n]
 const pos=i=>sections[i].getBoundingClientRect().top+scrollY
 const extra=i=>Math.max(0,sections[i].offsetHeight-height())
 const prev=pos(n-1)+extra(n-1)
 const y=prev+(pos(n)-prev)*smooth(local/1.48)+extra(n)*smooth((local-1.6)/((starts[n+1]||29.5)-starts[n]-2))
 scrollTo({top:Math.round(y),behavior:'instant'})
 if(n!==scene){scene=n;autoselect=0}
 if(n===3&&local>=2.5+autoselect*1.35&&autoselect<2)choose(['concert','love'][autoselect++])
 if(n===4&&local>=2.3+autoselect*1.05&&autoselect<3)step(++autoselect)
 if(n===5&&local>2.25&&!autoselect){autoselect++;q('.iris svg').animate([{transform:'rotate(0)'},{transform:'rotate(180deg)'}],{duration:950})}
 if(elapsed>=29.5)stopTour()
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
hero.shadowRoot.querySelector('#auto').onclick=startTour
if(location.hash==='#show'){
 let pending=true
 const cancel=()=>{pending=false}
 for(const evt of ['pointerdown','wheel','keydown','touchstart'])addEventListener(evt,cancel,{once:true,passive:true})
 hero.shadowRoot.querySelector('#man').decode().catch(()=>{}).then(()=>{if(pending&&!touring)startTour()})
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
// Frames are sampled from a 3D pan (desktop) or downward tilt (phone).
const cameraLayer=q('.camera-turn'), surface=q('.camera-turn canvas')
const narrow=matchMedia('(max-width:700px)')
const ctx=surface.getContext('2d')
let loadedSet='',frames=[],drawn=-1,target=0,angle=0,tick=0,lastTime=0
function paintCamera(){
 let best=-1, distance=Infinity
 frames.forEach((frame,i)=>{
   const delta=Math.abs(i-angle)
   if(frame && delta<distance){best=i;distance=delta}
 })
 if(best<0||best===drawn)return
 ctx.clearRect(0,0,surface.width,surface.height)
 ctx.drawImage(frames[best],0,0,surface.width,surface.height)
 drawn=best
 cameraLayer.classList.add('ready')
}
function panCamera(time){
 tick=0
 const dt=lastTime?Math.min(time-lastTime,50):16
 lastTime=time
 angle+=(target-angle)*(1-Math.exp(-dt/85))
 if(Math.abs(target-angle)<.08)angle=target
 paintCamera()
 if(angle!==target)tick=requestAnimationFrame(panCamera)
 else lastTime=0
}
function prepareCamera(){
 const prefix=narrow.matches?'m':'d'
 if(!ctx||prefix===loadedSet)return
 loadedSet=prefix
 const group=frames=[]
 drawn=-1
 cameraLayer.classList.remove('ready')
 const order=[0,32]
 for(let step=16;step>=1;step/=2)for(let i=step;i<32;i+=2*step)order.push(i)
 async function loadFrame(){
   while(order.length&&group===frames){
     const n=order.shift(),img=new Image()
     img.decoding='async'
     img.src='turn/'+prefix+n+'.webp'
     try{await img.decode()}catch{continue}
     if(group!==frames)return
     group[n]=img;paintCamera()
   }
 }
 for(let i=0;i<3;i++)loadFrame()
}
function followCamera(y){
 if(reduce.matches||!ctx){
   cancelAnimationFrame(tick);tick=0;loadedSet='';frames=[];drawn=-1
   cameraLayer.classList.remove('ready');return
 }
 prepareCamera()
 const vh=innerHeight
 const center=cameraLayer.offsetTop+(narrow.matches?cameraLayer.offsetHeight/2:0)
 const end=Math.max(vh-contact.offsetHeight,Math.min(vh*.25,Math.max(0,vh*.42-center)))
 const start=Math.max(end+vh*.39,vh*.97-center)
 target=32*smooth((start-y)/(start-end))
 if(!tick&&angle!==target)tick=requestAnimationFrame(panCamera)
}


function develop(){
 const y=contact.getBoundingClientRect().top
 if(y>innerHeight*2.7)return
 followCamera(y)
 const light=reduce.matches?.6:clamp(1-how.getBoundingClientRect().top/innerHeight)
 how.style.setProperty('--light',(25+light*53)+'%')
}
update()
