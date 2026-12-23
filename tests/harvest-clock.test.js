import {test} from 'node:test'
import assert from 'node:assert/strict'
import {harvestCountdown} from '../harvest-clock.js'

const remaining=(zone,time)=>harvestCountdown(zone,new Date(time))

test('harvest counts down to the practice day boundary, always showing time until ready',()=>{
 assert.equal(remaining('UTC','2026-12-31T19:48:00Z'),'4h 12m')
 assert.equal(remaining('UTC','2026-12-31T23:48:00Z'),'12m')
 assert.equal(remaining('UTC','2026-12-31T23:59:25Z'),'35s')
 assert.equal(remaining('UTC','2026-12-31T23:59:59.999Z'),'1s')
 assert.equal(remaining('UTC','2027-01-01T00:00:00Z'),'24h')
 assert.equal(remaining('UTC','2026-12-31T23:59:59Z'),'1s')
})

test('changing account zones recalculates the harvest, including partial-hour offsets',()=>{
 const time='2026-05-01T18:14:40Z'
 assert.equal(remaining('Asia/Kathmandu',time),'20s')
 assert.equal(remaining('Asia/Kolkata',time),'16m')
 assert.equal(remaining('America/New_York',time),'9h 46m')
})

test('spring and fall daylight transitions use actual elapsed time',()=>{
 const zone='America/New_York'
 assert.equal(remaining(zone,'2026-03-08T05:00:00Z'),'23h')
 assert.equal(remaining(zone,'2026-03-08T07:00:00Z'),'21h')
 assert.equal(remaining(zone,'2026-11-01T04:00:00Z'),'25h')
 assert.equal(remaining(zone,'2026-11-01T05:30:00Z'),'23h 30m')
 assert.equal(remaining(zone,'2026-11-01T06:30:00Z'),'22h 30m')
})

test('harvest renews even when a timezone skips midnight',()=>{
 assert.equal(remaining('America/Sao_Paulo','2018-11-04T02:59:59Z'),'1s')
 assert.equal(remaining('America/Sao_Paulo','2018-11-04T03:00:00Z'),'23h')
})
