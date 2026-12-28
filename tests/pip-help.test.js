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
