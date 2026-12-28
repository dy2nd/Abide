import './scrapbook.css'
import {widgetSVG} from './village.js'
import {albumKeys} from './album.js'

const pages={
 start:['The first vines','I saved a picture of the little vineyard where you began.'],
 first:['Your first verse','You learned a whole verse by heart. That’s where the growing started!'],
 home:['The first home','I love how that little roof peeks out beside the vines.'],
 v10:['10 verses by heart','Ten verses! Which one comes to mind first?'],
 v25:['25 verses by heart','Look how far the paths reach from your first row of vines.'],
 v50:['50 verses by heart','I wonder which of your fifty verses you’ll share with a friend.'],
 v100:['100 verses by heart','A hundred verses, learned one at a time. I’m glad I got to watch.'],
 v250:['250 verses by heart','Even with the whole valley in view, I still love our first vines best.'],
 streak:['Your longest streak','You kept coming back. I saved this view to remember those days.']
}

export function scrapbook(state,dialog){
 const keys=albumKeys.filter(key=>state.album?.[key])
 if(!keys.length)return dialog('Pip’s scrapbook','<p>Your first vineyard photo will appear here.</p>')
 dialog('Pip’s scrapbook',`<div class="pip-album">
  <figure><div class="pip-photo"></div>
   <figcaption aria-live="polite" aria-atomic="true"><strong></strong><small></small></figcaption>
  </figure>
  <p></p>
  <div class="album-turn"><button>← Previous</button><span></span><button>Next →</button></div>
 </div>`)
 const root=document.querySelector('.pip-album')
 const [back,next]=root.querySelectorAll('button')
 let index=0
 function show(i){
  if(i<0||i>=keys.length)return
  index=i
  const key=keys[i]
  const {n,days,flags,date,best,recreated}=state.album[key]
  const [caption,note]=pages[key]
  const title=key==='streak'?caption+' · '+best+(best===1?' day':' days'):caption
  const stamp=date?new Date(date+'T12:00:00').toLocaleDateString(undefined,{dateStyle:'medium'}):''
  root.querySelector('strong').textContent=title
  root.querySelector('small').textContent=[stamp,recreated?'Recreated':''].filter(Boolean).join(' · ')
  root.querySelector('p').textContent='“'+note+'” — Pip'
  root.querySelector('.album-turn span').textContent=(i+1)+' / '+keys.length
  back.disabled=i===0
  next.disabled=i===keys.length-1
  // Isolate SVG IDs from the live map. Keep only one rendered photo in memory.
  const photo=new Image()
  photo.alt='Your vineyard at '+n+(n===1?' memorized verse':' memorized verses')
  photo.draggable=false
  const url=URL.createObjectURL(new Blob([widgetSVG(n,days,'square',flags)],{type:'image/svg+xml'}))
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
