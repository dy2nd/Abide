import counts,{omitted} from './counts.js'

export const normalize=s=>s.trim().toLowerCase().replace(/[–—]/g,'-').replace(/^psalms/,'psalm').replace(/\s/g,'')
const books=new Map(Object.keys(counts).map(book=>[normalize(book),book]))
export function canonicalReference(value){
 const parsed=normalize(value).match(/^([1-3]?[a-z]+)(\d+):(\d+)(?:-(\d+))?$/)
 if(!parsed)return
 const book=books.get(parsed[1])
 const chapter=Number(parsed[2]),start=Number(parsed[3]),end=Number(parsed[4]??start)
 const last=counts[book]?.[chapter-1]
 if(!last||start<1||end<start||end>last)return
 if(omitted.has(book+' '+chapter+':'+start)||omitted.has(book+' '+chapter+':'+end))return
 return book+' '+chapter+':'+start+(end===start?'':'–'+end)
}
