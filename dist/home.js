import {lessons} from './lessons.js?v=day13-20261205';
import {loadProgress} from './core.js?v=day13-20261205';
function updateProgress(){let storage;try{storage=localStorage;}catch{}for(const lesson of lessons){const phrases=lesson.blocks.flatMap(b=>b.phrases);const progress=loadProgress(storage,phrases.map(p=>p.id),lesson.progressKey);document.getElementById('day'+lesson.day+'-progress').textContent=progress.done.length+' из '+phrases.length+' фраз';document.getElementById('day'+lesson.day+'-meter').value=progress.done.length;}}
updateProgress();window.addEventListener('pageshow',updateProgress);
