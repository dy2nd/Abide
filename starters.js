import niv from './niv-catalog.json' with {type:'json'}

// Keep the thousand discovery IDs stable. The two additional NIV verses are
// part of the introduction, and John 15:5 shares its existing catalog ID.
export const starters=[
 {id:1001,n:0,ref:'John 15:4',words:'Remain in me, as I also remain in you. No branch can bear fruit by itself; it must remain in the vine. Neither can you bear fruit unless you remain in me.'},
 {id:338,n:0,ref:'John 15:5',words:niv.verses['John 15:5']},
 {id:1002,n:0,ref:'Matthew 7:20',words:'Thus, by their fruit you will recognize them.'}
]

// An earned unlock survives a missed review or removal of a mastered card.
export function starterCount(state){
 return starters.filter(c=>state.mastered.includes(c.ref)).length
}
export function starterLocked(state){
 return state.starter===true && starterCount(state)<starters.length
}
