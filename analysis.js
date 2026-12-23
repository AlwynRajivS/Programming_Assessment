/* analysis.js: separate MCQ / Program / Combined analysis, mark statement, smart question import */
const r2=x=>Math.round(x*100)/100,passPct=()=>+(localStorage.pass||40),sum0=a=>a.reduce((x,y)=>x+y,0);
const qOf=a=>D.qs.filter(q=>q.test===a.test&&(!a.qids||a.qids.includes(q.id)));
// one entry per question of an attempt: type, max marks, marks got
function rowsOf(a){const qs=qOf(a);return(a.detail||[]).map((d,i)=>({id:d.qid||qs[i]?.id,type:d.t||qs[i]?.type,max:+(d.max??qs[i]?.marks)||0,m:+d.marks||0,text:d.q}))}
function stat(a){const s={mcq:0,code:0,mm:0,cm:0};rowsOf(a).forEach(r=>{if(r.type==='mcq'){s.mcq+=r.m;s.mm+=r.max}else{s.code+=r.m;s.cm+=r.max}});
 const raw=s.mcq+s.code;['mcq','code','mm','cm'].forEach(k=>s[k]=r2(s[k]));s.pen=r2(Math.max(0,raw-a.score));s.max=r2(s.mm+s.cm);s.pct=s.max?r2(a.score/s.max*100):0;return s}
const scoreCells=a=>!a.done?'<td colspan="3">In progress':a.pending?'<td colspan="3">Checking':(s=>`<td>${s.mcq} / ${s.mm}<td>${s.code} / ${s.cm}<td>${a.score}`)(stat(a));
const STMT_HEAD=['Rank','Roll no','Name','MCQ marks','Program marks','Penalty','Total','Percent','Result','Violations','Submitted'];
const stmtRow=(a,i)=>{const s=stat(a);return[i+1,a.roll,a.name,`${s.mcq} / ${s.mm}`,`${s.code} / ${s.cm}`,s.pen,`${a.score} / ${s.max}`,s.pct+'%',s.pct>=passPct()?'Pass':'Fail',a.viol,new Date(a.done).toLocaleString()]};
function compute(t){const P=passPct(),L=D.attempts.filter(a=>a.test===t&&a.done&&!a.pending).map(a=>({a,s:stat(a)})).sort((x,y)=>y.a.score-x.a.score);
 const sum=[['MCQ','mcq','mm'],['Programs','code','cm'],['Combined','total','max']].map(([name,k,mk])=>{const get=x=>k==='total'?x.a.score:x.s[k],R=L.filter(x=>x.s[mk]>0);if(!R.length)return{name,none:1};
  const v=R.map(get),p=R.map(x=>Math.max(0,get(x)/x.s[mk]*100));
  return{name,n:R.length,avg:r2(sum0(v)/R.length),max:r2(sum0(R.map(x=>x.s[mk]))/R.length),hi:Math.max(...v),lo:Math.min(...v),pct:r2(sum0(p)/R.length),pass:p.filter(x=>x>=P).length,
   bins:[0,1,2,3,4].map(i=>p.filter(x=>Math.min(4,Math.floor(x/20))===i).length),top:R.slice().sort((x,y)=>get(y)-get(x)).slice(0,3).map(x=>`${x.a.name} (${get(x)})`)}});
 const qa={};L.forEach(({a})=>rowsOf(a).forEach(r=>{if(!r.id)return;const o=qa[r.id]??={type:r.type,text:D.qs.find(q=>q.id===r.id)?.text||r.text||'',max:r.max,n:0,sum:0,full:0};o.n++;o.sum+=r.m;if(r.m>=r.max)o.full++}));
 const qrows=Object.values(qa).map(o=>({...o,avg:r2(o.sum/o.n),ok:r2(o.full/o.n*100)})).map(o=>({...o,level:o.ok>=70?'Easy':o.ok>=40?'Medium':'Hard'})).sort((x,y)=>x.ok-y.ok);
 return{L,sum,qrows,P}}
function analysisView(){if(!D.tests.length)return card('Create a test first.');
 return card(select('at','Test',D.tests.map(t=>[t.id,t.title]))+field('pass','Pass mark (% of total)','number',passPct())+'<button onclick="exportAnalysis()">Download full analysis (Excel)</button> <button class="alt" onclick="analyse()">Refresh</button>')+'<div id="ares"></div>'}
const tile=(v,k)=>card(`<span class="num">${v}</span>${k}`);
function blk(m){if(m.none)return card(`<h3>${m.name}</h3><p>This test has no ${m.name==='MCQ'?'multiple choice questions':'programs'}.</p>`);const mb=Math.max(...m.bins,1);
 return card(`<h3>${m.name}</h3><p>Average <b>${m.avg}</b> of ${m.max} (${m.pct}%)<br>Highest ${m.hi} · Lowest ${m.lo}<br>Passed ${m.pass} of ${m.n}</p><div class="hist">${m.bins.map((n,i)=>`<div><b>${n}</b><i style="--h:${n/mb*100}%"></i><small>${i*20}-${i*20+20}%</small></div>`).join('')}</div><small>Toppers: ${m.top.map(esc).join(', ')}</small>`)}
function analyse(){const t=val('at');$('at').onchange=analyse;$('pass').oninput=()=>{localStorage.pass=val('pass')||40;analyse()};const box=$('ares'),{L,sum,qrows,P}=compute(t);
 if(!L.length)return box.innerHTML=card('No graded submissions for this test yet.');const c=sum[2],bar=p=>`<span class="mini"><i style="width:${p}%"></i></span> ${p}%`;
 box.innerHTML=`<div class="grid">${tile(L.length,'Students')}${tile(c.avg+' / '+c.max,'Average total')}${tile(c.hi,'Highest')}${tile(c.lo,'Lowest')}${tile(r2(c.pass/c.n*100)+'%','Pass rate')}${tile(L.filter(x=>x.a.viol).length,'With violations')}</div>`+
 `<div class="grid wide">${sum.map(blk).join('')}</div>`+
 card('<h3>Mark statement (MCQ, programs and combined)</h3><input placeholder="Search roll or name" oninput="flt(this.value)"><div class="scroll"><table id="stm"><tr><th>Rank<th>Roll<th>Name<th>MCQ<th>Programs<th>Penalty<th>Total<th>%<th>Result<th>Violations</tr>'+
  L.map(({a,s},i)=>`<tr><td>${i+1}<td>${esc(a.roll)}<td>${esc(a.name)}<td>${s.mcq} / ${s.mm}<td>${s.code} / ${s.cm}<td>${s.pen}<td><b>${a.score}</b> / ${s.max}<td>${s.pct}%<td><span class="chip ${s.pct>=P?'Open':'Closed'}">${s.pct>=P?'Pass':'Fail'}</span><td>${a.viol}</tr>`).join('')+'</table></div>')+
 card('<h3>Question-wise analysis (hardest first)</h3><div class="scroll"><table><tr><th>Type<th>Question<th>Attempts<th>Average marks<th>Full marks<th>Level</tr>'+
  qrows.map(o=>`<tr><td>${o.type==='mcq'?'MCQ':'Program'}<td>${esc(o.text.slice(0,70))}<td>${o.n}<td>${o.avg} / ${o.max}<td>${bar(o.ok)}<td>${o.level}</tr>`).join('')+'</table></div>')}
const flt=v=>document.querySelectorAll('#stm tr').forEach((r,i)=>r.hidden=i&&!r.textContent.toLowerCase().includes(v.toLowerCase()));
function exportAnalysis(){const t=D.tests.find(x=>x.id===val('at')),{L,sum,qrows,P}=compute(t.id);if(!L.length)return toast('No graded submissions yet');const wb=XLSX.utils.book_new(),add=(n,r)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(r),n);
 add('Mark statement',L.map(({a,s},i)=>({Rank:i+1,'Roll no':a.roll,Name:a.name,'MCQ marks':s.mcq,'MCQ max':s.mm,'MCQ %':s.mm?r2(s.mcq/s.mm*100):'','Program marks':s.code,'Program max':s.cm,'Program %':s.cm?r2(s.code/s.cm*100):'',Penalty:s.pen,Total:a.score,'Total max':s.max,'Total %':s.pct,Result:s.pct>=P?'Pass':'Fail',Violations:a.viol})));
 add('Summary',sum.filter(m=>!m.none).map(m=>({Section:m.name,Students:m.n,'Average marks':m.avg,'Average max':m.max,'Average %':m.pct,Highest:m.hi,Lowest:m.lo,Passed:m.pass,'Pass %':r2(m.pass/m.n*100)})));
 add('Question analysis',qrows.map(o=>({Type:o.type==='mcq'?'MCQ':'Program',Question:o.text,Attempts:o.n,'Average marks':o.avg,'Max marks':o.max,'Full marks %':o.ok,Level:o.level})));XLSX.writeFile(wb,t.title+' analysis.xlsx')}
/* ---------- question import: choose test, upload Excel, preview, import ---------- */
let IMP=null;
const importCard=opts=>card('<h3>Import questions from Excel</h3><p>1. Choose the test. 2. Choose your Excel file. 3. Check the preview, then import.</p>'+select('itest','Import into',[...opts,['pool','Question pool']])+'<input type="file" id="ifile" accept=".xlsx,.xls,.csv" onchange="readQ(this.files[0])"><div id="ipv"></div><p><button class="alt" onclick="exportQ()">Export this test’s questions to Excel</button></p><small>Columns: type (mcq or code), text, marks, A to F, correct (number or letter), lang (c, java, python), mode (any, part, all), cases (JSON) or in1,out1 to in5,out5, sol (correct program). Duplicates are skipped.</small>');
function parseQ(raw,test,seen,row){const r={};for(const k in raw)r[k.trim().toLowerCase()]=raw[k];const bad=err=>({row,ok:0,err,raw}),T=String(r.type).trim();
 const ty=/^m/i.test(T)?'mcq':/^(c|p)/i.test(T)?'code':'',text=String(r.text??'').trim();
 if(!ty)return bad('type must be mcq or code');if(!text)return bad('question text is empty');if(seen.has(text))return bad('duplicate question');
 const o={test,type:ty,text,marks:+r.marks>0?+r.marks:1};
 if(ty==='mcq'){o.opts=[...'abcdef'].map(k=>r[k]).filter(x=>x!==undefined&&String(x).trim()!=='').map(String);if(o.opts.length<2)return bad('needs at least 2 options');
  let c=String(r.correct).trim();c=/^[a-f]$/i.test(c)?c.toLowerCase().charCodeAt(0)-97:+c-1;if(!(c>=0&&c<o.opts.length))return bad('correct option is not valid');o.correct=c}
 else{const lg={c:'c',java:'java',python:'python',py:'python'}[String(r.lang).trim().toLowerCase()];if(!lg)return bad('lang must be c, java or python');o.lang=lg;const md=String(r.mode||'any').trim().toLowerCase();o.mode=['any','part','all'].includes(md)?md:'any';
  try{o.cases=(r.cases?JSON.parse(r.cases):[1,2,3,4,5].filter(i=>String(r['in'+i]??'')!==''||String(r['out'+i]??'')!=='').map(i=>({in:r['in'+i],out:r['out'+i]}))).map(c=>({in:String(c.in??''),out:String(c.out??'')}));if(!o.cases.length||o.cases.length>5||o.cases.some(c=>c.out===''))throw 1}catch{return bad('test cases are missing or invalid')}
  if(String(r.sol??'').trim())o.sol=String(r.sol)}
 seen.add(text);return{row,ok:1,o,raw}}
async function readQ(f){if(!f)return;const t=val('itest');if(!t)return toast('Choose a test first');let rows;
 try{const wb=XLSX.read(await f.arrayBuffer());rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:''})}catch{return toast('Could not read this file')}
 const seen=new Set(D.qs.filter(q=>q.test===t).map(q=>q.text.trim()));IMP={t,items:rows.map((r,i)=>parseQ(r,t,seen,i+2))};$('ifile').value='';
 const ok=IMP.items.filter(x=>x.ok),bad=IMP.items.length-ok.length;
 $('ipv').innerHTML=`<p><span class="chip Open">${ok.length} ready (${ok.filter(x=>x.o.type==='mcq').length} MCQ, ${ok.filter(x=>x.o.type==='code').length} programs)</span> <span class="chip Closed">${bad} with problems</span></p><div class="scroll"><table><tr><th>Row<th>Type<th>Question<th>Status</tr>${IMP.items.slice(0,200).map(x=>`<tr><td>${x.row}<td>${esc(x.ok?x.o.type:x.raw.type)}<td>${esc(String(x.ok?x.o.text:x.raw.text??'').slice(0,60))}<td>${x.ok?'✓ Ready':'✗ '+x.err}</tr>`).join('')}</table></div>`+
  (ok.length?`<button onclick="doImport()">Import ${ok.length} questions</button> `:'')+(bad?'<button class="alt" onclick="badQ()">Download rows with problems</button>':'')}
async function doImport(){if(!IMP||IMP.busy)return;IMP.busy=1;const ok=IMP.items.filter(x=>x.ok);let n=0,fail=0;
 for(const x of ok){try{await api('save',{table:'questions',obj:x.o});n++}catch{fail++}toast(`Importing ${n+fail} of ${ok.length}`)}IMP=null;await admin('questions');toast(`Imported ${n} questions${fail?', '+fail+' failed':''}`)}
const badQ=()=>{const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(IMP.items.filter(x=>!x.ok).map(x=>({...x.raw,problem:x.err}))),'Problems');XLSX.writeFile(wb,'question_problems.xlsx')};
function exportQ(){const t=val('itest'),L=D.qs.filter(q=>q.test===t);if(!L.length)return toast('This test has no questions yet');
 const rows=L.map(q=>{const o={type:q.type,text:q.text,marks:q.marks};if(q.type==='mcq'){(q.opts||[]).forEach((x,i)=>o['ABCDEF'[i]]=x);o.correct=q.correct+1}else{o.lang=q.lang;o.mode=q.mode;(q.cases||[]).forEach((c,i)=>{o['in'+(i+1)]=c.in;o['out'+(i+1)]=c.out});o.sol=q.sol||''}return o});
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),'questions');XLSX.writeFile(wb,'questions.xlsx')}
