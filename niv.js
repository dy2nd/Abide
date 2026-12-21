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
function storedWords(catalog){
 const raw=localStorage.getItem(key)
 if(!raw)return {}
 try{return parseSource(JSON.parse(raw),catalog)}catch{return {}}
}
export function hydrateCatalog(catalog,user){
 key='abide-niv-v1:'+new URL('./',location.href).pathname+':'+(user||'guest')
 let words={}
 try{words=storedWords(catalog)}catch{}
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
 <p>Choose a file or paste your Abide NIV JSON to read and add passages with one tap. Only load wording you have permission to use.</p>
 <p>Previews stay in this browser for this profile. If every reference is new, the passages are added to your previews. If any reference repeats, the new set replaces all previews. Saved cards stay unchanged.</p>
 <label>Choose NIV file<input type="file" accept=".json,application/json" aria-label="Choose NIV file"></label>
 ${count?'<button type="button" data-remove>Remove previews</button>':''}
 <details class="paste-source">
  <summary>Paste NIV JSON</summary>
  <textarea aria-label="NIV JSON" rows="3" maxlength="2000000" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="Paste your Abide JSON here"></textarea>
  <button type="button" data-load>Load pasted verses</button>
 </details>
 <div role="alert"></div></details>`
}
export function bindSource(catalog,onChange){
 const panel=document.querySelector('.niv-source')
 const input=panel.querySelector('input')
 const report=message=>{panel.querySelector('[role=alert]').textContent=message}
 function save(verses){
  if(!panel.isConnected)return
  try{
   if(verses){
    // Compare canonical references from this profile, including recent
    // imports in another tab. Publish the result only after storage succeeds.
    const existing=storedWords(catalog)
    if(!Object.keys(verses).some(ref=>Object.hasOwn(existing,ref))){
     verses={...existing,...verses}
    }
    localStorage.setItem(key,JSON.stringify({translation:'NIV',verses}))
   }else localStorage.removeItem(key)
  }catch{return report('Could not update previews. Check browser storage and try again.')}
  applyWords(catalog,verses||{})
  onChange()
 }
 function load(raw){
  if(new Blob([raw]).size>2_000_000)return report('Choose JSON smaller than 2 MB.')
  let data
  try{data=JSON.parse(raw)}catch{return report('Enter valid Abide NIV JSON or choose an Abide NIV file.')}
  try{save(parseSource(data,catalog))}catch(e){report(e.message)}
 }
 panel.querySelector('[data-load]').onclick=()=>load(panel.querySelector('textarea').value)
 input.onchange=async()=>{
  const file=input.files[0]
  if(!file)return
  input.value=''
  if(file.size>2_000_000)return report('Choose a JSON file smaller than 2 MB.')
  try{load(await file.text())}catch{return report('Could not read that file.')}
 }
 const remove=panel.querySelector('[data-remove]')
 if(remove)remove.onclick=()=>save(null)
}
