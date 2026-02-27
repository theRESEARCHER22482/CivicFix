'use strict';
// ── Storage ──
const S={
  g:k=>JSON.parse(localStorage.getItem(k)||'null'),
  s:(k,v)=>localStorage.setItem(k,JSON.stringify(v)),
  users:()=>S.g('cf_users')||[],
  reports:()=>S.g('cf_reports')||[],
  hashes:()=>S.g('cf_hashes')||{},
  comments:()=>S.g('cf_comments')||{},
  reactions:()=>S.g('cf_reactions')||{},
  msgs:()=>S.g('cf_msgs')||{},
  cur:()=>S.g('cf_cur'),
  saveU:u=>S.s('cf_users',u),
  saveR:r=>S.s('cf_reports',r),
  saveH:h=>S.s('cf_hashes',h),
  setCur:u=>S.s('cf_cur',u)
};

// ── Data ──
const DUMMY=[
  {id:'d1',name:'Rahul Sharma',count:47,resolved:38,dummy:true},
  {id:'d2',name:'Priya Menon',count:43,resolved:35,dummy:true},
  {id:'d3',name:'Arjun Nair',count:39,resolved:30,dummy:true},
  {id:'d4',name:'Sneha Patel',count:34,resolved:27,dummy:true},
  {id:'d5',name:'Vikram Iyer',count:29,resolved:22,dummy:true},
  {id:'d6',name:'Anjali Rao',count:25,resolved:19,dummy:true},
  {id:'d7',name:'Karthik Reddy',count:21,resolved:15,dummy:true},
  {id:'d8',name:'Deepa Krishnan',count:17,resolved:12,dummy:true}
];
const NEWS=[
  {id:'n1',title:'3 injured after vehicle hits unmarked pothole on NH-48',date:'Feb 25, 2026',loc:'Delhi, NCR',sev:'Critical',body:'A deep, unmarked pothole on National Highway 48 near Dhaula Kuan caused a severe accident Wednesday night. Three people sustained injuries when a two-wheeler lost control. Emergency services arrived 40 minutes later. Local residents say the pothole has been reported for weeks with no action from NHAI.'},
  {id:'n2',title:'Broken streetlights on Outer Ring Road trigger safety concerns',date:'Feb 23, 2026',loc:'Bengaluru',sev:'High',body:'Over 40 non-functional streetlights on the ORR near Whitefield have triggered a surge in theft and minor accidents. BBMP is yet to respond to repair requests filed two weeks ago. Citizens have taken to social media demanding urgent restoration.'},
  {id:'n3',title:'Illegal garbage dump near Juhu Beach worsens water quality',date:'Feb 21, 2026',loc:'Mumbai',sev:'High',body:'An illegal dumping site near Juhu Beach has triggered fears of water contamination. Locals report an acute stench and sighting of disease-carrying insects. BMC was alerted but cleanup has not commenced. Environmental activists warn of serious public-health implications.'},
  {id:'n4',title:'Sewage leak on Nungambakkam High Road unattended for 3 weeks',date:'Feb 19, 2026',loc:'Chennai',sev:'Medium',body:'A persistent sewage leakage near Nungambakkam High Road has been seeping for nearly three weeks. Repeated complaints to the Chennai Corporation have gone unheeded. Commuters report slippery surfaces and an unbearable odour throughout the day.'},
  {id:'n5',title:'Faulty traffic signal at Hitec City junction causes collisions',date:'Feb 17, 2026',loc:'Hyderabad',sev:'Critical',body:'A malfunctioning traffic signal at the Hitec City junction caused at least four collisions in two days. The signal alternates erratically between red and green, confusing motorists. GHMC officials say a repair crew is being dispatched.'},
  {id:'n6',title:'Overflowing drains flood Kothrud residential streets ahead of monsoon',date:'Feb 15, 2026',loc:'Pune',sev:'Medium',body:'Pre-monsoon rains exposed poor drainage infrastructure in Kothrud, where blocked drains flooded several streets. Civic activists demand urgent desilting before the full monsoon season. Several ground-floor homes reported water intrusion.'}
];
const GRADS=['linear-gradient(135deg,#1e3a8a,#3b82f6)','linear-gradient(135deg,#7c3aed,#a78bfa)','linear-gradient(135deg,#ea580c,#fb923c)','linear-gradient(135deg,#065f46,#34d399)','linear-gradient(135deg,#9f1239,#fb7185)','linear-gradient(135deg,#92400e,#fbbf24)'];
const ICONS={Pothole:'🕳️','Broken Traffic Light':'🚦','Broken Streetlight':'💡','Garbage Dumping':'🗑️','Water Leakage':'💧',Other:'⚠️'};

// ── Helpers ──
function nameGrad(n){return GRADS[(n.charCodeAt(0)+(n.charCodeAt(n.length-1)||0))%GRADS.length];}
function initials(n){const p=n.trim().split(' ');return(p[0][0]+(p[1]?p[1][0]:'')).toUpperCase();}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function fmtDate(ts){return new Date(ts).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric'});}
function fmtTs(ts){return new Date(ts).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});}
function showAl(el,msg,t='e'){el.className='al al-'+t;el.textContent=(t==='s'?'✅ ':'⚠ ')+msg;el.classList.remove('hidden');if(t!=='s')setTimeout(()=>el.classList.add('hidden'),5000);}
function msgKey(a,b){return[a,b].sort().join('_');}
function countUnread(user){if(!user)return 0;const all=S.msgs();let n=0;Object.values(all).forEach(th=>(th||[]).forEach(m=>{if(m.to===user.id&&!m.read)n++;}));return n;}
function getRank(userId){
  const all=S.reports();
  const real=S.users().map(u=>{const r=all.filter(x=>x.userId===u.id);return{id:u.id,count:r.length};});
  const merged=[...real,...DUMMY].sort((a,b)=>b.count-a.count);
  const idx=merged.findIndex(x=>x.id===userId);
  return idx===-1?merged.length+1:idx+1;
}

// ── Theme / Preferences ──
function applyPrefs(){
  const theme=S.g('cf_theme')||'light';
  const fs=S.g('cf_fs')||'medium';
  const accent=S.g('cf_accent')||'orange';
  document.documentElement.setAttribute('data-theme',theme);
  document.documentElement.setAttribute('data-fs',fs);
  if(accent!=='orange')document.documentElement.setAttribute('data-accent',accent);
  else document.documentElement.removeAttribute('data-accent');
}
function toggleTheme(){
  const cur=S.g('cf_theme')||'light';
  const next=cur==='light'?'dark':'light';
  S.s('cf_theme',next);
  applyPrefs();
  const btn=document.getElementById('themetog');
  if(btn)btn.textContent=next==='dark'?'☀️':'🌙';
}

// ── Auth ──
function requireAuth(){
  const u=S.cur();
  if(!u){window.location.href='index.html';return null;}
  return u;
}

// ── Nav ──
const NAV_LINKS=[
  {title:'🏠 Home',href:'dashboard.html',id:'dashboard'},
  {title:'📋 Report',href:'report.html',id:'report'},
  {title:'📁 My Reports',href:'my-reports.html',id:'myreports'},
  {title:'🏆 Leaderboard',href:'leaderboard.html',id:'leaderboard'},
  {title:'📰 News',href:'news.html',id:'news'},
  {title:'💬 Messages',href:'messages.html',id:'messages'},
  {title:'📬 Complaint',href:'complaint.html',id:'complaint'},
];
function renderNav(activeId){
  const u=S.cur();if(!u)return;
  const unread=countUnread(u);
  const isDark=(S.g('cf_theme')||'light')==='dark';
  const navEl=document.getElementById('nav-placeholder');if(!navEl)return;
  navEl.outerHTML=`<nav id="nav">
    <a class="nbrand" href="dashboard.html"><div class="nlogo">🛠️</div>Civic<em>Fix</em></a>
    <button class="ttog" id="themetog">${isDark?'☀️':'🌙'}</button>
    <button id="ntog">☰</button>
    <ul class="nlinks" id="nlinks">
      ${NAV_LINKS.map(l=>`<li${l.id==='messages'?' class="nmsgw"':''}><a href="${l.href}"${activeId===l.id?' class="active"':''}>${l.title}${l.id==='messages'&&unread>0?`<span class="nmsgb">${unread>9?'9+':unread}</span>`:''}</a></li>`).join('')}
    </ul>
    <div class="nav-avw" id="nav-avw">
      <div class="nav-av" id="nav-av" style="background:${nameGrad(u.name)}">${initials(u.name)}</div>
      <div class="nav-dd hidden" id="nav-dd">
        <a href="profile.html">👤 My Profile</a>
        <div class="sep"></div>
        <a class="ddlgt" id="lgt-btn">⏻ Logout</a>
      </div>
    </div>
  </nav>`;
  // wire events
  document.getElementById('ntog').addEventListener('click',()=>document.getElementById('nlinks').classList.toggle('open'));
  document.getElementById('nav-av').addEventListener('click',e=>{e.stopPropagation();document.getElementById('nav-dd').classList.toggle('hidden');});
  document.addEventListener('click',()=>document.getElementById('nav-dd')?.classList.add('hidden'));
  document.getElementById('lgt-btn').addEventListener('click',()=>{S.setCur(null);window.location.href='index.html';});
  document.getElementById('themetog').addEventListener('click',()=>{toggleTheme();const b=document.getElementById('themetog');if(b)b.textContent=(S.g('cf_theme')||'light')==='dark'?'☀️':'🌙';});
}

// ── Footer ──
function renderFooter(){
  const el=document.getElementById('footer-placeholder');
  if(el)el.outerHTML='<footer class="site-footer">© 2026 CivicFix · Built for a better community 🛠️</footer>';
}

// ── Particles ──
function makeParticles(id){
  const c=document.getElementById(id);if(!c)return;
  c.innerHTML='';
  const cols=['#3b82f6','#7c3aed','#f97316','#06b6d4','#8b5cf6'];
  for(let i=0;i<18;i++){const s=document.createElement('span');const sz=Math.random()*18+6;s.style.cssText=`width:${sz}px;height:${sz}px;left:${Math.random()*100}%;background:${cols[i%cols.length]};animation-duration:${Math.random()*12+8}s;animation-delay:${Math.random()*8}s;`;c.appendChild(s);}
}

// ── Ripple ──
document.addEventListener('click',e=>{
  const btn=e.target.closest('.btn');if(!btn)return;
  const r=document.createElement('span');r.className='ripple';
  const rect=btn.getBoundingClientRect(),size=Math.max(rect.width,rect.height);
  r.style.cssText=`width:${size}px;height:${size}px;left:${e.clientX-rect.left-size/2}px;top:${e.clientY-rect.top-size/2}px`;
  btn.appendChild(r);setTimeout(()=>r.remove(),520);
});

// ── Reports renderer (shared by my-reports and profile) ──
function renderReportCards(reports,containerId){
  const ct=document.getElementById(containerId);if(!ct)return;
  if(!reports.length){ct.innerHTML=`<div class="empty"><div class="ei">📭</div><h3>No reports yet</h3><p>Start by reporting a hazard near you!</p><a href="report.html" class="btn btna" style="margin-top:1.2rem;display:inline-flex">Report an Issue</a></div>`;return;}
  ct.innerHTML='<div class="rg">'+reports.map(r=>{
    const img=r.photo?`<img class="cimg" src="${r.photo}" alt=""/>`:`<div class="cph">${ICONS[r.type]||'⚠️'}</div>`;
    return `<div class="rc2 gc">${img}<div class="cb"><div class="ctype">${ICONS[r.type]||'⚠️'} ${esc(r.type)}</div><div class="cloc">📍 ${esc(r.location)}</div><div class="cdesc">${esc(r.desc)}</div><div class="cf2"><span class="cdate">🗓 ${fmtDate(r.date)}</span><span class="badge ${r.status==='Resolved'?'br2':'bp'}">${r.status==='Resolved'?'✅':'⏳'} ${r.status}</span></div></div></div>`;
  }).join('')+'</div>';
}

// ── Leaderboard renderer (shared) ──
function renderLeaderboard(containerId){
  const all=S.reports();
  const real=S.users().map(u=>{const ur=all.filter(r=>r.userId===u.id);return{id:u.id,name:u.name,count:ur.length,resolved:ur.filter(r=>r.status==='Resolved').length,dummy:false};});
  const ranked=[...real,...DUMMY].sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name));
  const rkC=['lr1','lr2','lr3'],bkC=['rk1','rk2','rk3'];
  document.getElementById(containerId).innerHTML=ranked.map((u,i)=>{
    const rc=rkC[i]||'',bk=bkC[i]||'rkn',med=i<3?['🥇','🥈','🥉'][i]:i+1;
    return `<div class="lbr ${rc}${u.dummy?' lbdummy':''}"><div><span class="lbrk ${bk}">${med}</span></div><div class="lbname"><div class="lbav" style="width:28px;height:28px;font-size:.72rem;background:${nameGrad(u.name)}">${initials(u.name)}</div><span>${esc(u.name)}</span>${u.dummy?'<span style="font-size:.66rem;color:var(--silver);margin-left:.2rem">(community)</span>':''}</div><div class="lbct">${u.count}</div><div class="lbrs">${u.resolved}</div></div>`;
  }).join('');
}

// ── Apply prefs on every load ──
applyPrefs();
