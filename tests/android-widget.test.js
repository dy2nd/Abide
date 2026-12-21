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
})
