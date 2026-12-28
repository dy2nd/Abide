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

// Keep the original positions for rendering, including punctuation and spacing.
function spans(text){
 return Array.from(text.matchAll(/[\p{L}\p{M}]+(?:['’‘ʼ][\p{L}\p{M}]+)*|\p{N}+/gu),m=>({
  start:m.index,end:m.index+m[0].length,key:tokens(m[0]).join('')
 }))
}

// Find the next edit, preferring a replacement when it costs the same as
// deleting and inserting. Bound the table even on very long personal passages.
function edits(left,right){
 const rows=[]
 let i=0,j=0
 while(i<left.length&&j<right.length){
  if(left[i].key===right[j].key){
   rows.push([left[i++],right[j++],false])
   continue
  }
  const n=Math.min(128,left.length-i),m=Math.min(128,right.length-j)
  const cost=Array.from({length:n+1},()=>new Uint16Array(m+1))
  for(let a=n;a>=0;a--){
   for(let b=m;b>=0;b--){
    if(a===n)cost[a][b]=m-b
    else if(b===m)cost[a][b]=n-a
    else if(left[i+a].key===right[j+b].key)cost[a][b]=cost[a+1][b+1]
    else cost[a][b]=1+Math.min(cost[a+1][b],cost[a][b+1],cost[a+1][b+1])
   }
  }
  // Re-align before reaching the far edge of a truncated window.
  let a=0,b=0
  const limit=n+i===left.length&&m+j===right.length?128:64
  while(a<n&&b<m&&a<limit&&b<limit){
   const changed=left[i+a].key!==right[j+b].key
   if(cost[a][b]===cost[a+1][b+1]+Number(changed))rows.push([left[i+a++],right[j+b++],changed])
   else if(cost[a][b]===cost[a+1][b]+1)rows.push([left[i+a++],null,true])
   else rows.push([null,right[j+b++],true])
  }
  i+=a
  j+=b
 }
 while(i<left.length)rows.push([left[i++],null,true])
 while(j<right.length)rows.push([null,right[j++],true])
 return rows
}

export function compareWords(expected,typed,escape){
 const match=matchesAnswer(typed,expected)
 const left=spans(expected),right=spans(typed)
 // A change in word boundaries alone is accepted, e.g. well-known vs wellknown.
 if(match&&left.map(w=>w.key).join('')===right.map(w=>w.key).join('')){
  return {correct:escape(expected),answer:escape(typed),match}
 }
 const rows=edits(left,right)
 const mark=s=>'<mark class="typed-error">'+s+'</mark>'
 function render(text,side){
  let html='',end=0,gap=false
  for(const row of rows){
   const word=row[side]
   if(!word){
    if(!gap)html+=(end?' ':'')+mark('___')
    gap=true
    continue
   }
   const separator=text.slice(end,word.start)
   html+=escape(separator)||(gap?' ':'')
   const raw=escape(text.slice(word.start,word.end))
   html+=row[2]?mark(raw):raw
   end=word.end
   gap=false
  }
  return html+escape(text.slice(end))
 }
 return {correct:render(expected,0),answer:render(typed,1),match}
}
