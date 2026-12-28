import test from 'node:test'
import assert from 'node:assert/strict'
import {estates,landmarks} from '../village.js'
import {estateItems,upgrades} from '../fruit.js'
import {helpButton,helpCopy,menuKey} from '../pip-help.js'

test('every property, home, improvement and scenic landmark has a short introduction and next step',()=>{
 const keys=new Set([...estates,...upgrades.filter(u=>u.home)].map(e=>e.id))
 for(const site of landmarks)keys.add('site'+site.goal)
 for(const id of keys){
  const [title,description,next,button]=helpCopy('building:'+id)
  assert.ok(title&&description&&next&&button,id)
  assert.ok((description+' '+next).split(/\s+/).length<=40,id)
 }
 for(const item of estateItems)assert.ok(helpCopy(menuKey(item.name)),item.name)
 assert.equal(menuKey('Village Library'),'building:library')
 assert.equal(menuKey('Vineyard shop'),'Vineyard shop')
 assert.equal(menuKey('Market Square'),'building:market')
})

test('help controls are labeled, static and never submit a form',()=>{
 for(const key of ['practice','review','library','village','discover','Settings','Verse context']){
  const button=helpButton(key)
  assert.ok(button.includes('type="button"')&&button.includes('aria-label="Ask Pip for help"'))
  assert.ok(!button.includes('<animate'))
 }
})

test('property tips explain a purpose or milestone without visual searches',()=>{
 const scenic=new Set([18,30,50,60,80,115,130,150,175])
 for(const id of [...estates.map(e=>e.id),...landmarks.map(e=>'site'+e.goal),...upgrades.filter(u=>u.home).map(u=>u.id)]){
  const [,line,detail]=helpCopy('building:'+id)
  assert.doesNotMatch(line+' '+detail,/zoom in|look for|can you (spot|find)|find the |spot the /i,id)
  const goal=Number(id.slice(4))
  if(scenic.has(goal)){
   assert.ok(detail.includes(goal+' memorized verses')&&detail.includes('opens for free'),id)
   scenic.delete(goal)
  }
 }
 assert.equal(scenic.size,0)
 assert.deepEqual(helpCopy('building:site30').slice(0,3),['Lakeside inn',
  'Travelers rest here on the road by the lake.',
  'This inn marks 30 memorized verses and opens for free.'])
})
