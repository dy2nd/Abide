import {buildingHelp} from './building-help.js'
import {estates,mapSVG,landmarks,growth} from './village.js'
import {upgrades as improvements} from './fruit.js'
import {createElement,Minus,Plus,Pause,Play,Map as MapIcon,MapPin,ChevronDown,Grape,BookOpen,Hand,Hammer,Trees,Store,X,ArrowRight,HousePlus} from 'lucide'
import './village.css'

const icon=node=>createElement(node,{'aria-hidden':'true'}).outerHTML
const verses=n=>n+(n===1?' verse':' verses')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let paused=motion.matches,lastLevel
motion.addEventListener('change',()=>{
 paused=motion.matches
 const root=document.querySelector('.village')
 if(root)setMotion(root)
})
// Document visibility and scrolling suspend the timeline without changing
// the player's pause setting or overriding reduced-motion on resume.
const outside=new WeakSet(),navigating=new WeakSet()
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
  // Retain the walk and direction changes even when feet are too
  // small to see. Restore detailed movement as soon as we zoom in.
  const walker=node.querySelector('animateMotion')
  const fine=walker?tracks.filter(([t])=>t!==walker&&!t.hasAttribute('keyTimes')):[]
  return {node,box,tracks,active:true,site,fine,detailed:true}
 }).filter(region=>region.tracks.length)
 return view=>{
  for(const region of regions){
   const [x,y,right,bottom]=region.box
   const visible=x<=view.x+view.width&&right>=view.x&&y<=view.y+view.height&&bottom>=view.y
   // At overview scale head movements are subpixel. Keep the animals
   // visible but let the expensive background stay still.
   const active=visible&&(!region.site||view.width<=1200)
   const detailed=view.width<=1600
   if(region.active===active&&region.detailed===detailed)continue
   region.detailed=detailed
   region.active=active
   // SMIL can keep ticking under display:none. Unhook only the animations
   // and leave the landmark in place for Find and navigation.
   for(const pair of region.tracks){
    const [track,parent]=pair
    const running=active&&(detailed||!region.fine.includes(pair))
    if(running&&!track.parentNode)parent.append(track)
    else if(!running&&track.parentNode)track.remove()
   }
   if(!region.site)region.node.style.display=visible?'':'none'
  }
 }
}
function setTimeline(root){
 const stop=paused||document.hidden||outside.has(root)||navigating.has(root)
 for(const svg of root.querySelectorAll('.valley,.residents')){
  if(stop){
   svg.pauseAnimations()
   // Sample the initial SMIL frame so paused walkers start on their paths.
   if(svg.getCurrentTime()===0)svg.setCurrentTime(.001)
  }else svg.unpauseAnimations()
 }
}
function setMotion(root){
 setTimeline(root)
 const button=root.querySelector('[data-motion]')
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
  const purpose=buildingHelp[item.id??'site'+item.goal][1]
  const label=`<b>${item.name}<small>${purpose}</small></b>`
  return item.goal<=n
   ?`<li><button data-${attr}="${item.id??item.goal}"${find}>${label}<span>${icon(MapPin)}Find</span></button></li>`
   :`<li><div>${label}<span>${verses(item.goal)}</span></div></li>`
 }).join('')
}
const homeOffset=id=>id==='growerHome'?155:130
const chapel=landmarks.find(site=>site.goal===250)
const scenic=landmarks.filter(site=>site!==chapel&&!estates.some(e=>e.artId===site.artId))
const homeLabel=home=>home.name+' · −'+home.cost+' fruit'
export function village(n,days,upgrades=[],fruitBalance=0,hasReview=true,readyPlaces=new Set()){
 const offers=cottages.filter(home=>home.goal<=n&&!upgrades.includes(home.id))
 // Reuse the cottage drawings on the interactive map only. Previews
 // never enter saved upgrades, snapshot artwork or earned counts.
 let scene=mapSVG(n,days,[...upgrades,...offers.map(home=>home.id)],true)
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
  <div class="v-map" tabindex="0" role="group" aria-label="Village map" aria-describedby="v-help v-keys">
   <div class="v-scene">${scene}</div>
   <div class="v-pan" aria-hidden="true"></div>
   <button class="v-marker v-pick" hidden></button>
   <button class="v-marker v-visit" hidden>${icon(MapPin)}</button>
   ${shelf?'':offers.map(home=>`<button class="v-marker v-price" data-offer="${home.id}" aria-label="${homeLabel(home)}" hidden>${icon(HousePlus)}−${home.cost}</button>`).join('')}
  </div>
  <div class="v-focus" aria-live="polite" hidden></div>
  <div class="v-tools" role="group" aria-label="Map controls">
   <button data-zoom="out" title="Zoom out" aria-label="Zoom out">${icon(Minus)}</button>
   <button data-zoom="in" title="Zoom in" aria-label="Zoom in">${icon(Plus)}</button>
   <button data-place="3">${icon(MapIcon)}Full map</button>
   <button data-motion aria-label="Pause animations">${icon(Pause)}</button>
  </div>
  ${shelf?`<div class="v-sales" aria-label="Build cottages" role="group">${offers.map(home=>`<button class="v-price" data-offer="${home.id}">${icon(HousePlus)}${home.id==='growerHome'?'Grower':'Baker'} · −${home.cost}</button>`).join('')}</div>`:''}
  <div class="v-guide">${icon(Hand)}<small id="v-help"></small></div>
  ${n>=1?`<button class="v-checklist" data-do="daily">${icon(BookOpen)} Daily quests <strong>${completed} of 3 done</strong>${icon(ArrowRight)}</button>`:''}
  <div class="v-totals"><span><b>${n}</b> ${n===1?'verse':'verses'} learned</span><span><b>${days}</b> practice ${days===1?'day':'days'}</span></div>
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
   <ol>${indexRows([...estates,...cottages,chapel],n)}</ol>
  </details>
  <details class="v-index"><summary>Scenic landmarks ${icon(ChevronDown)}</summary>
   <ol>${indexRows(scenic,n)}</ol>
  </details>
  <p class="v-note">${icon(Trees)}<span>${days>=100?'All groves earned!':'Grow new trees on your first 100 practice days. '+days+' of 100 days complete.'}</span></p>
 </div></div>`
}

const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
export function mountVillage(root,onHarvest,ready=0,openMenu){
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
  const hint=crowded()?'Tap a building to visit.':
   (ready?'Tap grapes to harvest.':'Tap vines for upgrades.')+(visits.length?' Tap buildings to visit.':'')
  if(help.textContent!==hint)help.textContent=hint
 }
 function harvestCue(amount){
  ready=amount
  const action=ready?'Harvest +'+ready:'Upgrades'
  pick.setAttribute('aria-label',ready?'Harvest '+ready+' fruit':'Open vineyard upgrades')
  pick.title=pick.getAttribute('aria-label')
  const extra=focus.querySelector('.v-harvest')
  if(extra)extra.textContent=action
  pick.innerHTML=icon(ready?Grape:Hammer)+'<span>'+action+'</span>'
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
 const cull=updateRegions(map)
 setMotion(root)
 let dragging=false,dropFocus=false
 // Pause only during continuous input. Zoom buttons update in one task
 // and do not need to stop and restart the animation clocks.
 function suspendMotion(){
  if(navigating.has(root))return
  navigating.add(root)
  setTimeline(root)
 }
 function resumeMotion(){
  navigating.delete(root)
  if(root.isConnected)setTimeline(root)
 }
 // Move cached layers under the fingers. Keep a margin for panning, but
 // never stretch the entire valley twentyfold to show a close-up.
 // Transform one HTML surface so a pinch needn't rescale the SVGs
 // individually. Keep the marker buttons in screen space.
 const scene=map.querySelector('.v-scene')
 const layers=[svg,map.querySelector('.residents')].filter(Boolean)
 let buffer,refineFrame,idlePaint
 function paint(area){
  cull(area)
  const box=[area.x,area.y,area.width,area.height].join(' ')
  for(const layer of layers)if(layer.getAttribute('viewBox')!==box)layer.setAttribute('viewBox',box)
 }
 // Keep the existing composite onscreen while a new input can interrupt.
 // Swap the transform and sharp vector view in the same frame.
 function sharpen(){
  refineFrame=idlePaint=undefined
  if(!map.isConnected||navigating.has(root))return
  buffer=null
  scene.style.removeProperty('transform')
  paint(view)
 }
 function renderView(settle=false){
  cancelAnimationFrame(refineFrame)
  if(idlePaint!==undefined){
   cancelIdleCallback(idlePaint)
   idlePaint=undefined
  }
  if(!dragging){
   map.removeAttribute('data-moving')
   if(settle&&buffer&&buffer.width!==view.width){
    refineFrame=requestAnimationFrame(()=>{
     refineFrame=requestAnimationFrame(()=>{
      if(window.requestIdleCallback&&window.cancelIdleCallback){
       idlePaint=requestIdleCallback(sharpen,{timeout:90})
      }else sharpen()
     })
    })
   }else sharpen()
   return
  }
  const {x,y,width,height}=view
  if(!buffer||width*4<buffer.width||x<buffer.x||y<buffer.y||
     x+width>buffer.x+buffer.width+.001||y+height>buffer.y+buffer.height+.001){
   // Reuse the ready full surface for the first pinch. Closer in, keep
   // one screen of extra terrain for panning and refresh before 4×.
   const w=width*4>=maxWidth?maxWidth:width*2,h=heightFor(w)
   buffer={
    x:clamp(x-(w-width)/2,bounds.x,bounds.x+maxWidth-w),
    y:clamp(y-(h-height)/2,bounds.y,bounds.y+maxHeight-h),
    width:w,height:h
   }
   paint(buffer)
  }
  scene.style.transform=`translate(${(buffer.x-x)*100/width}%,${(buffer.y-y)*100/height}%) scale(${buffer.width/width})`
 }
 // All inputs share the same boundary, including the initial reveal.
 function draw(x,y,w,height=heightFor(widthFor(w))){
  const width=widthFor(w)
  height=Math.min(height,maxHeight)
  x=clamp(x,bounds.x,bounds.x+maxWidth-width)
  y=clamp(y,bounds.y,bounds.y+maxHeight-height)
  if(width===maxWidth&&(showingTree||!focus.hidden)){
   if(dragging)dropFocus=true
   else unfocus()
  }
  if(view?.x===x&&view.y===y&&view.width===width&&view.height===height){
   if(!dragging)pins()
   return
  }
  const ratio=width/height
  if(!view||Math.abs(ratio-view.width/view.height)>1e-9){
   map.style.aspectRatio=width+'/'+height
   map.style.setProperty('--map-ratio',ratio)
  }
  view={x,y,width,height}
  renderView()
  map.toggleAttribute('data-overview',width===maxWidth)
  if(closer.disabled!==(width<=210))closer.disabled=width<=210
  if(farther.disabled!==(width>=maxWidth))farther.disabled=width>=maxWidth
  if(!dragging)pins()
 }
 function overview(){
  draw(bounds.x,bounds.y,maxWidth,maxHeight)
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
   draw(lerp('x'),lerp('y'),lerp('width'),lerp('height'))
   frame=requestAnimationFrame(tick)
  }
  draw(start.x,start.y,start.width,start.height)
  frame=requestAnimationFrame(tick)
 }
 function unfocus(){
  svg.querySelector('.v-chosen')?.classList.remove('v-chosen')
  showingTree=false
  svg.querySelector('.tree-pin')?.remove()
  focus.hidden=true
 }
 function focusVineyard(){
  cancelAnimationFrame(frame)
  unfocus()
  // Fit the whole opening scene, even in the wide late-game viewport.
  const home=growth(0)
  // Leave breathing room above the canopy as more land opens.
  const headroom=Math.min(24,home.y-bounds.y)
  const w=widthFor(Math.max(home.width,(home.height+headroom)*maxWidth/maxHeight))
  draw(home.x+(home.width-w)/2,home.y+(home.height-headroom-heightFor(w))/2,w)
 }
 root.addEventListener('focusvineyard',()=>{
  focusVineyard()
  map.focus({preventScroll:true})
  map.scrollIntoView({block:'center'})
 })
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
   collect.onclick=()=>ready?onHarvest():openMenu(key)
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
   focusVineyard()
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
 // Find moves the camera. A tap on the art or its Visit pin opens the
 // destination in place, preserving the user's zoom and pan on return.
 function enterPlot(id){
  const estate=estates.find(e=>e.id===id)
  if(!estate||estate.goal>n)return
  if(!root.dataset.ready.split(',').includes(id))return visitPlot(id)
  openMenu(id)
 }
 function enterSite(site){
  if(!site||site.goal>n)return
  const destination=estates.find(e=>e.artId===site.artId)
  if(destination)return enterPlot(destination.id)
  if(site===chapel||site.goal===5||[35,60,75].includes(site.artId))return openMenu('site'+site.goal)
  locate(site)
 }
 function locate(site){
  if(!site||site.goal>n)return
  const destination=estates.find(e=>e.artId===site.artId)
  if(destination)return visitPlot(destination.id)
  unfocus()
  const w=widthFor(Math.max(390,315*maxWidth/maxHeight))
  draw(site.x-w/2,site.y-80-heightFor(w)/2,w)
  svg.querySelector(`[data-site="${site.goal}"]`)?.classList.add('v-chosen')
  const action=site===chapel?`<button class="v-task" data-do="chapel">Pray ${icon(ArrowRight)}</button>`:
   site.goal===5?`<button class="v-task" data-do="daily-read">Read verse context ${icon(ArrowRight)}</button>`:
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
  if(b===visit&&marker)return enterSite(marker)
  if(place==='3'||direction){
   const scroll=map.getBoundingClientRect().top<0
   if(direction)zoom(direction==='in'?1/1.4:1.4)
   else{
    unfocus()
    overview()
   }
   if(scroll)map.scrollIntoView({block:'start'})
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
  else if(e.key==='Home')focusVineyard()
  else return
  e.preventDefault()
 })

 // Keep the valley point under the midpoint of the fingers as they move.
 // Rebase the gesture whenever the number of fingers changes.
 const pointers=new Map()
 let start,tapped,rect,moveFrame,dragged=false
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
  if(pointers.size)flushMove()
  else rect=map.getBoundingClientRect()
  dragged=pointers.size>0
  const button=e.target.closest('.v-marker')
  const target=button||map
  target.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,e)
  // The touch surface owns pan gestures when zoomed in. Hit-test the
  // artwork beneath it only on contact, never on each pointer move.
  const hit=e.target.matches('.v-pan')
   ?document.elementsFromPoint(e.clientX,e.clientY).find(el=>svg.contains(el))||map:e.target
  const site=hit.closest('[data-site]')?.dataset.site
  const plot=hit.closest('[data-estate]')?.dataset.estate
  const home=hit.closest('[data-preview],[data-upgrade$="Home"]')
  const id=home?.dataset.preview||home?.dataset.upgrade
  tapped=pointers.size!==1||button?null:id?'home:'+id:hit.closest('[data-checklist]')?'daily':
    plot?'plot:'+plot:site||(hit.closest('[data-vineyard]')?'plot:vineyard':nearbyRoof(e))
  start=gesture()
 })
 map.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return
  pointers.set(e.pointerId,e)
  if(!dragged){
   const p=gesture()
   if(Math.hypot(p.x-start.x,p.y-start.y)<.015)return
   dragged=true
   tapped=null
  }
  if(moveFrame!==undefined)return
  if(!dragging)suspendMotion()
  moveFrame=requestAnimationFrame(move)
 })
 function move(){
  moveFrame=undefined
  if(!dragging){
   dragging=true
   map.setAttribute('data-moving','')
   // Marker placement measures overlapping labels. Do it once at rest.
   pick.hidden=visit.hidden=true
   if(price)price.hidden=true
  }
  const p=gesture(),v=start.view
  const w=widthFor(v.width*start.distance/p.distance)
  const x=v.x+start.x*v.width-p.x*w,y=v.y+start.y*v.height-p.y*heightFor(w)
  // Closing details can resize the map, so keep geometry stable until lift.
  if(Math.hypot(p.x-start.x,p.y-start.y)>.18)dropFocus=true
  draw(x,y,w)
 }
 function flushMove(){
  if(moveFrame===undefined)return
  cancelAnimationFrame(moveFrame)
  move()
 }
 // SVG destinations are handled on pointerup. After the camera scrolls,
 // Android can retarget the synthetic click to a newly exposed button.
 // Cancel only that touch gesture, leaving HTML markers and keys alone.
 map.addEventListener('touchend',e=>{
  if(e.cancelable&&e.target.closest('.v-pan,svg.valley'))e.preventDefault()
 },{passive:false})
 function release(e){
  if(!pointers.has(e.pointerId))return
  flushMove()
  pointers.delete(e.pointerId)
  if(pointers.size)start=gesture()
  else if(dragging){
   dragging=false
   resumeMotion()
   renderView(true)
   if(dropFocus&&(showingTree||!focus.hidden))unfocus()
   dropFocus=false
   pins()
  }
  else if(tapped?.startsWith('plot:')&&e.type==='pointerup')enterPlot(tapped.slice(5))
  else if(tapped==='daily'&&e.type==='pointerup')root.querySelector('.v-checklist')?.click()
  else if(tapped?.startsWith('home:')&&e.type==='pointerup'){
   const id=tapped.slice(5)
   if(offers.some(home=>home.id===id))showOffer(id)
   else openMenu(id)
  }
  else if(tapped&&e.type==='pointerup')enterSite(landmarks.find(site=>site.goal===Number(tapped)))
  tapped=null
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(type,release)
 reveal()
}
