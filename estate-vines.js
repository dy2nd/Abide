// Both additions use the original vineyard anchor at 1110,759.
// The canopy sits behind the hanging fruit and the trellis flanks the path.
const row=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const post=`<path d="M-3 0V-42L0-49L3-42V0Z" fill="#ba6134"/>
 <path d="M-2 -38V-4M-4 -41H4M-4 -7H4" stroke="#ffce7c" stroke-width="2"/>
 <path d="M0 -33l2 6-2 6-2-6Z" fill="#ffe8a7"/>`
function leaves(x,y){
 return `<g class="new-shoot" transform="translate(${x} ${y})">
 <use href="#vine-leaf2" transform="rotate(33) scale(.57)"/>
 <use href="#vine-leaf1" transform="rotate(-32) scale(.5)"/>
 </g>`
}
export function carvedTrellis(){
 return '<g data-improvement="trellis" fill="none" stroke="#6d3a24" stroke-width="1.3">'+
 row(2,i=>`<g transform="translate(${i?87:-87} ${i?-26:2}) scale(${i?1:-1} 1) skewY(-7)">
 <ellipse cx="15" cy="-1" rx="23" ry="4" fill="#57371d" opacity=".32" stroke="none"/>
 <path d="M0 -14L16 -36L32 -14M0 -36L16 -14L32 -36" stroke="#a25b32" stroke-width="4"/>
 <path d="M0 -14L16 -36L32 -14M0 -36L16 -14L32 -36" stroke="#edab53"/>
 <path d="M-6 -39H38L34 -34H-3ZM-3 -14H35V-9H-3Z" fill="#c2763c"/>
 ${post}<g transform="translate(32 0)">${post}</g>
 <path d="M-4 -36Q15 -44 36 -35" stroke="#5a6e32" stroke-width="3"/>
 ${leaves(2,-38)}${leaves(17,-41)}${leaves(30,-35)}
 <use href="#vine-bunch1" transform="translate(5 -35) scale(.55)"/>
 </g>`)+ '</g>'
}
export function shadedArbor(){
 return `<g data-improvement="arbor" transform="translate(-5 -113) skewY(8)" stroke="#72392a" stroke-width="1.4">
 <path d="M-76 0V-37L-42 -60H68V-2" fill="none" stroke-width="6"/>
 <path d="M-89 -27L-58 -63H88L78 -27Z" fill="#ffde95"/>
 ${row(6,i=>`<path d="M${-58+i*24} -63h12l${-27+i*4} 36h-14Z" fill="#dd693e" stroke="none"/>`)}
 <path d="M-58 -63H88M-88 -27H78" stroke="#9f4a2b" stroke-width="4"/>
 ${row(12,i=>`<path d="M${-89+i*14} -27h14q-7 19-14 0" fill="${i%2?'#ffebbf':'#cc562d'}"/>`)}
 ${leaves(-76,-29)}${leaves(67,-29)}
 </g>`
}
