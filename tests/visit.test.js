import test from 'node:test'
import assert from 'node:assert/strict'
import {visitLink,parseVisit,sanitizeName} from '../visit.js'
import {cleanProgress} from '../progress.js'
import {buyEstate} from '../fruit.js'
const profile=(n=49)=>cleanProgress({
 mastered:Array.from({length:n},(_,i)=>'Psalm 119:'+(i+1)),
 days:Array.from({length:17},(_,i)=>'2026-01-'+String(i+1).padStart(2,'0')),
 cards:[{ref:'John 5:5',words:'Private words',n:1,id:42,star:true}],reverse:false
})
test('Gate shares only stage and grove buckets plus public art and a short name',()=>{
 const s=profile()
 assert.ok(buyEstate(s,'library','2026-01-31'))
 s.themes={Love:'hidden'}
 s.email='secret@example.test'
 s.fruit.estate.paid.notPublic=1
 const before=structuredClone(s)
 const url=new URL(visitLink(s,'  José’s   Vineyard  '))
 assert.deepEqual(s,before)
 assert.equal(url.origin+url.pathname,'https://dy2nd.github.io/Abide/')
 assert.equal(url.search,'')
 assert.doesNotMatch(url.href,/secret|Private|John|bookmark|2026|hidden|task|Love|notPublic/)
 const visit=parseVisit(url.hash)
 assert.deepEqual(visit,{name:'José’s Vineyard',n:45,days:10,flags:['estate-v1','library','tower','bell','gate']})
 s.days=[]
 buyEstate(s,'forge','2026-02-01')
 assert.deepEqual(parseVisit(url.hash),visit)
 assert.notEqual(visitLink(s,visit.name),url.href)
})
test('Reject malformed or altered fields, impossible scenes and private payloads',()=>{
 const hash=new URL(visitLink(profile(),'Ridge')).hash
 for(const value of [undefined,'',hash+'<img>',hash+'%00',hash+'%E0',hash+'x'.repeat(641),
  hash+'.extra',hash.replace('1.0.2','2.0.2'),hash.replace('1.0.2','1.99.2'),
  ...['','17-20','23-23','23-99','23-24','17-20-23-33','8-23-33-34'].map(ids=>hash.replace('17-20-23',ids))
 ])assert.equal(parseVisit(value),null,value)
})
test('Only gate owners can retain or share a name. Markup and controls are not persisted.',()=>{
 const early=profile(44)
 early.vineyardName='Private'
 assert.equal(cleanProgress(early).vineyardName,undefined)
 assert.equal(visitLink(early,'Private'),'')
 assert.equal(sanitizeName('--'), '')
 assert.equal(sanitizeName('x'.repeat(100)).length,28)
 const s=profile()
 s.vineyardName='Grove <svg>\u202e'
 assert.equal(cleanProgress(s).vineyardName,'Grove svg')
 assert.equal(parseVisit(new URL(visitLink(s,s.vineyardName)).hash).name,'Grove svg')
})
