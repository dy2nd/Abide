// Curves double as centerlines for stonework and for the original earth lanes.
const p=(d,fill='none',stroke='#79523d',width=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const group=(t,art)=>`<g transform="${t}">${art}</g>`
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const pattern=`<defs><pattern id="mason-paving" width="48" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-11)">
<rect width="48" height="22" fill="#b38964"/>
${[0,11].map(y=>repeat(4,i=>`<rect x="${i*16+(y?-7:0)}" y="${y}" width="15" height="10" rx="2.5" fill="${['#ecd4a4','#f7e2bb','#e8cea1'][(i+y)%3]}"/>`)).join('')}</pattern></defs>`
export function stoneRoads(roads){
 return `<g data-masonry="paths">${pattern}${roads.map((d,i)=>p(d,'none','url(#mason-paving)',i?30:22)).join('')}</g>`
}
function span(){
 const edge='M-99 5Q0-28 99 5'
 const parapet=p('M-99 5Q0-28 99 5v14Q0-14-99 19Z','#c08c64')+
  repeat(12,i=>{
   const x=(i-6)*16.5,y=5+((i-6)**2-36)*.458
   return p(`M${x} ${y}v14`,'none','#835138',1.6)
  })+p(edge,'none','#704d33',8)+p(edge,'none','#ffe3aa',5)+
  [-94,94].map(x=>group('translate('+x+' 0)',p('M-6 18v-32H6V18Z','#e7b881')+p('M-8 -15H8v6H-8Z','#ffdc9f')+p('M-5-15V-24L0-29L5-24V-15Z','#ffcf46')+p('M-6-23H6L0-30Z','#516466'))).join('')
 return p('M-98 41Q0 12 98 41','none','#244943',9)+
  group('translate(0 -48)',parapet)+
  p('M-98-34Q0-67 98-34V38Q0 5-98 38Z','url(#mason-paving)')+
  group('translate(0 19)',parapet)
}
export function stoneBridges(){
 return `<g data-masonry="bridge">${pattern.replaceAll('mason-paving','mason-span')}${[[372,682,9,153],[421,1278,-18,200]].map(([x,y,a,w])=>group(`translate(${x} ${y}) rotate(${a}) scale(${w/170} 1)`,span().replaceAll('mason-paving','mason-span'))).join('')}</g>`
}
function battlements(){
 return p('M86-20V-70L151-79L174-111V-75L149-36Z','#ddaa78')+
  p('M151-79L174-111V-75L149-36Z','#ac7250')+
  repeat(3,i=>p(`M87 ${-37-i*11}l64 -9 22 -34`,'none','#af7251'))+
  repeat(6,i=>p(`M${94+i*10} ${-70-i*1.4}v10m-4 1v11m5-1v10`,'none','#ae774f'))+
  p('M86-70L148-79L171-114L176-111L153-74L86-64Z','#fce0af')+
  repeat(4,i=>group(`translate(${92+i*16} ${-68-i*2.3})`,p('M0 0v-10l10-2v10Z','#ffdfa6')))+
  group('translate(168 -75)',p('M-7 0v-46H9V0Z','#e6b277')+p('M2-46H9V0H2Z','#b98155')+
   p('M-10-46H12v7H-10Z','#fff0be')+p('M-11-46L1-63L13-46Z','#a94229')+
   p('M-1-35v9','none','#633424',3))
}
export function stoneWalls(){
 return '<g data-masonry="walls">'+battlements()+group('scale(-1 1)',battlements())+'</g>'
}
export function stoneSample(id){
 if(id==='bridge')return pattern+group('translate(0 -26) scale(.88)',span())
 if(id==='paths')return stoneRoads(['M-96-13C-37 14-24-102 88-55'])
 return group('translate(-199 34) scale(1.58 1.02)',battlements())
}
