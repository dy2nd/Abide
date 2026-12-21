// Streaks use one calendar per account, independent of the device's current zone.
export function calendarDay(zone,now=new Date(),offset=0){
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(now)
 const {year,month,day}=Object.fromEntries(parts.map(p=>[p.type,Number(p.value)]))
 return new Date(Date.UTC(year,month-1,day-offset)).toISOString().slice(0,10)
}
export function dayList(values){
 if(!Array.isArray(values)||values.length>50000)throw Error('Invalid calendar')
 return [...new Set(values.map(value=>{
  if(typeof value!=='string'||!/^([0-9]{4}-[0-9]{2}-[0-9]{2}|[A-Z][a-z]{2} [A-Z][a-z]{2} \d\d \d{4})$/.test(value))throw Error('Invalid date')
  return new Date(value.slice(4,5)==='-'?value:value+' UTC').toISOString().slice(0,10)
 }))].sort()
}
export function countStreak(days,today){
 const dates=new Set(days)
 let time=Date.parse(today),total=0
 const has=()=>dates.has(new Date(time).toISOString().slice(0,10))
 if(!has())time-=86400000
 while(has()){total++;time-=86400000}
 return total
}
export function cleanProgress(data){
 if(!Array.isArray(data.cards)||typeof data.reverse!=='boolean')throw Error('Invalid library')
 const ids=new Set()
 const cards=data.cards.map(({id,n,ref,words,star})=>{
  if(!Number.isSafeInteger(id)||id<0||ids.has(id)||![0,1,2,3].includes(n)||typeof ref!=='string'||!ref.trim()||ref.length>60||typeof words!=='string'||!words.trim()||words.length>1500)throw Error('Invalid card')
  ids.add(id)
  return {id,n,ref,words,star:!!star}
 })
 return {cards,days:dayList(data.days),reverse:data.reverse,alternate:data.alternate!==false,romansAdded:true,last:ids.has(data.last)?data.last:undefined}
}
