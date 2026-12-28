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

test('native cache tracks visible art at fixed totals and forgets the previous owner',async()=>{
 const calls=[],storage=new Map(),decoded=[]
 globalThis.window={AbideAndroid:{
  publishScene:(...args)=>calls.push(args),
  hasScene:(v,d,key)=>calls.some(c=>c[2]===v&&c[3]===d&&c[4]===key),
  clearWidget:()=>calls.splice(0)
 }}
 window.top=window
 globalThis.location={origin:'https://appassets.androidplatform.net',pathname:'/Abide/'}
 globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}
 globalThis.Image=class {async decode(){decoded.push(await (await fetch(this.src)).text())}}
 globalThis.document={createElement:()=>({getContext:()=>({drawImage(){}}),toDataURL:()=> 'data:image/png;base64,abc'})}
 const app=await import('../android-widget.js?art-key')
 const flags=['estate-v1','trees','tree0olive','mason','paths','coop','chicks','scriptorium','task1']
 app.setWidgetOwner('owner-A')
 await app.updateWidget(100,80,undefined,[...flags,'private user input'])
 assert.equal(calls.length,1)
 assert.match(calls[0][4],/^[01]+$/)
 assert.equal(app.cachedScene(100,80,flags),true)
 assert.equal(app.cachedScene(100,80,[...flags,'task2']),false)
 assert.equal(app.cachedScene(100,80,[...flags,'bridge']),false)
 const {widgetSVG}=await import('../village.js')
 for(const [i,shape] of ['square','wide'].entries()){
  assert.equal(decoded[i],widgetSVG(100,80,shape,flags))
  assert.match(decoded[i],/data-planted="tree0olive"/)
  assert.doesNotMatch(decoded[i],/private user input|owner-A|<animate/)
 }
 await app.updateWidget(100,80,undefined,[...flags].reverse())
 assert.equal(calls.length,1)
 await app.updateWidget(100,80,undefined,[...flags,'bridge'])
 assert.equal(calls.length,2)
 app.setWidgetOwner('owner-B')
 assert.equal(calls.length,0)
 await app.updateWidget(100,80,undefined,flags)
 assert.equal(calls.length,1)
 const cold=await import('../android-widget.js?cold')
 cold.clearSignedWidget()
 assert.equal(calls.length,0)
 cold.setWidgetOwner()
 await cold.updateWidget(0,0)
 cold.clearSignedWidget()
 assert.equal(calls.length,1)
})
