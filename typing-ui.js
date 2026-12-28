import {tokenize} from './gaps.js'
import {compareWords,matchesAnswer} from './typing.js'
import './typing.css'

// Only the preference persists. Drafts belong to a single turn.
export function typingPractice(path,owner,escape,temporary=()=>false){
 const drafts=new Map(),preferences=new Map()
 const key=()=> 'abide-typing:'+path+':'+(owner()||'guest')
 function enabled(){
  const id=key()
  if(!preferences.has(id)){
   if(temporary())return false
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
  if(temporary())return true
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
 // Keep each entry anchored to its own blank, even for repeated words.
 function filledVerse(words,blanks){
  const entries=new Map(blanks.map(({index})=>[index,(drafts.get(String(index))||'').trim()]))
  if(!Array.from(entries.values()).some(Boolean))return
  let correct='',answer='',match=true,end=0
  for(const [i,token] of tokenize(words).entries()){
   const {value,before}=token
   end=token.end
   const part=entries.has(i)?compareWords(value,entries.get(i),escape):null
   if(part&&!part.match)match=false
   correct+=escape(before)+(part?.correct??escape(value))
   answer+=escape(before)+(part?.answer??escape(value))
  }
  const tail=escape(words.slice(end))
  return {correct:correct+tail,answer:answer+tail,match}
 }
 function feedback(card,blanks,assisted,identify,partial){
  const input=(drafts.get('full')||'').trim()
  const reference=partial||identify
  let result
  if(assisted)result=filledVerse(card.words,blanks)
  else if(input){
   const expected=partial||(identify?card.ref:card.words)
   const numberOnly=partial&&!/\p{L}/u.test(input)
   const prefix=numberOnly?partial.split(':')[0]+':':''
   result=compareWords(expected,prefix+input,escape)
   if(numberOnly)result.match=matchesAnswer(input,partial.split(':')[1])
  }
  if(!result)return {}
  const {match,correct,answer}=result
  const changed=correct.includes('<mark')||answer.includes('<mark')
  const status=match?(changed?'Close! Check the spelling.':'Looks right!'):
   reference?'Check the reference':'Compare the highlighted words'
  const html=`<div class="typed-result ${match?'match':''}" role="status">${status}<details ${changed||!match?'open':''}><summary>Your answer</summary><div class="typed-answer">${answer}</div></details></div>`
  return {html,ref:reference?correct:undefined,words:reference?undefined:correct}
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
