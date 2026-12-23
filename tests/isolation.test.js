import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PGlite} from '@electric-sql/pglite'

test('database isolates two members, rejects stale writes and cascades deletion',async()=>{
 const db=new PGlite()
 const a='11111111-1111-4111-8111-111111111111',b='22222222-2222-4222-8222-222222222222'
 try{
 await db.exec(`
  create role authenticated; create role anon; create schema auth;
  create table auth.users(id uuid primary key);
  insert into auth.users values ('${a}'),('${b}');
  create function auth.uid() returns uuid language sql as $$select nullif(current_setting('test.uid',true),'')::uuid$$;
  grant usage on schema auth to authenticated,anon;
 `)
 await db.exec(readFileSync('supabase/migrations/202612210001_abide.sql','utf8'))
 const query=async sql=>(await db.query(sql)).rows
 const login=uid=>db.exec(`reset role; set role authenticated; set test.uid='${uid}'`)
 const get=id=>query(`select * from public.abide_library('${id}','America/Denver')`)
 const save=(id,v)=>query(`select public.abide_save('${id}',${v},'{"cards":[{"ref":"private"}],"fruit":{"owned":{"John 3:16":2},"harvests":{"2025-01-01":4},"upgrades":["vines"]},"days":["2025-01-01"]}',true,true) as result`)
 await db.exec('set role anon')
 await assert.rejects(get(a))
 await assert.rejects(query(`select public.abide_delete('${a}',0)`))
 await assert.rejects(query('select * from public.abide_libraries'))
 await login(a)
 assert.equal((await get(a))[0].timezone,'America/Denver')
 assert.equal((await save(a,0))[0].result.revision,1)
 assert.equal((await save(a,0))[0].result.conflict,true)
 assert.equal((await save(a,1))[0].result.days.length,2)
 await login(b)
 await assert.rejects(get(a))
 await assert.rejects(save(a,2))
 assert.equal((await get(b))[0].progress,null)
 assert.deepEqual((await query('select owner_id from public.abide_libraries')).map(x=>x.owner_id),[b])
 assert.equal((await query(`update public.abide_libraries set revision=4 where owner_id='${a}' returning *`)).length,0)
 await assert.rejects(query(`select public.abide_delete('${a}',2)`))
 await login(a)
 assert.equal((await get(a))[0].progress.cards[0].ref,'private')
 assert.deepEqual((await get(a))[0].progress.fruit,{owned:{'John 3:16':2},harvests:{'2025-01-01':4},upgrades:['vines']})
 assert.equal((await query(`select public.abide_delete('${a}',2) as deleted`))[0].deleted,true)
 await db.exec('reset role')
 assert.deepEqual((await query('select owner_id from public.abide_libraries')).map(x=>x.owner_id),[b])
 }finally{await db.close()}
})
