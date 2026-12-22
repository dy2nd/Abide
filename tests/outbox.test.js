import test from 'node:test'
import assert from 'node:assert/strict'
import {createOutbox} from '../outbox.js'
import {cleanProgress} from '../progress.js'

const progress=cleanProgress({days:['2026-06-20'],reverse:false,cards:[{id:10,n:1,ref:'John 1:1',words:'Private'}]})
const offline=async()=>{throw Error('offline')}
function setup(){
 const disk=new Map()
 const store={
  getItem:k=>disk.get(k)??null,
  setItem:(k,v)=>disk.set(k,v),
  removeItem:k=>disk.delete(k)
 }
 function open(opts={}){
  const notices=[],acks=[],jobs=[]
  const account={id:'user-a',revision:1,...opts.account}
  const send=async job=>{
   jobs.push(job)
   if(opts.send)return opts.send(job)
   return {revision:account.revision+1,days:job.progress.days}
  }
  const box=createOutbox({store,path:opts.path||'/Abide/',account,send,
    notify:v=>notices.push(v),ack:days=>acks.push(days)})
  return {box,notices,acks,jobs,account}
 }
 return {disk,store,open}
}

test('interrupted save survives restart, belongs to one account and preserves actual practice days',async()=>{
 const {open,disk}=setup()
 const first=open({send:offline})
 await first.box.queue(progress,true)
 assert.equal(first.notices.at(-1),'offline')
 const latest={...progress,reverse:true}
 await first.box.queue(latest)
 assert.equal(open({account:{id:'user-b'}}).box.resume(),undefined)
 assert.equal(open({path:'/other/'}).box.resume(),undefined)
 const next=open()
 assert.deepEqual(next.box.resume(),latest)
 await next.box.retry()
 assert.deepEqual(next.jobs,[{progress:latest,rated:false,importDays:true}])
 assert.equal(next.notices.at(-1),'saved')
 assert.equal(next.box.dirty(),false)
 assert.equal(disk.size,0)
})

test('newer revision blocks replay, even after further local edits and restarts',async()=>{
 const {open,disk}=setup()
 await open({send:offline}).box.queue(progress)
 const account={revision:2,progress:{...progress,cards:[]}}
 const next=open({account})
 assert.deepEqual(next.box.resume(),progress)
 assert.equal(next.notices.at(-1),'conflict')
 await next.box.queue({...progress,reverse:true})
 await next.box.retry()
 assert.equal(next.jobs.length,0)
 const restart=open({account})
 assert.equal(restart.box.resume().reverse,true)
 await restart.box.retry()
 assert.equal(restart.jobs.length,0)
 restart.box.discard()
 assert.equal(disk.size,0)
})

test('a lost acknowledgement is safely recognized when server and local match',async()=>{
 const {open,disk}=setup()
 await open({send:offline}).box.queue(progress)
 const next=open({account:{revision:2,progress}})
 assert.equal(next.box.resume(),undefined)
 assert.equal(next.box.dirty(),false)
 assert.equal(disk.size,0)
})

test('second tab cannot replace or discard another tab’s queued edit',async()=>{
 const {open,disk}=setup()
 const first=open({send:offline}),second=open()
 await first.box.queue(progress)
 await second.box.queue({...progress,reverse:true})
 assert.equal(second.notices.at(-1),'otherTab')
 assert.equal(second.jobs.length,0)
 second.box.discard()
 assert.equal(disk.size,1)
 assert.deepEqual(open().box.resume(),progress)
})

test('quota errors keep progress in memory and explicitly warn the user',async()=>{
 const {open,store}=setup()
 store.setItem=()=>{throw Error('quota')}
 const first=open({send:offline})
 await first.box.queue(progress)
 assert.equal(first.notices.at(-1),'unsaved')
 assert.equal(first.box.dirty(),true)
})

test('in-flight changes survive acknowledgement and use the new server revision',async()=>{
 const {open}=setup()
 let release
 const first=open({send:()=>new Promise(resolve=>{release=resolve})})
 first.account.revision=5
 const flush=first.box.queue(progress)
 await first.box.queue({...progress,days:[...progress.days,'2026-06-21']},true)
 release({revision:6,days:progress.days})
 await new Promise(resolve=>setImmediate(resolve))
 const other=open({account:{revision:6}})
 assert.equal(other.box.resume().days.length,2)
 assert.equal(other.notices.at(-1),'saving')
 release({revision:7,days:first.jobs[1].progress.days})
 await flush
 assert.equal(first.account.revision,7)
 assert.equal(first.acks[0].length,2)
})

test('a permanent failure is never retried automatically',async()=>{
 const {open}=setup()
 for(const [code,message] of [[403,'session'],[409,'conflict'],[413,'rejected']]){
  const next=open({send:async()=>{throw {status:code}}})
  await next.box.queue(progress)
  await next.box.retry()
  assert.equal(next.jobs.length,1)
  assert.equal(next.notices.at(-1),message)
  next.box.discard()
 }
})

test('editing while an offline rating replays never credits the reconnect day',async()=>{
 const {open}=setup()
 await open({send:offline}).box.queue(progress,true)
 let release
 const next=open({send:()=>new Promise(resolve=>{release=resolve})})
 next.box.resume()
 const flush=next.box.retry()
 await next.box.queue({...progress,reverse:true})
 release({revision:2,days:progress.days})
 await new Promise(resolve=>setImmediate(resolve))
 assert.deepEqual(next.jobs.map(j=>[j.rated,j.importDays]),[[false,true],[false,true]])
 release({revision:3,days:progress.days})
 await flush
})
