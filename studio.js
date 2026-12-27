(()=>{
const find=s=>document.querySelector(s),box=find('.plates'),movie=find('.plates video'),slider=find('#spread'),open=find('#openShot'),play=find('#liveShot'),still=matchMedia('(prefers-reduced-motion: reduce)')
const ns='http://www.w3.org/2000/svg'
function svg(parent,id){
 const el=document.createElementNS(ns,'svg');el.id=id;el.setAttribute('aria-hidden','true');parent.append(el);return el
}
const leaders=svg(box,'leaders')
const targets=[[.73,.41],[.28,.23],[.54,.56],[.29,.89]]
const layers=['Фон','Свет','Герой','Передний план'].map((name,i)=>{
 const layer=document.createElement('div')
 layer.className='plane'
 layer.innerHTML='<div class="plateArt"><img alt="" src="plane'+i+'.webp"><i style="left:'+targets[i][0]*100+'%;top:'+targets[i][1]*100+'%"></i></div><span tabindex="0" role="button" aria-pressed="false"><b>0'+(i+1)+'</b>'+name+'</span>'
 find('#planes').append(layer)
 leaders.insertAdjacentHTML('beforeend','<g><path/><circle r="3.6"/></g>')
 return layer
})
const notes=['Тёмный фон помогает увидеть тонкую светлую кромку флакона.','Диагональный луч идёт слева сверху. Он выводит стекло из тени.','Янтарный блик у основания показывает толщину стекла.','Шероховатый камень подчёркивает гладкую поверхность флакона.']
const words=find('.words p'),intro=words.textContent
let picked=-1
function illuminate(index){
 picked=index
 words.textContent=index<0?intro:notes[index]
 layers.forEach((l,j)=>{
  l.classList.toggle('lit',j===index)
  l.classList.toggle('dim',index>=0&&index!==j)
  l.lastElementChild.setAttribute('aria-pressed',j===index)
 })
}
layers.forEach((l,i)=>{
 const tag=l.lastElementChild
 tag.onclick=()=>illuminate(picked===i?-1:i)
 tag.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tag.click()}}
})
let depth=0,raf=0,run=0
function draw(f){
 if(f<.8&&picked>=0)illuminate(-1);depth=f;slider.value=Math.round(f*100)
 box.classList.toggle('split',f>.004)
 box.style.setProperty('--border',.46*f)
 layers.forEach((layer,i)=>{
  const [plate,label]=layer.children
  plate.style.transform='perspective(1100px) translateY('+((i-1.5)*f*box.clientHeight*.219)+'px) rotateZ('+(-10*f)+'deg) rotateX('+(48*f)+'deg) rotateY('+(13*f)+'deg) scale('+(1-f*(.25-.024*i))+')'
  label.style.top=[8,31,51,73][i]+'%'
 })
 const bounds=box.getBoundingClientRect()
 layers.forEach((layer,i)=>{
  const label=layer.lastElementChild,tip=layer.querySelector('i').getBoundingClientRect()
  const x=tip.left-bounds.left,y=tip.top-bounds.top,l=label.getBoundingClientRect(),end=i%2?1:bounds.width-1,ly=l.bottom-bounds.top+5
  const group=leaders.children[i],line=group.firstElementChild,dot=group.lastElementChild
  const pct=Math.max(0,Math.min(1,(f-.20-i*.119)*2.4))
  label.inert=pct<.8;label.style.opacity=Math.max(0,(pct-.5)*2)
  group.style.opacity=Math.min(1,pct*3)
  const elbow=i%2?Math.max(l.width+3,x*.62):Math.min(bounds.width-l.width-3,x+(end-x)*.35)
  line.setAttribute('d','M'+x+' '+y+' L'+elbow+' '+ly+' H'+end)
  line.setAttribute('pathLength','1');line.style.strokeDasharray='1';line.style.strokeDashoffset=1-pct
  dot.setAttribute('cx',x);dot.setAttribute('cy',y)
 })
 open.textContent=f>.5?'Собрать кадр':'Разобрать кадр'
}
function halt(){
 run++;cancelAnimationFrame(raf);movie.pause();play.textContent='Смотреть сцену ↗'
}
function reset(){if(movie.readyState)movie.currentTime=1}
movie.addEventListener('loadedmetadata',reset,{once:true})
function move(target,startFilm=false){
 halt();reset()
 const stamp=run,from=depth,start=performance.now()
 function tick(now){
  if(stamp!==run)return
  const t=still.matches||from===target?1:Math.min(1,(now-start)/1550)
  draw(from+(target-from)*t*t*(3-2*t))
  if(t<1)raf=requestAnimationFrame(tick)
  else if(startFilm)movie.play().then(()=>{if(stamp===run)play.textContent='Пауза'}).catch(()=>{})
 }
 tick(start)
}
slider.oninput=()=>{halt();reset();draw(+slider.value/100)}
open.onclick=()=>move(depth>.5?0:1,depth>.5)
play.onclick=()=>{if(!movie.paused)halt();else if(depth)move(0,true);else{if(movie.ended)reset();movie.play().then(()=>play.textContent='Пауза').catch(()=>{})}}
movie.onended=()=>play.textContent='Ещё раз ↗'
let visited=false
new IntersectionObserver(entries=>{for(const ent of entries){
 if(ent.intersectionRatio>.5&&!visited){visited=true;if(!still.matches&&!depth&&movie.paused)move(1)}
 if(!ent.isIntersecting){if(!movie.paused)halt()}
}},{threshold:[0,.51]}).observe(box)
addEventListener('resize',()=>draw(depth))
find('#compare').oninput=e=>find('.monitor').style.setProperty('--ratio',e.target.value+'%')
const samples={"fashion": [[0.2562, 0.675], [0.2656, 0.61], [0.4156, 0.515], [0.5938, 0.49], [0.6656, 0.465], [0.6, 0.415]], "love": [[0.1062, 0.315], [0.4625, 0.835], [0.5188, 0.575], [0.5094, 0.645], [0.6844, 0.46], [0.7406, 0.635]], "concert": [[0.2094, 0.65], [0.4281, 0.525], [0.2656, 0.7], [0.5875, 0.715], [0.6562, 0.73], [0.7906, 0.74]], "perfume": [[0.275, 0.305], [0.2906, 0.48], [0.4, 0.47], [0.5656, 0.525], [0.6781, 0.485], [0.8063, 0.755]]}
const pointer=svg(find('#color figure'),'sampleLine')
function showTone(){
 const sw=find('figcaption [aria-pressed=true]')
 if(!sw){pointer.replaceChildren();return}
 const i=Array.from(sw.parentNode.children).indexOf(sw)
 document.querySelectorAll('[data-chip]').forEach((node,j)=>{node.style.opacity=j===i?1:.46;node.setAttribute('aria-pressed',j===i)})
 const [u,v]=samples[active][i],fig=pointer.getBoundingClientRect(),pic=find('#shot').getBoundingClientRect(),key=sw.getBoundingClientRect()
 const x=pic.left-fig.left+u*pic.width,y=pic.top-fig.top+v*pic.height,edge=key.left-fig.left+key.width/2,bottom=key.top-fig.top
 const gutter=i<3?-8:fig.width+8
 pointer.innerHTML='<path d="M'+edge+' '+(bottom+6)+' V'+(bottom-6)+' H'+gutter+' V'+y+' H'+x+'"/><circle cx="'+x+'" cy="'+y+'" r="8" style="fill:'+tones[active].palette[i]+'"/>'
 if(!still.matches)pointer.firstChild.animate([{strokeDasharray:'1500',strokeDashoffset:1500},{strokeDasharray:'1500',strokeDashoffset:0}],{duration:670,easing:'ease-out'})
}
find('figcaption').addEventListener('click',()=>{
 find('#compare').value=0;find('.monitor').style.setProperty('--ratio','0%');showTone()
})
find('#compare').addEventListener('input',()=>{pointer.replaceChildren();document.querySelectorAll('[data-chip]').forEach(node=>{node.style.opacity=1;node.setAttribute('aria-pressed','false')});find('figcaption [aria-pressed=true]')?.setAttribute('aria-pressed','false');find('#tone').textContent='Выберите оттенок'})
new MutationObserver(()=>{pointer.replaceChildren();find('#compare').value=50;find('.monitor').style.setProperty('--ratio','50%')}).observe(find('figcaption'),{childList:true})
addEventListener('resize',showTone)
draw(0)
})()
