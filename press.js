import {combine,adjacent} from './passages.js'
import './press.css'

// Rehearsal is local to this dialog. Only an explicit Add in the empty
// state goes through the ordinary purchase and queue checks.
export function press(state,catalog,dialog,esc,passage){
 const choices=combine(state,catalog)
 if(!choices.length){
  const suggestion=adjacent(state,catalog)
  return dialog('Grape Press',`<div id="results" class="press-empty">
   <p>Learn two neighboring verses to practice them together.</p>
   ${suggestion?'<h3>A neighboring verse</h3>'+passage(suggestion):'<button class="primary" data-do="more">Discover verses</button>'}
  </div>`)
 }
 dialog('Grape Press',`<div class="press-rehearsal">
  ${choices.length>1?`<label>Choose a passage<select>${choices.map((item,i)=>`<option value="${i}">${esc(item.ref)}</option>`).join('')}</select></label>`:''}
  <div class="press-sheet">
   <small>NIV · Extra practice</small>
   <h3 tabindex="-1"></h3>
   <div class="press-words" aria-live="polite"></div>
  </div>
  <button class="primary"></button>
  <small>This won’t change your reviews or earn more fruit.</small>
 </div>`)
 const root=document.querySelector('.press-rehearsal')
 const button=root.querySelector('button')
 const select=root.querySelector('select')
 const title=root.querySelector('h3')
 const text=root.querySelector('.press-words')
 function draw(hidden,focus){
  const passage=choices[Number(select?.value||0)]
  title.textContent=passage.ref
  text.textContent=hidden?'Recite the whole passage from memory.':passage.words
  text.classList.toggle('press-prompt',hidden)
  button.textContent=hidden?'Reveal passage':'Hide words and practice'
  button.onclick=()=>draw(!hidden,true)
  if(focus)title.focus()
 }
 if(select)select.onchange=()=>draw(false,false)
 draw(false,false)
}
