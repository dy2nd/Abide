import {matchesAnswer} from './typing.js'
import './typing.css'

// Only the preference persists. Drafts belong to a single turn.
export function typingPractice(path,owner,escape){
 const drafts=new Map(),preferences=new Map()
 const key=()=> 'abide-typing:'+path+':'+(owner()||'guest')
 function enabled(){
  const id=key()
  if(!preferences.has(id)){
   try{preferences.set(id,localStorage.getItem(id)==='on')}catch{return false}
  }
  return preferences.get(id)
 }
 function settings(){
  return `<label class="option typing-setting"><span>Typing mode<small>Type missing words, full verses and references.</small></span>
   <input type="checkbox" role="switch" aria-label="Typing mode" id="typing-mode" ${enabled()?'checked':''}></label>`
 }
 function toggle(on){
  preferences.set(key(),on)
  drafts.clear()
  try{localStorage.setItem(key(),on?'on':'off');return true}catch{return false}
 }
 const attrs='autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"'
 function gap(index,number){
  const value=drafts.get(String(index))||''
  return `<input class="typed-gap" data-answer="${index}" aria-label="Missing word ${number}" value="${escape(value)}" maxlength="80" enterkeyhint="next" ${attrs}>`
 }
 function numberField(range){
  return `<input class="typed-number" data-answer="full" aria-label="${range?'Verse range':'Verse number'}" inputmode="${range?'text':'numeric'}" placeholder="${range?'___–___':'___'}" maxlength="60" enterkeyhint="done" value="${escape(drafts.get('full')||'')}" ${attrs}>`
 }
 function field(reference){
  const label=reference?'Book, chapter and verse':'Type the verse'
  return `<textarea class="typed-full" data-answer="full" ${attrs} rows="${reference?1:4}" maxlength="${reference?120:16000}" aria-label="${label}" placeholder="${label}" enterkeyhint="done">${escape(drafts.get('full')||'')}</textarea>`
 }
 function feedback(expected,blanks,reference){
  if(!expected&&!blanks.length)return ''
  const supplied=expected?[drafts.get('full')||'']:blanks.map(b=>drafts.get(String(b.index))||'')
  if(!supplied.some(v=>v.trim()))return ''
  const correct=expected?(matchesAnswer(supplied[0],expected)||matchesAnswer(supplied[0],reference)):blanks.every((b,i)=>matchesAnswer(supplied[i],b.value))
  const answer=supplied.map(v=>escape(v.trim()||'___')).join(' · ')
  return `<div class="typed-result ${correct?'match':''}" role="status">${correct?'Looks right!':reference?'Check the verse number':'Check your wording'}<details><summary>Your answer</summary>${answer}</details></div>`
 }
 function bind(card){
  const fields=Array.from(card.querySelectorAll('[data-answer]'))
  fields.forEach((el,i)=>{
   const full=el.dataset.answer==='full'
   function update(){
    drafts.set(el.dataset.answer,el.value)
    if(!full)el.style.width=Math.min(24,Math.max(6,el.value.length+2))+'ch'
   }
   update()
   const next=()=>fields[i+1]||card.querySelector('[data-do=flip]')
   el.oninput=e=>{
    if(!full&&!e.isComposing&&/\s$/.test(el.value)&&el.value.trim()){
     el.value=el.value.trim()
     next().focus()
    }
    update()
   }
   el.onkeydown=e=>{
    if(e.isComposing)return
    if(e.key==='Enter'){
     e.preventDefault()
     if(fields[i+1])next().focus()
     else next().click()
    }else if(!full&&i&&e.key==='Backspace'&&!el.value){
     e.preventDefault()
     fields[i-1].focus()
    }
   }
  })
 }
 return {enabled,settings,toggle,gap,field,numberField,feedback,bind,reset:()=>drafts.clear()}
}
