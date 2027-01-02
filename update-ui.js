import './update.css'

// The Pages build publishes the same release number as the packaged app.
export function updates(android,manifest,icon){
 const installed=manifest.match(/android:versionName="([\d.]+)"/)[1]
 const code=Number(manifest.match(/android:versionCode="(\d+)"/)[1])
 let status=android&&(window.abideUpdateAvailable?'available':window.abideUpdateStatus)
 let timeout
 const labels={
  current:'You’re up to date.',
  checking:'Checking for updates…',
  error:'Couldn’t check. Check your connection and try again.',
  available:android?'A newer version is ready.':'Refresh to load the latest version.',
  failed:'Download unavailable. Open dy2nd.github.io/Abide/ in your browser.'
 }
 function contents(){
  const ready=status==='available'||status==='failed'
  const action=ready?(android?'update-apk':'update-web'):'check-update'
  const name=ready?(android?'Update Abide':'Refresh Abide'):'Check for updates'
  return `<button data-do="${action}" ${status==='checking'?'disabled':''}>
    ${icon(ready&&android?'download':'refresh-cw')}${name}</button>
   <small role="status">${android?'Abide':'Web version'} ${installed}${labels[status]?' · '+labels[status]:''}</small>`
 }
 function show(next){
  clearTimeout(timeout)
  status=next
  const panel=document.querySelector('dialog[open] .app-updates')
  if(!panel)return
  const focused=panel.contains(document.activeElement)
  panel.innerHTML=contents()
  if(focused)panel.querySelector('button').focus({preventScroll:true})
 }
 if(android)window.addEventListener('abide-update',()=>{
  show(window.abideUpdateAvailable?'available':window.abideUpdateStatus)
 })
 async function check(){
  if(status==='checking')return
  show('checking')
  try{
   if(android){
    timeout=setTimeout(()=>show('error'),10000)
    if(!android.checkForUpdate())show('error')
    return
   }
   const controller=new AbortController()
   timeout=setTimeout(()=>controller.abort(),10000)
   const response=await fetch('./android-version.txt?t='+Date.now(),{
    cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal
   })
   const text=(await response.text()).trim()
   if(!response.ok||!/^\d{1,10}$/.test(text)||Number(text)<1)throw Error('Invalid release number')
   show(Number(text)>code?'available':'current')
  }catch{show('error')}
 }
 return {
  settings:()=>`<div class="app-updates">${contents()}</div>`,
  check,failed:()=>show('failed')
 }
}
