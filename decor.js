// Shop miniatures reuse the actual map shapes, drawn in local coordinates.
const group=(x,y,shape,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${shape}</g>`
const path=(d,c='none',w=1,stroke='#64402c')=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`
const oval=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`
const shadow=(x,y,w,h)=>oval(x,y,w,h,'#53442c55')
const colors=['#ff755a','#fff5cb','#ffb927','#db87f0']
function posy(seed){
 const blooms=[[-7,-9],[-2,-16],[6,-12],[0,-7]]
 return path('M-7 0Q-14 -4 -12 -12L-6 -9Q-10 -17 -3 -20L2 -11Q9 -20 11 -13L7 -8L14 -11Q11 1 -7 0Z','#3b6d3a',.7,'#36512f')+
 path('M-2 -1Q-10 -3 -11 -8Q-5 -7 -2 -1M3 -1Q6 -7 11 -8Q10 -4 3 -1M1 -2L-2 -14L4 -8Z','#8aba43',0)+
 blooms.map(([x,y],i)=>group(x,y,path('M0 -3C4 -7 6 -3 4 0C8 4 3 6 1 4C-2 8 -5 4 -4 2C-9 -1 -5 -5 -3 -3Q-4 -7 0 -3Z',colors[(i+seed)%4],.6,'#904326')+oval(0,0,2,2,'#a84523')+oval(-.5,-.6,1.5,1.4,'#ffe267'),i===1?1:.75)).join('')
}
function blooms(){
 return shadow(2,0,55,14)+
 path('M-50 -8Q-34 -24 2 -24Q40 -23 48 -11V-2Q43 9 19 10Q-31 12 -50 1Z','#a26243')+
 oval(-2,-9,49,14,'#764733')+
 [[-22,-13],[2,-18],[27,-14],[-38,-6],[-15,-4],[8,-2],[32,-4]].map(([x,y],i)=>group(x,y,posy(i),i===1?1.4:1)).join('')+
 [[-49,-7],[-36,-2],[-22,0],[-8,1],[6,2],[20,1],[34,-1],[46,-5]].map(([x,y],i)=>group(x,y,
 path('M0 0L11 -1L14 3L13 9L2 10L0 8Z',i%2?'#dca476':'#edbc84')+path('M0 0L11 -1L14 3L2 4Z','#ffe2ac',.6))).join('')
}
function bench(){
 return shadow(2,-1,49,8)+
 path('M-26 -36H-22V0H-26ZM22 -36H26V0H22Z','#925537')+
 path('M-31 -33H31V-25H-31ZM-31 -24H31V-17H-31Z','#c97b39')+
 path('M-30 -32H29M-30 -23H29M-17 -29Q-10 -28 -6 -30','none',1.3,'#ffcf79')+
 path('M-31 -13H31L28 -1H24V-8H-24V-1H-28Z','#8c4b2f')+
 path('M-31 -16H31L36 -10V-7H-36V-10Z','#924b2e')+
 path('M-31 -16H31L36 -10H-36Z','#ffc170')+
 path('M-33 -13H33M-26 -29h1M25 -29h1')+
 [-38,38].map((x,i)=>group(x,-1,path('M-9 -12H9L6 1H-6Z','#cf5d32')+
 path('M-10 -14H10V-10H-10Z','#ff9e50')+group(0,-13,posy(i+1),.92))).join('')
}
function lights(){
 const pole=shadow(0,0,9,3)+path('M-2 0V-93H2V0Z','#a65c2f')+path('M-1 -90V-2','none',1.2,'#ffcf86')+
 path('M-4 -93L0 -100L4 -93V-90H-4Z','#e1a03f')
 return group(-74,0,pole)+group(74,0,pole)+
 path('M-74 -88Q0 -62 74 -88','none',2)+
 [-60,-40,-20,0,20,40,60].map((x,i)=>group(x,(-75-13*(x/74)**2).toFixed(1),
 i%2?path('M-6 0L6 0L0 13Z',i===3?'#f9bf3c':'#288576'):
 oval(0,12,17,17,'#ffdc6838')+path('M0 0V6M0 18V24','none',2)+
 path('M-5 5H5L8 10L5 19H-5L-8 10Z','#ff953f')+
 path('M-4 10L0 4L4 10L2 17H-2Z','#fff38b',0)+
 path('M-7 6L0 1L7 6ZM-5 18H5V20H-5Z','#b45227'))).join('')
}

const shapes={bloomGarden:blooms,wellGarden:bench,marketFlags:lights}
export function decorPreview(id){
 const box=id==='marketFlags'?'-90 -116 180 135':'-68 -65 136 102'
 return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="${box}" stroke-linejoin="round" stroke-linecap="round"><rect x="-100" y="-120" width="200" height="170" fill="#c3d073"/>${oval(0,-3,85,25,'#adbf5f')}${shapes[id]()}</svg>`
}
export function decoration(id,x,y){
 return `<g data-upgrade="${id}">${group(x,y,shapes[id]())}</g>`
}
