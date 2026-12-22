import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import test from 'node:test'

test('background widget refresh skips drafts, changed owners and cached art',async t=>{
 let fetches=0,done=0,cached=false,owner='a',dirty=false,afterRequest
 const published=[]
 const hook=registerHooks({
  resolve(name,context,next){
   if(name==='./account.js'&&context.parentURL?.endsWith('/widget-refresh.js')){
    return {url:'data:text/javascript,'+encodeURIComponent(
     'export const libraryFor=a=>a.progress,requestAccount=()=>globalThis.fakeLibrary()'
    ),shortCircuit:true}
   }
   return next(name,context)
  }
 })
 t.after(()=>hook.deregister())
 globalThis.fakeLibrary=async()=>{
  fetches++
  afterRequest?.()
  return {id:'a',progress:{mastered:['John 1:1'],days:['2026-01-01']}}
 }
 globalThis.window={AbideAndroid:{
  refreshDone:()=>done++,hasSnapshot:(v,d)=>cached&&v===1&&d===1,
  publish:(s,w,v,d)=>published.push([v,d])
 }}
 window.top=window
 globalThis.location=new URL('https://appassets.androidplatform.net/Abide/?widgetRefresh=1')
 globalThis.localStorage={getItem(key){
  if(key==='abide-auth-/Abide/')return JSON.stringify({user:{id:owner}})
  if(key==='abide-pending-v1:/Abide/:a'&&dirty)return 'draft'
  return null
 }}
 globalThis.document={createElement:()=>({getContext:()=>({drawImage(){}}),toDataURL:()=> 'data:image/png;base64,abc'})}
 globalThis.Image=class {async decode(){}}
 const {runWidgetRefresh}=await import('../widget-refresh.js')
 dirty=true
 await runWidgetRefresh()
 assert.equal(fetches,0)
 dirty=false
 afterRequest=()=>{dirty=true}
 await runWidgetRefresh()
 dirty=false
 afterRequest=()=>{owner='b'}
 await runWidgetRefresh()
 owner='a'
 afterRequest=null
 cached=true
 await runWidgetRefresh()
 assert.deepEqual(published,[])
 cached=false
 await runWidgetRefresh()
 assert.deepEqual(published,[[1,1]])
 assert.equal(done,5)
})
