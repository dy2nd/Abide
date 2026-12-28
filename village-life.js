// Property art ID, road, cycles per crossing, seconds per cycle, phase, size,
// portrait, then the stationary pose sampled along the road at that phase.
// Keeping explicit coordinates allows static exports without a DOM.
const walks = [
  [1, 'M921 568 Q1020 497 1130 520', 10, 1.21, 0.13, 0.95, florist, 971, 539],
  [5, 'M1290 557 Q1400 574 1530 498', 10, 1.54, 0.68, 1.05, shepherd, 1448, 537],
  [12, 'M777 712 Q886 712 936 785 T1070 853', 16, 1.04, 0.21, 0.88, picker, 910, 756],
  [21, 'M1510 842 C1556 932 1630 995 1767 958', 14, 1.32, 0.64, 0.95, baker, 1681, 968],
  [45, 'M611 1042 Q648 1134 807 1119 T1001 1132', 17, 1.36, 0.35, 1.03, angler, 877, 1114],
  [100, 'M1208 1409 Q1367 1439 1537 1358', 14, 1.31, 0.75, 1, potter, 1377, 1410],
  [250, 'M1770 1225 Q1919 1153 2100 1193', 15, 1.5, 0.19, 0.95, reader, 1892, 1186],
  [550, 'M1987 1010 Q2189 1014 2370 969', 16, 1.17, 0.83, 1, musician, 2118, 1007],
]

function animation(type, values, duration, start=0) {
  return `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${duration}s" begin="${start}s" repeatCount="indefinite"/>`
}

// Feet bear weight through the first half of the cycle, then lift and
// swing through under bent knees. One full cycle carries the walker ~24px.
function leg(far, period, animated) {
  const poses = [[5,-8,6,-2],[3,-8,0,-2],[-1,-9,-6,-2],[4,-10,-2,-5],[5,-8,6,-2]]
  const limb = ([x,y,u,v]) => `M0-19 L${x} ${y} ${u} ${v}`
  const shoe = ([,,u,v]) => `M${u} ${v} l4 0`
  const segment = (shape, color, width) => `<path fill="none" stroke="${color}" stroke-width="${width}" d="${shape(poses[far?2:0])}">
    ${animated?`<animate attributeName="d" values="${poses.map(shape).join(';')}" dur="${period}s" begin="${far?-period/2:0}s" repeatCount="indefinite"/>`:''}
  </path>`
  return segment(limb, far?'#814a32':'#b56d42',5) + segment(shoe,'#492f26',4)
}

// Original portraits, in local units with the soles on y=0. No shared SVG
// IDs so several maps and widget crops can sit side by side.
const ink='#61372a', ivory='#fff1cb', gold='#ffc85c', coal='#39252a'
const shape=(fill,d,stroke=ink,width=.96)=>`<path fill="${fill}" d="${d}" stroke="${stroke}" stroke-width="${width}"/>`
const wash=(fill,d)=>`<path fill="${fill}" d="${d}"/>`
const line=(color,d,width=1)=>shape('none',d,color,width)
const oval=(color,x,y,rx,ry=rx)=>`<ellipse fill="${color}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`
const group=(transform,art)=>`<g transform="${transform}">${art}</g>`
const eye=(x,y,r=1.6)=>oval(coal,x,y,r*.81,r)+oval('#fff',x+.3,y-r*.4,r*.29)
const swing=(animate,seconds,angles,art)=>`<g>${animate?animation('rotate',angles,seconds):''}${art}</g>`
const flower=(x,y,r,c)=>group(`translate(${x} ${y}) scale(${r})`,
  [0,72,144,216,288].map(a=>group(`rotate(${a})`,oval(c,0,-.58,.42,.6))).join('')+oval('#f5a92d',0,0,.44))

function florist(motion,period){
  return shape('#593029','M-12-43Q-18-55-4-60Q11-60 11-48L4-39L-8-34Z')+
    shape('#cb4f32','M-10-33Q-10-42 5-40Q11-37 8-29Q11-21 16-11Q8-7-3-9L-19-11Q-10-22-10-33Z')+
    wash('#943431','M-11-28Q-9-23-14-13L-8-12L-4-23L-4-11L0-10L5-29Z')+
    shape(ivory,'M2-29H9Q10-22 14-15Q8-11 0-14Z','#ad5434')+
    line(gold,'M-15-14L-2-12M-11-29L8-30',1.8)+
    line(ivory,'M-13 -16l2 -2 1 2 2 -1 1 2 2 -1 1 2M3 -17l2 -2 2 2 2 -3',1.15)+
    shape('#fcdd87','M-12-39L8-40L5-34Q-4-31-12-39Z')+
    swing(motion,period,'-6 -11 -46;6 -11 -46;-6 -11 -46',
      shape('#5c3027','M-9-50Q-19-48-15-42Q-21-39-17-35Q-22-30-18-27L-22-20Q-13-20-15-28Q-11-30-13-35Q-9-38-11-42Q-6-44-9-50Z')+
      line('#b6673a','M-14-44l2 2m-4 3 2 3m-3 3 1 2',1.6)+
      shape('#39817a','M-17-27L-23-30L-22-24L-16-26L-12-23L-11-29Z'))+
    shape('#f6b47d','M-6-50Q4-60 11-53L12-48L14-46L12-45Q12-38 4-38Q-3-38-5-43Q-11-44-9-48Q-8-50-6-48Z')+
    wash('#713927','M-10-49L-11-54L8-57Q4-51-1-50L-4-46L-6-49Z')+
    oval(gold,-6,-43,1.6)+oval('#e77a5a',2,-44,2.6,1.6)+eye(7,-47,1.95)+
    line(ink,'M5-50Q6-51 8-51M7-42Q9-40 11-43M8-48l1-1')+
    shape('#eeb155','M-13-54Q-13-68-1-66Q9-66 11-56Z')+
    line('#ffdf89','M-9-60Q-6-65 0-64',2)+line('#21716c','M-12-57L10-58',4)+
    shape('#ffe294','M-23-52Q-20-56 10-57Q22-57 21-55Q19-52-13-51Q-22-50-23-52Z')+
    flower(-9,-57,4,'#ff7650')+
    swing(motion,period,'-3 -6 -34;3 -6 -34;-3 -6 -34',
      line('#784929','M7-21Q16-43 28-22',2)+
      wash('#49734b','M14-19L2-29Q9-32 16-25Q14-35 22-36L21-27Q25-34 34-31L25-20Z')+
      flower(23,-28,4.4,'#fff6d9')+flower(29,-24,3.5,'#ff9e60')+flower(13,-24,4,'#fff')+flower(19,-24,4,'#eb512e')+
      shape('#b4662f','M6-22H30Q29-10 18-10Q7-10 6-22Z')+
      line('#e69845','M11-20L14-12M17-20L18-12M24-20L22-12',2)+
      line('#ffd378','M7-21H29M10-17H26M13-14H23',1.7)+
      line('#f6b47d','M-6-34Q-7-21 8-25',5)+
      shape('#fff1d5','M-9-37Q-2-39-2-32L0-29L-6-25Q-15-30-9-37Z')+
      line('#daa867','M-6-26L-1-29',2)+oval('#f6b47d',8,-25,3.2))
}

function shepherd(motion,period){
  return shape('#a8472a','M-6-44Q-15-42-17-27L-22-14L-7-17L4-39Z')+
    line('#ef9b4d','M-18-18L-14-28',2)+
    shape('#347472','M-8-42Q5-46 10-37L14-13Q2-9-13-13L-11-31Z')+
    wash('#224b4d','M-11-35L-5-31L-7-16L-2-24L-2-13L-13-14Z')+
    line('#ffcf68','M-10-16Q-2-14 12-16M4-16L5-35',1.7)+
    line('#cf7555','M-19 -15l3 -5 2 2 3 -5M-18 -18l3 -5 2 2 2 -5',1.2)+
    line('#fff3bd','M-8 -18l3 -2 2 2 2 -2 2 2M7 -18l1 -2 2 2')+
    line('#713e24','M-9-28H11',4)+
    shape('#844329','M-11-28H0L-1-20H-10Z')+oval(gold,-5,-25,1.2)+
    shape('#af6740','M-6-56Q7-63 13-56L14-51Q22-47 14-46L12-38L-4-40L-6-46Q-12-47-10-51L-6-50Z')+
    shape('#dfd5b6','M-11-55L-4-56L-3-47Q2-41 6-46Q12-48 16-43L14-35L9-30L10-34L4-31Q-5-36-5-46Q-10-53-11-49Z')+
    wash('#fffbe5','M-1-41Q4-38 6-42L13-42L12-37L9-39L6-35L5-39L3-37Z')+
    line('#fff4d9','M4-53Q6-55 10-54',2.5)+
    line(coal,'M5-50Q7-52 9-50M7-43Q10-41 13-43',1.25)+
    shape(ivory,'M-12-44L-15-56Q-14-68-3-68Q13-70 15-57L-5-55L-7-47L-9-39Z')+
    wash('#dbb78c','M-14-57Q-4-61 9-59L-8-55L-10-45Z')+
    line('#82372b','M-14-58Q2-64 14-60',3.6)+line(gold,'M-13-59Q1-64 13-61',1)+
    swing(motion,period,'-6 20 -31;8 20 -31;-6 20 -31',
      line('#643922','M20-3L20-52C20-62 31-61 28-53',3.8)+
      line('#bf8047','M19-6V-52Q20-60 25-58',1.3)+line('#ffa954','M19-40L21-39M19-37L21-36',2)+
      line('#b56c46','M-6-35Q-5-20 19-33',6)+
      shape('#488e86','M-7-40Q-3-38 0-31L6-31L7-23Q-8-22-11-32Q-13-39-7-40Z')+
      line(gold,'M3-30L4-24',2)+oval('#ca8056',20,-32,3.7)+line('#935032','M20-33H23M20-31H23'))
}

function picker(motion,period){
  const curls=[[-10,-39],[-12,-45],[-9,-51],[-4,-53],[3,-53],[8,-50],[11,-47]]
  const grapes=[[16,-24],[23,-23],[19,-19],[25,-19],[21,-15],[17,-14],[20,-11]]
  return shape('#4f6855','M-9-25H9L11-14L3-12L0-16L-4-12L-12-15Z')+
    shape('#ffbe42','M-10-33L5-36Q12-35 11-23L-12-21Z')+
    line('#ee782e','M-10-25L9-27M-8-30L7-32',2)+
    shape('#b76b46','M-10-44Q-7-56 10-48Q13-44 13-39Q14-31 4-31Q-5-30-8-37Q-15-39-10-44Z')+
    oval('#df7756',1,-38,3,1.9)+oval('#d3774c',12,-40,2,1.4)+eye(6,-41,2.1)+eye(11,-42,1.55)+
    shape('#67312b','M4-36Q7-35 10-37Q9-31 4-36Z')+
    curls.map(([x,y])=>oval('#36212a',x,y,5.7)+oval('#643735',x-2,y-2,2.3,1.4)).join('')+
    oval('#cb8154',-7,-40,2.6)+
    shape('#397c76','M-14-49Q-8-56 6-54L8-50Q-6-52-13-46Z')+
    shape('#28716c','M-11 -50L-21 -53L-18 -48L-24 -45Q-17 -42-11 -50Z')+
    line('#98d1a6','M-12 -49l-6 3M-8 -52l5 -1',1.25)+
    swing(motion,period,'22 -7 -29;-14 -7 -29;22 -7 -29',
      line('#b86f42','M-7-29L-15-17',5)+oval('#cb8154',-15,-17,3.2)+
      shape('#ffcf68','M-11-33Q-5-34-5-29L-8-23L-16-26Z'))+
    line('#c78158','M9-30L15-27L20-32',5)+oval('#cb8154',20,-32,3)+
    swing(motion,period,'5 21 -32;-8 21 -32;5 21 -32',
      line('#633e25','M19-33L22-22',2)+
      wash('#54843a','M21-26Q24-34 34-31Q31-23 21-26Z')+
      grapes.map(([x,y])=>shape('#744e7d',`M${x-3.3} ${y}a3.3 3.3 0 1 0 6.6 0a3.3 3.3 0 1 0-6.6 0`,'#483052',.7)+oval('#c39fbc',x-1,y-1,1)).join(''))
}

function baker(motion,period){
  return shape('#a94c2c','M-8-40Q-18-34-14-15Q1-12 15-16Q20-42-8-40Z')+
    shape('#fff2ca','M-3-38L6-39Q17-33 17-13L-5-12L-2-28Z','#ae774b')+
    line('#e5c08b','M-1-20Q7-18 11-21L12-16L0-15Z',1.4)+
    line('#af4a26','M-3 -14l17 -1M11 -30l3 9M12 -26l-3 -1m4 3l2 -3',1.3)+
    shape('#d38a58','M-11-53Q5-62 13-53L15-49Q23-44 15-44Q15-35 3-36Q-11-37-11-53Z')+
    wash('#522824','M-12-51L-2-52L-4-47L-4-40Q-13-41-12-51Z')+
    oval('#e5a577',-5,-45,3.2)+oval('#bf6142',2,-44,3,2)+
    eye(9,-49)+line('#512429','M6-52L10-51',2)+line('#743024','M9-40Q11-39 13-41')+
    shape('#512429','M11-44Q9-40 2-42L5-43Q7-47 11-45Q14-47 18-43Q16-41 11-44Z')+
    shape(ivory,'M-11-51L-13-56Q-22-61-15-67Q-11-71-6-68Q-1-76 8-69Q20-70 17-61L12-53Z')+
    line('#dbb37b','M-13-56L13-58M-6-59L-8-63M2-59L3-65',1.7)+
    shape('#d74a29','M-9-40L4-36L-3-33L-14-38Z')+
    swing(motion,period,'-2 -8 -32;2 -8 -32;-2 -8 -32',
      line('#82462c','M7-25H40',3.8)+line('#d6924f','M7-26H39',1.5)+
      shape('#cd7428','M10-27Q11-35 22-35Q37-37 38-27Z')+
      wash('#fbb342','M12-30Q19-37 33-33L36-30Z')+
      line('#fff1b4','M17-33L20-30M23-34L26-31M29-34L32-31',2.4)+
      line('#d5895a','M-7-33Q-4-15 14-23',6.5)+
      shape(ivory,'M-12-36Q-5-41 0-30L3-26L-5-20Q-17-27-12-36Z')+
      line('#e9c99e','M-6-23L1-28',2)+oval('#e69c65',15,-23,4))
}

function angler(motion,period){
  return shape('#27575d','M-10-29Q-2-35 9-27L11-12H3L-1-17L-4-12H-12Z')+
    line('#89afa5','M-10-14H-5M4-14H10',2)+
    shape('#82b7a8','M-10-28L-7-43L5-42Q11-38 9-27Z')+
    shape('#43614a','M-10-42L0-43L-2-21L-13-23Z')+
    line('#fec258','M-9-24L-5-25L-4-20',1.6)+
    shape('#935034','M-9-58Q8-67 11-53L14-50L11-49Q11-41 0-41Q-10-43-9-58Z')+
    shape('#402328','M-11-57L-2-58L-5-51Q1-41 12-49Q16-37 4-38L-2-41L-11-48Z')+
    oval('#be7748',-5,-50,3)+eye(7,-52)+line(coal,'M4-55L9-56',1.5)+line(ivory,'M6-46L9-46',1.2)+
    shape('#b6462d','M-13-61Q-9-74 5-66L12-58L-11-54Z')+
    line('#fc9d52','M-9-62L-6-65M-4-63L-2-66',1.4)+
    shape('#d65631','M-13-60L10-62L13-57L-13-54Z')+
    line('#ffbb70','M-9 -58l3 -1 2 2 2 -3 2 2 2 -3 2 2 2 -2 2 1',1.2)+
    swing(motion,period,'-3 -4 -36;4 -4 -36;-3 -4 -36',
      line('#754626','M-33-62L17-27',3)+line('#f0ac4d','M-33-63L17-28',1.1)+
      line(ink,'M-32-61L-27-36M-32-61L-21-36')+
      shape('#c08243','M-33-38L-15-37L-16-22L-31-22Z')+
      line('#ffd18a','M-31-34H-17M-31-29H-17M-30-25H-18M-27-36L-26-24M-21-36V-24',1.6)+
      line('#a45d39','M-6-38Q-5-20 11-32',5.8)+
      shape('#9bcec0','M-9-41Q-3-42-1-34L2-30L-4-25Q-16-36-9-41Z')+
      oval('#bb7044',11,-32,3.7)+line('#7e432f','M10-34L13-32M9-32L12-30'))
}

function potter(motion,period){
  return shape('#873d37','M-11-44Q-7-64 6-60L10-48L1-35L-17-30Z')+
    shape('#3d7471','M-10-35Q-8-42 5-40Q12-34 9-29L17-9Q-2-6-18-10L-10-27Z')+
    wash('#234d52','M-9-28L-16-11L-9-10L-3-26L-5-10L1-9L1-27Z')+
    line('#ffc45f','M-14-13Q-1-10 15-13M-10-28L8-30',2.8)+
    line('#fbf1c6','M-11-16L-7-18L-4-15L0-17L3-14L6-17L11-16',1.2)+
    shape('#e6a06b','M-7-53Q4-58 9-53L11-49L14-46L11-45Q11-37 1-39L-7-45Z')+
    line('#793729','M5-50Q7-52 9-51M7-42L10-43')+eye(7,-47)+oval('#d47556',2,-44,2.6,1.5)+
    shape('#ae362c','M-14-33Q-13-42-12-54Q-5-64 11-56L13-52Q1-55-5-45L-4-33L-20-26Z')+
    line('#ffbb58','M-16-31L-8-35L-8-47Q1-57 11-54',2)+
    oval(gold,-4,-43,1.6,2.8)+
    swing(motion,period,'-4 -7 -34;4 -7 -34;-4 -7 -34',
      line('#ae542c','M13-30C2-38 2-19 11-21M22-30C34-38 33-19 25-21',3)+
      shape('#d96837','M11-37H23L21-31C39-20 17-7 11-16Q1-25 13-31Z')+
      wash('#f08e4c','M12-29L19-30Q26-29 23-19Q13-12 9-24Z')+
      line('#ffdfa2','M10-26H26M11-21H25M12-35H22',1.8)+
      line('#82442f','M11-24L14-22L17-25L20-22L24-24',1.2)+
      line('#edab76','M-8-33Q-7-15 14-19',5.5)+
      shape('#ed9952','M-11-36Q-5-41-3-31L0-25L-7-22Q-13-29-11-36Z')+
      oval('#f4b782',14,-19,3.2))
}

function reader(motion,period){
  return shape('#855145','M-10-39Q3-45 10-32L14-10Q4-6-18-10L-11-24Z')+
    line('#eca959','M-15-13L-5-12L11-13',1.8)+
    shape('#536942','M-14-36Q-9-43 3-41L12-33L6-24L-17-22Z')+
    line('#afbd6e','M-15-25L2-27L-10-35',2)+
    oval(ink,-3,-31,3.2)+oval(gold,-3,-31,2.5)+oval('#337371',-3,-31,1.4)+
    oval('#77675e',-13,-57,7.7)+oval('#d3b8a3',-15,-59,4)+
    shape('#e4a576','M-5-53Q7-56 12-46L14-42L10-42Q7-35-1-38L-8-46Z')+
    shape('#a6988b','M-9-38Q-20-53-6-59Q7-64 14-51Q9-47 1-53L-5-44L-8-46Z')+
    line('#fff1da','M-12-49Q-11-58-2-57M-9-47Q-8-54-3-54',1.7)+
    oval('#f1b177',-6,-45,3)+oval(ivory,-6,-42,1.8)+eye(6,-45,1.25)+
    line(coal,'M-4-46L2-45M2-45a4 4 0 1 0 8 0a4 4 0 1 0-8 0M10-44Q14-49 15-44Q15-41 12-41')+
    line('#843d2e','M4-41L6-40')+
    swing(motion,period,'-3 0 -30;3 0 -30;-3 0 -30',
      shape(ivory,'M6-32L14-30L27-38L24-22L15-18L7-21Z')+
      shape('#236466','M2-31L14-27L27-34L24-21L15-17L5-20Z')+
      line(gold,'M14-27L15-18M19-27L23-29M19-25L22-26')+
      line('#e4a576','M-7-33Q-6-18 10-22',5)+
      shape('#789251','M-11-34Q-6-38-4-31L-1-25L-6-21Q-14-25-11-34Z')+
      oval('#f4ba89',10,-22,3.5))
}

function musician(motion,period){
  return shape('#8d4435','M-10-28L10-29L11-14L1-13L-1-18L-4-12L-12-15Z')+
    shape('#ffbd55','M-10-36Q-8-43 5-41L11-25L-12-22Z')+
    line('#ad5129','M-10-26L8-29',2)+
    shape('#6f3927','M-11-52Q-2-68 9-55L11-51L14-48L11-46Q12-39 3-39Q-8-38-11-52Z')+
    line('#342024','M4-49Q6-52 9-49',1.6)+line('#fff3cc','M5-44Q7-42 10-45',1.6)+
    oval('#9e5338',1,-46,2.7,1.8)+
    shape('#37232a','M-12-40Q-21-43-16-50Q-21-57-14-61Q-13-68-5-65Q2-72 8-63Q20-63 15-54Q11-51 5-56Q1-49-5-51Q-3-42-12-40Z')+
    line('#6a3f38','M-13-54Q-12-60-7-58M-3-61Q0-65 4-61M-14-47Q-11-43-9-48',2.3)+
    oval('#ad633e',-4,-48,3)+oval(gold,-5,-45,1.5)+
    shape('#3c8077','M-10-41Q1-39 8-40L4-34L-6-36L-19-32L-16-37L-22-39Z')+
    swing(motion,period,'-4 -5 -32;5 -5 -32;-4 -5 -32',
      line('#9f5636','M9-32L17-27L22-37',5)+
      line('#703923','M6-26L30-43',5)+line('#ffc05e','M7-25L31-42',1.6)+
      line(ink,'M23-42L28-36M26-44L31-38',2)+
      shape('#b95d2a','M-9-15Q-15-22-4-30L10-32L13-26Q6-9-9-15Z')+
      wash('#f6af43','M-7-16Q-12-25 9-31L12-26Q2-11-7-16Z')+
      oval('#693127',5,-25,3.4)+line('#fff4b2','M-4-19L21-37M-3-17L22-35',.7)+
      oval('#a95e37',21,-36,3)+
      shape('#e29235','M-10-37Q-15-33-12-27L-5-29Q-4-38-10-37Z')+
      line('#a86141','M-9-29L-2-23',5)+oval('#c97c52',0,-22,3.6))
}

function walker([,path,cycles,period,phase,size,portrait,x,y], animated) {
  const time = 2*cycles*period
  const start = -phase*time
  const position = animated?'':`transform="translate(${x} ${y})"`
  const turn = animated?`<animateTransform attributeName="transform" type="scale" calcMode="discrete" values="1 1;-1 1" keyTimes="0;.5" dur="${time}s" begin="${start}s" repeatCount="indefinite"/>`:''
  return `<g ${position}>
    ${animated?`<animateMotion path="${path}" calcMode="linear" keyPoints="0;1;0" keyTimes="0;.5;1" dur="${time}s" begin="${start}s" repeatCount="indefinite"/>`:''}
    <ellipse cx="4" rx="17" ry="4" fill="#75492f" opacity=".29"/>
    <g transform="scale(${size})"><g transform="scale(${phase>.5?-1:1} 1)">
      ${turn}
      ${leg(true,period,animated)}${leg(false,period,animated)}
      <g>
        ${animated?animation('translate','0 0;0 -1.4;0 0',period/2):''}
        ${portrait(animated,period)}
      </g>
    </g></g>
  </g>`
}

// At the end of the grazing motion a butterfly settles beside the lamb.
// The moving map, paused map and still widget share the opening pose.
function butterfly(animated){
  const wing=shape('#377473','M0 0C-4 -11 -13 -11 -8 -3L-6 -1Q-11 5 -4 5L0 1Z',coal,1)+
    wash('#8ae0c4','M-1 -1Q-8 -12 -8 -6Q-8 -3 -1 -1M-2 1L-7 1Q-6 6 -2 1')+
    line('#fdf8d9','M-8 -5L-7 -4M-6 3L-5 3',1.25)
  const flutter=animated?'<animateTransform attributeName="transform" type="scale" values="1 1;.42 1;1 1" dur=".48s" repeatCount="indefinite"/>':''
  const drift=animated?'<animateMotion path="M0 0C-16 -14 -22 -4 -9 10Q-2 16 -1 19C-8 18 -28 1 0 0" dur="8.1s" keyTimes="0;.35;.47;.76;1" keyPoints="0;.40;.55;.55;1" calcMode="linear" repeatCount="indefinite"/>':''
  return group('translate(-61 -32) rotate(-14)',
    '<g>'+drift+'<g>'+flutter+wing+group('scale(-1 1)',wing)+'</g>'+
    line(coal,'M0 -3V4',2.1)+line(coal,'M0 -2L-2 -7M0 -2L2 -6',.85)+'</g>')
}

// The tutorial borrows the map portrait in local coordinates. Pose the
// joints separately so the feet stay planted and the bell follows the nod.
export function guideLamb(animated=true,greeting=false){
  return '<g stroke-linecap="round" stroke-linejoin="round">'+lamb(animated,true,animated&&greeting)+'</g>'
}

// The wrist traces an arc outside the cheek. The knee lifts first, then
// holds the weight of the foreleg as the hoof swings out and back twice.
function wavingLeg(pose){
  // Seconds, knee x/y, hoof angle relative to straight down, extension.
  const keys=[
    [0,-16,-11,0,1],[.8,-16,-11,0,1],
    [.89,-20,-12,24,1],[1.08,-35,-22,148,1.36],
    [1.22,-35,-21,106,1.36],[1.37,-35,-22,151,1.36],
    [1.52,-35,-21,107,1.36],[1.67,-35,-22,150,1.36],
    [1.78,-32,-17,108,1.29],[1.95,-16,-11,-3,1],[1.98,-16,-11,0,1]
  ]
  const duration=keys.at(-1)[0]
  const times=keys.map(([t])=>t/duration).join(';')
  const easing=keys.slice(1).map(()=>'.37 0 .43 1').join(';')
  function tween(attr,values,type){
    const tag=type?'animateTransform':'animate'
    return `<${tag} attributeName="${attr}" ${type?'type="'+type+'"':''} dur="${duration}s" calcMode="spline" keyTimes="${times}" keySplines="${easing}" values="${keys.map(values).join(';')}"/>`
  }
  const knee=keys.map(([t,,,angle])=>[t,angle])
  const reach=tween('transform',([,,,,s])=>'1 '+s,'scale')
  const shift=tween('transform',([,x,y])=>x+' '+y,'translate')
  const bend=tween('d',([,x,y])=>'M-16 -24L'+x+' '+y)
  const upper=(color,width)=>`<path fill="none" stroke="${color}" stroke-width="${width}" d="M-16 -24L-16 -11">${bend}</path>`
  const lower=shape('#e4a36a','M-4 0Q-4-4 0-4Q4-4 4 0L4 9H-3Z','#865036')+
    line('#ffd393','M-1 0L-1 5',1.9)
  const shoe=shape('#57342b','M-4 6Q0 5 4 7L4 10Q-1 12-6 10Q-6 7-4 6Z',ink)+
    line('#a26750','M-4 8L-2 7',1.1)
  return '<g class="pip-wave">'+upper('#865036',9)+upper('#e4a36a',7)+
    group('translate(-16 -11)',shift+pose('0 0',knee,
      '<g>'+reach+lower+'</g><g>'+tween('transform',([,,,,s])=>'0 '+((s-1)*8),'translate')+shoe+'</g>'))+'</g>'
}

// Keep hats inside the moving head group, including the little help portrait.
// Standalone SVG exports ignore page CSS, so all optional art starts hidden.
const strawHat=group('translate(-19 -60) rotate(-5)',
  shape('#dfa151','M-27 1Q-28-3-16-5L15-6Q30-3 27 1Q24 6 1 6Q-23 5-27 1Z','#874727',1.3)+
  shape('#f6c469','M-17-2Q-16-15-10-16Q-4-17 2-15Q14-18 15-10L17-2Q2 3-17-2Z','#874727',1.45)+
  wash('#d69344','M7-15Q15-17 16-4L10-2Q13-10 7-15')+
  line('#ffed9a','M-14-9Q-12-15-7-14L1-13M-14-6Q-9-5-5-5',1.6)+
  line('#c78137','M-9-11L-7-11M-4-9L-2-9M1-11H3M5-8H7M10-11H11',1.15)+
  shape('#42827a','M-16-6Q1-2 16-7L17-2Q5 3-17-1Z','#6f4428',1)+
  line('#8dc8a0','M-14-4L-7-3',1.15)+
  shape('#ffe096','M-28 0Q-28-2-23-2Q1 2 23-3Q29-4 28 0C16 7-22 5-28 0Z','#92522c',1.1)+
  line('#d69241','M-22 0L-20 1M-16 1L-14 2M-9 2L-7 3M-2 2L0 3M5 2L7 3M12 1L14 2M19 0L21 1',.9)+
  shape('#608745','M13-3Q10-9 19-11Q19-5 13-3Z','#534f2b',.8)+
  shape('#f8ae35','M11-7C12-12 17-10 15-7C21-7 18-2 15-4C17 1 11 2 12-3C8 0 6-6 11-5Q7-8 11-7Z','#93502e',.87)+
  oval('#8d482b',13,-5,1.68)+oval('#ffe497',12.5,-5.5,.65))
const daisy=(x,y,s,color)=>group(`translate(${x} ${y}) scale(${s})`,
  shape(color,'M-2-3C-3-8 3-8 2-3C7-6 8 1 3 1C8 4 2 8 0 3C-1 8-8 5-3 1C-8 2-8-5-2-3Z','#8c4837',1)+
  oval('#c65e22',0,0,2.4)+oval('#ffb52e',0,-.35,1.96)+oval('#fff6a9',-.6,-1,.8))
const sprig=shape('#679948','M-6 1Q-14-3-17-10Q-10-10-6-5Q-8-12-1-15Q2-7-3-5Q6-9 8-6Q5-1-6 1Z','#465530',1)+
  line('#b9d26d','M-7-2L-12-7M-5-3L-3-10M-3-3L2-5',1)
const flowerCrown=group('translate(-19 -60) rotate(5)',
  group('translate(-7 0)',sprig)+group('translate(7 0) scale(-1 1)',sprig)+
  line('#435731','M-21 5Q0-16 21 4',3)+line('#a9c762','M-21 5Q0-16 21 4',1.3)+
  daisy(-19,3,.68,'#fff1c2')+daisy(19,2,.7,'#ffbe6b')+
  daisy(-12,-2,.89,'#f99489')+daisy(12,-3,.97,'#f58e89')+
  daisy(0,-6,1.29,'#fffce6'))
const grapeBandana=
  shape('#673682','M-18-32L-5-43Q3-28 15-30Q12-23 4-15L-9-21Z','#53254f',1.45)+
  wash('#9556aa','M-15-32L-5-41Q2-27 13-29Q4-25 2-19L-6-22Z')+
  line('#ffe1a5','M-10-24L3-18L11-26',1.32)+
  line('#ffe1a5','M-5-35L-2-33M9-28L7-27',1)+
  shape('#a3ca70','M0-29Q-4-29-5-32Q-1-33 0-30Q1-33 5-32Q4-29 0-29Z','#51452d',.7)+
  oval('#ffe5cb',-2,-27.6,1.35)+oval('#ffe5cb',1,-27.6,1.35)+oval('#ffe5cb',-.5,-25.1,1.35)

export function pipFace(){return lamb(false,false,false,true)}
function lamb(animated,guide=false,greeting=false,faceOnly=false,outfit=null) {
  const show=(name,defaultOn)=>'<g display="'+(defaultOn?'inline':'none')+'" class="pip-'+name+'">'
  const pose=(pivot,frames,art,loop=false)=>{
    if(!animated)return art
    const duration=frames.at(-1)[0]
    const values=frames.map(([,angle])=>angle+' '+pivot).join(';')
    const times=frames.map(([t])=>t/duration).join(';')
    const ease=frames.slice(1).map(()=>'.36 0 .36 1').join(';')
    return `<g><animateTransform attributeName="transform" type="rotate" values="${values}" keyTimes="${times}" calcMode="spline" keySplines="${ease}" dur="${duration}s" repeatCount="${loop?'indefinite':'1'}"/>${art}</g>`
  }
  const wool='#fff4ce', outline='#865036'
  const hoof=(x,y,far)=>group(`translate(${x} ${y})`,
    shape(far?'#a15f3e':'#e4a36a','M-3-19Q-5-13-3-3L4-2L5-19Z',outline)+
    (far?'':line('#ffd393','M-1-11V-6',1.9))+
    shape('#57342b','M-4-5Q0-6 4-4L4-1Q-1 1-6-1Q-6-4-4-5Z',ink)+
    line('#a26750','M-4-3L-2-4',1.1))
  const gaze=x=>group(`translate(${x} 0)`,
    oval('#472826',0,0,2.85,3.5)+oval('#784238',0,1.6,1.9,1.3)+
    oval('#fffef4',-.85,-1.35,1.03)+oval('#fff0d9',1.15,.8,.51))
  const curl=(x,y,s)=>group(`translate(${x} ${y}) scale(${s})`,
    line('#e8bb85','M-4 1Q-6-5 1-5C8-5 6 4 1 3Q-2 3-1 0',1.5)+
    line('#fffef2','M-3-1Q-2-5 2-3',1.75))
  const bell=
    shape('#fbab32','M-24-22L-22-24Q-23-31-18-31Q-13-31-14-25L-12-23Q-15-20-24-22Z','#934923',1.25)+
    line('#ffec8f','M-20-26Q-20-29-18-29M-21-23L-15-24',1.6)+
    oval('#743728',-18,-21,1.85,1.5)
  const ears=
    shape('#d78f59','M-29-55Q-50-54-45-43Q-41-37-30-46ZM-9-52Q9-64 10-52Q9-44 0-44L-8-45Z',outline,1.45)+
    wash('#ffbc98','M-32-52Q-45-51-42-44Q-40-42-32-49M-6-48Q9-58 7-51Q3-46-6-47')+
    line('#ad5946','M-34-49L-39-46M1-49L5-51',1.25)
  const leftEar=shape('#d78f59','M-29-55Q-50-54-45-43Q-41-37-30-46Z',outline,1.45)+
    wash('#ffbc98','M-32-52Q-45-51-42-44Q-40-42-32-49')+
    line('#ad5946','M-34-49L-39-46',1.25)
  const rightEar=shape('#d78f59','M-9-52Q9-64 10-52Q9-44 0-44L-8-45Z',outline,1.45)+
    wash('#ffbc98','M-6-48Q9-58 7-51Q3-46-6-47')+
    line('#ad5946','M1-49L5-51',1.25)
  const face=
    show('neck',!outfit||outfit.color)+'<g class="pip-cloth">'+shape(outfit?.color||'#dc532e','M-32-38Q-13-36-5-46L0-37Q-12-22-31-29Z','#8c3422',1.5)+'</g>'+
    line('#ffa055','M-29-31Q-15-30-3-38',1.6)+
    (guide?pose('-19 -30',[[0,0],[.35,0],[.57,16],[.78,-13],[1.01,5],[1.28,-8],[1.51,5],[1.73,-2],[1.94,0]],bell):bell)+'</g>'+
    (greeting?pose('-31 -51',[[0,0],[.64,0],[.75,19],[.91,-9],[1.05,0],[1.42,8],[1.73,-5],[2.04,6],[2.23,0]],leftEar)+
      pose('-6 -49',[[0,0],[.67,0],[.78,-13],[.93,10],[1.13,0],[1.79,0],[2.02,-8],[2.25,0]],rightEar):
      guide?pose('-31 -51',[[0,0],[.47,0],[.61,22],[.78,-6],[.93,0],[5.8,0]],leftEar,true)+
      pose('-6 -49',[[0,0],[.53,0],[.66,-17],[.82,7],[.98,0],[3.79,0],[3.9,-12],[4.12,0],[5.8,0]],rightEar,true):ears)+
    shape('#e6a36c','M-36-48Q-35-64-17-58Q-1-56-5-42Q-6-29-22-30Q-38-30-36-48Z',outline,1.65)+
    wash('#f9c48b','M-34-46Q-31-58-15-54Q-5-51-9-42Q-10-32-24-31Q-35-32-34-46Z')+
    oval('#ffe6bf',-23,-37.8,10.3,6.7)+
    group('translate(-22 -45)',`<g>${animated?'<animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 .08;1 1;1 1" keyTimes="0;.77;.8;.83;1" dur="4.2s" repeatCount="indefinite"/>':''}${gaze(-7.3)}${gaze(9.1)}</g>`)+
    shape('#733b31','M-26-40Q-23-42-20-40Q-23-35-26-40Z',ink,.75)+
    line('#aa6653','M-25-40L-23-40',.85)+
    line('#71392d','M-23-38V-37Q-26-34-28-37M-23-37Q-20-34-18-37',1.2)+
    oval('#ee8c70',-32.6,-40.7,2.5,1.5)+oval('#ee8c70',-11.6,-40.1,3.1,1.65)+
    line('#ffcf97','M-13-40L-12-41M-11-40L-10-41',.8)+
    shape(wool,'M-37-52Q-42-60-32-62Q-31-70-20-67Q-12-73-7-64Q3-64 1-55Q0-49-8-51Q-12-47-17-51Q-21-47-26-51Q-33-47-37-52Z',outline,1.5)+
    wash('#eec78e','M-37-55Q-32-51-27-55Q-24-51-18-54Q-13-50-8-54Q-2-52 0-56Q0-50-8-52Q-12-48-17-52Q-21-48-26-52Q-34-48-37-55')+
    line('#fffef4','M-35-57Q-35-60-30-60Q-29-67-21-65M-16-66Q-12-68-9-63',2.5)+
    curl(-22,-59,.72)+curl(-8,-57,.54)+
    show('straw',outfit?.selected==='straw')+strawHat+'</g>'+show('blossom',outfit?.selected==='blossom')+flowerCrown+'</g>'
  if(faceOnly)return face
  const ground=
    '<ellipse fill="#886034" opacity=".32" cx="2" rx="38" ry="6.5"/>'+
    wash('#6b7736','M-29 1Q-33-7-44-7Q-35-9-26-4L-31-14Q-23-9-24-4Q-19-9-18-10L-22 1Z')+
    line('#799036','M-32 0L-39-8',1.6)+flower(-39,-9,3.6,'#ffffdc')
  const tail=
      shape(wool,'M27-36Q30-54 38-49Q45-49 42-42Q43-36 34-34Z',outline,1.4)+
      line('#fffef5','M34-45Q37-49 39-45',2.3)
  const foreleg=hoof(-16,0,false)
  const portrait=
    hoof(-7,-3,true)+hoof(26,-3,true)+
    (greeting?wavingLeg(pose):guide?pose('-14 -20',[[0,0],[.39,0],[.67,72],[.84,51],[1.04,76],[1.2,67],[1.46,0]],foreleg):foreleg)+
    hoof(17,1,false)+
    (guide?pose('30 -39',[[0,0],[.32,0],[.47,-15],[.63,19],[.83,-12],[1.05,14],[1.29,-6],[1.56,0],[5.8,0]],tail,true):
      swing(animated,4.2,'0 30 -39;5 30 -39;-10 30 -39;4 30 -39;0 30 -39',tail))+
    shape(wool,'M-21-30Q-29-44-13-48Q-9-58 1-55Q8-63 17-55Q29-57 30-47Q41-43 35-33Q41-22 29-19Q27-9 16-13Q9-7 1-13Q-11-8-14-19Q-24-19-21-30Z',outline,1.65)+
    wash('#e5b378','M-20-32Q-12-26-6-30Q-2-19 9-23Q20-17 24-26Q34-25 35-33Q40-22 28-20Q25-10 16-14Q8-8 1-14Q-9-9-13-20Q-23-19-20-32Z')+
    wash('#f9d49c','M-8-28Q3-25 9-28Q19-23 23-28Q34-28 35-36Q36-25 25-24Q21-17 13-19Q6-15 1-20Q-6-19-8-28Z')+
    line('#fffef4','M-9-46Q-8-54 2-51Q11-59 16-51Q24-54 26-48M29-44Q36-41 32-36',4.1)+
    curl(13,-42,.93)+curl(25,-33,.69)+curl(7,-51,.5)+curl(13,-26,.56)+
    show('tailcloth',!outfit||outfit.color&&outfit.selected!=='grape')+'<g class="pip-cloth">'+shape(outfit?.color||'#be3927','M-18-31L-3-41Q6-29 15-25L9-23L8-17L-10-26Z','#893124',1.25)+
    wash('#ec6030','M-8-32L-3-39L11-26L7-24Z')+'</g>'+
    line('#ffc359','M3-22L6-28M0-24L3-30',1.65)+'</g>'+
    show('bandana',outfit?.selected==='grape')+grapeBandana+'</g>'+
    (greeting?pose('-15 -34',[[0,0],[.46,0],[.7,-5],[.84,0],[1.08,13],[1.48,10],[1.72,13],[2.01,-2],[2.2,0]],
      pose('-15 -34',[[0,0],[3.24,0],[3.66,-4],[4.23,0],[5.8,0]],face,true)):
      guide?pose('-15 -34',[[0,0],[.31,0],[.46,-6],[.75,9],[1.1,8],[1.43,-2],[1.73,0],[3.24,0],[3.66,-4],[4.23,0],[5.8,0]],face,true):
      swing(animated,8.1,'0 10 -23;0 10 -23;-14 10 -23;-45 10 -23;-42 10 -23;-45 10 -23;-43 10 -23;-7 10 -23;0 10 -23',face))
  return guide?portrait:group('translate(1160 855)',ground+portrait+butterfly(animated))
}

function flock(animated) {
  return `<g transform="translate(1050 100)" fill="#75472e" opacity=".78">
    <g>
      ${animated?animation('translate','-26 6;0 -6;26 -2;0 0;-26 6',38):''}
      ${[[-36,9,.7],[0,0,1],[26,-21,.57],[51,-8,.82],[78,-2,.5]].map(([x,y,s])=>
        `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-13-6Q-6-7 0-2Q6-9 14-8Q6-6 1 1H-1Q-7-5-13-6Z">
          ${animated?animation('scale','1 1;1 .4;1 1;1 1;1 1',3+s,-x/10):''}
        </path></g>`).join('')}
    </g>
  </g>`
}

// Camera bounds for each independent timeline include the full route and
// its moving silhouette. Stills need no culling metadata.
function region(animated,bounds,art){
  return animated?`<g data-motion-box="${bounds.join(' ')}">${art}</g>`:art
}
function walkBox(path){
 const points=path.match(/-?\d+/g).map(Number)
 const x=points.filter((_,i)=>!(i%2)),y=points.filter((_,i)=>i%2)
 return [Math.min(...x)-50,Math.min(...y)-100,Math.max(...x)+50,Math.max(...y)+20]
}
export function life(siteIds,animated=false,outfit=null) {
  return `<g pointer-events="none" stroke-linecap="round" stroke-linejoin="round">
    ${region(animated,[934,42,1190,130],flock(animated))}
    ${walks.filter(([artId])=>siteIds.has(artId)).map(route=>region(animated,walkBox(route[1]),walker(route,animated))).join('')}
    ${region(animated,[1050,770,1220,885],lamb(animated,false,false,false,outfit))}
  </g>`
}
