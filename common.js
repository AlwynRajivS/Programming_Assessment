let S=JSON.parse(sessionStorage.S||'{}'),D,X,timers=[];
const $=i=>document.getElementById(i),val=i=>$(i).value,show=h=>$('app').innerHTML=h;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function theme(t){t=t||(document.documentElement.dataset.theme==='dark'?'light':'dark');document.documentElement.dataset.theme=t;localStorage.theme=t}
theme(localStorage.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'));
function toast(m){$('msg').textContent=m;clearTimeout(toast.t);toast.t=setTimeout(()=>$('msg').textContent='',4000)}
const SAFE=['data','tests','start','keep','submit','grade','trial'];let busy=0;
async function api(a,o={}){document.body.classList.toggle('busy',++busy>0);
try{for(let i=1;;i++){try{const r=await(await fetch(API,{method:'POST',body:JSON.stringify({a,t:S.t,...o}),signal:AbortSignal.timeout(90000)})).json();if(!r.ok)throw Object.assign(Error(r.error),{server:true});return r.data}
catch(e){if(i<4&&SAFE.includes(a)&&(!e.server||/lock|too many|timed out/i.test(e.message))){await new Promise(z=>setTimeout(z,i*1500+Math.random()*1000));continue}
toast(e.server?e.message:'Could not reach the server. Check your connection.');if(/Session expired/.test(e.message))logout();throw e}}}
finally{document.body.classList.toggle('busy',--busy>0)}}
const field=(id,label,type='text',v='')=>`<label>${label}${type==='area'?`<textarea id="${id}">${esc(v)}</textarea>`:`<input id="${id}" type="${type}" value="${esc(v)}">`}</label>`;
const select=(id,label,o)=>`<label>${label}<select id="${id}">${o.map(([v,t])=>`<option value="${v}">${esc(t)}</option>`).join('')}</select></label>`;
const card=h=>`<div class="card">${h}</div>`;

function logout(){sessionStorage.clear();location.href='index.html'}
function guard(role){if(S.role!==role)location.replace('index.html')}
function passwordBox(){const d=document.createElement('dialog');d.innerHTML='<h3>Change password</h3>'+field('old','Current password','password')+field('np','New password (6 or more characters)','password')+'<button id="ok">Change password</button> <button class="alt" id="no">Cancel</button>';document.body.append(d);d.showModal();d.onclose=()=>d.remove();$('no').onclick=()=>d.close();$('ok').onclick=async()=>{await api('passwd',{old:val('old'),pw:val('np')});d.close();toast('Password changed')}}
