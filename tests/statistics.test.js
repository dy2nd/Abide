import test from 'node:test'
import assert from 'node:assert/strict'
import {statistics} from '../statistics.js'

test('Watchtower counts mastered numbers once, including removals, ranges and personal verses',()=>{
 const state={
  mastered:['Romans 8:38','John 15:4','Romans 8:39'],
  cards:[{ref:'Romans 8:37-39',n:3},{ref:'1 John 1:1',n:3,words:'custom'},{ref:'John 15:5',n:2}],
  days:['2026-01-11','2026-01-05','2026-01-07','2026-01-07','2026-01-08','2026-01-12','2026-01-14','2026-01-17']
 }
 const catalog=[{ref:'Romans 8:38–39',topic:'Love'},{ref:'Romans 8:37',topic:'Strength'},{ref:'John 15:4',topic:'Bearing fruit'}]
 const before=structuredClone(state)
 const stats=statistics(state,catalog,'2026-01-14')
 assert.deepEqual(stats,{
  learned:5,days:6,current:3,best:3,week:[2,0,2,1,0,0,1],
  topics:[
   {name:'Love',refs:['Romans 8:38','Romans 8:39']},
   {name:'Bearing fruit',refs:['John 15:4']},
   {name:'Strength',refs:['Romans 8:37']},
   {name:'Unclassified',refs:['1 John 1:1']}
  ],
  books:[
   {name:'Romans',refs:['Romans 8:37','Romans 8:38','Romans 8:39']},
   {name:'1 John',refs:['1 John 1:1']},{name:'John',refs:['John 15:4']}
  ]
 })
 assert.deepEqual(state,before)
})
test('Empty activity has no practice or earned days',()=>{
 assert.deepEqual(statistics({},[],'2026-01-14'),{learned:0,days:0,current:0,best:0,week:[0,0,0,0,0,0,0],topics:[],books:[]})
})
