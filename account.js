import {calendarDay,cleanProgress} from './progress.js'
const localZone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'
export async function requestAccount(method='GET',account,body){
 const headers={'X-Abide':'1','X-Time-Zone':localZone}
 if(account){
  headers['X-Account']=account.id
  headers['If-Match']=String(account.revision)
 }
 if(body)headers['Content-Type']='application/json'
 const res=await fetch('/api/account',{method,headers,body:body&&JSON.stringify(body),cache:'no-store',redirect:'error',keepalive:!!body&&JSON.stringify(body).length<28000})
 if(!res.ok)throw Object.assign(Error('Account request failed'),{status:res.status})
 return res.json()
}
export function libraryFor(account,catalog){
 if(account.progress)return cleanProgress(account.progress)
 return cleanProgress({cards:[catalog[14],...catalog.slice(0,5)].filter(c=>c?.words),days:[],reverse:false})
}
// Serialize writes. Keep the most recent snapshot plus outstanding activity
// until the server acknowledges that revision.
export function writer(account,notify,ack){
 let pending,busy=false,paused=false
 async function flush(){
  if(busy||!pending||paused)return
  busy=true
  const job=pending
  pending=null
  try{
   const result=await requestAccount('PUT',account,job)
   account.revision=result.revision
   ack(result.days,job.importDays)
  }catch(error){
   pending={progress:pending?.progress||job.progress,rated:pending?.rated||job.rated,importDays:pending?.importDays||job.importDays}
   paused=true
   notify(error.status===409?'conflict':error.status===403||error.status===401?'session':'offline')
  }finally{
   busy=false
   if(!paused){
    if(pending)flush()
    else notify('saved')
   }
  }
 }
 return {
  queue(progress,rated=false,importDays=false){
   pending={progress:structuredClone(progress),rated:rated||!!pending?.rated,importDays:importDays||!!pending?.importDays}
   if(!paused)notify('saving')
   flush()
  },
  retry(){paused=false;notify('saving');flush()},
  dirty(){return busy||!!pending}
 }
}
