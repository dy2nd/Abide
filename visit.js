import {vineyardFlags} from './vineyard-flags.js'
import {sceneFlags,estateItems,upgrades,ownsEstate} from './fruit.js'

// Freeze the v1 vocabulary. Never serialize player objects or add a new
// setting to the public view simply because it becomes a scene flag.
const stages=[45,50,60,70,80,85,100,115,130,150,175,200,250]
const groves=[0,5,10,20,30,40,50,60,70,80,90,100]
const publicIDs=[
 'vines','well','mill','growerHome','bakerHome','bloomGarden','wellGarden','marketFlags',
 'trees','library','nursery','school','sheep','forge','treasury','coop','scriptorium',
 'tower','market','press','bell','mason','fishing','gate','hall',
 'trellis','arbor','chicks','lambs','dock','paths','bridge','walls',
 ...Array.from({length:12},(_,i)=>['olive','fig','cypress'].map(s=>'tree'+i+s)).flat()
]
const allIDs=publicIDs.concat(vineyardFlags)
const items=new Map([...estateItems,...upgrades].map(i=>[i.id,i]))
const prefix='https://dy2nd.github.io/Abide/'
export function sanitizeName(value){
 if(typeof value!=='string')return ''
 const simple=value.slice(0,160).normalize('NFC').replace(/[^\p{L}\p{M}\p{N}’' -]/gu,' ').replace(/ +/g,' ').trim()
 const name=Array.from(simple).slice(0,28).join('').trim()
 return /[\p{L}\p{N}]/u.test(name)?name:''
}
function encode(stage,grove,ids,name){
 const version=ids.some(id=>id>=publicIDs.length)?2:1
 return '#visit='+version+'.'+stage+'.'+grove+'.'+ids.join('-')+'.'+encodeURIComponent(name)
}
export function visitLink(state,name){
 const label=sanitizeName(name)
 if(!label||!ownsEstate(state,'gate'))return ''
 const stage=stages.filter(n=>state.mastered.length>=n).length-1
 const grove=groves.filter(n=>state.days.length>=n).length-1
 const visible=new Set(sceneFlags(state))
 const ids=allIDs.flatMap((flag,i)=>visible.has(flag)?[i]:[])
 return prefix+encode(stage,grove,ids,label)
}
export function parseVisit(hash){
 if(typeof hash!=='string'||hash.length>640)return null
 const match=hash.match(/^#visit=[12]\.(\d{1,2})\.(\d{1,2})\.(\d{1,2}(?:-\d{1,2})*)\.([^.]+)$/)
 if(!match)return null
 const stage=Number(match[1]),grove=Number(match[2])
 const n=stages[stage],days=groves[grove]
 if(n===undefined||days===undefined)return null
 const ids=match[3].split('-').map(Number)
 if(ids.some((id,i)=>id>=allIDs.length||i&&id<=ids[i-1]))return null
 let name
 try{name=sanitizeName(decodeURIComponent(match[4]))}catch{return null}
 if(!name||hash!==encode(stage,grove,ids,name))return null
 const flags=['estate-v1',...ids.map(i=>allIDs[i])]
 if(!flags.includes('gate'))return null
 const plots=new Set()
 for(const id of flags.slice(1)){
  if(vineyardFlags.includes(id)){
   if(id==='grow1'&&!['vines','well','mill'].every(base=>flags.includes(base)))return null
   if(!id.endsWith('1')&&!flags.includes(vineyardFlags[vineyardFlags.indexOf(id)-1]))return null
   continue
  }
  const item=items.get(id)
  if(!item||item.goal>n||item.parent&&items.get(item.parent)?.cost&&!flags.includes(item.parent))return null
  if(item.plot===undefined)continue
  if(plots.has(item.plot))return null
  plots.add(item.plot)
 }
 return {name,n,days,flags}
}
