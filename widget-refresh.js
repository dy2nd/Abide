import {sceneFlags} from './fruit.js'
import {calendarDay} from './progress.js'
import {requestAccount,libraryFor} from './account.js'
import {android,updateWidget,widgetGeneration,setWidgetOwner,cachedScene,clearSignedWidget} from './android-widget.js'

// This local ID is only a guard against an account change during the job.
// requestAccount verifies the user with Supabase and checks the library owner.
function storedOwner(){
 const key='abide-auth-'+new URL('./',location.href).pathname
 return JSON.parse(localStorage.getItem(key))?.user?.id
}

export async function runWidgetRefresh(){
 if(!android)return
 try{
  const owner=storedOwner()
  if(!owner)return clearSignedWidget()
  const switched=setWidgetOwner(owner)
  const generation=widgetGeneration
  // An unsent practice day or a conflict can make the server's snapshot
  // older than the widget. Never read or upload private drafts in a job.
  const pending='abide-pending-v1:'+new URL('./',location.href).pathname+':'+owner
  const current=()=>generation===widgetGeneration&&storedOwner()===owner&&localStorage.getItem(pending)===null
  if(!current())return
  // getSession() in requestAccount refreshes an expired access token even if
  // this WebView is hidden. A second refresh could rotate the same token.
  const account=await requestAccount()
  if(account?.id!==owner||!current())return
  const state=libraryFor(account)
  // Counts alone miss purchases, toggled decorations and today's sign.
  // Require matching artwork too, including the current APK version.
  const verses=state.mastered.length,days=state.days.length
  const today=calendarDay(account.zone)
  android.practiceToday?.(state.days.includes(today))
  if(!state.fruit&&android.hasSnapshot?.(verses,days))return
  const flags=sceneFlags(state,today)
  if(!switched&&cachedScene(verses,days,flags))return
  await updateWidget(verses,days,current,flags)
 }catch{
  // Never replace a saved village with guest data on an auth or network error.
  console.warn('Could not refresh the signed-in village')
 }finally{
  try{android.refreshDone()}
  catch{console.warn('Could not finish the widget job')}
 }
}
