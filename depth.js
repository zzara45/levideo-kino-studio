const reduce=matchMedia('(prefers-reduced-motion: reduce)'), hero=q('#studio'),stage=q('#stage'),title=q('h1'),works=q('#works'),author=q('#author'),cards=[...document.querySelectorAll('.work')]
for(let i=24;i>0;i--){const plate=document.createElement('i');plate.style.transform='translate3d('+i*.23+'px,'+i*.31+'px,-'+i+'px)';title.insertBefore(plate,title.querySelector('img'))}
const clamp=v=>Math.min(1,Math.max(0,v)),smooth=t=>clamp(t)**2*(3-2*clamp(t))
let pointerX=0,pointerY=0,X=0,Y=0
hero.onpointermove=ev=>{pointerX=ev.clientX/innerWidth*2-1;pointerY=ev.clientY/innerHeight*2-1}
hero.onpointerleave=()=>{pointerX=pointerY=0}
function move(ms){
 let speed=reduce.matches?0:1,T=ms/1000*speed
 X+=(pointerX-X)*.09;Y+=(pointerY-Y)*.09
 let r=works.getBoundingClientRect(),ar=author.getBoundingClientRect()
 const x=(X+.51*Math.sin(T*.94))*speed,y=(Y+.35*Math.cos(T*.82))*speed
 if(r.top>-50){
 hero.style.setProperty('--x',x.toFixed(3));hero.style.setProperty('--y',y.toFixed(3))
 hero.style.setProperty('--s',speed*smooth(1-r.top/hero.clientHeight))
 }
 works.style.setProperty('--shift',clamp(r.top/innerHeight))
 if(r.bottom>0&&r.top<innerHeight*1.3)cards.forEach((card,i)=>{card.style.setProperty('--dir',i-1.5);card.style.setProperty('--lag',speed*smooth((r.top/innerHeight-.18+i*.052)/.7))})
 author.style.setProperty('--pan',speed*clamp((innerHeight-ar.top)/(innerHeight+ar.height)))
}
function live(t){move(t);requestAnimationFrame(live)}
move(0);if(!location.search.includes('record')){if(!reduce.matches)requestAnimationFrame(live);else addEventListener('scroll',()=>move(0))}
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
function setTopic(i){topic=i;Array.from(q('.topics').children).forEach((a,j)=>a.setAttribute('aria-pressed',i===j));q('.draft small').textContent=labels[i]+' · открыть черновик'}
labels.forEach((name,i)=>{let el=document.createElement('button');el.textContent=name;el.onclick=()=>{setTopic(i);if(!reduce.matches)q('.iris svg').animate([{transform:'rotate(0)'},{transform:'rotate(135deg)'}],{duration:600})};q('.topics').append(el)})
setTopic(4)
ta.oninput=()=>previous[topic]=ta.value
document.querySelectorAll('.draft').forEach(el=>el.onclick=()=>{
 if(p.open){setTopic(data.findIndex(row=>row[1]===p.querySelector('h3').textContent));p.close()}
 ta.value=previous[topic]??'Левон, здравствуйте! Хочу обсудить съёмку.'+(topic===4?'':' Мне близко направление «'+labels[topic]+'».')+'\n\n'+questions[topic]+' — \nДата, если известна — \nГде покажем фильм — '
 q('#copy').textContent='Скопировать текст';q('#brief h3').textContent=labels[topic];b.showModal()
})

