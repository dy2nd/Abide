import {outfitFlags} from './wardrobe.js'
import {vineyardFlags} from './vineyard-flags.js'
import {widgetSVG} from './village.js'
import {upgrades as improvements,estateItems} from './fruit.js'

// The key describes artwork only. Never send a profile ID, a date, a
// verse, or any unrecognized field across the native bridge.
const visible=['estate-v1','bookmark','bonus','task0','task1','task2',
 ...improvements.map(i=>i.id),...estateItems.filter(e=>e.cost).map(e=>e.id),...vineyardFlags,...outfitFlags]
function sceneKey(flags){
 const set=new Set(flags)
 return visible.map(id=>set.has(id)?'1':'0').join('')
}

// The packaged, top-level page is the only caller of the native bridge.
// Public deployments must never pass any progress to an injected object.
export const android=window.top===window &&
 location.origin==='https://appassets.androidplatform.net' &&
 location.pathname.startsWith('/Abide/') && window.AbideAndroid

async function png({verses,days,upgrades},wide){
 const svg=widgetSVG(verses,days,wide?'wide':'square',upgrades)
 const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))
 try{
  const image=new Image()
  image.src=url
  await image.decode()
  const canvas=document.createElement('canvas')
  canvas.width=wide?800:450
  canvas.height=wide?400:450
  const ctx=canvas.getContext('2d')
  if(!ctx)throw Error('No drawing context')
  ctx.drawImage(image,0,0,canvas.width,canvas.height)
  const data=canvas.toDataURL('image/png')
  const prefix='data:image/png;base64,'
  if(!data.startsWith(prefix)||data.length===prefix.length)throw Error('No PNG')
  return data.slice(prefix.length)
 }finally{
  URL.revokeObjectURL(url)
 }
}

// A rating or import can change the totals while an SVG is decoding.
// Coalesce updates and discard superseded renders before calling native code.
let latest,running
export let widgetGeneration=0

// Keep the owner guard in private WebView storage, separate from the PNG
// cache. Cold starts and OAuth callbacks can bypass live auth events.
const ownerKey='abide-widget-owner-v1'
let activeOwner
export function setWidgetOwner(id){
 if(!android)return
 const owner=id||'guest'
 let old=activeOwner
 try{old??=localStorage.getItem(ownerKey)}catch{}
 if(owner!==old)clearWidget()
 activeOwner=owner
 try{localStorage.setItem(ownerKey,owner)}catch{}
 return owner!==old
}
export function clearSignedWidget(){
 try{
  const owner=activeOwner||localStorage.getItem(ownerKey)
  if(owner&&owner!=='guest')clearWidget()
 }catch{}
}
export function cachedScene(verses,days,flags){
 return !!android?.hasScene?.(verses,days,sceneKey(flags))
}
export function clearWidget(){
 if(!android)return
 widgetGeneration++
 activeOwner=undefined
 try{localStorage.removeItem(ownerKey)}catch{}
 latest=undefined
 try{android.clearWidget()}
 catch{console.warn('Could not clear the village widget')}
}

export function updateWidget(verses,days,canPublish,upgrades=[]){
 if(!android)return Promise.resolve()
 const key=sceneKey(upgrades)
 if(latest?.verses!==verses||latest.days!==days||latest.key!==key||running&&latest.canPublish!==canPublish){
  latest={verses,days,canPublish,key,upgrades:visible.filter((_,i)=>key[i]==='1')}
  running??=Promise.resolve().then(renderLatest)
 }
 // Even callers asking for identical totals must wait for both PNGs.
 return running||Promise.resolve()
}

async function renderLatest(){
 let job
 while(latest&&job!==latest){
  job=latest
  try{
   const square=await png(job,false)
   if(job!==latest)continue
   const wide=await png(job,true)
   if(job!==latest)continue
   if(job.canPublish&&!job.canPublish()){latest=undefined;continue}
   if(android.publishScene)android.publishScene(square,wide,job.verses,job.days,job.key)
   else android.publish(square,wide,job.verses,job.days)
  }catch{
   // Keep the last good widget but allow a retry with identical totals.
   if(latest===job)latest=undefined
   console.warn('Could not refresh the village widget')
  }
 }
 running=undefined
}
