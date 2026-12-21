import {cleanProgress} from './progress.js'
import {client,currentUser} from './auth.js'
const localZone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'
function failure(status){return Object.assign(Error('Account request failed'),{status})}
async function call(name,args){
 const {data,error,status}=await client.rpc(name,args)
 if(error)throw failure(status)
 if(data?.conflict||data===false)throw failure(409)
 return data
}
export async function requestAccount(method='GET',account,body){
 if(method==='GET'){
  const user=await currentUser()
  if(!user)return null
  const result=await call('abide_library',{expected_id:user.id,device_zone:localZone})
  const row=Array.isArray(result)?result[0]:result
  if(row?.owner_id!==user.id)throw failure(403)
  return {id:user.id,email:user.email,zone:row.timezone,revision:row.revision,progress:row.progress}
 }
 const args={expected_id:account.id,expected_revision:account.revision}
 if(method==='DELETE')return call('abide_delete',args)
 return call('abide_save',{...args,snapshot:cleanProgress(body.progress),rated:body.rated,importing:body.importDays})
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
