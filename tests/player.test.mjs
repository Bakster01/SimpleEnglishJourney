import test from 'node:test';
import assert from 'node:assert/strict';
let Clip; try { ({Clip}=await import('../dist/clip.js')); } catch {}
test('new excerpt replaces the previous stop boundary',()=>{assert.equal(typeof Clip,'function');let time=10,pauses=0; const c=new Clip({getCurrentTime:()=>time,pauseVideo:()=>pauses++});c.start(0,20);c.start(0,50);time=21;c.tick();assert.equal(pauses,0);time=50;c.tick();assert.equal(pauses,1);c.tick();assert.equal(pauses,1);});
test('cancelled excerpt does not pause subsequent manual playback',()=>{assert.equal(typeof Clip,'function');let pauses=0; const c=new Clip({getCurrentTime:()=>100,pauseVideo:()=>pauses++});c.start(0,20);c.cancel();c.tick();assert.equal(pauses,0);});
test('backward seek waits for the new excerpt instead of stopping on stale time',()=>{let time=900,pauses=0; const c=new Clip({getCurrentTime:()=>time,pauseVideo:()=>pauses++});c.start(100,120);c.tick();assert.equal(pauses,0);time=100;c.tick();time=121;c.tick();assert.equal(pauses,1);});
