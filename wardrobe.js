// Permanent purchases use the same wallet, reserve and backup rules as the village.
export const clothes=[
 ['red','Ruby scarf',15],
 ['sage','Sage scarf',25],
 ['blue','Blue scarf',25],
 ['grape','Grape bandana',30],
 ['straw','Vineyard hat',35],
 ['blossom','Flower crown',40]
].map(([id,name,cost])=>({id,name,cost,parent:'pip',goal:5}))
export const garment=id=>clothes.find(item=>item.id===id)

// Only a whitelisted outfit reaches a standalone widget or a new scrapbook photo.
// The live map inherits the wardrobe selection through guide.css.
export const outfitFlags=clothes.map(item=>'wear-'+item.id)
export function photoClothes(flags){
 const selected=outfitFlags.find(flag=>flags.has(flag))?.slice(5)
 return {selected,color:{red:'#c74026',blue:'#3576af',sage:'#618758',grape:'#75408d'}[selected]}
}
