import {buildingHelp} from './building-help.js'
import {estates,mapSVG,landmarks,growth} from './village.js'
import {upgrades as improvements} from './fruit.js'
import {createElement,Minus,Plus,Pause,Play,Map as MapIcon,MapPin,ChevronDown,Grape,BookOpen,Hand,Hammer,Trees,Store,X,ArrowRight,HousePlus} from 'lucide'
import './village.css'

const icon=node=>createElement(node,{'aria-hidden':'true'}).outerHTML
const places=[
 {name:'Vineyard',icon:Grape,x:1110,y:741,width:280},
 {name:'Orchards',icon:Trees,x:165,y:1150,width:700},
 {name:'Market',icon:Store,x:1910,y:1145,width:780,goal:landmarks.find(site=>site.artId===250).goal},
 {name:'Full map',icon:MapIcon}
]
function availableDistricts(n){
 const {x,y,width,height}=growth(n)
 return places.slice(0,3).map((place,i)=>{
  const inside=place.x>=x&&place.x<=x+width&&place.y>=y&&place.y<=y+height
  return inside&&n>=(place.goal||0)?placeButton(place,i):''
 }).join('')
}
const verses=n=>n+(n===1?' verse':' verses')
const placeButton=(place,i)=>`<button data-place="${i}" aria-pressed="${i===3}">${icon(place.icon)}${place.name}</button>`
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let paused=motion.matches,lastLevel
motion.addEventListener('change',()=>{
 paused=motion.matches
 const root=document.querySelector('.village')
 if(root)setMotion(root)
})
// Document visibility and scrolling suspend the timeline without changing
// the player's pause setting or overriding reduced-motion on resume.
const outside=new WeakSet()
const visibility=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!target.isConnected){visibility.unobserve(target);continue}
  const root=target.closest('.village')
  if(isIntersecting)outside.delete(root)
  else outside.add(root)
  setMotion(root)
 }
}):null
document.addEventListener('visibilitychange',()=>{
 const root=document.querySelector('.village')
 if(root)setMotion(root)
})
function updateRegions(svg){
 const regions=[...svg.querySelectorAll('[data-motion-box],[data-estate="coop"],[data-estate="sheep"],[data-estate="fishing"]')].map(node=>{
  const site=estates.find(e=>e.id===node.dataset.estate)
  const box=site?[site.x-115,site.y-107,site.x+115,site.y+24]:node.dataset.motionBox.split(' ').map(Number)
  const tracks=[...node.querySelectorAll('animate,animateMotion,animateTransform')].map(track=>[track,track.parentNode])
  return {node,box,tracks,active:true}
 }).filter(region=>region.tracks.length)
 return view=>{
  for(const region of regions){
   const [x,y,right,bottom]=region.box
   const visible=x<=view.x+view.width&&right>=view.x&&y<=view.y+view.height&&bottom>=view.y
   if(region.active===visible)continue
   region.active=visible
   // SMIL can keep ticking under display:none. Unhook only the animations
   // and leave the landmark in place for Find and navigation.
   for(const [track,parent] of region.tracks)visible?parent.append(track):track.remove()
   region.node.style.display=visible?'':'none'
  }
 }
}
function setMotion(root){
 const svg=root.querySelector('.valley')
 const button=root.querySelector('[data-motion]')
 if(paused||document.hidden||outside.has(root)){
  svg.pauseAnimations()
  // Sample the initial SMIL frame. Otherwise a paused map can leave every
  // walker at the SVG origin until the first playback.
  if(svg.getCurrentTime()===0)svg.setCurrentTime(.001)
 }else svg.unpauseAnimations()
 button.innerHTML=icon(paused?Play:Pause)
 button.title=paused?'Play animations':'Pause animations'
 button.setAttribute('aria-label',button.title)
}
const cottages=improvements.filter(item=>item.home)
// Keep the map as the main entry point. This compact index is an
// accessible fallback for tiny targets on the fully expanded map.
const alphabetic=(a,b)=>a.name.localeCompare(b.name,'en')
function indexRows(entries,n){
 return [...entries].sort(alphabetic).map(item=>{
  const attr=item.home?'home':item.id?'plot':'find'
  const milestone=item.id&&item.artId&&landmarks.find(s=>s.artId===item.artId)
  const find=milestone&&milestone.goal<=n?` data-find="${milestone.goal}"`:''
  return `<li>${item.goal<=n?`<button data-${attr}="${item.id??item.goal}"${find}>${item.name}<span>${icon(MapPin)}Find</span></button>`:`<div>${item.name}<span>${verses(item.goal)}</span></div>`}</li>`
 }).join('')
}
const homeOffset=id=>id==='growerHome'?155:130
const scenic=landmarks.filter(site=>!estates.some(e=>e.artId===site.artId))
const homeLabel=home=>home.name+' · −'+home.cost+' fruit'
export function village(n,days,upgrades=[],fruitBalance=0,hasReview=true,readyPlaces=new Set()){
 const offers=cottages.filter(home=>home.goal<=n&&!upgrades.includes(home.id))
 // Reuse the cottage drawings on the interactive map only. Previews
 // never enter saved upgrades, snapshot artwork or earned counts.
 let scene=mapSVG(n,days,[...upgrades,...offers.map(home=>home.id)])
 for(const e of estates){
  if(e.cost&&e.goal<=n&&!upgrades.includes(e.id)&&fruitBalance<e.cost+2)
   scene=scene.replaceAll(`data-estate="${e.id}"`,`data-estate="${e.id}" class="v-unaffordable"`)
 }
 for(const {id} of offers)scene=scene.replace(`data-upgrade="${id}"`,`data-preview="${id}"`)
 // At the bakery stage, both cottages can be for sale at once.
 // Keep prices in a single row on the frame to leave the valley clear.
 const shelf=offers.length&&n>=18
 const completed=[0,1,2].filter(i=>upgrades.includes('task'+i)).length
 const done=landmarks.filter(site=>site.goal<=n)
 const next=landmarks[done.length]
 const previous=done.at(-1)?.goal||0
 return `<div class="village" data-level="${n}" data-days="${days}" data-fruit="${fruitBalance}" data-has-review="${hasReview}" data-owned="${upgrades.join(',')}" data-ready="${[...readyPlaces].join(',')}">
 <section class="v-view" aria-label="Explore the valley">
  <div class="v-map" tabindex="0" role="group" aria-label="Village map" aria-describedby="v-help v-keys">${scene}
   <button class="v-marker v-pick" hidden></button>
   <button class="v-marker v-visit" hidden>${icon(MapPin)}</button>
   ${shelf?'':offers.map(home=>`<button class="v-marker v-price" data-offer="${home.id}" aria-label="${homeLabel(home)}" hidden>${icon(HousePlus)}−${home.cost}</button>`).join('')}
  </div>
  <div class="v-focus" aria-live="polite" hidden></div>
  <div class="v-tools" role="group" aria-label="Map controls">
   <button data-zoom="out" title="Zoom out" aria-label="Zoom out">${icon(Minus)}</button>
   <button data-zoom="in" title="Zoom in" aria-label="Zoom in">${icon(Plus)}</button>
   ${placeButton(places[3],3)}
   <button data-motion aria-label="Pause animations">${icon(Pause)}</button>
  </div>
  ${shelf?`<div class="v-sales" aria-label="Build cottages" role="group">${offers.map(home=>`<button class="v-price" data-offer="${home.id}">${icon(HousePlus)}${home.id==='growerHome'?'Grower':'Baker'} · −${home.cost}</button>`).join('')}</div>`:''}
  <div class="v-guide">${icon(Hand)}<small id="v-help"></small></div>
  ${n>=1?`<button class="v-checklist" data-do="daily">${icon(BookOpen)} Daily quests <strong>${completed} of 3 done</strong>${icon(ArrowRight)}</button>`:''}
  <div class="v-totals"><span><b>${n}</b> ${n===1?'verse':'verses'} learned</span><span><b>${days}</b> practice ${days===1?'day':'days'}</span></div>
  <div class="v-shortcuts" role="group" aria-label="Districts">${availableDistricts(n)}</div>
  <small class="v-hint" id="v-keys">Pinch to zoom, then drag to explore.<span> Use arrow keys to pan.</span></small>
 </section>
 <div class="v-info">
  <button class="option" data-do="shop">${icon(Store)} Vineyard shop</button>
  <section class="v-reward">
  ${next?`<div><small>Next landmark</small><strong>${n} / ${next.goal}</strong></div><h2>${next.name}</h2>
  <progress value="${n-previous}" max="${next.goal-previous}" aria-label="Progress to ${next.name}"></progress>
  <p>${n===0?'Memorize your first verse to build a cottage.':`Memorize ${next.goal-n} more ${next.goal-n===1?'verse':'verses'} to reach it.`} Your own verses count too.</p>`:'<h2>All land open</h2><p>Keep practicing to grow your streak.</p>'}
  <button class="primary" data-do="page:0">Go to practice ${icon(ArrowRight)}</button>
  </section>
  ${days?'<button data-sapling hidden>Find latest planting</button>':''}
  <details class="v-index v-properties"><summary>Find a building ${icon(ChevronDown)}</summary>
   <ol>${indexRows([...estates,...cottages],n)}</ol>
  </details>
  <details class="v-index"><summary>Scenic landmarks ${icon(ChevronDown)}</summary>
   <ol>${indexRows(scenic,n)}</ol>
  </details>
  <p class="v-note">${icon(Trees)}<span>${days>=100?'All groves earned!':'Grow new trees on your first 100 practice days. '+days+' of 100 days complete.'}</span></p>
 </div></div>`
}

const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
export function mountVillage(root,onHarvest,ready=0){
 const map=root.querySelector('.v-map'),svg=map.querySelector('.valley')
 const focus=root.querySelector('.v-focus')
 const sapling=root.querySelector('[data-sapling]')
 const n=Number(root.dataset.level),bounds=growth(n)
 const {width:maxWidth,height:maxHeight}=bounds
 const tree=Array.from(svg.querySelectorAll('[data-tree]')).sort((a,b)=>b.dataset.day-a.dataset.day).find(t=>{
  const p=t.transform.baseVal.getItem(0).matrix
  return p.e>=bounds.x&&p.f>=bounds.y&&p.e<=bounds.x+maxWidth&&p.f<=bounds.y+maxHeight
 })
 const point=tree?.transform.baseVal.consolidate().matrix
 if(point){
  sapling.hidden=false
  sapling.innerHTML=icon(Trees)+'Latest visible planting · Day '+tree.dataset.day
 }
 const widthFor=w=>clamp(w,210,maxWidth)
 // Keep the pane and its controls still throughout a pinch or repeated tap.
 const heightFor=w=>w*maxHeight/maxWidth
 const closer=root.querySelector('[data-zoom="in"]')
 const farther=root.querySelector('[data-zoom="out"]')
 const shortcuts=root.querySelectorAll('[data-place]')
 let view,frame
 const pick=root.querySelector('.v-pick'),visit=root.querySelector('.v-visit')
 const visits=landmarks.filter(site=>site.goal<=n&&site.artId!==12).reverse()
 let marker,showingTree=false
 const help=root.querySelector('#v-help')
 const offers=cottages.filter(home=>svg.querySelector(`[data-preview="${home.id}"]`))
 function homePrices(balance){
  root.dataset.fruit=balance
  for(const home of offers){
   // The same reserve as the Upgrades shop keeps a new verse affordable.
   const short=balance<home.cost+2
   svg.querySelector(`[data-preview="${home.id}"]`).classList.toggle('v-saving',short)
   for(const button of root.querySelectorAll(`[data-offer="${home.id}"]`)){
    button.classList.toggle('v-saving',short)
    button.title=homeLabel(home)+(short?' · Need '+(home.cost+2-balance)+' more':'')
    button.setAttribute('aria-label',button.title)
   }
  }
 }
 homePrices(Number(root.dataset.fruit))
 root.addEventListener('balancechange',e=>homePrices(e.detail))
 // At wider scales a thumb-sized marker can cover a whole neighborhood.
 // Leave the roofs unobstructed and keep Harvest in the wallet above.
 function crowded(){return n>=8&&view?.width>850}
 function mapHint(){
  const hint=crowded()?'Tap a building or zoom in for a closer look.':
   (ready===-1?'Get one card right to harvest.':ready?'Tap grapes to harvest.':'Tap vines for upgrades.')+(visits.length?' Tap buildings to visit.':'')
  if(help.textContent!==hint)help.textContent=hint
 }
 function harvestCue(amount){
  ready=amount
  const needsPractice=ready===-1
  const action=needsPractice?'Practice':ready?'Harvest +'+ready:'Upgrades'
  pick.setAttribute('aria-label',needsPractice?'Practice to unlock today’s harvest':ready?'Harvest '+ready+' fruit':'Open vineyard upgrades')
  pick.title=pick.getAttribute('aria-label')
  const extra=focus.querySelector('.v-harvest')
  if(extra)extra.textContent=action
  pick.innerHTML=icon(needsPractice?BookOpen:ready?Grape:Hammer)+'<span>'+action+'</span>'
  mapHint()
 }
 harvestCue(ready)
 root.addEventListener('harvestchange',e=>harvestCue(e.detail))
 // Project the hints from valley coordinates. They keep their touch size
 // when zooming, and disappear when their destination leaves the viewport.
 function placeMarker(button,x,y){
  button.hidden=x<view.x||x>view.x+view.width||y<view.y||y>view.y+view.height
  if(button.hidden)return
  button.style.setProperty('--px',(x-view.x)*100/view.width+'%')
  button.style.setProperty('--py',(y-view.y)*100/view.height+'%')
 }
 const price=map.querySelector('.v-price')
 function homePin(){
  if(!price)return
  // The grower's roof is clear at the first six village sizes.
  placeMarker(price,1246,425)
  if(price.hidden||view.width===maxWidth)return
  // Panning may push markers against the same edge. The house remains
  // tappable and can also be reached from the Landmarks list.
  const a=price.getBoundingClientRect()
  price.hidden=[pick,visit].some(button=>{
   if(button.hidden)return false
   const b=button.getBoundingClientRect()
   return a.left<b.right+3&&a.right>b.left-3&&a.top<b.bottom+3&&a.bottom>b.top-3
  })
 }
 function pins(){
  mapHint()
  if(!focus.hidden||showingTree||crowded()){
   pick.hidden=visit.hidden=true
   if(price)price.hidden=true
   return
  }
  const compact=view.width>850
  pick.classList.toggle('v-compact',compact)
  placeMarker(pick,1110,628)
  // One marker is enough to demonstrate that buildings are interactive.
  // Prefer the latest site with space for its marker, avoiding the vines.
  marker=visits.find(site=>{
   const left=(site.x-view.x)/view.width,top=(site.y-128-view.y)/view.height
   if(left<0||left>1||top<0||top>1)return false
   return pick.hidden||Math.abs(site.x-1110)/view.width>(compact?.2:.34)||
    Math.abs(site.y-128-628)/view.height>.32
  })
  if(!marker){visit.hidden=true;return homePin()}
  visit.title='Visit '+marker.name
  visit.setAttribute('aria-label',visit.title)
  const below=view.height>1200 && (marker.y-128-view.y)/view.height<.23
  visit.classList.toggle('v-below',below)
  placeMarker(visit,marker.x,below?marker.y+32:marker.y-128)
  if(view.width<maxWidth&&!pick.hidden&&!visit.hidden){
   const a=pick.getBoundingClientRect(),b=visit.getBoundingClientRect()
   if(a.left<b.right+3&&a.right>b.left-3&&a.top<b.bottom+3&&a.bottom>b.top-3)visit.hidden=true
  }
  homePin()
 }
 visibility?.disconnect()
 visibility?.observe(map)
 const cull=updateRegions(svg)
 setMotion(root)
 // All inputs share the same boundary, including the initial reveal.
 function draw(x,y,w,place,height=heightFor(widthFor(w))){
  const width=widthFor(w)
  height=Math.min(height,maxHeight)
  view={
   x:clamp(x,bounds.x,bounds.x+maxWidth-width),
   y:clamp(y,bounds.y,bounds.y+maxHeight-height),
   width,height
  }
  if(width===maxWidth&&(!focus.hidden||showingTree))unfocus()
  cull(view)
  svg.setAttribute('viewBox',[view.x,view.y,width,height].join(' '))
  map.style.aspectRatio=width+'/'+height
  map.style.setProperty('--map-ratio',width/height)
  map.toggleAttribute('data-overview',width===maxWidth)
  pins()
  closer.disabled=width<=210
  farther.disabled=width>=maxWidth
  for(const button of shortcuts){
   button.setAttribute('aria-pressed',Number(button.dataset.place)===(width===maxWidth?3:place))
  }
 }
 function overview(){
  draw(bounds.x,bounds.y,maxWidth,3,maxHeight)
 }
 function reveal(){
  const previous=lastLevel??landmarks.filter(site=>site.goal<=n).at(-2)?.goal??0
  lastLevel=n
  const start=growth(previous)
  if(paused||motion.matches||previous>=n||start.width===maxWidth&&start.height===maxHeight)return overview()
  let lastFrame,elapsed=0
  const duration=clamp(650+Math.log(maxWidth/start.width)*400,680,1450)
  function tick(now){
   if(!map.isConnected)return
   // Exclude initial SVG layout and limit jumps after a delayed paint.
   if(lastFrame!==undefined)elapsed+=Math.min(now-lastFrame,120)
   lastFrame=now
   if(paused||motion.matches||outside.has(root)||document.hidden||elapsed>=duration)return overview()
   const t=elapsed/duration
   // A logarithmic zoom keeps the early frames gentle across several stages.
   const eased=t*t*(3-2*t)
   const ratio=maxWidth/start.width
   const progress=ratio===1?eased:(ratio**eased-1)/(ratio-1)
   const lerp=key=>start[key]+(bounds[key]-start[key])*progress
   draw(lerp('x'),lerp('y'),lerp('width'),undefined,lerp('height'))
   frame=requestAnimationFrame(tick)
  }
  draw(start.x,start.y,start.width,undefined,start.height)
  frame=requestAnimationFrame(tick)
 }
 function unfocus(){
  svg.querySelector('.v-chosen')?.classList.remove('v-chosen')
  showingTree=false
  svg.querySelector('.tree-pin')?.remove()
  focus.hidden=true
 }
 function go(i){
  unfocus()
  if(i===3)return overview()
  const {x,y,width}=places[i]
  const w=widthFor(width)
  draw(x-w/2,y-heightFor(w)/2,w,i)
 }
 function placeAction(id){
  if(!root.dataset.ready.split(',').includes(id))return ''
  const item=estates.find(e=>e.id===id)
  const price=item?.cost&&!root.dataset.owned.split(',').includes(id)?'Preview · '+item.cost+' fruit':'Visit'
  return `<button class="v-task" data-do="place:${id}">${price} ${icon(ArrowRight)}</button>`
 }
 function details(key,name,actions=''){
  focus.hidden=false
  const description=buildingHelp[key][1]
  focus.innerHTML=`<strong>${name}</strong><p>${description}</p>${actions}<button aria-label="Close landmark details" data-dismiss>${icon(X)}</button>`
  const collect=focus.querySelector('.v-harvest')
  if(collect){
   collect.onclick=onHarvest
   harvestCue(ready)
  }
  pins()
  map.focus({preventScroll:true})
  map.scrollIntoView({block:'start'})
  root.dispatchEvent(new CustomEvent('placefocus',{detail:{key,focus}}))
 }
 const harvestButton='<button class="v-task v-harvest">Visit harvest</button>'
 function visitPlot(id){
  const estate=estates.find(e=>e.id===id)
  const site=landmarks.find(s=>s.artId===estate?.artId&&s.goal<=n)||estate
  if(!site||site.goal>n)return
  if(id==='vineyard'){
   go(0)
   return details(id,estate.name,harvestButton)
  }
  unfocus()
  const w=widthFor(Math.max(315,280*maxWidth/maxHeight))
  draw(site.x-w/2,site.y-44-heightFor(w)/2,w)
  svg.querySelector(`[data-estate="${id}"]`)?.classList.add('v-chosen')
  details(id,estate.name,placeAction(id))
 }
 function visitHome(id){
  const home=cottages.find(c=>c.id===id)
  if(!home||home.goal>n)return
  const site=landmarks.find(s=>s.goal===home.goal)
  const offer=offers.includes(home)
  unfocus()
  const w=widthFor(Math.max(300,260*maxWidth/maxHeight))
  draw(site.x+homeOffset(id)-w/2,site.y-28-heightFor(w)/2,w)
  svg.querySelector(`[data-${offer?'preview':'upgrade'}="${id}"]`)?.classList.add('v-chosen')
  details(id,home.name,offer?`<button data-offer="${id}">${icon(HousePlus)}Preview · ${home.cost} fruit</button>`:'')
  if(offer)homePrices(Number(root.dataset.fruit))
 }
 function locate(site){
  const destination=estates.find(e=>e.artId===site.artId)
  if(destination)return visitPlot(destination.id)
  unfocus()
  const w=widthFor(Math.max(390,315*maxWidth/maxHeight))
  draw(site.x-w/2,site.y-80-heightFor(w)/2,w)
  svg.querySelector(`[data-site="${site.goal}"]`)?.classList.add('v-chosen')
  const action=site.goal===5?`<button class="v-task" data-do="daily-read">Read today’s pick ${icon(ArrowRight)}</button>`:
   [35,60,75].includes(site.artId)?harvestButton:''
  details('site'+site.goal,site.name,action)
 }
 function zoom(factor){
  const w=widthFor(view.width*factor)
  draw(view.x+(view.width-w)/2,view.y+(view.height-heightFor(w))/2,w)
 }
 root.addEventListener('focusdecor',({detail:id})=>{
  const point={bloomGarden:[1054,885],wellGarden:[1441,778],marketFlags:[798,634]}[id]
  if(!point)return
  cancelAnimationFrame(frame)
  unfocus()
  const w=widthFor(Math.max(250,250*maxWidth/maxHeight))
  draw(point[0]-w/2,point[1]-heightFor(w)/2,w)
  map.focus({preventScroll:true})
  map.scrollIntoView({block:'center'})
 })
 function showOffer(id){
  root.dispatchEvent(new CustomEvent('homeoffer',{detail:id}))
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  const {place,zoom:direction,find,motion,dismiss}=b.dataset
  cancelAnimationFrame(frame)
  if(b.dataset.home)return visitHome(b.dataset.home)
  if(b.dataset.plot)return visitPlot(b.dataset.plot)
  if(b.dataset.offer)return showOffer(b.dataset.offer)
  if(b===pick)onHarvest?.()
  if(b===visit&&marker)locate(marker)
  if(place!==undefined){
   go(Number(place))
   if(map.getBoundingClientRect().top<0)map.scrollIntoView({block:'start'})
  }
  if(direction){
   zoom(direction==='in'?1/1.4:1.4)
   if(map.getBoundingClientRect().top<0)map.scrollIntoView({block:'start'})
  }
  if(b===sapling&&point){
   unfocus()
   showingTree=true
   const w=widthFor(240*maxWidth/maxHeight)
   draw(point.e-w/2,point.f-188,w)
   tree.classList.add('v-chosen')
   const crown=point.f+tree.getBBox().y*point.d
   const y=clamp(crown,view.y+24,view.y+view.height-8)
   const x=clamp(point.e,view.x+10,view.x+view.width-10)
   svg.insertAdjacentHTML('beforeend',`<g class="tree-pin" pointer-events="none" transform="translate(${x} ${y})"><path fill="#87352d" stroke="#fff7df" stroke-width="1.5" d="M0 0Q-8 -7 -8 -11A8 8 0 1 1 8 -11Q8 -7 0 0Z"/><circle cy="-11" r="3.3" fill="#ffdf87"/></g>`)
   map.focus({preventScroll:true})
   map.scrollIntoView({block:'center'})
  }
  if(find)locate(landmarks.find(site=>site.goal===Number(find)))
  if(motion!==undefined){paused=!paused;setMotion(root)}
  if(dismiss!==undefined){unfocus();pins();map.focus({preventScroll:true})}
 })
 map.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(e.key))return
  cancelAnimationFrame(frame)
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
 let start,tapped,dragged=false
 // A marker can be the starting point of a drag or pinch. Let a stationary
 // finger activate the button normally, but never buy or visit after a drag.
 map.addEventListener('click',e=>{
  if(dragged&&e.detail&&e.target.closest('.v-marker')){
   e.preventDefault()
   e.stopPropagation()
  }
 },true)
 function gesture(){
  const [a,b=a]=pointers.values()
  const rect=map.getBoundingClientRect()
  return {x:((a.clientX+b.clientX)/2-rect.left)/rect.width,
   y:((a.clientY+b.clientY)/2-rect.top)/rect.height,
   distance:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)),view}
 }
 // At full scale a rooftop can be less than ten pixels wide. For taps
 // just outside the drawing, pick the nearest roof, never a purchase.
 const roofs=landmarks.filter(site=>site.goal<=n).map(site=>[site.x,site.y-60,String(site.goal)])
 for(const plot of estates){
  if(plot.id==='vineyard'||plot.goal>n||landmarks.some(s=>s.goal<=n&&s.artId===plot.artId))continue
  roofs.push([plot.x,plot.y-35,'plot:'+plot.id])
 }
 for(const home of cottages.filter(c=>c.goal<=n)){
  const site=landmarks.find(s=>s.goal===home.goal)
  roofs.push([site.x+homeOffset(home.id),site.y-28,'home:'+home.id])
 }
 function nearbyRoof(e){
  const rect=map.getBoundingClientRect()
  const scale=rect.width/view.width
  if(scale>.35)return null
  let distance=17,target=null
  for(const [x,y,key] of roofs){
   if(x<view.x||x>view.x+view.width||y<view.y||y>view.y+view.height)continue
   const d=Math.hypot((x-view.x)*scale+rect.left-e.clientX,(y-view.y)*scale+rect.top-e.clientY)
   if(d<distance){distance=d;target=key}
  }
  return target
 }
 map.addEventListener('pointerdown',e=>{
  if(e.button!==0||pointers.size===2)return
  cancelAnimationFrame(frame)
  dragged=pointers.size>0
  const button=e.target.closest('.v-marker')
  const target=button||map
  target.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,e)
  const site=e.target.closest('[data-site]')?.dataset.site
  const plot=e.target.closest('[data-estate]')?.dataset.estate
  const home=e.target.closest('[data-preview],[data-upgrade$="Home"]')
  const id=home?.dataset.preview||home?.dataset.upgrade
  tapped=pointers.size!==1||button?null:id?'home:'+id:e.target.closest('[data-checklist]')?'daily':
    plot?'plot:'+plot:site||(e.target.closest('[data-vineyard]')?'plot:vineyard':nearbyRoof(e))
  start=gesture()
 })
 map.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return
  pointers.set(e.pointerId,e)
  const p=gesture(),v=start.view
  if(pointers.size===1&&Math.hypot(p.x-start.x,p.y-start.y)<.015&&!dragged)return
  dragged=true
  tapped=null
  const w=widthFor(v.width*start.distance/p.distance)
  const x=v.x+start.x*v.width-p.x*w,y=v.y+start.y*v.height-p.y*heightFor(w)
  if((showingTree||!focus.hidden)&&Math.hypot(p.x-start.x,p.y-start.y)>.18)unfocus()
  draw(x,y,w)
 })
 // SVG destinations are handled on pointerup. After the camera scrolls,
 // Android can retarget the synthetic click to a newly exposed button.
 // Cancel only that touch gesture, leaving HTML markers and keys alone.
 map.addEventListener('touchend',e=>{
  if(e.cancelable&&e.target.closest('svg.valley'))e.preventDefault()
 },{passive:false})
 function release(e){
  if(!pointers.delete(e.pointerId))return
  if(pointers.size)start=gesture()
  else if(tapped?.startsWith('plot:')&&e.type==='pointerup')visitPlot(tapped.slice(5))
  else if(tapped==='daily'&&e.type==='pointerup')root.querySelector('.v-checklist')?.click()
  else if(tapped?.startsWith('home:')&&e.type==='pointerup')visitHome(tapped.slice(5))
  else if(tapped&&e.type==='pointerup')locate(landmarks.find(site=>site.goal===Number(tapped)))
  tapped=null
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(type,release)
 reveal()
}
