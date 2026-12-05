import test from 'node:test';
import assert from 'node:assert/strict';
let api={};try{api=await import('../scripts/caption-alignment.mjs');}catch{}
const captions={events:[
 {tStartMs:627998,dDurationMs:5100,segs:[{utf8:'Listen'},{utf8:' first,',tOffsetMs:300},{utf8:' then',tOffsetMs:1300},{utf8:' shadow.',tOffsetMs:1500}]},
 {tStartMs:630598,dDurationMs:5700,segs:[{utf8:'Good'},{utf8:' morning.',tOffsetMs:100},{utf8:' [music]',tOffsetMs:829},{utf8:' How',tOffsetMs:1000},{utf8:' are',tOffsetMs:1100},{utf8:' you',tOffsetMs:1200},{utf8:' today?',tOffsetMs:1300}]},
 {tStartMs:633098,dDurationMs:3200,segs:[{utf8:'Now'},{utf8:' shadow',tOffsetMs:200},{utf8:' with',tOffsetMs:700},{utf8:' me.',tOffsetMs:1000}]},
 {tStartMs:637698,dDurationMs:3700,segs:[{utf8:'Good'},{utf8:' morning.',tOffsetMs:100},{utf8:' How',tOffsetMs:900},{utf8:' are',tOffsetMs:1000},{utf8:' you',tOffsetMs:1200},{utf8:' today?',tOffsetMs:1300}]}
]};
test('word timing isolates the sentence from instructions and the following repetition',()=>{
 const words=api.captionWords(captions);
 const clip=api.alignPhrase(words,'Good morning. How are you today?',627);
 assert.equal(clip.start,630.478);
 assert.ok(clip.end>632&&clip.end<633.098);
 assert.equal(clip.matchedText,'good morning how are you today');
});
test('repeated sentences are resolved near the existing position, not at an unrelated occurrence',()=>{
 const clip=api.alignPhrase(api.captionWords(captions),'Good morning. How are you today?',638);
 assert.equal(clip.start,637.578);
 assert.equal(api.alignPhrase(api.captionWords(captions),'A missing sentence.',627),null);
});
test('written numbers and contractions match the spoken caption words',()=>{
 assert.deepEqual(api.normalizedWords("I've got a meeting at 2:00. It isn't $10."),api.normalizedWords('I have got a meeting at two. It is not ten dollars.'));
});
