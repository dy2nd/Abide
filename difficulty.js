// Keep at most five self-ratings. 'a' distinguishes a supported success
// from an unassisted one, without saving typed answers or changing grading.
export function readRatings(ratings,struggledAt){
 if(typeof ratings!=='string'||!(/^[012a]{1,5}$/).test(ratings))return {}
 if(!/[12]/.test(ratings))return {ratings}
 if(!Number.isSafeInteger(struggledAt)||struggledAt<0)return {}
 return {ratings,struggledAt}
}

export function noteRating(card,answer,unassisted=true,when=Date.now()){
 if(!['miss','almost','right'].includes(answer))return
 const digit=answer==='miss'?'2':answer==='almost'?'1':unassisted?'0':'a'
 card.ratings=((card.ratings||'')+digit).slice(-5)
 if(digit==='2'||digit==='1')card.struggledAt=when
 else if(!/[12]/.test(card.ratings))delete card.struggledAt
}

export function difficulty(card){
 const trail=card.ratings||''
 const last=Math.max(trail.lastIndexOf('2'),trail.lastIndexOf('1'))
 if(last<0||trail.slice(last+1).includes('00'))return 0
 let score=0
 for(const digit of trail)score+=digit==='2'?2:digit==='1'?1:0
 return score
}

export function hardest(cards){
 return cards.filter(c=>difficulty(c)>0)
  .sort((a,b)=>difficulty(b)-difficulty(a)||b.struggledAt-a.struggledAt)
  .slice(0,3)
}
