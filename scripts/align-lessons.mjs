import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {captionWords,alignPhrase} from './caption-alignment.mjs';
import {lessons} from '../dist/lessons.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const captionsDir=process.argv.find(a=>a.startsWith('--captions='))?.slice(11)??path.resolve(root,'sources');
const write=process.argv.includes('--write');
const files=lessons.map(lesson=>[lesson.day,lesson.day===1?'lesson.js':`lesson${lesson.day}.js`]);
// The caption writes room 412 as a number; the lesson spells its spoken form.
const captionAliases={'16/natural-5':'Room 412 on the fourth floor.'};
const report={method:'YouTube word timestamps; 120 ms lead-in and guard before following speech',phrases:[],unmatched:[],sources:[]};
const outputs=[];
for(const [day,file] of files){
 const input=await fs.readFile(path.join(root,'dist',file),'utf8');
 const [prefix,json]=input.split('export const blocks = ');
 const blocks=JSON.parse(json.trim().replace(/;$/,''));
 const raw=await fs.readFile(path.join(captionsDir,`day${day}-word-captions.en.json3`),'utf8');
 report.sources.push({day,sha256:createHash('sha256').update(raw).digest('hex')});
 const words=captionWords(JSON.parse(raw));
 for(const block of blocks)for(const phrase of block.phrases){
  const captionText=captionAliases[`${day}/${phrase.id}`]??phrase.en;
  const match=alignPhrase(words,captionText,phrase.start);
  if(!match){report.unmatched.push({day,id:phrase.id,en:phrase.en});continue;}
  report.phrases.push({day,id:phrase.id,en:phrase.en,oldStart:phrase.start,oldEnd:phrase.end,...match});
  phrase.start=match.start;phrase.end=match.end;
 }
 outputs.push({file,content:prefix+'export const blocks = '+JSON.stringify(blocks,null,2)+';\n'});
}
console.log(JSON.stringify({matched:report.phrases.length,unmatched:report.unmatched,write}));
if(report.unmatched.length)process.exitCode=1;
else if(write){
 for(const output of outputs)await fs.writeFile(path.join(root,'dist',output.file),output.content);
 await fs.mkdir(path.join(root,'docs'),{recursive:true});
 await fs.writeFile(path.join(root,'docs','audio-alignment.json'),JSON.stringify(report,null,2)+'\n');
}
