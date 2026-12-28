import {stoneWalls} from './masonry.js'
import {arborCanopy} from './village-vines.js'

// Each landmark uses a local ground anchor. Fronts and returns share an
// oblique projection so trim, masonry and painted details follow the walls.
const ink = '#63362b', plank = '#ab6034', light = '#ffe7ac', dark = '#432a2c'
const tile = '#d9633c', cream = '#ffedc0', sage = '#438579'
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

function stonework(w,h,color) {
  return paint(seq(Math.floor(h/10),i=>{
    const y=-8-i*10
    return `M1 ${y}h${i%2?11:6}v6H1ZM${w-1} ${y}h-${i%2?7:11}v6h${i%2?7:11}Z`
  }),color)
}

// Paint servers stay local to each property. Include only those used by this
// particular silhouette, both in the live map and the standalone widget.
const pigments = {
  plaster: ['fff7ce','ffe5a9','efb46d'],
  lime: ['fffde0','ffefca','f5c48e'],
  clay: ['ffae5c','ef7238','c04126','902f27'],
  timber: ['eeae5d','ae6032','633326'],
  glass: ['302a3e','965037','ffb433','fff09c'],
  teal: ['164746','237875','65af92'],
  straw: ['ffdf78','eab13f','b86923','79391e'],
  shade: ['a15b46','cd7e53','92513b'],
  olive: ['a9bb45','6a8d37','1d5137'],
  water: ['305064','49aba5','b9efe6'],
  slate: ['629797','27616b','194057']
}
const textures = {
  courses: [31,15,
    line('M0 0H31M0 7H31M8 0V7M23 7V15','#7e4636',1.25) +
    line('M0 1H6M10 1H28M4 8H21M25 8H31','#fff4cd',1.35) +
    paint('M10 2H24L26 5H10ZM2 9H16V13H3Z','#c38656')],
  pantiles: [32,18,
    paint('M0 0H8V8H0ZM16 9H24V17H16Z','#f6843b') +
    paint('M16 0H24V8H16ZM0 9H8V17H0Z','#c33d24') +
    line('M0 0V7Q4 10 8 7V0M8 7Q12 10 16 7V0M16 7Q20 10 24 7V0M24 7Q28 10 32 7V0M0 9V16Q4 19 8 16V9M8 16Q12 19 16 16V9M16 16Q20 19 24 16V9M24 16Q28 19 32 16V9','#7c291f',1.6) +
    line('M2 1V7M10 1V6M18 2V5M26 1V7M2 10V14M10 11V16M18 10V16M26 11V15','#ffb768',1.7) +
    line('M4 1V6M13 11V15M20 11V16','#ffdf8f',.85)],
  reed: [14,20,
    line('M1 0V15M5 0L4 13M9 4V20M13 0V20','#803714',1.35)+
    line('M3 5V19M7 0V8M11 0V12','#ffde70',1.3)],
  shingles: [18,14,
    line('M0 0V4Q4 9 9 4V0M9 4Q14 9 18 4M0 13Q2 13 4 11V7M4 11Q8 16 13 11V7M13 11Q15 13 18 13','#112f41',1.6)+
    line('M1 2L4 5M10 2L13 5M5 9L8 12','#90c3b4',1.1)]
}

function rendered(goal, body) {
  const used = new Set()
  const shapes = body.replace(/@([a-z]+)/g,(_,name)=>{
    used.add(name)
    return `url(#hut-${goal}-${name})`
  })
  let defs=''
  for(const name of used){
    const id = 'hut-'+goal+'-'+name
    if (textures[name]){
      const [w,h,detail] = textures[name]
      defs += `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${detail}</pattern>`
    } else {
      const colors=pigments[name]
      defs += `<linearGradient id="${id}" x1=".2" y1="0" x2=".38" y2="1">`+
        colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="#${color}"/>`).join('')+'</linearGradient>'
    }
  }
  return `<g stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${shapes}</g>`
}

function tint(alpha, shapes) {
  return `<g opacity="${alpha}">${shapes}</g>`
}

function blossoms(coral='#fc6954') {
  return paint('M-22 4Q-24 -2 -16 -5Q-17 -10 -10 -9Q-5 -14 0 -9Q10 -16 13 -7Q21 -8 20 -2Q26 5 17 5Q14 10 6 7Q3 16 -6 9Q-17 13 -17 6Z','@olive') +
    paint('M-24 -3L-20 -9L-16 -5L-12 -12L-9 -6L-15 -1ZM-6 -6L-5 -14L2 -8L-1 -4L8 -7L8 -1ZM11 -6L20 -11L18 -5L23 -4L15 -1','#b5c847') +
    line('M-14 1L-10 4M-9 0L-8 6M-2 9L2 6M11 4L14 2','#88ab39',2) +
    line('M-18 -4h1M-7 -8h1M4 -6h2M12 0h1M-4 2h1','#9f3040',6.2) +
    line('M-19 -5h1M-8 -9h1M3 -7h2M11 -1h1M-5 1h1',coral,4.6) +
    line('M-19 -6h1M-8 -10h1M3 -8h1M11 -2h1M-5 0h1M-12 -2h1M5 3h1M14 -8h1','#ffedb4',1.6)
}

function lantern() {
  return line('M4 -17Q-2 -23 -4 -16Q-4 -12 -1 -14M-2 -16V-11',dark,1.7)+
    path('M-7 -9L-2 -14L3 -9L1 0H-5Z',dark)+
    paint('M-5 -9H1L0 -2H-4Z','#ffad2e') + line('M-3 -8V-3','#fff7ad',2)
}

function chimneyStack() {
  return path('M-10 0V-42L9 -40V3Z','@plaster') + tint(.64,paint('M-9 0V-40L9 -38V2Z','@courses')) +
    path('M9 3V-40L18 -44V-2Z','@shade')+
    path('M-13 -39V-45L-1 -51L21 -48V-41L10 -36Z','@clay')+
    paint('M-12 -45L0 -50L20 -48L10 -43Z',light)+
    paint('M-6 -45L0 -48L14 -47L8 -45Z',dark)+
    line('M-11 -42L8 -39','#fc9550',2)
}

function smoke() {
  return tint(.72,paint('M3 0C22 -11 -7 -12 5 -20C15 -26 16 -17 33 -27C45 -35 41 -44 27 -43C39 -35 25 -32 19 -34C-4 -42 -19 -21 -5 -12C3 -7 2 -5 3 0Z','#fff7d8'))
}

function gardenWindow(color=sage) {
  return paint('M-19 -26H20L27 8H-10Z','#d18a56')+
    box(-13,-33,26,34,'#985437')+box(-11,-31,22,29,light)+box(-9,-29,18,26,'@glass')+
    line('M0 -29V-3M-9 -20H9M-9 -12H9',dark,1.5)+
    line('M-8 -27L-5 -28M3 -18L6 -18M-7 -18L-5 -19',cream,1.25)+
    seq(2,i=>at(i?13:-23,0,box(0,-29,10,28,color)+
      line('M1 -28H8M1 -27V-3','#b0d398',1)+
      line('M2 -25H8M2 -21H8M2 -17H8M2 -13H8M2 -9H8M2 -5H8','#22423f',1.9)))+
    box(-17,-3,34,7,'@timber') + at(0,-2,blossoms(),.86)
}

function portico() {
  return path('M-26 4H23L15 11H-34Z','#b37f62') + line('M-31 9H13L20 5',cream,2) +
    path('M-21 0H20L15 6H-27Z','#d79e6d') + line('M-24 4H14L18 1',cream,2) +
    arch(17,53,dark,'#c48551') + arch(15,51,dark,'#fff4cc') +
    path('M-12 0V-34A13 13 0 0 1 14 -34V0Z','@teal') +
    path('M-10 -34A11 11 0 0 1 12 -34Z','@glass')+
    line('M1 -34V-45M1 -34L-7 -41M1 -34L8 -41M-12 -33H13M-9 -32V-1M-4 -32V-1M2 -32V-1M8 -32V-1','#1a3c39',1.3)+
    line('M-11 -25H-6M-11 -8H-6M12 -25H7M12 -8H7',dark,2.6)+
    line('M-10 -30V-11M-6 -31V-19M11 -29V-19','#7ab69c',.8) +
    oval(7,-16,2.8,2.8,dark,1)+oval(6,-17,1.8,1.8,'#ffda5c')
}

function loft(){
  return oval(0,0,12,12,'@timber',1.2)+oval(0,0,9,9,'@glass',1)+
    line('M-8 0H8M0 -8V8',dark,2)+line('M-7 -5Q-4 -10 3 -9',cream,1.5)
}

// The tiles are laid in roof-plane coordinates. The ridge, drip edge
// and exposed ends of the rafters have separate light and shadow.
function roof(width, straw = false, blue = false) {
  const w = width+16
  const n = Math.floor(w/11)
  return front(
    path(`M${w-8} 0l24 -43l24 10v6l-24 -9l-24 43Z`,dark) +
    box(-8,0,w,7,'@timber') +
    line(seq(n,i=>`M${i*11-2} 3v5`),dark,3.6) +
    line(seq(n,i=>`M${i*11-3} 4v2`),'#ec9450',1.3) +
    group('matrix(1 0 -.6 1 -8 0)',
      box(0,-43,w,44,straw?'@straw':blue?'@slate':'@clay',1.7) +
      tint(.75,box(0,-40,w,41,straw?'@reed':blue?'@shingles':'@pantiles',0)) +
      line(`M0 1h${w}`,dark,1.8) +
      (straw ? line(seq(n*3,i=>`M${i*3.6} -4v${6+i%4}`),'#d78d32',2.6) :
        line(seq(n,i=>`M${i*11} 1q4 5 9 0`),blue?'#6d8d8d':'#fa8746',1.8)) +
      box(-2,-45,w+4,6,straw?'@straw':blue?'@slate':'@clay') +
      line(`M0 -44h${w}`,light,1.6) +
      line(seq(n,i=>`M${i*11} -44v4`),ink,1.5)
    )
  )
}

// An outward-facing roof, including a visible return on the viewer's
// right. The peak and the facade height vary independently.
function gable(width, height, rise, face, {wall='@lime', blue=false, timber=false, depth=34}={}) {
  const r=width/2, e=-height, peak=e-rise, end=r+8
  const wallShape=`M${-r} 0V${e}L0 ${peak}L${r} ${e}V0Z`
  const trim=`M${-end} ${e+5}L0 ${peak-3}L${end} ${e+5}`
  return front(
    path(`M${r} 0l${depth} ${-depth*.69}v${e}l${-depth} ${depth*.69}Z`,'@shade')+
    at(r,0,group('matrix(1 -.69 0 1 0 0)',
      tint(.4,box(0,e,depth,height,'@courses',0))+
      paint(`M0 ${e}h${depth}v17H5V0H0Z`,'#8a4c3a')+
      at(depth*.56,-height*.31,arch(5,18,dark,'#dea472')+line('M0 -15V0M-5 -8H5','#ce8d54',1.5))))+
    path(wallShape,wall,1.5)+
    (timber?line(`M${-r+2} 0v${e}M${r-2} 0v${e}M${-r} ${e}h${width}M0 ${e}v${-rise}M${-r+4} ${e}l${r-4} ${-rise*.66}l${r-4} ${rise*.66}`,ink,5):'')+
    paint(`M${-r} ${e}L0 ${peak}L${r} ${e}v18L0 ${peak+16}L${-r} ${e+8}Z`,'#c48251')+
    box(-r,-12,width,12,'#c88951',.6)+tint(.74,box(-r,-12,width,12,'@courses',0))+
    face +
    group(`matrix(1 -.69 ${end/(rise+8)} 1 0 ${peak-3})`,
      box(0,0,depth+4,rise+8,blue?'@slate':'#a63828')+
      tint(.5,box(0,0,depth+4,rise+8,blue?'@shingles':'@pantiles',0))+
      line(`M0 0h${depth+4}`,dark,5)+line(`M0 -1h${depth+3}`,blue?'#86aba0':'#ff974b',3))+
    line(trim,dark,10)+line(trim,blue?'#346679':'#c84721',6)+
    line(`M${-end} ${e+3}L0 ${peak-5}L${end} ${e+3}`,blue?'#86b5a6':'#ffbe66',2.5)+
    oval(0,peak-3,5,5,blue?sage:tile,1.25)+oval(-1,peak-4,2,2,light)
  )
}

// A hand-forged rooster on the cottage ridge and a brass crescent
// hanging under the inn's eaves give the roofs different silhouettes.
function weathercock(){
  return line('M0 1V-21M-15 -10H16',dark,2.3)+
    path('M14 -14L22 -10L14 -6ZM-12 -10L-18 -14L-22 -14L-19 -10L-22 -6H-17Z','#f2a539')+
    path('M-4 -12V-7H4V-12M-9 3L-4 -2H4L8 3Z','@teal')+
    path('M-5 -15Q-9 -30 -20 -19Q-19 -33 -8 -28L-12 -33Q-3 -34 -2 -23Q4 -21 4 -30Q5 -35 10 -31L14 -29L10 -27Q14 -14 2 -14Z','#c05928',1.4)+
    paint('M3 -20L7 -29L8 -24L10 -26Q10 -16 1 -16ZM-15 -26Q-8 -31 -7 -24Z','#ffb844')+
    path('M-5 -22Q-2 -14 5 -20Q4 -25 -5 -22Z','@teal')+
    oval(8,-30,1,1,dark)+line('M-4 -15L-4 -11M2 -15L2 -11',ink,1.6)
}

function moonSign(){
  return line('M7 -7H-28Q-33 -7 -30 -2Q-27 0 -26 -3M2 -6L-9 4M-22 -7V5M-7 -7V5',dark,2.8)+
    oval(-15,15,17,14,'#1b434b',2)+oval(-15,15,14.6,12,'none',1)+
    paint('M-14 6C-28 9 -24 28 -9 23L-6 20Q-21 21 -14 6M-8 7L-6 11L-3 12L-6 13L-8 17L-9 13L-12 12L-9 11Z','#ffdc73')+
    line('M-29 11Q-24 1 -13 3M-28 21Q-24 28 -14 27','#f2ac54',1.5)
}

function cottage() {
  return at(-89,-32,cypress(),1.52)+at(-99,-26,cypress(),1.04)+
    at(43,-146,smoke(),1.11)+at(42,-103,chimneyStack())+
    at(-59,-25,house(113,77,at(89,-30,gardenWindow('@teal'),.9),{wall:'@plaster'}))+
    at(7,-132,weathercock(),.91)+
    at(-41,-7,gable(67,68,46,at(0,-1,portico())+at(0,-74,loft())+at(25,-32,lantern(),.84)))+
    line('M-83 -20Q-65 -33 -76 -62Q-82 -83 -63 -84Q-42 -84 -51 -105',ink,3.4)+
    at(-56,-99,blossoms(),.75)+at(-69,-86,blossoms())+at(-77,-72,blossoms(),.86)+
    at(-71,-51,blossoms(),.61)+at(-75,-35,blossoms(),.47)+
    at(48,-19,fence(3)) + at(83,-38,blossoms(),.78)+at(71,-18,blossoms(),1.16)+
    at(-88,-6,flowerpot('#ffd437'),1.23)+at(-13,-5,flowerpot('#f35e65'),.94)+
    at(21,-4,front(box(-17,-14,45,4,'@timber')+box(-14,-10,4,10,ink)+box(19,-10,4,10,ink)))+
    at(29,-15,amphora('@clay'),.54)+at(28,-32,blossoms('#ffc342'),.48)
}

function house(w, h, facade, options = {}) {
  const { wall = '@plaster', shade = '@shade', straw = false, blue = false }=options
  return shadow(w*.6, -4, w*.6+15,16) +
    at(w,w*.14,side(
      path(`M0 0V${-h}L24 ${-h-26}L44 ${-h}V0Z`,shade) +
      paint(`M0 ${-h}l24 -23l20 23v9l-20 -20l-18 24v${h-13}H0Z`,'#ac6141') +
      stonework(44,h,'#ba714f') + box(0,-7,44,7,'#aa7356') +
      at(24,-h*.38,arch(6,18,dark,'#dfae7d')+line('M0 -16V0M-6 -9H6','#dda06b',1.5))
    )) +
    front(box(0,-h,w,h,wall,1.5) + stonework(w,h,'#eeb575') +
      box(0,-7,w,7,'#d59961') + paint(`M0 ${-h}h${w}v16L0 ${11-h}Z`,'#cd8c51') +
      facade) + at(0,-h,roof(w,straw,blue))
}

const sites = {}
// Only five properties have a second static variant. Cache by artwork
// and that one toggle, never by account, session or full inventory.
const options={1:'growerHome',3:'well',5:'mill',21:'bakerHome',100:'walls'}
const drawings=new Map()
export function property(goal,built=new Set()) {
  if (!sites[goal]) return ''
  const key=goal+(options[goal]&&built.has(options[goal])?'+':'')
  if (!drawings.has(key)) drawings.set(key,drawProperty(goal,built))
  return drawings.get(key)
}
function drawProperty(goal,built) {
  if (!sites[goal]) return ''
  if (goal===12) return rendered(goal,sites[goal]())
  return rendered(goal, tint(.26,paint('M-89 -22Q-60 -42 25 -50L85 -42Q114 -32 110 -19L84 -12L103 -8Q78 3 19 4L-29 2L-41 -5L-88 -11Z','#4c3726'))+
    shadow(3,-18,79,16) + sites[goal](built) +
    (goal===1 && built.has('growerHome') ? growerHome() : '') +
    (goal===21 && built.has('bakerHome') ? bakerHome() : ''))
}

function homestead(w,h,faces,options) {
  return at(-22-w/2,-22,house(w,h,faces,options))
}

function bell() {
  return line('M0 -36V-22',ink,3) + oval(0,-2,3,3,'#d67620',1) +
    path('M-12 -4C-3 -8 -12 -23 0 -23C12 -23 3 -8 12 -4Z','#ed9b2f') +
    line('M-5 -12Q-5 -20 -1 -20M-8 -6H7','#fff3a5',2)
}

function tower(isBell, sentry=false) {
  const h = isBell?144:113
  return at(-43,-9,
    at(52,7,side(box(0,-h,38,h,'@shade')+tint(.56,box(0,-h,38,h,'@courses',0)) + stonework(38,h,'#8e5945') +
      box(12,-80,6,20,dark) + box(0,-h,38,10,'#855038'))) +
    (isBell ? '' : paint('M-4 -116L34 -136L94 -128L56 -107Z','#72422f')) +
    front(box(0,-h,52,h,'@plaster')+tint(.48,box(0,-h,52,h,'@courses',0)) + stonework(52,h,'#dea56f') +
      box(-2,-7,56,7,'#b68661') + at(26,0,door()) +
      (sentry ? at(26,-55,banner('#a63839'),1.26) : at(26,-58,arch(6,21,'@glass'))+at(26,-54,blossoms(),.54)) + box(-4,-h,60,10,light) +
      (isBell ? at(26,-99,arch(15,40,dark)+bell()+box(-19,0,38,4,light)) :
        box(-4,-h-8,60,10,'#efc48a') +
        seq(4,i=>box(i*16-4,-h-19,12,13,cream)))) +
    (isBell ? at(0,-h,paint('M52 9L69 -32L90 -16V-4H52Z','#ad6940')+roof(52)) :
      at(56,-h+8,side(box(0,-8,38,18,'#a8644b') +
        seq(3,i=>box(i*13,-19,12,13,'#bf8559')))) +
      (sentry ? '' : at(34,-h-12,line('M0 0V-65',ink,3)+
        path('M1 -65C15 -76 24 -53 44 -65L34 -55L44 -49Q29 -40 16 -48Q7 -54 1 -48Z','#c84730') +
        line('M6 -59L10 -55L6 -52','#ffdd73',2)))))
}

function mill() {
  return path('M-49 -17L-30 -137H30L49 -17Q0 3 -49 -17Z','@lime') + tint(.28,paint('M-49 -17L-44 -51Q0 -39 44 -51L49 -17Q0 3 -49 -17Z','@courses'))+
    paint('M12 -132L21 -9Q39 -12 48 -17L30 -132Z','#c28a5e') +
    line('M-40 -39l10 3m-3 -8l9 2m48 -14l15 -3m-11 8l12 -3m-71 -28l8 2','#dbac73',4) +
    at(-7,-9,door('@teal')) + at(-32,-23,lantern()) + at(27,-63,arch(6,18,dark,'#e7b47a')) +
    path('M-38 -125Q-28 -174 0 -174Q26 -174 38 -125Q0 -111 -38 -125Z','@clay') +
    paint('M0 -173Q10 -164 11 -119L37 -125Q25 -170 0 -173','#ac3d29') +
    line('M-30 -134Q-19 -166 0 -172M-19 -128Q-12 -162 0 -172','#ffaf56',3) +
    path('M-38 -76Q0 -61 38 -76L43 -70Q0 -52 -43 -70Z','@timber')+
    line('M-42 -70V-87Q0 -69 42 -87V-70M-29 -82V-66M-14 -79V-64M0 -79V-63M14 -79V-64M29 -82V-66',ink,2.8)+
    line('M-42 -88Q0 -70 42 -88',light,1.4)+
    at(-4,-122,seq(4,i=>group(`rotate(${i*90+31})`,
      path('M0 -28L-20 -36L-26 -104L0 -104Z','@lime') + paint('M0 -106L-26 -105L-25 -95L0 -95Z','#bf4c2f') + line('M-24 -99H0','#ffe483',2) +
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
  return at(0,-19,basin(44,38,'@water') +
    at(-44,0,front(seq(2,i=>box(81*i,-101,7,69,plank)) +
      box(-8,-73,105,6,'#8d542f') + line('M-8 -70V-60H-15',ink,5) +
      line('M42 -69V-48','#f8be64',2) +
      line('M36 -73V-66M40 -73V-66M44 -73V-66M48 -73V-66','#ffce74',3))) +
    at(-46,-91,roof(92)) + at(20,-31,barrel(),.66) + at(-46,-88,blossoms(),1.12)+at(-42,-68,blossoms(),.8)+at(22,-32,line('M-8 -14Q0 -38 7 -14',ink,1.6)))
}

// The surrounding vineyard supplies these shapes once for the whole map.
function harvest(i) {
  return `<use href="#vine-leaf0" transform="translate(-5 -11) rotate(62)"/>
    <use href="#vine-bunch${i%2}" transform="translate(3 -3) scale(.8)"/>
    <use href="#vine-leaf${1+i%2}" transform="translate(5 -13) rotate(-48) scale(.91)"/>`
}

function grapes(n,scale=1) {
  return at(0,0,line(`M0 -10L${n*34} -10M0 -26L${n*34} -26`,ink,3) +
    seq(n+1,i=>box(i*34-2,-37,4,37,plank)) +
    seq(n,i=>at(16+i*34,-25+i%2*3,harvest(i))),scale)
}

function arbor(canopy=false) {
  return shadow(-65,-21,18,5) + shadow(56,-4,20,5) + at(-71,-22,front(
    seq(2,i=>at(i*122,0,box(-3,-94,14,94,'@timber') +
      box(-6,-12,20,12,light)+line('M0 -16V-75','#ffbf73',2) +
      line(`M4 -56l${i?-33:33} -34`,ink,8))) +
    box(-17,-99,167,11,'#cf9152') +
    line('M-16 -97H147',light,2) +
    seq(6,i=>at(-11+i*30,-99,box(0,-11,9,17,plank))) +
    (canopy?'':seq(5,i=>at(-1+i*33,-102+(i%2)*6,blossoms('#ed90b3'),1.25))) +
    (!canopy ? seq(2,i=>at(3+i*122,-71,blossoms('#ed90b3'),.86)) +
    at(3,-42,blossoms('#ed90b3'),.72) + at(129,-22,blossoms('#ed90b3'),.66) : '')
  )) + (canopy ? arborCanopy() : '')
}

Object.assign(sites,{
  1: cottage,
  3: built => at(-83,-33,cypress())+well()+at(54,-4,flowerpot(),1.32)+
    (built.has('well')?irrigation():at(-59,-9,blossoms(),1.2))+at(74,-13,amphora('@teal'),.91),
  5: built => mill() + at(-92,-20,fence(3))+
    (built.has('mill')?oliveStore():at(53,-11,barrel())+at(76,-11,barrel(),.8))+at(-52,-7,blossoms()),
  8: shepherd,
  12: () => arbor(true),
  16: () => at(67,-42,cypress(),1.21)+tower(false)+at(-51,-8,blossoms())+at(55,-9,fence(3)),
  28: () => at(-53,-36,cypress(),1.55)+at(-73,-32,cypress(),.95)+tower(true)+at(48,-9,flowerpot(),1.3)+at(-54,-7,blossoms()),
  35: () => seq(3,i=>at(-69-i*14,-81+i*34,front(grapes(5))))+at(80,-8,barrel()),
  60: () => seq(4,i=>at(-86+35*i,-7,line('M0 -8L71 -98M0 -22L71 -112',ink,2)+seq(5,j=>at(68-j*17,-88+j*22,box(-2,-31,4,31,plank)+at(0,-22,harvest(i+j),.77)))))+at(-53,-8,barrel())+at(66,-6,flowerpot())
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

function orchardBasket(full=false) {
  const handle='M-20 -21C-19 -64 19 -64 20 -21'
  return shadow(4,0,25,5)+
    oval(0,-21,23,7,'#824023',1.5)+
    line(handle,ink,6)+line(handle,'#f6bc63',3.4)+line('M-18 -34Q-14 -48 0 -51',cream,1.5)+
    (full ? [[-13,-27],[12,-28],[0,-36],[-3,-25],[6,-23]].map(([x,y])=>
      oval(x,y,7,7,'@clay',.8)+oval(x-2,y-3,3,2,'#ffce50')).join('')+
      path('M0 -42Q-4 -53 -14 -44Q-9 -38 0 -42M3 -40Q12 -50 19 -41Q13 -35 3 -40','@olive',.7) : '')+
    path('M-23 -21Q0 -11 23 -21L17 -4Q0 4 -17 -4Z','@straw',1.5)+
    line('M-17 -18L-13 -4M-9 -17L-7 -2M0 -16V-2M9 -17L7 -2M17 -18L13 -4','#8b4822',2)+
    line('M-20 -14Q0 -6 20 -14M-18 -8Q0 -1 18 -8','#ffdf87',2)+
    line('M-23 -21Q0 -11 23 -21',ink,5)+line('M-23 -21Q0 -11 23 -21','#ffd16c',3)
}

function basketWorkshop() {
  const reeds=seq(9,i=>line(`M${i*2-8} 0L${i*4-16} ${-51-i*7%13}`,i%2?'#a65123':'#ffcd69',3))+
    line('M-11 -22H11M-11 -26H11',sage,3)
  return at(76,-39,cypress(),1.1)+at(-65,-37,house(94,67,
    box(6,-55,82,54,dark)+line('M6 -54L22 -39M88 -54L72 -39',plank,5)+
    at(22,-8,reeds,.65)+at(59,-10,orchardBasket(),.68)+box(1,-11,92,6,'@timber'),{blue:true}))+
    at(65,-16,reeds)+at(-83,-11,flowerpot('#ffb34c'))+
    at(-45,-8,orchardBasket(),1.12)+at(15,-4,orchardBasket(true),1.25)+at(83,-6,flowerpot())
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
  21: bakery,
  45: inn,
  75: farm,
  125: pottery,
  150: basketWorkshop,
  215: weaver,
  250: () => at(-18,-75,stand('#d98b29',true),.89)+at(70,-56,cypress(),1.23)+at(-85,-16,stand(sage))+
    at(22,-13,stand('#c34632'))+at(5,-6,amphora('#d47239'))+at(-79,-4,flowerpot()),
  300: () => at(-88,-27,cypress(),1.68)+at(80,-24,cypress())+
    homestead(118,104,seq(4,i=>at(17+i*28,-60,arch(8,28,'@glass')+
      line('M-8 -17H8M0 -27V-1',dark,1.6)+
      path('M0 -22L5 -16L0 -10L-5 -16Z',i%2?'#e9a255':'#89c2b1')))+at(59,0,door())+
      at(23,0,banner('#975064'))+at(95,0,banner('#975064')),{wall:cream})+
    at(33,-42,line('M0 0L35 -45',ink,3)+path('M4 -8Q-6 -44 41 -58Q41 -24 4 -8',cream)+line('M0 0L35 -48M17 -22L17 -34M14 -18L32 -29'))+
    at(-52,-9,blossoms())+at(56,-9,flowerpot()),
  450: carpenter,
})

// The entrance straddles a path from the southern road to the press lane.
// Tapered stone wings turn back around the vineyard instead of crossing the
// two bends of the main road. Keep the doors hinged clear of the footpath.
function gateWing(right) {
  const wall='M87 -10L150 -19L177 -63V-88L150 -44L87 -35Z'
  return group('scale('+(right?1:-1)+' 1)',
    tint(.24,paint('M79 -7L156 -12L187 -64L176 -64L148 -25L79 -16Z',dark))+
    path(wall,'@plaster')+tint(.64,paint(wall,'@courses'))+
    path('M150 -19L177 -63V-88L150 -44Z','@shade')+
    line('M152 -30L176 -69M151 -38L176 -78M162 -38V-47M169 -59V-66M156 -55V-47','#e2a675')+
    path('M86 -35L150 -44L177 -88L169 -90L145 -50L86 -42Z',cream)+
    line('M112 -45L116 -39M132 -48L136 -42M153 -63L160 -61M162 -78L170 -76','#b07647')+
    at(172,-64,box(-6,-33,13,34,'@plaster')+box(1,-33,6,34,'@shade')+
      box(-8,-36,17,6,light)+oval(0,-40,5,5,cream,1))+
    at(147,-19,box(-8,-31,16,32,'@plaster')+box(2,-31,6,32,'@shade')+
      box(-10,-36,20,6,light)+at(1,-37,lantern(),.84))+
    line('M103 -40Q125 -49 141 -45M122 -43Q139 -39 134 -27','#557630',3)+
    at(113,-39,harvest(right?1:0),.83)+at(131,-38,harvest(right?0:1),.75)+
    at(145,-18,blossoms(right?'#ffb747':'#ffd983'),.76))
}

function gateDoor() {
  return path('M0 0V-46Q8 -53 17 -49V0Z','@timber')+
    line('M4 -47V-1M9 -48V-1M14 -48V-1','#763e26',1)+
    line('M2 -4L15 -39','#e3a355',3)+
    line('M0 -42H15M0 -8H15',dark,3)+
    oval(13,-24,2,3,'#f9b33a',1)
}

function gate(built) {
  const lane='M-10 -210C-25 -176 6 -148 2 -81Q-5 -20 7 14L22 64'
  const verge = 'M-14 -198C-21 -168 6 -148 2 -81Q-5 -20 7 14L19 55'
  return '<g stroke-linecap="butt">'+line(verge,'#b7814c',35)+line(lane,'#f3c170',32)+line(lane,'#ffdc95',22)+'</g>'+
    line('M16 34l4 1M5 11h6M-4 4h5M-11 -169h6M-17 -185h5','#cc914e',2)+
    (built.has('walls')?stoneWalls():'')+gateWing(false)+gateWing(true)+
    path('M-31 -28H31L37 -7H-32Z','#cf995a')+
    line('M-30 -20H32M-30 -13H33M-11 -28V-20M6 -20V-13M-18 -13V-7M21 -13V-7','#ffe3a1',1.5)+
    tint(.24,paint('M-31 -19V-60H29L36 -19Z',dark))+
    path('M-68 -11V-120H68V-11H33V-51A33 33 0 0 0 -33 -51V-11Z','#df9f62')+
    line('M-38 -31V-51A38 38 0 0 1 38 -51V-12',cream,9)+
    line('M-42 -49h9M42 -49h-9M-38 -68l8 4M38 -68l-8 4M-20 -88l5 9M20 -88l-5 9M0 -94v10')+
    box(-62,-118,124,11,light)+seq(7,i=>box(-61+18*i,-129,13,13,cream))+
    seq(2,i=>at(i?69:-65,-9,tower(false,true),.87))+
    at(1,-99,rosette(),.97)+at(74,-5,blossoms())+at(-72,-6,blossoms())+
    group('matrix(-.85 .82 0 1 -24 -22)',gateDoor())+
    group('matrix(.85 .82 0 1 32 -22)',gateDoor())
}

function press() {
  return at(-1,-18,basin(46,43,'#692e54')+
    seq(2,i=>at(i?53:-53,0,box(-5,-106,10,106,'@timber')+line('M-3 -104V-6','#ecab68',2)))+
    box(-34,-57,68,10,'#a65e30')+box(-8,-143,16,86,'#d8944d')+
    line(seq(9,i=>`M-8 ${-64-i*8}l16 -5`),ink,3)+
    box(-64,-110,128,14,'@timber')+box(-42,-136,84,6,plank)+
    line('M-58 -76L-24 -102M58 -76L24 -102',ink,7)+
    at(-52,-94,harvest(1))+at(52,-94,harvest(2)))+
    at(-72,-6,barrel())+at(69,-6,barrel(),1.22)+at(76,-45,harvest(1),.82)
}

function fountain() {
  return at(0,-20,basin(72,24,'@water')+
    oval(0,-23,53,7,'#83d8c5')+oval(0,-22,24,6,'#2f878e')+
    path('M-19 -22Q-7 -26 -9 -59H9Q7 -26 19 -22Q0 -15 -19 -22Z','@plaster')+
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
    path('M-88 -103Q-41 -119 0 -162Q32 -128 88 -103Q49 -75 -88 -103Z','@clay')+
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
    at(-95,-8,blossoms(),.82)+at(86,-5,blossoms()),
  675: () => pavilion()+at(-74,-4,flowerpot('#ffc830'))+at(78,-5,flowerpot()),
  825: greatHall,
  1000: chapel,
})

function thatch() {
  const cap='M-72 -59Q-40 -65 -12 -122L8 -122Q36 -76 71 -57Q55 -40 17 -42Q-31 -37 -72 -59Z'
  return path(cap,'@straw',2)+tint(.52,paint(cap,'@reed'))+
    paint('M7 -121Q19 -66 55 -49L71 -57Q38 -74 7 -121','#a95020')+
    line('M-64 -61Q-23 -74 -9 -120M-31 -53Q-12 -69 -4 -121M2 -51L0 -121M38 -50Q9 -74 4 -119','#ffe481',2)+
    line('M-52 -73Q-17 -57 47 -72M-28 -99Q0 -91 29 -94','#8d4422',2)+
    line('M-56 -71Q-20 -54 50 -69M-29 -97Q0 -89 30 -92','#f3b848',2)+
    line('M-12 -122L-19 -134M-7 -122L-10 -139M-2 -122V-136M4 -121L10 -138M8 -123L17 -133','#a65825',5)+
    line('M-13 -124L-17 -134M-5 -125L-8 -138M3 -126L10 -138','#ffd265',2)+
    box(-14,-124,26,7,'@timber')+line('M-12 -122H10',light,1.7)
}

function shepherd() {
  const hut='M-57 -64V-5Q0 16 57 -5V-66Z'
  return at(73,-32,cypress(),1.36)+at(88,-26,cypress(),.92)+
    at(-7,-17,path(hut,'@plaster')+tint(.68,paint(hut,'@courses'))+
    paint('M-57 -61V-43Q-15 -28 29 -34V2L56 -6V-59Z','#a36342')+
    at(-9,6,door())+at(37,-12,front(arch(6,17,dark,'#ca8a55')+line('M0 -15V0M-6 -9H6',light)))+
    thatch())+
    at(-101,-12,fence(4)) + at(13,-16,fence(5))+
    at(-71,-27,'<g aria-label="Pip">'+
      path('M-21 -11L19 -12L22 -5L20 10L-21 11L-23 4Z','#99582e',2)+
      path('M-20 -9L18 -10L20 6L-20 8Z','#f2c678')+
      line('M-12 4V-5H-7Q-3 -5 -4 -2Q-4 1 -7 1H-12M0 -5V4M6 4V-5H11Q15 -5 14 -2Q14 1 11 1H6','#613219',2.5)+
      line('M-18 0h1M16 0h1',dark,2)+'</g>')+
    at(70,-6,line('M0 0L-10 -68C-13 -89 9 -84 4 -72Q3 -67 -1 -68',dark,5)+
      line('M-1 -2L-11 -69Q-11 -81 -3 -80','#e2a35a',2)+
      path('M-4 -52Q3 -57 12 -49L2 -48L7 -40Q-5 -43 -8 -48Z','#d1462a'))+
    at(-76,-6,blossoms('#ffca29'))+at(-45,-4,flowerpot())+at(25,-7,blossoms(),.78)
}

function oven(){
  return box(-28,-42,56,42,'@shade')+tint(.7,box(-28,-42,56,42,'@courses',0))+
    path('M-34 -25Q-34 -76 0 -78Q35 -76 35 -25Z','@clay')+
    line('M-31 -50Q-15 -43 32 -50M-24 -64Q0 -59 23 -65M-22 -47L-20 -62M0 -62V-78M21 -48L18 -62','#973420',1.8)+
    line('M-29 -52Q-13 -46 29 -52M-20 -66L-6 -64','#ffae59',1.6)+
    at(0,-23,arch(22,33,dark,'#ffc580'))+
    paint('M-14 -24Q-20 -30 -13 -37L-10 -31Q-3 -39 -5 -48Q6 -42 6 -32L11 -40Q21 -29 13 -24Z','#ff6321')+
    paint('M-9 -23Q-5 -28 -3 -37L3 -30L6 -35L8 -23Z','#ffe667')+
    box(-36,-25,72,6,cream)+
    box(-20,-16,40,16,dark)+seq(4,i=>oval(-14+9*i,-5,4,4,'#d99052',1))+
    seq(3,i=>oval(-9+9*i,-11,4,4,'#eeb465',1))
}

function bakery(){
  return at(-89,-38,cypress())+
    at(-90,-29,house(102,97,at(23,0,door())+at(68,-27,arch(19,33,dark)),{wall:'@lime'}))+
    at(62,-142,smoke())+at(60,-86,chimneyStack(),1.26)+at(62,-13,oven(),1.09)+
    at(-39,-18,stand('#d13d2c',true),.92)+
    at(-82,-90,line('M12 -3H-27M0 7L-10 -3M-21 -3V9M-2 -3V9',dark,2.5)+
      oval(-11,17,19,12,'@teal',2)+at(-11,22,bread(),1.04))+
    at(-88,-4,flowerpot('#fc9643'))+at(23,-3,amphora('@clay'),.93)+
    at(25,-30,group('rotate(12)',seq(3,i=>at(-6+i*6,i%2?-3:1,
      oval(0,-11,3.3,17,'#ed9e37',.7)+line('M-2 -21l4 3M-2 -14l4 3M-2 -7l4 3',cream,1.4)))))
}

function inn() {
  return at(72,-41,cypress(),1.7)+at(-90,-41,cypress(),1.38)+
    at(-81,-30,house(126,130,box(0,-72,126,6,'@timber')+
      at(25,-20,gardenWindow())+at(27,-84,gardenWindow('@teal'))+
      at(81,0,door())+at(91,-84,gardenWindow('@teal')),{blue:true,wall:'@lime'}))+
    at(-53,-150,gable(31,9,20,at(0,-7,loft(),.64),{depth:18,blue:true}),.91)+
    at(-80,-91,front(balcony(57)+at(18,-12,blossoms(),.71)))+
    at(8,-16,gable(74,99,47,
      at(0,-70,gardenWindow('#a73629'),.94)+at(-2,0,portico())+
      at(-27,-30,lantern())+at(24,-31,lantern())+
      box(-37,-62,74,5,'@timber'),{timber:true,blue:true}))+
    at(-79,-132,moonSign(),.91)+
    at(-86,-75,awning(60,'#28766a'))+
    at(-83,-12,barrel(),1.17)+at(55,-6,flowerpot(),1.28)+
    at(-31,-4,flowerpot('#ffcc44'))+at(79,-6,barrel())
}

function wheel() {
  return oval(0,0,17,17,'none',5)+line('M17 0a17 17 0 1 1 -34 0a17 17 0 1 1 34 0',light,1.2)+
    seq(6,i=>group(`rotate(${i*30})`,line('M0 -16V16','#834027',2)))+
    oval(0,0,5,5,'@timber',1.6)+oval(-1,-1,2,2,cream)
}

function farm() {
  return at(-60,-38,
    path('M-30 -111V0Q0 14 30 0V-111Z','@plaster')+
    tint(.53,paint('M-30 -111V0Q0 14 30 0V-111Z','@courses'))+
    tint(.37,paint('M10 -102V4L30 0V-111Z',ink))+
    line('M-30 -35Q0 -21 30 -35M-30 -96Q0 -82 30 -96',ink,3)+
    path('M-38 -109Q-2 -140 0 -151Q10 -130 38 -109Q0 -91 -38 -109Z','@teal')+
    line('M-31 -109Q-5 -127 0 -148L-10 -103','#9cce99',2)+
    at(-3,-58,arch(9,23,dark))+
    line('M-21 -88V0M-13 -87V1M-21 -78H-13M-21 -64H-13M-21 -48H-13M-21 -32H-13M-21 -16H-13','#754422',2.7))+
    at(12,-18,gable(98,76,56,
      at(1,-87,oval(0,0,17,17,'#e99840',1.2)+
        paint('M-14 0L-4 -4L0 -15L4 -4L14 0L4 4L0 15L-4 4Z',cream)+
        path('M-9 -9L0 -4L9 -9L4 0L9 9L0 4L-9 9L-4 0Z','#2c6664')+oval(0,0,3,3,'#faad43',.9))+box(-35,-55,70,55,dark)+box(-32,-53,63,53,'@timber')+
      line(seq(9,i=>`M${i*7-28} -51V-2`),ink,1.4)+
      line('M-30 -50L29 -2M30 -50L-30 -2M0 -50V-2M-31 -52H30',cream,4.2)+
      box(-43,-61,86,5,ink),{wall:'#b3422b'}))+
    at(-84,-8,box(-17,-27,56,26,'@straw')+tint(.65,box(-17,-27,56,26,'@reed',0))+
      line('M-9 -26V-1M18 -26V-1',ink,2.7))+
    at(-39,-21,wheel())+at(41,-13,fence(4))+at(79,-12,blossoms('#ffd436'))
}

function weaver(){
  return at(-84,-42,cypress(),1.44)+at(-61,-26,house(95,125,
    at(53,-78,gardenWindow('#ab5031'))+at(66,0,door('@teal')),
    {wall:'@lime',blue:true}))+
    at(-90,-9,front(box(0,-82,70,82,'@plaster')+
      box(-3,-88,76,13,'@lime')+box(-4,-90,78,5,'@teal')+
      seq(4,i=>box(2+i*19,-104,10,15,'@lime'))+
      box(6,-69,58,63,'@timber')+box(10,-65,50,54,dark)+
      line(seq(12,i=>`M${13+i*4} -64v21`),cream,1.9)+
      box(11,-46,48,43,'#a5343b')+
      line('M13 -40H56M13 -10H56M35 -41L49 -26L35 -10L21 -26Z',light,2)+
      path('M35 -35L43 -26L35 -17L27 -26Z',sage,.8)+
      line(seq(12,i=>`M${13+i*4} -6v8`),light,1.4)))+
    at(-63,-100,blossoms(),.85)+
    at(25,-80,line('M0 0Q41 17 70 -4',dark,2)+at(18,44,banner('#db8c28'))+
      at(42,52,banner('@teal'),1.2)+at(65,37,banner('#993859')))+
    at(53,-23,wheel(),1.25)+at(-91,-3,flowerpot())
}

function greatHall(){
  return at(-14,-22,front(
    box(-84,-106,168,106,'@plaster')+tint(.37,box(-84,-106,168,106,'@courses',0))+
    path('M-84 -100L-88 -116L-52 -138H55L91 -115L83 -98Z','@clay')+
    line('M-78 -104L-52 -135H52L84 -105M-59 -108L-46 -135M-36 -109L-29 -135M64 -104L44 -135M38 -108L31 -135','#ffc15f',2.5)+
    box(-88,-103,176,11,'@timber')+line('M-86 -100H86',light,2)+
    seq(5,i=>at(-64+i*32,-29,arch(13,53,'@glass',cream)+line('M0 -49V0M-12 -34H12M-12 -19H12',dark,2)))+
    box(-91,-3,182,6,'@plaster')+box(-95,3,190,6,'@shade')+line('M-93 4H94',cream,2)+
    at(-62,-12,banner('#a02f37'),1.38)+at(63,-12,banner('#a02f37'),1.38)+
    box(-48,-99,96,97,'@lime')+at(0,-3,portico(),1.32)+
    seq(4,i=>at([-48,-32,32,48][i],-2,
      box(-5,-83,10,83,'@plaster')+line('M-2 -75V-7M2 -75V-7','#c1804e',1.3)+
      box(-7,-6,14,7,cream)+box(-7,-86,14,8,light)))+
    box(-55,-93,110,8,'@timber')+box(-59,-100,118,7,'@lime')+
    path('M-58 -100L0 -143L58 -100Z','@plaster')+
    line('M-63 -98L0 -147L63 -98',ink,9)+line('M-63 -100L0 -149L63 -100','#ffc168',4)+
    at(0,-116,rosette(),.81)+
    seq(2,i=>at(i?80:-80,0,flowerpot(),1.14))))+
    at(-96,-27,blossoms(),.69)+at(77,-6,blossoms(),.84)
}

function chapel(){
  return at(-91,-27,cypress(),1.8)+at(-74,-40,cypress(),1.27)+
    at(66,-28,tower(true),.72)+
    at(-34,-13,gable(99,93,48,
      at(0,-2,portico(),1.22)+at(0,-92,rosette(),1.26)+
      seq(2,i=>at(i?40:-40,-24,arch(7,47,'@teal',cream)+
        line('M0 -45V-1M-7 -33H7M-7 -17H7',light,1.3)+
        path('M0 -32L6 -25L0 -18L-6 -25Z','#f5b84c')))+
      line('M-48 -90V0M48 -90V0','#d9a866',6)+
      line('M-49 -90V0M47 -90V0',cream,2.7),
      {depth:29}))+
    at(-34,-157,line('M0 0V-35M-11 -24H11',ink,7)+line('M0 0V-35M-11 -24H11','#ffbb39',4)+
      line('M-1 0V-34M-11 -25H10',light,1.6))+
    at(-80,-5,flowerpot(),1.35)+at(24,-5,flowerpot(),1.3)+at(69,-9,blossoms(),1.24)
}

function pottery(){
  return at(-95,-31,cypress(),1.47)+
    at(48,-33,box(-17,-107,34,103,'@shade')+tint(.54,box(-17,-107,34,103,'@courses',0))+
      box(-21,-112,42,9,'@timber')+
      path('M-41 0Q-50 -72 0 -95Q47 -78 42 1Z','@clay')+
      tint(.45,paint('M-41 0Q-50 -72 0 -95Q47 -78 42 1Z','@courses'))+
      at(0,-8,arch(19,40,dark)))+
    at(-53,-17,gable(76,63,36,at(0,-61,loft(),.87)+at(0,-5,door('@teal')),{wall:'@plaster'}))+
    seq(5,i=>at(i*22-11,-5+i%2*6,amphora(['@teal','@clay','#c15637'][i%3]),i%2?.7:1.2))+
    at(-88,-6,amphora('@clay'),1.4)+at(-86,-49,blossoms('#feb02e'),.65)
}

function carpenter(){
  return at(-87,-36,cypress(),1.3)+
    at(-77,-34,house(103,74,box(8,-54,87,54,dark)+
      line('M8 -54L31 -36M95 -54L71 -36M49 -54V0','#c8874c',6)+
      line('M32 -1L39 -37M26 0L32 -27M17 0L25 -33','#f8bb64',4.5),{straw:true}))+
    at(-92,-18,wheel(),1.09)+seq(3,i=>at(33+i*8,-7-i*12,log(),1.26))+
    at(-48,-10,line('M0 0L31 -58',ink,6)+line('M-1 0L30 -57','#ffc56b',2)+
      path('M20 -49L41 -41L49 -56L23 -58Z','#819396')+line('M39 -43L46 -53',cream,2))
}

// The spout draws from the well into a stepped limestone bed.
function irrigation(){
  return '<g data-upgrade="well">'+shadow(-53,-1,49,8)+
    path('M-100 -16L-27 -23L-14 -15V-2L-87 6L-100 -2Z','@shade')+
    path('M-87 -8L-14 -15V-2L-87 6Z','@plaster')+
    seq(4,i=>line(`M${i*17-71} ${-9-i*1.7}v13`,'#ad6b43'))+
    path('M-100 -16L-27 -23L-14 -15L-87 -8Z',light)+
    path('M-92 -15L-29 -21L-22 -16L-85 -10Z','@water',1,'#877057')+
    oval(-31,-36,7,8,'@timber',1.5)+
    path('M-30 -40L-46 -36V-30L-30 -33Q-26 -36 -30 -40Z','@straw')+
    oval(-46,-33,3,3.5,dark,1)+
    line('M-46 -33Q-56 -33 -56 -16','#378792',5)+
    line('M-46 -34Q-56 -34 -57 -17','#d2ffed',2.3)+
    line('M-73 -14l9 -1M-48 -17l8 -1M-62 -17Q-56 -14 -50 -17M-59 -19l-3 -2M-53 -20l2 -2','#f3fff6',1.5)+
    at(-91,1,blossoms(),.76)+'</g>'
}

function oliveStore(){
  return '<g data-upgrade="mill">'+shadow(66,-6,42,10)+
    line('M51 -55V-9M97 -56V-19',ink,5)+
    at(84,-15,amphora('@olive'),.96)+at(64,-10,amphora('@clay'),1.06)+
    at(47,-6,amphora('@olive'),.78)+at(80,-5,amphora('@teal'),.72)+
    line('M38 -46V-5M96 -46V-5',ink,5)+line('M37 -46V-5M95 -46V-5','#e6ab5a',2)+
    path('M95 -46L101 -57L97 -61L90 -49Z','#2d5644')+
    seq(7,i=>at(35+i*9,-48,
      path('M0 0L7 -14H16L9 0V4Q5 11 0 4Z',i%2?'@lime':'@teal',.8)+
      line('M1 0H8',i%2?'#dfa760':'#73c7ab',1.6)))+
    line('M42 -63H105',ink,3)+line('M42 -64H105',light,1.2)+
    at(98,-2,blossoms('#ffe88c'),.67)+'</g>'
}


// A pair of optional homes share each landmark’s lane and material palette.
// Their sites stay clear of the permanent trees and expanding orchard.
function growerHome() {
  return '<g data-upgrade="growerHome">'+
    line('M174 27Q171 45 149 56','#e5b779',11)+
    line('M174 27Q171 45 149 56','#f6d28b',8)+
    line('M168 36l6 1M160 46l5 2','#c18e60',1.6)+
    at(131,21,
      oval(65,-3,87,18,'#d0b864')+
      at(100,-76,chimneyStack(),.82)+
      house(100,72,at(36,-28,gardenWindow('#bd6740'),.87)+
         at(78,-4,door('@teal'))+at(58,-29,lantern(),.76),{wall:'@lime',blue:true})+
      at(0,-4,flowerpot('#ffe175'))+at(105,10,barrel(),.9)+
      at(126,5,blossoms(),.84)+at(15,5,grapes(1),.65),.54)+
    '</g>'
}

function bakerHome() {
  return '<g data-upgrade="bakerHome">'+
    line('M127 -13Q127 3 110 29','#dfac70',9)+
    line('M127 -13Q127 3 110 29','#f4cd8a',6)+
    at(127,-12,
      oval(19,-3,68,16,'#d3b564')+shadow(20,-6,66,10)+
      at(37,-99,chimneyStack(),.79)+
      gable(77,99,42,at(0,-4,door('#a94a2e'))+
        at(0,-51,gardenWindow('#4b8d81'),.89)+
        at(0,-105,loft(),.76)+at(25,-25,lantern(),.89),
        {timber:true,depth:31,wall:'@plaster'})+
      at(-30,-1,flowerpot('#f9b268'))+
      at(32,2,box(-13,-14,29,4,'@timber')+
        line('M-10 -10V0M12 -10V0',ink,3)+at(0,-14,bread(),.88))+
      at(56,-3,blossoms(),.8),.49)+
    '</g>'
}
