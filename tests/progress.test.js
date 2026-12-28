import assert from 'node:assert/strict'
import {test} from 'node:test'
import {calendarDay,countStreak,dayList,cleanProgress,addMastery} from '../progress.js'

test('one practice day per date with a grace period until today ends',()=>{
 const days=dayList(['2024-02-29','2024-02-28','Thu Feb 29 2024','2024-03-01'])
 assert.deepEqual(days,['2024-02-28','2024-02-29','2024-03-01'])
 assert.equal(countStreak(days,'2024-03-01'),3)
 assert.equal(countStreak(days,'2024-03-02'),3)
 assert.equal(countStreak(days,'2024-03-03'),3)
 assert.throws(()=>dayList(['2025-02-29']))
})
test('account calendar follows local midnight across daylight saving changes',()=>{
 const zone='America/Denver'
 const now=new Date('2025-03-10T06:00:00Z')
 assert.equal(calendarDay(zone,new Date(+now-1)),'2025-03-09')
 assert.equal(calendarDay(zone,now),'2025-03-10')
 assert.equal(calendarDay(zone,now,1),'2025-03-09')
 assert.equal(calendarDay('America/Los_Angeles',now),'2025-03-09')
})
test('backup retains review status, bookmarks and direction, rejects duplicate IDs',()=>{
 const card={id:14,ref:'Romans 8:38–39',words:'Sample',n:3,star:true}
 const snapshot={cards:[card],days:[],last:14,reverse:true,alternate:false,romansAdded:true}
 assert.deepEqual(cleanProgress(snapshot),{...snapshot,mastered:['Romans 8:38','Romans 8:39'],fruit:{owned:{'Romans 8:38–39':0},harvests:{},upgrades:[],estate:{version:1,paid:{},dates:{}}}})
 assert.throws(()=>cleanProgress({...snapshot,cards:[card,card]}))
})
test('one automatic rest per Monday–Sunday week preserves actual practiced days',()=>{
 // Monday 1 January through Saturday 6 January.
 const days=['2024-01-01','2024-01-03']
 assert.equal(countStreak(days,'2024-01-03'),2)
 assert.equal(countStreak(days,'2024-01-04'),2)
 assert.equal(countStreak(days,'2024-01-05'),0)
 assert.equal(countStreak([...days,'2024-01-05'],'2024-01-06'),1)
 assert.equal(days.length,2)
 // Sunday and Monday are in separate weeks.
 const weekend=['2024-01-06','2024-01-09']
 assert.equal(countStreak(weekend,'2024-01-09'),2)
 assert.equal(countStreak(weekend,'2024-01-11'),0)
 assert.equal(countStreak([],'2024-01-01'),0)
 assert.equal(countStreak(['2026-12-14','2026-12-23'],'2026-12-25'),1)
 assert.equal(countStreak(['2024-01-01','2024-02-02'],'2024-02-02'),1)
})
test('mastery counts unique verse numbers across overlapping ranges and does not shrink',()=>{
 const mastered=new Set()
 assert.equal(addMastery(mastered,'Romans 8:38–39'),2)
 assert.equal(addMastery(mastered,'romans 8:37-39'),1)
 assert.equal(addMastery(mastered,'Romans 8:38'),0)
 assert.equal(addMastery(mastered,'Acts 8:36–38'),2)
 assert.equal(addMastery(mastered,'Psalms 23:1-6'),6)
 const snapshot={cards:[],mastered:[...mastered],days:[],reverse:false}
 assert.equal(cleanProgress(snapshot).mastered.length,11)
 snapshot.cards.push({id:14,ref:'Romans 8:38–39',words:'Test',n:0})
 assert.equal(cleanProgress(snapshot).mastered.length,11)
 assert.throws(()=>cleanProgress({...snapshot,mastered:['Fake 1:1']}))
})
