import {guideLamb} from './village-life.js'
import './guide.css'

const copy={
 practice:['Welcome to Abide','I’m Pip, your vineyard guide! To abide means to stay close to Jesus, like a branch connected to its vine.','Let’s practice'],
 review:['Time for Review','Try saying the verse before you flip the card. Tap “Almost” to try it again in Practice.','Got it'],
 library:['Your verses','Tap the bookmark on a favorite verse. You’ll find it here under Bookmarked.','Show me'],
 village:['Welcome to my home!','Get a verse right, then tap the vines to harvest fruit. Memorize more verses to see the valley open up.','Explore the village'],
 discover:['Find your next verse','Browse by topic or book and read any verse for free. Tap Add to save a new verse for 2 fruit.','Explore verses'],
 daily:['A little each day','Choose any task you like. Finish all three today for 15 extra fruit.','See today’s tasks'],
 farm:['A place to grow','Farm upgrades grow your harvest. Check the fruit cost before you buy, or save up for a cottage.','Take a look']
}
// Show the revised welcome once without replaying the other tips or
// overriding a learner who chose Skip all tips.
const tipId=area=>area==='practice'?'welcome-v2':area
const seen=new Map()
export function visit(area,owner,{reset=false,locked=false}={}){
 if(!copy[area]||document.querySelector('dialog.guide[open]'))return
 const key='abide-guide-v1:'+location.pathname+':'+(owner||'guest')
 let past=seen.get(key)||[]
 try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))past=saved}catch{}
 if(!reset&&(past.includes(tipId(area))||past.includes('*')))return
 if(reset)past=[]
 const store=items=>{
  seen.set(key,items)
  try{localStorage.setItem(key,JSON.stringify(items))}catch{}
 }
 const [title,line,button]=copy[area]
 const message=area==='discover'&&locked?'Read any verse for free. Once you learn the three starter verses, you can add your favorites here.':line
 const pane=document.createElement('dialog')
 pane.className='guide'
 pane.setAttribute('aria-labelledby','pip-title')
 pane.setAttribute('aria-describedby','pip-line')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 pane.innerHTML=`<div class="pip-card">${scene(!motion.matches)}
 <div class="pip-text"><h2 id="pip-title" tabindex="-1" autofocus>${title}</h2><p id="pip-line">${message}${area==='practice'?'<span class="pip-fruit">Memorize Scripture to earn fruit and grow your village.</span>':''}</p>
 <button data-guide="next">${button} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></button>
 ${Object.keys(copy).every(k=>k===area||past.includes(tipId(k)))?'':'<button data-guide="skip">Skip all tips</button>'}</div></div>`
 let leaving=false
 function dismiss(skip){
  if(leaving)return
  leaving=true
  store(skip?['*']:[...past,tipId(area)])
  // Reverse from the current pose, even if the welcome is still arriving.
  if(motion.matches||!pane.getAnimations)return pane.close()
  const animations=pane.getAnimations({subtree:true})
  for(const anim of animations){
   if(!['pip-leap','pip-ground','pip-arrive','pip-dim'].includes(anim.animationName))continue
   anim.currentTime=Math.min(anim.currentTime,anim.effect.getComputedTiming().endTime)
   anim.playbackRate=anim.animationName==='pip-arrive'?-1.08:anim.animationName==='pip-dim'?-.65:-2.15
   anim.play()
  }
  const exit=animations.find(a=>a.animationName==='pip-arrive')
  const timer=setTimeout(()=>pane.close(),470)
  if(exit)exit.finished.then(()=>{clearTimeout(timer);pane.close()},()=>{})
 }
 pane.onclick=e=>{e.stopPropagation();dismiss(!!e.target.closest('[data-guide="skip"]'))}
 pane.oncancel=e=>{e.preventDefault();dismiss(false)}
 pane.onclose=()=>{if(!leaving)store([...past,tipId(area)]);pane.remove()}
 document.body.append(pane)
 pane.showModal()
}

function scene(animated){
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const pine=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path stroke="#805629" stroke-width="3" d="M0 0v-12"/><path fill="#49653d" d="M0 -4Q-13 -5 0 -49Q13 -7 0 -4"/><path fill="#71883c" d="M0 -45Q-11 -4 -2 -7L2 -24L-1 -21Z"/></g>`
 const grapes=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0q-4 -10 3 -15" stroke="#67442e" stroke-width="3" fill="none"/>${[[-6,3],[6,3],[0,17],[-4,10],[4,10],[0,4]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="5" fill="url(#pip-grape)" stroke="#55355a" stroke-width=".7"/>`).join('')}</g>`
 const row=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
 <path stroke="#875334" stroke-width="5" d="M0 0v-39M-25 -4v-38M-55 -9v-36"/><path stroke="#e3aa60" stroke-width="2" d="M-1 -1v-38M-26 -4v-38"/>
 <path d="M-70 -20L4 -12M-70 -35L4 -27" stroke="#795336" stroke-width="2"/>
 ${repeat(12,i=>`<circle fill="${i%2?'#5a782d':'#87a036'}" cx="${-60+i*5.7}" cy="${-30+Math.sin(i*3)*4}" r="9"/>`)}
 ${grapes(-12,-23,.73)}${grapes(-38,-26,.65)}
 ${repeat(10,i=>`<path transform="translate(${-63+i*7} ${-35+Math.sin(i)*4}) rotate(${i*53})" d="M0 0Q-10 0 -9 -9Q0 -10 0 0" fill="${i%2?'#c5c843':'#94b135'}"/>`)}</g>`
 return `<svg class="pip-scene" viewBox="0 0 360 190" aria-hidden="true">
 <defs>
 <linearGradient id="pip-sky" x2="0" y2="1"><stop stop-color="#ffd5a2"/><stop offset=".58" stop-color="#fff5c2"/></linearGradient>
 <radialGradient id="pip-grape" cx=".32" cy=".26" r=".75"><stop stop-color="#eab1d2"/><stop offset=".34" stop-color="#a1619f"/><stop offset="1" stop-color="#542f66"/></radialGradient>
 </defs>
 <path fill="url(#pip-sky)" d="M0 0h360v190H0z"/>
 <circle fill="#fff7bb" cx="76" cy="55" r="43" opacity=".45"/><circle fill="#fffdeb" cx="76" cy="55" r="31"/>
 <path fill="#fff8dd" d="M-7 35q16 -14 29 -8 16 -21 38 0 15 -3 24 8ZM218 40q15 -11 30 -8 20 -26 43 -4 11 -3 28 12Z"/>
 <path fill="#eeaa78" d="M0 60Q45 84 106 54T211 60Q282 80 360 38v99H0Z"/>
 <path fill="#c58c61" d="M0 80Q75 43 165 85T360 54v68H0Z"/>
 <path fill="none" stroke="#85573a" stroke-width="1.6" stroke-linecap="round" d="M115 31q5 -1 8 3 2 -5 8 -6m5 -10q3 0 5 2 2 -3 5 -4"/>
 <path fill="#afb34e" d="M0 69Q99 74 199 100T360 67v95H0Z"/>
 ${pine(270,88,.76)}${pine(282,87,1.12)}${pine(336,85,.74)}
 <g transform="translate(293 65)"><path fill="#bd7140" d="M26 -12h6V3h-6z"/><path fill="#fff0be" d="M0 0l13 -11 12 11v24H0z"/><path fill="#e2ab6b" d="M25 0h16v24H25z"/><path fill="#bd5030" d="M-4 2l16 -16h18L45 2H23L12 -9 1 2z"/><path fill="#82432b" d="M8 23V12a4 4 0 0 1 8 0v11M29 8h6v7h-6z"/><circle fill="#91472d" cx="12" cy="2" r="3"/></g>
 <path fill="#829643" d="M0 126Q110 125 234 96Q310 76 360 84v93H0Z"/>
 <path fill="#e0c458" d="M0 92Q105 85 254 122L360 116v74H0z"/>
 <path fill="#ffde94" d="M304 87Q226 101 259 112Q307 126 200 160H96Q245 137 244 113Q222 99 304 87"/>
 ${pine(16,102,1.28)}${pine(35,100,.85)}
 ${row(118,119,.55)}${row(86,132,.82)}${row(46,151,1.2)}
 <g transform="translate(360 0) scale(-1 1)">${row(92,121,.64)}${row(60,140,.98)}${row(24,153,1.35)}</g>
 <path fill="#96af46" d="M0 137Q91 149 167 143T360 130v60H0Z"/>
 <ellipse fill="#c4ce62" cx="178" cy="148" rx="98" ry="13"/>
 <ellipse class="pip-shadow" fill="#7c8337" cx="186" cy="148" rx="57" ry="7"/>
 <g transform="translate(186 147) scale(1.54)"><g class="pip-hop">${guideLamb(animated)}</g></g>
 ${repeat(24,i=>`<g transform="translate(${(i*73)%354} ${151+Math.sin(i*3.7)*10}) scale(${.6+i%4*.16})"><path fill="#547c30" d="M0 8l-7 -9 6 2 4 -9 1 10 7 -3 -6 9Z"/>${i%3?'':'<path stroke="#fffbe4" stroke-width="5" stroke-linecap="round" d="M-3 -5h6M0 -8v6"/><circle cy="-5" r="2" fill="#f3a231"/>'}</g>`)}
 <g class="pip-fly"><path fill="#ff9d26" stroke="#aa5130" d="M0 0C-16 -2 -12 -19 -5 -12L0 -3Q9 -20 10 -11Q13 -2 0 0"/><path stroke="#7c5234" stroke-width="2" d="M0 1v-6"/></g>
 <path fill="#fffdf6" d="M0 156Q80 179 182 164T360 162v28H0Z"/>
 </svg>`
}
