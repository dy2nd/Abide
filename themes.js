import './themes.css'
export function libraryThemes({state,catalog,dialog,esc,preview,apply}){
 const topics=[...new Set(catalog.map(card=>card.topic).filter(Boolean))].sort()
 const levels=['more','normal','less','hidden']
 const draft={}
 for(const name of topics){
  const value=state.themes?.[name]
  if(levels.includes(value)&&value!=='normal')draft[name]=value
 }
 dialog('Village Library',`<div class="library-themes">
  <div class="library-preview" aria-live="polite"></div>
  <div class="library-tip">Hidden topics stay in Discover and your saved verses.</div>
  <input type="search" placeholder="Find a topic" aria-label="Find a topic">
  <div class="library-options">
   ${topics.map(name=>`<label>${esc(name)}<select aria-label="${esc(name)}">
    ${levels.map(level=>`<option value="${level}" ${level===(draft[name]||'normal')?'selected':''}>${level[0].toUpperCase()+level.slice(1)}</option>`).join('')}
   </select></label>`).join('')}
   <div hidden>No matching topics.</div>
  </div>
  <div class="library-save"><button>Reset</button><button class="primary">Save choices</button></div>
 </div>`)
 const root=document.querySelector('.library-themes')
 const input=root.querySelector('input')
 const [reset,save]=root.querySelectorAll('button')
 const selectors=[...root.querySelectorAll('select')]
 function refresh(){
  const picks=preview({...draft}).slice(0,3)
  root.querySelector('.library-preview').innerHTML=`<strong>Your picks · Preview</strong>`+
   (picks.length?picks.map(card=>`<div>${esc(card.ref)} · ${esc(card.topic)}</div>`).join(''):
   '<div>Choose a free reading in the checklist or reset your topics.</div>')
 }
 selectors.forEach((select,i)=>{
  select.onchange=()=>{
   if(select.value==='normal')delete draft[topics[i]]
   else draft[topics[i]]=select.value
   refresh()
  }
 })
 input.oninput=()=>{
  const query=input.value.trim().toLowerCase()
  selectors.forEach((select,i)=>select.parentElement.hidden=!topics[i].toLowerCase().includes(query))
  root.querySelector('.library-options>div').hidden=selectors.some(select=>!select.parentElement.hidden)
  root.querySelector('.library-options').scrollTop=0
 }
 reset.onclick=()=>{
  selectors.forEach((select,i)=>{delete draft[topics[i]];select.value='normal'})
  input.value=''
  input.oninput()
  refresh()
 }
 save.onclick=()=>apply({...draft})
 refresh()
}
