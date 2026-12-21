// Each landmark uses a local ground anchor. Fronts and returns share an
// oblique projection so trim, masonry and painted details follow the walls.
const ink = '#72422f', plank = '#ab6034', light = '#ffe7ac', dark = '#543632'
const tile = '#d9633c', cream = '#ffedc0', sage = '#438579', leaf = '#608039'
const seq = (n, paint) => Array.from({ length: n }, (_, i) => paint(i)).join('')
const path = (d, fill = 'none', width = 1.25, stroke = ink) =>
  `<path d="${d}" fill="${fill}" stroke="${width ? stroke : 'none'}" stroke-width="${width}"/>`
const paint = (d, color) => path(d, color, 0)
const line = (d, color = ink, w = 1) => path(d, 'none', w, color)
const box = (x, y, w, h, color, sw = 1) => path(`M${x} ${y}h${w}v${h}h-${w}Z`, color, sw)
const oval = (x, y, rx, ry, fill, w = 0) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${w ? ink : 'none'}" stroke-width="${w}"/>`
const group = (t, shapes) => `<g transform="${t}">${shapes}</g>`
const at = (x, y, shapes, scale = 1) => group(`translate(${x} ${y}) scale(${scale})`, shapes)
const front = shapes => group('matrix(1 .14 0 1 0 0)', shapes)
const side = shapes => group('matrix(1 -.55 0 1 0 0)', shapes)
const shadow = (x, y, rx, ry) => `<g opacity=".38">${oval(x, y, rx, ry, '#593e33')}</g>`

function flowerpot(color = '#ef9580') {
  return shadow(3, 0, 11, 3) +
    path('M-7 -13H7L5 -1Q0 1 -5 -1Z', '#cd6940') +
    paint('M0 -12H7L4 -1H0Z', '#a6452e') + box(-8,-15,16,4,'#ef9b58') +
    paint('M0 -13Q-13 -13 -11 -23Q-4 -23 -2 -18Q-5 -30 3 -31Q8 -25 4 -19Q11 -25 13 -21Q11 -12 0 -13', '#416039') +
    line('M-8 -20L-3 -16M2 -27L1 -19M10 -20L6 -17','#9bad42',2) +
    seq(5, i => oval(i*4-8,-22-[2,6,0,5,1][i],2.4,2.5,i%2?cream:color))
}

function cypress() {
  return shadow(8,-1,16,4) + box(-2,-18,4,18,ink) +
    path('M0 -8Q-15 -8 -11 -37Q-10 -61 0 -83Q9 -71 11 -42Q18 -6 0 -8Z','#365838',1,'#465633') +
    paint('M-6 -13Q-14 -34 -1 -79Q4 -67 4 -51L0 -54Q6 -39 3 -32L-1 -37Q3 -22 -6 -13','#698538') +
    line('M-8 -32L-6 -43M-6 -48L-2 -64M-5 -22L-4 -26','#aaba51',2)
}

function vine(grapes = false) {
  return paint('M-21 1Q-24 -10 -13 -10Q-10 -17 -2 -13Q9 -19 13 -11Q25 -11 21 0Q17 10 7 5Q-2 14 -9 6Q-19 11 -21 1','#395e34') +
    paint('M-22 -2Q-24 -12 -14 -11Q-11 -19 -2 -15Q6 -20 12 -12Q23 -11 19 -4Q10 -7 7 -3L3 -6Q-1 2 -8 -3Q-14 2 -22 -2', leaf) +
    line('M-18 -6l5 -2m3 -4l5 -1m3 4l6 -4m5 3l3 1M-5 2l3 -1','#b1bc47',3) +
    (grapes ? seq(2,i=>at(-12+i*22,i?-1:4,
      path('M-5 0Q0 -4 5 0Q5 7 0 11Q-5 6 -5 0','#593359',.7) +
      line('M-3 1h1M1 2h1M-1 5h1','#b78ac0',2.5)))
      : line('M-13 1l1 -1M5 1h1M9 -3h1M-3 3h1','#ff997d',3))
}

function fence(n) {
  return front(box(0,-19,n*16,4,'#dc9e57') + box(0,-10,n*16,4,'#cf8544') +
    seq(n+1, i=>at(i*16,0,path('M-2 0V-23L0 -26L3 -23V0Z','#cf8645') + line('M-1 -20V-3',light))))
}

function barrel() {
  return shadow(5,0,17,5) + path('M-11 -30Q-16 -14 -11 -2Q0 3 11 -2Q17 -15 11 -30Z','#bb7136') +
    paint('M3 -29H11Q16 -16 10 -2L2 0Q6 -14 3 -29','#894526') +
    line('M-6 -28Q-9 -16 -6 -3M0 -26V-2M7 -28Q10 -15 7 -3') +
    line('M-12 -23Q0 -18 12 -23M-12 -9Q0 -4 12 -9','#58433a',3) +
    oval(0,-30,11,3.8,'#eaab5f',1) + line('M-7 -30H8')
}

// A stone surround follows the curve, with a recessed timber door or glass.
function arch(r, h, fill, rim = cream) {
  const d = `M${-r} 0V${r-h}a${r} ${r} 0 0 1 ${2*r} 0V0`
  return line(d,ink,8) + line(d,rim,6) + paint(d,fill) + line(d,ink,.8) +
    line(`M${-r-3} ${r-h}h3M${r} ${r-h}h3M0 ${-h-3}v3M${-r*.7} ${-h+r*.3}l-2 -2M${r*.7} ${-h+r*.3}l2 -2`,'#b48157',1.3)
}

function door(color = plank) {
  return arch(13,43,dark) + path('M-10 -1V-30A11 11 0 0 1 12 -30V-1Z',color) +
    line('M-6 -36V-2M-1 -39V-1M4 -39V-1M9 -35V-2') +
    line('M-10 -29H12M-10 -8H12',dark,2) + oval(7,-18,2,2,'#ffce67',.7) +
    path('M-15 -2H16L13 2H-19Z',light) + box(-19,2,32,3,'#c19872')
}

function windowPane(color = sage) {
  return box(-10,-26,20,26,cream) + box(-8,-24,16,22,dark) +
    paint('M-6 -22H5L-6 -9','#739699') + line('M0 -24V-2M-8 -14H8',light,1.5) +
    seq(2, i=>at(i?11:-19,0,box(0,-24,8,23,color) +
      line('M1 -20H7M1 -6H7M4 -23V-2','#345348',1) + line('M1 -22V-3','#fff3b0',.6))) +
    box(-12,-1,24,4,light) + paint('M-12 3H11L8 7H-7Z','#cd9358')
}

function stonework(w,h,color) {
  return paint(seq(Math.floor(h/10),i=>{
    const y=-8-i*10
    return `M1 ${y}h${i%2?11:6}v6H1ZM${w-1} ${y}h-${i%2?7:11}v6h${i%2?7:11}Z`
  }),color)
}

// Tile rows are laid in a sheared plane from the ridge toward the viewer.
function roof(width, straw = false) {
  const w = width+16, n = Math.ceil(w/10), tileWidth = w/n
  return front(
    path(`M${w-8} 0l24 -43l24 10v6l-24 -9l-24 43Z`,ink) +
    box(-8,0,w,6,'#8e4928') +
    group('matrix(1 0 -.6 1 -8 0)',
      box(0,-40,w,40,straw ? '#dfad43':tile,1.7) +
      (straw ? line(seq(n*3,i=>`M${i*tileWidth/3} ${i%2?-35:-21}V2`),'#a86829',1.1)
        : seq(5,j=>at(0,-j*8,
          line(seq(n,i=>`M${i*tileWidth} -7V0q${tileWidth/2} 3 ${tileWidth} 0`),'#a94028',1.3) +
          line(seq(n,i=>`M${i*tileWidth+2} -6v5`),'#ffab62',1.7) +
          line(seq(Math.floor(n/4),i=>`M${(i*4+j%3)*tileWidth+5} -5v3`),j%2?'#b8492b':'#f98a43',3)
        ))) +
      box(-2,-43,w+4,5,straw?'#ffcf69':'#ed8649') +
      line(`M0 -42h${w}`,light)
    )
  )
}

function house(w, h, facade, options = {}) {
  const { wall = '#ffdb91', shade = '#cd865a', straw = false, chimney = false }=options
  return shadow(w*.6, -4, w*.6+15,16) +
    (chimney ? at(w*.66,-h-54,front(box(0,-18,15,41,cream)+box(-2,-21,19,6,plank)) +
      at(15,2,side(box(0,-18,9,40,shade)+box(0,-21,11,6,ink)))) : '') +
    at(w,w*.14,side(
      path(`M0 0V${-h}L24 ${-h-26}L44 ${-h}V0Z`,shade) +
      paint(`M0 ${-h}l24 -23l20 23v9l-20 -20l-18 24v${h-13}H0Z`,'#ac6141') +
      stonework(44,h,'#ba714f') + box(0,-7,44,7,'#aa7356') +
      at(24,-h*.38,arch(6,18,dark,'#dfae7d')+line('M0 -16V0M-6 -9H6','#dda06b',1.5))
    )) +
    front(box(0,-h,w,h,wall,1.5) + stonework(w,h,'#eeb575') +
      box(0,-7,w,7,'#d59961') + paint(`M0 ${-h}h${w}v16L0 ${11-h}Z`,'#cd8c51') +
      facade) + at(0,-h,roof(w,straw))
}

const sites = {}
export function property(goal) {
  if (!sites[goal]) return ''
  return '<g stroke-linecap="round" stroke-linejoin="round">' +
    shadow(10,-17,101,22) + sites[goal]() + '</g>'
}

function homestead(w,h,faces,options) {
  return at(-22-w/2,-22,house(w,h,faces,options))
}

function bell() {
  return line('M0 -36V-22',ink,3) + oval(0,-2,3,3,'#d67620',1) +
    path('M-12 -4C-3 -8 -12 -23 0 -23C12 -23 3 -8 12 -4Z','#ed9b2f') +
    line('M-5 -12Q-5 -20 -1 -20M-8 -6H7','#fff3a5',2)
}

function tower(isBell) {
  const h = isBell?144:113
  return at(-43,-9,
    at(52,7,side(box(0,-h,38,h,'#ae7552') + stonework(38,h,'#8e5945') +
      box(12,-80,6,20,dark) + box(0,-h,38,10,'#855038'))) +
    (isBell ? '' : paint('M-4 -116L34 -136L94 -128L56 -107Z','#72422f')) +
    front(box(0,-h,52,h,'#f7cd8c') + stonework(52,h,'#dea56f') +
      box(-2,-7,56,7,'#b68661') + at(26,0,door()) +
      at(26,-58,arch(6,21,dark)) + box(-4,-h,60,10,light) +
      (isBell ? at(26,-99,arch(15,40,dark)+bell()+box(-19,0,38,4,light)) :
        box(-4,-h-8,60,10,'#efc48a') +
        seq(4,i=>box(i*16-4,-h-19,12,13,cream)))) +
    (isBell ? at(0,-h,paint('M52 9L69 -32L90 -16V-4H52Z','#ad6940')+roof(52)) :
      at(56,-h+8,side(box(0,-8,38,18,'#a8644b') +
        seq(3,i=>box(i*13,-19,12,13,'#bf8559')))) +
      at(34,-h-12,line('M0 0V-65',ink,3)+
        path('M1 -65C15 -76 24 -53 44 -65L34 -55L44 -49Q29 -40 16 -48Q7 -54 1 -48Z','#c84730') +
        line('M6 -59L10 -55L6 -52','#ffdd73',2))))
}

function mill() {
  return path('M-49 -17L-30 -137H30L49 -17Q0 3 -49 -17Z',cream) +
    paint('M12 -132L21 -9Q39 -12 48 -17L30 -132Z','#c28a5e') +
    line('M-40 -39l10 3m-3 -8l9 2m48 -14l15 -3m-11 8l12 -3m-71 -28l8 2','#dbac73',4) +
    at(-7,-9,door(sage)) + at(27,-63,arch(6,18,dark,'#e7b47a')) +
    path('M-38 -125Q-28 -174 0 -174Q26 -174 38 -125Q0 -111 -38 -125Z',tile) +
    paint('M0 -173Q10 -164 11 -119L37 -125Q25 -170 0 -173','#ac3d29') +
    line('M-30 -134Q-19 -166 0 -172M-19 -128Q-12 -162 0 -172','#ffaf56',3) +
    at(-4,-122,seq(4,i=>group(`rotate(${i*90+31})`,
      path('M0 -28L-20 -36L-26 -104L0 -104Z',cream) +
      line('M-20 -39H0M-21 -52H0M-22 -65H0M-23 -78H0M-24 -91H0M-12 -35L-14 -104','#c28e57',1.5) +
      line('M0 0V-107',ink,5) + line('M-1 -10V-107','#dd9353',2))) +
      oval(0,0,10,10,plank,2) + oval(-1,-1,5,5,'#ecb563',1))
}

function basin(w,h,water) {
  return path(`M${-w} ${-h}v${h}q${w} ${w*.48} ${w*2} 0v-${h}Z`,'#c88e61') +
    paint(`M${-w+1} ${-h}v${h}q${w*.38} ${w*.19} ${w} ${w*.22}v-${h}Z`,'#edba78') +
    seq(3,i=>line(`M${-w} ${-h*(i+1)/3}q${w} ${w*.48} ${w*2} 0`,'#966145')) +
    seq(14,i=>{
      const x=(i%5-2)*w*.37+(Math.floor(i/5)%2)*w*.16
      return line(`M${x} ${w*.24*(1-x*x/w/w)-h*(1+Math.floor(i/5))/3}v${h/3}`,'#98664b')
    }) + oval(0,-h,w+3,w*.28,light,1.4) + oval(0,-h,w-5,w*.19,water,1.5)
}

function well() {
  return at(0,-19,basin(44,38,'#285763') +
    at(-44,0,front(seq(2,i=>box(81*i,-101,7,69,plank)) +
      box(-8,-73,105,6,'#8d542f') + line('M-8 -70V-60H-15',ink,5) +
      line('M42 -69V-48','#f8be64',2) +
      line('M36 -73V-66M40 -73V-66M44 -73V-66M48 -73V-66','#ffce74',3))) +
    at(-46,-91,roof(92)) + at(20,-31,barrel(),.66) + at(-53,-78,vine(),.75))
}

function grapes(n,scale=1) {
  return at(0,0,line(`M0 -10L${n*34} -10M0 -26L${n*34} -26`,ink,3) +
    seq(n+1,i=>box(i*34-2,-37,4,37,plank)) +
    seq(n,i=>at(16+i*34,-25+i%2*3,vine(true))),scale)
}

function arbor() {
  return shadow(-65,-21,18,5) + shadow(56,-4,20,5) + at(-71,-22,front(
    seq(2,i=>at(i*122,0,box(-3,-94,14,94,'#bd7844') +
      box(-6,-12,20,12,light)+line('M0 -16V-75','#ffbf73',2) +
      line(`M4 -56l${i?-33:33} -34`,ink,8))) +
    box(-17,-99,167,11,'#cf9152') +
    line('M-16 -97H147',light,2) +
    seq(6,i=>at(-11+i*30,-99,box(0,-11,9,17,plank))) +
    seq(5,i=>at(-1+i*33,-102+(i%2)*6,vine(true),1.25)) +
    seq(2,i=>at(3+i*122,-71,vine(true),.86)) +
    at(3,-42,vine(true),.72) + at(129,-22,vine(true),.66)
  ))
}

Object.assign(sites,{
  1: () => at(-87,-31,cypress(),1.28) + at(-99,-26,cypress(),.87) +
    homestead(108,75,at(31,0,door(sage))+at(76,-29,windowPane())+
      at(76,-22,vine(),.75),{chimney:true,wall:cream}) +
    at(-69,-79,vine()) + at(-75,-60,vine(),.68) +
    at(-78,-10,flowerpot(),1.32) + at(-28,-8,flowerpot('#ffe06a')) +
    at(45,-11,fence(3)) + at(62,0,vine(),.87),
  3: () => at(-83,-33,cypress())+well()+at(54,-4,flowerpot(),1.32)+at(-64,-12,vine()),
  5: () => mill() + at(-92,-20,fence(3))+at(53,-11,barrel())+at(76,-11,barrel(),.8)+at(-52,-7,vine()),
  8: () => at(70,-40,cypress()) + homestead(82,61,at(22,0,door())+at(59,-17,windowPane('#c27a33')),{straw:true}) +
    at(-102,-18,fence(3)) + at(21,-15,fence(5)) + at(72,-7,line('M0 0L-6 -54Q-6 -68 1 -67Q10 -65 5 -57',ink,4)) +
    at(-68,-6,vine(),.8),
  12: () => at(-97,-36,cypress(),1.35)+at(83,-31,cypress(),1.15)+arbor()+
    at(-85,-8,barrel())+at(-56,-6,flowerpot())+at(76,-5,barrel(),1.2),
  16: () => at(67,-42,cypress(),1.21)+tower(false)+at(-51,-8,vine())+at(55,-9,fence(3)),
  28: () => at(-53,-36,cypress(),1.55)+at(-73,-32,cypress(),.95)+tower(true)+at(48,-9,flowerpot(),1.3)+at(-54,-7,vine()),
  35: () => seq(3,i=>at(-69-i*14,-81+i*34,front(grapes(5))))+at(80,-8,barrel()),
  60: () => seq(4,i=>at(-95+40*i,-7,line('M0 -8L71 -98M0 -22L71 -112',ink,2)+seq(5,j=>at(68-j*17,-88+j*22,box(-2,-31,4,31,plank)+at(0,-22,vine(true),.77)))))+at(-53,-8,barrel())+at(66,-6,flowerpot())
})

function awning(w, hue) {
  const n=8, dx=w/n
  return front(seq(n,i=>at(i*dx,0,
    path(`M0 0h${dx}l-14 22v4q${-dx/2} 10 ${-dx} 0v-4Z`,i%2?cream:hue,.8)+
    line(`M-14 22h${dx}`,i%2?'#cd965f':ink))))
}

function bread() {
  return path('M-14 0Q-15 -9 -4 -11Q12 -14 14 -3Q14 3 -14 0Z','#eb9035') +
    line('M-10 -7L-6 -3M-4 -9L0 -5M3 -9L7 -5',light,2)
}

function stand(hue,bakery=false) {
  return front(box(0,-65,77,65,'#754532')+
    box(6,-56,65,35,dark)+box(0,-20,77,20,plank) +
    line('M3 -12H74M3 -5H74M12 -18V0M62 -18V0') +
    box(-5,-22,87,5,'#efb75f') +
    (bakery?seq(3,i=>at(i*24+14,-22,bread(),.89)) + at(34,-31,bread()) :
      seq(3,j=>at(j*24+5,-23,seq(5,i=>oval(i*4,-(i%2)*6,4,4,['#f4b229','#df4e2e','#90ad35'][j],.6))))) +
    at(0,-72,awning(94,hue)))
}

function amphora(color) {
  return shadow(3,0,14,4)+line('M-5 -27Q-23 -31 -9 -14M6 -27Q23 -31 9 -14',ink,4) +
    path('M-6 -33Q-2 -26 -9 -22Q-17 -15 -5 0H5Q17 -15 9 -22Q2 -26 6 -33Z',color) +
    oval(0,-33,7,2,dark,1) + line('M-10 -18Q0 -15 10 -18M-9 -11Q0 -8 9 -11',cream,2) +
    line('M-8 -17V-13',light,2)
}

function hive() {
  return shadow(4,0,23,5) + box(-19,-5,38,5,ink) +
    seq(6,i=>oval(0,-7-i*6,19-i*i*.48,7,i%2?'#eca13b':'#f8bd45',1)) +
    oval(0,-10,4,5,dark) + line('M-14 -12L-12 -23L-6 -33',light,2)
}

function banner(hue) {
  return path('M-10 -38H10V-8L0 0L-10 -8Z',hue)+
    line('M0 -30L6 -21L0 -12L-6 -21Z',light,1.8)+line('M-13 -39H13',plank,3)
}

function balcony(w) {
  return box(-4,-3,w+8,5,'#dd9b5d') +
    seq(10,i=>box(i*(w-3)/9,-20,3,17,plank)) + box(-3,-21,w+6,4,'#d88a43')
}

function log() {
  return path('M-40 -6L36 -16Q44 -12 38 -4L-39 7Z',plank)+
    line('M-31 -3L35 -13M-31 3L34 -7','#da9147',1.7)+
    oval(-40,0,6,7,'#f4bf72',1)+oval(-40,0,3,4,'#d78847',.8)
}

Object.assign(sites,{
  21: () => homestead(126,87,at(25,0,door())+at(51,-16,box(0,-46,58,45,dark)),{chimney:true})+
    at(-30,-17,stand('#d3492c',true),.92)+at(-85,-7,flowerpot())+
    at(61,-4,amphora('#be5535'))+at(76,-7,amphora('#dd7f4b'),.7),
  45: () => at(76,-47,cypress(),1.45)+homestead(122,124,
    at(31,-76,windowPane())+at(90,-76,windowPane())+at(3,-61,balcony(114))+
    at(30,0,door('#7d4227'))+at(87,-19,windowPane())+at(93,-13,vine(),.9),
    {wall:cream,chimney:true})+
    at(-44,-80,awning(104,sage)) + at(-90,-11,barrel())+at(-31,-6,flowerpot(),1.2)+at(75,-6,barrel(),1.3),
  75: () => at(-99,-27,house(69,92,at(35,-47,windowPane())+at(28,0,door()),{chimney:true})) +
    at(-13,-19,house(72,66,box(9,-45,54,45,plank)+line('M36 -45V0M10 -44L62 -2M62 -44L10 -2',light,2),{straw:true}))+
    at(-99,-10,fence(4))+at(29,-4,fence(5))+at(78,-2,hive(),.86)+at(-8,-6,vine()),
  125: () => at(-91,-23,cypress(),1.35) + homestead(92,77,
    at(22,0,door())+at(64,-21,windowPane('#a14430')),{wall:'#ffd5a1',chimney:true})+
    seq(5,i=>at(i*22-18,-5+i%2*6,amphora([sage,'#d77143','#c15637'][i%3]),i%2?.7:1.2))+
    at(-75,-6,amphora('#c0522f'),1.4),
  150: () => at(70,-38,cypress())+at(-49,-52,house(69,57,at(32,0,door(sage)),{straw:true}),.91) +
    at(-94,-31,fence(11)) + seq(3,i=>at(-52+i*50,-6,hive(),1.1-i*.1)) +
    at(-87,-8,flowerpot('#ffcd2e'))+at(80,-8,flowerpot('#ffcd2e')),
  215: () => at(-83,-36,cypress(),1.15)+homestead(110,101,at(23,0,door(sage))+
    at(62,-29,windowPane())+at(30,-58,windowPane())+at(78,-58,windowPane()),{wall:cream})+
    at(-36,-68,front(line('M0 0Q48 12 108 0',ink,3)+seq(4,i=>at(14+i*24,40+(i%2)*6,banner(['#cf5138',sage,'#e69c3b','#974657'][i])))))+
    at(-83,-7,flowerpot(),1.25)+at(62,-6,barrel()),
  250: () => at(-18,-75,stand('#d98b29',true),.89)+at(70,-56,cypress(),1.23)+at(-85,-16,stand(sage))+
    at(22,-13,stand('#c34632'))+at(5,-6,amphora('#d47239'))+at(-79,-4,flowerpot()),
  300: () => at(-88,-27,cypress(),1.68)+at(80,-24,cypress())+
    homestead(118,104,seq(4,i=>at(17+i*28,-60,arch(8,28,dark)))+at(59,0,door())+
      at(23,0,banner('#975064'))+at(95,0,banner('#975064')),{wall:cream})+
    at(33,-42,line('M0 0L35 -45',ink,3)+path('M4 -8Q-6 -44 41 -58Q41 -24 4 -8',cream)+line('M0 0L35 -48M17 -22L17 -34M14 -18L32 -29'))+
    at(-52,-9,vine())+at(56,-9,flowerpot()),
  450: () => at(-76,-36,house(94,73,box(14,-49,66,49,dark)+
    line('M14 -48L38 -25M80 -48L57 -24M47 -49V0','#c8874c',6)))+
    at(-95,-11,fence(3))+seq(3,i=>at(33+i*8,-7-i*12,log(),1.26))+
    at(-39,-22,line('M0 0L29 -48',ink,5)+path('M20 -41L41 -36L49 -50L23 -50Z','#a9b2af')),
})

function gate() {
  return path('M-68 -11V-120H68V-11H33V-51A33 33 0 0 0 -33 -51V-11Z','#df9f62')+
    line('M-38 -31V-51A38 38 0 0 1 38 -51V-12',cream,9)+
    line('M-42 -49h9M42 -49h-9M-38 -68l8 4M38 -68l-8 4M-20 -88l5 9M20 -88l-5 9M0 -94v10')+
    box(-62,-118,124,11,light)+seq(7,i=>box(-61+18*i,-129,13,13,cream))+
    seq(2,i=>at(i?69:-65,-9,tower(false),.87))+
    at(1,-99,vine(true),1.13)+at(74,-5,vine())+at(-72,-6,vine())
}

function press() {
  return at(-1,-18,basin(46,43,'#692e54')+
    seq(2,i=>at(i?53:-53,0,box(-5,-106,10,106,plank)+line('M-3 -104V-6','#ecab68',2)))+
    box(-34,-57,68,10,'#a65e30')+box(-8,-143,16,86,'#d8944d')+
    line(seq(9,i=>`M-8 ${-64-i*8}l16 -5`),ink,3)+
    box(-64,-110,128,14,plank)+box(-42,-136,84,6,plank)+
    line('M-58 -76L-24 -102M58 -76L24 -102',ink,7)+
    at(-52,-94,vine(true))+at(52,-94,vine(true)))+
    at(-72,-6,barrel())+at(69,-6,barrel(),1.22)+at(76,-45,vine(true),.82)
}

function fountain() {
  return at(0,-20,basin(72,24,'#439b9b')+
    oval(0,-23,53,7,'#83d8c5')+oval(0,-22,24,6,'#2f878e')+
    path('M-19 -22Q-7 -26 -9 -59H9Q7 -26 19 -22Q0 -15 -19 -22Z',light)+
    path('M-46 -72Q0 -23 46 -72Z','#d99d64')+
    oval(0,-72,46,10,cream,1.5)+oval(0,-72,40,7,'#439b9b',1.2)+
    box(-6,-104,12,34,light)+oval(0,-105,11,11,'#e5ae70',1.5)+
    oval(-3,-109,4,3,cream)+
    seq(2,i=>group(`scale(${i?1:-1} 1)`,
      line('M4 -98Q27 -137 33 -74M36 -69Q51 -65 52 -26M14 -63V-27','#88dfd3',5)+
      line('M4 -98Q27 -137 33 -74M36 -69Q51 -65 52 -26M14 -63V-27M44 -25h14M8 -26h12','#e8fff0',2)+
      oval(24,-79,2,2,cream)+oval(44,-34,2,3,cream))))
}

function pavilion() {
  return at(0,-17,
    basin(78,13,'#ecb679')+
    seq(4,i=>at([-65,-40,40,65][i],i===0||i===3?-8:-19,
      box(-5,-89,10,89,cream)+box(-9,-8,18,10,light)+line('M3 -84V-9','#d2995a',3)))+
    path('M-88 -103Q-41 -119 0 -162Q32 -128 88 -103Q49 -75 -88 -103Z',tile)+
    paint('M0 -161L37 -93Q66 -93 87 -103Q37 -126 0 -161','#ae452c')+
    line('M-86 -103L-31 -94L0 -161L37 -93L87 -103M0 -161V-173',ink,3)+
    line('M-82 -105L-33 -97L-2 -156M-56 -102L-8 -149M0 -153V-98M3 -149L19 -98','#ffb359',3)+
    oval(0,-174,5,5,'#ffc746',1)+
    at(-8,-25,
      path('M-23 0Q-12 -19 -21 -43L-25 -52Q0 -42 23 -57Q31 -43 4 0Z','#e4a036')+
      path('M-14 -42L15 -46L1 -8H-9Z',dark)+
      line(seq(6,i=>`M${-11+i*4} -43V${-8-(i>3?(i-3)*10:0)}`),light,1.4)+
      box(-25,-5,30,6,plank)))
}

function rosette() {
  return oval(0,0,18,18,cream,1)+oval(0,0,14,14,dark,1)+
    seq(8,i=>group(`rotate(${i*45})`,oval(0,8,2.6,4,i%2?'#f2a23f':'#6ac6ba')))+oval(0,0,4,4,light)
}

Object.assign(sites,{
  100: gate,
  180: press,
  375: () => at(-85,-29,cypress(),1.27)+fountain()+at(79,-7,flowerpot(),1.2)+at(-78,-6,flowerpot()),
  550: () => at(-85,-57,cypress(),1.48)+at(81,-58,cypress(),1.25)+at(3,-69,arbor(),.9)+
    at(0,-9,fountain(),.62)+seq(2,i=>at(i?67:-80,-13,flowerpot(),1.6))+
    at(-95,-8,vine(),.82)+at(86,-5,vine()),
  675: () => pavilion()+at(-74,-4,flowerpot('#ffc830'))+at(78,-5,flowerpot()),
  825: () => homestead(147,134,seq(5,i=>at(17+i*28,-87,arch(8,28,dark)))+
    at(73,0,door(),1.47)+at(31,-3,banner('#a93d34'),1.47)+at(115,-3,banner('#a93d34'),1.47),
    {wall:cream})+
    at(-97,-68,roof(143),.96)+seq(4,i=>at([-91,-55,-1,37][i],-15+5*i,
      box(-5,-50,10,50,light)+box(-8,-8,16,8,cream)+box(-8,-50,16,7,cream)))+
    at(62,-7,flowerpot(),1.36)+at(-89,-6,vine()),
  1000: () => at(-94,-40,cypress(),1.66)+at(62,-48,tower(true),.82)+
    homestead(104,97,at(47,0,door(),1.2)+at(47,-72,rosette())+
      at(15,-21,arch(5,29,sage))+at(80,-21,arch(5,29,sage)),{wall:cream})+
    at(-27,-149,line('M0 0V-48M-14 -34H14',ink,8)+line('M0 0V-48M-14 -34H14','#efb04f',4))+
    at(-69,-9,flowerpot(),1.35)+at(14,-5,flowerpot(),1.3)+at(67,-10,vine()),
})
