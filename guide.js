import {guideLamb} from './village-life.js'
import './guide.css'

const areas=['practice','review','library','village','discover','daily','farm','mastery']

// Only show a personal reference after the learner has finished the verse.
// Both personal values are inserted as text below, never as markup.
function lesson(area,{locked,hasReview,harvest,empty,cart,manual}){
 switch(area){
 case 'practice':return manual?['Welcome to Abide',
  'I’m Pip! Here we learn Scripture by heart so Jesus’ words stay with us, like branches staying connected to a vine.',
  empty?'Choose a verse in Discover, then come back here to learn it.':'Read a new verse and tap Got it. When it returns, try the missing words or reference before you reveal the answer. Rate how you did and I’ll adjust the clues.',
  'Back to Practice']:['Welcome to Abide',
   'Hi, I’m Pip! In John 15, Jesus describes himself as the vine and us as the branches. Just as a branch depends on its vine for life and nourishment, we depend on Jesus to grow and bear spiritual fruit.'+
   '<span class="pip-meaning">But what does it mean to abide? Simply put, it means to remain in him, allowing his words to shape how we think, speak, and live.</span>',
   "That's where Abide comes in. As you memorize Scripture, you'll grow your own vineyard, a visual reminder of the growth that comes from remaining in Christ.",
   'Let’s get growing!']
 case 'mastery':return ['You memorized your first verse!',
  'You can carry <strong data-first-ref></strong> with you now. Where might those words make a difference in your day?',
  'You earned <span data-first-reward></span> fruit for your village! Tomorrow, I’ll bring this verse back in Review so you can try saying it from memory.',
  'Keep growing']
 case 'review':return [hasReview?'Can you still say it?':'Why come back tomorrow?',
  'A vine needs tending even after it bears fruit. Review helps you keep Scripture close. Try saying the verse from its reference before you reveal the words.',
  hasReview?'Get it right when it’s due and you’ll have longer between reviews. “Almost” gives you one more try in Practice. “Not yet” brings back the clues.':'Your first review is due the day after you memorize a verse. Remember it then and you’ll see it again three days later.',
  hasReview?'Try a review':'Got it']
 case 'library':return ['Keep a verse close',
  'Which verse would you like to pray through this week? Tap its bookmark, then choose “Bookmarked” to find it again whenever you need it.',
  'Curious about the story behind the words? “Verse context” shows who wrote them and why. You can also use “Remove” to set a verse aside and keep your rewards.',
  'See my verses']
 case 'village':return ['See what’s growing',
  'Memorize verses to open more land. Practice on different days to grow trees. Tap a building to visit, or tap my face for help anywhere.',
  harvest>0?'Today’s crop is ready! Tap Harvest by the vines to collect it. You can harvest once a day.':harvest===0?'You’ve gathered today’s crop. “Next harvest” shows when a new day begins. Tap a building to learn what it does.':'Get one answer right without a hint, then tap Harvest by the vines to collect today’s fruit. You can harvest once a day.',
  'Explore the village']
 case 'discover':return ['What do you need today?',
  'When your mind is racing, a verse about peace can give you something to pray. Try searching for “peace” or browse by topic or book. Open “Verse context” to read the story behind a verse.',
  locked?'Read as many verses as you like for free. Memorize your three starter verses to unlock “Add” and choose what to learn next.':'Tap “Add” to put a passage in Practice for 2 fruit. Reading is free, and so is adding a verse back.',
  'Browse verses']
 case 'daily':return ['A few minutes today',
  'Read today’s pick and get one answer right without hints for 5 fruit. Memorize a new verse and complete a review for 15 bonus fruit.',
  (hasReview?'An early review counts too.':'No reviews yet? An “Extra round” is a correct Practice answer without hints.')+' Reach two new verses and two rounds for another 25 fruit. All three quests count together.',
  'See daily quests']
 case 'farm':return ['Where should fruit go?',
  'Every verse you learn helps shape this village. '+(cart?'Farm upgrades can grow your harvest, increase fruit per verse or reward more verses a day. Homes bring neighbors to the valley, and Decor lets you change how it looks.':
  'The Harvest cart costs 12 fruit and adds 1 fruit to every daily harvest. Want neighbors instead? Look under Homes to choose a cottage.'),
  'I’ll keep 2 fruit aside for your next verse. Memorizing more Scripture opens up new land for free.',
  'Compare upgrades']
 }
}
const tipId=area=>(area==='practice'?'vine-3-':'vine-4-')+area
const seen=new Map()
export function visit(area,owner,options={}){
 const {reset=false,manual=false,temporary=false,copy}=options
 if((!copy&&!areas.includes(area))||document.querySelector('dialog.guide[open]'))return
 const key=temporary?'testing':'abide-guide-v1:'+location.pathname+':'+(owner||'guest')
 let past=seen.get(key)||[]
 if(!temporary)try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))past=saved}catch{}
 const url=new URL(location.href)
 const replay=area==='practice'&&url.searchParams.get('replay')==='pip'
 const visited=past.includes(tipId(area))||past.includes('*')
 if(!manual&&!reset&&!replay&&visited)return
 if(reset)past=[]
 const store=skip=>{
  // Replaying a greeting leaves existing dismissals and Skip all intact.
  if(manual)return
  if(!skip&&replay&&!reset&&visited)return
  const items=skip?['*']:[...past,tipId(area)]
  seen.set(key,items)
  if(!temporary)try{localStorage.setItem(key,JSON.stringify(items))}catch{}
 }
 const [title,line,action,button]=copy||lesson(area,options)
 const pane=document.createElement('dialog')
 pane.className='guide'
 pane.setAttribute('aria-labelledby','pip-title')
 pane.setAttribute('aria-describedby','pip-line')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const greeting=!manual&&(area==='practice'||area==='mastery')&&!motion.matches
 if(greeting)pane.classList.add('pip-welcome','pip-greeting')
 pane.innerHTML=`<div class="pip-card">${scene(!motion.matches,greeting)}<div class="pip-caption"><div class="pip-text"></div></div></div>`
 const text=pane.querySelector('.pip-text')
 text.innerHTML=`<h2 id="pip-title" tabindex="-1" aria-describedby="pip-line" autofocus>${title}</h2>
   <p id="pip-line">${line}<span class="pip-fruit">${action}</span></p>
   <button data-guide="next">${button} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></button>
   <button data-guide="skip">Skip all tips</button>`
 if(manual)text.querySelector('[data-guide=skip]').remove()
 if(area==='mastery'){
  text.querySelector('[data-first-ref]').textContent=options.firstRef
  text.querySelector('[data-first-reward]').textContent=options.firstReward
  if(options.firstBonus>0)text.querySelector('.pip-fruit').append(' You also earned '+options.firstBonus+' bonus fruit from daily quests!')
 }
 let leaving=false,timeout
 function reveal(){
  if(leaving||!pane.open||!pane.classList.contains('pip-greeting'))return
  clearTimeout(timeout)
  pane.classList.remove('pip-greeting')
  text.querySelector('h2').focus({preventScroll:true})
 }
 pane.onkeydown=e=>{
  if(pane.classList.contains('pip-greeting')&&['Enter',' '].includes(e.key)){
   e.preventDefault()
   reveal()
  }
 }
 function dismiss(skip){
  if(leaving)return
  leaving=true
  clearTimeout(timeout)
  store(skip)
  // Reverse from the current pose, even if the welcome is still arriving.
  if(motion.matches||!pane.getAnimations)return pane.close()
  const animations=pane.getAnimations({subtree:true})
  for(const anim of animations){
   if(!['pip-leap','pip-ground','pip-bound','pip-footprint','pip-arrive','pip-dim'].includes(anim.animationName))continue
   anim.currentTime=Math.min(anim.currentTime,anim.effect.getComputedTiming().endTime)
   anim.playbackRate=anim.animationName==='pip-arrive'?-1.08:anim.animationName==='pip-dim'?-.65:-2.15
   anim.play()
  }
  const exit=animations.find(a=>a.animationName==='pip-arrive')
  const timer=setTimeout(()=>pane.close(),470)
  if(exit)exit.finished.then(()=>{clearTimeout(timer);pane.close()},()=>{})
 }
 pane.onclick=e=>{
  e.stopPropagation()
  if(leaving)return
  if(pane.classList.contains('pip-greeting'))return reveal()
  dismiss(e.target.closest('[data-guide]')?.dataset.guide==='skip')
 }
 pane.oncancel=e=>{e.preventDefault();dismiss(false)}
 pane.onclose=()=>{clearTimeout(timeout);if(!leaving)store(false);pane.remove()}
 document.body.append(pane)
 pane.showModal()
 if(replay){
  url.searchParams.delete('replay')
  history.replaceState(history.state,'',url)
 }
 if(greeting){
  // Start the joint poses and entrance from the same point, including replays.
  pane.querySelector('.pip-scene').setCurrentTime?.(0)
  timeout=setTimeout(reveal,2010)
 }
}

function scene(animated,greeting){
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
 <g transform="translate(186 147) scale(1.54)"><g class="pip-hop">${guideLamb(animated,greeting)}</g></g>
 ${repeat(24,i=>`<g transform="translate(${(i*73)%354} ${151+Math.sin(i*3.7)*10}) scale(${.6+i%4*.16})"><path fill="#547c30" d="M0 8l-7 -9 6 2 4 -9 1 10 7 -3 -6 9Z"/>${i%3?'':'<path stroke="#fffbe4" stroke-width="5" stroke-linecap="round" d="M-3 -5h6M0 -8v6"/><circle cy="-5" r="2" fill="#f3a231"/>'}</g>`)}
 <g class="pip-fly"><path fill="#ff9d26" stroke="#aa5130" d="M0 0C-16 -2 -12 -19 -5 -12L0 -3Q9 -20 10 -11Q13 -2 0 0"/><path stroke="#7c5234" stroke-width="2" d="M0 1v-6"/></g>
 <path fill="#fffdf6" d="M0 156Q80 179 182 164T360 162v28H0Z"/>
 </svg>`
}
