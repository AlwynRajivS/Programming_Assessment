const TRIAL=new URLSearchParams(location.search).get('trial');
guard(TRIAL&&S.role==='admin'?'admin':'student');
/* student */
function info(i){X=D[i];show(card(`<h2>${esc(X.title)}</h2><pre>${esc(X.info)}</pre><ul><li>Questions: ${X.nm||'all'} multiple choice, ${X.nc||'all'} programming</li><li>Wrong MCQ: minus ${X.neg}${X.negType==='percent'?'% of the question’s marks':' marks'}</li><li>Leaving the tab or full screen: minus ${X.vneg}${X.vtype==='percent'?'% of the test total':' marks'} each time</li><li>Auto-submit at ${X.maxv} violations</li></ul><button onclick="start()">OK, start test</button> <button class="alt" onclick="home()">Back</button>`))}
async function start(){document.documentElement.requestFullscreen?.().catch(()=>{});const r=await api('start',{test:X.id});Object.assign(X,r,{end:Date.now()+r.left,live:true,sec:'mcq'});$('out').hidden=true;
timers=[setInterval(()=>{const s=Math.max(0,Math.round((X.end-Date.now())/1000));$('clock').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(!s)submit()},1000),setInterval(keep,45000)];paper()}
let saved='';const keep=()=>{const s=JSON.stringify([X.id,X.ans,X.viol]);if(X.live&&s!==saved)api('keep',{test:X.id,ans:X.ans,viol:X.viol}).then(()=>saved=s).catch(()=>{})};
function confirmEnd(){show(card('<h2>Submit the test?</h2><p>You cannot change answers afterwards.</p><button onclick="submit()">Submit test</button> <button class="alt" onclick="paper()">Keep working</button>'))}
const KEYS=['Tab','←','→','↵','⌫',...'{}()[];"\'<>=+-*/%&|!#:,._\\0123456789'];
function editor(id){const q=X.qs.find(q=>q.id===id);
show(card(`<pre>${esc(q.text)}</pre><textarea id="ed" class="code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off">${esc(X.ans[id])}</textarea><div class="keys" id="keys">${KEYS.map(k=>`<button class="alt">${esc(k)}</button>`).join('')}</div><button class="alt" id="pad">Number pad</button> <button id="run">Run sample</button> <button onclick="keep();paper()">Save and back</button><pre id="res"></pre>`));
const e=$('ed');e.oninput=()=>X.ans[id]=e.value;e.onpaste=e.ondrop=v=>{v.preventDefault();toast('Pasting is turned off')};
const put=(t,a=e.selectionStart,b=e.selectionEnd)=>{e.setRangeText(t,a,b,'end');e.oninput()};
e.onkeydown=v=>{if(v.key==='Tab'){v.preventDefault();put('    ')}};
$('keys').onpointerdown=v=>v.preventDefault();
$('keys').onclick=v=>{const k=v.target.closest('button')?.textContent;if(!k)return;const a=e.selectionStart,b=e.selectionEnd;
if(k==='←'||k==='→'){const p=Math.max(0,a+(k==='←'?-1:1));e.setSelectionRange(p,p)}else if(k==='⌫')put('',a===b?Math.max(0,a-1):a,b);else put(k==='Tab'?'    ':k==='↵'?'\n':k)};
$('pad').onclick=()=>{const num=e.inputMode!=='decimal';e.blur();e.inputMode=num?'decimal':'text';$('pad').textContent=num?'Letter keyboard':'Number pad';e.focus()};
$('run').onclick=async()=>{const out=$('res');out.textContent='Running...';try{const r=await api('run',{test:X.id,q:id,code:e.value});out.textContent=r.err||'Output:\n'+r.out}catch(x){out.textContent=x.message}}}
async function submit(){if(!X.live)return;X.live=false;timers.forEach(clearInterval);show(card('Checking your answers. Keep this page open.'));
try{const r=await api('submit',{test:X.id,ans:X.ans,viol:X.viol});$('clock').textContent='';$('out').hidden=false;document.fullscreenElement&&document.exitFullscreen();
confetti();if(r.pending)api('grade',{test:X.id}).then(g=>g.pending||toast(g.score!=null?'Your score: '+g.score:'Your programs have been checked')).catch(()=>{});show(card(`<h2>Test submitted</h2>${r.pending?'<p>Your answers are saved. Programs are being checked and the result will appear on your test list.</p>':''}${r.score!=null?'<p>Your score: '+r.score+'</p>':''}${r.rev&&!r.pending?'<button onclick="review(\''+X.id+'\')">Review answers</button> ':''}<button onclick="home()">Back to tests</button>`))}
catch{X.live=true;show(card('<p>Submission failed. Check your connection.</p><button onclick="submit()">Try again</button>'))}}
let last=0;function violate(){if(!X?.live||Date.now()-last<2000)return;last=Date.now();X.viol++;toast(`Violation ${X.viol} of ${X.maxv}`);X.viol>=X.maxv?submit():keep()}
document.addEventListener('visibilitychange',()=>document.hidden&&violate());
document.addEventListener('fullscreenchange',()=>!document.fullscreenElement&&violate());
document.addEventListener('contextmenu',e=>X?.live&&e.preventDefault());
async function home(){D=await api('tests');const n=Date.now();show(`<h2>Hello, ${esc(S.name)}</h2><div class="grid">`+D.map((t,i)=>{const s=t.done?'Submitted':n<t.open?'Upcoming':n>t.close?'Closed':'Open';return card(`<span class="chip ${s}">${s}</span><h3>${esc(t.title)}</h3><p>${t.mins} minutes<br>Opens ${new Date(t.open).toLocaleString()}<br>Closes ${new Date(t.close).toLocaleString()}</p>`+(s==='Open'?`<button onclick="info(${i})">View instructions</button>`:t.score!=null?`<span class="num">${t.score}</span>Your score`:'')+(t.done&&t.rev?`<p><button onclick="review('${t.id}')">Review answers</button></p>`:''))}).join('')+'</div>'+(D.length?'':card('No tests have been added yet.')))}
const mix=(s)=>[...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
const shuffle=(a,k)=>[...a].sort((x,y)=>mix(S.name+S.t+k(x))-mix(S.name+S.t+k(y)));
const done=q=>String(X.ans[q.id]??'').trim()!=='';
const todo=()=>['mcq','code'].flatMap(k=>shuffle(X.qs.filter(q=>q.type===k),q=>q.id).map((q,j)=>done(q)?'':`<button class="alt" onclick="X.sec='${k}';go(${j})">${k==='mcq'?'MCQ':'Program'} ${j+1}</button>`)).filter(Boolean);
function paper(){X.mark??={};X.i??={mcq:0,code:0};const list=shuffle(X.qs.filter(q=>q.type===X.sec),q=>q.id),i=X.i[X.sec],q=list[i],n=X.qs.filter(done).length;
show(`<div class="bar"><i style="width:${100*n/X.qs.length}%"></i></div><p>${n} of ${X.qs.length} answered</p><div class="seg">${[['mcq','Multiple choice'],['code','Programming']].map(([k,t])=>`<button class="${X.sec===k?'on':''}" onclick="X.sec='${k}';paper()">${t}</button>`).join('')}</div>
<div class="pal">${list.map((q,j)=>`<button class="${done(q)?'ans':''} ${X.mark[q.id]?'rev':''} ${i===j?'cur':''}" onclick="go(${j})">${j+1}</button>`).join('')}</div>`+
(q?card(`<b>Question ${i+1} (${q.marks} marks)</b><pre>${esc(q.text)}</pre>`+(q.type==='mcq'?shuffle(q.opts.map((t,j)=>({t,j})),o=>q.id+o.j).map(o=>`<label class="o"><input type="radio" name="o" ${X.ans[q.id]===o.j?'checked':''} onchange="X.ans['${q.id}']=${o.j};paper()">${esc(o.t)}</label>`).join(''):
`<p>Language: ${q.lang}. Sample input:</p><pre class="io">${esc(q.sample.in)}</pre>Expected output:<pre class="io">${esc(q.sample.out)}</pre><button onclick="editor('${q.id}')">Open code editor</button>`)+
`<p><button class="alt" onclick="X.mark['${q.id}']^=1;paper()">Mark for review</button> ${q.type==='mcq'?`<button class="alt" onclick="delete X.ans['${q.id}'];paper()">Clear answer</button>`:''}</p><button class="alt" ${i?'':'disabled'} onclick="go(${i-1})">Previous</button> <button ${i<list.length-1?'':'disabled'} onclick="go(${i+1})">Next</button>`):card('This section has no questions.'))+(X.trial?'<button onclick="location.href=\'admin.html\'">End trial</button>':(()=>{const t=todo();return t.length?`<p class="warn">⚠ ${t.length} not answered yet. Answer every question and program to enable Submit:</p><p>${t.join(' ')}</p><button disabled>Submit test</button>`:'<button onclick="confirmEnd()">Submit test</button>'})()))}
const go=j=>{X.i[X.sec]=j;paper()};
async function trial(){$('out').hidden=true;const r=await api('trial',{test:TRIAL});X={id:TRIAL,qs:r.qs,ans:{},sec:'mcq',trial:true};$('clock').textContent='Trial, no score';paper()}
function firstReset(){$('out').hidden=true;show(card('<h2>Set your new password</h2><p>Change it once before you can see your tests.</p>'+field('old','Password you just used','password')+field('np','New password (6 or more characters)','password')+field('np2','Type the new password again','password')+'<button onclick="saveFirst()">Save password</button> <button class="alt" onclick="logout()">Log out</button>'))}
async function saveFirst(){if(val('np')!==val('np2'))return toast('The new passwords do not match');await api('passwd',{old:val('old'),pw:val('np')});S.must=false;sessionStorage.S=JSON.stringify(S);$('out').hidden=false;home();toast('Password saved')}
TRIAL?trial():S.must?firstReset():home();
function confetti(){for(let i=0;i<60;i++){const c=document.createElement('i');c.className='confetti';c.style.cssText=`left:${Math.random()*100}vw;background:hsl(${i*47},90%,60%);animation-delay:${Math.random()}s`;document.body.append(c);setTimeout(()=>c.remove(),4000)}}

async function review(id){const R=await api('review',{test:id});
show('<h2>Answer review</h2>'+R.map((q,i)=>{const y=q.yours===undefined||q.yours===''?-1:+q.yours;
return card(`<b>Question ${i+1}</b> <span class="chip">${q.got} / ${q.marks} marks</span><pre>${esc(q.text)}</pre>`+(q.type==='mcq'?q.opts.map((o,j)=>`<div class="opt ${j===q.correct?'right':j===y?'wrong':''}">${'ABCDEF'[j]}. ${esc(o)}${j===q.correct?' ✓ Correct answer':''}${j===y&&j!==q.correct?' ✗ Your answer':''}${j===y&&j===q.correct?' (your answer)':''}</div>`).join('')+(y<0?'<p>You did not answer this question.</p>':''):
`<p>Language: ${esc(q.lang)}. Result: ${esc(q.note)}</p><b>Your program</b><pre class="io">${esc(q.yours||'Not answered')}</pre><b>Correct program</b><pre class="io">${esc(q.sol||'No model program was added for this question.')}</pre>`+q.cases.map((c,k)=>`<pre class="io">Test ${k+1}\nInput: ${esc(c.in)}\nOutput: ${esc(c.out)}</pre>`).join('')))}).join('')+'<button onclick="home()">Back to tests</button>')}
