import {sceneryImage} from './village-image.js'
import {stoneRoads,stoneBridges} from './masonry.js'
import {treeDefs,treeImages} from './village-trees.js'
export {vines} from './village-vines.js'
// Deterministic vector landscape. Every path uses the same world coordinates in
// the live map and the two still compositions. No web fonts or linked images.
const repeat=(count,f)=>Array.from({length:count},(_,i)=>f(i)).join('')
const noise=i=>Math.abs(Math.sin(i*86.917+1.51)*3579.1)%1
const use=(what,x,y,s=1)=>`<use href="#land-${what}" transform="translate(${Math.round(x)} ${Math.round(y)}) scale(${+s.toFixed(3)})"/>`
const ramp=(id,...colors)=>`<linearGradient id="land-${id}" x1=".2" x2=".42" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`

const poppy=`<g id="land-poppy"><path d="M0 0q-8-11 0-21q-4 14 5 8l-4 7Z" fill="#365936"/>
<path fill="#bc392b" d="M0-17q-12-1-7-10l6 2q0-6 6-3q8 12-5 11"/><path fill="#ff7848" d="M-8-25q-3-6 6-4l3 5 5-5 3 4-10 5Z"/><circle cy="-22" r="2" fill="#55232d"/></g>`
const flowers=`<g id="land-flowers">
${repeat(9,i=>`<g transform="translate(${i*7} ${~~(noise(i)*6)}) rotate(${~~(noise(i+6)*56)-24}) scale(${.3+noise(i+3)*.62})">${i%3?`<path d="M0 1l-3-8 3 2V-21L2-9L8-13Z" fill="#527c2e"/><path d="M0-20v-6m0 6h6m-6 0v6m0-6h-6" stroke="#fff6c2" stroke-width="6"/><circle cy="-20" r="3" fill="#ffab17"/>`:use('poppy',0,0)}</g>`)}
</g>`
const definitions=`<defs>
${ramp('sky','ec916d','ffcb88','fff1bd','ffe8a0')}
${ramp('green','b6c965','94b551','7ba553','427c59')}
${ramp('cliff','eeb96f','c67c4b','955339')}
${ramp('water','69cdbb','128d93','40b7aa','216b86')}
${ramp('field','e7cf7c','ebc064','d3a751')}
${ramp('wall','ffde98','ce8955')}
<radialGradient id="land-glow"><stop stop-color="#fffadd"/><stop offset="1" stop-color="#ffe89a" stop-opacity="0"/></radialGradient>
<pattern id="land-grass" width="169" height="137" patternUnits="userSpaceOnUse">
${repeat(46,i=>`<path d="M${~~(169*noise(i))} ${~~(137*noise(i+144))}l${3+~~(noise(i+22)*13)} -1" stroke="${i%3?'#ffec99':'#717e32'}" stroke-width="${i%3+1}" opacity=".26"/>`)}
<path fill="#647e3d" opacity=".59" d="M30 78l-9-9 8 4 1-11 4 12 6-6-4 10ZM124 28l-4-7 5 3 5-8-1 9Z"/>
</pattern>
<pattern id="land-rock" width="42" height="20" patternUnits="userSpaceOnUse"><path d="M0 1H42M0 11H42M10 1V11M31 11V21" stroke="#824c34" stroke-width="2" opacity=".32"/><path d="M12 3H33M3 13H17" stroke="#fff3c8" opacity=".7"/></pattern>
${treeDefs}
<g id="land-bush"><path fill="#556933" d="M-35 0Q-38-17-22-17Q-17-36 0-23Q12-29 17-14Q33-20 34 0Z"/><path fill="#8ca13f" d="M-37-7Q-35-21-22-20Q-16-33-1-25L-12-17L-10-11L-24-13ZM3-16L12-23L19-12L10-15Z"/>
<path fill="#c4bc51" d="M-25-17l11-8 5 3-6 5ZM-29-11l6-6 2 3Z"/>
<g fill="#fff1b1"><circle cx="-16" cy="-10" r="3"/><circle cx="-4" cy="-19" r="3"/><circle cx="15" cy="-8" r="3"/></g></g>

${ramp('ocean','52d1c7','27a9b2','147c9e','174f75')}
${ramp('dune','ffe699','e8b867','bc7753')}
${ramp('chalk','a69183','775850','48394c')}
${ramp('parcels','bdcb51','9bb743','56823a')}
${ramp('turf','dbe377','b8ce57','83ac43')}
<pattern id="land-spray" width="186" height="103" patternUnits="userSpaceOnUse">
${repeat(18,i=>`<path d="M${~~(182*noise(i))} ${~~(100*noise(i+500))}q8 3 ${~~(noise(i+11)*17)+9} 0" stroke="white" fill="none" stroke-width="${1+i%3}" opacity=".21"/>`)}
</pattern>
${poppy}
${flowers}
<g id="land-rocks"><ellipse rx="34" ry="7" fill="#334932" opacity=".38"/><path d="M-29 0l-5-11 15-13 16 3 9 18Z" fill="#805e4e"/><path d="M-34-11l15-13 14 3-12 12Z" fill="#f4d294"/><path d="M-34-11l17 2 5 8-17 1Z" fill="#c58e61"/><path fill="#a07554" d="M-2-2l7-10 19 1 5 12-26 1Z"/><path fill="#fed990" d="M-2-2l7-10 19 1-6 4Z"/></g>
<g id="land-yacht">
 <ellipse rx="71" ry="12" opacity=".42" fill="#164459"/>
 <path d="M-69-20Q0-5 72-28L42 0Q-13 9-57-2Z" fill="#854132" stroke="#4f3030" stroke-width="3"/>
 <path d="M-66-18Q1-4 66-25" stroke="#f8bc61" stroke-width="6" fill="none"/>
 <path d="M-5-12V-132" stroke="#754435" stroke-width="5"/>
 <path d="M-9-119Q-78-59-59-30L-10-25Z" fill="currentColor"/><path d="M-9-116L-43-44L-10-25Z" fill="#efd09a"/>
 <path d="M0-114L3-28L54-34Q19-58 0-114Z" fill="#fef8df"/>
 <path d="M-3-132l43 9-44 6Z" fill="#c94727"/><path d="M-77 2q23 9 53 4M35 5l50-8" fill="none" stroke="#cfffee" stroke-width="4"/>
</g>
</defs>`

// One continuous waterline links the mountain spring, lake and harbor.
const coast='M-920 1630Q-667 1709-521 1586Q-325 1481-221 1684C-216 1800 46 1899 238 1784Q398 1708 539 1830C658 1913 374 2208 644 2363S1298 2521 1475 2284C1588 2086 1275 2063 1341 1894Q1440 1773 1587 1954C1728 2136 1968 2207 2160 2009S2447 1844 2567 2010Q2685 2227 2991 2072T3350 1754'
const island=coast+'V218H-920Z'
const stream='M554 265C689 381 271 472 362 653Q442 814 307 975C143 1229 569 1194 460 1418C379 1583 201 1618 250 1829'
const lake='M268 770C-23 770 6 904 124 985S-56 1151 162 1205S352 1070 412 1015S505 753 268 770Z'
const outline=(d,c,w,opacity=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${opacity}"/>`
const water=`<path d="M-910 0H3310V3010H-910Z" fill="url(#land-ocean)"/>
<path d="M-910 1290H3310V3010H-910Z" fill="url(#land-spray)"/>
${outline(coast,'#80e1ca',258,.32)}${outline(coast,'#81e5c6',183,.55)}${outline(coast,'#fcfff1',114,.82)}
<path d="${island}" fill="url(#land-green)" stroke="#fbd38d" stroke-width="102"/>
${outline(coast,'#c28c54',39)}${outline(coast,'#e7bf68',21)}
<path d="${island}" fill="url(#land-green)"/><path d="${island}" fill="url(#land-grass)"/>
${[[lake,32],[stream,90]].map(([path,w])=>outline(path,'#527348',w+34)+outline(path,'#93633d',w+25)+outline(path,'#f7d68d',w+12)+outline(path,'url(#land-water)',w)).join('')}
<path d="${lake}" fill="url(#land-water)"/><path d="${lake}" fill="url(#land-spray)"/>
${outline('M226 1771q-6 82 53 120M342 1138q-22 28-47 34M576 316Q583 362 509 405','white',4,.45)}
${[[260,1004,.62],[-405,2044,1.14],[106,2025,.7],[1700,2339,.77],[2393,2178,.63],[2840,2677,1.36]].map(([x,y,s],i)=>`<g transform="translate(${x} ${y}) scale(${i%2?-s:s} ${s})" color="${['#fff6cc','#ef9746','#92cccd','#fff2b5','#f1cda6','#ffda87'][i]}">${use('yacht',0,0)}</g>`).join('')}`

const sky=`<path d="M-910 0H3310V225H-910Z" fill="url(#land-sky)"/>
<circle cx="1262" cy="144" r="237" fill="url(#land-glow)"/>
<circle cx="1262" cy="144" r="80" fill="#fff9ca"/>
<g fill="#fff1cb" opacity=".82">${repeat(14,i=>`<path transform="translate(${i*317-845} ${44+~~(noise(i)*102)}) scale(${.5+noise(2*i)*.65})" d="M-49 9q70-5 97-16q13-23 40-19q28-48 79-16q12 9 15 22q36-4 40 14l81 7-84 3-106-1-76 6 45-9Z"/>`)}</g>
<path fill="#d17a61" d="M-920 116L-732 6L-501 152L-306 94L-80 175L97 68L264 148L520 82L727 143L878 98L991 142L1030 121L1248 199L1424 129L1480 153L1600 77L1719 137L1910 75L2200 145L2400 62L2590 144L2877 36L3047 143L3200 51L3330 106V225H-920Z"/>
<path fill="#ffc27b" d="M-732 6l-100 107 53-17-11 27 40-38ZM878 98l-23 48-30-6-8 10-85-7ZM1030 121l90 32-25 6-65-18L1012 145ZM1424 129l-11 35-18-7-79 18ZM1600 77l-38 66-13-7-46 4ZM2877 36l-81 113-55-31-136 24Z"/>
<path fill="#894952" d="M-920 98L-520 179L-288 89L-34 199L380 128L575 188L719 149Q907 164 1072 235L1327 212Q1423 189 1512 201Q1660 145 1850 164Q2181 223 2400 148L2818 172L3201 112L3310 144V252L2580 216L1834 228L1445 249L987 261L675 223L261 262L-920 289Z"/>
<path fill="#ea9a4f" d="M-920 200Q-468 110 0 221Q370 151 666 225Q886 166 1120 240Q1373 173 1548 235Q1711 183 1855 202Q2113 122 2400 236Q2715 137 3310 204V228Q2841 178 2220 250Q1916 179 1514 242L1139 269Q942 207 532 236Q288 198 32 258L-920 247Z"/>
${repeat(86,i=>use('cypress',~~(i/5)*247+noise(i)*81-825,240+noise(i+66)*26,.1+noise(i+20)*.37))}
`

const roads=[
 // Main vineyard loop and windmill bend. These align with the walking paths.
 'M777 712Q886 712 936 785T1070 853Q1134 866 1204 833C1333 756 1424 899 1510 842C1580 787 1431 653 1530 498Q1400 574 1290 557C1213 543 1175 529 1130 520Q1020 497 921 568T777 712',
 'M1510 842C1556 932 1630 995 1767 958C1908 922 2111 766 2056 653S1901 532 1873 417Q1738 488 1530 498',
 'M921 568C791 494 681 540 694 428S843 389 920 272',
 'M1873 417Q2005 361 2117 445T2422 519Q2501 406 2752 552T3380 328',
 'M777 712C608 860 511 682 338 672S131 582-12 744S-359 1012-450 786Q-490 622-687 622T-939 643',
 'M699 748Q513 794 611 1042Q648 1134 807 1119T1001 1132Q1164 1190 1220 1035Q1234 881 1150 850',
 'M1001 1132Q1147 1340 1208 1409Q1367 1439 1537 1358Q1659 1319 1770 1225Q1919 1153 2100 1193Q2472 1264 2461 998',
 'M1220 1035Q1380 1258 1628 952',
 'M1767 958Q1885 1016 1770 1225M1987 1010Q2189 1014 2370 969Q2422 969 2461 998C2536 1040 2753 953 2740 841Q2632 638 2422 519',
 'M2100 1193Q1988 1142 1987 1010',
 'M611 1042Q626 1225 428 1283Q201 1328 81 1369T-403 1363C-616 1335-633 1057-450 786',
 'M807 1119Q963 1379 628 1328Q575 1313 555 1212M628 1328Q634 1596 904 1638T1208 1409',
 'M904 1638Q1007 1810 863 2022Q761 2203 903 2412',
 'M1537 1358Q1472 1573 1642 1690Q1883 1804 1920 2050',
 'M1642 1690Q1904 1460 2187 1584T2778 1775L2874 1856Q3112 1900 3360 1565',
 'M2461 998C2693 1101 2440 1418 2778 1775'
]
const lanes=[['#784823',42,.32],['#f3c170',36,1],['#ffe3a2',23,.72]].map(([color,width,opacity])=>
 outline(roads.slice(1).join(' '),color,width,opacity)+outline(roads[0],color,width*1.36,opacity)
).join('')

function bridge(x,y,angle,w){
 return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${w/170} 1)">
 <path d="M-95 41Q0 14 95 41" stroke="#173736" stroke-width="18" fill="none" opacity=".55"/>
 <path d="M-97 42Q0 6 96 42V-31Q0-61-97-31Z" fill="#884b2c" stroke="#704129" stroke-width="4"/>
 ${repeat(15,k=>`<rect x="${k*13-96}" y="${-49+Math.round((k-7)**2*.38)}" width="12" height="66" fill="${['#ba6d3c','#f3bc76','#d78647'][k%3]}"/>`)}
 ${[-34,34].map(h=>`<g transform="translate(0 ${h})"><path d="M-99-25Q0-59 99-25" stroke="#834729" stroke-width="9" fill="none"/><path d="M-99-29Q0-63 99-29" stroke="#f8bf6d" stroke-width="3" fill="none"/>${repeat(5,k=>`<rect x="${k*48-101}" y="${-55+5*(k-2)**2}" width="11" height="40" fill="#905133" stroke="#623a23" stroke-width="2"/>`)}</g>`).join('')}</g>`
}

const dock=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})">
 <path fill="#1c4745" d="M-27 7H45V167H-27Z" opacity=".61"/>
 ${repeat(13,i=>`<rect x="-36" y="${12*i}" width="72" height="12" rx="2" stroke="#814328" stroke-width="1.5" fill="${i%2?'#c98a50':'#f0ac61'}"/>`)}
 ${repeat(8,i=>`<g transform="translate(${i%2?33:-33} ${12+Math.floor(i/2)*44})"><path d="M0 0v-17" stroke="#753e2b" stroke-width="12"/><ellipse rx="6" ry="4" cy="-17" fill="#ffd982"/></g>`)}
 </g>`

// Shared silhouettes keep long views readable without losing leaves, fruit
// and tied sheaves when someone pinches in to explore an individual plot.
const farmDefs=`<defs>
 <g id="farm-vine">
  <path fill="#64391d" d="M-3 1L-1-12L-8-19L0-15L8-21L2-11L3 1Z"/>
  <path fill="#294826" d="M-21-19Q-21-29-13-27L-9-34L-1-31Q8-39 12-29L21-25L19-16L10-13L4-17L-5-11L-11-16L-17-13Z"/>
  <path fill="#769435" d="M-21-22L-16-28L-11-28L-9-34L0-30L6-34L12-29L17-29L22-23L13-20L11-24L5-18L2-24L-7-18L-12-22L-17-18Z"/>
  <path fill="#c2ca56" d="M-19-24L-14-28L-9-27L-9-33L-3-32L-5-26L-12-25L-16-21ZM1-30L7-34L12-28L7-30L3-26Z"/>
  <g fill="#663366" stroke="#462344" stroke-width=".8">
   <circle cx="-10" cy="-10" r="4"/><circle cx="-13" cy="-15" r="4.1"/><circle cx="-7" cy="-15" r="4"/>
   <circle cx="11" cy="-8" r="3.4"/><circle cx="8" cy="-13" r="4"/><circle cx="14" cy="-13" r="4"/>
  </g><path d="M-14-16h1m5 0h1M7-14h1m5 0h1" stroke="#e8b2d5" stroke-width="2.3"/>
 </g>
 <g id="farm-straw"><path d="M0 0v-21M-4 0l-3-15M4 0l3-17" stroke="#9b5c23" stroke-width="2.4"/>
 <path d="M0-12Q-6-15 0-27Q6-16 0-12M-6-7Q-12-10-10-20Q-3-14-6-7M6-9Q5-15 10-22Q12-12 6-9" fill="#ffdf75"/>
 <path fill="#fff1ae" d="M-1-19L0-27L2-21ZM7-16L10-22L10-18ZM-10-15L-10-20L-7-16Z"/></g>
 <g id="farm-harvest">
 <ellipse rx="26" ry="7" cx="5" fill="#503118" opacity=".35"/>
 <path d="M-21 0L-9-23L-15-43L-9-40L-6-52L0-46L7-53L10-42L18-44L10-23L22-1Q2 6-21 0Z" fill="#e1a23e" stroke="#8c4f25" stroke-width="2"/>
 <path d="M-14-2L-6-23L-10-37M-6 0L-2-23L-4-45M4-1L2-23L7-44M13-1L6-23L12-36" fill="none" stroke="#ffdf72" stroke-width="3"/>
 <path d="M-11-24Q0-19 11-24" stroke="#74402a" fill="none" stroke-width="5"/></g></defs>`
function slope(x,y,w,h,angle,kind){
 const grain=kind==='wheat'
 const rows=Math.max(2,Math.round(h/(grain?25:35)))
 const gap=h/rows
 const margin=grain?8:16
 // Perspective is in the ground coordinates. Posts and vines stay upright.
 const lean=angle*.004
 const left=-w*.5,right=w*.5
 const at=(u,v)=>[Math.round(u-v*.18),Math.round(v+lean*u)]
 const pt=(u,v)=>at(u,v).join(' ')
 const edge=`M${pt(left,-h/2)}L${pt(right,-h/2)}L${pt(right,h/2)}L${pt(left,h/2)}Z`
 return `<g transform="translate(${x} ${y})">
 <path d="${edge}" stroke="#738639" stroke-width="10" fill="#a57943"/>
 <path d="${edge}" stroke="#d5ad68" stroke-width="5" fill="${grain?'#c9923e':'#ba814e'}"/>
 ${repeat(rows,r=>{
  const v=(r+.77)*gap-h/2
  const line=`M${pt(left+3,v)}L${pt(right-3,v)}`
  const n=Math.max(2,Math.round((w-2*margin)/(grain?17:34))+1)
  return outline(line,'#5e4026',8,.4)+(grain?'':`
   ${outline(`M${pt(left+3,v-20)}L${pt(right-3,v-20)}`,'#654120',3)}
   ${[left+4,right-4].map(u=>`<path d="M${pt(u,v)}v-32" stroke="#71411f" stroke-width="6"/><path d="M${pt(u-1,v-2)}v-29" stroke="#f5c379" stroke-width="2"/>`).join('')}`)+
   repeat(n,j=>{
    const u=left+margin+(w-2*margin)*j/(n-1)
    return `<use href="#farm-${grain?'straw':'vine'}" transform="translate(${pt(u,v)}) scale(${(.81+noise(j+13*r)*.23).toFixed(2)})"/>`
   })
 })}
 ${grain?`<use href="#farm-harvest" transform="translate(${pt(right-6,h/2+5)}) scale(.85)"/>`:''}
 </g>`
}

const fields=farmDefs+[
 [1060,294,153,48,-12,'grapes'],[1324,314,124,54,-20,'wheat'],
 [1707,685,152,91,-20,'grapes'],[2245,669,224,108,21,'wheat'],
 [86,436,224,128,22,'grapes'],[-146,480,147,91,-12,'wheat'],
 [800,890,170,111,32,'grapes'],[770,1012,112,53,12,'wheat'],
 [849,1450,181,85,10,'wheat'],[1010,1832,135,79,-26,'grapes'],
 [1372,1742,218,107,24,'wheat'],[2223,1333,258,99,-13,'grapes'],
 [2158,1764,260,115,16,'wheat'],[2773,1099,173,129,-23,'grapes']
].map(p=>slope(...p)).join('')

function grove(x,y,rx,ry,k,species,scale=1){
 const points=Array.from({length:Math.ceil(k*.57)},(_,i)=>{
  const r=Math.sqrt((i+.4)/Math.ceil(k*.57)),a=i*2.39996+x*.006
  return [x+rx*r*Math.cos(a),y+ry*r*Math.sin(a),i]
 })
 return points.sort((a,b)=>a[1]-b[1]).map(([u,v,i])=>use(species[i%species.length],u,v,scale*(.63+.49*noise(i+x)))).join('')
}
const conifers=['pine','pine','olive','cypress']
const woods=[
 [-822,370,154,89,18,conifers,1.2],[-552,470,126,74,13,conifers],[-696,780,141,57,15,conifers],
 [-37,270,194,37,19,conifers,.52],[201,564,115,34,9,['gold','fig','olive'],.8],
 [-664,1438,175,90,19,conifers,1.33],[-155,1569,71,39,6,['fig','olive']],
 [338,376,85,36,8,['cypress','olive'],.76],[526,674,49,37,5,['olive','gold'],.76],
 [720,562,51,23,4,['cypress','olive'],.84],[951,413,28,32,3,['cypress','olive'],.7],
 [1236,395,78,45,6,['olive','gold','cypress'],.7],[1591,367,34,23,3,['cypress','cypress','olive'],.7],
 [750,1486,50,23,5,['olive','fig','gold'],.86],[572,1748,107,62,10,['palm','olive'],1.11],
 [990,2245,95,64,10,['palm','fig','blossom'],.92],[674,2283,48,31,6,['palm','olive'],.87],
 [1499,1174,86,36,6,['cypress','olive'],.91],[1598,1259,31,22,3,['gold','fig'],.9],
 [1850,810,85,50,10,['blossom','fig','cypress'],.89],[2250,880,105,39,7,['fig','olive','gold']],
 [2040,484,64,41,7,['olive','cypress'],.8],[2882,383,68,73,12,conifers],
 [3033,1018,260,95,28,conifers,1.1],[3100,1464,137,56,14,conifers],
 [2462,1488,74,54,11,['blossom','pine','fig']],[2181,1903,100,39,7,['palm','fig']],
 [1950,1835,53,33,8,['palm','olive','fig']],[3000,1936,121,43,9,['palm','gold']]
].map(g=>grove(...g)).join('')


// Fixed sites on open ground, one row per practice date. Later expansions
// reveal plantings already earned in that part of the valley.
const plantings=[
 ['fruit',1250,905],['blossom',967,879],
 ['olive',915,494,840,458],
 ['fig',1155,1074,1150,1000],
 ['cypress',1317,492,1338,420],
 ['blossom',1032,1318,1045,1391],
 ['olive',1674,1839,1588,1834,1640,1907],
 ['fig',1765,1387,1690,1423],
 ['cypress',-473,1500,-405,1455],
 ['olive',-228,1012,-259,1081],
 ['cypress',1250,1204,1173,1237],
 ['gold',1186,1662,1117,1706],
 ['fruit',2109,1466,2032,1434],
 ['pine',-394,463,-367,533],
 ['gold',-204,612,-274,569],
 ['fig',876,1391,920,1328],
 ['pine',2369,370,2454,362,2383,443],
 ['olive',2165,1684,2085,1657],
 ['cypress',-825,1341,-844,1269],
 ['gold',2924,1393,2840,1378,2942,1465],
 ['olive',535,565,620,577],
 ['fig',4,1262,-18,1190,-77,1238],
 ['fig',706,2047,670,2114],
 ['cypress',3235,570,3162,609],
 ['cypress',2348,920,2387,854],
 ['olive',559,1097,503,1153],
 ['fig',171,1516,256,1504,109,1567],
 ['olive',471,1649,510,1583],
 ['cypress',-653,1162,-736,1142],
 ['cypress',3069,714,3119,774,3155,713],
 ['olive',1430,1039,1504,1001],
 ['fig',2253,1146,2336,1125],
 ['olive',1907,1276,1966,1330],
 ['cypress',2690,1556,2770,1530],
 ['palm',2379,1841,2447,1795],
 ['gold',673,721,588,709],
 ['palm',2532,1910,2454,1878],
 ['fig',-54,1507,22,1542],
 ['pine',2985,518,2990,444],
 ['pine',-655,1291,-732,1257],
 ['blossom',1563,656,1642,626,1595,725],
 ['fig',-22,905,-98,940],
 ['palm',134,1766,48,1763],
 ['fig',3153,1739,3179,1669,3068,1751],
 ['fig',-90,1028,-81,1102],
 ['fruit',1639,1107,1725,1114,1592,1169],
 ['fruit',-274,860,-360,854],
 ['fig',1321,1894,1299,1966],
 ['blossom',2654,1064,2611,1128,2732,1034],
 ['olive',2524,1356,2448,1321],
 ['olive',1802,571,1718,586],
 ['olive',-98,1712,-38,1659,-62,1779],
 ['cypress',1420,1576,1465,1513],
 ['olive',2805,769,2820,696],
 ['fig',2920,1608,2925,1534,2850,1565],
 ['olive',1638,1580,1620,1508],
 ['olive',1789,1735,1874,1727],
 ['fruit',641,1585,591,1525],
 ['pine',-582,917,-567,844],
 ['olive',3039,1296,3092,1238],
 ['olive',1790,1522,1712,1491,1722,1567],
 ['olive',-421,661,-483,609],
 ['fig',990,1758,1076,1764],
 ['blossom',2670,1277,2754,1262],
 ['olive',2021,1637,1972,1698],
 ['olive',174,371,89,357],
 ['palm',730,1702,698,1771,788,1757],
 ['fig',2104,1133,2186,1112],
 ['fig',2891,1171,2875,1244],
 ['pine',3081,402,3109,472],
 ['olive',1926,357,2011,366],
 ['blossom',-121,1360,-170,1299],
 ['palm',1151,1867,1119,1936],
 ['blossom',2934,857,2853,833,3007,818],
 ['fig',2045,1912,2099,1970],
 ['palm',845,1891,791,1833],
 ['olive',2442,636,2407,704,2485,700],
 ['gold',1923,1514,1941,1442],
 ['olive',2742,1882,2661,1858],
 ['olive',2631,602,2684,660],
 ['fig',1032,2044,979,1986,1115,2024],
 ['fig',2353,1596,2269,1581,2428,1632],
 ['olive',-229,1485,-294,1533],
 ['blossom',2712,1415,2788,1450],
 ['fig',1788,1909,1737,1969],
 ['olive',1534,1701,1527,1775,1485,1640],
 ['olive',3164,1168,3210,1231],
 ['pine',-168,358,-227,412],
 ['olive',-663,1023,-743,1050],
 ['olive',3056,1561,3062,1635,3141,1571],
 ['olive',1272,1561,1292,1633],
 ['fruit',-61,670,1,619],
 ['cypress',333,454,255,485],
 ['cypress',-828,961,-829,887,-833,1035],
 ['fruit',-366,1110,-446,1083,-366,1036],
 ['gold',1094,1560,1140,1498,1038,1504],
 ['cypress',3231,1604,3213,1532],
 ['palm',620,1938,634,1865],
 ['olive',3211,364,3171,429],
 ['olive',2573,1632,2502,1674,2496,1599],
]
const roots=plantings.flatMap(([species,...points],i)=>{
 const group=[]
 for(let j=0;j<points.length;j+=2){
  const x=points[j],y=points[j+1]
  const size=i===0?.8:i===1?.54:.57+.25*noise(x+y)
  group.push({day:i+1,id:x+'_'+y,species,x,y,size})
 }
 return group
}).sort((a,b)=>a.y-b.y)

export function orchard(days,bounds){
 const earned=Math.min(plantings.length,Math.max(0,Math.floor(days)))
 const trees=roots.filter(({day,x,y})=>day<=earned&&(!bounds||(
  x>=bounds.x&&x<=bounds.x+bounds.width&&y>=bounds.y&&y<=bounds.y+bounds.height)))
 return `<g data-orchard="${earned}">${trees.map(({day,id,species,x,y,size})=>
  use(species,x,y,size).replace('<use ',`<use data-tree="${id}" data-day="${day}" `)).join('')}</g>`
}

const gates={
 1:'M1080 459q-6 29 27 57',3:'M1390 761l-16 46',5:'M1452 455q20 41-3 77',
 8:'M810 666l-10 48',16:'M811 339l-51 52',21:'M1646 913l27 54',
 28:'M1698 352l-6 115',35:'M976 1055l27 78',45:'M604 985l8 65',
 60:'M1910 620l140 31',75:'M2188 430l-12 51',100:'M1380 1338l23 70',
 125:'M776 1254l-11 56',150:'M-185 759l49 72',180:'M1314 1078l-10 34',
 215:'M2540 945l4 55',250:'M1910 1145l9 46',300:'M-415 1305l12 58',
 375:'M2078 922l3 79',450:'M1925 1984l-6 64',550:'M2745 485l6 67',
 675:'M920 2370l-17 42',825:'M2900 1800l-26 55',1000:'M-685 579l-2 43'
}
export function plot({x,y,artId},built){
 if(artId===12)return ''
 const side=artId%2?1:-1
 return built?`<ellipse cx="${x}" cy="${y-15}" rx="108" ry="43" fill="#edc477" opacity=".62"/>${outline(gates[artId],'#f6d696',22)}
 ${use('bush',x+96*side,y+4,.71)}${use('flowers',x-69*side-19,y+18,.76)}`:
 `${artId%3===1?slope(x,y-54,145,72,artId%37-15,'grapes'):grove(x,y-38,65,44,2,['fig','olive'],.68)}
 ${use('flowers',x-23,y-3,.65)}`
}
const edge=`${use('fruit',987,690,.89)}${use('bush',966,693,.69)}
 ${use('flowers',944,703,.67)}${use('flowers',1187,806,.5)}
 ${use('rocks',1013,885,.41)}${use('flowers',1042,901,.85)}
 ${use('poppy',1135,916,.8)}${use('bush',1265,660,.69)}
 ${use('bush',954,910,.97)}
 ${use('cypress',1272,673,.7)}
 ${repeat(15,i=>use('poppy',971+noise(i)*42,733+i*4,.28+noise(i+200)*.41))}
 ${repeat(33,i=>`<ellipse cx="${960+~~(noise(i)*285)}" cy="${838+~~(noise(i+62)*38)}" rx="${i%4+1}" ry="1.5" opacity=".35" fill="#ab7741"/>`)}
`
const crossingLane=outline('M2874 1856Q2775 1874 2760 1956T2680 2053','#f3c170',24)+
 use('rocks',2643,2047,.94)+use('bush',2653,2024,.78)
const timber=bridge(372,682,9,153)+bridge(421,1278,-18,200)
const piers=dock(517,986,87)+dock(1925,2050,-4)+dock(2680,2053,-33)

// Sandstone shelves follow the peninsula, with light on their upper faces.
function shelf(x,y,w,h,angle,shade='cliff'){
 const shape='M-164-30L-109-63L-64-53L-18-72L53-65L99-43L160-32L127 20L37 46L-28 39L-65 56L-131 29Z'
 return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${w/324} ${h/160})">
 <path d="M-164-30L-131 29L-65 56L-28 39L37 46L127 20L160-32L143 59L109 83L41 86L8 103L-36 85L-72 97L-150 55Z" fill="url(#land-${shade})" stroke="#864a35" stroke-width="3"/>
 <path d="M-164-30l33 59 28 13 4 33-41-22ZM-72 95l10-45 27-8 18 51-19-8ZM37 46l90-26-12 41-48 5-6 15-20 4Z" fill="#582f3c" opacity=".37"/>
 <path d="M-139 32l8 15 2-18 12 7-6 18 20 3-28 1ZM-85 41l18 10-9 31ZM17 43l14 1 4 28-6-5-7 20ZM121 24l9-2-7 29Z" fill="#ffdf97"/>
 <path d="${shape}" stroke="#e9b974" stroke-width="8" fill="url(#land-oliveTop)"/>
 <path d="M-145-27L-86-47L-99-34L-45-37L-26-58L54-54L89-38L-19-32L-60-11L-99-19Z" fill="#dce46c" opacity=".6"/>
 <path d="M-112 79l43 25 23-12m22 11 43 9 47-18 69-6" fill="none" stroke="#ecfdf0" stroke-width="6"/>
 </g>`
}
const shore=`<defs><linearGradient id="land-tide" x2="0" y2="1"><stop stop-color="#216b86"/><stop offset=".68" stop-color="#20979e"/><stop offset="1" stop-color="#20979e" stop-opacity="0"/></linearGradient>${ramp('oliveTop','b9c957','668f3d')}</defs>
<path d="M199 1794Q200 1872 155 1918Q240 1968 369 1949Q290 1896 290 1796Z" fill="url(#land-tide)"/>
${outline('M183 1897Q227 1885 272 1907M248 1921l56 14M309 1905l48 8','white',5,.62)}
${outline('M-900 1711Q-682 1822-540 1719M-191 1901Q-90 1989 77 1938M579 2430Q895 2644 1283 2554M1518 2049Q1720 2282 2053 2200M2690 2240Q2932 2325 3203 2047','#efffde',4,.55)}
${[[-747,1617,326,151,12],[-485,1565,210,118,-16],[464,1811,208,137,25],
 [537,2198,205,107,77],[747,2427,318,105,17],[1050,2472,248,93,-5],[1440,2290,276,114,-58],
 [1645,1981,190,131,32],[2056,2070,251,83,-26],[2538,1983,244,87,44],[2896,2085,366,150,-12],[3181,1937,261,126,-37]
].map(p=>shelf(...p)).join('')}
${[[-288,1637],[-161,1757],[408,1817],[561,1973],[541,2043],[692,2396],[842,2458],[1109,2446],[1495,2085],[1777,2074],[1994,2093],[2230,1948],[2477,1935],[2624,2036],[2822,2088],[3208,1881]].map(([x,y],i)=>use('rocks',x,y,1+noise(i))+use('bush',x-24,y-19,.95)).join('')}
${[[26,2335,295,139,-8],[-215,2391,126,89,8],[324,2629,193,113,24],[2073,2703,418,167,-11],[2280,2591,141,126,-18],[2471,2802,182,93,3],[3155,2434,249,176,-20],[-816,2745,365,191,14]].map(([x,y,w,h,r],i)=>`<ellipse cx="${x}" cy="${y+50}" rx="${w*.67}" ry="${h*.53}" fill="#68cebf" opacity=".55"/>${shelf(x,y,w,h,r,i%3?'chalk':'cliff')}${use('rocks',x-30,y,1)}${use('bush',x+15,y,.9)}${i%2?'':use('palm',x,y,1.17)+use('palm',x+42,y+5,.77)}`).join('')}
<g transform="translate(2070 2705)">
 <ellipse cx="29" cy="1" rx="107" ry="22" fill="#46372d" opacity=".42"/>
 <path d="M-54 0L-31-201H31L54 0Q2 14-54 0" stroke="#603e34" stroke-width="4" fill="#ffefca"/>
 <path fill="#bc4f31" d="M-36-153Q0-144 36-153L42-101Q0-89-42-101ZM-51-42Q0-31 51-42L54-2Q0 9-54-2Z"/>
 <path d="M2-200H31L54 0L13 6Z" fill="#6e3730" opacity=".33"/>
 <path d="M-17 6V-26A14 14 0 0 1 11-26V6Z" fill="#362934" stroke="#db8a4b" stroke-width="4"/>
 <path d="M-43-201H43L41-185Q0-177-41-185ZM-34-245L0-278L34-245Z" fill="#99442e" stroke="#64322c" stroke-width="5"/>
 <path d="M-26-244H26V-202H-26Z" fill="#ffcb4e" stroke="#623e35" stroke-width="5"/>
 <circle cy="-221" r="55" fill="url(#land-glow)"/><path d="M-10-245V-201M12-245V-201M0-276V-301" stroke="#562f2b" stroke-width="5"/>
 </g>`

// Stone escarpments, stepped hills and scattered wildflower banks soften
// the edges of parcels. They remain in place as the map reveals more land.
function ridge(x,y,scale,turn){
 return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})">
 <path d="M-180-20L-124-30L-49-12L71-64L154-20L186-21L158 17L122 22L47-4L-56 37L-125 11L-173 20Z" fill="url(#land-cliff)" stroke="#94613a" stroke-width="2"/>
 <path d="M-124-30L-118 12L-92 26L-95 8L-61 27L-46-10ZM-24-19L-11 22L8 13L-3-25ZM71-64L52-5L94 15L92-39ZM140-25L123 23L143 1Z" fill="#955538"/>
 <path d="M-180-20L-124-30L-49-12L71-64L154-20L186-21L138-49L53-91L-55-35L-134-56Z" fill="#b6c445"/>
 ${outline('M-180-20L-124-30L-49-12L71-64L154-20L186-21','#ffe392',6)}
 ${use('rocks',-54,41,.9)}${use('bush',42,8,1.2)}${use('flowers',98,36,.82)}</g>`
}
const terrainDetail=`
${[[-729,518,.87,14],[-346,700,.66,-26],[0,516,.57,29],[734,397,.46,-16],[1650,479,.45,-17],[2274,532,.74,11],[2696,365,1.11,11],[3024,909,.88,-4],[2756,1604,.74,14],[2199,1505,.88,-9],[923,1544,.51,17],[150,1588,.63,-8],[1323,1660,.52,-12],[1910,718,.42,13]].map(p=>ridge(...p)).join('')}
${[[726,782],[873,684],[940,764],[1023,587],[1249,580],[1319,776],[1386,659],[1494,600],[1106,977],[1356,959],[545,777],[910,1154],[1181,1274],[1365,1210],[1596,1197],[1981,1254],[2100,613],[2273,822],[2296,1037],[2401,1472],[2423,1656],[2201,1830],[1851,1483],[1701,1606],[1112,1794],[609,1144],[595,1807],[58,567],[-290,775],[-574,1183],[-758,574],[363,702],[582,515],[1121,2312],[814,1953],[3051,1840],[3000,585],[2809,1002]].map(([x,y],i)=>use('bush',x,y,.6+noise(i)*.62)+use('flowers',x-18,y+8,.62+noise(i+6)*.6)).join('')}
${[[448,554],[479,491],[312,556],[290,732],[104,805],[146,1020],[62,1112],[141,1196],[354,1177],[404,1042],[498,881],[424,787],[326,1481],[214,1588],[426,1558]].map(([x,y],i)=>use('rocks',x,y,.61+noise(i)*.83)).join('')}
`
const landscape=definitions+water+sky+shore+fields+terrainDetail+lanes
const paved=stoneRoads(roads),spans=stoneBridges()
const fieldImages=`<defs>${sceneryImage('farm-vine',farmDefs,-24,-39,48,43)}${sceneryImage('farm-straw',farmDefs,-14,-30,28,34)}${sceneryImage('farm-harvest',farmDefs,-28,-58,62,68)}</defs>`
const lightLandscape=landscape.replace(treeDefs,treeImages)
 .replace(farmDefs,fieldImages)
 .replace(flowers,sceneryImage('land-flowers',poppy+flowers,-12,-34,82,46))
export const terrain=(built=new Set(),interactive=false)=>(interactive?lightLandscape:landscape)+(built.has('paths')?paved:'')+crossingLane+
 (built.has('bridge')?spans:timber)+piers+woods+edge
