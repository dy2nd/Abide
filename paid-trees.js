// Plot numbers are permanent purchase IDs. Coordinates mark the trunk base.
export const plots=[
 [925,666,.47],[1260,734,.45],[1212,476,.47],[1262,477,.55],[851,483,.48],[1298,925,.47],
 [640,669,.54],[671,613,.61],[1584,424,.63],[1564,470,.55],[1006,921,.43],[1049,926,.42]
]
const path=(d,fill,stroke='none',w=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const group=(x,y,s,art)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`
const bark=path('M-12 0Q-3-5-6-23L-28-47L-19-43L-7-33L-13-58L0-34L14-63L8-39L30-55L4-24Q0-6 12 0L3-2L-3 1Z','#97512c','#5d3926',1.6)+
 path('M-8-3Q-2-7-3-24L-17-38L0-26Q2-14-8-3','#eab36e')
function cluster(fig,i){
 const colors=fig?['#315633','#528034','#91ad39','#bbcb55']:['#284e42','#477155','#86a566','#d3d68b']
 const [low,mid,light,tip]=colors
 const leaves=Array.from({length:10},(_,j)=>{
  const x=(i*3+j*11)%34-17,y=(j*7+i*9)%19-13
  return group(x,y,1,path(j%2?'M0 0Q-6 1-8-6Q-2-5 0 0':'M0 0Q1-7 8-6Q5 0 0 0',j%3?light:tip))
 }).join('')
 return path('M-21 3Q-29-8-16-10Q-12-22 0-16Q13-21 17-9Q29-6 21 4Q15 13 5 9Q0 18-9 10Q-21 13-21 3',low)+
 path('M-23-4Q-20-14-12-11Q-6-22 2-16Q17-18 18-8L24-4L15 0L20 4L9 2Q3 9-5 5L-10 8L-15 0L-23 2Z',mid)+leaves+
 (fig?path('M5 1Q5 5 8 6A4 4 0 1 1 1 6Q5 3 5 1','#743c65','#512847')+path('M4 5L2 8','none','#f1b3b4',1.5):path('M-4 3l2 2m7-5 1 2','none','#c4bb52',2))
}
function cypress(){
 return path('M-5 0L0-60L5 0Z','#603826')+
 path('M1-101Q-4-91-8-65L-10-68Q-19-40-15-25Q-12-10 0-10Q20-11 16-44L13-41L8-76L7-69Z','#204e37','#343f23',1.4)+
 path('M1-97L-9-58L-6-60L-14-32L-12-37L-7-18L-4-39L1-28L2-60L8-47L4-77Z','#507437')+
 path('M0-88L-6-63L-2-68L-4-52L0-57L-7-32L-7-48L-9-47Z','#90a344')
}
export function silhouette(species,plot=0){
 const fig=species==='fig'
 const crown=fig?[[-22,-46,.96],[21,-50,1],[3,-75,1],[-13,-63,1.1],[16,-64,.89],[1,-48,.96]]:[[-25,-47,.87],[26,-56,.9],[-8,-60,.75],[7,-73,1.09],[14,-52,.7]]
 const art=species==='cypress'?cypress():bark+crown.map(([x,y,s],i)=>group(x,y+((plot+i)%3)*2,s,cluster(fig,i))).join('')
 return `<ellipse cx="7" cy="-1" rx="${species==='cypress'?21:32}" ry="6" fill="#5b4621" opacity=".32"/><g transform="scale(${plot%2?-1:1} 1)">${art}</g>`
}
export function paidTrees(flags){
 return plots.map(([x,y,scale],i)=>{
  const species=['olive','fig','cypress'].find(kind=>flags.has('tree'+i+kind))
  return species?`<g data-planted="tree${i}${species}">${group(x,y,scale,silhouette(species,i))}</g>`:''
 }).join('')
}
