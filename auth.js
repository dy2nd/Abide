import {android} from './android-widget.js'
import {createClient} from '@supabase/supabase-js'

const url=import.meta.env.VITE_SUPABASE_URL
const publicKey=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const home=new URL('./',location.href)
const storageKey='abide-auth-'+home.pathname
export const client=url&&publicKey?createClient(url,publicKey,{
 auth:{storageKey,detectSessionInUrl:false,flowType:'pkce'}
}):null

// Use the actual provider configuration, so unconfigured builds stay in guest mode.
export async function googleAvailable(){
 if(!client)return false
 try{
  const response=await fetch(url+'/auth/v1/settings',{
   headers:{apikey:publicKey},cache:'no-store',signal:AbortSignal.timeout(8000)
  })
  return response.ok&&(await response.json()).external?.google===true
 }catch{return false}
}

export async function finishGoogle(){
 const query=new URLSearchParams(location.search)
 const code=query.get('code')
 const failed=query.has('error')||new URLSearchParams(location.hash.slice(1)).has('error')
 if(!code&&!failed)return ''
 // Clear single-use credentials from browser history before rendering the app.
 history.replaceState(null,'',home.pathname)
 if(failed)return 'Sign-in was cancelled or declined. You can try again.'
 try{
  const {error,data}=await client.auth.exchangeCodeForSession(code)
  if(!error&&data.session)return ''
 }catch{}
 return 'Sign-in could not finish. Try again in the same browser you started in.'
}

export async function currentUser(){
 if(!client)return null
 const {data,error}=await client.auth.getSession()
 if(error)throw error
 if(!data.session)return null
 const result=await client.auth.getUser()
 if(result.error)throw result.error
 return result.data.user
}
export async function logout(){
 const {error}=await client.auth.signOut({scope:'local'})
 if(error)throw error
}

export function googleDialog(dialog){
 dialog('Save your progress',`<div class="google-login">
 <p>Take your verses and streak from one device to another. Choose a Google account to sign in or create your Abide account.</p>
 <button class="google-button" type="button">
 <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9z"/><path fill="#EA4335" d="M12 5.36c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.55 10.55 0 0 0 12 1a11 11 0 0 0-9.82 6.05l3.66 2.84C6.71 7.29 9.14 5.36 12 5.36z"/></svg>
 Continue with Google</button>
 <small role="status"></small>
 <button type="button" class="option" data-do="close">Continue as guest</button>
 <small>Guest progress stays on this device. You decide whether to import it when you sign in.</small></div>`)
 const button=document.querySelector('.google-button')
 const status=document.querySelector('.google-login [role=status]')
 button.onclick=async()=>{
  if(button.disabled)return
  button.disabled=true
  try{
   const {data,error}=await client.auth.signInWithOAuth({
    provider:'google',
    options:{
     redirectTo:android?'app.abide.vineyard://login/callback':home.href,
     skipBrowserRedirect:!!android,queryParams:{prompt:'select_account'}
    }
   })
   if(error)throw error
   if(android){
    if(!android.startGoogle(data.url))throw Error('Browser unavailable')
    status.textContent='Finish signing in with Google in your browser.'
    button.disabled=false
   }
  }catch{
   status.textContent='Could not open Google. Check your connection and try again.'
   button.disabled=false
  }
 }
}
