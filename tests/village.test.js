import assert from 'node:assert/strict'
import {test} from 'node:test'
import {growth,landmarks,mapSVG,villageSnapshot,widgetSVG} from '../village.js'
import {property} from '../village-properties.js'
import {orchard} from '../valley.js'

test('250 distinct verses open the full valley without delaying any previous unlock',()=>{
 assert.deepEqual(landmarks.map(l=>l.goal),[1,3,5,8,12,15,18,21,25,30,35,40,45,50,60,70,80,85,100,115,130,150,175,200,250])
 // Art IDs correspond to the original thresholds, so no property is lost.
 assert.deepEqual(landmarks.map(l=>l.artId),[1,3,5,8,12,16,21,28,35,45,60,75,100,125,150,180,215,250,300,375,450,550,675,825,1000])
 assert.equal(landmarks.length,25)
 assert.equal(mapSVG(250,100),mapSVG(1000,100))
 assert.equal(new Set(landmarks.map(({artId})=>property(artId))).size,25)
 for(const [index,{goal,artId,name,x,y}] of landmarks.entries()){
  assert.ok(goal<=artId)
  const box=growth(goal)
  assert.ok(x-116>=box.x && x+116<=box.x+box.width && y-180>=box.y && y+15<=box.y+box.height,name)
  assert.ok(property(artId).length>100,name)
  for(const n of [goal-1,goal]){
   const svg=mapSVG(n,0)
   assert.equal(svg.includes('<title>'+name+'</title>'),goal<=n)
   if(n===goal)assert.ok(svg.includes(`data-site="${goal}"><title>${name}</title>${property(artId)}`),name)
   assert.equal(svg.match(/data-site=/g)?.length||0,index+Number(n===goal))
  }
 }
})

test('100 practice days fill stable groves, with room for paths and the gate',()=>{
 const trees=(n,b)=>orchard(n,b).match(/<use[^>]+>/g)||[]
 const all=trees(100)
 assert.equal(all.length,222)
 assert.equal(trees(100,growth(0)).length,2)
 for(let d=1;d<=100;d++){
  const added=trees(d).length-trees(d-1).length
  assert.ok(d<3?added===1:added===2||added===3)
  assert.deepEqual(trees(d),all.filter(t=>+t.match(/data-day="(\d+)"/)[1]<=d))
 }
 assert.equal(orchard(5000),orchard(100))
 let previous=[]
 for(const n of [0,...landmarks.map(l=>l.goal)]){
  const visible=trees(100,growth(n))
  assert.ok(previous.every(t=>visible.includes(t)))
  previous=visible
 }
 assert.deepEqual(previous,all)
 const points=all.map(t=>t.match(/translate\((-?\d+) (-?\d+)\)/).slice(1).map(Number))
 for(const [i,[x,y]] of points.entries()){
  assert.ok(!points.slice(i+1).some(([u,v])=>Math.hypot(x-u,y-v)<66))
  assert.ok(!(x>=1354&&x<=1414&&y>=1120&&y<=1360))
  assert.ok(!(x>=1204&&x<=1558&&y>=1260&&y<=1334))
 }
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
 assert.deepEqual(growth(250),prev)
 assert.deepEqual(growth(5000),prev)
})

test('the first daily tree grows inside the opening vineyard',()=>{
 const {x,y,width,height}=growth(0)
 const roots=[...orchard(1).matchAll(/translate\((-?\d+) (-?\d+)\)/g)]
 const [,left,base]=roots[0].map(Number)
 assert.ok(left>=x && left<=x+width && base>=y && base<=y+height)
 assert.equal(new Set(roots.map(m=>m[0])).size,1)
})

test('earned farm upgrades are present on both the map and the widget',()=>{
 const items=['vines','growerHome','well','mill','bakerHome']
 for(const [n,count] of [[0,1],[1,2],[3,3],[5,4],[17,4],[18,5],[250,5],[1000,5]]){
  for(const svg of [mapSVG(n,0,items),widgetSVG(n,0,'square',items),widgetSVG(n,0,'wide',items)]){
   const visible=[...svg.matchAll(/data-upgrade="(\w+)"/g)].map(m=>m[1])
   assert.deepEqual(visible.sort(),items.slice(0,count).sort())
  }
  assert.doesNotMatch(mapSVG(n,0),/data-upgrade=/)
 }
})

test('decorations appear at earned sites on the map and both widgets',()=>{
 const items=['bloomGarden','wellGarden','marketFlags']
 for(const [n,count] of [[0,0],[1,1],[3,2],[7,2],[8,3],[250,3]]){
  for(const svg of [mapSVG(n,100,items),widgetSVG(n,100,'square',items),widgetSVG(n,100,'wide',items)]){
   const visible=[...svg.matchAll(/data-upgrade="(\w+)"/g)].map(m=>m[1])
   assert.deepEqual(visible.sort(),items.slice(0,count).sort())
  }
 }
})
