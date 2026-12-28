import '@fontsource-variable/dm-sans'
import '@fontsource/lora/latin-600.css'
import './style.css'
// A visit never initializes auth, account storage, practice or widget services.
// Crossing the boundary closes the old document and its event listeners.
const visiting=()=>location.hash.startsWith('#visit')
const snapshot=visiting()
window.addEventListener('hashchange',()=>{
 if(snapshot||visiting())location.reload()
})
if(snapshot){
 Promise.all([import('./celebration.js'),import('./visit.js')])
  .then(([{visitor},{parseVisit}])=>visitor(parseVisit(location.hash)))
  .catch(()=>{document.querySelector('main').textContent='This vineyard could not be opened.'})
}else import('./app.js')
