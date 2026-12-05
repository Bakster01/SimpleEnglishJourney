import test from 'node:test';
import assert from 'node:assert/strict';
let api={};try{api=await import('../dist/reorder.js');}catch{}

test('a trailing you can be inserted between are and today without losing words',()=>{
 const words=[{text:'How',index:0},{text:'are',index:1},{text:'today?',index:3},{text:'you',index:2}];
 const result=api.moveWord(words,3,2);
 assert.deepEqual(result.map(w=>w.text),['How','are','you','today?']);
 assert.deepEqual(words.map(w=>w.text),['How','are','today?','you']);
 assert.equal(new Set(result.map(w=>w.index)).size,4);
});
test('moving forwards, to either end, and repeated words preserves identity',()=>{
 const words=[{text:'I',index:0},{text:'think',index:1},{text:'I',index:2},{text:'can.',index:3}];
 assert.deepEqual(api.moveWord(words,0,3).map(w=>w.index),[1,2,3,0]);
 assert.deepEqual(api.moveWord(words,3,0).map(w=>w.index),[3,0,1,2]);
 assert.deepEqual(api.moveWord(words,2,2),words);
});
test('drop positions work across wrapped rows and outside their edges',()=>{
 const rects=[{left:10,top:10,width:60,height:40},{left:80,top:10,width:60,height:40},{left:10,top:60,width:90,height:40}];
 assert.equal(api.insertionIndex(rects,{x:5,y:20}),0);
 assert.equal(api.insertionIndex(rects,{x:75,y:25}),1);
 assert.equal(api.insertionIndex(rects,{x:150,y:25}),2);
 assert.equal(api.insertionIndex(rects,{x:20,y:75}),2);
 assert.equal(api.insertionIndex(rects,{x:110,y:75}),3);
 assert.equal(api.insertionIndex(rects,{x:0,y:110}),3);
 assert.equal(api.insertionIndex([],{x:0,y:0}),0);
});
