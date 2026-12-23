// A harvest renews when the date changes in the practice calendar. A day
// can be shorter or longer than 24 hours, and some zones skip midnight.
function nextDay(zone,from){
 const date=new Intl.DateTimeFormat('en-US',{timeZone:zone})
 const today=date.format(from)
 let lo=from,hi=from+48*60*60*1000
 while(hi-lo>1){
  const mid=Math.floor((lo+hi)/2)
  if(date.format(mid)===today)lo=mid
  else hi=mid
 }
 return hi
}

// Reuse the boundary across ticks. Recheck on date or zone changes and
// when the device clock moves back before the first observation.
let cache
export function harvestCountdown(zone,now=new Date()){
 const time=now.getTime()
 if(!cache||cache.zone!==zone||time<cache.from||time>=cache.until){
  cache={zone,from:time,until:nextDay(zone,time)}
 }
 const seconds=Math.ceil((cache.until-time)/1000)
 if(seconds<60)return seconds+'s'
 const minutes=Math.ceil(seconds/60)
 if(minutes<60)return minutes+'m'
 const remainder=minutes%60
 return Math.floor(minutes/60)+'h'+(remainder?' '+remainder+'m':'')
}
