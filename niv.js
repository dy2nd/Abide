import {normalize} from './progress.js'

let key, count=0
export function parseSource(data,catalog){
 if(data?.translation!=='NIV')throw Error('Choose a New International Version file marked NIV.')
 const entries=data.verses
 if(!entries||typeof entries!=='object'||Array.isArray(entries))throw Error('Missing verse list.')
 const refs=new Map(catalog.map(c=>[normalize(c.ref),c.ref]))
 const result={}
 for(const [label,text] of Object.entries(entries)){
  const ref=refs.get(normalize(label))
  if(!ref||Object.hasOwn(result,ref))throw Error('Check for unknown or repeated references.')
  if(typeof text!=='string'||!text.trim()||text.length>1500)throw Error('Each passage needs 1 to 1,500 characters.')
  result[ref]=text.trim()
 }
 if(!Object.keys(result).length)throw Error('This file has no verses.')
 return result
}
export function hydrateCatalog(catalog,user){
 key='abide-niv-v1:'+new URL('./',location.href).pathname+':'+(user||'guest')
 let words={}
 try{
  const raw=localStorage.getItem(key)
  if(raw)words=parseSource(JSON.parse(raw),catalog)
 }catch{}
 applyWords(catalog,words)
}
export function removeSource(catalog){
 try{localStorage.removeItem(key)}catch{}
 applyWords(catalog,{})
}
function applyWords(catalog,words){
 count=Object.keys(words).length
 for(const card of catalog){
  delete card.words
  if(words[card.ref])card.words=words[card.ref]
 }
}
export function sourceControls(){
 return `<details class="niv-source">
 <summary>${count?count+' NIV previews loaded':'Load NIV previews'}</summary>
 <p>Choose your Abide NIV JSON file to read and add passages with one tap. Only load wording you have permission to use.</p>
 <p>Previews stay in this browser for this profile. Loading a file replaces previous previews. Cards you add are saved with your progress.</p>
 <label>${count?'Replace file':'Choose NIV file'}<input type="file" accept=".json,application/json" aria-label="Choose NIV file"></label>
 ${count?'<button type="button">Remove previews</button>':''}
 <div role="alert"></div></details>`
}
export function bindSource(catalog,onChange){
 const panel=document.querySelector('.niv-source')
 const input=panel.querySelector('input')
 const report=message=>{panel.querySelector('[role=alert]').textContent=message}
 function save(verses){
  if(!panel.isConnected)return
  try{
   if(verses)localStorage.setItem(key,JSON.stringify({translation:'NIV',verses}))
   else localStorage.removeItem(key)
  }catch{return report('Could not update previews. Check browser storage and try again.')}
  applyWords(catalog,verses||{})
  onChange()
 }
 input.onchange=async()=>{
  const file=input.files[0]
  if(!file)return
  input.value=''
  if(file.size>2_000_000)return report('Choose a JSON file smaller than 2 MB.')
  let data
  try{data=JSON.parse(await file.text())}catch{return report('Could not read that file. Choose an Abide NIV JSON file.')}
  try{save(parseSource(data,catalog))}catch(e){report(e.message)}
 }
 const remove=panel.querySelector('button')
 if(remove)remove.onclick=()=>save(null)
}
