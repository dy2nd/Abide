import {android} from './android-widget.js'
export function reminderOption(){
 if(!android?.reminderTime)return ''
 const time=android.reminderTime()
 return '<button class="option" data-do="reminders">Daily reminder · '+(/^\d\d:\d\d$/.test(time)?time:'Off')+'</button>'
}
export function reminders(dialog,title='Daily reminder'){
 const current=android.reminderTime()
 dialog(title,`<p>Choose a time on this phone. Abide skips the reminder when it knows you’ve practiced today. Android may delay delivery to save battery.</p>
 <label for="reminder">Local time</label>
 <input type="time" required id="reminder">
 <button class="primary" id="schedule">Save reminder</button>
 <button class="option" id="cancel-reminder">Turn off</button>
 <p class="reminder-status" role="status"></p>
 <button class="option" data-do="settings">Back to settings</button>`)
 const input=document.getElementById('reminder')
 input.value=current||'09:00'
 const note=document.querySelector('.reminder-status')
 function status(){
  const value=android.reminderTime()
  note.textContent=value?'Reminder set for '+value+'.':'No reminder set. Check notification permissions in Android Settings.'
 }
 document.getElementById('schedule').onclick=()=>{
  if(!input.reportValidity())return
  if(!android.setReminder(input.value))return status()
  if(!android.reminderTime())note.textContent='Allow notifications to finish setting your reminder.'
  else status()
 }
 document.getElementById('cancel-reminder').onclick=()=>{
  android.setReminder('')
  note.textContent='Daily reminder off.'
 }
}
window.addEventListener('abide-reminder',()=>{
 const note=document.querySelector('.reminder-status')
 if(!note)return
 const time=android.reminderTime()
 note.textContent=time?'Reminder set for '+time+'.':'Reminder off. Allow notifications in Android Settings to enable it.'
})
