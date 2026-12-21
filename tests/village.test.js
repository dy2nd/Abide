import assert from 'node:assert/strict'
import {test} from 'node:test'
import {growth,landmarks,mapSVG,villageSnapshot,widgetSVG} from '../village.js'
import {property} from '../village-properties.js'
import {orchard} from '../valley.js'

test('existing rewards keep their thresholds and every new address has illustrated grounds',()=>{
 assert.deepEqual(landmarks.slice(0,13).map(l=>l.goal),[1,3,5,8,12,16,21,28,35,45,60,75,100])
 assert.equal(landmarks.length,25)
 assert.equal(landmarks.at(-1).goal,1000)
 assert.equal(new Set(landmarks.map(({goal})=>property(goal))).size,25)
 for(const [index,{goal,name,x,y}] of landmarks.entries()){
  const box=growth(goal)
  assert.ok(x-116>=box.x && x+116<=box.x+box.width && y-180>=box.y && y+15<=box.y+box.height,name)
  assert.ok(property(goal).length>100,name)
  for(const n of [goal-1,goal]){
   const svg=mapSVG(n,0)
   assert.equal(svg.includes('<title>'+name+'</title>'),goal<=n)
   assert.equal(svg.match(/data-site=/g)?.length||0,index+Number(n===goal))
  }
 }
})

test('each practice day adds its own stable tree through the first 2,182 days',()=>{
 const trees=n=>orchard(n).match(/<use[^>]+>/g)||[]
 const all=trees(2182)
 assert.equal(all.length,2182)
 assert.equal(new Set(all).size,2182)
 for(const days of [0,1,24,140,141,312,365,730,1000,1082,2000]){
  assert.deepEqual(trees(days),all.slice(0,days))
 }
 assert.equal(trees(5000).length,2182)
 assert.match(orchard(5000),/data-orchard="5000"/)
})

test('square and wide widget snapshots render offline, without scripts, motion or library data',()=>{
 assert.deepEqual(villageSnapshot(21,42),{version:1,verses:21,trees:42})
 assert.equal(widgetSVG('<script>','private'),widgetSVG(0,0))
 for(const shape of ['square','wide']){
  for(const n of [0,1,5,21,100,1000]){
   const svg=widgetSVG(n,365,shape)
   assert.equal(svg,widgetSVG(n,365,shape))
   assert.ok(svg.startsWith('<svg width="'+(shape==='wide'?1200:600)+'" height="600"'))
   assert.doesNotMatch(svg,/<(?:script|foreignObject|image|animate|style)|href="(?!#)|url\((?!#)/i)
   const ids=[...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
   assert.equal(new Set(ids).size,ids.length)
   for(const [,id] of svg.matchAll(/(?:href="#|url\(#)([\w-]+)/g))assert.ok(ids.includes(id),id)
  }
 }
 assert.match(mapSVG(1,1),/<animateMotion/)
})

test('each unlock strictly expands the map and widgets frame the new address',()=>{
 let prev=growth(0)
 assert.deepEqual(prev,{x:935,y:566,width:350,height:350})
 for(const {goal,x,y} of landmarks){
  assert.deepEqual(growth(goal-1),prev)
  const box=growth(goal)
  assert.ok(box.x<=prev.x && box.y<=prev.y)
  assert.ok(box.width>prev.width && box.height>prev.height)
  assert.ok(box.x+box.width>=prev.x+prev.width && box.y+box.height>=prev.y+prev.height)
  const view=svg=>svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number)
  assert.deepEqual(view(mapSVG(goal,0)),Object.values(box))
  for(const shape of ['square','wide']){
   const [l,t,w,h]=view(widgetSVG(goal,0,shape))
   assert.ok(x>=l && x<=l+w && y>=t && y<=t+h,goal+' '+shape)
   assert.ok(l>=box.x && t>=box.y && l+w<=box.x+box.width && t+h<=box.y+box.height)
  }
  prev=box
 }
 assert.deepEqual(prev,{x:-900,y:0,width:4200,height:3000})
 assert.deepEqual(growth(5000),prev)
})

test('the first daily tree grows inside the opening vineyard and no two planting spots coincide',()=>{
 const {x,y,width,height}=growth(0)
 const roots=[...orchard(2182).matchAll(/translate\((-?\d+) (-?\d+)\)/g)]
 const [,left,base]=roots[0].map(Number)
 assert.ok(left>=x && left<=x+width && base>=y && base<=y+height)
 assert.equal(new Set(roots.map(m=>m[0])).size,2182)
})
