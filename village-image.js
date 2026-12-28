// A vector image is shared across all instances and rasterized by the browser
// at the displayed scale. Keep the original paths for standalone exports.
export function sceneryImage(id,art,x,y,w,h){
 const source=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" stroke-linejoin="round" stroke-linecap="round"><defs>${art}</defs><use href="#${id}"/></svg>`
 return `<image id="${id}" x="${x}" y="${y}" width="${w}" height="${h}" pointer-events="none" href="data:image/svg+xml,${encodeURIComponent(source)}"/>`
}
