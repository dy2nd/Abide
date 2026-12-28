// Ground level is (0,0) in all three plots. The moving parts rotate around
// the neck or casting hand. Feet, shadows, fences and boat stay anchored.
const ink='#623828',white='#fff2ca',wood='#c27f4a'
const p=(d,fill='none',stroke=ink,w=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const oval=(x,y,rx,ry,fill,stroke='none')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width=".85"/>`
const g=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const shade=(x,y,rx)=>'<g opacity=".3">'+oval(x,y,rx,rx*.22,'#50351f')+'</g>'
const rotate=(animated,pivot,values,duration,phase,art)=>animated?`<g><animateTransform attributeName="transform" type="rotate" values="${values.map(a=>a+' '+pivot).join(';')}" dur="${duration}s" begin="-${phase}s" repeatCount="indefinite"/>${art}</g>`:art
function fence(width){
 const n=Math.round(width/13)
 return p(`M0-9h${width}v3H0Z`,wood)+repeat(n+1,i=>g(i*width/n,0,1,p('M-1.6 0v-12L0-14l1.6 2V0Z',white)))
}
function shelter(blue){
 return p('M-28 0V-36H8L24-54L39-33V-6L8 4Z',blue?'#fbe7b2':'#b54e31')+
 p('M8 4V-34L24-53L39-33V-6Z',blue?'#ce9868':'#943627')+
 p('M-24-27L4-23V0L-24-1Z','#593624')+
 p('M-29-31L-24-30V1L-29 0ZM3-29L9-28V4L3 3Z',wood)+
 p('M14-14v-11l18-5v10Z','#593624')+
 p('M13-18L33-24M23-16V-28','none',white,1.7)+
 p('M-29-31L9-26M-17-32L-26-23M9-24L2-28','none',wood,2.1)+
 p('M-34-34L-16-59L26-53L8-28Z',blue?'#2d6766':'#96442a')+
 repeat(4,i=>g(-16-i*4.5,-59+i*6,1,repeat(7,j=>p(`M${6*j} ${j*.83}l6 .83-4 6q-4 2-6-1Z`,blue?(j%2?'#438585':'#509491'):(j%2?'#d45d31':'#ea823e'),ink,.65))))+
 p('M8-28L25-52L42-30','none',ink,3)
}
function ewe(animated,x,y,s,phase){
 const face=p('M-13-10Q-21-17-22-11Q-21-8-17-9M-13-11Q-7-15-6-11Q-6-8-10-9',wood)+
 oval(-14,-8,4.8,5.4,'#714237',ink)+oval(-14,-12,5,2.7,white,ink)+oval(-16,-8,.8,.8,white)+oval(-12,-8,.8,.8,white)
 return g(x,y,s,shade(-1,0,13)+p('M-8-9v9m4-9v9M6-9v9m3-9v9','none',ink,2)+
 p('M-12-8Q-16-15-9-15Q-6-21 1-17Q7-20 10-14Q17-12 12-7Q10-1 3-4Q-2 0-8-4Q-13-3-12-8',white)+
 p('M2-10Q6-15 8-10Q8-8 6-9','none','#d7a876')+rotate(animated,'-9 -10',[0,-38,-45,-38,-45,0,0,0],4.8+phase/3,phase,face))
}
function hen(animated,x,y,s,chick,phase){
 const tint=chick?'#ffc743':white
 return g(x,y,s,shade(1,0,9)+p('M-3-4v4h-2m8-4v4H1','none','#73331b',1.4)+
 p('M-7-9Q-6-15 4-11L10-16L10-11L13-12Q12-5 6-5Q-2 3-7-9Z',tint)+
 p('M-3-8Q0-11 6-9Q2-3-3-8Z',chick?'#e89221':'#bb642e')+
 rotate(animated,'-4 -8',[0,0,-63,0,-61,0,0,0,0],3.6+phase/3,phase,
 (!chick?p('M-10-16Q-12-22-8-19Q-5-23-5-18Q0-19-4-15Z','#d94d28'):'')+
 oval(-7,-13,4.5,5,tint,ink)+p('M-11-14l-5 2 5 1Z','#ffa523')+oval(-9,-14,1,1,ink)))
}
function coop(up,animated){
 return shade(-5,-1,38)+g(-13,-8,.78,shelter(false))+
 p('M-28-9l12 1-11 17-15-1Z','#d69959')+p('M-30-4l11 1m-15 4 11 1m-14 3 11 1')+
 g(17,-7,.72,fence(up?52:30))+hen(animated,6,4,.97,false,.5)+hen(animated,26,1,.86,false,2)+
 (up?hen(animated,41,6,.55,true,.1)+hen(animated,51,2,.54,true,1.2)+g(42,12,.59,fence(23)):'')
}
function sheep(up,animated){
 return g(-40,-12,.86,fence(85))+(up?g(-23,-7,.56,shelter(true)):'')+
 ewe(animated,-15,1,.91,.4)+ewe(animated,16,-1,.85,2.4)+
 (up?ewe(animated,5,9,.52,1)+ewe(animated,32,5,.5,3.6):'')+
 g(-39,10,.58,fence(28))+g(25,13,.5,fence(34))
}
function fishing(up,animated){
 const boat=p('M-106-7Q-87-16-64-11L-59-9Q-62 2-96 2Z','#e29d50')+
 p('M-106-7Q-82-2-59-9Q-68 14-97 5Z','#944028')+
 p('M-101 0Q-85 5-65-2','none',white,1.6)+p('M-82-15L-74 10','none','#884f2c',2)
 const dock=repeat(11,i=>g(-77+i*5.8,-21,1,p('M0-4L6-5L7 9L1 10Z',wood)))+
 p('M-76-14v6M-75-28v5M-40-28v6','none',ink,4)
 const fisher=shade(-45,-14,9)+p('M-47-23l-6 6-2 5m11-10 1 7-8 2','none',ink,3)+
 p('M-46-34Q-38-31-40-20L-49-22Z','#297477')+oval(-46,-35,4,5,'#ce8752',ink)+
 p('M-54-37l4-2q5-10 8 0l4 2Z','#eab94c')+
 oval(-48,-35,.7,.7,ink)+p('M-43-28l-6 2-2-3','none','#e29e63',2.2)+
 rotate(animated,'-49 -28',[0,0,0,43,50,0,0,0,0],6.7,0,p('M-49-28Q-78-63-92-47','none',ink,1.4)+p('M-92-47L-98-17','none',white,.8))
 return oval(-11,0,52,13,'#8caa58')+oval(-27,1,30,9,'#e2bc77')+
 p('M-107 9q8 3 15 0m23 2q5 1 10-1m-36-23h7','none','#c0efe2',1.8)+
 (up?dock+boat:oval(-47,-8,12,8,'#b6a180',ink))+
 g(7,-4,.94,shelter(true))+p('M-14-5V-24h22V-3Z','#855530')+
 p('M-11-22v17m5-17v17m5-17v17m5-17v17','none','#dab17b')+fisher
}
export function animalSite(id,upgraded=false,animated=false){
 return ({sheep:(u,a)=>g(-3,-3,1,sheep(u,a)),coop,fishing})[id]?.(upgraded,animated)||''
}
