import './scholar.css'
import {starters} from './starters.js'
import {canonicalReference} from './references.js'
import {searchFor} from './search.js'
import counts from './counts.js'

const windowArt=`<svg aria-hidden="true" viewBox="0 0 90 62">
 <rect x="2" y="2" width="86" height="58" rx="10" fill="#d7c7ab"/>
 <rect x="8" y="7" width="74" height="49" rx="6" fill="#583e32"/>
 <path fill="#c8945c" d="M8 40h74v12H8z"/>
 <path fill="#f8dc93" d="M22 33q11-5 23 2q12-7 23-2l5 12q-12-2-28 3q-14-5-28-3z"/>
 <path fill="#fff6d8" d="M23 30q12-4 22 3q10-7 22-3l3 12q-12-2-25 4q-13-6-25-4z"/>
 <path stroke="#d7ac73" d="M45 33v12M27 34l12 2m12 0l12-2M26 38l13 2m12 0l13-2"/>
 <path fill="#ffd463" d="M45 24q-8-1 0-13q8 12 0 13"/>
 <g fill="#537859" stroke="#355039"><path class="shutter" d="M8 7h37v49H8zM18 7v49M29 7v49M8 46l37-30"/>
 <path class="shutter" style="transform-origin:right" d="M45 7h37v49H45zM58 7v49M70 7v49M45 16l37 30"/></g>
</svg>`

export function scholar({catalog,cards,current,esc,dialog,openContext}){
 const passages=new Map()
 for(const card of [...catalog,current,...starters,...cards]){
  const ref=card?.ref&&canonicalReference(card.ref)
  if(ref&&!passages.has(ref))passages.set(ref,{...card,ref,topic:card.topic||''})
 }
 const books=Object.keys(counts)
 const book=card=>card.ref.slice(0,card.ref.lastIndexOf(' '))
 const sorted=[...passages.values()].sort((a,b)=>books.indexOf(book(a))-books.indexOf(book(b))||a.ref.localeCompare(b.ref,'en',{numeric:true}))
 const options=values=>values.map(value=>`<option>${esc(value)}</option>`).join('')
 dialog('Scholar’s House',`<div class="scholar">
  <div class="study-intro">${windowArt}Choose a verse to explore its meaning and background.</div>
  <input type="search" placeholder="Reference, topic or words" aria-label="Search Scripture">
  <div class="study-selects">
   <select aria-label="Book"><option value="">All books</option>${options(books.filter(name=>sorted.some(card=>book(card)===name)))}</select>
   <select aria-label="Topic"><option value="">All topics</option>${options([...new Set(sorted.map(card=>card.topic).filter(Boolean))].sort())}</select>
  </div>
  <small role="status"></small><div class="study-list"></div>
 </div>`)
 const root=document.querySelector('.scholar')
 const [query,volume,topic]=root.querySelectorAll('input,select')
 const list=root.querySelector('.study-list')
 const active=current?.ref&&passages.get(canonicalReference(current.ref))
 let matches,shown
 function more(){
  list.querySelector('.study-more')?.remove()
  const page=matches.slice(shown,shown+16)
  for(const card of page){
   const button=document.createElement('button')
   button.innerHTML=`<strong>${esc(card.ref)}${card===active?' · Your passage':''}</strong><span>${esc(card.words)}</span>`
   button.addEventListener('click',()=>openContext(card))
   list.append(button)
  }
  shown+=page.length
  if(shown<matches.length){
   const next=document.createElement('button')
   next.className='study-more'
   next.textContent='Show more'
   next.onclick=()=>{const index=shown;more();list.children[index].focus()}
   list.append(next)
  }
 }
 function refresh(){
  const test=searchFor(query.value)
  matches=sorted.filter(card=>(!volume.value||book(card)===volume.value)&&(!topic.value||card.topic===topic.value)&&test(card))
  if(active&&matches.includes(active))matches.unshift(...matches.splice(matches.indexOf(active),1))
  root.querySelector('[role=status]').textContent=matches.length?`${matches.length} passage${matches.length===1?'':'s'}`:'No matches. Try another search or filter.'
  shown=0
  list.replaceChildren()
  list.scrollTop=0
  more()
 }
 root.addEventListener('input',refresh)
 refresh()
}
