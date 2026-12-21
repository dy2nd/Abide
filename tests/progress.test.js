import assert from 'node:assert/strict'
import {test} from 'node:test'
import {calendarDay,countStreak,dayList,cleanProgress} from '../progress.js'

test('one practice day per date with a grace period until today ends',()=>{
 const days=dayList(['2024-02-29','2024-02-28','Thu Feb 29 2024','2024-03-01'])
 assert.deepEqual(days,['2024-02-28','2024-02-29','2024-03-01'])
 assert.equal(countStreak(days,'2024-03-01'),3)
 assert.equal(countStreak(days,'2024-03-02'),3)
 assert.equal(countStreak(days,'2024-03-03'),0)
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
 assert.deepEqual(cleanProgress(snapshot),snapshot)
 assert.throws(()=>cleanProgress({...snapshot,cards:[card,card]}))
})
