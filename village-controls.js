import {mapSVG,landmarks} from './village.js'
import {createElement,Minus,Plus,Pause,Play,Map as MapIcon,MapPin,ChevronDown,Grape,Trees,Store,X,ArrowRight} from 'lucide'
import './village.css'

const icon=node=>createElement(node,{'aria-hidden':'true'}).outerHTML
const places=[
 {name:'Vineyard',icon:Grape,x:1200,y:500,width:1000},
 {name:'Orchards',icon:Trees,x:350,y:1280,width:700},
 {name:'Market',icon:Store,x:1840,y:1130,width:780},
 {name:'Full map',icon:MapIcon,x:1200,y:900,width:2400}
]
const verses=n=>n+(n===1?' verse':' verses')
const placeButton=(place,i)=>`<button data-place="${i}" aria-pressed="${i===0}">${icon(place.icon)}${place.name}</button>`
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let paused=motion.matches
motion.addEventListener('change',()=>{
 paused=motion.matches
 const root=document.querySelector('.village')
 if(root)setMotion(root)
})
function setMotion(root){
 const svg=root.querySelector('.valley')
 const button=root.querySelector('[data-motion]')
 if(paused){
  svg.pauseAnimations()
  // Sample the initial SMIL frame. Otherwise a paused map can leave every
  // walker at the SVG origin until the first playback.
  if(svg.getCurrentTime()===0)svg.setCurrentTime(.001)
 }else svg.unpauseAnimations()
 button.innerHTML=icon(paused?Play:Pause)
 button.title=paused?'Play animations':'Pause animations'
 button.setAttribute('aria-label',button.title)
}
export function village(n,days){
 const done=landmarks.filter(site=>site.goal<=n)
 const next=landmarks[done.length]
 const previous=done.at(-1)?.goal||0
 return `<div class="village">
 <section class="v-view" aria-label="Explore the valley">
  <div class="v-map" tabindex="0" role="group" aria-label="Village map" aria-describedby="v-help">${mapSVG(n,days)}</div>
  <div class="v-totals"><span><b>${n}</b> ${n===1?'verse':'verses'} learned</span><span><b>${days}</b> daily ${days===1?'tree':'trees'}</span></div>
  <div class="v-focus" aria-live="polite" hidden></div>
  <div class="v-tools" role="group" aria-label="Map controls">
   <button data-zoom="out" title="Zoom out" aria-label="Zoom out">${icon(Minus)}</button>
   <button data-zoom="in" title="Zoom in" aria-label="Zoom in">${icon(Plus)}</button>
   ${placeButton(places[3],3)}
   <button data-motion aria-label="Pause animations">${icon(Pause)}</button>
  </div>
  <div class="v-shortcuts" role="group" aria-label="Districts">${places.slice(0,3).map(placeButton).join('')}</div>
  <small id="v-help">Drag to explore. Pinch to zoom.<span> Use arrow keys to pan.</span></small>
 </section>
 <div class="v-info">
  <section class="v-reward">
  ${next?`<div><small>Next landmark</small><strong>${n} / ${next.goal}</strong></div><h2>${next.name}</h2>
  <progress value="${n-previous}" max="${next.goal-previous}" aria-label="Progress to ${next.name}"></progress>
  <p>${n===0?'Memorize your first verse to build a cottage.':`Memorize ${next.goal-n} more ${next.goal-n===1?'verse':'verses'} to build it.`} Your own verses count too.</p>`:'<h2>All landmarks built</h2><p>Your trees and verse count keep growing with you.</p>'}
  <button class="primary" data-do="page:0">Go to practice ${icon(ArrowRight)}</button>
  </section>
  <details class="v-index"><summary>Landmarks <span>${done.length} of ${landmarks.length}</span>${icon(ChevronDown)}</summary>
   <ol>${landmarks.map(site=>`<li>${site.goal<=n?
   `<button data-find="${site.goal}" aria-label="Find ${site.name} on the map">${site.name}<span>${icon(MapPin)}Find</span></button>`:
   `<div>${site.name}<span>${verses(site.goal)}</span></div>`}</li>`).join('')}</ol>
  </details>
  <p class="v-note">${icon(Trees)}<span>Rate a card each day to plant a tree. ${days>1000?'The groves represent your whole forest. The tally includes every tree.':'Your lamb keeps watch on days you rest.'}</span></p>
 </div></div>`
}

const clamp=(n,max)=>Math.max(0,Math.min(max,n))
export function mountVillage(root){
 const map=root.querySelector('.v-map'),svg=map.querySelector('.valley')
 const focus=root.querySelector('.v-focus')
 let view
 setMotion(root)
 function draw(x,y,width,place){
  const height=Math.min(width,1800)
  view={x:clamp(x,2400-width),y:clamp(y,1800-height),width,height}
  svg.setAttribute('viewBox',[view.x,view.y,width,height].join(' '))
  map.style.aspectRatio=width+'/'+height
  root.querySelector('[data-zoom="in"]').disabled=width<=360
  root.querySelector('[data-zoom="out"]').disabled=width>=2400
  for(const button of root.querySelectorAll('[data-place]')){
   button.setAttribute('aria-pressed',Number(button.dataset.place)===(width===2400?3:place))
  }
 }
 function unfocus(){
  svg.querySelector('.v-chosen')?.classList.remove('v-chosen')
  focus.hidden=true
 }
 function go(i){
  unfocus()
  const {x,y,width}=places[i]
  draw(x-width/2,y-Math.min(1800,width)/2,width,i)
 }
 function locate(site){
  unfocus()
  draw(site.x-260,site.y-80-260,520)
  svg.querySelector(`[data-site="${site.goal}"]`)?.classList.add('v-chosen')
  focus.innerHTML=`<div><strong>${site.name}</strong><p>${site.description}</p></div><button aria-label="Close landmark details" data-dismiss>${icon(X)}</button>`
  focus.hidden=false
  map.focus({preventScroll:true})
  map.scrollIntoView({block:'start'})
 }
 function zoom(factor){
  const w=clamp(view.width*factor-360,2040)+360
  draw(view.x+(view.width-w)/2,view.y+(view.height-Math.min(w,1800))/2,w)
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  const {place,zoom:direction,find,motion,dismiss}=b.dataset
  if(place!==undefined){
   go(Number(place))
   if(map.getBoundingClientRect().top<0)map.scrollIntoView({block:'start'})
  }
  if(direction)zoom(direction==='in'?1/1.4:1.4)
  if(find)locate(landmarks.find(site=>site.goal===Number(find)))
  if(motion!==undefined){paused=!paused;setMotion(root)}
  if(dismiss!==undefined){unfocus();map.focus({preventScroll:true})}
 })
 map.addEventListener('keydown',e=>{
  const step=view.width/6
  const direction={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key]
  if(direction)draw(view.x+direction[0],view.y+direction[1],view.width)
  else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?1.4:1/1.4)
  else if(e.key==='Home')go(0)
  else return
  e.preventDefault()
 })

 // Keep the valley point under the midpoint of the fingers as they move.
 // Rebase the gesture whenever the number of fingers changes.
 const pointers=new Map()
 let start,tapped
 function gesture(){
  const [a,b=a]=pointers.values()
  const rect=map.getBoundingClientRect()
  return {x:((a.clientX+b.clientX)/2-rect.left)/rect.width,
   y:((a.clientY+b.clientY)/2-rect.top)/rect.height,
   distance:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)),view}
 }
 map.addEventListener('pointerdown',e=>{
  if(e.button!==0||pointers.size===2)return
  map.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,e)
  tapped=pointers.size===1?e.target.closest('[data-site]')?.dataset.site:null
  start=gesture()
 })
 map.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return
  pointers.set(e.pointerId,e)
  const p=gesture(),v=start.view
  if(pointers.size===1&&Math.hypot(p.x-start.x,p.y-start.y)<.015&&tapped)return
  tapped=null
  const w=clamp(v.width*start.distance/p.distance-360,2040)+360
  draw(v.x+start.x*v.width-p.x*w,v.y+start.y*v.height-p.y*Math.min(w,1800),w)
 })
 function release(e){
  if(!pointers.delete(e.pointerId))return
  if(pointers.size)start=gesture()
  else if(tapped&&e.type==='pointerup')locate(landmarks.find(site=>site.goal===Number(tapped)))
  tapped=null
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(type,release)
 go(0)
}
