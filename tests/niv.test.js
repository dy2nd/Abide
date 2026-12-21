import test from 'node:test'
import assert from 'node:assert/strict'
import {parseSource,hydrateCatalog} from '../niv.js'
const cards=[{ref:'John 3:16'},{ref:'Romans 8:38–39'}]
const sample={translation:'NIV',verses:{'Romans 8:38-39':'  Sample  '}}
test('only accept declared NIV with known unique references and valid wording',()=>{
 assert.deepEqual(parseSource(sample,cards),{'Romans 8:38–39':'Sample'})
 assert.throws(()=>parseSource({...sample,translation:'NIrV'},cards))
 for(const verses of [null,[],{}, {'John 3:16':1},{'John 3:16':' '},{'John 3:16':'x'.repeat(1501)},{'Nope':'x'},{'Romans 8:38–39':'y',...sample.verses}])
  assert.throws(()=>parseSource({translation:'NIV',verses},cards))
})
test('previews do not follow another account or installation',()=>{
 globalThis.location={href:'https://example.org/Abide/'}
 Object.defineProperty(globalThis,'localStorage',{value:{getItem:k=>k==='abide-niv-v1:/Abide/:a'?JSON.stringify(sample):null},configurable:true})
 hydrateCatalog(cards,'a')
 assert.equal(cards[1].words,'Sample')
 hydrateCatalog(cards,'b')
 assert.ok(cards.every(c=>!c.words))
 hydrateCatalog(cards)
 assert.ok(cards.every(c=>!c.words))
 location.href='https://example.org/other/'
 hydrateCatalog(cards,'a')
 assert.ok(cards.every(c=>!c.words))
})

test('disjoint file and paste imports combine, overlapping references replace, failures preserve previews',async t=>{
 const {default:catalog}=await import('../verses.js')
 const local=catalog.map(({ref})=>({ref}))
 const storage=new Map()
 const elements={input:{},textarea:{},'[data-load]':{},'[data-remove]':{},'[role=alert]':{}}
 const panel={isConnected:true,querySelector:selector=>elements[selector]}
 const globals={
  location:{href:'https://example.org/Abide/'},
  document:{querySelector:()=>panel},
  localStorage:{
   getItem:key=>storage.get(key),
   setItem:(key,value)=>storage.set(key,value),
   removeItem:key=>storage.delete(key)
  }
 }
 for(const [name,value] of Object.entries(globals)){
  const before=Object.getOwnPropertyDescriptor(globalThis,name)
  Object.defineProperty(globalThis,name,{value,configurable:true})
  t.after(()=>before?Object.defineProperty(globalThis,name,before):Reflect.deleteProperty(globalThis,name))
 }
 const {bindSource}=await import('../niv.js')
 const source=rows=>JSON.stringify({translation:'NIV',verses:Object.fromEntries(rows.map(({ref})=>[ref,'Sample '+ref]))})
 const paste=raw=>{
  elements.textarea.value=raw
  elements['[data-load]'].onclick()
 }
 const previews=()=>local.filter(v=>v.words).length
 hydrateCatalog(local,'a')
 let changed=0
 bindSource(local,()=>changed++)
 elements.input.files=[new Blob([source(local.slice(0,495))])]
 await elements.input.onchange()
 assert.equal(previews(),495)
 const saved={...local[14],n:3}
 paste(source(local.slice(495)))
 assert.equal(previews(),1000)
 hydrateCatalog(local,'b')
 assert.equal(previews(),0)
 hydrateCatalog(local,'a')
 assert.equal(previews(),1000)
 paste('invalid')
 assert.equal(previews(),1000)
 paste(JSON.stringify(sample))
 assert.equal(previews(),1)
 assert.equal(local[14].words,'Sample')
 assert.equal(saved.words,'Sample Romans 8:38–39')
 assert.equal(saved.n,3)
 globals.localStorage.setItem=()=>{throw Error('Storage full')}
 paste(source(local.slice(495)))
 assert.equal(changed,3)
 assert.equal(previews(),1)
 hydrateCatalog(local,'a')
 assert.equal(previews(),1)
})
