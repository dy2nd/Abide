// Keep the APK out of public/ so Vite never embeds a prior APK inside a new
// one or asks a web visitor to download it for offline use.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

const read=path=>fs.readFileSync(path)
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const files=fs.readdirSync('.').filter(f=>/\.(js|html|css|json)$/.test(f))
for(const dir of ['public','android/src','android/res']){
 for(const name of fs.readdirSync(dir,{recursive:true})){
  const path=dir+'/'+name
  if(fs.statSync(path).isFile())files.push(path)
 }
}
files.push('android/AndroidManifest.xml','android/build.sh','.env.pages')
const inputs=digest(JSON.stringify(files.sort().map(path=>[path,digest(read(path))])))
const code=Number(read('android/AndroidManifest.xml').toString().match(/android:versionCode="(\d+)"/)[1])
const dest='release/Abide.apk'
const meta='release/android.json'
if(process.argv.includes('--stage')){
 const apk='android/build/Abide.apk'
 const tools=process.env.BUILD_TOOLS||process.env.ANDROID_HOME+'/build-tools/35.0.0'
 const signer=execFileSync(tools+'/apksigner',['verify','--print-certs',apk],{encoding:'utf8'})
 assert.ok(signer.includes('certificate SHA-256 digest: 30755e8c6a36e5ed6de44dd89f676ff4f38b8f8b023f9cad144d73d26611e3a9'),'Use the original Abide signing key')
 const info=execFileSync(tools+'/aapt',['dump','badging',apk],{encoding:'utf8'})
 assert.ok(info.includes("name='app.abide.vineyard' versionCode='"+code+"'"))
 if(fs.existsSync(meta)){
  const previous=JSON.parse(read(meta))
  assert.ok(code>previous.code || (code===previous.code && previous.inputs===inputs),'Increase android:versionCode before releasing changes')
 }
 fs.mkdirSync('release',{recursive:true})
 fs.copyFileSync(apk,dest)
 fs.writeFileSync(meta,JSON.stringify({code,inputs,sha256:digest(read(dest))},null,2)+'\n')
}else{
 const release=JSON.parse(read(meta))
 assert.equal(release.code,code)
 assert.equal(release.inputs,inputs,'APK out of date. Increase versionCode and run npm run release:android.')
 assert.equal(digest(read(dest)),release.sha256,'Unexpected APK contents')
 fs.copyFileSync(dest,'pages/Abide.apk')
 fs.writeFileSync('pages/android-version.txt',code+'\n')
}
