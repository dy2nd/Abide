import {outfitFlags} from './wardrobe.js'
import {canonicalReference} from './references.js'
import {vineyardFlags} from './vineyard-flags.js'
import {estateItems,sceneFlags,upgrades} from './fruit.js'

const steps=[10,25,50,100,250]
export const albumKeys=['start','first','home',...steps.map(n=>'v'+n),'streak']
const flags=new Set(['estate-v1','bookmark','bonus','task0','task1','task2',...upgrades.map(u=>u.id),...estateItems.filter(e=>e.cost).map(e=>e.id),...vineyardFlags,...outfitFlags])
const validDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
const count=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max

// Copy the small scene description only. Personal verse text, account
// details and arbitrary SVG never belong in a photo.
const rank=key=>key==='first'?1:key.startsWith('v')?Number(key.slice(1)):0
const validRef=ref=>typeof ref==='string'&&ref.length<=60&&!ref.includes('–')&&canonicalReference(ref)===ref

export function albumData(raw,history){
 const album={}
 for(const key of albumKeys){
  const entry=raw?.[key]
  if(entry?.version!==1||!count(entry.n,32000)||!count(entry.days,50000)||
     !Array.isArray(entry.flags)||entry.flags.length>flags.size)continue
  const photo={version:1,n:entry.n,days:entry.days,flags:[...new Set(entry.flags.filter(f=>flags.has(f)))]}
  const number=rank(key)
  if(number){
   // Bind older snapshots before merging libraries, while their order is intact.
   if(validRef(entry.ref)&&(!history||history.includes(entry.ref)))photo.ref=entry.ref
   else if(validRef(history?.[number-1]))photo.ref=history[number-1]
   if(photo.ref&&(entry.estimated===true||entry.ref!==photo.ref))photo.estimated=true
  }
  if(validDate(entry.date))photo.date=entry.date
  if(entry.recreated===true||!photo.date)photo.recreated=true
  if(key==='streak'){
   if(!count(entry.best,entry.days)||!entry.best)continue
   photo.best=entry.best
  }
  album[key]=photo
 }
 return Object.keys(album).length?{album}:{}
}

export function mergeAlbum(state,other){
 for(const [key,photo] of Object.entries(albumData(other.album,other.mastered).album||{})){
  const existing=state.album?.[key]
  if(existing){
   if(existing.best!==photo.best){
    if(existing.best>photo.best)continue
   }else if(Boolean(existing.recreated)!==Boolean(photo.recreated)){
    if(!existing.recreated)continue
   }else if(!photo.date||existing.date&&existing.date<=photo.date)continue
  }
  state.album??={}
  state.album[key]=photo
 }
}

export function recordAlbum(state,today,recreated=false){
 const n=state.mastered.length,days=state.days.length
 const archive=state.album??={}
 const scene=sceneFlags(state,today)
 const veteran=recreated&&!!(n||days||state.fruit.upgrades.length)
 let changed=false
 function add(key,goal,extra={}){
  if(archive[key]&&key!=='streak')return
  const inferred=veteran||key==='start'&&(n||days)
  const photo=inferred?
   {version:1,n:goal,days:0,flags:['estate-v1'],recreated:true}:
   {version:1,n,days,flags:[...scene],date:today}
  if(key==='home'&&inferred)photo.flags.push(goal===1?'growerHome':'bakerHome')
  if(rank(key)){
   photo.ref=state.mastered[goal-1]
   if(inferred)photo.estimated=true
  }
  archive[key]={...photo,...extra}
  changed=true
 }
 add('start',0)
 if(n)add('first',1)
 const home=state.fruit.upgrades.find(id=>id==='growerHome'||id==='bakerHome')
 if(home)add('home',home==='growerHome'?1:18)
 for(const goal of steps)if(n>=goal)add('v'+goal,goal)
 const {best,bestDate}=streakHistory(state.days,today)
 if(best>(archive.streak?.best||0))add('streak',n,{best,date:bestDate,days:state.days.filter(d=>d<=bestDate).length})
 return changed
}

export function streakHistory(days,today){
 // Use the first missed day in each Monday–Sunday week. Walking forward
 // matters when a later absence would otherwise steal that week's rest day.
 const limit=Date.parse(today)/86400000
 const dates=[...new Set(days)].sort()
 let next,total=0,restWeek,best=0,bestDate
 function bridge(before){
  // Never spend a fresh week's rest on an already broken streak.
  for(;total&&next<before;next++){
   const week=Math.floor((next+3)/7) // Epoch day zero was a Thursday.
   if(week===restWeek)total=0
   restWeek=week
  }
 }
 for(const date of dates){
  const index=Date.parse(date)/86400000
  if(index>limit)break
  bridge(index)
  total++
  if(total>best){best=total;bestDate=date}
  next=index+1
 }
 bridge(limit) // Today is still open for practice.
 return {total,best,bestDate}
}
