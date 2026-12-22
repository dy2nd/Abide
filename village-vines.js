// John 15 vineyard. A shared set of hand-drawn leaves, fruit and timber
// keeps the close view detailed without hundreds of duplicate paths.
const each=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('')
const stamp=(name,x,y,scale=1,angle=0)=>`<use href="#vine-${name}" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"/>`
const leaf=(i,x,y,s,r)=>stamp('leaf'+i,x,y,s,r)
const leafDefs=[
 ['174931','508136','73953e','c5da66'],
 ['335c26','71992d','9ba839','e4e873'],
 ['25512a','7d9c31','c2b931','ffe782'],
 ['573e23','bd5a1b','e9911e','ffda6e']
].map(([dark,base,sun,edge],i)=>`<g id="vine-leaf${i}">
 <path fill="#${dark}" stroke="#${dark}" stroke-width="1.4" d="M0 1Q-3-3-7-2L-12-1-9 2-14 2-11 6-16 8-11 10-8 10-11 14-7 14-6 19-2 18 1 25 4 19 8 18 7 14 13 15 11 10 16 7 11 6 14 1 8 2 11-2Q4-3 0 1Z"/>
 <path fill="#${base}" d="M0 1L-5-1-10 0-6 3-12 3-9 7-14 8-6 9-9 13-6 12-5 17-2 16 1 23 3 16 7 16 5 12 11 13 8 9 13 7 9 6 11 2 6 3 8 0 4-1Z"/>
 <path fill="#${sun}" d="M0 1L-6-2-11-1-8 1-5 2-12 3-9 5-11 7-3 7-7 12-4 12-4 15 0 19 1 9 3 10 3 5 8 0 4-1Z"/>
 <path stroke="#${edge}" stroke-width=".8" fill="none" d="M0 1L1 18M0 2L-9 5M0 3L8 4M0 6L-5 11M1 9L6 12M-10-1L-5-2L0 1"/>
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

const definitions=`<defs>
 ${leafDefs}${berryDefs}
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
 <path stroke="#77417d" stroke-width="4" d="M0-21V-${27+(i*5)%11}"/>
 <path stroke="#c38acc" stroke-width="2" d="M-1-24V-${29+(i*5)%11}"/></g>`)}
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

export function vines(n){
 return `<g data-vineyard="">${definitions}${ground}${n<12?backRow+frontRows:wings}${border}${props}</g>`
}

// A planted bed, hand-joined timber rail and a gnarled pair of vines. Offset
// the bunches and change the leaf silhouettes as each row turns toward the sun.
function trellis(x,y,width,slope,size,seed){
 const run=width/size
 const count=Math.round(run/16)
 const shaded=each(count+1,i=>leaf(0,Math.round(run*i/count),-62+(seed+i*7)%9,.96+(i%3)*.18,i%2===0?-23:24))
 const fruit=each(Math.floor(run/34),i=>stamp('bunch'+((i+seed)%5===4?2:(seed+i)%2),19+i*34,-49+(i*7+seed*5)%10, .89+(i+seed)%3*.09,(i%2?11:-9)))
 const tinted=each(count+1,i=>leaf([2,1,0,1,2,1,3,1,2,1][(i+seed)%10],Math.round(run*i/count),-70+(seed*3+i*7)%13,.88+(i%3)*.14, -50+(seed*17+i*37)%108))
 const crowns=each(count,i=>leaf((seed+i)%3,Math.round(run*(i+.4)/count),-66+(i*7+seed)%9,.74+(i%2)*.16,100+(i*47+seed*29)%169))
 const tendril='M-5-59Q-20-55-15-44C-8-36-22-33-21-41Q-20-46-17-41M37-69Q50-98 61-78C67-65 48-72 55-79Q58-82 58-77'
 return `<g transform="translate(${x} ${y}) skewY(${slope}) scale(${size})">
 <path d="M-11 2Q3-10 17-8H${run+14}Q${run+72} 0 ${run+18} 11H23Z" fill="#864524" opacity=".42"/>
 <path d="M-7 0l21-12h${run}l-15 14Z" fill="#653a1c" opacity=".5"/>
 <path d="M0-44H${run}M0-21H${run}" stroke="#61391c" stroke-width="1.8" fill="none"/>
 ${each(Math.floor(run/60),i=>`<g transform="translate(${21+i*63} 0)"><path d="M1 0Q13-14 4-25T7-50T-9-62M9-34Q21-41 25-62" fill="none" stroke="#61341d" stroke-width="5.7"/><path d="M0-2Q7-14 3-23T1-41M11-37Q19-42 21-55" fill="none" stroke="#b86a31" stroke-width="1.7"/></g>`)}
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
 <path d="M986 748L1022 636Q1028 620 1102 621L1219 609L1227 744L1107 775L1001 773Z" fill="url(#vine-soil)"/>
 <path d="M1002 716Q1014 662 1093 672L1207 651Q1138 685 1149 733L1020 747Z" fill="#eec36c"/>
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
 ${stamp('urn',1027,790,.89)}
 <ellipse cx="1176" cy="795" rx="13" ry="3" fill="#6f4220" opacity=".42"/>
 <path d="M1165 778l-17-47" stroke="#60331e" stroke-width="4.1"/>
 <path d="M1164 777l-17-47" stroke="#f5b962" stroke-width="1.7"/>
 <path d="M1148 731q-12 0-9-11l11-4q7 7-2 15Z" stroke="#7a4024" stroke-width="3" fill="none"/>
 <path d="M1161 770l5-2 2 5 7-2q8 16-5 24q-14-1-16-17l8-3Z" fill="#486364" stroke="#573e29" stroke-width="1.35"/>
 <path d="M1156 779l5-2q2 11 9 16q-10-3-14-14" fill="#d1dabe"/>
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
