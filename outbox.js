import {cleanProgress,dayList} from './progress.js'

// Only instantiate after the user's identity and library owner have both
// been verified. A guest, a widget refresh and another account never read it.
export function createOutbox({account,path,store,send,notify,ack}){
 const key='abide-pending-v1:'+path+':'+account.id
 let raw=null,pending,busy=false,paused='',durable=false,stopped=false
 let base=account.revision
 function persist(){
  try{
   // Never delete or replace another tab's pending snapshot.
   if(store.getItem(key)!==raw){paused='otherTab';return false}
   if(pending){
    const next=JSON.stringify({owner:account.id,base,...pending})
    store.setItem(key,next)
    raw=next
   }else{
    store.removeItem(key)
    raw=null
   }
   return true
  }catch{return false}
 }
 function report(){
  notify(paused==='offline'&&!durable?'unsaved':paused||(pending?'saving':'saved'))
 }
 function resume(){
  try{raw=store.getItem(key)}catch{return}
  if(!raw)return
  try{
   const record=JSON.parse(raw)
   if(record.owner!==account.id||!Number.isSafeInteger(record.base)||record.base<0)throw Error()
   const progress=cleanProgress(record.progress)
   base=record.base
   pending={progress,rated:!!record.rated,importDays:!!record.importDays}
   durable=true
   if(base!==account.revision){
    // The server may have committed the request before the connection died.
    if(account.progress&&JSON.stringify(cleanProgress(account.progress))===JSON.stringify(progress)){
     pending=null
     base=account.revision
     persist()
     return
    }
    paused='conflict'
   }
   report()
   return structuredClone(progress)
  }catch{
   paused='invalid'
   report()
  }
 }
 async function flush(replay){
  if(stopped||busy||!pending||paused)return
  busy=true
  const job=pending
  // Delayed ratings belong to the original account-local practice date.
  // Use the existing date-union RPC path instead of crediting reconnect day.
  const request=replay&&job.rated?{...job,rated:false,importDays:true}:job
  let result
  try{
   result=await send(request)
   if(result?.revision!==base+1||!Array.isArray(result.days))throw Error()
  }catch(error){
   busy=false
   if(stopped)return
   if(!paused){
    const code=error.status
    paused=code===409?'conflict':code===403||code===401?'session':
     code>=400&&code<500&&![408,429].includes(code)?'rejected':'offline'
   }
   report()
   return
  }
  busy=false
  if(stopped)return
  account.revision=base=result.revision
  // Keep edits made during the request and never drop their practice dates.
  if(job===pending)pending=null
  else pending.progress.days=dayList([...pending.progress.days,...result.days])
  durable=persist()
  ack(pending?.progress.days||result.days,job.importDays)
  report()
  if(pending)return flush(true)
 }
 return {
  resume,
  queue(progress,rated=false,importDays=false){
   if(stopped)return
   if(!pending&&!paused)base=account.revision
   pending={progress:structuredClone(progress),rated:rated||!!pending?.rated,importDays:importDays||!!pending?.importDays}
   durable=paused!=='invalid'&&paused!=='otherTab'&&persist()
   report()
   return flush(false)
  },
  retry(){
   if(!pending||busy||stopped||(paused&&paused!=='offline'))return
   paused=''
   report()
   return flush(true)
  },
  dirty(){return !!pending||!!paused},
  discard(){
   stopped=true
   pending=null
   if(paused!=='otherTab')persist()
  },
  stop(){stopped=true}
 }
}
