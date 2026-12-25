import {createOutbox} from './outbox.js'
import {cleanProgress} from './progress.js'
import {newFruit} from './fruit.js'
import {starters} from './starters.js'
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
export function libraryFor(account){
 if(account.progress)return cleanProgress(account.progress)
 return cleanProgress({cards:starters,starter:true,fruit:newFruit(),days:[],reverse:false})
}
export function writer(account,notify,ack){
 let store
 try{store=localStorage}catch{}
 return createOutbox({
  account,notify,ack,store,path:new URL('./',location.href).pathname,
  send:job=>requestAccount('PUT',account,job)
 })
}
