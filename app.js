import {updates} from './update-ui.js'
import {repeatCard,bindRepeat} from './repeat.js'
import {chapel} from './chapel.js'
import {hut,wardrobe,fitting} from './hut.js'
import {clothes,garment} from './wardrobe.js'
import {helpButton,helpCopy,menuKey} from './pip-help.js'
import {ownerSample,sampleProgress} from './testing.js'
import {gate,hall} from './celebration.js'
import {sanitizeName} from './visit.js'
import {bell} from './bell.js'
import {stoneSample} from './masonry.js'
import {animalSite} from './animal-sites.js'
const habitats={sheep:'lambs',coop:'chicks',fishing:'dock'}
import {planting} from './planting.js'
import {track,mergeLedger} from './ledger.js'
import {treasury} from './treasury.js'
const observed=new WeakSet()
import {scriptorium} from './scriptorium.js'
import {tower} from './tower.js'
import {press} from './press.js'
import {nursery} from './nursery.js'
import {pruneLater} from './profile.js'
import {school} from './school.js'
import {forge} from './forge.js'
import {noteRating,hardest} from './difficulty.js'
import {well} from './well.js'
import {libraryThemes} from './themes.js'
import {recordAlbum,mergeAlbum} from './album.js'
import {scrapbook} from './scrapbook.js'
import {scholar} from './scholar.js'
import {sceneFlags,estateItems,ownsEstate,buyEstate} from './fruit.js'
import {shopHTML,placeHTML,reveal} from './build-place.js'
const readyPlaces=new Set(['vineyard','cottage','well','trellis','arbor','scholar','pip',...clothes.map(item=>item.id),'library','forge','school','nursery','press','tower','scriptorium','treasury','market','trees','bell','mason','gate','hall','paths','bridge','walls',...Object.keys(habitats),...Object.values(habitats),...estateItems.filter(item=>item.species).map(item=>item.id)])
const openings=new WeakMap()
import {visit} from './guide.js'
import {guideLamb} from './village-life.js'
import {reminderOption,reminders} from './reminders.js'
import {searchFor} from './search.js'
import {exercise} from './gaps.js'
import {stageOf,begin,rate,focusCards,practiceRound,advanceRound,practiceTarget,earliestReview,isDue,reviewStatus} from './learning.js'
import {studyNote} from './context.js'
import './context.css'
import apkManifest from './android/AndroidManifest.xml?raw'
import {recommend,recommendationKey} from './recommendations.js'
import {client,googleAvailable,finishGoogle,googleDialog,logout} from './auth.js'
import {requestAccount,libraryFor,writer} from './account.js'
import {mergeBackup,untouchedStarters,calendarDay,countStreak,dayList,cleanProgress,normalize,canonicalReference,addMastery} from './progress.js'
import references from './verses'
import niv from './niv-catalog.json'
import counts from './counts.js'
import {landmarks} from './village.js'
import {village,mountVillage} from './village-controls.js'
import {runWidgetRefresh} from './widget-refresh.js'
import {setWidgetOwner,android,updateWidget,clearWidget,widgetGeneration} from './android-widget.js'
import './practice.css'
import './discover.css'
import './daily.css'
import {typingPractice} from './typing-ui.js'
import {dailyStatus,recordDaily,questStatus,questRewards,resumeQuests,reviewOffer,creditReview,balance,price,harvest,harvestAmount,purchase,upgrade,dailyYield,creditMastery,buyTier,paths,mergeFruit,grant,upgrades,visibleUpgrades,toggleDecor} from './fruit.js'
import {harvestCountdown} from './harvest-clock.js'
import {counter,tiers} from './reward-ui.js'
import {wallet,workshop,grapes,costLabel} from './harvest-ui.js'
import {createIcons,Layers,House,UserRound,Download,Share2,Link,Compass,BookOpen,RotateCcw,Settings,Plus,ChevronLeft,ChevronRight,Shuffle,Bookmark,ArrowRightLeft,Check,X,Lightbulb,ArrowRight,RefreshCw,Sun,Mountain,Leaf,Waves,Flower2,Heart,Flame,Sprout,Shield,Trash2,ExternalLink} from 'lucide'
import {starters,starterLocked,starterCount} from './starters.js'
const catalog=references.map(card=>({...card,words:niv.verses[card.ref]}))
for(const card of starters){
 if(!catalog.some(c=>c.ref===card.ref))catalog.push({...card,topic:'Bearing fruit'})
}
const icons={Layers,House,UserRound,Download,Share2,Link,Compass,BookOpen,RotateCcw,Settings,Plus,ChevronLeft,ChevronRight,Shuffle,Bookmark,ArrowRightLeft,Check,X,Lightbulb,ArrowRight,RefreshCw,Sun,Mountain,Leaf,Waves,Flower2,Heart,Flame,Sprout,Shield,Trash2,ExternalLink}
const $=s=>document.querySelector(s), modal=$('dialog')
// Render each SVG once, even when a search matches the entire catalog.
const iconMarkup=new Map()
function icon(name){
 if(!iconMarkup.has(name)){
  const root=document.createElement('div')
  root.innerHTML=`<i data-lucide="${name}"></i>`
  createIcons({icons,root})
  iconMarkup.set(name,root.innerHTML)
 }
 return iconMarkup.get(name)
}
const btn=(action,label,content,cls='')=>`<button class="${cls}" data-do="${action}" title="${label}" aria-label="${label}">${content}</button>`
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pages=import.meta.env.MODE==='pages'
const publicHome='https://dy2nd.github.io/Abide/'
const apkVersion=apkManifest.match(/android:versionCode="(\d+)"/)[1]
const updater=updates(android,apkManifest,icon)
const updateSettings=()=>android||pages?updater.settings():''
const androidBrowser=pages&&!android&&/Android/i.test(navigator.userAgent)
const appPath=new URL('./',location.href).pathname
const key=pages?'abide-pages-v1:'+appPath:'abide-v1'
let originalGuest,googleReady=false
let state,testing=false
let page=0,id,back=false,filter=false,timer
let seed=Date.now()>>>0,hints=0
const typing=typingPractice(appPath,()=>testing?'test':account?.id,esc,()=>testing)
let suspended,repeat
function resetAttempt(){
 repeat=null
 suspended=null
 typing.reset()
 back=false
 hints=0
 seed=(seed+1)>>>0
}
const tabTips=['practice','review','library','village']
const tabs=['Practice','Review','My verses','Village']
function round(){
 const today=day()
 let later=dismissedReview===today
 if(!testing)try{later ||= sessionStorage.getItem(laterKey())===today}catch{}
 return practiceRound(state,today,later)
}
function queue(){
 if(page!==0)return state.cards.filter(c=>(c.n===3)===(page===1))
 const {active,reviews}=round()
 return active.concat(reviews)
}
const groupLabel=()=>({2:'two',3:'three',4:'four'}[state.groupSize]||'three')
function focused(selectedId=state.last){
 return focusCards(state,state.cards.filter(c=>c.n!==3),selectedId)
}
function current(){
 const list=queue()
 return list.find(c=>c.id===id)||(page===1?earliestReview(list):list.find(c=>c.id===state.mix?.resume)||focused()[0]||list[0])
}
function available(){
 const refs=new Set(state.cards.map(v=>refKey(v.ref)))
 return catalog.filter(c=>!refs.has(normalize(c.ref)))
}
function celebrate(message,rewards,unlock){
 const bar=$('aside')
 clearTimeout(timer)
 bar.innerHTML='<div>'+esc(message)+'</div><div class="earned">'+icon('sprout')+esc(rewards.join(' · '))+'</div>'
 if(unlock){
  bar.insertAdjacentHTML('beforeend','<button class="unlock-dismiss" aria-label="Dismiss building announcement">Got it</button>')
 }else timer=setTimeout(()=>bar.replaceChildren(),2700)
}
function toast(msg){
 clearTimeout(timer);$('aside').textContent=msg;timer=setTimeout(()=>$('aside').textContent='',2800)
}
let account,sync,oldLibrary,syncStatus='saved',importing=false,checking=false
const feedback={saving:'Saving…',saved:'Synced',
 offline:'Changes saved on this device. Abide will retry syncing automatically.',
 unsaved:'Storage unavailable. Copy progress before leaving this screen.',
 conflict:'Another device saved changes. Copy your changes before reloading.',
 otherTab:'Another tab has pending edits. Copy your changes before reloading.',
 rejected:'The server could not save this library. Copy progress before reloading.',
 invalid:'Pending changes could not be read. Reload to discard the damaged copy.',
 session:'Your session expired. Copy progress before reloading.'}
function status(value){
 syncStatus=value
 const banner=$('#sync')
 const label=$('#status')
 if(label)label.textContent=feedback[value]
 banner.hidden=['saved','saving'].includes(value)
 banner.innerHTML=banner.hidden?'':feedback[value]+' '+(['offline','unsaved'].includes(value)?btn('retry','Retry','Retry'):btn('reload','Reload','Reload'))+' '+btn('transfer','Back up changes','Copy progress')
}
function save(rated=false,importDays=false){
 if(importDays)resumeQuests(state,day())
 track(state,day(),importDays)
 observed.add(state)
 pruneLater(state)
 recordAlbum(state,day(),importDays)
 if(testing)return
 if(!account){
  try{
   const snapshot=JSON.stringify(state)
   if(localStorage.getItem(key)!==originalGuest){status('conflict');return false}
   localStorage.setItem(key,snapshot)
   originalGuest=snapshot
  }
  catch{toast('Storage unavailable. Back up your progress in Settings.');return false}
  return
 }
 sync.queue(state,rated,importDays)
}
const practiceZone=()=>account?.zone||Intl.DateTimeFormat().resolvedOptions().timeZone
function day(offset=0){return calendarDay(practiceZone(),new Date(),offset)}
function countdown(){return harvestCountdown(practiceZone())}
function harvestStatus(){
 const today=day()
 return harvestAmount(state,today)
}
function fruitBar(village=false,shop=false){
 return wallet(state,day(),countdown(),village,shop)
}
function streak(){return countStreak(state.days,day())}
let displayedDay
function refreshDay(){
 if(!state||displayedDay===day())return
 if(page===1){id=undefined;finishedReview=false;resetAttempt()}
 if(!page&&state.cards.some(c=>c.id===id&&c.n===3)){
  id=state.mix?.resume
  resetAttempt()
 }
 render()
 refreshWallet()
 document.querySelector('.queue-warning[open]:has([data-countdown])')?.close()
 if(modal.open&&modal.querySelector('[data-streak]'))showStreak()
 if(modal.open&&modal.querySelector('.today-panel'))checklist()
 if(modal.open&&modal.querySelector('.mill-readings'))dailyReading()
 if(modal.open&&modal.querySelector('.workshop')&&!modal.querySelector('dialog[open]'))refreshWorkshop()
 if(modal.open&&modal.querySelector('.stone-well'))well(state,day(),day(-1),dialog)
}
function showStreak(){
 dialog(streak()+' day streak','<p data-streak>Rate a card to grow your streak. Your first 100 practice days earn trees across the valley. Your first missed day each week (Monday through Sunday) is an automatic rest day. It protects your streak without adding a practice day.</p><strong>'+(state.days.includes(day())?'You practiced today!':'Practice today to build your streak.')+'</strong>')
}
// Tick only the visible text. Rebuilding the map would reset zoom and focus.
setInterval(()=>{
 if(document.hidden||!state)return
 const labels=document.querySelectorAll('[data-countdown]')
 if(!labels.length)return
 if(displayedDay!==day())return refreshDay()
 const left=countdown()
 for(const label of labels)if(label.textContent!==left)label.textContent=left
},1000)
setInterval(()=>{if(!document.hidden)refreshDay()},30000)
function accountSettings(){
 if(!account)return `<div class="profile"><strong>On this device</strong><small>${android?'Progress stays in this app. Clearing app data removes it.':'Progress stays in this browser. Clearing site data removes it.'}</small>${googleReady?btn('signin','Sign in with Google',icon('user-round')+'Sign in with Google','primary sign-in'):''}</div>`
 return `<div class="profile"><strong>${esc(account.email)}</strong><small id="status">${feedback[syncStatus]}</small><small>Streak time zone · ${esc(account.zone)}</small>
 ${oldLibrary?btn('claim','Bring over progress','Bring over guest progress','option'):''}
 <div>${btn('signout','Sign out','Sign out')}${btn('erase','Delete Abide account','Delete Abide account')}</div></div>`
}
function claim(){
 dialog('Keep your progress?',`<p>This device has guest progress. Only import it if it belongs to you. The guest copy will be removed once your account saves it.</p><p>Bring its verses, practice days and village progress into <strong>${esc(account.email)}</strong>? We’ll keep your account’s progress on matching verses.</p>${btn('migrate','Bring over progress','Bring over progress','primary')}${btn('close','Skip for now','Skip for now','option')}`)
}
function migrate(){
 if(!oldLibrary||importing)return
 if(!account.progress&&!sync.dirty())state=structuredClone(oldLibrary)
 else state=mergeBackup(state,oldLibrary)
 importing=true
 page=0;resetAttempt();dismissedReview=undefined;id=state.last
 modal.close();save(false,true);render()
}
async function signOut(){
 if(sync?.dirty())return dialog('Still saving','<p>Wait for your changes to sync before signing out.</p>')
 try{await logout();if(!state){clearWidget();location.reload()}}
 catch{dialog('Sign out','<p>Could not sign out. Check your connection and try again.</p>')}
}
async function erase(){
 if(sync.dirty())return dialog('Still saving','<p>Finish syncing your changes before deleting this account.</p>')
 try{
  await requestAccount('DELETE',account)
  clearWidget()
  // Older versions kept an optional private preview cache for this account.
  try{localStorage.removeItem('abide-niv-v1:'+appPath+':'+account.id)}catch{}
  try{localStorage.removeItem(recommendationKey(appPath,account.id))}catch{}
  sync=null
  await signOut()
 }catch{modal.close();toast('Could not delete. Reload and try again.')}
}
async function checkGoogle(){
 if(account||googleReady)return
 if(await googleAvailable()){
  googleReady=true
  if(state&&!account)renderHeader()
 }
}
async function start(){
 if(android&&new URLSearchParams(location.search).has('code'))clearWidget()
 const notice=await finishGoogle()
 account=await requestAccount()
 setWidgetOwner(account?.id)
 if(!account){
  try{originalGuest=localStorage.getItem(key)}catch{}
  state=cleanProgress(JSON.parse(originalGuest||'null')||libraryFor({}))
 }else{
  state=libraryFor(account)
  sync=writer(account,status,(days,syncedImport)=>{
   account.progress=true
   const changed=days.length!==state.days.length
   state.days=days
   if(changed&&android)updateWidget(state.mastered.length,state.days.length,undefined,sceneFlags(state,day()))
   if(page===3&&changed)render()
   const button=$('.streak')
   if(button)button.lastChild.textContent=streak()+' day'+(streak()===1?'':'s')
   if(importing&&syncedImport){
    importing=false
    oldLibrary=null
    try{
     if(localStorage.getItem(key)===originalGuest){
      localStorage.removeItem(key)
      localStorage.removeItem(recommendationKey(appPath))
     }
    }catch{}
    toast('Progress imported')
   }
  })
  const recovered=sync.resume()
  if(recovered){
   state=recovered
   sync.retry()
  }
  try{
   originalGuest=localStorage.getItem(key)
   if(originalGuest){
    const previous=cleanProgress(JSON.parse(originalGuest))
    const {owned,harvests,upgrades,daily}=previous.fruit
    const activity=previous.days.length||previous.mastered.length||Object.keys(harvests).length||
     upgrades.length||Object.keys(daily||{}).length||Object.keys(owned).length>previous.cards.length
    if(activity||(!untouchedStarters(previous)&&(previous.cards.length||Object.keys(owned).length)))oldLibrary=previous
   }
  }catch{}
 }
 id=state.last
 render()
 if(oldLibrary&&!sync.dirty())claim()
 if(notice)dialog('Google sign-in','<p>'+esc(notice)+'</p>')
 if(android){
  window.refreshAbideWidget=async()=>{
   const generation=widgetGeneration
   try{
    if(testing)return
    if(account)await refresh()
    if(testing||generation!==widgetGeneration)return
    await updateWidget(state.mastered.length,state.days.length,undefined,sceneFlags(state,day()))
   }finally{android.refreshDone()}
  }
  window.openAbideVillage=()=>{
   // Close inner forms before the parent. Never submit a pending import.
   for(const pane of [...document.querySelectorAll('dialog[open]')].reverse())pane.close()
   modal.replaceChildren()
   pending=undefined
   act('page:3')
  }
  let openVillage=false
  try{openVillage=android.openVillageOnStart?.()}catch{console.warn('Widget launch unavailable')}
  if(openVillage)window.openAbideVillage()
 }
 if(!modal.open&&page===0)guide('practice')
 if(!account)checkGoogle()
 client?.auth.onAuthStateChange((event,session)=>{
  if(event==='INITIAL_SESSION')return
  if((session?.user.id||null)!==(account?.id||null)){
   sync?.stop()
   sync=null
   clearWidget()
   modal.close()
   document.body.replaceChildren()
   location.reload()
  }
 })
}
// Another tab, including an installed app using this storage area, can
// update the guest library while this tab is suspended.
function refreshGuest(){
 if(!state||account||syncStatus==='conflict')return
 try{
  const raw=localStorage.getItem(key)
  if(raw===originalGuest)return
  state=raw?cleanProgress(JSON.parse(raw)):libraryFor({})
  originalGuest=raw
  resetAttempt()
  id=state.last
  $('dialog.queue-warning')?.close()
  const reference=$('dialog.custom-verse[open] input')
  if(reference)reference.oninput()
  else modal.close()
  render()
  toast('Updated from another tab')
 }catch{}
}
window.addEventListener('storage',event=>{
 if(event.key===key||event.key===null)refreshGuest()
})
async function refresh(){
 refreshDay()
 if(!account){refreshGuest();return checkGoogle()}
 if(testing||checking||!sync)return
 if(sync.dirty()){
  if(navigator.onLine)sync.retry()
  return
 }
 checking=true
 try{
  const latest=await requestAccount()
  if(latest?.id!==account.id){clearWidget();location.reload();return}
  if(sync.dirty())return
  if(latest.revision>account.revision){
   Object.assign(account,latest)
   state=libraryFor(account)
   modal.close();resetAttempt();id=state.last;render()
   toast('Updated from another device')
  }
 }catch{}finally{checking=false}
}
// Pull only when idle. A newer revision cannot overwrite a pending edit.
setInterval(()=>{
 if(account&&!document.hidden&&!document.querySelector('dialog[open]'))refresh()
},60000)
window.addEventListener('online',()=>{
 if(sync?.dirty())sync.retry()
 else refresh()
})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
window.addEventListener('beforeunload',e=>{if(sync?.dirty()){e.preventDefault();e.returnValue=true}})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
function badge(c){
 const k=c.id%8
 return `<span class="badge b${k}">${icon(['sun','mountain','leaf','waves','flower-2','sprout','shield','heart'][k])}</span>`
}
const books=Object.keys(counts)
const bookOf=c=>c.ref.slice(0,c.ref.lastIndexOf(' '))
const topics=[...new Set(catalog.map(c=>c.topic))].sort()
const byReference=new Intl.Collator('en',{numeric:true})
const bibleOrder=(a,b)=>books.indexOf(bookOf(a))-books.indexOf(bookOf(b))||byReference.compare(a.ref,b.ref)
function nivLink(ref){
 return 'https://www.biblegateway.com/passage/?version=NIV&search='+encodeURIComponent(ref.trim().replace(/[–—]/g,'-'))
}
function contextButton(card,kind){
 if(!canonicalReference(card.ref))return ''
 return btn(kind+':'+card.id,'Verse context',icon('book-open')+'Verse context','study-link')
}
function learnedContext(ref){
 const options=[...catalog,...state.cards]
 const card=options.find(c=>canonicalReference(c.ref)===canonicalReference(ref))||options.find(c=>{
  const numbers=new Set()
  addMastery(numbers,c.ref)
  return numbers.has(ref)
 })
 return openContext(card||{ref,history:true})
}
function openContext(card,fromQuest=false,firstRead=false){
 if(!card)return
 const note=studyNote(card.ref)
 if(!note&&!firstRead)return
 const {ref,book,writer,audience,background,reading,scene,meaning}=note||{ref:card.ref}
 const link=(label,range)=>`<a href="${nivLink(range)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${esc(range)} ${icon('external-link')}</a>`
 const body=`<div class="modalTitle"><h2 id="study-ref">${esc(ref)}</h2><button type="button" aria-label="Close verse context" autofocus>${icon('x')}</button></div>
 <div class="context-body">
 <small>${card.history?'HISTORY ONLY':meaning&&(!firstRead||card.words===niv.verses[ref])?'NIV':'YOUR VERSE'}</small>
 <blockquote>${esc((firstRead&&card.words)||niv.verses[ref]||card.words||'This passage is no longer saved.')}</blockquote>
 ${!note?'<h3>Reflect</h3><p>Which words stand out to you? Try saying what they mean in your own words.</p>':`${meaning?`<div class="context-summary"><h3>In simple words</h3><p>${esc(meaning)}</p></div>
 <h3>What’s happening?</h3><p>${esc(scene)}</p>`:'<p>This passage has book background only.</p>'}
 ${link('Read',reading)}
 <h3>${['Matthew','Mark','Luke','John'].includes(book)?'Who wrote this Gospel?':'Who wrote it?'}</h3><p>${esc(writer)}</p>
 <h3>Who was it for, and why?</h3><p>${esc(audience)}</p>
 ${background===reading?'':link('Explore',background)}
 <details><summary>About these notes</summary><p>The explanations are study aids. Only the passage labeled NIV is Scripture quoted from the New International Version. Reading links open Bible Gateway. Some books name their writers. When the writer is uncertain, the notes sometimes use the traditional name. The authorship note explains what we know.</p></details>`}
 ${firstRead?btn('begin','Got it','Got it '+icon('arrow-right'),'primary context-begin'):''}
 </div>`
 const pane=overlay('context-sheet',body)
 if(note)creditContext(card,pane,fromQuest)
 pane.querySelector('.modalTitle button:not(.pip-help)').onclick=()=>pane.close()
 if(firstRead)pane.querySelector('.context-begin').onclick=event=>{
  event.stopPropagation()
  if(!pane.open)return
  pane.close()
  if(page===0&&current()?.id===card.id&&!repeat)act('begin')
 }
}
function firstVines(){
 return `<div class="first-vines"><div>${icon('sprout')}First fruits <strong>${starterCount(state)} of 3 learned</strong></div>
 <p>Add today’s recommendations free in Daily quests. Learn your first three verses to unlock the rest of Discover.</p></div>`
}
function versePrice(ref){
 const today=day()
 if(dailyHistory?.date!==today||historyOwner!==recommendationKey(appPath,account?.id))recommendations(today)
 return dailyCards.some(c=>c.ref===ref)?0:price(state,ref)
}
function acquireVerse(ref,quoted){
 // Never turn a free confirmation into a paid purchase at midnight.
 const cost=versePrice(ref)
 if(cost>quoted){toast('Today’s recommendations changed. Choose a verse again.');return false}
 if(cost)return purchase(state,ref)
 grant(state,ref)
 return true
}
function pickButton(c,added,spent=0){
 if(starterLocked(state))return ''
 const cost=added?spent:versePrice(c.ref)
 const label=(added?'Added ':'Add ')+esc(c.ref)+(cost?' for '+cost+' fruit':' for free')
 return `<button class="fruit-price" data-cost="${cost}" data-do="pick:${c.id}" aria-label="${label}" title="${label}" ${added?'disabled':''}>${added?'Added':'Add'}${cost?' · −'+cost+grapes:' free'}</button>`
}
function refreshWallet(){
 $('.village')?.dispatchEvent(new CustomEvent('balancechange',{detail:balance(state)}))
 $('.village')?.dispatchEvent(new CustomEvent('harvestchange',{detail:harvestStatus()}))
 for(const bar of document.querySelectorAll('.harvest-bar')){
  bar.outerHTML=fruitBar(bar.classList.contains('farm'),bar.classList.contains('shop'))
 }
}
function afford(ref){
 if(balance(state)>=versePrice(ref))return true
 const ripe=harvestAmount(state,day())
 const pane=overlay('queue-warning',`<h2>More fruit needed</h2><p>A new passage costs 2 fruit. You have ${balance(state)}. ${ripe?'Collect your fruit, then tap Add again.':`Your next harvest is in <b data-countdown>${countdown()}</b>. You can also earn fruit by memorizing new verses.`}</p>${ripe?'<button class="primary">Harvest +'+ripe+'</button>':''}<button class="option">Close</button>`)
 pane.querySelector('.option').onclick=()=>pane.close()
 if(ripe)pane.querySelector('.primary').onclick=()=>{pane.close();act('collect')}
 return false
}
function laterButton(card){
 if(!ownsEstate(state,'nursery')||state.cards.some(v=>refKey(v.ref)===normalize(card.ref)))return ''
 const saved=state.later?.includes(card.ref)
 const text=saved?'Remove from Nursery':'Save for later'
 return btn((saved?'later-remove:':'later-save:')+card.id,text,text,'later-button')
}
function passage(c,added=false){
 // A first saved recommendation can also be the active flashcard. Never
 // repeat its missing side in the daily list or in an accessible label.
 if(added)return `<article class="rec"><div>${badge(c)}<span><strong>Added to Practice</strong><small>${esc(c.topic)} · NIV</small></span><button data-do="pick:${c.id}" disabled aria-label="Added to Practice">${icon('check')}</button></div></article>`
 return `<article class="rec"><div>${badge(c)}<span><strong>${esc(c.ref)}</strong><small>${c.topic} · NIV</small></span>${state.cards.some(v=>refKey(v.ref)===normalize(c.ref))?'Saved':pickButton(c,added)}</div>
 <p>${esc(c.words)}</p>${contextButton(c,'study')}${laterButton(c)}</article>`
}
let dailyCards=[],dailyHistory,historyOwner,memoryOnly=false
function recs(keep){
 if(!keep)recommendations(displayedDay)
 if(!dailyCards.length&&state.themes)return '<p>Change your Library themes or choose a passage in Discover.</p>'+btn('place:library','Library themes','Library themes','option')
 return `<div class="recs">${dailyCards.map(c=>passage(c,state.cards.some(v=>refKey(v.ref)===normalize(c.ref)))).join('')}</div>`
}
function recommendations(today){
 const storageKey=recommendationKey(appPath,account?.id)
 if(historyOwner!==storageKey){
  dailyHistory=undefined
  historyOwner=storageKey
 }
 let raw
 if(!memoryOnly){
  try{raw=localStorage.getItem(storageKey)}catch{memoryOnly=true}
  if(raw)try{dailyHistory=JSON.parse(raw)}catch{}
 }
 const result=recommend(catalog,state.cards,today,dailyHistory,state.themes)
 // Preserve the same three slots after adding a verse. A theme change
 // can still replace suggestions, and synced reads count on every device.
 const same=dailyHistory?.date===today&&dailyHistory.signature===result.history.signature
 const prior=same&&Array.isArray(dailyHistory.ids)?dailyHistory.ids.slice(0,3):[]
 const picks=prior.map(id=>catalog.find(c=>c.id===id&&state.themes?.[c.topic]!=='hidden')).filter(Boolean)
 const read=questStatus(state,today).contexts
 const known=read.map(ref=>catalog.find(c=>canonicalReference(c.ref)===ref&&state.themes?.[c.topic]!=='hidden')).filter(Boolean)
 const pinned=known.filter(c=>!picks.includes(c))
 // Keep every previously read pick, even when syncing with a different set.
 const retained=picks.filter(c=>!known.includes(c)).slice(0,3-known.length)
 dailyCards=[...new Set([...pinned,...picks.filter(c=>known.includes(c)||retained.includes(c)),...result.picks])].slice(0,3)
 // If the player already saved the entire eligible pool, the same verses
 // can still be studied from the checklist without leaking practice answers.
 if(dailyCards.length<3){
  for(const c of catalog){
   if(state.themes?.[c.topic]!=='hidden'&&!dailyCards.includes(c))dailyCards.push(c)
   if(dailyCards.length===3)break
  }
 }
 dailyHistory={...result.history,ids:dailyCards.map(c=>c.id)}
 const next=JSON.stringify(dailyHistory)
 if(!memoryOnly&&next!==raw){
  try{localStorage.setItem(storageKey,next)}catch{memoryOnly=true}
 }
 return dailyCards
}
// The checklist suggests a next card. Ordinary practice earns the same credit.
function houseOffer(id){
 const home=upgrades.find(item=>item.home&&item.id===id)
 if(!home||page!==3||state.fruit.upgrades.includes(id)||state.mastered.length<home.goal)return
 const total=balance(state),short=home.cost+2-total
 dialog(home.name,`<div class="home-offer">
 <p>Give ${id==='growerHome'?'the grower':'the baker’s family'} a home. This changes the scenery only.</p>
 <b>${total} fruit available · Cost ${costLabel(home.cost)}</b>
 <p>${short>0?'Earn '+short+' more fruit to build and keep 2 for a verse.':'You’ll have '+(total-home.cost)+' fruit left.'}</p>
 ${short>0?btn('daily','Daily quests','Daily quests','primary'):btn('upgrade:'+id,'Build '+home.name+' for '+home.cost+' fruit','Build · '+costLabel(home.cost),'primary')}
 ${btn('close','Back to map','Back to map','option')}</div>`)
}
function starterProgress(){
 return '<small class="starter-total">'+starterCount(state)+' of 3 learned</small>'
}
const questNames={easy:'Easy',medium:'Medium',hard:'Hard'}
const levels=Object.keys(questNames)
const nextQuest=q=>levels.find(level=>!q[level])||'hard'
function dailyButton(){
 const q=questStatus(state,displayedDay)
 const {hasReview}=dailyStatus(state,displayedDay)
 const count=levels.filter(level=>q[level]).length
 const goal=nextQuest(q)==='hard'?2:1
 const remaining=[]
 if(!q.easy){
  if(!q.correct)remaining.push(hasReview?'Practice or Review':'Get one right')
 }else{
  if(q.mastered<goal)remaining.push('Memorize '+(goal-q.mastered))
  if(q.reviews<goal)remaining.push((hasReview?'Review ':'Extra ')+(goal-q.reviews))
 }
 const required=levels.indexOf(nextQuest(q))+1
 if(q.contexts.length<required)remaining.push('Context '+q.contexts.length+'/'+required)
 const summary=count===3?'All done · +'+q.earned+' fruit':remaining.join(' · ')
 return `<button data-do="daily" class="today-link" aria-label="Daily quests, ${count} of 3 complete. ${summary}">
 <span class="today-ring" style="--done:${count*100/3}%" aria-hidden="true">${icon(count===3?'check':'layers')}</span>
 <span class="today-summary"><span>Daily quests <strong>${count}/3</strong></span>
 <small>${summary}</small></span>${icon('chevron-right')}</button>`
}
function dailyTarget(){
 const eligible=state.cards.filter(c=>c.n!==3&&stageOf(c)!==6&&addMastery(new Set(state.mastered),c.ref)>0)
 return eligible.find(c=>c.id===state.last)||focused().find(c=>eligible.includes(c))||eligible.find(c=>stageOf(c)>0)||eligible[0]
}
function checklist(selected,prize=0){
 const today=day(),d=dailyStatus(state,today),q=questStatus(state,today)
 const level=levels.includes(selected)?selected:nextQuest(q)
 const hard=level==='hard',goal=hard?2:1
 const review=earliestReview(state.cards)
 const task=(action,text,detail,done)=>`<button class="today-task${done?' done':''}" data-do="daily-${action}" ${done?'disabled':''}>
 <span>${done?icon('check'):''}</span><span>${text}<small>${detail}</small></span>${done?'':icon('chevron-right')}</button>`
 const target=dailyTarget()
 const practiceDetail=target&&asksReference(target)?'Finish learning a verse in Practice':target?'Finish '+esc(target.ref)+' or another new verse':'Choose a new verse in Discover'
 const reviewDetail=!state.cards.length?'Add a card to get started':review?(isDue(review,today)?'Start with a due verse':'An early review counts too'):'Answer in Practice without hints'
 const reviewLabel=d.hasReview?'Review':'Extra round'
 const answerTask=task('review','Get one answer right',q.correct?'Complete':state.cards.length?'Practice or Review without hints':'Choose a verse in Discover',q.correct)
 const practiceTask=task('practice',hard?'Memorize two new verses · '+q.mastered+'/2':'Memorize one new verse',q.mastered>=goal?'Complete':practiceDetail,q.mastered>=goal)
 const reviewTask=task('review',hard?(d.hasReview?'Reviews':'Extra rounds')+' · '+q.reviews+'/2':reviewLabel,q.reviews>=goal?'Complete':reviewDetail,q.reviews>=goal)
 const reward=levels.reduce((sum,key)=>sum+questRewards[key],0)
 const tabs=levels.map(key=>`<button data-do="quest:${key}" aria-pressed="${level===key}" class="${q[key]?'won':''}">${questNames[key]}<span>${q[key]?'✓ ':''}+${questRewards[key]}</span></button>`).join('')
 dialog(page===3?'Hillside Cottage':'Daily quests',`<div class="today-panel" data-level="${level}" data-day="${today}">
 <div class="today-prize" role="status">${grapes}<div><strong>${prize?'+'+prize+' fruit earned':q.earned===reward?'All three complete!':q.earned+' of '+reward+' fruit earned'}</strong>
 ${q.earned?'<small>Today +'+q.earned+' · Balance '+balance(state)+' fruit</small>':''}</div></div>
 <div class="quest-levels" role="group" aria-label="Quest details">${tabs}</div>
 ${level==='easy'?answerTask:practiceTask+reviewTask}
 ${readingLinks(today,q,level)}
 <p>${q.earned===reward?'All rewards collected. New quests at midnight.':'All three progress together. Fruit is added automatically.'}</p>
 </div>`)
}
function startTask(review){
 const d=dailyStatus(state,day())
 if(review&&d.hasReview){
  modal.close()
  return act('page:1')
 }
 const card=review?practiceTarget(focused(),[],c=>canonicalReference(c.ref),state.last):dailyTarget()
 if(!card)return act('more')
 modal.close()
 act('open:'+card.id)
}
function dailyPickButton(card,added,spent=0){
 if(added){
  const reviewed=state.cards.some(c=>c.n===3&&refKey(c.ref)===refKey(card.ref))
  const label=reviewed?'Already in Review':'Added to Practice'
  return `<button class="fruit-price" disabled>${icon('check')}${label}${spent?' · '+costLabel(spent):''}</button>`
 }
 const cost=versePrice(card.ref)
 return btn('pick:'+card.id,'Add '+esc(card.ref)+' to Practice '+(cost?'for '+cost+' fruit':'for free'),
  icon('plus')+'Add to Practice <span>'+costLabel(cost)+(cost?grapes:'')+'</span>','fruit-price')
}
function readingLinks(today,q,level){
 const picks=recommendations(today)
 const required=levels.indexOf(level)+1
 const count=q.contexts.length
 const done=q[level]||count>=required
 const links=picks.map(card=>{
  const read=q.contexts.includes(canonicalReference(card.ref))
  return `<button class="quest-pick${read?' read':''}" data-do="context-pick:${card.id}">
   ${icon(read?'check':'book-open')}<span>${esc(card.ref)}</span>${read?'Read':'Context'}${icon('chevron-right')}</button>`
 }).join('')
 const manual=count+picks.filter(c=>!q.contexts.includes(canonicalReference(c.ref))).length<3
 return `<div class="context-goal${done?' done':''}">
  <strong>Read verse context <span>${done&&count<required?'✓ Earned':(done?'✓ ':'')+Math.min(count,required)+'/'+required}</span></strong>
  <small>${picks.length?'Tap a verse to read its context.':'Choose a verse for today’s reading.'}</small>
  ${links}
  ${manual?`<label>Choose another verse<select id="manual-reading">${catalog.filter(c=>!picks.includes(c)&&!q.contexts.includes(canonicalReference(c.ref))).map(c=>'<option value="'+c.id+'">'+esc(c.ref)+'</option>').join('')}</select></label>${btn('manual','Read verse context','Read verse context','option')}`:''}
 </div>`
}
function creditContext(card,pane,fromQuest){
 const today=day(),ref=canonicalReference(card.ref)
 const match=recommendations(today).find(c=>canonicalReference(c.ref)===ref)
 if(!match&&!fromQuest)return
 const pick=match||card
 const previous=questStatus(state,today).contexts
 let prize=0
 if(!previous.includes(ref)&&previous.length<3){
  const before=structuredClone(state)
  prize=recordDaily(state,today,'context',pick)
  if(save()===false){state=before;track(state,today,true);return}
  render(true)
 }
 const count=questStatus(state,today).contexts.length
 const feedback=prize?'+'+prize+' fruit earned':'Daily reading · '+count+' of 3'
 pane.querySelector('.context-body').insertAdjacentHTML('afterbegin','<div role="status" class="context-credit">'+icon('check')+feedback+'</div>')
 if(!fromQuest)return
 const panel=modal.querySelector('.today-panel')
 const added=state.cards.some(c=>refKey(c.ref)===refKey(ref))
 pane.querySelector('.context-body').insertAdjacentHTML('beforeend',`<div class="today-reading" data-day="${today}">
  ${dailyPickButton(pick,added)}${added?'':laterButton(pick)}
  <button class="primary" data-back-quests>Back to quests</button></div>`)
 pane.querySelector('[data-back-quests]').onclick=()=>pane.close()
 pane.addEventListener('close',()=>{
  if(!modal.open||!panel?.isConnected||day()!==today)return
  checklist(panel.dataset.level,prize)
  const row=modal.querySelector(`[data-do="context-pick:${pick.id}"]`)||modal.querySelector('#manual-reading')
  row?.focus({preventScroll:true})
  modal.querySelector('.context-goal')?.scrollIntoView({block:'nearest'})
 })
}
function dailyReading(){
 const today=day(),picks=recommendations(today)
 const saved=new Set(state.cards.map(c=>refKey(c.ref)))
 const cards=picks.map(c=>`<article class="rec">
  <h3>${esc(c.ref)}</h3><p>${esc(c.words)}</p>
  ${contextButton(c,'study')}${dailyPickButton(c,saved.has(refKey(c.ref)))}
 </article>`).join('')
 dialog('Olive mill',`<div class="mill-readings" data-day="${today}">
  ${cards?'<strong>Today’s free picks</strong>'+cards:'<p>Choose topics in the Village Library to see recommendations.</p>'+btn('place:library','Village Library','Village Library','option')}
 </div>`)
}
function matches(pool,topic,query,book='',order='book'){
 const subset=pool.filter(c=>(!topic||c.topic===topic)&&(!book||bookOf(c)===book))
 const exact=subset.filter(searchFor(query,false))
 return (exact.length?exact:subset.filter(searchFor(query)))
  .sort((a,b)=>(order==='topic'&&a.topic.localeCompare(b.topic))||bibleOrder(a,b))
}
function browse(){
 const options=items=>items.map(t=>`<option value="${t}">${t==="Psalm"?"Psalms":t}</option>`).join('')
 dialog('Discover',`<div id="results">
 <div class="feed-filter">${starterLocked(state)?firstVines():fruitBar()}<div class="find">
 <input type="search" placeholder="Search words, reference, topic" aria-label="Search verses">
 <select id="topic" aria-label="Filter by topic"><option value="">All topics</option>${options(topics)}</select>
 <select id="book" aria-label="Filter by book"><option value="">All books</option><optgroup label="Old Testament">${options(books.slice(0,39))}</optgroup><optgroup label="New Testament">${options(books.slice(39))}</optgroup></select>
 </div><div class="ordering"><small role="status" id="count"></small>
 <select id="order" aria-label="Sort verses"><option value="book">Bible order</option><option value="topic">By topic</option></select></div></div>
 <div class="feed"></div></div>`)
 if(!starterLocked(state))$('dialog .modalTitle h2').insertAdjacentHTML('afterend',btn('custom','Add your own verse','Add yours','custom-button'))
 const search=$('.find input'),topic=$('#topic'),book=$('#book'),order=$('#order'),results=$('#results'),feed=$('.feed')
 function list(){
  const cards=matches(available(),topic.value,search.value,book.value,order.value)
  // A returning learner may have spent every fruit and removed every card.
  if(!state.cards.length&&balance(state)<2)cards.sort((a,b)=>versePrice(a.ref)-versePrice(b.ref))
  $('#count').textContent=`${cards.length} NIV ${cards.length===1?'passage':'passages'}`
  results.scrollTop=0
  feed.innerHTML=cards.length?'':'<p>No new passages match. Try another book, topic, or search.</p>'
  let group='',cursor=0
  function append(){
   const batch=cards.slice(cursor,cursor+24)
   cursor+=batch.length
   feed.insertAdjacentHTML('beforeend',batch.map(c=>{
    const key=order.value==='topic'?c.topic:bookOf(c)
    const heading=group===key?'':`<h3>${key==='Psalm'?'Psalms':key}</h3>`
    group=key
    return heading+passage(c)
   }).join(''))
   if(cursor===cards.length)results.onscroll=null
  }
  results.onscroll=()=>{
   if(results.scrollHeight-results.scrollTop-results.clientHeight<900)append()
  }
  append()
 }
 search.oninput=topic.onchange=book.onchange=order.onchange=list
 list()
}
let dismissedReview,finishedReview=false
const laterKey=()=>key+':review-later:'+(account?.id||'guest')
const stages=['Read','More clues','Fill the gaps','Recite','Name the verse','Review','Recite again','Verse number']
const asksReference=c=>[4,7].includes(stageOf(c))
function invitation(standalone=false){
 if(page||dismissedReview===displayedDay)return ''
 if(!testing)try{if(sessionStorage.getItem(laterKey())===displayedDay)return ''}catch{}
 const due=state.cards.filter(v=>isDue(v,displayedDay))
 if(!due.length)return ''
 const first=earliestReview(due),bonus=reviewOffer(state,first,displayedDay)
 const label='Review now'+(bonus?' · +'+bonus+' fruit':'')
 if(standalone)return sessionCard(due.length===1?'One review ready':due.length+' reviews ready','Start with '+esc(first.ref)+'.','review-now',label,btn('later','Later','Later','option'))
 const count=round().reviews.length
 return `<section class="due-note"><div><strong>${count?count+(count===1?' review':' reviews')+' mixed in':due.length+' due'}</strong></div>
 ${btn('review-now','Review now',label)}${btn('later','Later','Later')}</section>`
}
function pendingPractice(){
 const last=state.cards.find(v=>v.id===state.last)
 if(last&&stageOf(last)===6)return last
 if(last&&stageOf(last)===2){
  const numbers=new Set()
  addMastery(numbers,last.ref)
  if(numbers.size&&[...numbers].every(ref=>state.mastered.includes(ref)))return last
 }
}
function sessionCard(title,detail,action,label,extra=''){
 return `<section class="empty session-card">${icon('sprout')}<h2>${title}</h2><p>${detail}</p>
 ${btn(action,label,label,'primary')}${extra}</section>`
}
function study(){
 const cards=queue(),c=current()
 if(!c&&!page&&!state.cards.length)return `<section class="empty"><h2>Start with a verse</h2>${btn('more','Browse verses','Browse verses','primary')}</section>`
 const retry=page===1&&pendingPractice()
 if(!c&&retry){
  const detail=stageOf(retry)===6?'Recite '+esc(retry.ref)+' once without hints to return it to Review.':'Practice '+esc(retry.ref)+' with a few phrases hidden.'
  return sessionCard('Back in Practice',detail,'page:0','Go to Practice')
 }
 if(!c&&page)return sessionCard('No verses to review yet','Your first review is the day after you memorize a verse.','page:0','Go to Practice')
 if(!c){
  const ready=invitation(true)
  if(ready)return ready
  const due=state.cards.some(v=>isDue(v,displayedDay))
  return sessionCard('Practice complete',due?'Your reviews can wait until you’re ready.':reviewStatus(state.cards,displayedDay),'page:1',due?'Go to Review':'Review early')
 }
 const group=page===0&&cards.filter(v=>v.n!==3).length>(state.groupSize??3)?focused(c.id):null
 const stage=stageOf(c),intro=stage===0
 // Older custom labels may lack a number. Ask for the entire label instead.
 const partial=stage===7&&canonicalReference(c.ref)
 const number=partial?partial.split(':')[1]:''
 const range=number.includes('–')
 const identify=asksReference(c)&&!partial
 const assisted=stage===1||stage===2
 const dateFormat=new Intl.DateTimeFormat('en',{month:'short',day:'numeric',timeZone:'UTC'})
 const hidden=asksReference(c)&&!back
 const typed=!intro&&typing.enabled()
 const blanks=[]
 const blank=typed&&assisted?(index,value)=>{
  blanks.push({index,value})
  return typing.gap(index,blanks.length)
 }:null
 const help=intro||asksReference(c)||(back&&!assisted)?{}:exercise(c.words,state.extraClues&&stage===2?1:stage,seed,hints,back,blank)
 const firstRead=intro&&!state.mastered.length&&state.cards.every(v=>stageOf(v)===0)
 const title=stage===7?(partial?(range?'Verse range':'Verse number'):'Name the verse'):stage===6?'Recite again':stage===5?(isDue(c,displayedDay)?'Review':'Early review'):intro?(firstRead?'Read it slowly':'Read it'):stages[stage]
 const result=typed&&back?typing.feedback(c,blanks,assisted,identify,partial):{}
 const ref=`<h2>${result.ref??esc(c.ref)}</h2>`
 // Only render the answers after the learner has flipped the card.
 const words=result.words??(back&&assisted?help.html:esc(c.words))
 const text=`<p>${words}</p>`
 const writing=typed&&!back&&(!assisted||blanks.length>0)
 const label=writing?'Check answer':partial?(range?'Reveal range':'Reveal number'):identify?'Reveal reference':'Reveal verse'
 const cue=partial?(range?'Which verses?':'Which verse number?'):!identify&&hints&&!help.canHint?'Read it through once more':identify?'Which book, chapter and verse?':assisted?'Say the missing words':'Recite the verse'
 const refHints=[bookOf(c),c.ref.split(':')[0]]
 const showHint=stage===7?false:identify?hints<2:help.canHint
 const gapTip=writing&&assisted?'<div class="gap-tip">Type each word · Space moves ahead</div>':''
 const numberPrompt=partial&&!back?`<h2>${esc(partial.split(':')[0])}:${writing?typing.numberField(range):'<span class="number-blank" role="img" aria-label="blank">___</span>'}</h2>${text}`:''
 const prompt=intro||back?ref+text:partial?numberPrompt:identify?text+(hints?`<strong>${esc(refHints[hints-1])}</strong>`:''):ref+gapTip+(help.html?`<p>${help.html}</p>`:'')
 const input=writing&&!assisted&&!partial?typing.field(identify):''
 const comparison=result.html||''
 const instruction=writing?'':cue
 const actions=intro?`${btn('understand:'+c.id,'Understand this verse',icon('book-open')+'Understand this verse','reveal study-link understand')}${btn('skip','I already know this','I already know this '+icon('arrow-right'),'skip')}`:
 back?`${comparison}${hints?'<small>Hint used · Try again later without help</small>':!typed&&!state.days.length?'<small>How much did you remember on your own?</small>':''}
 <div class="ratings">${btn('miss','Not yet','Not yet')}${btn('almost','Almost','Almost')}${btn('right','Got it','Got it')}</div>`:
 `${input}${instruction?`<div class="cue">${instruction}</div>`:''}<div class="answer-row">${btn('flip',label,label,'reveal')}${showHint?btn('hint','Hint',icon('lightbulb')+(hints?'More':'Hint'),'hint'):''}</div>`
 const complete=page&&finishedReview&&!cards.some(v=>isDue(v,displayedDay))
 const nextDue=page?reviewStatus(cards,displayedDay):''
 return `<div class="study"><div class="deck">
 ${complete?sessionCard('Reviews complete',retry?esc(retry.ref)+' is ready in Practice.':nextDue,'page:0','Go to Practice',btn('early','Review early','Review early','option')):`
 <div class="card lesson ${typed?'typing':''} ${intro?'intro':''} ${back?'back':''} ${typed||intro||back||asksReference(c)||assisted||hints?'words':''}" style="background-image:url('./${c.id%5}.webp')">
 <div class="top"><span>NIV</span><strong>${title}</strong>${btn('bookmark',c.star?'Remove bookmark':'Bookmark verse',icon('bookmark'),c.star?'marked':'')}</div>
 <div class="face" aria-live="polite"><div id="card-prompt">${prompt}</div>
 ${actions}</div></div>
 <div class="controls">${!intro&&back?contextButton(c,'saved-study'):btn('shuffle','Shuffle queue',icon('shuffle')+'Shuffle','named-control')}
 <div>${btn('prev','Previous verse',icon('chevron-left'))}<span class="position">${cards.indexOf(c)+1} / ${cards.length}</span>${btn('next','Next verse',icon('chevron-right'))}</div>
 ${removeButton(c)}</div>
 ${page?`<p role="status">${nextDue}</p>`:counter(state,displayedDay,grapes)}`}</div>
 <section class="queue"><h2>${page?'Review':'Practice'} queue <b>${cards.length}</b></h2>${starterLocked(state)?starterProgress():''}${group?'<small class="starter-total">Practice cycles through '+groupLabel()+' verses. Finish one to bring in the next, or tap any verse to swap it in.</small>':''}<div class="rows">${cards.map((v,i)=>{
 const label=hidden?'Card '+(i+1):esc(v.ref)
 const due=page?(isDue(v,displayedDay)?'Due':dateFormat.format(new Date(v.due))):group&&v.n!==3&&!group.includes(v)?'Waiting':stages[stageOf(v)]
 return btn('select:'+v.id,label+' · '+due,badge(v)+`<span>${label}</span><small class="dots">${due}</small>`,v===c?'selected':'')
 }).join('')}</div></section></div>`
}
function removeButton(c,libraryView=false){
 // Never reveal the answer through a practice button's title or accessible name.
 const label=libraryView?'Remove '+esc(c.ref):'Remove verse'
 return btn('delete:'+c.id,label,icon('trash-2')+'Remove',libraryView?'remove-verse':'named-control remove-verse')
}
function library(){
 return `<div class="filters">${btn('all','All verses','All verses',!filter?'active':'')}${btn('stars','Bookmarked',icon('bookmark')+'Bookmarked',filter?'active':'')}</div>`+
 (state.cards.filter(c=>!filter||c.star).map(c=>`<section class="item">${badge(c)}<div>
 <span class="verse-heading"><span><strong>${esc(c.ref)}</strong> · NIV</span>${btn('star:'+c.id,c.star?'Remove bookmark':'Bookmark',icon('bookmark'),c.star?'marked':'')}</span>
 <p>${esc(c.words)}</p><span class="verse-actions">${contextButton(c,'saved-study')}${btn('open:'+c.id,c.n===3?'Review':'Practice',(c.n===3?'Review':'Practice')+icon('arrow-right'))}${removeButton(c,true)}</span>
 </div></section>`).join('')||'<p>No verses here yet.</p>')
}
function renderHeader(){
 const control=$('header :focus-visible')?.dataset.do
 $('header').innerHTML=`<div class="wrap"><div class="brand"><img src="./logo.svg" alt="">Abide</div><nav>${tabs.map((t,k)=>btn('page:'+k,t,icon(['layers','rotate-ccw','book-open','house'][k])+t,k===page?'chosen':'')).join('')}${btn('more','Discover',icon('compass')+'Discover','discover')}</nav><div class="tools">${helpButton(tabTips[page])}${btn('streak','Daily streak',icon('flame')+streak()+' day'+(streak()===1?'':'s'),'streak')}${googleReady&&!account?btn('signin','Sign in with Google',icon('user-round'),'account-btn'):''}${btn('settings','Settings',icon('settings'))}</div></div>`
 $('nav .chosen')?.setAttribute('aria-current','page')
 if(control)$(`header [data-do="${control}"]`)?.focus({preventScroll:true})
}
function focusCard(preventScroll=false){
 $('.ratings button, .card .reveal, .empty button')?.focus({preventScroll})
}
function render(keepDaily=false){
 if(!observed.has(state)){
  if(resumeQuests(state,day()))save()
  else{track(state,day(),true);observed.add(state)}
 }
 if(!state.album?.start||state.mastered.length&&!state.album.first)recordAlbum(state,day(),true)
 document.documentElement.dataset.scarf=state.scarf||'plain'
 // Only restore keyboard focus. A touchscreen flip should keep the
 // beginning of a long passage in view, even when ratings are below it.
 const control=$('main :focus-visible')?.dataset.do
 displayedDay=day()
 renderHeader()
 if(repeat&&(repeat.page!==page||!state.cards.includes(repeat.card)))repeat=null
 const banner=testing?'<div class="testing-banner">Testing mode · Unsaved'+btn('test-exit','Exit testing mode','Exit')+'</div>':''
 $('main').innerHTML=banner+(repeat?repeatCard(typing.enabled()):`<div class="title"><h1>${page<=1?dailyButton():page===3?'My village':tabs[page]}</h1>${starterLocked(state)?page<=1?'':starterProgress():btn('new','Add verse','Add verse','primary')}</div>`+
 (page===0&&queue().length?invitation():'')+(page===3?fruitBar(true)+village(state.mastered.length,state.days.length,sceneFlags(state,day()),balance(state),state.cards.some(c=>c.n===3),readyPlaces):page===2?library():study())+
 (page===0&&!starterLocked(state)&&(keepDaily||available().length)?`<div class="subtitle"><h2>Recommended for you</h2>${btn('more','View all','View all'+icon('arrow-right'))}</div>${fruitBar()}${recs(keepDaily)}`:'')+(page===0?quickActions():'')+`<footer>New International Version (NIV) · ${btn('copyright','Copyright information','Copyright information')}</footer>`)
 if(page===3){
  $('.village').addEventListener('placefocus',({detail:{key,focus}})=>{
   const area='building:'+key
   if(!helpCopy(area))return
   focus.querySelector('[data-pip-help]')?.remove()
   focus.querySelector('[data-dismiss]')?.insertAdjacentHTML('beforebegin',helpButton(area))
   guide(area)
  })
  $('.village').addEventListener('homeoffer',event=>houseOffer(event.detail))
  mountVillage($('.village'),()=>{
   const status=harvestStatus()
   act(status?'collect':'farm')
  },harvestStatus(),openMapMenu)
  const pendingSites=openings.get(state)
  if(pendingSites?.length){
   const owner=state
   reveal($('.village'),pendingSites,remaining=>{
    if(remaining?.length)openings.set(owner,remaining)
    else openings.delete(owner)
   })
  }
  if(android&&!testing)$('.v-reward').insertAdjacentHTML('beforeend',btn('widget','Add home screen widget',icon('plus')+'Add home screen widget','option'))
 }
 if(android&&!testing){
  android.practiceToday?.(state.days.includes(displayedDay))
  updateWidget(state.mastered.length,state.days.length,undefined,sceneFlags(state,day()))
 }
 if(repeat){
  const turn=repeat
  bindRepeat(turn.card,esc,()=>{
   if(repeat!==turn)return
   repeat=null
   render()
   showCard(true)
   focusCard(true)
  })
  return
 }
 const typingCard=$('.card.typing')
 if(typingCard)typing.bind(typingCard)
 if(page===0&&queue().length>1)enableSwipe($('.study .card'))
 const rows=$('.rows'),selected=$('.rows .selected')
 if(selected)rows.scrollTop=selected.getBoundingClientRect().top-rows.getBoundingClientRect().top-(rows.clientHeight-selected.clientHeight)/2
 for(const button of document.querySelectorAll('.face button'))button.setAttribute('aria-describedby','card-prompt')
 if(control){
  const action=control.split(':')[0]
  if(['begin','skip','flip','right','almost','miss','select','open'].includes(action))focusCard()
  else if(action==='page')$('nav .chosen')?.focus({preventScroll:true})
  else $(`main [data-do="${control}"]`)?.focus({preventScroll:true})
 }
}
function dialog(title,body){
 const area=menuKey(title)
 modal.innerHTML=`<div class="modalTitle"><h2 id="dialog-title" tabindex="-1">${title}</h2>${btn('close','Close',icon('x'))}</div>${body}`
 if(area)modal.querySelector('.modalTitle').insertAdjacentHTML('beforeend',helpButton(area))
 modal.setAttribute('aria-labelledby','dialog-title')
 if(modal.open)$('#dialog-title').focus({preventScroll:true})
 else modal.showModal()
 modal.scrollTop=0
 if(area?.startsWith('building:'))guide(area)
}
const refKey=value=>normalize(canonicalReference(value)||value)
function cardId(preferred){
 const ids=new Set(state.cards.map(c=>c.id))
 if(preferred!==undefined&&!ids.has(preferred))return preferred
 let fresh=Date.now()
 while(ids.has(fresh))fresh++
 return fresh
}
// A nested dialog preserves Discover's filters, scroll position and loaded
// batches, including when users close the form with their device Back button.
function overlay(cls,body){
 const pane=document.createElement('dialog')
 pane.className=cls
 pane.innerHTML=body
 const tip={'context-sheet':'Verse context','custom-verse':'Add verse','reward-verse':'Upgrade verse'}[cls]
 if(tip)pane.querySelector('.modalTitle').insertAdjacentHTML('beforeend',helpButton(tip))
 const heading=pane.querySelector('h2')
 heading.id||=cls+'-title'
 pane.setAttribute('aria-labelledby',heading.id)
 const host=$('dialog[open].custom-verse')|| (modal.open?modal:document.body)
 host.append(pane)
 pane.onclose=()=>pane.remove()
 pane.showModal()
 return pane
}
function confirmPractice(reference,saveCard,cost){
 const active=state.cards.filter(c=>c.n<3).length
 if(active<5)return saveCard()
 const pip=guideLamb(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 const warning=overlay('queue-warning',`<h2 style="display:flex;align-items:center;gap:12px">
 <svg aria-hidden="true" viewBox="-54 -79 108 90" style="width:72px;height:60px">${pip}</svg>Pip’s tip</h2>
 <p id="practice-limit">You’re learning ${active} verses. We’ll practice ${groupLabel()} at a time. Each time you memorize one, another takes its place.</p>
 <p>Add <strong>${esc(reference)}</strong> anyway?</p>
 <button class="primary">Add anyway · ${costLabel(cost)}</button><button class="option" autofocus>Keep practicing</button>`)
 warning.setAttribute('aria-describedby','practice-limit')
 warning.querySelector('.primary').onclick=()=>{
  warning.close()
  saveCard()
 }
 warning.querySelector('.option').onclick=()=>warning.close()
}
function custom(){
 const pane=overlay('custom-verse',`<div class="modalTitle"><h2>Add verse</h2><button aria-label="Close">${icon('x')}</button></div>
 <form><label>Verse reference<input required maxlength="60" placeholder="e.g. Matthew 5:9"></label><a target="_blank" rel="noopener">Find in the NIV on Bible Gateway ${icon('external-link')}</a><label>Verse text (NIV)<textarea required maxlength="1500" rows="5" placeholder="Paste the New International Version text here"></textarea></label><small>Daily picks and personal entries are free. Other catalog passages cost 2 fruit the first time. Check other passages against the NIV before saving. ${testing?'Test verses disappear when you exit.':account?'Your text syncs to your account.':'Your text stays in this browser.'}</small><button class="primary">Add to practice</button></form>`)
 pane.querySelector('.modalTitle button:not(.pip-help)').onclick=()=>pane.close()
 const r=pane.querySelector('input'),t=pane.querySelector('textarea')
 let match
 r.oninput=()=>{
  const reference=canonicalReference(r.value)
  pane.querySelector('a').href=nivLink(reference||r.value)
  const ref=refKey(r.value)
  r.setCustomValidity(state.cards.some(c=>ref===refKey(c.ref))?'Already in My verses.':reference?'':'Enter a valid reference using the full book name, like Matthew 5:9 or Romans 8:38–39.')
  t.setCustomValidity('')
  if(match)t.value=''
  match=catalog.find(c=>normalize(c.ref)===ref)
  const cost=match?versePrice(match.ref):0
  pane.dataset.cost=cost
  pane.querySelector('.primary').textContent='Add to practice · '+costLabel(cost)
  t.readOnly=!!match
  if(match)t.value=match.words
 }
 r.oninput()
 t.oninput=()=>t.setCustomValidity('')
 pane.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  if(!t.value.trim()){t.setCustomValidity('Enter the NIV text.');t.reportValidity();return}
  const reference=canonicalReference(r.value)
  const suggested=catalog.find(c=>normalize(c.ref)===normalize(reference))
  startPassage(pane,reference,suggested,t.value.trim(),()=>{r.oninput();r.reportValidity()})
 }
}
// Personal entries and the vineyard share duplicate, cost, queue and save rules.
function startPassage(pane,reference,suggested,words,duplicate){
 const cost=suggested?versePrice(suggested.ref):0
 if(cost>Number(pane.dataset.cost)){
  if(duplicate)pane.querySelector('input').oninput()
  else pane.close()
  return toast('Today’s recommendations changed. Check the price before adding.')
 }
 if(suggested&&!afford(suggested.ref))return
 confirmPractice(reference,()=>{
  if(!pane.open)return
  const existing=state.cards.find(c=>refKey(c.ref)===normalize(reference))
  if(existing){
   if(duplicate)return duplicate()
   pane.close()
   return act('open:'+existing.id)
  }
  const old=structuredClone(state)
  if(suggested&&!acquireVerse(suggested.ref,cost))return
  if(!suggested)grant(state,reference)
  state.cards.unshift({id:cardId(suggested?.id),ref:reference,words,n:0})
  state.last=state.cards[0].id
  state.focus=focused().map(c=>c.id)
  if(save()===false){state=old;track(state,day(),true);return}
  page=0;id=state.last;resetAttempt();pane.close();modal.close();render()
  toast('Added to Practice · '+costLabel(cost))
  window.scrollTo(0,0)
 },cost)
}
function pick(k){
 const card=available().find(v=>v.id===k)
 if(!card)return
 const feed=modal.open
 const reading=feed&&modal.querySelector('.today-reading,.mill-readings')
 if(!reading&&starterLocked(state))return
 if(reading&&reading.dataset.day!==day())return dailyReading()
 const button=$(reading?`:is(.today-reading,.mill-readings) [data-do="pick:${k}"]`:feed?`dialog[open] [data-do="pick:${k}"]`:`.recs [data-do="pick:${k}"]`)
 if(!button)return
 const cost=versePrice(card.ref)
 if(cost>Number(button.dataset.cost)){
  button.outerHTML=pickButton(card,false)
  return toast('Today’s recommendations changed. Check the price before adding.')
 }
 if(!afford(card.ref))return
 confirmPractice(card.ref,()=>{
  if(!button.isConnected||!available().includes(card))return
  if(reading&&reading.dataset.day!==day())return dailyReading()
  const old=structuredClone(state)
  if(!acquireVerse(card.ref,cost))return
  const top=button.getBoundingClientRect().top
  state.cards.push({id:cardId(card.id),ref:card.ref,words:card.words,n:0})
  if(!page)state.last=current()?.id
  if(save()===false){state=old;track(state,day(),true);return}
  render(!feed)
  if(feed){
   if(modal.querySelector('.verse-nursery'))return visitEstate('nursery')
   button.closest('article,.today-reading')?.querySelector('.later-button')?.remove()
   button.outerHTML=reading?dailyPickButton(card,true,cost):pickButton(card,true,cost)
   refreshWallet()
  }else{
   const saved=$(`.recs [data-do="pick:${k}"]`)
   window.scrollBy(0,saved.getBoundingClientRect().top-top)
   toast('Added to Practice · '+costLabel(cost))
  }
 },cost)
}
function update(rated=false,importDays=false){
 if(!page){
  state.last=current()?.id
  state.focus=focused().map(c=>c.id)
 }
 save(rated,importDays);render()
}
function guide(area,reset=false,manual=false){
 if(testing&&!manual&&!reset&&!area.startsWith('building:'))return
 visit(area,account?.id,{reset,manual,temporary:testing,copy:helpCopy(area),locked:starterLocked(state),
  empty:state.cards.length===0,hasReview:state.cards.some(c=>c.n===3),
  harvest:harvestStatus(),cart:state.fruit.upgrades.includes('vines')})
}
function leavesIntro(card){
 return starterLocked(state)&&starters.some(s=>s.ref===canonicalReference(card.ref)&&!state.mastered.includes(s.ref))
}
function confirmRemoval(card){
 const hidden=page===0&&!back&&asksReference(card)
 const listed=catalog.some(v=>v.ref===card.ref)
 const info=leavesIntro(card)?'You can choose your own verses now and add this one back for free.':
  listed?'You can add it again for free.':'Save a copy of your verse text if you want to add it again.'
 dialog(hidden?'Remove this verse?':'Remove '+esc(card.ref)+'?',`<p>This clears the card and its practice progress. You keep your fruit and village.</p>
 <p>${info}</p><div class="remove-actions">${btn('close','Cancel','Cancel','option')}
 ${btn('remove:'+card.id,'Remove verse','Remove','primary')}</div>`)
 $('.remove-actions .option').focus({preventScroll:true})
}
function navigate(k){
 repeat=null
 const leaving=page<=1&&k===3?current():null
 const resume=page===3&&suspended?.page===k&&suspended.owner===state&&
  suspended.day===day()&&state.cards.includes(suspended.card)&&stageOf(suspended.card)===suspended.stage
 if(leaving)suspended={owner:state,card:leaving,stage:stageOf(leaving),page,day:day()}
 finishedReview=false
 clearTimeout(timer)
 $('aside').textContent=''
 window.scrollTo(0,0)
 page=k
 id=resume?suspended.card.id:k===0?state.last:undefined
 filter=false
 if(!leaving&&(!resume||current()!==suspended.card))resetAttempt()
 if(resume)suspended=null
 render()
 guide(tabTips[k])
}
function focusVineyard(){
 $('.village')?.dispatchEvent(new CustomEvent('focusvineyard'))
}
function openMapMenu(place){
 if(place==='site250')return act('chapel')
 if(place==='site5')return dailyReading()
 if(place==='vineyard'||place.startsWith('site'))return openWorkshop('farm','cultivation',place)
 if(upgrades.some(item=>item.home&&item.id===place))return openWorkshop('homes',undefined,place)
 if(place==='cottage')return checklist()
 return act('place:'+place)
}
// Keep the originating building and its Pip tip through tab and wallet updates.
function openWorkshop(tab,path,place){
 if(!place&&modal.open)place=modal.querySelector('.workshop')?.dataset.building
 const name=place&&helpCopy('building:'+place)?.[0]
 dialog(name||'Village upgrades',workshop(state,day(),countdown(),tab,path))
 if(name)modal.querySelector('.workshop').dataset.building=place
}
const habitatDetails={
 coop:'Two hens live here.',chicks:'Two chicks joined the flock.',
 sheep:'Two sheep graze here.',lambs:'Two lambs have a place to sleep.',
 fishing:'A fisherman casts from shore.',dock:'A boat rests by the new dock.'
}
function finishedPurchase(item,sample=''){
 return `<div class="purchase-done">${sample}<span class="purchase-check" role="img" aria-label="Owned">✓</span><span><b>${item.name}</b><small>${habitatDetails[item.id]||'Installed'}</small></span></div>`
}
function visitEstate(place){
 modal.close()
 if(['trellis','arbor'].includes(place))return focusVineyard()
 if(place==='pip')return dialog('Pip’s Hut',hut(state))
 if(garment(place))return dialog('Pip’s wardrobe',wardrobe(state))
 const habitat=Object.keys(habitats).find(id=>place===id||habitats[id]===place)
 if(habitat){
  const base=estateItems.find(item=>item.id===habitat)
  const extra=estateItems.find(item=>item.id===habitats[habitat])
  const owned=ownsEstate(state,extra.id)
  const card=catalog.find(c=>c.ref==='Matthew 4:19')
  const art=animalSite(habitat,owned,false)
  const frame=habitat==='fishing'?'-115 -85 230 113':habitat==='coop'?'-60 -55 125 75':'-59 -45 118 68'
  const upgrade=owned?finishedPurchase(extra):btn('place:'+extra.id,'Preview '+extra.name,'Preview '+extra.name+' · −'+extra.cost+' fruit','option')
  const reading=habitat==='fishing'?'<div class="shore-reading">'+passage(card)+'</div>':''
  return dialog(base.name,'<svg class="habitat-portrait" aria-hidden="true" viewBox="' + frame + '" stroke-linejoin="round" stroke-linecap="round" style="background:'+(habitat==='fishing'?'#8bc9c8':'#dfe6a7')+';border-radius:16px">'+art+'</svg>'+finishedPurchase(base)+upgrade+reading)
 }
 if(place==='trees'||estateItems.some(item=>item.species&&item.id===place))return planting(state,dialog)
 if(place==='gate')return gate(state,dialog,name=>{
  const old=state.vineyardName
  const clean=sanitizeName(name)
  if(!clean)return false
  state.vineyardName=clean
  if(save()===false){state.vineyardName=old;return false}
  return true
 })
 if(place==='hall')return hall(state,dialog)
 if(place==='bell'&&testing)return dialog('Bell Tower','<p>Daily reminders are available in the Android app. Exit testing mode to set one on your phone.</p>')
 if(place==='bell')return bell(dialog)
 if(['mason','paths','bridge','walls'].includes(place)){
  return dialog('Stonemason',estateItems.filter(item=>item.parent==='mason').map(item=>{
   const sample='<svg class="masonry-sample" viewBox="-115 -107 230 130" aria-hidden="true">'+stoneSample(item.id).replaceAll('mason-paving','sample-'+item.id)+'</svg>'
   if(ownsEstate(state,item.id))return finishedPurchase(item,sample)
   const locked=item.id==='walls'&&!ownsEstate(state,'gate')
   const detail=(locked?'Build Village Gate first · ':'')+'−'+item.cost+' fruit'
   return '<button class="property-row" data-do="place:'+item.id+'">'+sample+'<span>'+item.name+'<small>'+detail+'</small></span></button>'
  }).join(''))
 }
 if(place==='market')return act('shop:market')
 if(place==='treasury')return treasury(state,dialog,esc,target=>{
  const old=state.target
  if(target)state.target=target
  else delete state.target
  if(save()===false)state.target=old
  visitEstate('treasury')
 },readyPlaces)
 if(place==='scriptorium')return scriptorium(state,day(),day(-1),dialog,esc,learnedContext)
 if(place==='tower')return tower(state,catalog,day(),dialog,esc,learnedContext)
 if(place==='press')return press(state,catalog,dialog,esc,passage)
 if(place==='nursery')return nursery(state,catalog,dialog,esc,passage)
 if(place==='school')return school(state,dialog,typing,(size,extra)=>{
  const selected=suspended?.owner===state?suspended.card.id:state.mix?.resume??state.last
  const old={groupSize:state.groupSize,extraClues:state.extraClues,focus:state.focus}
  state.groupSize=size
  state.extraClues=extra
  state.focus=focused(selected).map(c=>c.id)
  if(save()===false){Object.assign(state,old);return}
  modal.close()
  render()
  toast('Practice settings saved')
 })
 if(place==='forge')return forge(state,dialog,esc)
 if(place==='library'){
  recommendations(day())
  return libraryThemes({state,catalog,dialog,esc,
   preview:themes=>recommend(catalog,state.cards,day(),dailyHistory,themes).picks,
   apply:themes=>{
    const old=state.themes
    state.themes=Object.keys(themes).length?themes:undefined
    if(save()===false){state.themes=old;return}
    recommendations(day())
    modal.close();render();toast('Library themes saved')
   }})
 }
 if(place==='scholar'){
  const last=suspended?.owner===state?suspended.card:state.cards.find(c=>c.id===state.last)
  const current=last&&(!asksReference(last)||back)?last:null
  return scholar({catalog,cards:state.cards,current,esc,dialog,openContext})
 }
 if(place==='vineyard')return openMapMenu(place)
 if(place==='cottage')return checklist()
 if(place==='well')return well(state,day(),day(-1),dialog)
}
function refreshWorkshop(){
 act($('.path-menu [aria-pressed=true]')?.dataset.do||$('.workshop').dataset.shop)
}
function scripturePlaque({ref,name}){
 if(!ref)return
 const known=state.mastered.includes(ref)
 const saved=state.cards.find(c=>canonicalReference(c.ref)===ref)||state.cards.find(c=>{
  const numbers=new Set()
  addMastery(numbers,c.ref)
  return numbers.has(ref)
 })
 const card=catalog.find(c=>c.ref===ref)
 const locked=starterLocked(state)&&!saved
 const action=saved?'Practice '+esc(saved.ref):'Add to Practice · '+costLabel(versePrice(ref))
 const pane=overlay('reward-verse',`<div class="modalTitle"><h2>${ref}</h2><button aria-label="Close">${icon('x')}</button></div>
  <p class="unlock-note">${known?'✓ Learned · ':'Memorize for '}${name}</p>
  <blockquote>${esc(card.words)}</blockquote>
  ${known?'':locked?'<p>Finish your three starter verses to add this passage.</p>':'<button class="primary">'+action+'</button>'}
  <div class="verse-links">${contextButton(card,'study')}<a href="${nivLink(ref)}" target="_blank" rel="noopener noreferrer">Read in NIV ${icon('external-link')}</a></div>`)
 pane.querySelector('.modalTitle button:not(.pip-help)').onclick=()=>pane.close()
 pane.dataset.cost=versePrice(ref)
 const learn=pane.querySelector('.primary')
 if(learn)learn.onclick=()=>{
  if(saved){pane.close();return act('open:'+saved.id)}
  startPassage(pane,ref,card,card.words)
 }
}
async function offerTesting(slot){
 if(slot&&await ownerSample(client,account.id)&&slot.isConnected)
  slot.innerHTML=btn('test-mode','Testing mode','Testing mode · Unlocked village'+icon('chevron-right'),'option')
}
async function enterTesting(){
 const button=modal.querySelector('[data-do="test-mode"]')
 if(!account||!modal.open||!button||button.disabled||testing)return
 button.disabled=true
 const row=await ownerSample(client,account.id,true)
 if(!modal.open||!button.isConnected||testing)return
 button.disabled=false
 if(!row?.sample)return toast('Could not verify testing access. Check your connection.')
 if(!sync||checking||importing||sync.dirty()||syncStatus!=='saved')
  return toast('Wait for your progress to sync, then try again.')
 let fresh
 try{fresh=sampleProgress(row.sample,day())}
 catch{return toast('Could not load the test village.')}
 // No path back to a writable account in this page. Exit reloads the real library.
 testing=true
 sync.stop()
 sync=null
 pending=oldLibrary=dismissedReview=dailyHistory=historyOwner=undefined
 memoryOnly=true
 state=fresh
 resetAttempt()
 modal.close()
 page=3
 navigate(3)
}
function act(action){
 if(action==='test-mode')return enterTesting()
 if(testing){
  if(action==='test-exit')return location.reload()
  if(action==='settings')return dialog('Testing mode',updateSettings()+'<p>This unlocked village is temporary. Exit or refresh to return to your saved progress.</p>'+typing.settings()+btn('test-exit','Exit testing mode','Exit testing mode','primary'))
  if(['transfer','copy','restore','confirm','merge','claim','migrate','erase','destroy','retry','reload','widget','reminders','signout'].includes(action.split(':')[0]))return
 }
 const [a,num]=action.split(':'),k=Number(num),c=current(),list=queue(),v=state.cards.find(c=>c.id===k)
 let firstMastery,buildingUnlocked=false
 const next=delta=>list[(list.indexOf(c)+delta+list.length)%list.length]?.id
 if(starterLocked(state)&&a==='custom')return
 if(a==='chapel'&&page===3&&state.mastered.length>=250)return chapel(state,catalog,dialog,esc)
 if(a==='album'&&ownsEstate(state,'pip'))return scrapbook(state,dialog)
 if(a==='wardrobe'&&ownsEstate(state,'pip'))return dialog('Pip’s wardrobe',wardrobe(state))
 if(a==='scarf'&&ownsEstate(state,'pip')&&(num==='plain'||garment(num)&&ownsEstate(state,num))){
  const old=state.scarf
  if(num==='plain')delete state.scarf
  else state.scarf=num
  if(save()===false)state.scarf=old
  render()
  return act('wardrobe')
 }
 if(a==='shop')return dialog(num==='market'?'Market Square':'Vineyard shop',btn('farm','Farm upgrades','Farm upgrades','option')+shopHTML(state,readyPlaces))
 if(a==='place'||a==='construct'){
  const item=estateItems.find(e=>e.id===num)
  if(!item||!readyPlaces.has(num))return
  if(ownsEstate(state,num))return visitEstate(num)
  if(a==='place')return dialog(item.name,garment(num)?fitting(state,item):placeHTML(state,num))
  if(!modal.open||!modal.querySelector('[data-do="construct:'+num+'"]'))return
  if(syncStatus==='conflict')return toast('Resolve the save conflict before building.')
  const old=structuredClone(state)
  if(!buyEstate(state,num,day()))return dialog(item.name,garment(num)?fitting(state,item):placeHTML(state,num))
  if(garment(num))state.scarf=num
  if(save()===false){state=old;modal.close();return render()}
  modal.close()
  if(!garment(num))openings.set(state,[num])
  render()
  if(garment(num))act('wardrobe')
  toast(item.name+' · −'+item.cost+' fruit')
  return
 }
 if(a==='guide'){modal.close();return guide('practice',true)}
 if(a==='quest')return checklist(num)
 if(a==='daily'){checklist();if(page!==3)guide('daily');return}
 if(a==='daily-practice'||a==='daily-review')return startTask(a==='daily-review')
 if(['later-save','later-remove'].includes(a)&&ownsEstate(state,'nursery')){
  const card=available().find(item=>item.id===k)
  if(!card)return
  const old=state.later||[]
  state.later=a==='later-save'?[...new Set([...old,card.ref])]:old.filter(ref=>ref!==card.ref)
  if(save()===false){state.later=old;return}
  if(modal.open&&modal.querySelector('.verse-nursery'))return visitEstate('nursery')
  for(const el of document.querySelectorAll('.later-button[data-do$=":'+k+'"]'))el.outerHTML=laterButton(card)
  toast(a==='later-save'?'Saved in Verse Nursery':'Removed from Nursery')
  return
 }
 if(a==='drill'&&ownsEstate(state,'forge')&&v&&hardest(state.cards).includes(v)){
  modal.close()
  resetAttempt()
  finishedReview=false
  id=k
  page=v.n===3?1:0
  window.scrollTo(0,0)
  render()
  return
 }
 if(a==='context-pick'||a==='manual'){
  const panel=modal.querySelector('.today-panel')
  if(!modal.open||!panel)return
  if(panel.dataset.day!==day())return checklist()
  const pick=a==='manual'?Number(panel.querySelector('#manual-reading')?.value):k
  if(a==='context-pick'&&!dailyCards.some(c=>c.id===pick))return
  return openContext(catalog.find(c=>c.id===pick),true)
 }
 if(a==='daily-read')return dailyReading()
 if(a==='rewards'){
  navigate(3)
  return act('path:capacity')
 }
 if(a==='path'&&Object.hasOwn(paths,num)&&page===3){
  return openWorkshop('farm',num)
 }
 if((a==='tier'||a==='plaque')&&page===3&&modal.open&&modal.querySelector('.workshop')){
  const item=tiers().find(t=>t.id===num)
  if(!item)return
  if(a==='plaque')return scripturePlaque(item)
  const before=structuredClone(state)
  if(!buyTier(state,num,day()))return
  if(save()===false){state=before;track(state,day(),true);return}
  modal.close()
  render()
  return toast(item.name+' · '+costLabel(item.cost))
 }
 if(['farm','homes','decor'].includes(a)){
  openWorkshop(a)
  if(!modal.querySelector('.workshop').dataset.building)guide('farm')
  return
 }
 if(a==='collect'){
  const before=structuredClone(state)
  const amount=harvest(state,day())
  if(amount){
   if(save()===false){state=before;track(state,day(),true);return}
   refreshWallet()
   if(modal.open&&$('.workshop'))refreshWorkshop()
   if(!modal.open)toast('Harvested +'+amount+' fruit')
  }
  return
 }
 if(a==='upgrade'||a==='locate'||a==='toggle'){
  const item=upgrades.find(u=>u.id===num)
  if(!item||page!==3)return
  if(a==='locate'){
   if(!(item.home||item.decor)||!visibleUpgrades(state.fruit).includes(num))return
  }else if(a==='toggle'){
   if(!toggleDecor(state,num))return
  }else{
   const original=structuredClone(state)
   if(!upgrade(state,num))return
   if(save()===false){state=original;track(state,day(),true);return}
  }
  modal.close()
  if(a==='upgrade')render()
  else if(a!=='locate')update()
  if(item.decor){
   const visible=visibleUpgrades(state.fruit).includes(num)
   $('.village').dispatchEvent(new CustomEvent('focusdecor',{detail:num}))
   if(a!=='locate')toast(item.name+' · '+(a==='upgrade'?costLabel(item.cost):visible?'Shown':'Hidden'))
   return
  }
  if(item.home||item.goal){
   $(item.home?`[data-home="${item.id}"]`:`[data-find="${item.goal}"]`)?.click()
   $('.v-map')?.scrollIntoView({block:'center'})
  }else focusVineyard()
  if(a==='locate')return
  return toast(item.name+' · '+costLabel(item.cost)+(item.home?'':' · '+dailyYield(state)+' per harvest'))
 }
 if(a==='study')return openContext(catalog.find(card=>card.id===k))
 if(a==='understand'&&page===0&&c&&v===c&&!stageOf(c)&&!repeat)return openContext(c,false,true)
 if(a==='saved-study')return openContext(v)
 if(a==='close')return modal.close()
 if(a==='signin'&&googleReady&&!account)return googleDialog(dialog)
 if(a==='signout')return signOut()
 if(a==='claim')return claim()
 if(a==='migrate')return migrate()
 if(a==='retry')return sync.retry()
 if(a==='reload'){if(confirm('Discard unsynced changes and load the current account?')){sync?.discard();sync=null;location.reload()}return}
 if(a==='erase')return dialog('Delete Abide account?',`<p>Delete all synced verses, bookmarks, streak history for ${esc(account.email)}? This cannot be undone. Signing in again starts a new library.</p>${btn('destroy','Permanently delete','Permanently delete','primary')}`)
 if(a==='destroy')return erase()
 if(a==='custom')return custom()
 if(a==='widget'&&android){
  try{android.pinWidget()}
  catch{dialog('Add home screen widget','<p>Touch and hold an empty space on your home screen, tap Widgets, then drag the Abide widget onto your home screen.</p>')}
  return
 }
 if(a==='check-update')return updater.check()
 if(a==='update-web'&&!android)return location.reload()
 if(a==='update-apk'&&android){
  try{if(android.downloadUpdate())return}catch{}
  if(modal.open)return updater.failed()
  return toast('Open dy2nd.github.io/Abide/ in your browser to update.')
 }
 if(a==='share')return shareApp()
 if(a==='link')return copyLink()
 if(a==='more'||a==='new'){browse();return guide('discover')}
 if(a==='transfer')return transfer()
 if(a==='copy')return copyProgress()
 if(a==='restore')return restore()
 if(a==='confirm'||a==='merge'){state=a==='merge'?mergeBackup(state,pending):replacement(pending);pending=undefined;page=0;id=state.last;resetAttempt();modal.close();update(false,true);return toast('Progress imported')}
 if(a==='install'){
  modal.close()
  if(installPrompt){
   const prompt=installPrompt
   installPrompt=null
   prompt.prompt().catch(()=>installHelp())
  }else installHelp()
  return
 }
 if(a==='reminders'&&android?.reminderTime)return reminders(dialog)
 if(a==='settings'){
  dialog('Settings',`${updateSettings()}${accountSettings()}${account?'<div id="testing-option"></div>':''}
 ${typing.settings()}
 ${btn('share','Share Abide','Share Abide'+icon('share-2'),'option')}
 ${btn('guide','Restart first-visit tips','Restart first-visit tips'+icon('rotate-ccw'),'option')}
 <details class="quick-guide"><summary>How to use Abide</summary>
 <h3>Practice</h3><p>Tap Understand this verse, read the notes, then tap Got it at the bottom. Try the reference and verse together from memory. This extra try is ungraded. We’ll rotate through ${groupLabel()} verses. Each time one comes back, try the missing number, words or reference before you reveal the answer.</p>
 <h3>Review</h3><p>Try the verse again tomorrow. Almost sends it back to Practice for one more try. Not yet brings back clues.</p>
 <h3>Discover</h3><p>Today’s recommendations are free to add. Other new Discover passages cost 2 fruit each after your three starter verses. Find saved cards in My verses.</p>
 <h3>Village</h3><p>Tap a building or use Find a building. Tap Pip’s face for help. Tap Harvest to collect free fruit once a day.</p>
 </details>${reminderOption()}<p>${account?'Changes sync to your signed-in account.':'Use Move progress to back up your library.'}</p>${android?'':downloadAction('option')}${standalone()?'':btn('install','Add to Home screen','Add to Home screen'+icon('plus'),'option')}${btn('transfer','Move progress','Move progress'+icon('arrow-right'),'option')}`)
  return offerTesting($('#testing-option'))
 }
 if(a==='streak')return showStreak()
 if(a==='copyright')return dialog('New International Version',`<p>${esc(niv.copyright)}</p>`)
 if(a==='delete'&&v)return confirmRemoval(v)
 switch(a){
 case 'later':
 dismissedReview=day()
 if(!testing)try{sessionStorage.setItem(laterKey(),dismissedReview)}catch{}
 if(c?.n===3&&!page){
  id=state.mix?.resume
  resetAttempt()
  update()
 }else render()
 return
 case 'review-now':return act('page:1')
 case 'early':finishedReview=false;render();return
 case 'begin':case 'skip':{
  if(!c||!begin(c,a==='skip'))return
  id=a==='skip'?c.id:advanceRound(state,round(),c,false)??c.id
  resetAttempt()
  if(a==='begin')repeat={card:c,page}
  update()
  clearTimeout(timer)
  $('aside').replaceChildren()
  if(a==='begin'&&list.some(v=>v!==c&&!stageOf(v))&&list.every(v=>v.n===3||v===c||!stageOf(v)))toast('Next time, try to remember the verse number.')
  showCard(true)
  return
 }
 case 'hint':
  if(!c||back||!stageOf(c))return
  hints++
  render();showCard();return
 case 'page':modal.close();return navigate(k)
 case 'prev':case 'next':
 id=next(a==='prev'?-1:1);break
 case 'open':if(!v)return;modal.close();page=v.n===3?1:0;window.scrollTo(0,0)
 case 'select':
 finishedReview=false
 id=k;if(innerWidth<=800)window.scrollTo(0,0);break
 case 'bookmark':case 'star':{const card=v||c;card.star=!card.star;toast(card.star?'Bookmarked in My verses':'Bookmark removed');update();return}
 case 'flip':
 if(!c||!stageOf(c)||back||!$('.lesson'))return
 clearTimeout(timer);$('aside').replaceChildren();back=true;render();showCard();return
 case 'miss':case 'almost':case 'right':
 if(!back||!c)return
 const today=day()
 const answer=hints&&a==='right'?'almost':a
 const review=c.n===3,rotation=page===0?round():null
 const dueBefore=isDue(c,today),retrying=stageOf(c)===6,early=stageOf(c)===7
 const bonus=answer==='right'?creditReview(state,c,today):0
 const unassisted=!hints&&[3,4,5,6].includes(stageOf(c))
 if(!rate(c,answer,today))return
 noteRating(c,answer,unassisted)
 finishedReview=page===1&&dueBefore
 if(page===1){
  const due=earliestReview(list)
  id=due&&isDue(due,today)?due.id:next(1)
  if(c.n!==3)state.last=c.id
 }else id=advanceRound(state,rotation,c,answer!=='right')
 const planted=!state.days.includes(today)
 if(planted)state.days.push(today)
 const rewards=[]
 let added=[]
 let task=review?'review':c.n===3?'recall':'practice'
 if(bonus)rewards.push('+'+bonus+' fruit')
 const starting=starterLocked(state)
 if(!review&&c.n===3){
  const mastered=new Set(state.mastered)
  const earned=addMastery(mastered,c.ref)
  if(earned){
   if(!retrying)task='mastery'
   const first=state.mastered.length===0
   added=[...mastered].slice(state.mastered.length)
   const newly=estateItems.filter(e=>!e.cost&&e.goal>state.mastered.length&&e.goal<=mastered.size).map(e=>e.id)
   if(newly.length)openings.set(state,[...(openings.get(state)||[]),...newly])
   state.mastered=[...mastered]
   const gained=creditMastery(state,added,today)
   if(first&&!retrying)firstMastery={firstRef:c.ref,firstReward:gained}
   const milestone=5*(Math.floor(mastered.size/5)-Math.floor((mastered.size-earned)/5))
   if(gained>milestone)rewards.push('+'+(gained-milestone)+' fruit')
   if(milestone)rewards.push('+'+milestone+' milestone bonus')
   if(added.some(ref=>state.fruit.mastery?.[ref]?.amount===0))rewards.push('Daily verse limit reached · Progress saved')
   const built=landmarks.filter(l=>l.goal>mastered.size-earned&&l.goal<=mastered.size)
   const nextSite=landmarks.find(l=>l.goal>mastered.size)
   buildingUnlocked=!!(built.length||newly.length)
   if(built.length){
    const last=built.at(-1)
    const place=estateItems.find(e=>e.artId===last.artId&&e.cost)
    const names=built.map(site=>site.name)
    for(const item of estateItems){
     if(newly.includes(item.id)&&!built.some(site=>site.artId===item.artId))names.push(item.name)
    }
    if(place&&!ownsEstate(state,place.id))rewards.push(last.name+' plot available')
    else rewards.push(names.slice(0,2).join(' and ')+' unlocked'+(names.length>2?' +'+(names.length-2)+' more':''))
   }
   else if(nextSite)rewards.push((nextSite.goal-mastered.size)+' to '+nextSite.name)
   else rewards.push(mastered.size+' verses learned')
  }
 }
 const prize=answer==='right'?recordDaily(state,today,task,c,added):0
 if(firstMastery)firstMastery.firstBonus=prize
 if(prize)rewards.unshift('Daily quests +'+prize+' fruit')
 if(starting&&!starterLocked(state))rewards.unshift('Choose your next verse in Discover')
 if(planted){
  const days=streak()
  if(state.days.length===100)rewards.push('All groves earned!')
  rewards.push(days%7===0||[3,10,30,100,365].includes(days)?days+' day streak!':'Practice day '+state.days.length)
 }
 const result=answer==='miss'?(review?'Back in Practice':early?'Try the reference again next time':stageOf(c)===1?'More clues next time':'Clues next time'):
  answer==='almost'?(review?'Back in Practice · Recite once without hints':hints?'Try again without hints':'Almost · Keep practicing'):
  review?(dueBefore?'Reviewed · Next '+new Date(c.due).toLocaleDateString('en',{month:'short',day:'numeric',timeZone:'UTC'}):'Early practice complete'):
  early?'Correct · Fill the gaps next time':retrying?'Back in Review · Due tomorrow':c.n===3?'Memorized · Review tomorrow':stageOf(c)===2?'Correct · Fewer clues next time':stageOf(c)===4?'Correct · Name it next time':'Correct · Recite it next time'
 if(rewards.length)celebrate(result,rewards,buildingUnlocked)
 else toast(result)
 break
 case 'pick':return pick(k)
 case 'remove':{
  if(!v||!modal.open||!modal.querySelector(`.remove-actions [data-do="remove:${k}"]`))return
  // Missing, unlearned starter cards would otherwise make the introduction
  // impossible to finish and cause older clients to reject the save.
  if(leavesIntro(v))delete state.starter
  const index=state.cards.indexOf(v)
  state.cards.splice(index,1)
  if(state.focus)state.focus=state.focus.filter(key=>key!==k)
  if(state.mix){
   state.mix.ids=state.mix.ids.filter(key=>key!==k)
   if(state.mix.resume===k)delete state.mix.resume
  }
  if(state.last===k||(!page&&c===v)){
   const ordered=state.cards.slice(index).concat(state.cards.slice(0,index))
   state.last=(ordered.find(card=>card.id===state.mix?.resume)||ordered.find(card=>card.n!==3&&state.focus?.includes(card.id))||ordered.find(card=>card.n!==3))?.id
   if(!page)id=state.last
  }
  if(page===1&&c===v)id=undefined
  modal.close()
  resetAttempt()
  update()
  showCard(true)
  toast('Verse removed')
  return
 }
 case 'stars':case 'all':filter=a==='stars';render();return
 case 'shuffle':{
 const list=state.cards.filter(v=>(v.n===3)===(page===1))
 if(list.length<2)return toast('Add another verse to shuffle')
 for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 if(list[0]===c)list.push(list.shift())
 if(!page)state.focus=list.slice(0,state.groupSize??3).map(card=>card.id)
 for(const card of list)delete card.wait
 id=list[0].id;state.cards=[...list,...state.cards.filter(c=>!list.includes(c))];toast('Queue shuffled');break
 }

 }
 // Save the actual grade and next turn now. Repeating is a private,
 // ungraded pause and can be left without advancing the queue again.
 const rated=['right','almost','miss'].includes(a)
 resetAttempt()
 if(rated&&c.n!==3)repeat={card:c,page}
 update(rated)
 showCard(['right','almost','miss','next','prev'].includes(a))
 if(firstMastery&&!testing)visit('mastery',account?.id,firstMastery)
 else if(a==='open'&&page===1)guide('review')
}
function enableSwipe(card){
 let start
 card.addEventListener('touchstart',e=>{
  start=null
  if(e.touches.length!==1||e.target.closest('button,input,textarea,details'))return
  // Leave scrolling to the browser for long or partially visible cards.
  const rect=card.getBoundingClientRect()
  const bottom=innerWidth<=800?$('nav').getBoundingClientRect().top:innerHeight
  if(rect.top< -1||rect.bottom>bottom+1)return
  const touch=e.touches[0]
  start={x:touch.clientX,y:touch.clientY}
 },{passive:true})
 card.addEventListener('touchmove',e=>{
  if(!start)return
  if(e.touches.length!==1||!e.cancelable){start=null;return}
  const dy=Math.abs(e.touches[0].clientY-start.y)
  const dx=Math.abs(e.touches[0].clientX-start.x)
  if(dy>dx&&dy>5)e.preventDefault()
 },{passive:false})
 card.addEventListener('touchcancel',()=>{start=null})
 card.addEventListener('touchend',e=>{
  if(!start||!card.isConnected||$('dialog[open]')||page!==0)return
  const dy=e.changedTouches[0].clientY-start.y
  const dx=e.changedTouches[0].clientX-start.x
  start=null
  if(Math.abs(dy)<55||Math.abs(dy)<Math.abs(dx)*1.5)return
  if(e.cancelable)e.preventDefault()
  const cards=queue(),index=cards.indexOf(current())
  if(dy<0?index<cards.length-1:index>0)act(dy<0?'next':'prev')
 },{passive:false})
}
function showCard(newTurn=false){
 const card=$('.card')
 if(newTurn)card?.classList.add('new-turn')
 if(innerWidth<=800&&card&&card.getBoundingClientRect().top<0)card.scrollIntoView({block:'start'})
}
document.addEventListener('change',e=>{
 if(e.target.id!=='typing-mode')return
 if(!typing.toggle(e.target.checked))toast('Typing mode changed for this session only')
 if(page<=1)render()
})
// Dismiss before the next action, never on the tap that created the reveal.
// Pip introductions can sit above a new building. Closing one must leave
// the building itself available to inspect.
function dismissUnlock(){
 const notice=$('aside .unlock-dismiss')
 if(notice)notice.parentElement.replaceChildren()
 $('.estate-reveal')?.dismiss()
}
document.addEventListener('click',e=>{
 if(e.target.closest('dialog,.estate-reveal'))return
 if(e.isTrusted||e.target.closest('.unlock-dismiss'))dismissUnlock()
},true)
document.onclick=e=>{
 const help=e.target.closest('[data-pip-help]')
 if(help){
  let key=help.dataset.pipHelp
  if(key==='farm'){
   const path=$('.path-menu [aria-pressed=true]')?.dataset.do?.split(':')[1]
   key=({homes:'Homes',decor:'Decor'})[$('.workshop')?.dataset.shop]||(['word','capacity'].includes(path)?path:key)
  }
  return guide(key,false,true)
 }
 const button=e.target.closest('[data-do]')
 if(button)act(button.dataset.do)
 else if(e.target.closest('.card:not(.welcome,.typing)'))act('flip')
}
document.onkeydown=e=>{
 if(e.key==='Escape'&&!$('dialog[open]'))dismissUnlock()
 if(e.target.closest('input,textarea,summary')||e.isComposing)return
 if(!state||repeat||$('dialog[open]')||page>=2||!current())return
 if(e.repeat&&['Enter',' '].includes(e.key)&&e.target.closest('.face')){e.preventDefault();return}
 if(e.target.closest('button')&&!(e.target.closest('.face')&&['ArrowLeft','ArrowRight'].includes(e.key)))return
 const action={ArrowLeft:'prev',ArrowRight:'next',' ':'flip'}[e.key]
 if(action){e.preventDefault();act(action);focusCard()}
}
if(android&&new URLSearchParams(location.search).get('widgetRefresh')==='1'){
 runWidgetRefresh()
}else start().catch(()=>{
 if(android)window.refreshAbideWidget=runWidgetRefresh
 $('main').innerHTML='<div class="loading"><h1>Abide</h1><p>Could not load your account. Check your connection and sign-in.</p><button id="restart">Try again</button> · <button data-do="signout">Sign out</button></div>'
 $('#restart').onclick=()=>location.reload()
 window.addEventListener('online',()=>location.reload(),{once:true})
})
function transfer(){
 dialog('Move progress',`<p>On your old device or app address, copy your progress. Then open Settings → Move progress in the new app and paste it below.</p>${btn('copy','Copy progress','Copy progress','option')}<textarea placeholder="Paste progress here" aria-label="Progress code" rows="4"></textarea><small id="hint">The code includes your personal verses. Keep it private.</small><br>${btn('restore','Import progress','Import progress','primary')}`)
}
async function copyProgress(){
 const t=$('dialog textarea'),hint=$('#hint')
 t.value=JSON.stringify(state)
 t.focus()
 t.select()
 try{
  await navigator.clipboard.writeText(t.value)
  hint.textContent='Copied. Paste this into the new app.'
 }catch{
  if(!modal.open||!t.isConnected)return
  t.focus()
  t.select()
  hint.textContent='Touch and hold the highlighted progress code, then tap Copy.'
 }
}
// Keep the backup intact for Merge. Only Replace combines rewards
// separately, since its library comes exclusively from the backup.
function replacement(backup){
 backup.days=dayList([...state.days,...backup.days])
 backup.mastered=[...new Set([...state.mastered,...backup.mastered])]
 mergeFruit(backup,state)
 mergeLedger(backup,state)
 if(!untouchedStarters(state)||!backup.mastered.length)mergeAlbum(backup,state)
 if(!state.starter)delete backup.starter
 return backup
}
let pending
function restore(){
 try{
 const data=JSON.parse($('dialog textarea').value)
 pending=cleanProgress(data)
 const refs=new Set(pending.cards.map(c=>refKey(c.ref)))
 const tomorrow=day(-1)
 if(Object.values(pending.fruit.tiers??{}).some(date=>date>tomorrow)||Object.values(pending.fruit.mastery??{}).some(entry=>entry.day>tomorrow))throw Error()
 if(Object.keys(pending.fruit.daily||{}).some(d=>d>tomorrow)||Object.keys(pending.fruit.reviews||{}).some(k=>k.slice(0,10)>tomorrow)||pending.fruit.qualified>tomorrow||Object.keys(pending.fruit.harvests).some(date=>date>tomorrow)||refs.size!==pending.cards.length||pending.days.some(date=>date>tomorrow))throw Error()
 const merged=mergeBackup(state,pending)
 const count=n=>n+(n===1?' card':' cards')
 if(untouchedStarters(state)){
  return dialog('Restore progress?',`<p>Restore ${count(merged.cards.length)} from your backup. Only verses in the backup will appear in My verses.</p>${btn('merge','Restore progress','Restore progress','primary')}`)
 }
 dialog('Import progress?',`<p>This backup has ${count(pending.cards.length)}. Both options keep practice days and earned village rewards.</p><p>Merge keeps your progress on matching verses. You’ll have ${count(merged.cards.length)} in My verses.</p>${btn('merge','Merge progress','Merge progress','primary')}<p>Replace removes your current ${count(state.cards.length)} and restores the backup’s library and settings instead.</p>${btn('confirm','Replace progress','Replace progress','option')}`)
 }catch{$('#hint').textContent='Invalid progress code. Copy the entire code and check the dates and references.'}
}

let installPrompt
function standalone(){
 return !!android || window.matchMedia('(display-mode: standalone)').matches || navigator.standalone
}
function installHelp(){
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 const android=/Android/i.test(navigator.userAgent)
 const steps=ios?['Open this link in Safari.','Tap Share and scroll to Add to Home Screen.','Turn on Open as Web App if shown, then tap Add.']:android?['Open Abide in Chrome.','Tap ⋮, then Add to Home screen.','Choose Install or Create shortcut and confirm.']:['Open this link on your phone in Safari or Chrome.','In Safari, tap Share. In Chrome, tap the ⋮ menu.','Choose Add to Home Screen and confirm.']
 dialog('Save Abide',`<div class="install"><img src="./icon-192.png" alt=""><strong>Abide</strong><small>Open from your home screen</small></div>
 ${androidBrowser?'<p>For the village widget and reminders, choose Get Android app. A Chrome shortcut opens the web version.</p>':''}
 <ol class="steps">${steps.map(s=>`<li>${s}</li>`).join('')}</ol>
 ${btn('install','Install Abide','Install Abide','primary native-install')}
 ${btn('link','Copy app link',icon('link')+'Copy link','option')}
 <small>If you opened Abide inside a message, copy the link and open it in your phone’s browser.</small>`)
 $('dialog .native-install').hidden=!installPrompt
}
function appUrl(){return pages||android?publicHome:new URL('./',location.href).href}
function downloadAction(cls){
 if(android&&window.abideUpdateAvailable)return btn('update-apk','Update Abide',icon('download')+'Update Abide',cls)
 if(!androidBrowser)return ''
 return `<a class="apk-link ${cls}" href="./Abide.apk?v=${apkVersion}" download="Abide.apk" aria-label="Download Android app with village widget">${icon('download')}Get Android app</a>`
}
if(android)window.addEventListener('abide-update',()=>{
 const quick=$('.quick')
 if(window.abideUpdateAvailable&&quick&&!quick.querySelector('[data-do="update-apk"]'))quick.insertAdjacentHTML('afterbegin',downloadAction('apk-link'))
})
async function copyLink(){
 try{await navigator.clipboard.writeText(appUrl());if(android&&page===3&&!modal.open)return;dialog('Link copied','<p>Paste the link into your browser or a message.</p>')}
 catch{if(android&&page===3&&!modal.open)return;dialog('Copy link','<input aria-label="App link" readonly>');const link=$('dialog input');link.value=appUrl();link.select()}
}
async function shareApp(){
 if(!pages&&import.meta.env.VITE_PUBLIC!=='true'){
  dialog('Private link',`<p>Only people with access to this private version can open it. Your progress stays private.</p>${btn('link','Copy private link','Copy private link','primary')}`)
  return
 }
 if(android){try{if(android.shareApp())return}catch{}}
 if(navigator.share){
  try{await navigator.share({url:appUrl()});return}
  catch(e){if(e.name==='AbortError')return}
 }
 return copyLink()
}
function quickActions(){
 return `<div class="quick">${downloadAction('')|| (standalone()?'':btn('install','Add to Home Screen',icon('download')+'Add to Home Screen'))}${btn('share','Share Abide',icon('share-2')+'Share')}</div>`
}
if(!android){
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault()
  installPrompt=event
  const button=$('dialog .native-install')
  if(button)button.hidden=false
 })
 window.addEventListener('appinstalled',()=>{
  installPrompt=null
  if($('dialog .native-install'))modal.close()
  render()
  toast('Abide installed')
 })
 if('serviceWorker' in navigator&&!import.meta.env.DEV){
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
   document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)reg?.update().catch(()=>{})
   })
  }).catch(error=>console.warn('Home screen support unavailable',error))
 }
}
