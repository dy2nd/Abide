import assert from 'node:assert/strict'
import test from 'node:test'

test('only the packaged page can publish, and rapid changes publish the latest totals',async()=>{
 const calls=[]
 globalThis.window={AbideAndroid:{publish:(...args)=>calls.push(args)}}
 window.top=window
 globalThis.location={origin:'https://dy2nd.github.io',pathname:'/Abide/'}
 const browser=await import('../android-widget.js?browser')
 assert.equal(browser.android,false)
 await browser.updateWidget(12,8)
 assert.equal(calls.length,0)
 location.origin='https://appassets.androidplatform.net'
 globalThis.Image=class {async decode(){}}
 globalThis.document={createElement(name){
  assert.equal(name,'canvas')
  return {
   getContext(){return {drawImage(){}}},
   toDataURL(){return 'data:image/png;base64,'+this.width+'x'+this.height}
  }
 }}
 const app=await import('../android-widget.js?packaged')
 const initial=app.updateWidget(0,0)
 await app.updateWidget(3,2)
 await initial
 await app.updateWidget(3,2)
 assert.deepEqual(calls,[['450x450','800x400',3,2]])
 await app.updateWidget(3,3)
 assert.equal(calls.length,2)
 assert.equal(calls[1][3],3)
 await app.updateWidget(3,3,undefined,["vines"])
 await app.updateWidget(3,3,undefined,["vines"])
 assert.equal(calls.length,3)
})

test('clearing a profile cancels its in-flight render and resets duplicate detection',async()=>{
 const calls=[]
 globalThis.window={AbideAndroid:{clearWidget:()=>calls.push('clear'),publish:()=>calls.push('publish')}}
 window.top=window
 globalThis.location={origin:'https://appassets.androidplatform.net',pathname:'/Abide/'}
 globalThis.document={createElement:()=>({getContext:()=>({drawImage(){}}),toDataURL:()=> 'data:image/png;base64,abc'})}
 let release
 globalThis.Image=class {decode(){return new Promise(resolve=>{release=resolve})}}
 const app=await import('../android-widget.js?cancel')
 const writing=app.updateWidget(10,4)
 await Promise.resolve()
 app.clearWidget()
 release()
 await writing
 assert.deepEqual(calls,['clear'])
 globalThis.Image=class {async decode(){}}
 await app.updateWidget(10,4)
 await app.updateWidget(11,4,()=>false)
 assert.deepEqual(calls,['clear','publish'])
})

test('failed and revoked renders do not suppress a retry with identical counters',async()=>{
 const calls=[]
 globalThis.window={AbideAndroid:{publish:(s,w,v,d)=>calls.push([v,d])}}
 window.top=window
 globalThis.location={origin:'https://appassets.androidplatform.net',pathname:'/Abide/'}
 globalThis.document={createElement:()=>({getContext:()=>({drawImage(){}}),toDataURL:()=> 'data:image/png;base64,abc'})}
 let fail=true
 globalThis.Image=class {async decode(){if(fail)throw Error('Temporary decode failure')}}
 const app=await import('../android-widget.js?retry')
 await app.updateWidget(8,2)
 fail=false
 await app.updateWidget(8,2,()=>false)
 assert.deepEqual(calls,[])
 await app.updateWidget(8,2,()=>true)
 assert.deepEqual(calls,[[8,2]])
})
