import {vineyardDetails} from './vineyard-details.js'
// John 15 vineyard. A shared set of hand-drawn leaves, fruit and timber
// keeps the close view detailed without hundreds of duplicate paths.
const each=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('')
const stamp=(name,x,y,scale=1,angle=0)=>`<use href="#vine-${name}" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"/>`
const leaf=(i,x,y,s,r)=>stamp('leaf'+i,x,y,s,r)
// Rounded lobes, serrated margins and radiating veins distinguish a grape leaf.
const blade='M0 2C-3-4-9-4-12-2L-10 0Q-14-1-15 3L-13 3Q-16 5-15 8L-10 7Q-14 9-12 13L-10 12Q-11 15-7 17L-6 15L-4 17L-3 13Q-4 18-1 20L-1 19L2 24L4 19L5 20Q7 16 5 13L9 16L10 14L12 14Q14 9 10 8L15 8L14 6L16 5L12 2L14 1Q13-3 8-2L9-4Q4-4 0 2Z'
const leafDefs=[
 ['174931','33703c','65953d','bbd673'],
 ['265028','699932','a6bf40','edec91'],
 ['335828','8daa3d','c3cb40','fff0a1'],
 ['713820','c57726','f2a82f','ffdd7d']
].map(([dark,base,sun,edge],i)=>`
 <linearGradient id="vine-lamina${i}" x1=".2" x2=".85" y2=".95">
  <stop stop-color="#${sun}"/><stop offset=".5" stop-color="#${base}"/><stop offset="1" stop-color="#${dark}"/>
 </linearGradient>
 <g id="vine-leaf${i}">
 <path fill="url(#vine-lamina${i})" stroke="#${dark}" stroke-width="1.2" d="${blade}"/>
 <path fill="#${sun}" opacity=".8" d="M0 3Q-3 5-12 5L-6 4L-10 2L-3 3L-7-1Q-3-1 0 3M0 4L1 13L-2 16L-2 11L-6 14L-4 9L-11 11Z"/>
 <path fill="#${dark}" opacity=".4" d="M1 3L10 1L7 3L13 6L6 5L9 10Z"/>
 <path stroke="#${edge}" stroke-width=".7" fill="none" d="M-2-2Q2 6 2 20M0 3Q-5 6-12 4M0 3L12 4M0 4L-8 13M1 5L10 12M1 10L-1 14M1 12L4 15M-6 10L-10 10M-10-2Q-5-4-3-1"/>
</g>`).join('')

const berryDefs=[
 ['fbd7ee','c479c4','793879','41204d'],
 ['f4dfff','ae83d0','653a98','341d55'],
 ['ffebb3','f1c85b','b6832d','77492c']
].map(([glint,light,mid,shade],i)=>`
 <radialGradient id="vine-bloom${i}" cx=".32" cy=".27" r=".71">
 <stop stop-color="#${glint}"/><stop offset=".22" stop-color="#${light}"/>
 <stop offset=".58" stop-color="#${mid}"/><stop offset="1" stop-color="#${shade}"/></radialGradient>
 <ellipse id="vine-berry${i}" rx="4.3" ry="4.7" fill="url(#vine-bloom${i})" stroke="#${shade}" stroke-width=".62"/>
 <g id="vine-bunch${i}">
 <path d="M3-12Q-7-8 1 3L-7 6M0 1L7 5" stroke="#63401c" stroke-width="2.3" fill="none"/>
 ${[[0,23,.91],[-4,18,.96],[4,17,.93],[7,10,1],[-8,10,1],[-2,11,1.13],[0,15,1],[4,9,1],[-6,4,.95],[7,4,1.01],[0,3,1.11],[-3,9,1]].map(([x,y,s],k)=>stamp('berry'+(i===1&&k%4===2?0:i),x,y,s,k%3*14-14)).join('')}
 <path fill="#fff5dc" opacity=".75" d="M-9 3q1-3 3-2l-2 2ZM-3 1q1-3 3-2l-2 2ZM-6 8q1-3 3-2l-2 2ZM4 3q1-3 3-2l-2 2ZM-7 17q1-3 3-2l-2 2Z"/>
 </g>`).join('')

const stock=`<g id="vine-stock" stroke-linejoin="round">
 <ellipse rx="12" ry="2.6" fill="#52291b" opacity=".6"/>
 <path d="M-8 1Q2-6 2-11C3-20-6-24-5-35Q-5-38-13-46L-8-47L-3-42Q-3-51-14-56L-10-59Q3-55 2-39Q13-44 20-62L24-61Q18-41 4-35C0-25 17-17 7-6L13 0L5-2L1 1L1-2Z" stroke="#533118" stroke-width="1.25" fill="#975029"/>
 <path d="M4-2Q13-12 5-21Q-3-31 2-37L4-38Q1-31 8-22Q16-14 4-2M-5-37Q0-33-1-27L-3-30Z" fill="#66341c"/>
 <path d="M-4-1Q8-12 1-22T-1-40M3-4Q6-8 6-14M4-38Q13-43 15-49" stroke="#e09341" stroke-width="1.2" fill="none"/>
 <path d="M2-25Q-4-36-10-30T-17-25" fill="none" stroke="#4e712b" stroke-width="1.4"/>
 ${leaf(0,-13,-27,.37,65)}${leaf(1,-10,-29,.36,23)}
 <path d="M-2-19L9-22M-1-17L9-20" stroke="#66351c" stroke-width="2"/>
 <path d="M-2-20L9-23M-1-18L9-21" stroke="#f9c581" stroke-width="1.4"/>
 </g>`

const definitions=`<defs>
 ${leafDefs}${berryDefs}${stock}
 <linearGradient id="vine-soil" x2=".2" y2="1">
  <stop stop-color="#dba052"/><stop offset=".55" stop-color="#eeb96b"/><stop offset="1" stop-color="#b97639"/>
 </linearGradient>
 <linearGradient id="vine-wood">
  <stop stop-color="#a96030"/><stop offset=".34" stop-color="#ecaf63"/><stop offset=".6" stop-color="#c27b45"/><stop offset="1" stop-color="#824221"/>
 </linearGradient>
 <linearGradient id="vine-pot">
  <stop stop-color="#c55526"/><stop offset=".26" stop-color="#ffad5c"/><stop offset=".64" stop-color="#d36029"/><stop offset="1" stop-color="#90371f"/>
 </linearGradient>
 <g id="vine-post" stroke-linejoin="round">
 <path d="M-5 0L-5.6-81L2-83L6-80V-2L3 1Z" fill="#ae6430" stroke="#543322" stroke-width="1.7"/>
 <path d="M-4-79L2-78V0L-4-1Z" fill="url(#vine-wood)"/>
 <path d="M2-78L6-80V-1L2 0Z" fill="#673918"/>
 <path d="M-5-81L2-83L6-80L1-78Z" fill="#ffda89"/>
 <path d="M-3-77L-2-58M-2-34L-2-15M0-30Q-3-21 0-16L0-4" fill="none" stroke="#8c421f" stroke-width=".83"/>
 <path d="M-4-76L-4-69M-3-33V-16" fill="none" stroke="#ffda88" stroke-width="1.3"/>
 <path d="M-6-53L6-54M-6-50L6-51M-6-47L6-48" stroke="#633116" stroke-width="3.2"/>
 <path d="M-6-53L6-54M-6-50L6-51M-6-47L6-48" stroke="#eda751" stroke-width="1.65"/>
 <circle cx="-.5" cy="-70" r="1.95" fill="#5f3928"/><circle cx="-1" cy="-70.65" r=".78" fill="#f4d58c"/>
 </g>
 <g id="vine-flower">
 ${each(5,k=>`<ellipse cx="0" cy="-2" rx="1.4" ry="2.4" transform="rotate(${k*72})" fill="#fff6c9"/>`)}
 <circle r="1.45" fill="#ffa50f"/></g>
 <g id="vine-herbs">
 <path fill="#31653a" d="M-15 0L-24-13-13-9-13-15-6-10-4-21 2-12 7-24 8-7 17-18 14-6 24-6 13 1Z"/>
 <path fill="#78a634" d="M-17-3L-24-7-12-6-12-12-6-7-4-15 1-6 6-12 3-5 12-9 7-3 16-3 9 0-9 0Z"/>
 ${stamp('flower',-14,-12,.92)}${stamp('flower',-3,-5,.74)}${stamp('flower',6,-17,.84)}${stamp('flower',14,-7,.65)}
 </g>
 <g id="vine-lavender">
 ${each(8,i=>`<g transform="translate(${(i%4)*2} 0) rotate(${i*8-28})">
 <path d="M0 0V-24" stroke="#526d34" stroke-width="1.4"/>
 <path d="M0-5Q-6-7-3-13Q0-12 0-5M0-12Q5-17 2-19L0-12" fill="#628b42"/>
 <g transform="translate(0 ${-19-(i*5)%9})">
 <path d="M0 3V-9" stroke="#605330" stroke-width="1.3"/>
 <path d="M0 1Q-3 0-2-4L0-3Q-2-6 0-11Q2-9 1-6L2-7L1-3L2-4Q3 0 0 1Z" fill="#823f87" stroke="#5a3279" stroke-width=".7"/>
 <path d="M-2-4L0-2M1-6L0-5M0-10L-1-8" stroke="#de9fe6" stroke-width="1.7"/>
 </g></g>`)}
 </g>
 <g id="vine-urn" stroke-linejoin="round">
 <path d="M-8-39H8L7-32Q25-24 9-1Q-1 2-9-1Q-25-24-7-32Z" fill="url(#vine-pot)" stroke="#743721" stroke-width="1.45"/>
 <ellipse cy="-38" rx="10" ry="3.1" fill="#72331d" stroke="#ffac58" stroke-width="2"/>
 <path d="M-7-32Q-24-31-13-16M7-32Q24-31 13-16" stroke="#813a21" stroke-width="4" fill="none"/>
 <path d="M-8-33Q-24-31-14-19M7-33Q22-32 16-23" stroke="#f59147" stroke-width="2" fill="none"/>
 <path d="M-13-24Q0-18 13-24M-14-18Q0-12 14-18" fill="none" stroke="#ffcf82" stroke-width="1.3"/>
 <path d="M-11-21L-7-17L-4-20L0-16L3-20L7-17L10-21" stroke="#ffcf82" stroke-width="1.2" fill="none"/>
 </g>
</defs>`

export function vines(n,upgraded=false,flags=new Set()){
 return `<g data-vineyard="">${definitions}${ground}${vineyardDetails(n,flags,true)}${n<12?backRow+frontRows:wings}${border}${props}${n<12?spade:''}${upgraded?harvestCart:''}</g>`
}

// A planted bed, hand-joined timber rail and a gnarled pair of vines. Offset
// the bunches and change the leaf silhouettes as each row turns toward the sun.
function trellis(x,y,width,slope,size,seed){
 const run=width/size
 const count=Math.round(run/16)
 const shaded=each(count+1,i=>leaf(0,Math.round(run*i/count),-62+(seed+i*7)%9,.96+(i%3)*.18,i%2===0?-23:24))
 const bunches=seed===0?[[14,-47,1,8,0],[46,-42,1.15,-5,1],[71,-49,.86,5,1]]:null
 const fruit=bunches?bunches.map(([x,y,s,r,b])=>stamp('bunch'+b,x,y,s,r)).join(''):
  each(Math.floor(run/34),i=>stamp('bunch'+((i+seed)%5===4?2:(seed+i)%2),19+i*34,-49+(i*7+seed*5)%10, .89+(i+seed)%3*.09,(i%2?11:-9)))
 const tinted=each(count+1,i=>leaf([2,1,0,1,2,1,3,1,2,1][(i+seed)%10],Math.round(run*i/count),-70+(seed*3+i*7)%13,.88+(i%3)*.14, -50+(seed*17+i*37)%108))
 const crowns=each(count,i=>leaf((seed+i)%3,Math.round(run*(i+.4)/count),-66+(i*7+seed)%9,.74+(i%2)*.16,100+(i*47+seed*29)%169))
 const tendril='M-5-59Q-20-55-15-44C-8-36-22-33-21-41Q-20-46-17-41M37-69Q50-98 61-78C67-65 48-72 55-79Q58-82 58-77'
 return `<g transform="translate(${x} ${y}) skewY(${slope}) scale(${size})">
 <path d="M-6 0Q0-9 10-10H${run+10}l25 13-6 5-14 2-9 4H20Z" fill="#704523" opacity=".34"/>
 <path d="M-6 2L3-8H${run}l6 5-3 5L${run-12} 5L5 6Z" fill="#99562d"/>
 <path d="M-6 3Q${run/3} 10 ${run} 4" fill="none" stroke="#f6c376" stroke-width="1.5"/>
 ${each(Math.floor(run/8),i=>`<ellipse cx="${i*8+2}" cy="${3-i%4*2}" rx="${1.5+i%3}" ry="1" fill="${['#6b361c','#be7533','#dc9c4d'][i%3]}"/>`)}
 <path d="M0-44H${run}M0-21H${run}" stroke="#61391c" stroke-width="1.8" fill="none"/>
 <path d="M0-45H${run}M0-22H${run}" stroke="#ffe0a6" stroke-width=".8" fill="none"/>
 ${each(Math.floor(run/60),i=>stamp('stock',30+i*63,0))}
 <rect x="-10" y="-71" width="${run+20}" height="11" rx="2" fill="url(#vine-wood)" stroke="#61361c" stroke-width="1.3"/>
 <path d="M-9-70H${run+8}" stroke="#ffd384" stroke-width="2"/>
 ${stamp('post',0,0)}${stamp('post',Math.round(run),0)}
 <path d="M-4-65Q${run/2}-80 ${run+4}-55" fill="none" stroke="#365723" stroke-width="18"/>
 ${shaded}${fruit}${crowns}${tinted}
 <path d="${tendril}" stroke="#506826" stroke-width="1.6" fill="none"/>
 <path d="M${run-24}-48q21 3 9 15q-9 9 0 11q6-2 0-5" stroke="#405827" stroke-width="1.55" fill="none"/>
 ${stamp('herbs',-3,0,.52)}${stamp('herbs',Math.round(run)-3,-1,.43)}
 </g>`
}
const backRow=trellis(1044,664,147,-6,.81,3)
const frontRows=trellis(1158,726,55,-7,.77,7)+trellis(996,749,92,-5,1.08,0)
const wings=trellis(987,716,78,-9,.62,4)+trellis(1158,715,57,-6,.59,5)

function wall(x,y,slope){
 const stone=(dx,dy,w,color)=>`<g transform="translate(${dx} ${dy})">
 <path d="M0 0l2-8 ${w-6}-1 4 3-1 7-${w-5} 1Z" fill="${color}" stroke="#85492a" stroke-width="1"/>
 <path d="M1-3L3-7H${w-3}" stroke="#ffecb7" stroke-width="1.8" fill="none"/>
 <path d="M4-1H${w-3}" stroke="#ae683f" stroke-width="1.5"/>
 </g>`
 return `<g transform="translate(${x} ${y}) skewY(${slope})">
 <path d="M2 0l12-11 92 3 16 10-11 4H11Z" fill="#855524" opacity=".38"/>
 <path d="M0 0v-18h106V0Z" fill="#854620"/>
 ${[0,22,50,77].map((dx,i)=>stone(dx,-1,[22,28,27,29][i],['#df9e62','#e9b978','#e0a063','#d69a65'][i])).join('')}
 ${[0,14,39,57,84].map((dx,i)=>stone(dx,-11,[14,25,18,27,22][i],['#f7ca89','#d19666','#efb273','#d7965b','#ecb775'][i])).join('')}
 <path d="M-3-20l9-7h105l-6 8-107 1Z" fill="#ffdb93" stroke="#ba7744" stroke-width="1"/>
 <path d="M-2-19h107" stroke="#fff3bf" stroke-width="2"/>
 <path d="M21-19l7-8m25 8l7-8m16 8l7-8" stroke="#bb834e" stroke-width="1.3"/>
 </g>`
}

const ground=`<path d="M968 729Q1011 658 1032 601Q1194 579 1215 613Q1231 642 1232 749L1133 777Q1060 801 979 778Z" fill="#8b9737" opacity=".57"/>
 <path d="M986 748Q1004 662 1022 636C1041 603 1105 633 1152 614Q1199 601 1210 620Q1231 650 1227 724Q1224 744 1200 747L1107 775L1001 773Z" fill="url(#vine-soil)"/>
 <path d="M1002 716Q1014 662 1093 672L1207 651Q1138 685 1149 733L1020 747Z" fill="#eec36c"/>
 <path d="M1157 625Q1183 614 1204 622M1174 628Q1190 622 1201 625M1018 714Q1035 682 1063 684" stroke="#f8d480" stroke-width="2.4" fill="none"/>
 <path d="M1017 737Q1029 690 1068 693M1170 739Q1203 735 1217 722" stroke="#cd793a" stroke-width="2" opacity=".52" fill="none"/>
 ${stamp('herbs',1194,619,.53)}
 ${stamp('herbs',1135,620,.58)}
 ${stamp('lavender',1170,620,.48)}
 <path d="M1097 641Q1146 668 1100 717C1076 758 1140 805 1121 834L1174 846C1184 820 1104 786 1130 729Q1170 663 1103 638Z" fill="#efb764"/>
 <path d="M1104 649Q1148 669 1108 719C1085 769 1155 807 1127 836L1161 844C1174 821 1099 774 1123 723Q1161 666 1104 649" fill="#ffd98e"/>
 <g fill="#fff0ab" stroke="#c98e56" stroke-width=".85">
 <path d="M1122 687l5-4 8 1-3 4-9 1ZM1116 708l-2 4 9 2 4-6-6-2ZM1102 732l4-3 7 2-3 5-8 0ZM1098 747l3-4 11-1 6 6-6 3h-10ZM1104 768l9-5 9 1 3 6-2 4h-14ZM1112 786l6-5 13 1 5 5-6 5-12-1Z"/>
 </g>
 <path d="M1104 754h6m11-1h3m-9 25h4m-9 4h3m15-6h4m-7-17h6m-25-34h2m14-5h3m-9-23h3m10 3h5" stroke="#c58048" stroke-width="1.5" fill="none"/>
 ${each(30,i=>`<ellipse cx="${1119+((i*31)%27)+Math.round(8*Math.cos(i))}" cy="${799+(i*19)%42}" rx="${1+i%4}" ry=".9" fill="${i%3?'#cb8843':'#fff1b2'}" opacity=".75"/>`)}
 <path fill="#ad662f" d="M1010 691l4-3 6 1-4 3ZM1082 671l7-3 2 3ZM1176 665l2-3 4 3ZM1202 681l6-1 3 3h-10ZM1026 734l6-3 4 3ZM1056 736l4-2 4 3Z"/>
 <path fill="#fff0a7" d="M1012 689l3-2 5 1-4 2ZM1084 669l4-2 2 2ZM1204 680l4-1 3 2ZM1028 732l5-2 1 2Z"/>
 ${stamp('lavender',1042,632,.7)}${stamp('herbs',1180,615,.81)}
 ${stamp('lavender',1211,656,.94)}
 ${stamp('herbs',1226,668,.6)}
 ${stamp('herbs',1207,676,.86)}
 ${stamp('herbs',1068,667,.7)}
 ${stamp('herbs',1006,721,.85)}
 ${stamp('lavender',988,740,1.11)}`

const props=`<g transform="translate(1068 792)">
 <ellipse cx="7" cy="1" rx="32" ry="5" fill="#73431e" opacity=".43"/>
 <path d="M-21-22C-15-67 19-60 21-22" stroke="#763614" stroke-width="5" fill="none"/>
 <path d="M-21-23C-15-68 19-61 21-23" stroke="#f1b95c" stroke-width="2" fill="none"/>
 <ellipse cy="-23" rx="25" ry="7" fill="#602e16"/>
 ${stamp('bunch1',-6,-37,.75)}${stamp('bunch0',8,-38,.87,10)}
 ${leaf(1,-6,-40,.57,42)}
 <path d="M-24-23Q3-15 24-23L17-2Q0 3-17-2Z" fill="url(#vine-wood)" stroke="#6f3519" stroke-width="1.5"/>
 ${each(7,i=>`<path d="M${i*7-21} -21L${i*5-15}-2" stroke="#964418" stroke-width="1.6"/>`)}
 ${each(4,i=>`<path d="M${-24+i*2} ${-22+i*5}q${24-i*2} 8 ${48-i*4} 0" stroke="#f3b350" fill="none" stroke-width="2.8" stroke-dasharray="5 1"/>`)}
 <path d="M-24-23Q0-15 24-23" fill="none" stroke="#ffd075" stroke-width="2.4"/>
 <path d="M-24 -22L-14 -21L-17 -6L-20 -9L-24 -6L-26 -15Z" fill="#33777a" stroke="#493420" stroke-width="1.2"/>
 <path d="M-24 -13L-17 -12M-24 -10L-18 -9M-21 -20L-22 -14" stroke="#ffdfa0" stroke-width="1.2"/>
 ${stamp('berry1',22,0,.82)}${stamp('berry0',28,-2,.73)}
 </g>
 <ellipse cx="1033" cy="790" rx="19" ry="4" fill="#6f4220" opacity=".46"/>
 ${stamp('urn',1027,790,.89)}`
// The arbor grows into the place where the gardener kept the spade.
const spade=`<ellipse cx="1176" cy="795" rx="13" ry="3" fill="#6f4220" opacity=".42"/>
 <path d="M1165 778l-17-47" stroke="#60331e" stroke-width="4.1"/>
 <path d="M1164 777l-17-47" stroke="#f5b962" stroke-width="1.7"/>
 <path d="M1148 731q-12 0-9-11l11-4q7 7-2 15Z" stroke="#7a4024" stroke-width="3" fill="none"/>
 <path d="M1161 770l5-2 2 5 7-2q8 16-5 24q-14-1-16-17l8-3Z" fill="#486364" stroke="#573e29" stroke-width="1.35"/>
 <path d="M1156 779l5-2q2 11 9 16q-10-3-14-14" fill="#d1dabe"/>
 <path d="M1162 783l2 3M1175 776l-1 5M1157 784l2 2" stroke="#698785" stroke-width="1"/>
 <path d="M1164 777l5 12" stroke="#98b1a3" stroke-width="1.45"/>`

const border=`${wall(978,778,-2)}${wall(1150,773,-3)}
 ${stamp('herbs',989,785,.94)}${stamp('lavender',1004,794,1.18)}
 ${stamp('herbs',1009,799,.72)}
 ${stamp('lavender',1186,783,.79)}${stamp('herbs',1197,789,.88)}
 ${stamp('herbs',980,756,.84)}
 ${stamp('herbs',1218,748,1.14)}
 ${stamp('herbs',1113,819,.56)}${stamp('herbs',1170,810,.68)}`


// Attached to the arbor's wooden lintel at twelve verses, in property space.
export function arborCanopy(){
 return `<g transform="translate(-5 -114) skewY(8)">
  <path d="M-65 64Q-50 45-68 29T-61-2Q-51-16 2-1T64 1Q79 16 64 31T62 76" fill="none" stroke="#784021" stroke-width="5"/>
  ${each(11,i=>leaf(0,i*14-71,-7+i%3*4,1.32,30-i*7))}
  ${each(6,i=>stamp('bunch'+(i%3===0?0:1),i*26-65,7+(i*7)%11,.8+(.1*(i%3)),13-i*5))}
  ${each(11,i=>leaf([2,1,2,0,1,0,1,3,2,1,0][i],i*14-69,-13+(i*5)%9,.95+(i%3)*.12, -44+(i*35)%88))}
  ${each(9,i=>leaf([2,1,0,1][i%4],i*17-67,-4+(i*3)%6,.7+(i%3)*.09,100+(i*37)%152))}
  ${leaf(1,-63,21,.9,37)}${leaf(2,-67,23,.8,-36)}${stamp('bunch1',-59,37,.66,8)}
  ${leaf(1,61,22,.78,-53)}${leaf(2,63,34,.72,38)}${stamp('bunch0',70,34,.65,-4)}
  <path d="M-24 1Q-17 12-25 21Q-31 31-24 37Q-16 41-16 33Q-18 28-21 32M26-9Q13-25-2-24Q-11-22-7-16Q-3-12 0-16Q0-19-3-18M54 6Q62 21 51 24T44 33Q49 36 49 30" fill="none" stroke="#405920" stroke-width="1.7"/>
 </g>`
}

// The cart sits across the garden wall, clear of the path and the later arbor.
const harvestCart=`<g data-upgrade="vines" transform="translate(1223 788)" stroke="#593222" stroke-width="1.4">
 <ellipse cx="2" cy="1" rx="38" ry="5" fill="#674524" opacity=".45" stroke="none"/>
 <path d="M-11-17L35-27L48-34L49-30L37-24L-11-13ZM-13-12L33-20L48-27L49-23L34-16L-13-8Z" fill="#df9442"/>
 <path d="M21-18L24-16L21-2H17Z" fill="#975027"/>
 <path d="M-37-33L9-40L28-35L-20-27Z" fill="#713618"/>
 <path d="M-37-33L-20-27L-17-11L-33-17Z" fill="#a75827"/>
 <g stroke="none">
 ${leaf(1,-23,-43,.67,69)}${leaf(1,13,-44,.67,-77)}
 ${stamp('bunch1',-24,-40,.85)}${stamp('bunch2',8,-47,.92)}
 ${stamp('bunch0',-9,-49,.98)}${stamp('bunch1',17,-41,.83)}
 ${stamp('bunch0',2,-39,.87)}
 </g>
 <path d="M-20-27L28-35L24-18L-17-11Z" fill="url(#vine-wood)"/>
 <path d="M-32-27L-20-22L25-29M-31-22L-19-17L24-24" fill="none" stroke="#8d411c"/>
 <path d="M-36-33L-20-27L27-35M-19-21L24-28M-17-16L23-23" fill="none" stroke="#ffd687" stroke-width="1.5"/>
 <path d="M-21-27L-18-12M23-33L20-18" fill="none" stroke="#663621" stroke-width="3"/>
 <g transform="translate(-7 -13)">
  <circle r="13" fill="#703c21"/><circle r="11.2" fill="#ea9840"/><circle r="9" fill="#553120"/>
  <path d="M-9 0H9M0 -9V9M-6-6L6 6M-6 6L6-6" stroke="#cb7f3b" stroke-width="1.7"/>
  <path d="M-10-3Q-7-13 4-10" fill="none" stroke="#ffdb83"/>
  <circle r="4.2" fill="#b5682b"/><circle r="1.9" fill="#ffce63" stroke="none"/>
 </g>
 <g stroke="none">${leaf(0,18,-40,.48,-34)}${leaf(1,-18,-46,.52,63)}</g>
</g>`
