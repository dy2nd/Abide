// Place each piece by the original vines. The lectern moves from the east
// wall to the shade of the central arch when the vineyard matures.
const edge='#673a21',gold='#f6b842',cream='#fff0bd'
const p=(d,fill='none',stroke=edge,w=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const at=(x,y,s,art)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`
const row=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const sprig=(x,y,s=1)=>at(x,y,s,p('M0 0Q-7 1-8-7Q-1-6 0 0','#7ca135','#456025')+
 p('M0 0Q2-9 9-8Q7 0 0 0','#b8c94d','#456025'))
const shadow='<ellipse cx="2" cy="0" rx="19" ry="3.5" fill="#523111" opacity=".33"/>'
const shears=at(1190,791,.83,shadow+
 p('M-11 1L-3-11Q6-23 3-31Q13-24 1-10L7 1Q6 4 3 3L-2-6L-8 3Z','#afc4ae',edge,1.5)+
 p('M-2-10Q-9-19-1-27Q-6-18 2-12Z','#f0f4d6')+
 p('M-10 1L-5-7M6 1L1-7','none','#b94125',4)+
 '<circle cx="-1" cy="-11" r="2.3" stroke="#562816" fill="#edb440"/>')
const beds=at(1172,741,.86,p('M-23 4L-15-5L18-8L26 0Q-2 6-23 4','#94532b','#774424')+
 p('M-16 0l6 1m11-3 5 1m7-3 4 1','none','#e7a453',2)+
 row(3,i=>sprig(-12+13*i,i*-1.2,.74)))
const channel='M1033 661Q1072 683 1110 669M1144 671Q1194 669 1214 667Q1238 664 1238 690L1239 713Q1238 733 1195 742'
const water=p(channel,'none','#8d5738',11)+p(channel,'none','#f7db9c',9)+p(channel,'none','#51989a',5)+
 p('M1152 671h10m11-1 8 0m57 24 1 9m-17 29 6-4','none','#fffed0',1.5)
const terrace=at(1226,640,1,row(2,i=>at(i*7,14*i,.88,
 p('M-24-4L12-10L28-2V6L12 0L-24 6Z','#bc814e')+
 p('M-24-4L12-10L28-2','none','#ffe1a7',4)+
 p('M-11-4v8M1-6v7M13-8v8M23-2v6','none','#91562d')+
 row(4,j=>sprig(-17+j*10,-6-j,.68)) )))
const grapes=(x,y,s)=>at(x,y,s,'<use href="#vine-bunch2"/>'+sprig(0,0,1.2))
const plenty=grapes(1024,720,.75)+grapes(1204,706,.78)+grapes(1235,647,.65)
function reading(flags){
 const art=(id,html)=>flags.has(id)?`<g data-vine-tier="${id}">${html}</g>`:''
 return art('word1',shadow+p('M-15-15H14L10 0H-11Z','#cd7542')+
  p('M-17-17H16V-12H-17Z','#efae61')+sprig(0,-17))+
 art('word2',p('M-5-14Q-17-32 3-45M3-13Q16-27 6-35','none','#405c2b',3)+sprig(3,-43)+sprig(-6,-31))+
 art('word3',p('M-24-33L-20-38H20L24-33L19-25H-19Z','#8f4424')+
 p('M-4-31H5V-10H8V-8H-8V-10H-4Z','#c08039')+
 p('M-23-30L-20-40Q-7-44 0-39Q8-44 19-40L23-30Q9-32 0-27Q-9-32-23-30',cream)+
 p('M0-38V-28M-16-37l11 1m-12 2 12 1m10-3 11-1m-11 4 12-1','none','#b78543',1.15)+
 p('M2-35l3 1-1 14-2-3-3 2Z','#aa3224'))+
 art('word4',grapes(-16,-28,.65)+grapes(17,-28,.62))+
 art('word5',p('M-8-3H8M-3-10H3M-19-28L-3-25H3L19-28','none',gold,2.4)+
 p('M0-49v-11m-6 12-5-9m-1 11-9-6m27 4 5-9m1 11 9-6','none','#784819',3)+
 p('M0-49v-11m-6 12-5-9m-1 11-9-6m27 4 5-9m1 11 9-6','none','#ffe47a',1.8))
}
function basket(x,y,s,tint){
 return at(x,y,s,shadow+p('M-15-15Q-14-35 0-33Q14-34 15-15','none',edge,3)+
 p('M-15-15Q-14-35 0-33Q14-34 15-15','none','#edb95d',1.4)+
 '<ellipse cy="-16" rx="19" ry="5" fill="#714023"/>'+
 '<use href="#vine-bunch1" transform="translate(-6 -26) scale(.7)"/><use href="#vine-bunch0" transform="translate(6 -29) scale(.8)"/>'+
 p('M-19-16Q0-9 19-16L13-1Q0 3-14-1Z','#e89a41')+
 row(5,i=>p(`M${-13+6*i}-13l${2-i} 12`,'none','#934c27',1.6))+
 row(3,i=>p(`M${-18+2*i} ${-15+5*i}q${18-i*2} 6 ${36-i*4} 0`,'none',i===1?tint:cream,2)))
}
export function vineyardDetails(n,flags,ground=false){
 const part=(id,art)=>flags.has(id)?`<g data-vine-tier="${id}">${art}</g>`:''
 if(ground)return part('grow3',water)+part('grow4',terrace)
 return part('grow1',shears)+part('grow2',beds)+part('grow5',plenty)+
  at(n<12?1235:1076,n<12?746:734,.89,reading(flags))+
  part('cap1',basket(1043,807,.84,'#2e827b'))+
  part('cap2',basket(1017,805,.63,'#bc3f33'))+
  part('cap3',basket(1069,813,.72,'#36795d'))
}
