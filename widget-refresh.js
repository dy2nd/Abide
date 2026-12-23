import {visibleUpgrades} from './fruit.js'
import {calendarDay} from './progress.js'
import {requestAccount,libraryFor} from './account.js'
import {android,updateWidget,widgetGeneration} from './android-widget.js'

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
  if(!owner)return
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
  // A background WebView starts empty on every scheduled run. Compare
  // the two aggregate counters before generating two large SVGs and PNGs.
  const verses=state.mastered.length,days=state.days.length
  android.practiceToday?.(state.days.includes(calendarDay(account.zone)))
  if(!state.fruit?.upgrades.length&&android.hasSnapshot?.(verses,days))return
  await updateWidget(verses,days,current,visibleUpgrades(state.fruit))
 }catch{
  // Never replace a saved village with guest data on an auth or network error.
  console.warn('Could not refresh the signed-in village')
 }finally{
  try{android.refreshDone()}
  catch{console.warn('Could not finish the widget job')}
 }
}
