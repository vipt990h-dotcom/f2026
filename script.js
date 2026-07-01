const screens=[...document.querySelectorAll('.screen')];
const DEFAULT_CENTER='مركز زينب بنت العوام - تهاني القرشي';
let currentCenter=DEFAULT_CENTER, currentProgram={title:'',audience:'',color:'yellow'}, scores={a:0,b:0}, activeTeam='a', used=0, total=6, selectedQuestions=[], currentQ=null, soundOn=true, playMode='balloons', timerSeconds=0, timerLeft=0, timerId=null, paused=false, questionOpen=false;
const defaultQuestions={
 yellow:[
  {q:'ما السورة التي تعدل ثلث القرآن الكريم؟',a:'سورة الإخلاص'},
  {q:'اذكري سورة سميت باسم حيوان أو حشرة.',a:'البقرة، النمل، النحل، العنكبوت وغيرها'},
  {q:'ما السورة التي أقسم الله بوقت الفجر في أولها؟',a:'سورة الفجر'},
  {q:'ما معنى العاديات؟',a:'الخيل المسرعة في السير'},
  {q:'ما معنى غاسق إذا وقب؟',a:'الليل إذا أظلم ودخل ظلامه'},
  {q:'ما معنى ساهون في سورة الماعون؟',a:'غافلون عنها أو يؤخرونها عن وقتها بكسل وتهاون'},
  {q:'اذكري سورة تبدأ بقسم.',a:'الفجر، العصر، الضحى، الشمس وغيرها'},
  {q:'ما آخر سورة في القرآن الكريم؟',a:'سورة الناس'}
 ],
 red:[
  {q:'ما السبع الطوال؟',a:'البقرة، آل عمران، النساء، المائدة، الأنعام، الأعراف، التوبة'},
  {q:'ما السور المئين؟',a:'السور التي تلي الطوال وتزيد على مئة آية أو تقاربها'},
  {q:'ما السور المثاني؟',a:'ما بعد المئين من السور ودون المفصل'},
  {q:'ما السور المفصل؟',a:'قصار السور من ق أو الحجرات إلى آخر القرآن'},
  {q:'ما الاتجاهات التي ذكرت في القرآن؟',a:'اليمين والشمال والشرق والغرب'},
  {q:'ما الفرق بين المخلَصين والمخلِصين؟',a:'المخلَصين: أخلصهم الله، والمخلِصين: أخلصوا لله'},
  {q:'ما الآيات التسع التي بعث بها موسى عليه السلام؟',a:'العصا، اليد، الطوفان، الجراد، القمل، الضفادع، الدم، السنين، نقص الثمرات'},
  {q:'ما معنى بلدًا آمنًا والبلد آمنًا في دعاء إبراهيم؟',a:'الأولى قبل أن تكون مكة بلدًا، والثانية بعد أن أصبحت بلدًا معروفًا'}
 ],
 green:[
  {q:'ما الشجرة الملعونة التي ذكرت في القرآن؟',a:'شجرة الزقوم'},
  {q:'ما أنواع الأنفس التي ذكرت في القرآن؟',a:'النفس اللوامة، النفس المطمئنة، النفس الأمارة بالسوء'},
  {q:'من المرأة التي سمع الله شكواها من فوق سبع سماوات؟',a:'خولة بنت ثعلبة رضي الله عنها'},
  {q:'ما أضعف بيت ذكر في القرآن؟',a:'بيت العنكبوت'},
  {q:'ما الأنهار التي ذكرت في القرآن؟',a:'أنهار ماء، لبن، خمر، عسل'},
  {q:'ما معنى العهن المنفوش؟',a:'الصوف المتعدد الألوان الذي ينفش باليد'},
  {q:'ما معنى أفواجًا في سورة النصر؟',a:'جماعات كثيرة متتابعة'},
  {q:'ما معنى عسعس؟',a:'أقبل بظلامه أو أدبر'}
 ]
};
function loadQuestions(){return JSON.parse(localStorage.getItem('fawaselQuestions')||'null')||structuredClone(defaultQuestions)}
function saveQuestions(q){localStorage.setItem('fawaselQuestions',JSON.stringify(q));renderQuestionList()}
let questions=loadQuestions();
function go(id){screens.forEach(s=>s.classList.remove('active'));document.getElementById(id).classList.add('active'); if(id==='bank')renderQuestionList(); if(id==='stats')renderStats()}
function selectCenter(name){currentCenter=name;document.getElementById('chosenCenter').textContent=name;go('dashboard')}
function openProgram(title,audience,color){currentProgram={title,audience,color};document.getElementById('programTitle').textContent=title;document.getElementById('programMeta').textContent=audience+' • '+currentCenter;go('setup')}
function shuffle(arr){return [...arr].sort(()=>Math.random()-.5)}
function startGame(){scores={a:0,b:0};used=0;activeTeam='a';total=+document.getElementById('qCount').value;soundOn=document.getElementById('soundMode').value==='on';playMode=document.getElementById('playMode').value;timerSeconds=+document.getElementById('timerSelect').value;timerLeft=timerSeconds;paused=false;questionOpen=false;clearInterval(timerId);selectedQuestions=shuffle(questions[currentProgram.color]||questions.yellow).slice(0,total); if(selectedQuestions.length<total) selectedQuestions=shuffle([...selectedQuestions,...questions[currentProgram.color]]).slice(0,total);
 document.getElementById('aName').textContent=document.getElementById('teamA').value||'فريق الأمل';document.getElementById('bName').textContent=document.getElementById('teamB').value||'فريق النور';document.getElementById('aScore').textContent=0;document.getElementById('bScore').textContent=0;document.getElementById('liveTitle').textContent=currentProgram.title;document.getElementById('centerBadge').textContent=currentCenter;document.getElementById('questionCounter').textContent=`0 / ${total}`;document.getElementById('timerBadge').textContent=timerSeconds?timerSeconds+' ثانية':'بدون مؤقت';document.getElementById('hostLine').textContent='الدور الآن على '+document.getElementById('aName').textContent;document.body.dataset.theme=currentProgram.color;buildBoard();go('game')}
function buildBoard(){const board=document.getElementById('balloonBoard');board.className='balloon-board mode-'+playMode;board.innerHTML='';for(let i=0;i<total;i++){const b=document.createElement('button');b.className='play-piece '+playMode;b.dataset.index=i;b.style.animationDelay=(i*.09)+'s';b.innerHTML=pieceIcon(playMode);b.onclick=()=>showQuestion(b);board.appendChild(b)}highlightTurn();}
function pieceIcon(mode){return mode==='boxes'?'🎁':mode==='tree'?'🍃':mode==='wheel'?'🎡':'🎈'}
function showQuestion(btn){if(used>=total||questionOpen||paused)return;btn.classList.add('pop');setTimeout(()=>btn.remove(),180);currentQ=selectedQuestions[used]||{q:'سؤال تجريبي',a:'إجابة تجريبية'};questionOpen=true;document.getElementById('qHeader').textContent='السؤال رقم '+(used+1);document.getElementById('questionText').textContent=currentQ.q;document.getElementById('answerText').textContent='';document.getElementById('questionModal').classList.remove('hidden');beep(520,0.08);startTimer();}
function showAnswer(){document.getElementById('answerText').textContent='الإجابة: '+(currentQ?.a||'—')}
function answer(ok){if(!questionOpen)return;clearInterval(timerId);const modal=document.getElementById('questionModal');questionOpen=false;if(ok){scores[activeTeam]++;playSound('correct');flash('✅ إجابة صحيحة... أحسنتم 👏')}else{playSound('wrong');flash('❌ إجابة خاطئة... السؤال القادم فرصة جديدة')}modal.classList.add('hidden');updateScores();used++;document.getElementById('questionCounter').textContent=`${used} / ${total}`;activeTeam=activeTeam==='a'?'b':'a';highlightTurn();document.getElementById('timerBadge').textContent=timerSeconds?timerSeconds+' ثانية':'بدون مؤقت';document.getElementById('hostLine').textContent= used>=total?'انتهت الأسئلة... إعلان الفائز':'الدور الآن على '+(activeTeam==='a'?document.getElementById('aName').textContent:document.getElementById('bName').textContent);if(used>=total)setTimeout(finishGame,1200)}
function updateScores(){document.getElementById('aScore').textContent=scores.a;document.getElementById('bScore').textContent=scores.b}
function manualScore(team,delta){scores[team]=Math.max(0,scores[team]+delta);updateScores();highlightTurn()}
function highlightTurn(){document.getElementById('teamABox').classList.toggle('turn',activeTeam==='a');document.getElementById('teamBBox').classList.toggle('turn',activeTeam==='b')}
function flash(text){const line=document.getElementById('hostLine');line.textContent=text;line.classList.add('pulse');setTimeout(()=>line.classList.remove('pulse'),700)}
function finishGame(){clearInterval(timerId);questionOpen=false;const a=document.getElementById('aName').textContent,b=document.getElementById('bName').textContent;let winner=scores.a===scores.b?'تعادل جميل بين الفريقين':(scores.a>scores.b?a:b);document.getElementById('winnerName').textContent=winner;document.getElementById('finalScore').textContent=`${a}: ${scores.a} | ${b}: ${scores.b}`;saveResult(winner,a,b);go('winner')}
function saveResult(winner,a,b){const list=JSON.parse(localStorage.getItem('fawaselResults')||'[]');list.push({date:new Date().toLocaleString('ar-SA'),center:currentCenter,program:currentProgram.title,winner,teamA:a,teamB:b,aScore:scores.a,bScore:scores.b,total});localStorage.setItem('fawaselResults',JSON.stringify(list))}
function renderStats(){const list=JSON.parse(localStorage.getItem('fawaselResults')||'[]');document.getElementById('statGames').textContent=list.length}
function addQuestion(){const type=document.getElementById('bankProgram').value,q=document.getElementById('bankQuestion').value.trim(),a=document.getElementById('bankAnswer').value.trim();if(!q||!a){alert('اكتبي السؤال والإجابة أولًا');return}questions[type].push({q,a});saveQuestions(questions);document.getElementById('bankQuestion').value='';document.getElementById('bankAnswer').value=''}
function renderQuestionList(){const box=document.getElementById('questionList');if(!box)return;box.innerHTML='';const names={yellow:'تاج الوقار',red:'ربيع القلوب',green:'شجرة طيبة'};Object.entries(questions).forEach(([k,list])=>{const sec=document.createElement('section');sec.innerHTML=`<h3>${names[k]} <small>${list.length} سؤال</small></h3>`+list.map((x,i)=>`<div class="qitem"><b>${i+1}. ${x.q}</b><span>${x.a}</span><button onclick="deleteQuestion('${k}',${i})">حذف</button></div>`).join('');box.appendChild(sec)})}
function deleteQuestion(k,i){if(confirm('حذف السؤال؟')){questions[k].splice(i,1);saveQuestions(questions)}}
function printCertificate(){alert('تم تجهيز صفحة إعلان الفائز للطباعة، وسيتم تطوير شهادة كاملة في المرحلة القادمة.')}
function toggleFullScreen(){document.documentElement.requestFullscreen?.()}

let audioCtx=null;
function getAudioCtx(){
  const AudioCtx=window.AudioContext||window.webkitAudioContext;
  if(!AudioCtx)return null;
  if(!audioCtx||audioCtx.state==='closed') audioCtx=new AudioCtx();
  if(audioCtx.state==='suspended') audioCtx.resume?.();
  return audioCtx;
}
function beep(freq,duration,volume=.035,type='sine'){
  if(!soundOn)return;
  try{const ctx=getAudioCtx(); if(!ctx)return; const osc=ctx.createOscillator(); const gain=ctx.createGain(); osc.type=type; osc.frequency.value=freq; gain.gain.setValueAtTime(volume,ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+duration); osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime+duration);}catch(e){}
}
function playSound(kind){
  if(!soundOn)return;
  try{
    const ctx=getAudioCtx(); if(!ctx)return;
    if(kind==='correct'){
      // مؤثر تصفيق قصير وواضح للإجابة الصحيحة
      for(let i=0;i<9;i++){
        const t=ctx.currentTime+i*0.075;
        const buffer=ctx.createBuffer(1,ctx.sampleRate*0.045,ctx.sampleRate);
        const data=buffer.getChannelData(0);
        for(let j=0;j<data.length;j++) data[j]=(Math.random()*2-1)*(1-j/data.length);
        const src=ctx.createBufferSource(); src.buffer=buffer;
        const gain=ctx.createGain(); gain.gain.setValueAtTime(0.075,t); gain.gain.exponentialRampToValueAtTime(0.001,t+0.045);
        const filter=ctx.createBiquadFilter(); filter.type='bandpass'; filter.frequency.value=900+Math.random()*1200;
        src.connect(filter); filter.connect(gain); gain.connect(ctx.destination); src.start(t);
      }
      beep(880,.10,.03,'triangle'); setTimeout(()=>beep(1175,.12,.03,'triangle'),120);
    }else if(kind==='wrong'){
      // مؤثر طوط قصير للإجابة الخاطئة
      beep(180,.22,.075,'sawtooth');
      setTimeout(()=>beep(135,.25,.07,'sawtooth'),240);
    }
  }catch(e){}
}

setTimeout(()=>{},1000);

function startTimer(){clearInterval(timerId); const badge=document.getElementById('timerBadge'); if(!timerSeconds){badge.textContent='بدون مؤقت';badge.classList.remove('danger');return;} timerLeft=timerSeconds; badge.textContent=timerLeft+' ثانية'; badge.classList.remove('danger'); timerId=setInterval(()=>{ if(paused)return; timerLeft--; badge.textContent=timerLeft+' ثانية'; badge.classList.toggle('danger',timerLeft<=5); if(timerLeft<=5&&timerLeft>0)beep(420,0.04,.035,'square'); if(timerLeft<=0){clearInterval(timerId); badge.textContent='انتهى الوقت'; badge.classList.add('danger'); flash('⏰ انتهى الوقت... تحسب إجابة خاطئة'); setTimeout(()=>{ if(questionOpen) answer(false); },650);} },1000)}
function pauseGame(){paused=!paused; document.getElementById('pauseBtn').textContent=paused?'▶️ استئناف':'⏸ إيقاف مؤقت'; document.getElementById('hostLine').textContent=paused?'تم إيقاف المسابقة مؤقتًا':'استؤنفت المسابقة...';}
function pickRandomPiece(){if(questionOpen||paused)return; const pieces=[...document.querySelectorAll('.play-piece:not(.pop)')]; if(!pieces.length)return; const chosen=pieces[Math.floor(Math.random()*pieces.length)]; pieces.forEach(p=>p.classList.remove('chosen')); chosen.classList.add('chosen'); beep(650,0.08); setTimeout(()=>showQuestion(chosen),650);}
function toggleTeacherPanel(){document.getElementById('teacherPanel').classList.toggle('collapsed')}

/* المرحلة الرابعة: التقارير والشهادات والتصدير */
let lastResult=null;
const oldSaveResult = saveResult;
saveResult = function(winner,a,b){
  lastResult={date:new Date().toLocaleString('ar-SA'),center:currentCenter,program:currentProgram.title,winner,teamA:a,teamB:b,aScore:scores.a,bScore:scores.b,total,teacher:document.getElementById('teacher')?.value||'—'};
  const list=JSON.parse(localStorage.getItem('fawaselResults')||'[]');
  list.push(lastResult);
  localStorage.setItem('fawaselResults',JSON.stringify(list));
}
renderStats = function(){
  const list=JSON.parse(localStorage.getItem('fawaselResults')||'[]');
  document.getElementById('statGames').textContent=list.length;
  const table=document.getElementById('resultsTable');
  if(!table)return;
  if(!list.length){table.innerHTML='<p class="empty">لا توجد نتائج محفوظة بعد.</p>';return;}
  table.innerHTML='<table class="results"><thead><tr><th>التاريخ</th><th>المركز</th><th>المسابقة</th><th>الفائز</th><th>النتيجة</th></tr></thead><tbody>'+list.slice().reverse().map(r=>`<tr><td>${r.date}</td><td>${r.center}</td><td>${r.program}</td><td>${r.winner}</td><td>${r.teamA}: ${r.aScore} | ${r.teamB}: ${r.bScore}</td></tr>`).join('')+'</tbody></table>';
}
function makeCertificate(){
  const r=lastResult||JSON.parse(localStorage.getItem('fawaselResults')||'[]').at(-1);
  if(!r){alert('لا توجد نتيجة لإصدار شهادة.');return;}
  document.getElementById('certWinner').textContent=r.winner;
  document.getElementById('certProgram').textContent=r.program;
  document.getElementById('certMeta').textContent=`${r.center} • ${r.date} • النتيجة: ${r.teamA} ${r.aScore} / ${r.teamB} ${r.bScore}`;
  go('certificate');
}
function openCertificates(){
  const list=JSON.parse(localStorage.getItem('fawaselResults')||'[]');
  if(!list.length){alert('ابدئي مسابقة أولًا، ثم أصدري الشهادة من شاشة الفوز.');return;}
  lastResult=list.at(-1); makeCertificate();
}
function exportResultsCSV(){
  const list=JSON.parse(localStorage.getItem('fawaselResults')||'[]');
  if(!list.length){alert('لا توجد نتائج لتصديرها.');return;}
  const header=['التاريخ','المركز','المسابقة','الفائز','الفريق الأول','نقاط الأول','الفريق الثاني','نقاط الثاني','عدد الأسئلة','المعلمة'];
  const rows=list.map(r=>[r.date,r.center,r.program,r.winner,r.teamA,r.aScore,r.teamB,r.bScore,r.total,r.teacher||'']);
  const csv='\ufeff'+[header,...rows].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n');
  downloadText(csv,'fawasel_results.csv','text/csv;charset=utf-8');
}
function clearResults(){
  if(confirm('هل تريدين مسح جميع النتائج المحفوظة على هذا الجهاز؟')){localStorage.removeItem('fawaselResults');renderStats();}
}
function exportQuestions(){
  downloadText(JSON.stringify(questions,null,2),'fawasel_questions_backup.json','application/json');
}
function importQuestions(e){
  const file=e.target.files?.[0]; if(!file)return;
  const reader=new FileReader();
  reader.onload=()=>{try{const data=JSON.parse(reader.result); if(!data.yellow||!data.red||!data.green) throw new Error('bad'); questions=data; saveQuestions(questions); alert('تم استيراد بنك الأسئلة بنجاح.');}catch(err){alert('ملف الأسئلة غير صحيح.')}};
  reader.readAsText(file);
}
function downloadText(text,filename,type){
  const blob=new Blob([text],{type}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=filename; a.click(); URL.revokeObjectURL(url);
}


// تهيئة العنوان المعتمد عند فتح المنصة
document.addEventListener('DOMContentLoaded',()=>{
  currentCenter=DEFAULT_CENTER;
  const chosen=document.getElementById('chosenCenter'); if(chosen) chosen.textContent=DEFAULT_CENTER;
});
