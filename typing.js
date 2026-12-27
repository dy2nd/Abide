// Compare locally. Keep digit runs separate so 1:23 never matches 12:3.
function tokens(value){
 return value.normalize('NFKC').toLowerCase().replace(/['’‘ʼ]/gu,'')
  .match(/[\p{L}\p{M}]+|\p{N}+/gu)||[]
}

// A single adjacent swap, insertion, deletion or substitution. Compare
// only the suffix following the first difference, even for long answers.
function typo(a,b){
 if(b.length<4||Math.abs(a.length-b.length)>1||/^\p{N}/u.test(a)||/^\p{N}/u.test(b))return false
 let i=0
 while(i<a.length&&a[i]===b[i])i++
 if(a.length===b.length&&a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))return true
 // Short words like “live” and “love” are easy to confuse.
 if(b.length<5)return false
 if(a.length>b.length)return a.slice(i+1)===b.slice(i)
 if(a.length<b.length)return a.slice(i)===b.slice(i+1)
 return a.slice(i+1)===b.slice(i+1)
}

export function matchesAnswer(typed,expected){
 if(typeof typed!=='string'||typeof expected!=='string')return false
 const given=tokens(typed),wanted=tokens(expected)
 if(!given.length||!wanted.length)return false
 if(given.length===wanted.length&&wanted.every((word,i)=>given[i]===word||typo(given[i],word)))return true
 // A hyphen, dash or extra space may have split a word. Only forgive
 // changed word boundaries when the letters and number groups match.
 const compact=parts=>parts.map(part=>/^\p{N}/u.test(part)?'#'+part+'#':part).join('')
 return compact(given)===compact(wanted)
}
