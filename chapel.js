import {canonicalReference,normalize} from './references.js'
import {property} from './village-properties.js'
import './chapel.css'

// Original prayer starters, kept separate from Scripture. Saved wording always wins.
const readings=new Map([
 ['John 15:5',['Abiding','Jesus, I keep trying to do this on my own. Help me stay close to you today.','Where do you need his help today?']],
 ['Matthew 11:28',['Rest','Jesus, you know what I’ve been carrying. I bring it to you now.','Name one burden you want to lay down.']],
 ['Philippians 4:6',['Worry','Father, thank you for listening even when my thoughts are racing.','Tell God what worries you, then name one thing you’re thankful for.']],
 ['Psalm 23:1',['Trust','Lord, thank you for watching over me like a shepherd. I need your care today.','Where do you need guidance?']],
 ['Romans 15:13',['Hope','God of hope, fill me with your peace as I trust you.','Who else needs hope today? Pray for them by name.']],
 ['Colossians 3:13',['Forgiveness','Lord, you know where I still hurt. Help me take a step toward forgiveness.','What do you want to tell God about that hurt?']],
 ['James 1:5',['Wisdom','Father, I don’t know what to do next. Please give me wisdom.','Bring one decision to God.']],
 ['Psalm 51:10',['Renewal','God, I want to begin again. Please change my heart.','What would you like God to change in you?']]
])
const key=ref=>canonicalReference(ref)||normalize(ref)

function landscape(){
 const trees=[[-4,82,1],[27,88,.66],[42,85,.89],[266,77,.52],[278,78,.39],[324,88,.85],[345,86,1.2]]
 return `<svg class="chapel-view" viewBox="0 0 360 110" aria-hidden="true">
 <defs><linearGradient id="chapel-sky" x2="0" y2="1"><stop stop-color="#f4b38e"/><stop offset=".62" stop-color="#fff0c1"/></linearGradient></defs>
 <path fill="url(#chapel-sky)" d="M0 0h360v110H0z"/>
 <circle cx="90" cy="49" r="33" fill="#ffecaf"/><circle cx="90" cy="49" r="25" fill="#fffbd9"/>
 <path fill="#fffae3" d="M4 35q7-9 16-6 14-17 30 1 12-3 19 5ZM223 26q8-7 14-5 11-14 23 0 10-3 17 5Z"/>
 <path fill="none" stroke="#855444" stroke-width="1.5" d="M116 22q5-1 8 3 2-5 8-5m4-7q4-1 6 2 2-4 7-4"/>
 <path fill="#cf825f" d="M0 52Q48 39 109 57T240 53T360 43V110H0Z"/>
 <path fill="#acb05e" d="M0 43Q67 57 138 75T360 36V110H0Z"/>
 <path fill="#728b49" d="M0 76Q50 48 144 69T360 65V110H0Z"/>
 ${trees.map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})"><path stroke="#78422c" stroke-width="3" d="M0 0v-14"/><path fill="#365c40" d="M0-57Q-17-12 0-6Q15-13 0-57"/><path fill="#598044" d="M0-57Q-17-12 0-6Z"/></g>`).join('')}
 <path fill="#b8c467" d="M0 93Q115 61 193 71T360 93V110H0Z"/>
 <path fill="#fadd9e" d="M160 76Q118 86 165 97T128 110H217Q220 98 172 91T171 76Z"/>
 <g transform="translate(180 84) scale(.4)" stroke-linejoin="round" stroke-linecap="round">${property(1000).replaceAll('hut-1000-','chapel-print-')}</g>
 <path fill="#608244" d="M0 88Q82 86 134 110H0ZM360 80Q254 89 215 110H360Z"/>
 ${Array.from({length:28},(_,i)=>`<circle cx="${i%2?354-i*3.6:6+i*3.6}" cy="${93+i*.45+4*Math.sin(i*7)}" r="${1+i%3*.4}" fill="${i%3?'#fff9cf':'#ffc156'}"/>`).join('')}
 </svg>`
}

export function chapel(state,catalog,dialog,esc){
 const saved=state.cards,bookmarks=saved.filter(c=>c.star)
 const keys=new Set(saved.map(c=>key(c.ref)))
 const featured=catalog.filter(c=>readings.has(c.ref)&&!keys.has(c.ref))
  .sort((a,b)=>[...readings.keys()].indexOf(a.ref)-[...readings.keys()].indexOf(b.ref))
 const choices=[...bookmarks,...featured,...saved.filter(c=>!c.star)]
 let selected=choices[0]
 dialog('Hilltop chapel','<div class="chapel"></div>')
 const root=document.querySelector('.chapel')
 const sheet=root.closest('dialog')
 function show(html,focus){
  root.innerHTML=html
  sheet.scrollTop=0
  if(focus)root.querySelector(focus).focus({preventScroll:true})
 }
 function read(pray=false,focus=false){
  const {ref,words}=selected
  const reading=readings.get(key(ref))
  const [,starter,prompt]=reading||['','Lord, these are the words that stayed with me…','Repeat a phrase from this verse. Tell God why it matters to you and ask for what you need.']
  show(`${pray?'':landscape()}
   <div class="chapel-reading">
    <h3 tabindex="-1">${esc(ref)}</h3>
    <blockquote>${esc(words)}</blockquote>
    ${pray?`<section class="chapel-prayer"><h4 tabindex="-1">A prayer to begin</h4><p>${starter}</p><p>${prompt}</p></section>
     <button class="chapel-main" data-do="close">Amen</button>
     <button class="chapel-link" data-read>Back to verse</button>`:
    `<button class="chapel-main" data-pray>Pray this verse</button>
     <button class="chapel-link" data-choose>Choose another verse</button>`}
   </div>`,focus?'h3':null)
  if(pray){
   root.querySelector('[data-read]').onclick=()=>read(false,true)
   root.querySelector('h4').focus({preventScroll:true})
   root.querySelector('.chapel-prayer').scrollIntoView({block:'nearest'})
  }else{
   root.querySelector('[data-pray]').onclick=()=>read(true)
   root.querySelector('[data-choose]').onclick=choose
  }
 }
 function choose(){
  show(`<div class="chapel-picker"><button class="chapel-link" data-read>← Back to verse</button>
   <input type="search" aria-label="Search verses" placeholder="Reference, words or theme">
   <div class="chapel-options"></div></div>`,'[data-read]')
  root.querySelector('[data-read]').onclick=()=>read(false,true)
  const input=root.querySelector('input'),list=root.querySelector('.chapel-options')
  function results(){
   const term=normalize(input.value)
   let group='',html=''
   choices.forEach((c,i)=>{
    const theme=readings.get(key(c.ref))?.[0]||''
    if(term&&!normalize(c.ref+' '+c.words+' '+theme).includes(term))return
    const label=c.star?'Bookmarked':i<bookmarks.length+featured.length?'Chapel readings':'My verses'
    if(group!==label){group=label;html+='<h3>'+group+'</h3>'}
    html+='<button data-choice="'+i+'"><b>'+esc(c.ref)+'</b><small>'+theme+'</small><span>'+esc(c.words)+'</span></button>'
   })
   list.innerHTML=html||'<p>No verses found. Try another word.</p>'
  }
  input.oninput=results
  list.onclick=e=>{
   const button=e.target.closest('[data-choice]')
   if(!button)return
   selected=choices[button.dataset.choice]
   read(false,true)
  }
  results()
 }
 read()
}
