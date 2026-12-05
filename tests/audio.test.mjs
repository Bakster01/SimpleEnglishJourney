import test from 'node:test';
import assert from 'node:assert/strict';
let createAudioPlayer;try{({createAudioPlayer}=await import('../dist/player.js'));}catch{}
class AudioElement extends EventTarget {currentTime=0;duration=1612;readyState=1;playbackRate=1;paused=true;play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}}
test('audio excerpt seeks, uses requested speed, and stops at its boundary',async()=>{assert.equal(typeof createAudioPlayer,'function');const audio=new AudioElement();let ended=0;const api=createAudioPlayer(audio,{onReady:()=>{},onStatus:()=>{},onEnd:()=>ended++});api.playClip(627,645,0.75);await Promise.resolve();assert.equal(audio.currentTime,627);assert.equal(audio.playbackRate,0.75);assert.equal(audio.paused,false);audio.dispatchEvent(new Event('timeupdate'));audio.currentTime=645;audio.dispatchEvent(new Event('timeupdate'));assert.equal(audio.paused,true);assert.equal(ended,1);});
test('stopping an excerpt cancels its pending boundary',()=>{assert.equal(typeof createAudioPlayer,'function');const audio=new AudioElement();let ended=0;const api=createAudioPlayer(audio,{onReady:()=>{},onStatus:()=>{},onEnd:()=>ended++});api.playClip(627,645,1);audio.dispatchEvent(new Event('timeupdate'));api.stop();audio.currentTime=650;audio.dispatchEvent(new Event('timeupdate'));assert.equal(ended,0);assert.equal(audio.paused,true);});
test('audio errors leave a useful failure status',()=>{assert.equal(typeof createAudioPlayer,'function');const audio=new AudioElement();let error=false;createAudioPlayer(audio,{onReady:()=>{},onStatus:(text,failed)=>{if(failed)error=true;},onEnd:()=>{}});audio.dispatchEvent(new Event('error'));assert.equal(error,true);});
test('complete audio is loaded as a seekable local blob even without HTTP ranges',async()=>{const module=await import('../dist/player.js');assert.equal(typeof module.loadAudioFile,'function');let loaded=false;const audio={src:'',load(){loaded=true;}};const url=await module.loadAudioFile(audio,'/track.m4a',async()=>new Response(new Uint8Array([0,0,0,12,102,116,121,112,77,52,65,32]),{headers:{'Content-Type':'application/octet-stream'}}));assert.equal(loaded,true);assert.match(audio.src,/^blob:/);assert.equal((await (await fetch(url)).arrayBuffer()).byteLength,12);URL.revokeObjectURL(url);});

test('excerpt stops on its fine clock even when no timeupdate event arrives',()=>{
 const audio=new AudioElement();let frame=null,ended=0;
 const api=createAudioPlayer(audio,{onReady:()=>{},onStatus:()=>{},onEnd:()=>ended++},{schedule:cb=>{frame=cb;return 1;},cancel:()=>{frame=null;}});
 api.playClip(10,11,1);assert.equal(typeof frame,'function');
 audio.currentTime=11.015;frame();assert.equal(audio.paused,true);assert.equal(ended,1);
});
test('playback waits for seeking and a cancelled seek cannot start an old excerpt',()=>{
 const audio=new AudioElement();audio.seeking=true;
 const api=createAudioPlayer(audio,{onReady:()=>{},onStatus:()=>{},onEnd:()=>{}});
 api.playClip(10,11,1);assert.equal(audio.paused,true);
 api.stop();audio.seeking=false;audio.dispatchEvent(new Event('seeked'));assert.equal(audio.paused,true);
 audio.seeking=true;api.playClip(20,21,1);assert.equal(audio.paused,true);
 audio.seeking=false;audio.dispatchEvent(new Event('seeked'));assert.equal(audio.paused,false);api.stop();
});
