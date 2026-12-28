import './school.css'

export function school(state,dialog,typing,apply){
 const group=[2,3,4].includes(state.groupSize)?state.groupSize:3
 const choice=(name,value,checked,label)=>`<label>
  <input type="radio" name="${name}" value="${value}" ${checked?'checked':''}><span>${label}</span>
 </label>`
 dialog('Schoolhouse',`<div class="school">
  <fieldset><legend>Verses at a time</legend>
   <div>${[2,3,4].map(n=>choice('group',n,n===group,n)).join('')}</div>
   <small>Practice rotates through this many verses. Due reviews are separate.</small>
  </fieldset>
  <fieldset><legend>Fill in the gaps</legend>
   <div>${choice('clues','standard',!state.extraClues,'Standard')}${choice('clues','extra',state.extraClues,'Extra clues')}</div>
   <small>Extra clues show more words at first. You’ll still recall the reference and the full verse on your own.</small>
  </fieldset>
  ${typing.settings()}
  <button class="primary">Save practice choices</button>
 </div>`)
 const root=document.querySelector('.school')
 root.querySelector('button').onclick=()=>apply(
  Number(root.querySelector('[name=group]:checked').value),
  root.querySelector('[name=clues]:checked').value==='extra'
 )
}
