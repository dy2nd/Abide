import {clothes,garment} from './wardrobe.js'
import {ownsEstate,balance,allowedEstate} from './fruit.js'
import {memories} from './memories.js'
import {guideLamb} from './village-life.js'
import './hut.css'

function portrait(id){
 return '<svg aria-hidden="true" viewBox="-55 -86 108 93" data-scarf="'+id+'">'+guideLamb(false)+'</svg>'
}
export function hut(state){
 const count=memories(state).length
 return `<div class="hut-choices">
 <button class="hut-book" data-do="album">
  <span><strong>Pip’s<br>scrapbook</strong><small>${count===1?'1 memory':count+' memories'}</small>
  <b>Open album →</b></span>
  <span class="hut-print" aria-hidden="true">${portrait(state.scarf||'plain')}</span>
 </button>
 <button class="hut-rack" data-do="wardrobe">
 <svg width="42" height="42" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#f9ebd6"/><path d="M20 16a4 4 0 1 1 5 4q-1 0-1 3L9 32q-1 2 2 2h26q3 0 2-2L24 23" fill="none" stroke="#976134" stroke-width="2.3" stroke-linecap="round"/><path d="M18 26l13-1-2 13-12-1z" fill="#c35636" stroke="#91422b"/><path d="M18 32l11 1m-11 1 11 1" stroke="#fad274"/></svg>
 <span><strong>Wardrobe</strong><small>${garment(state.scarf)?.name||'Choose a look for Pip'}</small></span><b aria-hidden="true">›</b></button></div>`
}

export function wardrobe(state){
 return `<div class="outfits">
 <div class="closet-top"><button data-do="place:pip">← Pip’s Hut</button><b>${balance(state)} fruit</b></div>
 <div class="closet-items">${clothes.map(({id,name,cost})=>{
  const owned=ownsEstate(state,id),active=state.scarf===id
  return `<button data-do="${owned?'scarf':'place'}:${id}" ${active?'disabled':''}>
   ${portrait(id)}<strong>${name}</strong><small>${active?'✓ Wearing':owned?'Wear':cost+' fruit'}</small></button>`
 }).join('')}</div>
 ${state.scarf?'<button class="option" data-do="scarf:plain">Take off '+garment(state.scarf).name.toLowerCase()+'</button>':''}</div>`
}

export function fitting(state,item){
 const amount=balance(state),need=item.cost+2-amount
 const available=allowedEstate(state,item.id)&&need<=0
 return `<div class="fitting">${portrait(item.id)}
 <p>${amount} fruit available · Cost −${item.cost} fruit</p>
 ${need>0?'<small>Earn '+need+' more fruit to keep 2 for a verse.</small>':''}
 <button class="primary" data-do="construct:${item.id}" ${available?'':'disabled'}>Buy &amp; wear · −${item.cost} fruit</button>
 <button class="option" data-do="wardrobe">Back to wardrobe</button></div>`
}
