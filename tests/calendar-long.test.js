import {test} from 'node:test'
import assert from 'node:assert/strict'
import {calendarDay,dayList,countStreak,cleanProgress} from '../progress.js'

test('a decade of practice with one rotating weekly rest never earns an extra tree or loses the streak',()=>{
 const dates=[]
 const monday=Date.UTC(2020,0,6)
 const day=i=>new Date(monday+86400000*i).toISOString().slice(0,10)
 for(let week=0;week<522;week++){
  const rest=(week+6)%7
  for(let d=0;d<7;d++)if(d!==rest)dates.push(day(week*7+d))
  if(week%13===0)assert.equal(countStreak(dates,day(week*7+7)),6*(week+1))
 }
 const latest=522*7
 const history=dayList([...dates,...dates].reverse())
 assert.equal(history.length,3132)
 assert.equal(countStreak(history,day(latest+1)),3132)
 assert.equal(countStreak(history,day(latest+2)),0)
 assert.equal(countStreak([...history,day(latest+2),day(latest+3)],day(latest+2)),1)
})

test('calendar follows the account through year boundaries, repeated hours and fractional-offset zones',()=>{
 for(const [zone,instant,expected,yesterday] of [
  ['Pacific/Kiritimati','2024-12-31T10:00:00Z','2025-01-01','2024-12-31'],
  ['Pacific/Honolulu','2024-12-31T10:00:00Z','2024-12-31','2024-12-30'],
  ['Asia/Kathmandu','2024-02-29T18:15:00Z','2024-03-01','2024-02-29'],
  ['America/New_York','2024-11-04T05:00:00Z','2024-11-04','2024-11-03']
 ]){
  const date=new Date(instant)
  assert.equal(calendarDay(zone,date),expected)
  assert.equal(calendarDay(zone,date,1),yesterday)
  assert.equal(calendarDay(zone,new Date(date-1)),yesterday)
 }
 const fall=['05','06'].map(hour=>calendarDay('America/New_York',new Date('2024-11-03T'+hour+':30:00Z')))
 assert.deepEqual(dayList(fall),['2024-11-03'])
})

test('legacy backup round trips with an overlapping personal verse, day aliases and an absent active card',()=>{
 const legacy={
  cards:[{id:14,ref:'Romans 8:38–39',words:'Example',n:3},{id:96,ref:'Romans 8:39',words:'Personal',star:true,n:3}],
  days:['Thu Feb 29 2024','2024-02-29','Wed Feb 28 2024'],reverse:true,last:99
 }
 const restored=cleanProgress(legacy)
 assert.deepEqual(restored.days,['2024-02-28','2024-02-29'])
 assert.deepEqual(restored.mastered,['Romans 8:38','Romans 8:39'])
 assert.equal(restored.last,undefined)
 assert.equal(restored.cards[1].star,true)
 assert.equal(restored.reverse,true)
 assert.equal(restored.alternate,true)
 assert.deepEqual(cleanProgress(JSON.parse(JSON.stringify(restored))),restored)
 assert.throws(()=>cleanProgress({...legacy,days:['Feb 31 2024']}))
 assert.throws(()=>cleanProgress({...legacy,cards:[{...legacy.cards[0],n:4}]}))
})
