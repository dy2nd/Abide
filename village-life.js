// Ground positions follow local portions of the four curved village roads.
// Milestone, path, gait cycles per crossing, seconds per cycle, starting phase,
// scale, garment, trim, skin, hair and carried item.
const walks = [
  [1, 'M940 536 Q1030 550 1130 550', 8, 1.22, .13, .94, '#b74d2d','#ffcf73','#d78b56','#593628','basket'],
  [5, 'M1290 545 Q1430 546 1555 528', 11, 1.34, .68, .98, '#2f7271','#f5c465','#ab603f','#462e29','staff'],
  [12,'M766 825 Q904 828 1056 848', 12, 1.28, .21, .97, '#657533','#ffa956','#e7a470','#653823','grapes'],
  [21,'M1390 844 Q1552 830 1720 814', 14, 1.2, .64, .95, '#ac492a','#ffdfa0','#bd7249','#482b24','bread'],
  [45,'M664 1127 Q850 1118 1012 1145', 14, 1.36, .35, 1, '#537d78','#f1ce71','#9b5639','#392421','staff'],
  [100,'M1250 1451 Q1404 1448 1550 1427', 12, 1.31, .75, 1, '#8f4932','#edb754','#d68657','#594236','grapes'],
  [250,'M1750 1115 Q1890 1116 2050 1131', 12, 1.25, .19, 1, '#337071','#f0b568','#e29c6b','#814927','bread'],
  [550,'M1810 1416 Q2000 1421 2190 1432', 15, 1.17, .83, 1, '#687339','#ffd379','#b76e47','#362421','basket']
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

function cargo(item, trim) {
  if(item==='staff') return `<path d="M15-3L18-44C18-52 27-50 24-44" fill="none" stroke="#704227" stroke-width="3"/>
    <path d="M15-36L18-35M15-33L18-32" stroke="${trim}" stroke-width="2"/>`
  const filling = item==='bread' ?
    '<path fill="#ffc660" stroke="#bb732f" d="M10-16Q1-38 10-36L16-26Q21-43 26-36L21-16Z"/><path stroke="#fff2bf" stroke-width="2" d="M9-32l3-1m-1 5 3-1m5-4 4 1m-6 3 5 1"/>' :
    `<path fill="#526232" d="M16-19Q5-18 5-30Q13-30 16-22Q21-33 27-30Q27-19 16-19Z"/>
    <g fill="${item==='grapes'?'#6c405a':'#d45226'}"><circle cx="12" cy="-24" r="4"/><circle cx="18" cy="-26" r="4"/><circle cx="22" cy="-23" r="4"/></g>
    <circle cx="16" cy="-25" r="1.5" fill="#fff5b7"/>`
  return `<path fill="none" stroke="#875027" stroke-width="2" d="M8-21Q17-42 26-21"/>${filling}
    <path d="M6-22H28Q27-10 17-10Q8-10 6-22Z" fill="#bb702c" stroke="#764727"/>
    <path d="M6-22H28M10-18H24M13-14H21" stroke="#ffcf73" stroke-width="2"/>`
}

function walker([,path,cycles,period,phase,size,cloth,trim,skin,hair,item], animated) {
  const time = 2*cycles*period
  const start = -phase*time
  // Static views use the same curve and initial direction as moving views.
  const [x,y,cx,cy,ex,ey] = path.match(/\d+/g).map(Number)
  const t = 2*Math.min(phase,1-phase)
  const point = (a,b,c) => Math.round((1-t)**2*a + 2*t*(1-t)*b + t*t*c)
  const position = animated?'':`transform="translate(${point(x,cx,ex)} ${point(y,cy,ey)})"`
  const turn = animated?`<animateTransform attributeName="transform" type="scale" calcMode="discrete" values="1 1;-1 1" keyTimes="0;.5" dur="${time}s" begin="${start}s" repeatCount="indefinite"/>`:''
  const staff = item==='staff'
  return `<g ${position}>
    ${animated?`<animateMotion path="${path}" calcMode="linear" keyPoints="0;1;0" keyTimes="0;.5;1" dur="${time}s" begin="${start}s" repeatCount="indefinite"/>`:''}
    <ellipse cx="4" rx="17" ry="4" fill="#75492f" opacity=".29"/>
    <g transform="scale(${size})"><g transform="scale(${phase>.5?-1:1} 1)">
      ${turn}
      ${leg(true,period,animated)}${leg(false,period,animated)}
      <g>
        ${animated?animation('translate','0 0;0 -1.4;0 0',period/2):''}
        <path fill="${cloth}" stroke="#633d2e" stroke-width="1" d="M-10-32Q-9-43 4-41Q11-39 10-28L${staff?'12-17H-12':'15-11Q0-7-16-12'}Z"/>
        <path fill="#632e26" opacity=".32" d="M-10-32L-3-35Q-8-27-5-13L-13-14Z"/>
        <path d="${staff?'M-10-20H10':'M-12-15Q0-12 12-14'}" fill="none" stroke="${trim}" stroke-width="2"/>
        <path fill="#fff3ce" d="M2-28L9-29L12-16L3-16Z"/>
        <path d="M-9-29L10-30" stroke="#80492e" stroke-width="3"/>
        <path d="M-11-40Q-2-36 7-41L8-36Q-6-30-11-40Z" fill="${trim}"/>
        <circle cx="-2" cy="-48" r="11" fill="${hair}"/>
        <path fill="${skin}" d="M-5-51Q3-57 10-51L11-48Q17-44 11-44Q10-36 0-39L-5-44Q-11-43-8-48L-5-47Z"/>
        <path d="M-10-46L-13-53Q-5-60 9-54Q7-50-2-50L-4-45L-6-48Z" fill="${hair}"/>
        <circle cx="6" cy="-47" r="1.45" fill="#392620"/>
        <ellipse cx="2" cy="-44" rx="2.6" ry="1.5" fill="#bc4a31" opacity=".55"/>
        <path d="M6-42Q8-41 10-42" fill="none" stroke="#60392b"/>
        ${item==='bread'?
          '<path fill="#fff7da" stroke="#a67a49" d="M-11-52Q-19-56-12-61Q-9-67-2-63Q9-67 10-60Q17-58 10-52Z"/><path d="M-10-55H10" stroke="#e6c493" stroke-width="2"/>' :
          `<path fill="#e6a947" stroke="#975b29" d="M-13-54Q-12-66 2-63Q10-63 11-53Z"/>
          <path d="M-12-56L11-55" stroke="${cloth}" stroke-width="4"/>
          <path d="M-19-54Q0-56 18-53Q17-49-5-51Q-16-51-19-54Z" fill="#ffe197" stroke="#90552b"/>`}
        <g>
          ${animated?animation('rotate','-3 -6 -34;4 -6 -34;-3 -6 -34',period):''}
          ${cargo(item,trim)}
          <path d="M-6-34Q-8-20 15-30" stroke="${skin}" stroke-width="5" fill="none"/>
          <path d="M-6-34Q-7-28-2-27" stroke="${trim}" stroke-width="8" fill="none"/>
          <circle cx="16" cy="-30" r="3.4" fill="${skin}"/>
        </g>
      </g>
    </g></g>
  </g>`
}

function lamb(animated) {
  return `<g transform="translate(1160 855)">
    <ellipse cx="2" rx="37" ry="7" opacity=".3" fill="#705634"/>
    <path fill="#6e7d32" d="M-25 1Q-30-7-35-9Q-27-9-23-5L-26-14Q-20-10-21-5Q-18-10-15-10L-20 1Z"/>
    <path d="M-7-24L-10-5M27-26L25-5" stroke="#795039" stroke-width="7"/>
    <path d="M-14-24L-16-4M19-25L18-3" stroke="#c98a58" stroke-width="8"/>
    <path d="M-19-3H-15M15-2H19" stroke="#56372d" stroke-width="5"/>
    <path fill="#f7dca9" stroke="#a4744f" stroke-width="1.5" d="M27-36Q31-54 40-48Q44-39 34-34Z"/>
    <path fill="#fff1ca" stroke="#9d6641" stroke-width="1.6" d="M-21-30Q-29-44-13-48Q-9-58 1-55Q8-63 17-55Q29-57 30-47Q41-43 35-33Q41-22 29-19Q27-9 16-13Q9-7 1-13Q-11-8-14-19Q-24-19-21-30Z"/>
    <path fill="#dfb078" opacity=".65" d="M-20-32Q-12-26-6-30Q-2-19 9-23Q20-17 24-26Q34-25 35-33Q40-22 28-20Q25-10 16-14Q8-8 1-14Q-9-9-13-20Q-23-19-20-32Z"/>
    <path fill="none" stroke="#fffdf0" stroke-width="5" d="M-10-46Q-8-54 2-51Q11-59 16-51Q24-54 26-48M22-39Q22-44 27-41"/>
    <path fill="#b83e22" stroke="#943b21" d="M-20-28L-3-41Q6-26 13-20L4-21L2-15L-9-29Z"/>
    <path d="M1-26L5-22" stroke="#ffb762" stroke-width="3"/>
    <g>
      ${animated?animation('rotate','0 10 -23;0 10 -23;-14 10 -23;-47 10 -23;-44 10 -23;-48 10 -23;-46 10 -23;-7 10 -23;0 10 -23',8.1):''}
      <path d="M-33-37Q-13-36-5-46L0-37Q-12-22-31-29Z" fill="#dd532e" stroke="#953627" stroke-width="1.5"/>
      <circle cx="-18" cy="-28" r="4.5" fill="#ffc158" stroke="#87532a"/>
      <path d="M-19-26H-17" stroke="#804327" stroke-width="2"/>
      <path fill="#c78753" stroke="#855238" stroke-width="1.4" d="M-29-54Q-48-56-42-44Q-37-40-30-46M-9-52Q10-62 8-49Q3-42-8-44"/>
      <path fill="#f4aa82" d="M-30-50Q-44-53-40-46Q-36-44-30-50M-9-48Q8-57 5-50Q0-45-9-48"/>
      <path fill="#e9af75" stroke="#855238" stroke-width="1.5" d="M-35-49Q-35-61-18-57Q-2-56-6-41Q-8-30-22-31Q-38-31-35-49Z"/>
      <ellipse cx="-23" cy="-38" rx="10" ry="6.5" fill="#ffdfb2"/>
      <g transform="translate(-22 -45)">
        <g fill="#452d26">
          ${animated?animation('scale','1 1;1 1;1 1;1 1;1 1;1 1;1 1;1 1;1 1;1 1;1 .1;1 1',3.7):''}
          <ellipse cx="-7" rx="2.3" ry="3"/><ellipse cx="9" rx="2.3" ry="3"/>
          <path d="M-7-1h.4M9-1h.4" stroke="#fff" stroke-width="1.4"/>
        </g>
      </g>
      <path d="M-26-40Q-23-42-20-40Q-23-35-26-40Z" fill="#72412d"/>
      <path d="M-23-38V-37Q-26-34-28-37M-23-37Q-20-34-18-37" fill="none" stroke="#72412d" stroke-width="1.3"/>
      <path d="M-34-41h3M-13-40h3" stroke="#e78961" stroke-width="2.8"/>
      <path d="M-36-51Q-41-60-31-61Q-27-70-18-66Q-9-70-6-62Q4-61-3-52Q-7-47-13-51Q-20-46-25-51Q-32-46-36-51Z" fill="#fff5d7" stroke="#a16c44" stroke-width="1.5"/>
      <path d="M-32-57Q-28-56-27-60Q-25-64-21-62" fill="none" stroke="#fff" stroke-width="3"/>
    </g>
  </g>`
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

export function life(n,animated=false) {
  return `<g pointer-events="none" stroke-linecap="round" stroke-linejoin="round">
    ${flock(animated)}
    ${walks.filter(([goal])=>n>=goal).map(route=>walker(route,animated)).join('')}
    ${lamb(animated)}
  </g>`
}
