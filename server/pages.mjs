// GitHub Pages has no server or database. Build relative URLs and cache only the
// public static application. Practice data always stays outside Cache Storage.
import {build} from 'vite'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import catalog from '../verses.js'
if(process.env.VITE_SUPABASE_PUBLISHABLE_KEY && !process.env.VITE_SUPABASE_PUBLISHABLE_KEY.startsWith('sb_publishable_')){
 throw Error('Only a Supabase publishable key may be included in the app')
}
const outDir='pages'
const refs=catalog.map(({id,ref,topic})=>({id,ref,topic,n:0}))
// Cache the complete text independently from the frequently changing UI.
const codeSplitting={groups:[{name:'study',test:/-context\.json$/},{name:'niv',test:/niv-catalog\.json$/}]}
await build({mode:'pages',base:'./',build:{outDir,rolldownOptions:{output:{codeSplitting}}},plugins:[{
 name:'references',enforce:'pre',
 load(id){if(id.endsWith('/verses.js'))return 'export default '+JSON.stringify(refs)}
}]})
const files=fs.readdirSync(outDir,{recursive:true}).filter(f=>f!=='sw.js'&&fs.statSync(outDir+'/'+f).isFile())
const hash=createHash('sha256')
for(const f of files)hash.update(f).update(fs.readFileSync(outDir+'/'+f))
const version=hash.digest('hex').slice(0,16)
fs.writeFileSync(outDir+'/sw.js',`
const scope=self.registration.scope
const prefix='abide-'+scope
const version=prefix+'${version}'
const urls=${JSON.stringify(files)}.map(f=>new URL(f,scope).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(scope))return
 const url=req.url.split('?')[0]
 const key=url===scope?scope+'index.html':url
 if(!urls.includes(key))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  if(req.mode==='navigate'){
   try{
    const response=await fetch(req,{cache:'no-cache'})
    if(response.ok)return response
   }catch{}
  }
  return await cache.match(key)||fetch(req)
 })())
})
`)
fs.writeFileSync(outDir+'/.nojekyll','')

// Distribute the installer separately from the offline app cache.
await import("./android-release.mjs")

// The share preview is for social clients only. Keep it outside the offline cache and APK.
fs.copyFileSync('server/abide-share.jpg',outDir+'/abide-share.jpg')
