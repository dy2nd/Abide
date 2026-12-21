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
  const current=()=>generation===widgetGeneration&&storedOwner()===owner
  // getSession() in requestAccount refreshes an expired access token even if
  // this WebView is hidden. A second refresh could rotate the same token.
  const account=await requestAccount()
  if(account?.id!==owner||!current())return
  const state=libraryFor(account,[])
  await updateWidget(state.mastered.length,state.days.length,current)
 }catch{
  // Never replace a saved village with guest data on an auth or network error.
  console.warn('Could not refresh the signed-in village')
 }finally{
  try{android.refreshDone()}
  catch{console.warn('Could not finish the widget job')}
 }
}
