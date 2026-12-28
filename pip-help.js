import {pipFace} from './village-life.js'
import {buildingHelp} from './building-help.js'
import {estateItems,upgrades} from './fruit.js'

const sheep=pipFace()
export function helpButton(key){
 return `<button type="button" class="pip-help" data-pip-help="${key}" aria-label="Ask Pip for help" title="Ask Pip"><svg aria-hidden="true" viewBox="-50 -78 63 63" stroke-linecap="round" stroke-linejoin="round">${sheep}</svg></button>`
}
const menus={
 'Vineyard shop':['Vineyard shop','Open a category to compare prices. Tap a building to see what it does before you spend fruit.','“View” opens a place you already own. You can also tap it directly on your map.'],
 Settings:['Make Abide yours','Turn on Typing mode if you’d like to type your answers. Otherwise, say them to yourself and rate how you did.','Tap my face anywhere for help with that screen. Replay my tips to start the tour again.'],
 'Testing mode':['Your test village','Explore a fully grown village with sample verses and fruit. You can try things here without changing your account.','Exit or refresh to discard the test and return to your own village.'],
 'Today’s pick':['Today’s reading','One reading counts for all three daily quests.','Read the passage, then mark it as read. Adding it to Practice is optional.'],
 'Choose a reading':['Choose a reading','Your recommendation themes are hidden. You can still read a verse today.','Pick a passage and open it for free.'],
 'Move progress':['Moving your progress','A backup lets you carry your library to another device. Keep it private.','Copy your progress here. On the other device, open Move progress and paste your copy.'],
 'Save your progress':['Save your progress','A Google sign-in lets you keep the same library across devices.','Choose the same Google account each time. You can also close this screen and practice as a guest.'],
 'Save Abide':['Keep Abide handy','Add Abide to your home screen for quick access.','Follow the steps for your phone, then open Abide from its icon.'],
 'Add verse':['Add a verse','Type the book, chapter and verse, like John 15:5. I’ll fill in the words if I know them.','Otherwise, paste the NIV text. Check the passage and price before adding it to Practice.'],
 'Verse context':['Behind the verse','Start with the passage, then look at what was happening around it. Some verses have only a book introduction.','Follow a reading link for the surrounding verses. The notes are here to help you study.'],
 'Upgrade verse':['Unlock an upgrade','This passage opens a new farm upgrade when you memorize it.','Learn it in Practice, then come back to the farm to buy the upgrade.'],
 Streak:['Your practice streak','Rate a card to count today. The flame shows how long you’ve kept practicing.','Check the days here to see your progress and your rest day.'],
 Homes:['Homes for your neighbors','These homes add families to your village. They don’t increase your harvest.','Choose a house to see its cost. After you build it, use View on map to find it.'],
 Decor:['Decorate your village','These decorations change how your village looks.','Buy a decoration once, then hide it or show it again for free.'],
 word:['Verse reward','Earn more fruit for each new verse you memorize.','Open the passage for the next tier, memorize it, then return here to upgrade.'],
 capacity:['Daily limit','This sets how many new verses can earn fruit each day.','Buy the next tier to raise the limit. You can keep memorizing even after you reach it.'],
 'Pip’s wardrobe':['Pip’s wardrobe','Tap a look to preview it.','Buy it once with fruit, then wear it whenever you like.'],
 'Pip’s scrapbook':['Our scrapbook','I keep pictures of milestones you’ve reached in the vineyard.','Use the arrows to look through the moments you’ve unlocked.'],
 'Keep your progress?':['Guest progress','Only bring over a guest library if it belongs to you.','If someone else used this device, skip the import.'],
 'Restore progress?':['Check your backup','Replacing your library changes the cards you have saved.','Close this window if you’re unsure which copy to keep.'],
 'Import progress?':['Combine libraries','Merge keeps cards from both libraries.','Check which backup you selected before you continue.'],
 'Delete Abide account?':['Deleting an account','Deleting your account permanently removes your synced progress.','Close this window to keep your account. Sign out instead if you just want to switch users.']
}
const areas={'Daily quests':'daily',Discover:'discover','Village upgrades':'farm','Daily reminder':'building:bell'}
export function menuKey(title){
 if(Object.hasOwn(areas,title))return areas[title]
 if(Object.hasOwn(menus,title))return title
 if(title.endsWith(' day streak'))return 'Streak'
 if(title.startsWith('Remove '))return 'remove'
 const item=estateItems.find(item=>item.name===title)||upgrades.find(item=>item.home&&item.name===title)
 if(item){
  if(item.parent==='pip')return 'Pip’s wardrobe'
  const id=item.species?'trees':item.parent||item.id
  if(buildingHelp[id])return 'building:'+id
 }
 const key=Object.keys(buildingHelp).find(key=>buildingHelp[key][0]===title)
 return key?'building:'+key:null
}
export function helpCopy(key){
 if(key.startsWith('building:'))return buildingHelp[key.slice(9)]
 if(key==='remove')return ['Set a verse aside','Removing this card takes it out of your library. You keep the rewards you’ve earned.','You can add it back later.','Got it']
 if(Object.hasOwn(menus,key))return [...menus[key],'Got it']
}
