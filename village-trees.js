import {sceneryImage} from './village-image.js'
// The trees share one root anchor. The orchard, valley and widget reuse
// the same vector crowns so even a distant grove holds up on close inspection.
const grad=(name,...colors)=>`<linearGradient id="bot-${name}" x1=".18" y1="0" x2=".6" y2="1">${colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="#${color}"/>`).join('')}</linearGradient>`
const path=(fill,d)=>`<path fill="${fill[0]==='@'?'url(#bot-'+fill.slice(1)+')':'#'+fill}" d="${d}"/>`
const mark=(name,art)=>`<g id="bot-${name}">${art}</g>`
const stamps=(name,points)=>points.map(([x,y,s=1,a=0,sy=s])=>`<use href="#bot-${name}" transform="translate(${x} ${y}) rotate(${a}) scale(${s} ${sy})"/>`).join('')
const shadow=`<path d="M-9 1Q2-4 17-5C20-13 32-9 35-10Q49-16 54-9Q64-12 66-6Q77-5 71 1Q66 6 56 5Q52 9 41 6Q25 11 21 4Q-1 6-9 1" fill="#4f5031" opacity=".18"/><ellipse cx="14" cy="-1" rx="38" ry="7" fill="#424628" opacity=".22"/><ellipse cx="4" cy="0" rx="17" ry="3.5" fill="#383c23" opacity=".34"/>`
const root=path('69391f','M-14 2C-4-3-8-20-5-34Q-5-46-16-62L-2-55Q6-41 5-27Q3-9 9-5L16 0L6-1L9 3L-2 0L-8 3L-6 0Z')+
 path('aa5627','M-9 0Q-6-5-4-22L-4-38L3-30Q-3-15 5 0L-2-3L-5 0Z')+
 path('e99848','M-6-2C-3-15-6-18-3-27Q-1-24-2-20Q-3-4-6-2')+
 path('75361b','M1-7Q-3-14 0-17Q-1-12 1-7M-4-30Q-5-42 1-40L-1-37Z')
const ground=path('476434','M-20 1Q-22-5-26-6Q-20-7-18-4L-19-10L-15-5L-10-8L-13-2L-6-3L-10 1ZM12 1L8-5L15-1L19-9L19-3L24-4L21 1Z')+
 path('98ad3a','M-19 0L-24-6L-17-2L-18-8L-15-3L-11-5L-15-1ZM15 0L18-6L17-1L23-4L19 0Z')+
 path('fff1ac','M-18-5q-4-5-4-1q-4 3 1 3q2 2 3-2ZM-11-4q-3-3-3 0q1 2 3 0M22-5q-3-3-3 1q1 3 3-1')
const tree=(name,art,base=ground)=>`<g id="land-${name}">${shadow}${art}${base}</g>`
const grass=path('607a30','M-14 2L-21-1L-17-2L-23-10L-13-4L-13-8L-7-1ZM7 1L17-7L16-4L26-10L19-2L28-1L19 1Z')+
 path('d3c842','M-17-2L-18-5L-11-2ZM12 0L21-5L17-1Z')
const stones=path('8a5e3c','M10 0L14-6L21-8L26-2L24 1ZM24 2L28-3L33-2L35 1Z')+
 path('e1a557','M11-1L15-6L21-8L24-4L19-2ZM26 1L29-3L32-1Z')+
 path('ffd381','M15-5L18-7L21-6L18-4Z')

// Leaves cast a small shadow at the stem. The orange has a sunward rim,
// reflected earth light, a five-point calyx and stippling on the rind.
const citrusDefs=`<radialGradient id="bot-peel" cx=".29" cy=".25" r=".79">
 <stop stop-color="#ffdb58"/><stop offset=".37" stop-color="#ffac19"/><stop offset=".68" stop-color="#fb7811"/><stop offset=".9" stop-color="#d94a0b"/><stop offset="1" stop-color="#ed6812"/>
</radialGradient>`+
 grad('leafshade','c4d852','6ea336','275732')+
 grad('orangeCrown','9cbe3b','458633','124b35')+
 mark('leaf',path('194f2d','M0 0Q5-9 15-6Q10 4 0 0')+path('@leafshade','M0 0Q4-10 15-6Q11 0 8 0L9-2Q5 1 0 0')+path('d3dc6d','M1-1Q6-5 11-5Q6-4 1-1'))+
 mark('fruit',`<ellipse fill="#173923" opacity=".62" cx="2" cy="2" rx="7.5" ry="8"/>`+
 path('@peel','M0-7C8-8 10 1 5 6C2 9-5 8-7 3C-9-2-6-7 0-7')+
 path('ffba41','M-4 5Q3 9 7 2Q5 9 -2 7Z')+
 path('ffe88a','M-6 1Q-7-3-3-5L-3-4L-5-2L-5 0ZM-3-2q1-2 2 0q-1 1-2 0')+
 path('cf460e','M3 2h1v1H3ZM5 0h1v1H5ZM0 4h.8v1H0ZM2 5h1v.8H2Z')+
 path('674119','M-1-6L-1-11L.2-12L1-6Z')+
 path('435f20','M-5-6L-2-7L-2-9L0-7L3-9L2-7L5-6L1-6L0-4L-1-6Z')+
 stamps('leaf',[[0,-9,.7,-13]]))+
 mark('citrus',path('134f35','M-17-4Q-20-10-12-12Q-10-19 0-15Q8-21 15-13Q21-12 18-5Q24-1 19 8L16 6Q16 14 9 14L10 11Q4 19-3 15Q-11 20-13 10Q-23 9-19-3Z')+
 path('@orangeCrown','M-20 2Q-17-6-19-10Q-15-10-13-8Q-14-15-5-15Q2-19 7-14L7-17Q16-17 15-9Q22-7 17 0L19 3L12 2Q12 8 7 11L4 7Q-3 14-9 10L-8 7L-16 7L-15 3Z')+
 path('87af37','M-18-7Q-13-9-10-7Q-12-15 0-17L-2-12Q5-17 9-12Q11-6 17-8L14-3L8-4L10-8Q2-7-3-3L-9-4L-13 2Z')+
 stamps('leaf',[[-11,-5,.93,-23],[2,-11,.85,43],[-3,7,.7,165],[7,5,.86,7],[-12,5,.63,222],[-4,-9,.82,219]]))
const citrus=mark('twig',
 path('194529','M0 0Q2-6 10-9L9-8Q4-5 0 0M5-5Q0-16 7-16Q8-9 5-5M3-3Q10-9 15-3Q8 0 3-3')+
 path('bcdb55','M5-6Q2-13 7-16ZM4-4Q11-9 15-3L10-5Z')+
 path('fef1ae','M9-9q-4-2-1-3q1-3 2 0q4-1 2 2q2 2-2 2q-1 3-1-1'))+
 tree('fruit',
 path('163e32','M-42-89Q-39-107-16-108C0-127 34-110 40-86Q57-58 31-46Q14-32 5-46L-13-50Q-45-46-42-89')+
 stamps('citrus',[[-29,-82,.93,-15],[7,-100,1.03],[30,-78,.93,11],[25,-57,1.07,-3],[-25,-54,1.07,15],[-2,-79,1.31]])+
 root+
 path('5a311f','M-5-24Q-8-37-18-42L-25-47Q-35-53-34-72Q-30-57-22-54L-20-69L-17-51Q-7-48-4-42L-6-73L2-60L6-42Q16-42 21-63L21-54Q29-59 34-71Q34-53 22-48L12-38Q3-30 3-17Z')+
 path('af632b','M-5-33Q-15-47-25-49L-30-57Q-24-50-13-48Q-5-44-5-33M4-28Q4-40 21-49Q9-39 4-28')+
 stamps('citrus',[[-32,-65,.87,-17],[-14,-97,1.02,-12],[20,-92,1.1,16],[1,-64,1.19,1],[-14,-74,.83,22],[36,-70,.65,10]])+
 stamps('fruit',[[-32,-56,.94,-19],[-19,-61,.8,12],[-24,-89,.82,-32],[33,-69,.91,26],[18,-85,1.01,-12],[7,-91,.79,10],[-3,-70,.88,21],[20,-48,.97,-8],[30,-53,.71,28]])+
 stamps('leaf',[[-12,-56,.84,47],[20,-43,.76,22],[-13,-97,.6,4],[-27,-71,.8,38],[9,-70,.83,104],[2,-86,.8,134],[-24,-48,.73,81],[25,-100,.71,31],[40,-65,.7,92],[-43,-64,.76,204]])+
 stamps('fruit',[[1,-49,1.1,-24],[-9,-77,.73,7]])+
 stamps('twig',[[-42,-71,.78,-59],[-31,-94,.77,-22],[-5,-110,.94,6],[9,-103,.72,58],[35,-82,.83,31],[-13,-58,.62,68],[-4,-80,.82,7],[32,-42,.69,90]])+
 path('cf8649','M-3-23Q-6-40-21-46Q-10-44-5-37L-9-48Q-3-43-2-33ZM5-28Q9-40 18-42Q10-37 5-28')+
 ground+stamps('fruit',[[27,-1,.59,32]]),'')

// Painted folds and spears of silver-green foliage on a crooked olive.
const olive=grad('sage','b4cb78','699b6e','245b51')+mark('silvers',
 path('153f3c','M-29 0L-22-4L-25-7L-15-8Q-11-17-6-13Q-1-19 6-13L17-12L16-9L25-5L20-3L29 4L20 4L17 11L13 7L3 12L0 9L-9 12L-8 8Q-18 13-23 7L-19 4Z')+
 path('@sage','M-28 1L-18-3L-27-7L-12-7L-11-11L-6-10L-4-17L2-12L11-16L8-11L25-7L16-6L21-1L14-2L20 4L10 1L4 7L2 3L-8 8L-6 2L-18 6L-14 1Z')+
 path('7fa96e','M-24-5L-13-7L-20-12L-9-9L-8-14L-4-12L4-17L2-12L13-12L8-8L21-6L8-5L13-2L0-5L-11 2L-8-4L-17-1L-14-4Z')+
 path('cbd882','M-19-5L-8-9L-8-16L-5-10L3-14L-2-8L7-9L2-6L-6-7L-11-3L-10-6ZM5-3L16-1L11 0ZM-20 3L-10 1L-19 5Z')+
 path('295749','M-18-3Q-11-4-7 0Q-11-1-18-3M-3 2Q4-7 12-3Q6-3-3 2M3 6Q13-2 20 1ZM-8 6Q-13 6-17 12Z')+
 path('dce3a9','M-22-3Q-17-11-10-5ZM-6-7Q-3-17 1-17Q-1-10-6-7M3-6Q9-11 14-8ZM-11-1Q-8-6-4-6ZM5-1Q16-5 21 0Z')+
 path('273037','M-9 6a2 3 30 1 1 .1.1M4 5a2 3-20 1 0 .1.1M9 8a2 2 30 1 1 .1.1')+path('78819e','M-7 3l1-1v2l-1 1ZM2 1l1 1-2 2ZM10 5h1v1h-1Z'))+
 tree('olive',stamps('silvers',[[2,-76,1.28,-9],[-19,-59,1.04,7],[25,-58,.93,-7]])+
 path('4e3630','M-21 1Q-9-7-9-16C-19-32 1-34-16-44Q-35-47-34-72Q-29-48-16-54L-15-64L-11-53L2-46Q-16-70-7-83Q-10-72 2-63L9-76L6-56Q18-57 23-68L18-54Q29-55 39-70Q36-51 19-47C-15-21 28-6 5-5L21 2L2 0L-4 4L-6 0Z')+
 path('936340','M-16-1Q-5-7-9-20C-10-30 18-47-1-59L-5-68Q3-60 5-52L28-56C-11-35 15-21 9-14Q-1-28-4-14L5-1L-5-7Z')+
 path('d69652','M-8-3C-3-18-16-17 1-33Q-7-18-3-11ZM-22-47L-31-55L-16-50L-4-42Z')+
 path('d8a26a','M-7-4Q-1-9-6-14Q-1-14 0-6ZM0-15C12-31-10-27 17-49Q3-33 7-25Q9-21 0-15M-1-42L-16-49Q-3-48 1-45Z')+
 path('5c3930','M-8-13C-9-24-2-26 4-32Q-5-20-8-13M-4-5Q2-9-4-15Q8-10 3-4Z')+
 stamps('silvers',[[-30,-56,.75,-3],[-21,-77,1.03,-11],[28,-60,.86,7],[25,-83,.84,15],[0,-94,1.03,-7],[-4,-67,.83,2]]),stones)

// Spreading, fan-like leaves and hanging aubergine fruit.
const fig=grad('figLeaf','bdca54','70a337','2c6937')+grad('plum','ec9e94','98426d','49234e')+
 mark('fan',path('144132','M0 0Q-6 2-12-3L-9-7Q-17-11-12-17L-5-14Q-7-21 0-26Q6-21 6-15Q15-20 16-15L9-8L13-7Q10 1 0 0')+
 path('@figLeaf','M-2-1L-12-7L-7-8Q-17-12-12-17L-4-14Q-5-22 0-26L5-14L15-18L8-8L12-8L5-3L5-7Z')+
 path('d7db67','M0-5L-11-14L-1-8L0-24L1-9L12-15L1-7L0 0ZM-1-12L-5-17L0-14L4-19L1-12ZM-3-6L-9-6L-5-5Z'))+
 mark('fig',path('4a2339','M-1 -1C-2 6-10 9-5 15Q0 20 5 15C10 10 1 7 1 0Z')+
 path('@plum','M0 1C-2 7-8 10-4 14Q0 18 4 14C8 10 1 7 0 1')+
 path('ffd29c','M-1 6Q-4 11-3 14Q-6 12-1 6M-1 1V-3H1V2Z'))+
 tree('fig',path('214a2b','M-38-53Q-55-93-30-94Q-21-116 6-107Q38-110 41-72L28-43L10-53L-11-50Z')+
 root+path('5f3727','M-5-15Q-11-28-33-41L-39-60L-27-44L-18-41L-25-70L-13-44L-8-47L-13-81L0-52L14-79L11-49L29-66L41-80L35-54L24-49L3-18L-1-31L8-37L-3-36Z')+
 path('b06835','M-3-20Q-12-37-25-38L-29-46L-16-40L-17-51L-10-37L-3-33ZM6-24L19-45L28-55L21-41ZM1-15L5-21L4-6Z')+
 stamps('fan',Array.from({length:22},(_,i)=>[Math.round(31*Math.cos(i*1.47)),Math.round(-75+23*Math.sin(i*1.47)),.72+(i%4)/13,i*43-120]))+
 stamps('fan',[[-13,-70,.93,-37],[-9,-58,1.05,-105],[7,-56,.92,15],[12,-58,.98,106],[14,-75,1,33],[-2,-86,1.21,0],[-22,-78,.74,-15]])+
 stamps('fig',[[-32,-47,.68,12],[-26,-54,.8,-4],[-8,-73,.65,-6],[30,-59,.84,2],[11,-45,.91,-13],[20,-82,.69,10]]))

function sprays(id,palette){
 const [dark,body,light,sun]=palette
 return grad(id+'Wash',light,body,dark)+mark(id,
  path(dark,'M-22-3Q-24-11-15-12Q-10-19-4-16Q5-21 12-12Q20-12 19-5Q26 2 16 9Q11 16 6 12Q-1 20-9 12Q-19 16-19 7Q-26 6-22-3')+
  path('@'+id+'Wash','M-21-2Q-24-7-18-10Q-16-16-8-14Q-7-20 0-18Q6-20 9-14Q18-17 17-8Q24-5 18 2Q14 9 9 6Q7 10 2 7Q-5 16-11 6Q-18 9-17 3Z')+
  path(light,'M-20 0Q-24-5-17-10Q-14-16-8-12Q-8-19-1-17Q1-21 7-14Q14-15 16-9L12-10Q10-5 4-9Q-1-2-5-6Q-11-1-15-4ZM-9 2Q-3-2 0 1L-5 4ZM10-1Q17-4 16 1L13 3Z')+
  path(sun,'M-19-7Q-18-12-12-10L-15-6ZM-10-9Q-7-16-4-12L-7-9ZM-2-13Q-1-20 5-15L4-13ZM6-11Q12-15 14-11ZM-13 1L-9-1L-11 2ZM0-3Q4-7 7-4L4-2Z')+
  path(body,'M-19 5Q-16 10-10 7L-14 11ZM1 11L8 7L7 11ZM12 7L18 3L15 9ZM-14-3L-8-5L-10-2ZM1 0L7 2L4 4Z'))
}
const gold=sprays('autumn',['893528','c94818','f58a1c','ffda50'])+
 tree('gold',stamps('autumn',[[18,-67,1.33],[-19,-68,1.38],[-3,-86,1.23]])+
 root+path('77351d','M-2-22L-18-40L-31-44L-37-55L-26-48L-19-48L-16-62L-12-44L-1-36L1-64L7-46L24-74L15-47L32-56L23-43L8-35L1-17Z')+
 path('bd6937','M-4-23L-9-40L-22-49L-11-45L-7-52L0-36L10-44L7-35L-1-31Z')+
 stamps('autumn',[[-27,-54,.97,4],[24,-53,.81,13],[5,-60,.94],[-18,-81,.87],[15,-85,1.1],[-3,-103,.89]]),grass+path('e57815','M-29 3L-23 0L-19 1L-25 4ZM10-6L14-3L10-2L8-4ZM22 3L31-1L26 4Z'))
const blossom=sprays('petals',['943f49','ce5564','fa9090','ffddbb'])+
 mark('bloom',path('fff1cb','M-1-6C-2-13 5-13 4-6C10-11 12-3 5-3C11 1 4 5 2-1C0 6-6 2-2-2C-9-2-8-9-1-6')+path('f9bd42','M1-6a2.3 2.3 0 1 0 .1.1'))+
 tree('blossom',stamps('petals',[[7,-71,1.21],[-20,-61,1.27],[31,-78,.94]])+
 path('5c3130','M-10 3Q0-4-7-20Q-21-38-27-42L-32-67L-24-45L-8-34L-12-51L-23-70L-5-54L-6-74L6-45L17-58L14-79L21-74L25-85L23-63L43-79L34-62L17-51L5-34L-1-32L6-6L14 1Z')+
 path('b65b36','M-5-1L-1-9L-10-27L-24-43L-3-26L3-3ZM0-36L0-43L17-56Z')+
 stamps('petals',[[-32,-47,.76,9],[-26,-72,.99],[-9,-91,1.14],[12,-86,.84],[29,-88,1.05],[35,-62,.75],[3,-64,.71]])+
 stamps('bloom',[[-32,-48,.9],[-21,-71,.84],[-29,-74,.6],[25,-68,.82],[10,-90,.83],[35,-86,.74],[1,-63,.66],[14,-72,.63],[-12,-87,.85],[-4,-96,.66],[-22,2,.4],[27,4,.55]]))

const palm=grad('palmShade','a6bf47','5e9541','1e6036')+mark('frond',path('184b36','M0 0C14-26 42-21 54 12L43 5L41-4L39 3L31-1L28-9L28-2L21-4L19-10L17-4L12-5L8-3Z')+
 path('@palmShade','M0 0C10-27 39-29 53 8L43-4L40-4L35-14L35-7L24-11L19-15L18-10L9-7L8-3Z')+
 path('bed463','M4-6Q20-30 44-7Q24-24 4-6')+
 path('3e7339','M16-15L14-5L17-7ZM22-16L24-6L26-7ZM31-14L34-6L34-11ZM38-10L43-2L42-6Z')+
 path('d7e876','M6-6L14-15L11-8ZM18-13L24-17L21-14L20-10ZM30-14L38-10L33-11Z'))+
 tree('palm',path('7a3921','M-10 3Q-22-44 0-94L9-82Q-9-38 8 2Z')+
 path('d7813e','M-10 1Q-22-46 1-94L-3-50L-6-37L-5-2Z')+
 path('93411b','M-11-10L-17-21L-5-15L2-20L-2-12ZM-14-28L-19-38L-10-33L-4-38L-3-29ZM-13-49L-14-60L-8-52L0-54L-3-48ZM-11-67L-11-78L-6-70L2-73L0-63Z')+
 stamps('frond',[[2,-87,.69,-49],[3,-89,-.69,37,.65],[1,-86,.94,-9],[3,-86,-.98,2,.93],[4,-89,.87,23],[1,-89,-.91,-32,.9],[0,-86,.7,68]])+
 path('b56719','M-5-83Q-16-65-6-63Q4-67-5-83M7-83Q5-65 14-67Q21-72 7-83')+path('f1be44','M-7-78L-6-68L-10-71ZM10-77L12-69L15-75Z'))
const pine=grad('fir','77a03f','307656','185340')+mark('bough',path('123f37','M-3-27Q-9-7-36-3L-29 1L-40 8L-24 7L-26 11L-8 9L-13 15L5 14L13 9L22 12L21 8L40 10L29 2L36 0L22-6L24-9L6-16L1-31Z')+
 path('@fir','M0-24L-14-5L-29-1L-23 2L-33 5L-13 3L-15 8L-3 3L4 8L14 4L30 7L22-1L27 0L9-6Z')+
 path('84aa4a','M-3-21L-15-9L-16-6L-30-2L-22 0L-24 3L-11-2L-11 2L-3-6L-4-2L4-9L6-4L13-6Z')+
 path('3d8755','M-25 3L-12 0L-13 2L-4-1L-7 3L-11 5L-12 3ZM3 2L14-3L13 0L22 3L14 2L15 4ZM7 5L19 7L12 9ZM-5 7L0 5L4 9Z')+
 path('abd255','M4-5L6-8L14-4L9-5L10-3ZM-25 4L-17 1L-21 4ZM-7 3L-5-1L-2-4L-5 3Z')+
 path('cfdb73','M-26 -3L-14 -9L-15 -6L-9 -8L-16 -3L-15 -5ZM-5 -18L-2 -26L0 -16L-3 -19L-7 -12ZM0 -10L7 -9L3 -7Z'))+
 tree('pine',root+stamps('bough',[[0,-34,1.15],[2,-54,.93],[0,-72,.78],[2,-87,.64],[0,-102,.4,0,.7]]),grass)
const cypress=grad('needle','578d49','23674b','164436')+`<g id="land-cypress"><ellipse cx="13" rx="24" ry="4" fill="#43371f" opacity=".26"/>`+
 path('6d3721','M-3 0L-4-25L4-26L3 0Z')+
 path('113d34','M1-155Q6-145 8-123L7-119L11-102L14-99L13-93L18-72L16-69Q29-11 1-10Q-23-7-18-60L-19-64L-13-96L-10-99L-10-104Z')+
 path('@needle','M0-151Q0-114 8-101L5-103L11-84L8-87L14-56L10-58L10-36L7-42Q10-19 1-13L-9-15Q-19-23-17-53L-15-58L-17-64Q-13-105 0-151')+
 path('54863c','M-4-130L-1-122L-1-110L3-104L-4-111Q-4-91 4-81L-2-86L2-68L-8-79L-6-67L-1-59L-5-60L-5-53L-10-58L-6-39L-9-41L-6-19Q-20-32-14-68L-10-80L-11-86L-6-98L-9-100Z')+
 path('94af54','M-11-87L-7-94L-5-83L-8-87L-8-75ZM-14-64L-11-72L-9-61L-12-64ZM-14-49L-9-43L-11-34Z')+
 path('103d38','M6-104Q16-81 4-70L9-86L3-80ZM17-65Q23-44 9-32L14-48L6-40ZM4-58Q7-45-4-36ZM-12-40Q-7-25 3-20L-4-19Z')+
 path('7da54c','M-6-116L-3-132L-3-122L1-116ZM-9-74L-6-84L-4-73L-1-71L-4-68ZM-1-61L2-69L2-61L0-53ZM-12-33L-8-26L-5-23L-11-25Z')+
 path('b3c65c','M-4-103L-1-97L-1-88ZM-15-56L-11-51L-13-50ZM-8-53L-3-47L-7-49Z')+grass+'</g>'

export const treeDefs=citrusDefs+citrus+olive+gold+fig+palm+pine+blossom+cypress

// Share a self-contained vector image per species in the interactive view.
// This avoids creating a separate shadow tree for every leaf of every tree.
const species={fruit:citrusDefs+citrus,olive,gold,fig,palm,pine,blossom,cypress}
// The marker for the most recent planting uses the top of the image.
// Match each crown with a one-unit margin for antialiasing.
const heights={fruit:126,olive:117,gold:121,fig:125,palm:126,pine:125,blossom:114,cypress:156}
export const treeImages=Object.entries(species).map(([name,art])=>
 sceneryImage('land-'+name,art,-60,-heights[name],140,heights[name]+12)
).join('')
