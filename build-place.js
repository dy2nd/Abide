import {buildingHelp} from './building-help.js'
import {stoneSample} from './masonry.js'
import {animalSite} from './animal-sites.js'
import {silhouette} from './paid-trees.js'
import {carvedTrellis,shadedArbor} from './estate-vines.js'
import {estateItems,ownsEstate,allowedEstate,balance} from './fruit.js'
import {littleSite} from './estate-art.js'
import {landmarks} from './village.js'
import {property} from './village-properties.js'
import './build-place.css'

const lookup=id=>estateItems.find(item=>item.id===id)
const benefits={
 trees:'Plant olive, fig and cypress trees wherever planting spots are open.',
 library:'Choose which themes you see more often, less often or never in recommendations.',
 nursery:'Keep verses for later without adding them to today’s practice.',
 school:'Choose your group size, typing preference and extra clues.',
 sheep:'Welcome sheep to the pasture beside Pip’s hut.',
 forge:'Revisit the verses you’ve found hardest lately.',
 treasury:'Follow your fruit balance and save toward a property.',
 coop:'Add a little flock beside the farm.',
 scriptorium:'Browse your memorized verses and see when each review is due.',
 tower:'Explore your progress by weekday, topic and book.',
 market:'Open the vineyard shop from the trading lane.',
 press:'Practice neighboring verses together in order.',
 bell:'Visit the reminder controls on supported devices.',
 mason:'Improve your paths, bridge and village walls.',
 fishing:'Visit the shore and explore a fishing passage.',
 gate:'Name your vineyard and share a read-only view.',
 hall:'Revisit achievements and open Pip’s scrapbook.',
 trellis:'Frame the central vines with carved timber.',
 arbor:'Add a shady shelter among the grapes.',
 chicks:'Expand the run and welcome chicks.',lambs:'Build a shelter for the new lambs.',
 dock:'Add a timber dock and a fishing boat.',paths:'Lay stone along the village lanes.',
 bridge:'Upgrade both bridges. The first comes into view at 30 verses and is fully visible at 40.',walls:'Extend the walls on both sides of the gate.'
}

function status(state,item){
 const {id,goal,cost,parent,plot}=item
 const owned=ownsEstate(state,id)
 const need=goal-state.mastered.length
 const short=cost+2-balance(state)
 const reasons=[]
 if(!owned){
  if(need>0)reasons.push('Learn '+need+' more '+(need===1?'verse':'verses'))
  if(parent&&lookup(parent)?.cost&&!ownsEstate(state,parent))reasons.push('Build '+lookup(parent).name+' first')
  if(id==='walls'&&!ownsEstate(state,'gate'))reasons.push('Build Village Gate first')
  if(plot!==undefined&&estateItems.some(t=>t.plot===plot&&ownsEstate(state,t.id)))reasons.push('This spot already has a tree')
  if(short>0)reasons.push('Need '+short+' more fruit')
 }
 const canBuy=allowedEstate(state,id)&&short<=0
 return {owned,canBuy,reason:owned?'Owned':reasons.join(' • ')||(canBuy?'Available':'Unavailable')}
}

const shopGroups=[
 ['Study & practice',['library','nursery','school','forge','scriptorium','press']],
 ['Village life',['treasury','tower','market','bell','gate','hall']],
 ['Animals & fishing',['sheep','lambs','coop','chicks','fishing','dock']],
 ['Scenery',['trees','trellis','arbor','mason','paths','bridge','walls']]
]
export function shopHTML(state,ready){
 const sections=shopGroups.map(([label,ids])=>{
  const offers=ids.filter(id=>ready.has(id)).map(lookup)
  if(!offers.length)return ''
  const rows=offers.map(item=>{
   const {owned,canBuy,reason}=status(state,item)
   return `<button class="property-row ${owned?'owned':canBuy?'':'waiting'}" data-do="place:${item.id}">
    <span>${owned?'<span aria-label="Owned">✓ </span>':''}${item.name}<small>${buildingHelp[item.id]?.[1]||benefits[item.id]}</small>${owned||canBuy?'':'<small>'+reason+'</small>'}</span><strong>${owned?'View':'−'+item.cost+' fruit'}</strong></button>`
  })
  return `<details name="shop-group"><summary>${label}</summary>${rows.join('')}</details>`
 }).join('')
 return `<section class="estate-shop"><p>Balance <b>${balance(state)} fruit</b></p>
 ${sections||'<p>More places will open as your vineyard grows.</p>'}</section>`
}

// Namespace gradients in miniatures so they do not shadow the map below.
function scene(item,count){
 const site=item.parent?lookup(item.parent):item
 const mature=landmarks.find(l=>l.artId===site.artId&&l.goal<=count)
 const svg=mature?`<g transform="scale(.52)">${property(site.artId)}</g>`:littleSite({...site,x:0,y:0},true)
 return svg.replaceAll('hut-','preview-hut-').replaceAll('data-estate=', 'data-preview-place=')
}
function visual(item,count){
 if(item.parent==='mason')return stoneSample(item.id).replaceAll('mason-paving','preview-'+item.id)
 if(['sheep','fishing','coop'].includes(item.parent||item.id))return animalSite(item.parent||item.id,!!item.parent,false)
 if(item.species)return silhouette(item.species,item.plot)
 if(item.id==='arbor')return '<g transform="scale(.52)">'+shadedArbor()+property(12)+'</g>'
 if(item.id==='trellis')return '<g transform="translate(0 -20) scale(.81)">'+carvedTrellis()+'</g>'
 return scene(item,count)
}
function preview(item,count){
 return `<svg class="place-image" viewBox="-115 -107 230 130" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
 <rect x="-115" y="-107" width="230" height="130" fill="#ffe2ae"/><circle r="22" cx="66" cy="-72" fill="#fff7d2"/>
 <path d="M-115-53Q-55-97 30-50T115-54V23H-115Z" fill="#b2b35c"/>
 <path d="M-115-26Q-30-11 115-47V23H-115Z" fill="#9eb44d"/>
 <path d="M0-8Q2 11 32 23H-9Q-20 6-8-10" fill="#efd091"/>
 <use href="#land-cypress" transform="translate(-69 1) scale(.65)"/><use href="#land-flowers" x="49" y="8"/>
 <g class="finished-art">${visual(item,count)}</g></svg>`
}

export function placeHTML(state,id){
 const item=lookup(id)
 if(!item)return ''
 const {owned,canBuy,reason}=status(state,item)
 const left=balance(state)-item.cost
 const verb=item.species?'Plant':item.parent?'Buy':'Build'
 return `<section class="estate-sheet">
 <p class="shop-purpose">${buildingHelp[id]?.[1]||benefits[id]||'Plant this tree permanently in the selected spot.'}</p>
 ${preview(item,state.mastered.length)}
 ${owned?'<strong>Already owned</strong>':`<div class="estate-price"><span>Cost <b>−${item.cost} fruit</b></span>
 <span>${left>=0?'After purchase':'Balance'} <b>${left>=0?left:balance(state)} fruit</b></span></div>
 <small id="estate-why">${canBuy?'':reason+'. '}We keep 2 fruit for a new passage.</small>
 <button class="primary" data-do="construct:${id}" aria-describedby="estate-why" ${canBuy?'':'disabled'}>${verb} for ${item.cost} fruit</button>`}
 <button class="option" data-do="close">${owned?'Close':'Cancel'}</button></section>`
}

export function reveal(root,ids,onDismiss){
 const view=root?.querySelector('.v-map')
 if(!view)return
 const items=[...new Set(ids)].map(lookup).filter(Boolean)
 if(!items.length)return
 const panel=document.createElement('section')
 panel.className='estate-reveal'
 panel.setAttribute('aria-label','New in your village')
 const count=Number(root.dataset.level)
 function show(){
  const item=items[0]
  const purpose=buildingHelp[item.id]?.[1]||benefits[item.id]||'Planted in your village.'
  panel.innerHTML=`<div class="estate-build">${preview(item,count)}
   <svg class="frame" aria-hidden="true" viewBox="-115 -107 230 130" fill="none" stroke-linecap="round">
   <path d="M-40-3H42" stroke="#a38868" stroke-width="10"/>
   <path d="M-34-5V-45L0-72L34-45V-5M-34-45H34M0-72V-5" stroke="#994d29" stroke-width="5"/></svg></div>
   <div id="estate-caption" role="status"><strong>${item.name}</strong><small>${purpose}</small></div>
   <button type="button" aria-describedby="estate-caption">${items.length>1?'Next':'Got it'}</button>`
  if(view.querySelector('.valley')?.animationsPaused?.())panel.classList.add('still')
  else animateReveal(panel,item)
  panel.querySelector('button').focus({preventScroll:true})
  panel.scrollIntoView({block:'nearest'})
 }
 panel.dismiss=()=>{
  if(!panel.isConnected)return
  if(panel.contains(document.activeElement))view.focus({preventScroll:true})
  panel.remove()
  onDismiss?.()
 }
 panel.onclick=event=>{
  event.stopPropagation()
  if(items.length===1)return panel.dismiss()
  items.shift()
  onDismiss?.(items.map(item=>item.id))
  show()
 }
 view.before(panel)
 show()
}

function animateReveal(panel,item){
 const drawing=panel.querySelector('.place-image')
 const subject=drawing.querySelector('.finished-art')
 subject.classList.add('finished')
 const flourish=document.createElementNS('http://www.w3.org/2000/svg','g')
 const symbols={
  cottage:'M-10 0L-3 7L10 -8',well:'M0 -11Q-17 11 0 11Q17 11 0 -11',
  scholar:'M-12 -7Q-4 -9 0 -5Q4 -9 12 -7V7Q4 5 0 9Q-4 5 -12 7ZM0 -5V9',
  pip:'M-10 -2Q-16 -9 -5 -6Q0 -16 5 -6Q16 -9 10 -2Q15 9 5 6Q0 16 -5 6Q-15 9 -10 -2',
  trees:'M-10 8Q-14 -8 11 -10Q8 14 -10 8L5 -5',
  forge:'M-10 -4L-4 -10L6 0L1 5ZM-2 -1L-11 9',
  fishing:'M-8 0Q0 -10 10 0Q0 10 -8 0L-14 -5V5Z',
  bell:'M-10 5Q-6 3 -6 -4A6 6 0 0 1 6 -4Q6 3 10 5ZM-2 8H2',
 }
 const glyph=symbols[item.id]||'M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z'
 const x=25+estateItems.indexOf(item)%4*9
 flourish.innerHTML=`<path transform="translate(${x} -84)" d="${glyph}" stroke="#8c4a25" stroke-width="2.6"/>`
 flourish.setAttribute('fill','#fff9d4')
 flourish.classList.add('flourish')
 drawing.append(flourish)
}
