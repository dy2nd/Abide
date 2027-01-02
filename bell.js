import {android} from './android-widget.js'
import {reminders} from './reminders.js'

export function bell(dialog){
 if(android?.reminderTime&&android?.setReminder)return reminders(dialog,'Bell Tower')
 const message=android
  ?'Update the Abide Android app to set a daily reminder.'
  :'Daily reminders are available in the Abide Android app. The browser and home screen shortcut can’t send them.'
 dialog('Bell Tower',`<p>${message}</p><p>Reminders stay off until you choose a time and save it on your Android phone.</p>
 <button class="option" data-do="settings">Open Settings</button>`)
}
