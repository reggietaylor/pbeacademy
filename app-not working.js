'use strict';
const $=id=>document.getElementById(id),state={all:[],quiz:[],index:0,scores:new Map(),reviewed:new Set()};
const ids=['setup','partial','summary','menu','scoreButton','fileInput','urlInput','loadUrl','status','filters','selectAll','clearAll','randomize','startQuiz','progressText','progressBar','liveScore','questionNumber','pointValue','reference','question','answerPanel','answer','showAnswer','showQuestion','correct','incorrect','pointButtons','summaryPercent','summaryPoints','summaryQuestions','restartQuiz','newQuiz','closeSetup','closePartial'];const el=Object.fromEntries(ids.map(id=>[id,$(id)]));
function parse(text){const rows=[];text.replace(/^\uFEFF/,'').split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!x.startsWith('#')).forEach((line,i)=>{const p=line.split('|').map(x=>x.trim());if(i===0&&p[0].toLowerCase()==='points')return;if(p.length<4)throw Error(`Line ${i+1}: four fields are required.`);const points=Number(p[0]);if(!Number.isInteger(points)||points<1)throw Error(`Line ${i+1}: points must be a positive whole number.`);if(!p[1]||!p[2]||!p.slice(3).join('|'))throw Error(`Line ${i+1}: a required field is empty.`);rows.push({id:`q${i}-${Math.random()}`,points,reference:p[1],question:p[2],answer:p.slice(3).join('|')})});if(!rows.length)throw Error('No questions found.');return rows}
function escapeHtml(s){const d=document.createElement('div');d.textContent=s;return d.innerHTML}
function loadData(text,name){try{state.all=parse(text);el.filters.innerHTML='';[...new Set(state.all.map(q => q.reference))]
    .sort((a, b) => a.localeCompare(b, undefined, {
        numeric: true,
        sensitivity: 'base'
    })).forEach(ref=>{const label=document.createElement('label');label.innerHTML=`<input type="checkbox" value="${escapeHtml(ref)}" checked> ${escapeHtml(ref)}`;el.filters.append(label)});el.status.textContent=`${state.all.length} questions loaded from ${name}.`;el.startQuiz.disabled=false}catch(e){el.status.textContent=e.message;el.startQuiz.disabled=true}}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function beginQuiz(){const refs=new Set([...el.filters.querySelectorAll('input:checked')].map(x=>x.value));if(!refs.size){el.status.textContent='Select at least one chapter.';return}state.quiz=state.all.filter(q=>refs.has(q.reference));if(el.randomize.checked)shuffle(state.quiz);resetQuiz();el.setup.close()}
function resetQuiz(){state.index=0;state.scores.clear();state.reviewed.clear();render()}
function current(){return state.quiz[state.index]}
function render(){const q=current();if(!q)return;el.questionNumber.textContent=`Question ${state.index+1} of ${state.quiz.length}`;el.pointValue.textContent=`${q.points} point${q.points===1?'':'s'}`;el.reference.textContent=q.reference;el.question.textContent=q.question;el.answer.textContent=q.answer;showQuestionView();updateDisplays()}
function showQuestionView(){el.question.classList.remove('hidden');el.answerPanel.classList.add('hidden');el.showAnswer.classList.remove('hidden');el.showQuestion.classList.add('hidden');el.correct.classList.add('hidden');el.incorrect.classList.add('hidden');el.showAnswer.disabled=!current()}
function showAnswerView(){if(!current())return;state.reviewed.add(current().id);el.question.classList.add('hidden');el.answerPanel.classList.remove('hidden');el.showAnswer.classList.add('hidden');el.showQuestion.classList.remove('hidden');el.correct.classList.remove('hidden');el.incorrect.classList.remove('hidden');updateDisplays()}
function move(delta){if(!state.quiz.length)return;state.index=Math.max(0,Math.min(state.quiz.length-1,state.index+delta));render()}
function award(points){const q=current();if(!q)return;const earned=Math.max(0,Math.min(Number(points),q.points));state.scores.set(q.id,earned);state.reviewed.add(q.id);updateDisplays();if(state.index<state.quiz.length-1){state.index++;render()}else showSummary()}
function showPartial(){const q=current();el.pointButtons.innerHTML='';for(let value=0;value<q.points;value++){const button=document.createElement('button');button.textContent=value;button.onclick=()=>{el.partial.close();award(value)};el.pointButtons.append(button)}el.partial.showModal()}
function stats(){const scored=state.quiz.filter(q=>state.scores.has(q.id));const earned=scored.reduce((s,q)=>s+state.scores.get(q.id),0);const possible=scored.reduce((s,q)=>s+q.points,0);return{scored,earned,possible,percent:possible?Math.round(earned/possible*100):0}}
function updateDisplays(){const progress=state.quiz.length?Math.round(state.reviewed.size/state.quiz.length*100):0;el.progressText.textContent=progress+'%';el.progressBar.style.width=progress+'%';const s=stats();el.liveScore.textContent=`Score: ${s.percent}% · ${s.earned} / ${s.possible} points`}
function showSummary(){const s=stats();el.summaryPercent.textContent=s.percent+'%';el.summaryPoints.textContent=`${s.earned} of ${s.possible} possible points earned.`;el.summaryQuestions.textContent=`${s.scored.length} of ${state.quiz.length} questions answered.`;el.summary.showModal()}
function returnToMain(){el.summary.close();state.quiz=[];state.index=0;state.scores.clear();state.reviewed.clear();el.questionNumber.textContent='Question 0 of 0';el.pointValue.textContent='0 points';el.reference.textContent='';el.question.textContent='Load quiz data to begin.';showQuestionView();updateDisplays();el.setup.showModal()}
el.fileInput.onchange=async e=>{if(e.target.files[0])loadData(await e.target.files[0].text(),e.target.files[0].name)};el.loadUrl.onclick=async()=>{try{const r=await fetch(el.urlInput.value,{cache:'no-store'});if(!r.ok)throw Error(`HTTP ${r.status}`);loadData(await r.text(),el.urlInput.value)}catch(e){el.status.textContent=`Unable to load URL: ${e.message}. Check CORS settings.`}};el.selectAll.onclick=()=>el.filters.querySelectorAll('input').forEach(x=>x.checked=true);el.clearAll.onclick=()=>el.filters.querySelectorAll('input').forEach(x=>x.checked=false);el.startQuiz.onclick=beginQuiz;el.menu.onclick=()=>el.setup.showModal();el.showAnswer.onclick=showAnswerView;el.showQuestion.onclick=showQuestionView;el.correct.onclick=()=>award(current().points);el.incorrect.onclick=showPartial;el.scoreButton.onclick=showSummary;el.restartQuiz.onclick=()=>{el.summary.close();if(el.randomize.checked)shuffle(state.quiz);resetQuiz()};el.newQuiz.onclick=returnToMain;el.closeSetup.onclick=()=>el.setup.close();el.closePartial.onclick=()=>el.partial.close();document.onkeydown=e=>{if(el.setup.open||el.partial.open||el.summary.open)return;if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)};
fetch('sample-quiz.txt')
.then(r=>{
    if(!r.ok)throw Error();return 
    r.text()
})
.then(t=>loadData(t,'sample-quiz.txt'))
.catch(()=>
    el.status.textContent=
'Select a local quiz file, or run this folder from a local web server to auto-load the sample.'
);
