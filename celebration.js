import {visitLink,parseVisit,sanitizeName} from './visit.js'
import {growth,widgetSVG,landmarks} from './village.js'
import {estates} from './estates.js'
import {ownsEstate} from './fruit.js'
import './celebration.css'

export function hall(state,dialog){
 const first=state.album?.first
 const stamp=first?.date?new Date(first.date).toLocaleDateString('en',{dateStyle:'medium',timeZone:'UTC'}):''
 const n=state.mastered.length
 const stage=landmarks.filter(place=>place.goal<=n).length
 const built=estates.filter(place=>ownsEstate(state,place.id)).length
 const days=new Set(state.days).size
 const honors=[
  [first?.estimated?'First verse on record':'First verse by heart',[first?.ref,stamp].filter(Boolean).join(' · ')||(n?'Achieved':'Still ahead')],
  ['Verses learned',n],['Practice days',days],
  ['Best streak',(state.album?.streak?.best||0)+' days'],
  ['Village expansions',stage+' of '+landmarks.length],
  ['Places opened',built+' of '+estates.length]
 ]
 dialog('Great Hall',`<div class="hall-honors">
  <h3>Milestones</h3>
  <dl>${honors.map(([title,value])=>`<div><dt>${title}</dt><dd>${value}</dd></div>`).join('')}</dl>
  <button data-do="album" class="primary">Open Pip’s scrapbook</button>
 </div>`)
}

// Show exactly the scene contained in the link, including the outer edges.
// Neither the visitor nor the preview requests a live session.
function picture({n,days,flags}){
 const {x,y,width,height}=growth(n)
 const still=widgetSVG(n,days,'square',flags)
  .replace(/viewBox="[^"]+"/,`viewBox="${x} ${y} ${width} ${height}"`)
  .replace('width="600" height="600"',`width="${width}" height="${height}"`)
  .replace(/aria-label="[^"]+"/g,'')
 const image=new Image()
 image.alt='A still view of the vineyard and its village'
 const url=URL.createObjectURL(new Blob([still],{type:'image/svg+xml'}))
 image.onload=image.onerror=()=>URL.revokeObjectURL(url)
 image.src=url
 return image
}

export function gate(state,dialog,save){
 dialog('Village Gate',`<div class="gate-share">
  <label>Vineyard name<input maxlength="28" placeholder="Name your vineyard" required></label>
  <button class="option gate-preview">Save name &amp; preview</button>
  <small role="status"></small>
  <div class="gate-frame" hidden>
   <h3></h3><div class="gate-photo"></div>
   <p>Anyone with the link can see this snapshot. It stays the same as your vineyard grows. Your verses and account stay private.</p>
   <button class="primary gate-copy">Copy visit link</button>
   <input aria-label="Visit link" readonly hidden>
  </div>
 </div>`)
 const root=document.querySelector('.gate-share')
 const input=root.querySelector('input')
 const status=root.querySelector('[role=status]')
 const frame=root.querySelector('.gate-frame')
 const fallback=frame.querySelector('input')
 input.value=state.vineyardName||''
 input.oninput=()=>{status.textContent='';frame.hidden=true}
 root.querySelector('.gate-preview').onclick=()=>{
  const name=sanitizeName(input.value)
  if(!name){status.textContent='Enter a vineyard name first.';input.focus();return}
  const link=visitLink(state,name)
  const scene=link&&parseVisit(new URL(link).hash)
  if(!scene){status.textContent='Couldn’t prepare this snapshot.';return}
  if(!save(name)){status.textContent='Couldn’t save this name. Please try again.';return}
  input.value=name
  status.textContent=''
  frame.hidden=false
  fallback.hidden=true
  frame.querySelector('h3').textContent=scene.name
  frame.querySelector('.gate-photo').replaceChildren(picture(scene))
  const copy=frame.querySelector('.gate-copy')
  copy.textContent='Copy visit link'
  copy.onclick=async()=>{
   try{
    await navigator.clipboard.writeText(link)
    copy.textContent='Visit link copied'
   }catch{
    fallback.value=link
    fallback.hidden=false
    fallback.focus()
    fallback.select()
   }
  }
 }
}
export function visitor(snapshot){
 const main=document.createElement('main')
 main.className='visit-still'
 const title=document.createElement('h1')
 title.textContent=snapshot?.name||'This visit link is unavailable'
 main.append(title)
 if(snapshot)main.append(picture(snapshot))
 const note=document.createElement('p')
 note.textContent=snapshot?'A snapshot of a vineyard grown by learning Scripture in Abide.':'Ask the owner for a new link.'
 const app=document.createElement('a')
 app.href='https://dy2nd.github.io/Abide/'
 app.className='primary'
 app.textContent='Open Abide'
 main.append(note,app)
 document.body.replaceChildren(main)
}
