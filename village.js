// Plot positions are anchored at ground level. Rebuild the same view from two
// totals so no illustration data or private wording has to be synchronized.
const landmarks=[
 [1,'Hillside cottage',365,417,1,'house'],
 [3,'Stone well',475,535,.74,'well'],
 [5,'Olive mill',611,370,1,'mill'],
 [8,'Shepherd’s hut',212,568,.78,'house'],
 [12,'Vineyard',602,664,.94,'vines'],
 [16,'Watchtower',192,344,.68,'tower'],
 [21,'Bakery',659,504,.75,'house'],
 [28,'Bell tower',455,310,.54,'tower'],
 [35,'Lower vineyard',92,715,.72,'vines'],
 [45,'Lakeside inn',317,712,.82,'house'],
 [60,'Upper vineyard',312,291,.42,'vines'],
 [75,'Hilltop farm',735,310,.46,'house'],
 [100,'Village gate',751,730,.8,'tower']
]
const at=(id,x,y,s=1)=>`<use href="#v-${id}" transform="translate(${x} ${y}) scale(${s})"/>`
const definitions=`<defs>
 <linearGradient id="v-sky" x2="0" y2="1"><stop stop-color="#fcaa77"/><stop offset=".29" stop-color="#ffedb3"/><stop offset="1" stop-color="#ffce7c"/></linearGradient>
 <linearGradient id="v-grass" x2=".24" y2="1"><stop stop-color="#f6d57d"/><stop offset=".63" stop-color="#c3c565"/><stop offset="1" stop-color="#8da751"/></linearGradient>
 <linearGradient id="v-river" x2="0" y2="1"><stop stop-color="#fff1b9"/><stop offset=".55" stop-color="#82c4ba"/><stop offset="1" stop-color="#4299a2"/></linearGradient>
 <pattern id="v-tiles" width="13" height="10" patternUnits="userSpaceOnUse" patternTransform="skewX(-30)"><path fill="#d86738" d="M0 0H13V10H0Z"/><path d="M0 0V9H13" stroke="#aa4527" fill="none"/><path d="M2 1V7" stroke="#ee9351"/></pattern>
 <g id="v-tree">
  <ellipse rx="39" ry="10" cx="14" fill="#657336" opacity=".38"/>
  <path fill="#79462c" d="M-7 2L-4-33L-23-57L-2-42L6-70L6-40L23-54L6-30L8 2Q0 6-7 2"/>
  <path fill="#385f46" d="M-8-36Q-48-32-37-66Q-40-89-20-88Q-4-115 19-95Q37-94 36-73Q53-45 20-38L12-44L7-34Z"/>
  <path fill="#75913d" d="M-37-56Q-47-77-32-83Q-28-100-13-97Q-5-112 15-100Q39-100 34-74Q44-62 26-58Q12-66 6-51Q-7-58-14-50Z"/>
  <path fill="#b2bc4c" d="M-34-71Q-45-92-24-91Q-18-113 7-102Q27-106 27-88Q16-91 10-78Q-9-87-10-70Z"/>
  <path fill="#d6d963" d="M-29-86Q-19-109 3-102L-1-95L-13-95L-19-85Z"/>
  <g fill="#f79b43"><circle cx="-20" cy="-65" r="5"/><circle cx="9" cy="-88" r="5"/><circle cx="21" cy="-68" r="4"/></g>
 </g>
 <g id="v-pine"><path fill="#73492c" d="M-4 1V-30H4V1Z"/><path fill="#315943" d="M0-145Q12-121 15-72L22-37L16-38L23-18Q4-5-20-17L-15-35L-20-33Z"/><path fill="#618442" d="M0-145L-1-68L4-73L-7-21L-20-17L-15-35L-20-33Z"/></g>
 <g id="v-house">
 <ellipse rx="113" ry="29" cy="-6" cx="15" fill="#735035" opacity=".28"/>
 <path fill="#dc985b" d="M-42-3L51 12L99-10V-88L-40-118Z"/>
 <path fill="#a15737" d="M51 12V-78L99-91V-10Z"/>
 <path fill="#fff0ba" d="M-92-13V-90L-47-142L4-81V3Z"/>
 <path fill="#bd5932" d="M-49-144L40-158L104-92L51-63L-2-74Z"/>
 <path fill="url(#v-tiles)" d="M-49-144L49-135L111-86L49-62L-6-78Z"/>
 <path stroke="#84402c" stroke-width="10" d="M-101-83L-49-145L4-77L53-69L108-89" fill="none"/>
 <path stroke="#ffb164" stroke-width="6" d="M-103-89L-49-151L6-82L52-74" fill="none"/>
 <path fill="#95432a" d="M32-125V-160L53-157V-111Z"/><path fill="#f3ab62" d="M28-152V-165L57-162V-148Z"/>
 <path fill="#8e482b" d="M-69-9V-47A18 18 0 0 1-33-47V-3Z"/><path d="M-61-51V-10M-51-58V-9M-42-50V-8" stroke="#b87039" stroke-width="4"/>
 <circle r="7" cy="-88" cx="-47" fill="#6f4936"/><circle r="3" cy="-31" cx="-41" fill="#ffdc79"/>
 <path d="M-22-53H-6V-28H-22ZM16-49H37V-23H16ZM67-51L86-58V-31L67-24Z" fill="#583e32" stroke="#ffc67e" stroke-width="4"/>
 <path stroke="#f7cf87" d="M26-48V-24M16-35H37M76-53V-28M68-37L85-44"/>
 <path fill="#667b39" d="M-111-7Q-114-35-98-31Q-82-45-76-21L-74-6ZM2 4Q-6-20 13-17Q27-25 34-9Q54-9 52 11Z"/>
 </g>
 <g id="v-well">
 <ellipse rx="68" ry="18" fill="#87613b" opacity=".35"/>
 <path d="M-49-38V-7Q0 20 49-7V-38Z" fill="#d08f66" stroke="#905231" stroke-width="4"/>
 <ellipse rx="50" ry="16" cy="-39" fill="#4b6460" stroke="#ffebb1" stroke-width="10"/>
 <path stroke="#814727" stroke-width="10" d="M-39-32V-100M39-32V-100"/>
 <path fill="url(#v-tiles)" d="M-68-90L-24-133H25L68-90Z"/><path stroke="#904120" stroke-width="7" d="M-68-89H68M-42-69H42"/>
 <path stroke="#63462e" stroke-width="4" d="M0-68V-41"/>
 </g>
 <g id="v-tower">
 <ellipse rx="87" ry="21" fill="#795538" opacity=".3"/>
 <path d="M-60 0L-44-178H44L60 0Q0 22-60 0" fill="#ffedba"/><path fill="#d48752" d="M19 8L11-177H44L60 0Z"/>
 <path d="M-63-168L-7-239L61-168Z" fill="url(#v-tiles)"/><path d="M-65-168H63" stroke="#864636" stroke-width="9"/>
 <path fill="#7b4130" d="M-29-105V-130A17 17 0 0 1 5-130V-105ZM-36 6V-33A19 19 0 0 1 2-33V9Z"/>
 <path stroke="#bd7949" stroke-width="5" d="M-50-92H48M-53-84H51"/>
 </g>
 <g id="v-mill"><use href="#v-tower" transform="scale(.83)"/>
 <g transform="translate(-9 -112) rotate(32)"><g id="v-blade"><path d="M0 0V-103" stroke="#713c23" stroke-width="6"/><path fill="#fff5d4" stroke="#ae653e" stroke-width="3" d="M0-30L22-36L32-101H0Z"/></g>
 <use href="#v-blade" transform="rotate(90)"/><use href="#v-blade" transform="rotate(180)"/><use href="#v-blade" transform="rotate(270)"/><circle r="13" fill="#8c4831"/><circle r="6" fill="#ffb557"/></g></g>
 <g id="v-vines">${[0,1,2].map(i=>`<g transform="translate(${i*12} ${-74+34*i})"><path stroke="#805632" stroke-width="7" d="M-96 10V-33M0 10V-33M91 10V-33"/><path d="M-98-16H94" stroke="#516a35" stroke-width="23"/>${Array.from({length:10},(_,j)=>`<circle r="13" fill="#8ea13b" cx="${j*20-91}" cy="-25"/><circle r="6" fill="#6c3e54" cx="${j*20-93}" cy="-11"/>`).join('')}</g>`).join('')}</g>
</defs>`

const scenery=`
<path fill="url(#v-sky)" d="M0 0H800V800H0Z"/>
<circle cx="427" cy="130" r="113" fill="#fff7c3" opacity=".23"/><circle cx="427" cy="130" r="76" fill="#fff6cc"/>
<path fill="#fff5db" opacity=".7" d="M-20 90Q10 57 42 62Q95-12 157 63Q197 50 248 91ZM530 122Q565 90 602 96Q652 38 696 96Q751 86 810 122Z"/>
<path fill="#ed9d6e" d="M0 147L115 103L252 160L312 139L450 195L631 146L703 80L800 121V320H0Z"/>
<path fill="#c8785c" d="M0 100Q127 116 224 185Q366 252 459 206Q609 160 638 172L800 105V320H0Z"/>
<path fill="#a65e48" d="M0 143Q202 170 327 239L615 273Q716 184 800 176V355H0Z"/>
<path fill="url(#v-grass)" d="M0 244Q130 183 380 246Q498 265 645 228Q700 205 800 218V800H0Z"/>
<path fill="#ffeb90" opacity=".52" d="M0 284Q330 200 520 297Q186 234 0 492ZM800 354Q680 390 500 383Q703 397 800 452ZM-10 788Q200 542 612 549Q242 566 112 820Z"/>
<path fill="url(#v-river)" stroke="#ffe198" stroke-width="9" d="M-20 272Q177 331 77 410T83 550Q185 609-20 716V625Q78 594 15 558Q-81 510 35 401Q141 322-20 295Z"/>
<path fill="none" stroke="#dbf2d9" stroke-linecap="round" stroke-width="5" d="M5 308H49M49 423H73M7 459H44M37 508H61M15 525H38M64 574H99M44 602H80M10 644H43"/>
<g fill="none" stroke="#ffe0a6" stroke-linecap="round">
<path stroke-width="54" d="M144 836Q184 731 420 741T452 620C300 591 290 492 440 470Q580 451 551 376"/>
<path stroke-width="32" d="M124 493Q249 457 330 529M328 418L397 485M262 582L340 548M441 606Q662 592 702 511M157 344Q174 400 285 452"/>
<path stroke-width="17" d="M314 464Q234 319 460 318T739 279"/>
</g>
<g stroke="#9a5635" stroke-width="5" fill="#efac62" transform="rotate(-10 60 496)"><path d="M-16 468H147V519H-16Z"/>${Array.from({length:9},(_,i)=>`<path d="M${i*18} 469v50"/>`).join('')}<path d="M-6 455H143M-6 503H143M0 442V470M65 442V470M137 442V470M0 485V526M65 485V526M137 485V526" stroke-width="9"/></g>
<path d="M210 77q14-6 24 6q3-13 19-15M261 46q10-3 17 5q3-10 14-11M542 64q10-4 18 4q5-9 13-9" fill="none" stroke="#7d4937" stroke-width="5" stroke-linecap="round"/>
${Array.from({length:118},(_,i)=>{
 const x=(91*i+33)%800,y=265+((129*i+78)%510)
 if(x<125||Math.abs(x-380)<60)return ''
 return i%3?`<path d="M${x} ${y}l-5-8m5 8l2-11m-2 11l7-6" stroke="#899444" opacity=".65" stroke-width="3"/>`:`<circle cx="${x}" cy="${y}" r="4" fill="#fffad3"/><circle cx="${x+8}" cy="${y+5}" r="3" fill="#ec8450"/>`
}).join('')}
${[[25,267,1],[63,261,.68],[105,258,.47],[245,246,.48],[259,252,.32],[524,246,.43],[550,240,.29],[767,268,.74],[799,288,1],[788,484,1.3],[760,508,.92],[115,414,.72],[130,431,.55],[22,784,1.45],[65,815,1.1],[789,820,1.65],[742,831,1.28],[711,809,.89]].map(p=>at('pine',...p)).join('')}`

const lamb=`<g transform="translate(396 546)">
<ellipse rx="47" ry="11" cx="7" fill="#a36b36" opacity=".31"/>
<path d="M-24-29V-4M-6-30V-5M18-29V-4" stroke="#653c33" stroke-width="10" stroke-linecap="round"/>
<g stroke="#894731" stroke-width="4" fill="#fff6da">
<path d="M-37-36Q-52-50-36-60Q-34-77-13-70Q1-82 19-67Q39-69 41-50Q51-29 32-23Q27-10 12-17Q-2-9-12-18Q-38-13-37-36Z"/>
<path fill="#955137" d="M-28-66Q-66-80-57-60Q-48-44-28-55M12-62Q38-77 44-57Q33-41 15-54"/>
<ellipse cx="-6" cy="-54" rx="33" ry="30" fill="#bb7957"/>
<path d="M-39-69Q-46-87-27-85Q-12-102 3-88Q22-93 23-79Q36-66 17-62Q4-53-5-66Q-16-55-25-64Q-36-59-39-69Z"/></g>
<g fill="#39252a"><ellipse cx="-22" cy="-51" rx="4" ry="6"/><ellipse cx="9" cy="-51" rx="4" ry="6"/><path d="M-12-43Q-7-46-1-43L-6-38Z"/></g>
<path d="M-13-37Q-10-34-6-38Q-3-34 0-37" stroke="#39252a" stroke-width="2" fill="none"/>
<path d="M-28-26Q-4-13 17-26L-10-4Z" fill="#e04f29"/></g>`

const plots=[[238,440],[554,441],[511,721],[703,592],[156,670],[486,394],[145,294],[271,375],[538,337],[696,374],[374,582],[594,765],[180,737],[106,267],[751,417],[415,275],[585,268],[194,491],[720,665],[73,579]]
function scene(n,days){
 const objects=landmarks.filter(([min])=>n>=min).map(([,name,x,y,s,id])=>[y,`<g><title>${name}</title>${at(id,x,y,s)}</g>`])
 plots.slice(0,days).forEach(([x,y],i)=>objects.push([y,at('tree',x,y,i<3?.96:y/1150+.18)]))
 // Older trees become a distant grove. Bound the number of SVG nodes on phones.
 const grove=Array.from({length:Math.min(120,Math.max(0,days-plots.length))},(_,i)=>at('tree',8+(i*107)%790,235+Math.floor(i/40)*12,.26+(i%4)*.025)).join('')
 return `<svg class="valley" viewBox="0 0 800 800" role="img" aria-label="Village at sunset with a lamb, ${objects.length-Math.min(days,plots.length)} landmarks and ${days} daily trees">${definitions}${scenery}${grove}${objects.sort((a,b)=>a[0]-b[0]).map(o=>o[1]).join('')}${lamb}</svg>`
}
export function village(n,days){
 const next=landmarks.find(([goal])=>goal>n)
 const done=landmarks.filter(([goal])=>goal<=n)
 const previous=done.at(-1)?.[0]||0
 const label=(n,word)=>n+' '+word+(n===1?'':'s')
 return `<section class="village">
 <div class="v-view">${scene(n,days)}<div class="v-totals"><span><b>${n}</b> ${n===1?'verse':'verses'} learned</span><span><b>${days}</b> daily ${days===1?'tree':'trees'}</span></div></div>
 <div class="v-info">
 ${next?`<small>Next landmark · ${n} / ${next[0]}</small><h2>${next[1]}</h2><progress value="${n-previous}" max="${next[0]-previous}" aria-label="Progress to ${next[1]}"></progress><p>${n===0?'Memorize your first verse to build a cottage.':'Memorize '+label(next[0]-n,'more verse')+' to build it.'} Your own verses count too.</p>`:'<h2>All landmarks built</h2><p>Your trees and verse count keep growing with you.</p>'}
 <button class="primary" data-do="page:0">Go to practice <span aria-hidden="true">→</span></button>
 <p>Rate a card to plant a tree each day. ${days>140?'The grove represents your whole forest. The tally includes every tree.':'Your lamb keeps watch on days you rest.'}</p>
 <details><summary>Landmarks · ${done.length} of ${landmarks.length}</summary>${landmarks.map(([goal,name])=>`<div><span>${name}</span><strong>${goal<=n?'✓ Built':label(goal,'verse')}</strong></div>`).join('')}</details>
 </div></section>`
}
