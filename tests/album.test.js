import test from 'node:test'
import assert from 'node:assert/strict'
import {recordAlbum,albumData,albumKeys} from '../album.js'
import {cleanProgress,mergeBackup} from '../progress.js'

const library=()=>cleanProgress({cards:[],days:[],reverse:false})
const d='2026-06-01'
const refs=n=>Array.from({length:n},(_,i)=>i<176?'Psalm 119:'+(i+1):'Psalm '+(i-175)+':1')
test('multiple milestones keep immutable compact photos and tolerate repeated restores',()=>{
 const s=library()
 assert.ok(recordAlbum(s,d,true))
 assert.deepEqual(s.album.start,{version:1,date:d,n:0,days:0,flags:['estate-v1']})
 s.mastered=refs(25)
 s.days.push(d)
 recordAlbum(s,d)
 const photo=structuredClone(s.album.v10)
 assert.equal(photo.n,25)
 assert.equal(photo.date,d)
 s.mastered=refs(250)
 s.fruit.upgrades.push('growerHome')
 assert.ok(recordAlbum(s,'2026-06-02'))
 assert.equal(recordAlbum(s,'2026-06-02'),false)
 assert.deepEqual(s.album.v10,photo)
 assert.ok(s.album.home.flags.includes('growerHome'))
 assert.deepEqual(Object.keys(s.album).sort(),[...albumKeys].sort())
 assert.deepEqual(mergeBackup(s,s).album,s.album)
 assert.ok(JSON.stringify(s.album).length<3000)
})
test('veteran backfill, best streak tie and real capture preference',()=>{
 const s=library()
 s.mastered=refs(50)
 s.days=[d,'2026-06-02','2026-06-09','2026-06-10']
 recordAlbum(s,'2026-06-10',true)
 assert.equal(s.album.streak.best,2)
 assert.equal(s.album.streak.date,'2026-06-02')
 assert.equal(s.album.v25.recreated,true)
 assert.equal(s.album.v25.date,undefined)
 const newPlayer=library()
 recordAlbum(newPlayer,d,true)
 assert.equal(mergeBackup(s,newPlayer).album.start.date,d)
 s.days.push('2026-06-11')
 recordAlbum(s,'2026-06-11')
 assert.equal(s.album.streak.best,3)
 assert.ok(!s.album.streak.recreated)
})
test('strip foreign keys and unknown art from photos',()=>{
 const s=library()
 recordAlbum(s,d)
 const m={...s.album.start,flags:['estate-v1','<script>','private'],words:'private'}
 assert.deepEqual(albumData({first:m,other:m}),{album:{first:s.album.start}})
})

test('fresh reinstall does not date the initial vineyard of a veteran backup',async()=>{
 const {starters}=await import('../starters.js')
 const s=cleanProgress({cards:starters,starter:true,days:[],reverse:false})
 recordAlbum(s,d)
 const backup=library()
 backup.mastered=refs(50)
 const r=mergeBackup(s,backup)
 recordAlbum(r,d,true)
 assert.equal(r.album.start.recreated,true)
 assert.equal(r.album.start.date,undefined)
})

import {memories} from '../memories.js'
test('a photo remembers its real reference across reload and a newer device merge',()=>{
 const older=library(),recent=library()
 older.mastered=['Job 1:21','John 15:5','Job 1:20','1 John 4:19',...refs(10)]
 recent.mastered=['Luke 15:10']
 recordAlbum(older,d)
 recordAlbum(recent,'2026-06-04')
 const copy=cleanProgress(JSON.parse(JSON.stringify(older)))
 assert.equal(copy.album.first.ref,'Job 1:21')
 assert.equal(copy.album.v10.ref,'Psalm 119:6')
 assert.equal(mergeBackup(recent,copy).album.first.ref,'Job 1:21')
 const pages=memories(copy)
 assert.equal(pages.find(p=>p.key==='pair').detail,'Job 1:20–21')
 assert.equal(pages.find(p=>p.key==='books').detail,'Job\nJohn\n1 John')
 assert.equal(new Set(pages.map(p=>p.frame.join())).size,pages.length)
 assert.ok(!memories(recent).some(p=>['books','pair'].includes(p.key)))
})
test('older photos recover recorded order and reject untrusted references',()=>{
 const s=library()
 s.mastered=['Luke 15:10','Job 1:21']
 recordAlbum(s,d)
 delete s.album.first.ref
 const old=cleanProgress(s)
 assert.equal(old.album.first.ref,'Luke 15:10')
 assert.ok(old.album.first.estimated)
 s.album.first.ref='<img src=x>'
 assert.equal(cleanProgress(s).album.first.ref,'Luke 15:10')
 assert.equal(albumData(s.album).album.first.ref,undefined)
})
