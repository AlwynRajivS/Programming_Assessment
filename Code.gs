// Run setup() once, then Deploy > Web app (Execute as: Me, Access: Anyone)
const JUDGE='https://ce.judge0.com/submissions?base64_encoded=false&wait=true';
const LANG={c:50,java:62,python:71};
const NAMES={users:'Accounts',tests:'Test List',questions:'Question Bank',attempts:'Submissions',log:'Answer Details'};
const COLS={users:'id,name,role,hash,changed',tests:'id,title,open,close,mins,neg,vneg,maxv,show,info,negType,vtype,nm,nc,rev',
 questions:'id,test,type,text,marks,A,B,C,D,E,F,correct,lang,mode,in1,out1,in2,out2,in3,out3,in4,out4,in5,out5,sol',
 attempts:'id,test,roll,name,end,viol,score,done,ans,detail,qids,pending',log:'attempt,roll,name,test,qno,question,result,marks,code'};
const DATES=['open','close','end','done'];
function setup(){if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='gradePending'))ScriptApp.newTrigger('gradePending').timeBased().everyMinutes(5).create();Object.keys(NAMES).forEach(sh);['users','tests','attempts'].forEach(n=>{const h=COLS[n].toUpperCase().split(',');sh(n).getRange(1,1,1,h.length).setValues([h]);});if(!get('users','admin'))put('users',{id:'admin',name:'Admin',role:'admin',hash:hash('admin@123')});}
function sh(n){const b=SpreadsheetApp.getActive();let s=b.getSheetByName(NAMES[n]);const c=COLS[n].split(',');
 if(s){const m=s.getMaxColumns();if(m<c.length){s.insertColumnsAfter(m,c.length-m);s.getRange(1,1,1,c.length).setValues([c.map(x=>x.toUpperCase())]);}return s;}s=b.insertSheet(NAMES[n]);
 s.getRange(1,1,1,c.length).setValues([c.map(x=>x.toUpperCase())]).setFontWeight('bold').setFontColor('#ffffff')
  .setBackground({users:'#7c3aed',tests:'#0d9488',questions:'#db2777',attempts:'#ea580c',log:'#2563eb'}[n]);
 s.setFrozenRows(1);s.setColumnWidths(1,c.length,140);s.getRange(1,1,s.getMaxRows(),c.length).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY,true,false);
 c.forEach((k,i)=>{if(['id','hash','ans','detail','attempt'].includes(k))s.hideColumns(i+1);if(DATES.includes(k))s.getRange(2,i+1,s.getMaxRows()-1).setNumberFormat('dd-mmm-yyyy hh:mm');});return s;}
// leading apostrophe keeps text as text (roll 001, formulas)
function cell(k,v){if(v===undefined||v===null||v==='')return'';if(DATES.includes(k))return new Date(v);if(typeof v==='number')return v;
 return"'"+(typeof v==='object'?JSON.stringify(v):v);}
function toRow(n,o){const f=Object.assign({},o);
 if(n==='tests')f.show=o.show?'Yes':'No';f.rev=o.rev?'Yes':'No';
 if(n==='questions'){(o.opts||[]).forEach((x,i)=>f['ABCDEF'[i]]=x);if(o.type==='mcq')f.correct=o.correct+1;(o.cases||[]).forEach((c,i)=>{f['in'+(i+1)]=c.in;f['out'+(i+1)]=c.out;});}
 return COLS[n].split(',').map(k=>cell(k,f[k]));}
function fromRow(n,r){const o={};COLS[n].split(',').forEach((k,i)=>{let v=r[i];if(v==='')return;if(v instanceof Date)v=v.getTime();if(k==='ans'||k==='detail'||k==='qids')v=JSON.parse(v);o[k]=v;});
 if(n==='tests')o.show=o.show==='Yes';o.rev=o.rev==='Yes';
 if(n==='attempts')o.ans=o.ans||{};
 if(n==='questions'){if(o.type==='mcq'){o.opts=[...'ABCDEF'].filter(k=>k in o).map(k=>String(o[k]));o.correct-=1;}
  else o.cases=[1,2,3,4,5].filter(i=>('in'+i)in o||('out'+i)in o).map(i=>({in:String(o['in'+i]??''),out:String(o['out'+i]??'')}));}
 return o;}
function all(n){const C=CacheService.getScriptCache(),small=['users','tests','questions'].includes(n),hit=small&&C.get('T'+n);if(hit)return JSON.parse(hit);
 const v=sh(n).getDataRange().getValues().slice(1).filter(r=>r[0]!=='').map(r=>fromRow(n,r));if(small)try{C.put('T'+n,JSON.stringify(v),60);}catch(e){}return v;}
function clear(n){CacheService.getScriptCache().remove('T'+n);}
function get(n,id){return all(n).find(o=>o.id===id);}
function locked(f){const l=LockService.getScriptLock();l.waitLock(30000);try{f();SpreadsheetApp.flush();}finally{l.releaseLock();}}
function find(s,id){return s.getRange(1,1,Math.max(s.getLastRow(),1),1).getValues().findIndex((r,i)=>i&&String(r[0])===String(id));}
function put(n,o){locked(()=>{const s=sh(n),i=find(s,o.id),row=toRow(n,o);s.getRange(i<0?s.getLastRow()+1:i+1,1,1,row.length).setValues([row]);clear(n);});return o;}
function del(n,id){locked(()=>{const s=sh(n),i=find(s,id);if(i>0)s.deleteRow(i+1);clear(n);
 if(n==='attempts'){const l=sh('log'),v=l.getDataRange().getValues();for(let j=v.length-1;j>0;j--)if(v[j][0]===id)l.deleteRow(j+1);}});}
function log(test,a){locked(()=>{const s=sh('log');if(find(s,a.id)>0)return;const rows=a.detail.map((d,i)=>[a.id,a.roll,a.name,test.title,i+1,d.q,d.note,d.marks,d.code].map(v=>cell('',v)));
 if(rows.length)s.getRange(s.getLastRow()+1,1,rows.length,9).setValues(rows);});}
// run once to copy data saved by the old JSON version
function migrate(){setup();['users','tests','questions','attempts'].forEach(n=>{const s=SpreadsheetApp.getActive().getSheetByName(n);
 if(s)s.getDataRange().getValues().filter(r=>r[0]).forEach(r=>put(n,JSON.parse(r[0])));});}
function hash(p){return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,'exam#'+p));}
function need(c,m){if(!c)throw new Error(m);}
function doPost(e){let out;try{const d=JSON.parse(e.postData.contents);out={ok:true,data:route(d)};}catch(x){out={ok:false,error:x.message};}
 return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);}

function route(d){
 const C=CacheService.getScriptCache();
 if(d.a==='login'){const k='f'+d.id,f=+C.get(k)||0;need(f<5,'Too many tries. Wait 10 minutes.');
  const u=get('users',String(d.id).trim().toUpperCase())||get('users',String(d.id).trim());
  if(!u||u.hash!==hash(d.pw)){C.put(k,String(f+1),600);need(false,'Wrong roll number or password');}
  const t=Utilities.getUuid();C.put(t,u.id,21600);return{t:t,role:u.role,name:u.name,must:u.role==='student'&&!u.changed};}
 const u=get('users',C.get(d.t||'x'));need(u,'Session expired. Log in again.');
 if(d.a==='passwd'){need(hash(d.old)===u.hash,'Current password is wrong');need(String(d.pw).length>=6,'Use 6 or more characters');need(d.pw!==d.old,'Choose a different password');u.hash=hash(d.pw);u.changed='Yes';put('users',u);return 1;}
 need(u.role==='admin'||u.changed,'Change your password first');
 if(u.role==='admin'){
  if(d.a==='trial'){const t=get('tests',d.test);need(t,'Test not found');return{qs:pick(all('questions').filter(q=>q.test===t.id),t,Utilities.getUuid()).map(view)};}
  if(d.a==='run'){const q=get('questions',d.q);need(q&&q.type==='code','Bad question');return run(q.lang,d.code,q.cases[0].in);}
  if(d.a==='data')return{tests:all('tests'),qs:all('questions'),attempts:all('attempts'),students:all('users').filter(x=>x.role==='student').length,studentList:all('users').filter(x=>x.role==='student').map(x=>({id:x.id,name:x.name||'',changed:!!x.changed}))};
  if(d.a==='students'){d.text.split('\n').forEach(l=>{const[r,n,...p]=l.split(',').map(s=>s.trim());const id=(r||'').toUpperCase();
    if(id&&id!=='ADMIN'&&p.length)put('users',{id:id,name:n,role:'student',hash:hash(p.join(','))});});return 1;}
  if(d.a==='release'){const t=get('tests',d.id);need(t,'Test not found');t.show=!!d.on;t.rev=!!d.on;put('tests',t);return 1;}
  if(d.a==='save'){need(d.table==='tests'||d.table==='questions','Not allowed');need((d.obj.opts||[]).length<=6&&(d.obj.cases||[]).length<=5,'Use at most 6 options and 5 test cases');d.obj.id=d.obj.id||Utilities.getUuid();return put(d.table,d.obj);}
  if(d.a==='editStudent'){const s=get('users',String(d.id).trim().toUpperCase());need(s&&s.role==='student','Student not found');if(String(d.name||'').trim())s.name=String(d.name).trim();
   if(d.pw){need(String(d.pw).length>=6,'Use 6 or more characters');s.hash=hash(String(d.pw));s.changed='';}put('users',s);return 1;}
  if(d.a==='del'&&d.table==='users'){const s=get('users',d.id);need(s&&s.role==='student','Not allowed');del('users',d.id);return 1;}
  if(d.a==='del'){need(['tests','questions','attempts'].includes(d.table),'Not allowed');del(d.table,d.id);return 1;}
  if(d.a==='gradeAll'){gradePending();return 1;}
  need(false,'Unknown action');
 }
 const aid=d.test+'|'+u.id,now=Date.now();
 if(d.a==='tests')return all('tests').map(x=>{const a=get('attempts',x.id+'|'+u.id);return Object.assign(x,{done:!!(a&&a.done),score:a&&a.done&&!a.pending&&x.show?a.score:null});});
 const test=get('tests',d.test);need(test,'Test not found');
 let qs=all('questions').filter(q=>q.test===d.test);
 let a=get('attempts',aid);
 if(d.a==='start'){need(now>=test.open&&now<=test.close,'This test is not open');need(!a||!a.done,'Already submitted');
  a=a||put('attempts',{id:aid,test:d.test,roll:u.id,name:u.name,end:Math.min(now+test.mins*60000,test.close),ans:{},viol:0,qids:pick(qs,test,u.id).map(q=>q.id)});
  qs=qs.filter(q=>!a.qids||a.qids.includes(q.id));
  return{left:a.end-now,ans:a.ans,viol:a.viol,qs:qs.map(view)};}
 if(d.a==='review'){need(a&&a.done&&!a.pending,'Your result is not ready yet');need(test.rev,'Your teacher has not released the answers yet');
  return qs.filter(q=>!a.qids||a.qids.includes(q.id)).map((q,i)=>{const t=(a.detail||[])[i]||{};return{id:q.id,type:q.type,text:q.text,marks:q.marks,opts:q.opts,correct:q.correct,yours:a.ans[q.id],lang:q.lang,sol:q.sol||'',cases:q.cases||[],got:t.marks||0,note:t.note||''};});}
 if(a&&a.done&&d.a==='grade'){grade(aid);return result(test,aid);}
 if(a&&a.done&&d.a==='submit')return result(test,aid);
 need(a&&!a.done,'No active attempt');
 if(d.a==='run'){const q=qs.find(x=>x.id===d.q);need(q&&q.type==='code','Bad question');need(!C.get('r'+u.id),'Wait 5 seconds between runs');C.put('r'+u.id,'1',5);
  return run(q.lang,d.code,q.cases[0].in);}
 if(now<a.end+60000)a.ans=d.ans||a.ans;
 a.viol=Math.max(a.viol,+d.viol||0);
 if(d.a==='keep'){put('attempts',a);return 1;}
 need(d.a==='submit','Unknown action');
 a.done=now;a.pending='Yes';put('attempts',a);
 if(!qs.some(q=>q.type==='code'&&a.ans[q.id]))grade(aid);
 return result(test,aid);
}
// picks each student's own random set of questions (nm MCQ + nc programs; 0 = all); same student always gets the same set
function rnd(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return()=>{h=(h+0x9e3779b9)>>>0;let z=Math.imul(h^h>>>15,2246822507)>>>0;z=Math.imul(z^z>>>13,3266489909)>>>0;return((z^z>>>16)>>>0)/4294967296;};}
function pick(qs,test,seed){const r=rnd(String(seed)+test.id);return['mcq','code'].flatMap(k=>{const n=+(k==='mcq'?test.nm:test.nc)||0,l=qs.filter(q=>q.type===k).map(q=>[r(),q]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);return n?l.slice(0,n):l;});}
// what a student may see: never the answer key or hidden test cases
function view(q){const o={id:q.id,type:q.type,text:q.text,marks:q.marks};if(q.type==='mcq')o.opts=q.opts;else{o.lang=q.lang;o.sample=(q.cases||[])[0]||{in:'',out:''};}return o;}
function result(test,id){const a=get('attempts',id);return{pending:!!a.pending,rev:!!test.rev,score:!a.pending&&test.show?a.score:null};}
function grade(id){const C=CacheService.getScriptCache();if(C.get('g'+id))return;C.put('g'+id,'1',360);
 try{const a=get('attempts',id);if(!a||!a.pending)return;const test=get('tests',a.test);if(!test)return;
  const qs=all('questions').filter(q=>q.test===a.test&&(!a.qids||a.qids.includes(q.id)));
  let score=0;a.detail=qs.map(q=>{const v=a.ans[q.id];let m=0,note='Not answered';
   if(q.type==='mcq'&&v!==undefined){const ok=+v===q.correct;m=ok?q.marks:-(test.negType==='percent'?q.marks*test.neg/100:test.neg);note=ok?'Correct':'Wrong';}
   if(q.type==='code'&&v){const n=q.cases.length;let p=0;for(const c of q.cases){const r=run(q.lang,v,c.in);if(r.ok&&r.out.trim()===c.out.trim())p++;if(p&&q.mode==='any')break;}
    m=q.mode==='any'?(p?q.marks:0):q.mode==='all'?(p===n?q.marks:0):q.marks*p/n;note=q.mode==='any'&&p?'Passed':p+'/'+n+' tests passed';}
   score+=m;return{q:q.text.slice(0,60),marks:Math.round(m*100)/100,note:note,code:q.type==='code'?v||'':''};});
  const per=test.vtype==='percent'?qs.reduce((s,q)=>s+q.marks,0)*test.vneg/100:test.vneg;
  a.score=Math.round(Math.max(0,score-a.viol*per)*100)/100;a.pending='';
  if(get('attempts',id)){put('attempts',a);log(test,a);}
 }finally{C.remove('g'+id);}}
// also runs every 5 minutes: finishes anything the compiler could not check earlier
function gradePending(){const start=Date.now();for(const a of all('attempts').filter(x=>x.pending)){if(Date.now()-start>240000)break;try{grade(a.id);}catch(e){console.log(e.message);}}}

// compiler: Judge0 first, Wandbox as backup, identical runs are cached
function api(url,body){const o={muteHttpExceptions:true};if(body){o.method='post';o.contentType='application/json';o.payload=JSON.stringify(body);}
 const r=UrlFetchApp.fetch(url,o);need(r.getResponseCode()<300,'HTTP '+r.getResponseCode());return JSON.parse(r.getContentText());}
function judge0(lang,code,input){const j=api(JUDGE,{language_id:LANG[lang],source_code:code,stdin:input});need(j.status.id>2&&j.status.id<13,'Judge0 failed');
 const r={ok:j.status.id===3,out:j.stdout||'',err:j.compile_output||j.stderr||(j.status.id>3?j.status.description:'')};need(!INFRA.test(r.err+(j.message||'')),'Judge0 server busy');return r;}
const INFRA=/OCI runtime|crun|Resource temporarily|clone:|cannot allocate|internal error/i;
function wandbox(lang,code,input){const C=CacheService.getScriptCache();let name=C.get('wb'+lang);
 if(!name){const want={c:'C',java:'Java',python:'Python'}[lang];const f=api('https://wandbox.org/api/list.json').find(x=>x.language===want&&!/head|pypy/.test(x.name));need(f,'No compiler');name=f.name;C.put('wb'+lang,name,21600);}
 const j=api('https://wandbox.org/api/compile.json',{compiler:name,code:lang==='java'?code.replace(/public\s+class/g,'class'):code,stdin:input});need(j.status!==undefined||j.signal,'Wandbox failed');
 const ok=String(j.status)==='0'&&!j.signal;const r={ok:ok,out:j.program_output||'',err:ok?'':j.compiler_error||j.program_error||j.signal||''};need(!INFRA.test(r.err),'Wandbox busy');return r;}
function run(lang,code,input){input=input||'';const C=CacheService.getScriptCache(),key='x'+hash(lang+'\u0000'+code+'\u0000'+input),hit=C.get(key);if(hit)return JSON.parse(hit);
 for(const f of [judge0,wandbox,judge0,wandbox]){try{const r=f(lang,code,input);try{C.put(key,JSON.stringify(r),600);}catch(e){}return r;}catch(e){console.log(e.message);Utilities.sleep(1500);}}
 need(false,'Compiler service busy. Your code is saved, so try again shortly.');}
