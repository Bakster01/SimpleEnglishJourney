const small=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function numberText(value){const n=Number(value);if(n<20)return small[n];if(n<100)return tens[Math.floor(n/10)]+(n%10?' '+small[n%10]:'');return String(value);}
const contractions={"let's":'let us',"i'm":'i am',"i've":'i have',"i'll":'i will',"i'd":'i would',"it's":'it is',"that's":'that is',"there's":'there is',"what's":'what is',"you're":'you are',"you've":'you have',"you'll":'you will',"we're":'we are',"we've":'we have',"we'll":'we will',"they're":'they are',"they've":'they have',"they'll":'they will',"don't":'do not',"doesn't":'does not',"didn't":'did not',"haven't":'have not',"hasn't":'has not',"hadn't":'had not',"isn't":'is not',"aren't":'are not',"wasn't":'was not',"weren't":'were not',"can't":'can not',"couldn't":'could not',"wouldn't":'would not',"shouldn't":'should not',"won't":'will not',"that'd":'that would',"it'd":'it would',"how's":'how is'};
export function normalizedWords(text){
 return text.toLowerCase().replace(/[’‘]/g,"'").replace(/\[[^\]]*\]/g,' ')
 .replace(/[a-z]+('[a-z]+)+/g,w=>contractions[w]??w)
 .replace(/\$(\d+)/g,(_,n)=>numberText(n)+' dollars')
 .replace(/\b(\d{1,2}):(\d{2})\b/g,(_,h,m)=>numberText(h)+(m==='00'?'':' '+numberText(m)))
 .replace(/\b\d+\b/g,numberText).replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean);
}
export function captionWords(captions){
 const words=[];
 for(const event of captions.events??[]){
  for(const seg of event.segs??[]){
   const time=(event.tStartMs+(seg.tOffsetMs??0))/1000;
   for(const text of normalizedWords(seg.utf8??''))words.push({text,time});
  }
 }
 return words.sort((a,b)=>a.time-b.time);
}
const rounded=n=>Math.round(n*1000)/1000;
export function alignPhrase(words,text,near,{radius=45}={}){
 const target=normalizedWords(text);if(!target.length)return null;
 const matches=[];
 for(let i=0;i<=words.length-target.length;i++){
  if(Math.abs(words[i].time-near)>radius)continue;
  if(target.every((w,j)=>words[i+j].text===w))matches.push(i);
 }
 matches.sort((a,b)=>Math.abs(words[a].time-near)-Math.abs(words[b].time-near));
 if(!matches.length)return null;
 const first=matches[0],last=first+target.length-1;
 const lastTime=words[last].time;
 const next=words.slice(last+1).find(w=>w.time>lastTime)?.time??Infinity;
 // Caption display durations overlap the next sentence: never use them as speech ends.
 const end=Math.min(lastTime+1.2,next-0.12);
 if(end<=lastTime)return null;
 return {start:rounded(Math.max(0,words[first].time-0.12)),end:rounded(end),firstWord:words[first].time,lastWord:lastTime,nextWord:Number.isFinite(next)?next:null,matchedText:target.join(' ')};
}
