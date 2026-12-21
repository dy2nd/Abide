// Deterministic vector landscape. Every path uses the same world coordinates in
// the live map and the two still compositions. No web fonts or linked images.
const repeat=(count,f)=>Array.from({length:count},(_,i)=>f(i)).join('')
const noise=i=>Math.abs(Math.sin(i*86.917+1.51)*3579.1)%1
const use=(what,x,y,s=1)=>`<use href="#land-${what}" transform="translate(${Math.round(x)} ${Math.round(y)}) scale(${+s.toFixed(3)})"/>`
const ramp=(id,...colors)=>`<linearGradient id="land-${id}" x1=".2" x2=".42" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`

function tree(id,palette){
 const [shade,medium,light,glint]=palette
 return `<g id="land-${id}">
 <path fill="#616238" opacity=".33" d="M-16 0Q-33-9-2-10Q44-19 58-6Q82 7 45 9Q8 14-16 0"/>
 <path fill="#6b482e" d="M-12 2Q-3-13-9-36L-26-58L-4-44L-1-73L5-45L29-62L10-37L5-10L14 1L1-1Z"/>
 <path fill="#c77c3c" d="M-5 0L-4-28L-16-47L-1-34L-2-8Z"/>
 ${[[5,-72,1.3],[32,-60,.86],[-30,-63,.91],[5,-49,.72],[-15,-89,.87],[16,-86,.8],[-2,-104,.61]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">
 <path fill="#${shade}" d="M-29 7Q-35-4-26-12Q-22-28-4-26Q16-36 24-13Q40 5 26 14Q24 29 7 26Q-4 35-17 21Q-30 21-29 7"/>
 <path fill="#${medium}" d="M-30 4Q-36-7-24-15Q-21-30-1-26Q10-33 20-19Q31-18 30-2Q24-7 22 5Q10 2 9 12Q-6 5-11 14L-21 8Q-32 11-30 4"/>
 <path fill="#${light}" d="M-31-5Q-34-16-22-18Q-21-30-6-27Q8-35 18-19L7-18L11-10Q-7-16-5-5Q-20-10-21 3Z"/>
 <path fill="#${glint}" d="M-23-19q4-7 10-6l-1 4 9-1-8 6-1-4-7 5ZM-3-28l7-1-3 5-7 1Z"/>
 <path fill="#${shade}" d="M16-4l7-3-1 6-8 3ZM-17 6l-8-5 1 7Z"/>
 </g>`).join('')}
 ${id==='fruit'?repeat(12,i=>`<circle cx="${Math.round(noise(i)*70-35)}" cy="-${40+Math.floor(noise(i*5)*60)}" r="4" fill="#e57c28" stroke="#f6b839"/>`):''}</g>`
}
const definitions=`<defs>
${ramp('sky','ec916d','ffcb88','fff1bd','ffe8a0')}
${ramp('green','d2c978','b8c067','9fb961','7e9d58')}
${ramp('cliff','eeb96f','c67c4b','955339')}
${ramp('water','77b6a4','3e9693','76c6b8','317b80')}
${ramp('field','e7cf7c','ebc064','d3a751')}
${ramp('wall','ffde98','ce8955')}
<radialGradient id="land-glow"><stop stop-color="#fffadd"/><stop offset="1" stop-color="#ffe89a" stop-opacity="0"/></radialGradient>
<pattern id="land-grass" width="169" height="137" patternUnits="userSpaceOnUse">
${repeat(46,i=>`<path d="M${~~(169*noise(i))} ${~~(137*noise(i+144))}l${3+~~(noise(i+22)*13)} -1" stroke="${i%3?'#ffec99':'#717e32'}" stroke-width="${i%3+1}" opacity=".26"/>`)}
<path fill="#647e3d" opacity=".59" d="M30 78l-9-9 8 4 1-11 4 12 6-6-4 10ZM124 28l-4-7 5 3 5-8-1 9Z"/>
</pattern>
<pattern id="land-field-lines" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="skewX(-35)"><path d="M3 0V14" stroke="#a37931" stroke-width="4" opacity=".34"/><path d="M7 0V14" stroke="#ffea94" stroke-width="3"/></pattern>
<pattern id="land-rock" width="42" height="20" patternUnits="userSpaceOnUse"><path d="M0 1H42M0 11H42M10 1V11M31 11V21" stroke="#824c34" stroke-width="2" opacity=".32"/><path d="M12 3H33M3 13H17" stroke="#fff3c8" opacity=".7"/></pattern>
<pattern id="land-leaves" width="38" height="39" patternUnits="userSpaceOnUse">
<path fill="#3b6334" d="M0 0H38V39H0Z"/><path fill="#65883a" d="M0 0H38V19L33 29 24 23 12 31 0 25Z"/>
<path fill="#99b341" d="M0 0H38V12L30 18 19 13 12 22 6 15 0 16Z"/>
<path fill="#d5cc54" d="M3 6L13 1 22 5 14 8 12 14ZM24 8L36 5 31 13Z"/>
<path fill="#b9cb55" d="M29 20l8-4-6 9-7-1Z"/><g fill="#572f51" stroke="#a87592" stroke-width=".75"><circle cx="12" cy="33" r="4"/><circle cx="9" cy="27" r="4"/><circle cx="16" cy="27" r="4"/></g></pattern>
${tree('fruit',['425c32','668534','a1b23e','e6d056'])}
${tree('olive',['284e41','487859','829d58','c6c96c'])}
${tree('gold',['915127','c8782e','eca535','ffdb63'])}
<g id="land-cypress">
<ellipse cx="15" rx="30" ry="6" fill="#54452c" opacity=".28"/>
<path d="M0 0V-37" stroke="#854d32" stroke-width="8"/>
<path fill="#224d40" d="M-2-158C7-138 8-102 14-86L12-79Q31-5 2-12Q-23-8-16-47L-19-41L-10-106Z"/>
<path fill="#406944" d="M-2-158L2-109L6-97L2-92L8-65L4-69L8-28L2-36L1-15Q-18-12-16-45L-18-41L-8-103Z"/>
<path fill="#839541" d="M-3-142L-5-91L-2-95L-8-55L-5-58L-11-28L-14-46L-11-72Z"/></g>
<g id="land-bush"><path fill="#556933" d="M-35 0Q-38-17-22-17Q-17-36 0-23Q12-29 17-14Q33-20 34 0Z"/><path fill="#8ca13f" d="M-37-7Q-35-21-22-20Q-16-33-1-25L-12-17L-10-11L-24-13ZM3-16L12-23L19-12L10-15Z"/>
<path fill="#c4bc51" d="M-25-17l11-8 5 3-6 5ZM-29-11l6-6 2 3Z"/>
<g fill="#fff1b1"><circle cx="-16" cy="-10" r="3"/><circle cx="-4" cy="-19" r="3"/><circle cx="15" cy="-8" r="3"/></g></g>
<g id="land-flowers">
${repeat(11,i=>`<path d="M${i*6} 0l-2 -${10+i%4*4}" stroke="#627d3c" stroke-width="2"/><circle cx="${i*6-2}" cy="-${10+i%4*4}" r="4" fill="${['#fcf4c9','#da5737','#ffca42','#f78042'][i%4]}"/>`)}
</g>
<g id="land-little"><path d="M0 0v-19" stroke="#785137" stroke-width="4"/><ellipse cy="-18" rx="12" ry="15" fill="#396449"/><ellipse cx="-3" cy="-23" rx="10" ry="11" fill="#6f913a"/><ellipse cx="-6" cy="-28" rx="6" ry="5" fill="#bdc650"/></g>
</defs>`

const sky=`<path fill="url(#land-sky)" d="M0 0H2400V320H0Z"/>
<circle cx="1262" cy="144" r="237" fill="url(#land-glow)"/>
<circle cx="1262" cy="144" r="80" fill="#fff9ca"/>
<g fill="#fff1cb" opacity=".8">${repeat(9,i=>`<path transform="translate(${i*308-120} ${44+~~(noise(i)*102)}) scale(${.5+noise(2*i)*.65})" d="M-49 9q70-5 97-16q13-23 40-19q28-48 79-16q12 9 15 22q36-4 40 14l81 7-84 3-106-1-76 6 45-9Z"/>`)}</g>
<path fill="#e9986c" d="M0 54L264 148L520 82L727 143L878 98L991 142L1030 121L1248 199L1424 129L1480 153L1600 77L1719 137L1910 75L2200 145L2400 62V310H0Z"/>
<path fill="#fbc985" d="M878 98l-23 48-30-6-8 10-85-7ZM1030 121l90 32-25 6-65-18-18 4ZM1424 129l-11 35-18-7-79 18ZM1600 77l-38 66-13-7-46 4Z"/>
<path fill="#c9795e" d="M0 136Q267 103 472 182T739 140Q828 136 979 201L1114 157L1209 191L1344 215L1520 155L1700 113L2040 193L2400 121V309H0Z"/>
<path fill="#aa6451" d="M0 216L380 128L575 188L719 149Q907 164 1072 235L1327 212Q1423 189 1512 201Q1660 145 1850 164Q2181 223 2400 148V287H0Z"/>
<path fill="#dd9b54" d="M0 261Q370 151 666 225Q886 166 1120 240Q1373 173 1548 235Q1711 183 1855 202Q2113 122 2400 247V293H0Z"/>
<path fill="#f5cc72" d="M0 244Q741 191 948 265Q1103 212 1380 239T1772 242Q1962 188 2400 218V287H0Z"/>
${repeat(82,i=>use('cypress',~~(i/5)*151+noise(i)*72,248+noise(i+66)*24,.10+noise(i+20)*.29))}
<path fill="url(#land-green)" d="M0 235Q476 266 723 236T1237 261Q1481 223 1714 236T2080 250Q2299 209 2400 247V1800H0Z"/>
<path fill="url(#land-grass)" d="M0 255H2400V1800H0Z"/>`

const river='M404 326C432 355 360 437 398 553S460 723 388 851S299 1086 387 1180S376 1427 421 1553Q447 1633 366 1830'
const water=`<g fill="none">
${[['#829549',119],['#a77843',99],['#fdd78e',92],['url(#land-water)',78]].map(([c,w])=>`<path stroke="${c}" stroke-width="${w}" d="${river}"/>`).join('')}
<path d="M365 326C356 260 429 269 395 228Q465 238 443 326Z" fill="#bbceb0"/>
<path d="M411 271Q399 319 389 338M380 547T412 696M390 785Q296 972 335 1031M383 1332Q372 1432 408 1570" stroke="#c7ede0" stroke-width="6" opacity=".58"/>
</g>
${repeat(73,i=>{
 const y=297+i*21
 const x=([405,397,389,407,430,413,359,330,341,402,418,406,413,433,430,392][~~((y-290)/100)])
 return `<path d="M${x+~~(noise(i)*30)-21} ${y}h${~~(noise(i*3)*24)+5}" stroke="#d5f3da" stroke-width="3" opacity=".68"/>`
})}
${[530,828,1123,1434].map((y,i)=>`<g transform="translate(${[390,400,356,409][i]} ${y})">
 <path d="M-102 44Q0 10 103 44" stroke="#473c27" stroke-width="12" fill="none" opacity=".44"/>
 <path d="M-97 42Q0 6 96 42V-31Q0-61-97-31Z" fill="#884b2c" stroke="#704129" stroke-width="4"/>
 ${repeat(15,k=>`<rect x="${k*13-96}" y="${-51+Math.round((k-7)**2*.38)}" width="12" height="66" fill="${['#cb8749','#eab268','#de9651'][k%3]}"/>`)}
 ${[-34,34].map(h=>`<g transform="translate(0 ${h})"><path d="M-99-25Q0-59 99-25" stroke="#834729" stroke-width="9" fill="none"/><path d="M-99-29Q0-63 99-29" stroke="#f8bf6d" stroke-width="3" fill="none"/>${repeat(5,k=>`<rect x="${k*48-101}" y="${-55+5*(k-2)**2}" width="11" height="40" fill="#905133" stroke="#623a23" stroke-width="2"/>`)}</g>`).join('')}</g>`).join('')}`

function lane(d,w){
 return `<path d="${d}" stroke="#b6944f" stroke-width="${w+8}" opacity=".22"/><path d="${d}" stroke="#f4d092" stroke-width="${w}"/><path d="${d}" stroke="#ffe1a1" stroke-width="${w*.58}" opacity=".67"/>`
}
const paths=`<g fill="#f1cb88">
${[703,954,1254,1528,1790,2076,2341].map((x,i)=>`<path transform="translate(${x} 0)" d="M-16 530Q${i%2?13:-60} 403 -40 244Q${i%2?42:-40} 403 14 530Z"/>`).join('')}</g><g fill="none">
${repeat(4,i=>`<g transform="translate(0 ${i*300})">${lane('M-15 552 Q130 519 465 532 Q750 511 970 539 T1500 533 T2000 530 L2420 533',56)}</g>`)}
${[703,954,1254,1528,1790,2076,2341].map((x,i)=>lane(`M${x-2} 530c-41 198 61 241 7 408s-52 290 3 488q40 62 16 99`,29)).join('')}
${lane('M470 1548 Q550 1542 610 1537T1254 1546T1900 1542T2425 1560',36)}
</g>`

const stone=(x,y,w)=>`<g transform="translate(${x} ${y})"><path d="M0 0H${w}V17H0Z" fill="url(#land-wall)" stroke="#b6854f" stroke-width="2"/><path fill="url(#land-rock)" d="M0 0H${w}V17H0Z"/><path d="M0 0H${w}" stroke="#ffe3a5" stroke-width="5"/></g>`
const vineRow=(x,y,w)=>`<g transform="translate(${x} ${y})"><path d="M-6 4H${w+10}" stroke="#815a30" stroke-width="9" opacity=".38"/><path d="M0-7H${w}" stroke="#663c24" stroke-width="3"/>
${repeat(1+Math.floor(w/44),i=>`<path d="M${i*44} 2l-1-49" stroke="#804425" stroke-width="6"/><path d="M${i*44-2} 2l-1-49" stroke="#efac5d" stroke-width="2"/>`)}
<rect y="-39" width="${w}" height="37" rx="12" fill="url(#land-leaves)"/></g>`

export function vines(n){
 // A working vineyard predates the village. The arbor opens in its center.
 return `<g transform="translate(1088 758) skewY(-5)">
 ${repeat(3,i=>vineRow(-105,-123+i*53,91)+vineRow(78,-123+i*53,64))}
 ${n<12?vineRow(-4,-123,77)+vineRow(-4,-70,77):''}
 ${stone(-109,-6,116)}${stone(77,-6,75)}
 </g>
 <g transform="translate(1655 1335) skewY(-4)">${repeat(3,k=>vineRow(-106,-129+k*54,217))}</g>
 ${use('flowers',992,785)}${use('flowers',1188,772)}
 ${repeat(3,i=>use('cypress',983+i*18,647+i*7,.68-i*.1))}
 ${use('bush',975,671,.82)}${use('bush',959,676,.64)}`
}

const fields=`<g>
${repeat(8,i=>`<g transform="translate(${i*235+492} 1503) scale(.76)">${vineRow(0,0,198)}</g>`)}
${[297,593,894,1195].map((y,i)=>`<g transform="translate(15 ${y})">
 <rect width="260" height="179" rx="40" fill="#98a857" opacity=".76"/>
 ${repeat(8,k=>`<path d="M20 ${10+k*22}h221" stroke="#708941" opacity=".4" stroke-width="6"/>`)}
 ${stone(7,178,241)}${use('bush',242,206)}${use('flowers',10,209)}</g>`).join('')}
${repeat(9,i=>stone(486+i*218,1589,202)+use('bush',483+i*218,1607,.8))}
${repeat(16,i=>use('cypress',480+i*125,1790,.51+noise(i)*.49)+use('bush',500+i*125,1797,1.5))}
</g>`
const accents=[[891,477],[1323,488],[1503,776],[773,779],[999,473],[1480,466],[1289,755],[913,718],[1572,479],[881,414],[1576,751],[1195,430],[1734,749],[1330,405],[651,714],[1009,1037],[944,1021],[1295,1063],[716,1337],[735,1345],[1803,1049],[2016,1320],[2140,435],[709,462]]
// The first days plant larger fruit trees by the lanes. Then 288 trees fill
// four rows of western terraces and another 770 line the southern boundary.
export function orchard(days){
 const large=accents.slice(0,days).map(([x,y],i)=>use(['fruit','olive','gold'][i%3],x,y,.7+.25*noise(i))).join('')
 const rest=Math.min(1058,Math.max(0,days-accents.length))
 const terraces=repeat(rest,i=>{
  if(i<288){
   const row=Math.floor(i/9)
   return use('little',31+i%9*28+(row%2)*6,315+Math.floor(row/8)*300+row%8*22,.84+.26*noise(i))
  }
  const k=i-288
  return use('little',498+k%70*27,1627+Math.floor(k/70)*15+noise(i)*3,.68+noise(i)*.31)
 })
 // Additional years fill the distant horizon in smaller clusters.
 const extra=Math.min(Math.max(days-1082,0),1100)
 const ridge=repeat(extra,i=>use('little',4+i%220*10.9,237+Math.floor(i/220)*5,.27+.14*noise(i)))
 return `<g data-orchard="${days}">${large}${terraces}${ridge}</g>`
}
function meadow(x,y,i){
 const field='M-96-14Q-116-39-87-100Q-60-140 65-119Q106-110 96-52L75-2Q-59 12-96-14Z'
 return `<g transform="translate(${x} ${y})">
 ${(i%3===0||i===1)?`<path d="${field}" fill="url(#land-field)"/><path d="${field}" fill="url(#land-field-lines)"/>`:
 `<path d="${field}" fill="#e5d678" opacity=".42"/>${repeat(4,k=>use('flowers',-80+noise(k+i)*119,-12-noise(k+i+29)*76,.42+noise(i*k)*.54))}`}
 ${i%3===1?use('olive',i%2?-28:29,-46,.94)+use('bush',-11,-38,.6):''}
 </g>`
}
export function plot({x,y,goal},built){
 const side=goal%2?-1:1
 const outside=x+side*85
 return `<g>
 ${built?`<path fill="#e9c784" opacity=".76" d="M${x-110} ${y-1}q14-105 127-90t87 104q-111 33-214-14"/><path d="M${x} ${y}q-17 39 17 76" stroke="#ffdd9b" stroke-width="26" fill="none"/>`:
 (goal===12?'':meadow(x,y,goal))}
 ${goal%4!==0?use('cypress',outside,y-82,.73+noise(goal)*.62)+use('cypress',outside-side*22,y-78,.55+noise(goal)*.31):''}
 ${use('bush',outside,y+9,.7+noise(goal)*.4)}
 ${use('flowers',x-side*64-25,y+26,.7)}
 ${goal%3===0?stone(x+24,y+15,72):''}</g>`
}
const banks=repeat(17,i=>use('bush',473+noise(i)*26,302+i*85,.65)+use('cypress',288+noise(i)*18,362+i*85,.45+noise(i+6)*.49))

export const terrain=()=>landscape


const terraces=`<g>
${repeat(7,i=>`<g transform="translate(${[480,711,951,1265,1527,1790,2082][i]} ${275+Math.sin(i)*12}) scale(${i===3?1.13:1} .86)">
 <path d="M0 3Q72-47 198-4L217 62Q87 27 0 71Z" fill="#9aab51"/>
 ${repeat(4,j=>`<path d="M4 ${j*16+8}Q90 ${j*16-34} ${195+j*5} ${j*16+7}" fill="none" stroke="#5f7638" stroke-width="11"/><path d="M3 ${j*16+4}Q90 ${j*16-38} ${195+j*5} ${j*16+3}" fill="none" stroke="#d3cb58" stroke-width="5" stroke-dasharray="10 5"/>`)}
 <path d="M0 72Q91 25 217 67" stroke="#ac7741" stroke-width="12" fill="none"/><path d="M0 67Q91 20 217 62" stroke="#ffde8e" stroke-width="6" fill="none" stroke-dasharray="11 2"/>
 </g>`)}
</g>`

const fence=(x,y,width,slant)=>`<g transform="translate(${x} ${y}) skewY(${slant})">
 <path d="M0-14h${width}M0-28h${width}" stroke="#82452c" stroke-width="7"/>
 <path d="M0-16h${width}M0-30h${width}" stroke="#ebb169" stroke-width="2"/>
 ${repeat(4,i=>`<path d="M${width*i/3} 0v-36" stroke="#864927" stroke-width="9"/><path d="M${width*i/3-2} -2v-34" stroke="#ce8c46" stroke-width="4"/>`)}
 </g>`
const details=`
<g fill="#b28648" opacity=".32">
 ${repeat(210,i=>`<ellipse cx="${~~(noise(i)*1900)+490}" cy="${522+i%4*300+~~(noise(i*3)*27)}" rx="${3+i%9}" ry="${i%3+1}"/>`)}
</g>
${[[741,480,96,-2],[979,486,69,6],[1314,491,99,-4],[1583,487,79,-3],[792,788,92,-5],[1584,788,130,2],[976,1092,83,4],[1835,1379,140,-3],[2144,784,90,4],[561,1372,98,3]].map(p=>fence(...p)).join('')}
${repeat(9,i=>use('bush',498+225*i,886+noise(i)*32,.7+noise(i+77)*.72)+use('flowers',509+i*225,908+noise(i)*30,.77))}
${[[726,980],[743,954],[1220,978],[1291,932],[1499,957],[1724,908],[1863,967],[2025,924],[2330,991],[497,1290],[1555,1375],[2290,1331],[505,427],[718,729],[1771,427],[658,1329],[85,1639],[248,1682],[181,1723],[39,1760]].map(([x,y],i)=>use(i%3===0?'fruit':'olive',x,y,.72+noise(i)*.68)+use('bush',x-25,y+7,.95)).join('')}
<g transform="translate(1062 787)">
 <ellipse rx="32" ry="6" fill="#754823" opacity=".34"/>
 <path d="M-31-29H31L22 0H-21Z" fill="#cb8041" stroke="#7a4827" stroke-width="3"/>
 <path d="M-28-22H29M-26-14H25M-24-5H23" stroke="#ffce79" stroke-width="4"/>
 ${repeat(18,i=>`<circle cx="${i%6*9-23}" cy="-${26+Math.floor(i/6)*7+~~(noise(i)*4)}" r="5.3" fill="${i%2?'#673c59':'#502e4d'}" stroke="#b47792" stroke-width="1"/>`)}
 <path d="M0-41q-11-14-29-9q14 14 29 9q10-16 19-15q-1 14-19 15" fill="#54853d"/>
</g>
${use('flowers',1002,792,.65)}
${use('bush',1231,769,.61)}
${use('bush',1193,785,.47)}
`
const landscape=definitions+sky+terraces+paths+water+fields+banks+details
