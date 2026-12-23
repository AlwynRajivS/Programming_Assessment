(()=>{
const THEMES={aurora:['#7c3aed','#db2777','#06b6d4'],ocean:['#1d4ed8','#0e7490','#14b8a6'],sunset:['#c2410c','#be123c','#f59e0b'],forest:['#047857','#4d7c0f','#10b981'],neon:['#a21caf','#4338ca','#22d3ee']};
const names=Object.keys(THEMES);let cur=names.includes(localStorage.palette)?localStorage.palette:'aurora';
const paint=()=>THEMES[cur].forEach((v,i)=>document.documentElement.style.setProperty('--'+'abc'[i],v));paint();
document.body.insertAdjacentHTML('afterbegin','<div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>');
const pick=document.createElement('button');pick.className='alt palette';pick.textContent='Colours';
pick.onclick=()=>{cur=names[(names.indexOf(cur)+1)%names.length];localStorage.palette=cur;paint();toast('Theme: '+cur)};
const head=document.querySelector('header');if(head)head.insertBefore(pick,document.getElementById('out'));else{pick.classList.add('float');document.body.append(pick)}
// icon by button label
const ICONS=[[/^Dashboard/,'layout-dashboard'],[/^Tests/,'clipboard-list'],[/^Questions/,'help-circle'],[/^Students/,'users'],[/^Reports/,'bar-chart-3'],[/^Analysis/,'line-chart'],[/^Sign in/,'log-in'],[/Log out/,'log-out'],[/password/i,'key-round'],[/^Theme/,'sun-moon'],[/^Colours/,'palette'],[/^Download/,'download'],[/^Add/,'plus-circle'],[/^Save/,'save'],[/^Delete/,'trash-2'],[/^Edit/,'pencil'],[/^Trial|start test/,'play'],[/^Run/,'terminal'],[/^Submit/,'send'],[/^View/,'book-open'],[/^Open code/,'code-2'],[/^Previous/,'arrow-left'],[/^Next/,'arrow-right'],[/^Mark for/,'bookmark'],[/^Clear|^Reset/,'rotate-ccw'],[/^Refresh|^Check/,'refresh-cw'],[/^Back|^Cancel|^Keep|^End/,'undo-2'],[/^Multiple/,'list-checks'],[/^Programming/,'braces'],[/keyboard|pad$/i,'keyboard']];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function decorate(){let added=false;
document.querySelectorAll('button').forEach(b=>{if(b.closest('.keys,.pal')||b.querySelector('svg,[data-lucide]'))return;const hit=ICONS.find(x=>x[0].test(b.textContent.trim()));
 if(hit&&window.lucide){const i=document.createElement('i');i.dataset.lucide=hit[1];b.prepend(i);added=true}});
if(added)lucide.createIcons();
document.querySelectorAll('.num:not([data-done])').forEach(n=>{n.dataset.done=1;const end=+n.textContent;if(calm||!Number.isInteger(end)||end<1)return;let t0;
 const step=t=>{t0??=t;const p=Math.min(1,(t-t0)/900);n.textContent=Math.round(end*p);if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)})}
new MutationObserver(decorate).observe(document.body,{childList:true,subtree:true});decorate();
document.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||calm)return;const r=b.getBoundingClientRect(),s=document.createElement('span');s.className='ripple';s.style.left=e.clientX-r.left+'px';s.style.top=e.clientY-r.top+'px';b.append(s);setTimeout(()=>s.remove(),600)});
})();
