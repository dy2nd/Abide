import {widgetSVG} from './village.js'

// The packaged, top-level page is the only caller of the native bridge.
// Public deployments must never pass any progress to an injected object.
export const android=window.top===window &&
 location.origin==='https://appassets.androidplatform.net' &&
 location.pathname.startsWith('/Abide/') && window.AbideAndroid

async function png({verses,days},wide){
 const svg=widgetSVG(verses,days,wide?'wide':'square')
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
let latest,running=false
export async function updateWidget(verses,days){
 if(!android||latest?.verses===verses&&latest.days===days)return
 latest={verses,days}
 if(running)return
 running=true
 let job
 do{
  job=latest
  try{
   const square=await png(job,false)
   if(job!==latest)continue
   const wide=await png(job,true)
   if(job===latest)android.publish(square,wide,job.verses,job.days)
  }catch{
   // Preserve the previous widget until progress changes or the next launch.
   console.warn('Could not refresh the village widget')
  }
 }while(job!==latest)
 running=false
}
