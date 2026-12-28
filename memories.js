// Reference-only keepsakes. Rebuild the book and passage pages from the
// permanent history so removing a practice card never removes the memory.
const milestones={
 v10:[[810,607,326],'Ten verses! I saved a spot beside my hut for number ten.'],
 v25:[[976,988,440],'Twenty-five verses, and a whole new row of vines down the hill.'],
 v50:[[776,1182,422],'Fifty already! I walked down to the pottery workshop to celebrate.'],
 v100:[[580,898,745],'I took the long way by the water to let that hundredth verse sink in.'],
 v250:[[1200,1500,3000],'From one little vine to this whole valley. Can you spot where we started?']
}
export function memories({album={},mastered}){
 const pages=[]
 function page(key,photo,frame,title,detail,note){
  if(photo)pages.push({key,photo,frame,title,detail,note})
 }
 page('start',album.start,[1110,741,350],'The first vines','','Here’s where we met, right under the grapes.')
 const first=album.first
 if(first)page('first',first,[1080,403,304],first.estimated?'Your first verse on record':'Your first verse',first.ref,
  'Your first verse brought our first neighbor to the hill.')
 if(album.home){
  const grower=album.home.flags.includes('growerHome')
  page('home',album.home,grower?[1252,455,178]:[1781,878,206],'The first home',grower?'Grower’s cottage':'Baker’s cottage',
   grower?'That tiny blue roof is my favorite landmark on the way home.':'I can almost smell the warm bread from here.')
 }
 const books=new Set(),seen=new Set()
 let pair,three
 for(const ref of mastered){
  const [chapter,verse]=ref.split(':')
  books.add(chapter.replace(/ \d+$/,''))
  if(books.size===3&&!three)three=[...books]
  const number=Number(verse)
  const start=seen.has(chapter+':'+(number-1))?number-1:seen.has(chapter+':'+(number+1))?number:0
  if(start&&!pair)pair=chapter+':'+start+'–'+(start+1)
  seen.add(ref)
  if(pair&&three)break
 }
 // These are illustrations based on the current collection, not dated photos.
 const illustration={n:mastered.length,days:0,flags:['estate-v1'],recreated:true}
 if(pair)page('pair',illustration,[1145,809,154],'Side by side',pair,
  'Two verses, side by side. Can you say them together?')
 if(three)page('books',illustration,[1390,710,262],'Three books',three.join('\n'),
  'You’ve tucked a verse from each of these into your heart.')
 for(const [key,[frame,note]] of Object.entries(milestones)){
  const photo=album[key]
  if(photo)page(key,photo,frame,key.slice(1)+' verses by heart',photo.ref,note)
 }
 const best=album.streak
 if(best)page('streak',best,best.n>=5?[1452,388,356]:[1110,809,189],'Your longest streak',best.best+(best.best===1?' day':' days'),
  best.best===1?'You made time for a verse. I saved the moment.':'My favorite part was seeing you come back, day after day.')
 return pages
}
