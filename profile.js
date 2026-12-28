export function preferences(data){
 const out={}
 if(['sage','blue'].includes(data.scarf)&&data.fruit?.estate?.paid?.[data.scarf]===25)out.scarf=data.scarf
 return out
}
