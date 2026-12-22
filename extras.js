(()=>{
// login: show/hide password + Caps Lock warning
const pw=$('pw');if(pw){const b=document.createElement('button'),w=document.createElement('small');b.type='button';b.className='alt eye';b.textContent='Show password';
b.onclick=()=>{pw.type=pw.type==='password'?'text':'password';b.textContent=pw.type==='password'?'Show password':'Hide password'};w.className='warn';w.hidden=true;w.textContent='Caps Lock is on';
pw.after(w);w.after(b);pw.addEventListener('keyup',e=>w.hidden=!e.getModifierState?.('CapsLock'))}
// offline bar
const off=document.createElement('div');off.id='off';off.textContent='You are offline. Reconnect to save and submit.';document.body.append(off);
const net=()=>off.classList.toggle('on',!navigator.onLine);addEventListener('online',net);addEventListener('offline',net);net();
// timer turns amber at 5 min, red and pulsing at 1 min
const clk=$('clock');if(clk){let w=0;new MutationObserver(()=>{const[m,s]=clk.textContent.split(':').map(Number);if(isNaN(s))return;const t=m*60+s;clk.className=t<=60?'hot':t<=300?'warn':'';
if(t<=300&&w>300)toast('5 minutes left');if(t<=60&&w>60)toast('Only 1 minute left!');w=t}).observe(clk,{childList:true,characterData:true,subtree:true})}
// exam keyboard shortcuts: ← → move, M marks, 1-6 pick an option
const btn=t=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===t&&!b.disabled);
addEventListener('keydown',e=>{if(typeof X==='undefined'||!X?.live&&!X?.trial||/TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase();
if(k==='arrowright')btn('Next')?.click();else if(k==='arrowleft')btn('Previous')?.click();else if(k==='m')btn('Mark for review')?.click();else if(/^[1-6]$/.test(k))document.querySelectorAll('input[name=o]')[k-1]?.click()});
// admin: animated score chart + top 3 under Reports
function chart(){const sel=$('rt');if(!sel||typeof D==='undefined'||!D?.attempts)return;const rl=$('rl'),tt=D.tests?.find(x=>x.id===sel.value);if(rl&&tt&&rl.textContent!==lblR(tt))rl.textContent=lblR(tt);let box=$('dist');
if(!box){box=document.createElement('div');box.id='dist';box.className='card';sel.closest('.card').after(box);sel.onchange=()=>{box.dataset.t='';chart()}}
if(box.dataset.t===sel.value)return;box.dataset.t=sel.value;
const L=D.attempts.filter(a=>a.test===sel.value&&a.done&&!a.pending),m=Math.max(...L.map(a=>a.score),1),B=[0,0,0,0,0];L.forEach(a=>B[Math.min(4,Math.floor(Math.max(0,a.score)/m*5))]++);const mx=Math.max(...B,1);
box.innerHTML='<h3>Score distribution</h3>'+(L.length?`<div class="hist">${B.map((n,i)=>`<div><b>${n}</b><i style="--h:${n/mx*100}%"></i><small>${Math.round(i*m/5)}-${Math.round((i+1)*m/5)}</small></div>`).join('')}</div><h3>Top performers</h3>`+
L.sort((a,b)=>b.score-a.score).slice(0,3).map((a,i)=>`<p class="medal">${'🥇🥈🥉'[i]} ${esc(a.name)} (${esc(a.roll)}): <b>${a.score}</b></p>`).join(''):'<p>No graded submissions yet.</p>')}
let busy=0;new MutationObserver(()=>{if(busy)return;busy=1;requestAnimationFrame(()=>{try{chart()}finally{busy=0}})}).observe($('app')||document.body,{childList:true,subtree:true});
// admin dashboard refreshes itself every 30 seconds
setInterval(()=>{if(!document.hidden&&typeof admin==='function'&&document.querySelector('#nav .on')?.textContent.includes('Dashboard'))admin('dashboard')},30000);
})();
