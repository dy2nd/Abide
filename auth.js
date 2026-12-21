import {createClient} from '@supabase/supabase-js'

const url=import.meta.env.VITE_SUPABASE_URL
const publicKey=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
// The preview switch only controls the UI. Supabase authenticates every user
// and enforces row ownership independently of the browser.
const storageKey='abide-auth-'+new URL('./',location.href).pathname
const preview=new URLSearchParams(location.search).get('accounts')==='preview'
const enabled=import.meta.env.VITE_EMAIL_READY==='true'||preview||hasSession()
function hasSession(){
 try{return !!localStorage.getItem(storageKey)}catch{return false}
}
export const client=enabled&&url&&publicKey?createClient(url,publicKey,{
 auth:{storageKey,detectSessionInUrl:false,flowType:'pkce'}
}):null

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
export function emailDialog(dialog){
 dialog('Sign in to Abide',`<form class="signin">
 ${preview?'<small>Preview · The default email service only delivers to project team members.</small>':''}
 <p>Use your email to save your verses and streak across devices. Your first sign-in creates a free account.</p>
 <label>Email address<input type="email" inputmode="email" autocomplete="email" autocapitalize="none" required maxlength="254" placeholder="you@example.com"></label>
 <small role="status" aria-live="polite"></small>
 <button type="submit" class="primary">Send code</button>
 <button type="button" class="option" data-do="close">Continue as guest</button></form>`)
 const form=document.querySelector('.signin')
 const email=form.querySelector('input'),status=form.querySelector('small'),submit=form.querySelector('button')
 let token
 form.onsubmit=async event=>{
  event.preventDefault()
  if(submit.disabled)return
  submit.disabled=true
  email.readOnly=true
  status.textContent=token?'Verifying…':'Requesting your code…'
  try{
   const address=email.value.trim()
   if(token){
    const {error,data}=await client.auth.verifyOtp({email:address,token:token.value.trim(),type:'email'})
    if(error||!data.session)throw error||new Error()
    return
   }
   const {error}=await client.auth.signInWithOtp({email:address,options:{shouldCreateUser:true}})
   if(error)throw error
   if(!form.isConnected)return
   status.insertAdjacentHTML('beforebegin','<label>One-time code<input required autocomplete="one-time-code" type="text" inputmode="numeric" pattern="[0-9]{6,10}" maxlength="10"></label>')
   token=form.querySelector('[autocomplete="one-time-code"]')
   status.textContent='Enter the code from your email. Check your spam folder if needed.'
   submit.textContent='Verify and sign in'
   token.focus()
   submit.insertAdjacentHTML('afterend','<button type="button" class="option" data-do="signin">Change email or request another code</button>')
  }catch(error){
   if(!token)email.readOnly=false
   status.textContent=error?.status===429?'Please wait a minute before trying again.':token?'Could not verify the code. Check the code and your connection or request a new one.':'Could not send a code. Check your email address and connection, then try again.'
  }finally{submit.disabled=false}
 }
}
