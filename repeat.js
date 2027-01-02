import {BookHeart,ArrowRight,createElement} from 'lucide'
import {compareWords} from './typing.js'
import './repeat.css'

const icon=node=>createElement(node,{'aria-hidden':'true'}).outerHTML
const attrs='autocomplete="off" spellcheck="false" autocorrect="off" autocapitalize="off"'

export function repeatCard(typed){
 return `<section class="repeat-card" aria-labelledby="repeat-title">
  <div class="repeat-emblem">${icon(BookHeart)}</div>
  <h2 id="repeat-title" tabindex="-1" aria-describedby="repeat-prompt">One more time</h2>
  <div class="repeat-attempt">
   <p id="repeat-prompt">${typed?'Try the reference and the whole verse from memory.':'Say the book, chapter and verse number. Then recite the whole verse from memory.'}</p>
   ${typed?`<input ${attrs} aria-label="Book, chapter and verse" placeholder="Book, chapter and verse" maxlength="120" enterkeyhint="next">
   <textarea ${attrs} aria-label="Verse" placeholder="Type the verse" rows="3" maxlength="16000"></textarea>`:''}
  </div>
  <div id="repeat-answer" hidden></div>
  <div class="repeat-actions">
   <button data-repeat-show aria-expanded="false" aria-controls="repeat-answer">Show answer</button>
   <button data-repeat-next>Continue ${icon(ArrowRight)}</button>
  </div>
 </section>`
}

// A private, ungraded attempt. Only the explicit reveal puts the answer on screen.
export function bindRepeat(card,esc,done){
 const root=document.querySelector('.repeat-card')
 const attempt=root.querySelector('.repeat-attempt')
 const answer=root.querySelector('#repeat-answer')
 const toggle=root.querySelector('[data-repeat-show]')
 const ref=root.querySelector('input'),words=root.querySelector('textarea')
 if(ref)ref.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();words.focus()}
 }
 function focus(node){
  node.focus({preventScroll:true})
  root.scrollIntoView({block:root.offsetHeight>innerHeight-96?'start':'nearest'})
 }
 function compare(text,field){
  const typed=field?.value.trim()
  return typed?compareWords(text,typed,esc):{correct:esc(text)}
 }
 toggle.onclick=()=>{
  const reveal=answer.hidden
  attempt.hidden=reveal
  answer.hidden=!reveal
  toggle.setAttribute('aria-expanded',String(reveal))
  toggle.textContent=reveal?'Hide answer':'Show answer'
  if(!reveal){
   answer.replaceChildren()
   focus(root.querySelector('h2'))
   return
  }
  const reference=compare(card.ref,ref),verse=compare(card.words,words)
  const mine=[reference.answer,verse.answer].filter(Boolean).join('<br>')
  answer.innerHTML=`<h3 tabindex="-1" aria-describedby="repeat-words">${reference.correct}</h3>
   <p id="repeat-words">${verse.correct}</p>
   ${mine.includes('<mark')?`<div class="repeat-mine"><b>Your answer</b><p>${mine}</p></div>`:''}`
  focus(answer.querySelector('h3'))
 }
 root.querySelector('[data-repeat-next]').onclick=done
 focus(root.querySelector('h2'))
}
