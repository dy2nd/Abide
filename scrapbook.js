import './scrapbook.css'
import {albumSVG} from './village.js'
import {memories} from './memories.js'

export function scrapbook(state,dialog){
 const pages=memories(state)
 if(!pages.length)return dialog('Pip’s scrapbook','<p>Your first vineyard photo will appear here.</p>')
 dialog('Pip’s scrapbook',`<div class="pip-album">
  <figure><div class="pip-photo"></div>
   <figcaption aria-live="polite" aria-atomic="true"><strong></strong><b></b><small></small></figcaption>
  </figure>
  <p></p>
  <div class="album-turn"><button>← Previous</button><span></span><button>Next →</button></div>
 </div>`)
 const root=document.querySelector('.pip-album')
 const [back,next]=root.querySelectorAll('button')
 let index=0
 function show(i){
  if(i<0||i>=pages.length)return
  index=i
  const {photo:snapshot,frame,title,detail,note,key}=pages[i]
  const {date,recreated}=snapshot
  root.dataset.memory=key
  const stamp=date?new Date(date+'T12:00:00').toLocaleDateString(undefined,{dateStyle:'medium'}):''
  root.querySelector('strong').textContent=title
  root.querySelector('figcaption b').textContent=detail||''
  root.querySelector('small').textContent=[stamp,recreated?'From your history':''].filter(Boolean).join(' · ')
  root.querySelector('p').textContent='“'+note+'” — Pip'
  root.querySelector('.album-turn span').textContent=(i+1)+' / '+pages.length
  back.disabled=i===0
  next.disabled=i===pages.length-1
  // Isolate SVG IDs from the live map. Keep only one rendered photo in memory.
  const photo=new Image()
  photo.alt=title+(detail?' · '+detail:'')
  photo.draggable=false
  const url=URL.createObjectURL(new Blob([albumSVG(snapshot,frame)],{type:'image/svg+xml'}))
  photo.onload=photo.onerror=()=>URL.revokeObjectURL(url)
  photo.src=url
  root.querySelector('.pip-photo').replaceChildren(photo)
 }
 back.onclick=()=>show(index-1)
 next.onclick=()=>show(index+1)
 const paper=root.querySelector('figure')
 paper.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  paper.setPointerCapture(e.pointerId)
  paper.onpointerup=end=>{
   if(end.pointerId!==e.pointerId)return
   const dx=end.clientX-e.clientX
   if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(end.clientY-e.clientY)*1.5)show(index+(dx<0?1:-1))
  }
 }
 root.onkeydown=e=>{
  if(e.key==='ArrowLeft')show(index-1)
  if(e.key==='ArrowRight')show(index+1)
 }
 show(0)
}
