import {animalSite} from './animal-sites.js'
// Compact courtyard buildings use the same oblique perspective as the
// larger properties. All art is self-contained for offline widget renders.
import {property} from './village-properties.js'
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const p=(d,c='none',w=1.2,k='#693827')=>`<path d="${d}" fill="${c}" stroke="${k}" stroke-width="${w}"/>`
const g=(x,y,s,art)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`
const use=(id,x,y,s)=>g(x,y,s,`<use href="#land-${id}"/>`)
const ink='#623927',cream='#fff0bb',water='#26776f',wood='#c57b46'
const book=p('M-14 -10Q-6 -13 0 -8Q7 -12 14 -10V6Q5 5 0 9Q-5 4 -14 6Z',cream)+p('M0 -8V9M-11 -6l7 1m-7 3 7 1M4 -5l7 -1m-7 5 7 -1')
const lectern=p('M-16 0h32l-4 4h-9v14h6v3H-9v-3h6V4h-10Z',wood)+g(0,-4,.92,book)+p('M4 -6Q7 -24 18 -23Q17 -14 4 -6Z','#fff9d4')
const shelves=repeat(2,y=>g(0,13*y,1,p('M-15 0h30v13h-30Z',ink)+repeat(7,i=>p(`M${i*4-13} 10v-${6+(i+y)%4}h3V10Z`,[cream,'#c94b35',water,'#ffb04a'][(i+y)%4],.4))))
const roof=(blue)=>p('M-36 -41L-13 -67L32 -61L14 -33Z',blue?'#407781':'#b54125')+
 repeat(4,i=>g(-13-i*5.7,-67+i*6,1,repeat(8,j=>p(`M${j*6} ${j*.85}l6 .85 -5 7q-4 1-6-1Z`,blue?(j%2?'#3c7c89':'#5899a0'):(j%2?'#dc653a':'#ed8342'),.72))))+
 p('M-14 -67l47 6','none',3.4,blue?'#88bdba':'#ffab65')
function lodge(blue,detail,wing=''){
 return p('M-32 -42L11 -36L42 -49V-10L11 4L-32 -2Z','#ffe2a1')+
 p('M11 4V-36L32 -61L45 -43V-10Z','#c17c4d')+p('M-32 -8L11 -2L45 -16V-10L11 4L-32 -2Z','#965138')+
 p('M-27 -2V-20a7 7 0 0 1 14 0V0Z',water)+p('M-24 -22V-3M-20 -24V-3M-16 -20V-1M-27 -15l14 2M-26 -6l13 2')+
 p('M19 -17v-11l11-4v11Z','#613628')+p('M24 -29v10M20 -23l9-3','none',1.1,cream)+
 p('M32 -61l15 20','none',4,ink)+roof(blue)+g(0,-28,.68,detail)+wing+use('flowers',-41,1,.43)
}
const masonry=p('M-19 0v-14l13-6 27 2v15L7 3Z','#d5aa7e')+p('M-19 -14L7 -10L21 -18L-6 -20Z','#fff0c5')+p('M7 -10V3M-19 -7l26 3 14-7M-10 -13v7M-3 -5v7')
const cases={
 scholar:()=>lodge(true,shelves,g(22,-15,1,lectern))+use('cypress',-40,-3,.54),
 library:flags=>g(-9,0,1.15,lodge(false,shelves,g(45,-26,.85,shelves)))+g(-11,-51,.69,book)+
   (flags?.has('bookmark')?'<g data-library-filter="active"><title>Library preferences active</title>'+
    p('M-40 -36h16v25l-8-6-8 6Z','#b62648',1.8)+p('M-41 -37h18v4h-18Z',cream)+
    p('M-32 -30l4 4-4 4-4-4Z','#ffdf7f',.7)+'</g>':''),
 school:()=>lodge(false,p('M-12 2h24v25h-24Z',water)+p('M-10 9h18m-18 6H2m-12 6H6','none',2,cream),p('M-14 -68v-18l16 5-16 5','#dc5430')),
 forge:()=>p('M-6 -25L-1 -78H13L18 -27Z','#905953')+g(0,0,.87,lodge(true,p('M-12 30V8Q0 -8 12 8V30Z','#693025')+p('M-9 28L-4 14L0 20L6 9L9 28Z','#ffad21')))+p('M16 -22H49L45 -16H36L34 -7H40V-4H21V-7H27L26 -16Z','#526169'),
 trees:()=>use('olive',-16,-8,.43)+use('cypress',15,-8,.56)+use('fig',31,0,.34)+g(-22,0,.6,barrier),
 nursery:()=>g(1,-5,.95,lectern)+use('bush',23,2,.58)+use('flowers',-36,2,.46),
 sheep:(flags,animated)=>animalSite('sheep',flags?.has('lambs'),animated),
 treasury:()=>g(0,0,.76,lodge(false,p('M-10 20V6a10 10 0 1 1 20 0v14Z','#edaf29')+p('M0 4v10','none',4))),
 coop:(flags,animated)=>animalSite('coop',flags?.has('chicks'),animated),
 mason:()=>g(3,-18,1,masonry)+g(-14,-4,1,masonry)+g(24,-1,.8,masonry)+p('M-23 -12L-9 -43','none',4,wood)+p('M-20 -43l5-7 16 8-4 8Z','#526169'),
 fishing:(flags,animated)=>animalSite('fishing',flags?.has('dock'),animated),
}
const barrier=p('M0 -12l69 6v4L0 -8Z',wood)+repeat(6,i=>p(`M${i*13} ${i}v-16l2-2 2 2v16Z`,cream))
const lanes={trees:'q-9 -62 -21 -108',library:'q-7 -32 -23 -60',nursery:'q0 -23 19 -49',scholar:'q4 18 18 30',school:'q14 74 71 102',forge:'q-42 -8 -71 -32',sheep:'q5 -16 -8 -43',coop:'q-3 -32 11 -56',treasury:'q21 64 3 103',market:'q22 -39 28 -90',press:'q6 -23 8 -55',scriptorium:'q-37 -17 -17 -81',mason:'q10 -25 29 -37',fishing:'q52 84 122 106',hall:'q90 13 146 -79',pip:'q12 35 -20 83'}
export const pathTo=({x,y,id})=>{
 const route='M'+x+' '+y+lanes[id]
 return p(route,'none',13,'#d3a35b')+p(route,'none',10,'#f5d591')
}
export function littleSite(site,built,flags,animated=false){
 const {x,y,id,name,artId}=site
 const art=built?(cases[id]?.(flags,animated)||g(0,0,.48,property(artId))):use('flowers',-29,3,.65)+use('bush',16,0,.5)+p('M-10 0v-21h3V0Z',wood)+p('M-18 -30h20v18h-20Z',cream)+p('M-13 -21h10m-5 -5v10','none',2,water)
 return `<g transform="translate(${x} ${y})" data-estate="${id}" cursor="pointer"><title>${name}${built?" annex":" plot"}</title><ellipse rx="47" ry="14" fill="#dbb672" opacity=".64"/><ellipse cx="4" cy="-2" rx="36" ry="8" fill="#604329" opacity=".35"/>${art}</g>`
}

// The sign stays beside the front step, leaving the door and path open.
export function checklistSign(built){
 const icons=[
  'M-5 5L2 -2M-3 3Q-7 -4 5 -5Q5 6 -3 3',
  'M4 -2A4.5 4.5 0 1 0 4 2M4 -6V-2H0',
  'M-6 4V-4Q-3 -5 0 -3Q3 -5 6 -4V4Q3 3 0 5Q-3 3 -6 4M0 -3V5'
 ]
 const count=icons.filter((_,i)=>built.has('task'+i)).length
 const board=p('M-16 1V-22H-12V1ZM12 1V-22H16V1Z',wood)+
  p('M-30 -9V-36L0 -42L30 -36V-9Z',wood)+p('M-28 -12V-33L0 -39L28 -33V-12Z',cream)+
  p('M-32 -36L0 -43L32 -36','none',3,ink)+
  repeat(3,i=>{
   const done=built.has('task'+i)
   return g(i*18-18,-23,1,`<g data-task="${i}" data-done="${done}">`+
    p('M-8 -8H8V8H-8Z',done?water:'#f9dea0')+
    p(icons[i],'none',1.65,done?cream:ink)+
    (done?p('M-4 10L-1 13L5 9','none',2.6,'#224c30'):'')+'</g>')
  })+
  (built.has('bonus')?'<g data-bonus=""><use href="#vine-bunch1" transform="translate(29 -33) scale(.62)"/></g>':'')
 return `<g data-checklist="${count}" cursor="pointer"><title>Daily checklist, ${count} of 3 done</title>${g(50,18,1,board)}</g>`
}
export function waymark({id,name,x,y}){
 // The permanent Scriptorium stands west of the original reading annex.
 if(id==='scriptorium'){
  const sign=p('M-3 0V-41H3V0Z',wood)+p('M-30 -25L-16 -39H22V-11H-16Z',wood)+
   g(3,-24,1,book)+p('M-13 -25h-10l5 -5m-5 5l5 5','none',2,cream)
  return `<g data-estate="${id}" cursor="pointer"><title>${name} directions</title>${g(x,y,1,'<rect x="-35" y="-48" width="70" height="54" fill="transparent"/>'+use('flowers',-25,0,.46)+sign)}</g>`
 }
 const arrow=p('M-2 0V-32H2V0Z',wood)+p('M-14 -29H9L15 -23L9 -17H-14Z',cream)+p('M-9 -23H8L4 -26M8 -23L4 -20','none',2,water)
 return `<g data-estate="${id}" cursor="pointer"><title>${name} directions</title>${g(x,y,1,use('flowers',-25,0,.46)+arrow)}</g>`
}
