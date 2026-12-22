import test from 'node:test'
import assert from 'node:assert/strict'
import {mergeBackup} from '../progress.js'
test('merging preserves current cards, deduplicates references, retains rewards and resolves ID collisions',()=>{
 const card={ref:'Romans 8:38–39',words:'existing',id:14,n:1}
 const local={cards:[card],days:['2026-02-28'],reverse:true,last:14}
 const older={cards:[{...card,id:2,ref:'romans 8:38-39',n:3},{...card,ref:'John 1:1'}],days:['2024-02-29'],reverse:false}
 const result=mergeBackup(local,older)
 assert.equal(result.cards.length,2)
 assert.equal(result.cards[0].n,1)
 assert.equal(result.reverse,true)
 assert.notEqual(result.cards[1].id,14)
 assert.equal(older.cards[1].id,14)
 assert.equal(result.mastered.length,2)
 assert.deepEqual(result.days,['2024-02-29','2026-02-28'])
 assert.deepEqual(mergeBackup(result,older),result)
})
