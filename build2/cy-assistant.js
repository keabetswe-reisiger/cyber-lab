/* cy-assistant.js: the Build #2 home page. Greeting, next steps, a prompt bar that searches the whole course, and suggestion chips.
   Everything runs in the browser from the course data files; nothing is sent anywhere. */
(function(){
 const $=CY.$,esc=CY.esc;
 const LAB={cia:'CIA sorter',pass:'Password lab',phish:'Phishing spotter',backup:'Backup planner',url:'Address inspector',perm:'Permissions audit',log:'Log detective',flaw:'Flaw finder'};
 const s=CY.state();
 const ps=CYMODS.map(m=>({m,p:CY.moduleProgress(m,s)}));
 const have=ps.reduce((a,x)=>a+x.p.have,0),need=ps.reduce((a,x)=>a+x.p.need,0),done=ps.filter(x=>x.p.have>=x.p.need).length;
 /* ---------- greeting ---------- */
 const hr=new Date().getHours();const tod=hr<12?'Good morning':hr<18?'Good afternoon':'Good evening';
 const getName=()=>{try{return localStorage.getItem('cy-name')||''}catch(e){return ''}};
 const setName=v=>{try{localStorage.setItem('cy-name',v)}catch(e){}};
 function greet(){const n=getName();$('hello').innerHTML=esc(tod)+(n?', <button id="nm" title="Change your name">'+esc(n)+'</button>':', <button id="nm" title="Tell me your name">there</button>')}
 /* ---------- next steps (actions) ---------- */
 function actions(){const a=[];
  ps.forEach(({m,p})=>{if(p.have>0&&p.have<p.need){const next=p.les<p.lesN?'finish the lessons':p.ex<p.exN?'do the exercises':(m.lab&&!p.lab)?'solve the lab':'pass the checkpoint';a.push({k:'Continue',t:'Guide '+m.id+': '+m.title,d:'Next: '+next+' ('+p.have+' of '+p.need+' steps)',h:m.href})}});
  ps.forEach(({m})=>{const c=s.chk['m'+m.id];if(c&&c.best!=null&&c.best<80)a.push({k:'Retry',t:'Checkpoint for guide '+m.id,d:'Your best is '+c.best+'%. You need 80%.',h:m.href+'#checkpoint'})});
  CYMODS.forEach(m=>{const n=CY.labCount(s,m.lab);if(n>0&&n<CY.LABMIN)a.push({k:'Lab',t:LAB[m.lab],d:n+' of '+CY.LABMIN+' tasks solved',h:'lab.html?lab='+m.lab})});
  if(!a.length){const nx=ps.find(x=>x.p.have<x.p.need);a.push(nx?{k:'Start',t:'Guide '+nx.m.id+': '+nx.m.title,d:'Begin with the Start here part',h:nx.m.href}:{k:'Exam',t:'Take the 40-question mock',d:'Every guide is complete',h:'exam.html'})}
  return a}
 const acts=actions();
 $('sub').textContent=have===0?'You have not started yet. Pick a guide or ask me something.':done===ps.length?'Every guide is complete.':'Your progress is steady: '+done+' of '+ps.length+' guides complete.';
 $('notice').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg> There '+(acts.length===1?'is <b>1 next step</b>':'are <b>'+acts.length+' next steps</b>')+' for you';
 const actHTML=()=>'<div class="card"><b>Next steps</b><div class="actionlist" style="margin-top:10px">'+acts.map(a=>'<a class="act" href="'+esc(a.h)+'"><span class="k">'+esc(a.k)+'</span><span><b>'+esc(a.t)+'</b><small style="display:block;color:var(--mute)">'+esc(a.d)+'</small></span></a>').join('')+'</div></div>';
 /* ---------- search index ---------- */
 const IDX=[];
 CYMODS.forEach(m=>IDX.push({kind:'Guide',t:'Guide '+m.id+': '+m.title,body:m.desc+' '+m.outcomes.join(' '),h:m.href}));
 CY_L.forEach(l=>{const m=CYMODS.find(x=>x.lessons.includes(l.id));IDX.push({kind:'Lesson',t:l.t,body:l.plain+' '+l.cof+' '+l.gl.map(g=>g[0]+' '+g[1]).join(' '),h:m.href+'#'+l.id,lesson:l})});
 Object.keys(CYLABS).forEach(k=>IDX.push({kind:'Lab',t:CYLABS[k].title,body:CYLABS[k].intro,h:'lab.html?lab='+k}));
 CY_Q.forEach(q=>IDX.push({kind:'Question',t:q.q,body:q.c+' '+q.why,h:'exam.html'}));
 const GL=[];CY_L.forEach(l=>l.gl.forEach(g=>GL.push({term:g[0],mean:g[1],l})));Object.keys(CYSTART).forEach(k=>CYSTART[k].gl.forEach(g=>GL.push({term:g[0],mean:g[1],l:null,m:+k})));
 const tok=q=>q.toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>2);
 const KIND={all:null,guides:['Guide','Lesson'],labs:['Lab'],questions:['Question']};
 function search(q,scope){const w=tok(q);if(!w.length)return[];
  return IDX.filter(x=>!KIND[scope]||KIND[scope].includes(x.kind)).map(x=>{const t=x.t.toLowerCase(),b=x.body.toLowerCase();let sc=0;w.forEach(k=>{if(t.includes(k))sc+=4;if(b.includes(k))sc+=1});return{x,sc}}).filter(r=>r.sc>0).sort((a,b)=>b.sc-a.sc).slice(0,7).map(r=>r.x)}
 const snip=(x,q)=>{const w=tok(q)[0]||'';const i=x.body.toLowerCase().indexOf(w);const st=Math.max(0,i-40);return (st?'…':'')+x.body.slice(st,st+120).replace(/\s+/g,' ')+'…'};
 function define(q){const w=q.toLowerCase().replace(/^(what is|what are|explain|define)\s+/,'').replace(/[?.!]/g,'').trim();if(w.length<3)return null;return GL.find(g=>g.term.toLowerCase()===w)||GL.find(g=>g.term.toLowerCase().includes(w)||w.includes(g.term.toLowerCase()))}
 /* ---------- rendering the answer area ---------- */
 const out=$('answer');
 const hits=(list,q)=>list.map(x=>'<a class="hit" href="'+esc(x.h)+'"><span class="kind">'+esc(x.kind)+'</span><b>'+esc(x.t)+'</b><small>'+esc(snip(x,q))+'</small></a>').join('');
 function ask(q,scope){q=q.trim();if(!q)return;scope=scope||$('scope').value;
  if(q[0]==='/'){scope='guides';q=q.slice(1)}else if(q[0]==='#'){scope='labs';q=q.slice(1)}
  let h='<div class="card"><small style="color:var(--mute)">You asked: '+esc(q)+'</small></div>';
  const d=scope==='all'||scope==='guides'?define(q):null;
  if(d)h+='<div class="card"><span class="kind" style="font-size:11px;color:#a99bff;text-transform:uppercase;letter-spacing:.06em">Definition</span><p style="margin:6px 0 4px;font-size:17px"><b>'+esc(d.term)+'</b>: '+esc(d.mean)+'</p>'+(d.l?'<small><a href="'+esc(CYMODS.find(m=>m.lessons.includes(d.l.id)).href+'#'+d.l.id)+'">Read the lesson: '+esc(d.l.t)+'</a></small>':'<small><a href="module.html?m='+d.m+'">Open guide '+d.m+'</a></small>')+'</div>';
  const r=search(q,scope);
  h+=r.length?'<div class="card">'+hits(r,q)+'</div>':(d?'':'<div class="card">I could not find that in the course. Try a shorter word such as <i>phishing</i>, <i>backup</i> or <i>least privilege</i>.</div>');
  out.innerHTML=h}
 function progressCard(){return '<div class="card"><b>Your progress</b><div class="bar" style="margin:10px 0" role="img" aria-label="Overall progress '+have+' of '+need+' steps"><i style="width:'+Math.round(100*have/need)+'%"></i></div><small style="color:var(--mute)">'+have+' of '+need+' steps · '+done+' of '+ps.length+' guides complete</small>'+ps.map(({m,p})=>'<a class="hit" href="'+m.href+'"><b>Guide '+m.id+': '+esc(m.title)+'</b><small>'+p.have+' of '+p.need+' steps'+(p.have>=p.need?' · complete':'')+'</small></a>').join('')+'</div>'}
 function quizCard(){const q=CY_Q[Math.floor(Math.random()*CY_Q.length)];const o=CY.rng(Date.now()%1e9).shuf([{t:q.c,ok:true}].concat(q.w.map(t=>({t,ok:false}))));
  out.innerHTML='<div class="card"><small style="color:var(--mute)">Guide '+q.m+'</small><p style="font-size:17px;margin:6px 0 10px"><b>'+esc(q.q)+'</b></p>'+o.map((x,i)=>'<button class="opt" data-q="'+i+'">'+esc(x.t)+'</button>').join('')+'<div id="qres"></div><div style="margin-top:8px"><button data-chip="quiz">Another question</button></div></div>';
  out.querySelectorAll('[data-q]').forEach(b=>b.addEventListener('click',()=>{const x=o[+b.dataset.q];out.querySelectorAll('[data-q]').forEach((e,i)=>{e.disabled=true;if(o[i].ok)e.classList.add('right');else if(e===b)e.classList.add('wrong')});$('qres').innerHTML='<div class="why">'+(x.ok?'Correct. ':'Not quite. ')+esc(q.why)+'</div>'}))}
 const CHIPS={progress:()=>{out.innerHTML=progressCard()},notstarted:()=>{const l=ps.filter(x=>x.p.have===0);out.innerHTML='<div class="card"><b>'+(l.length?'Not started yet':'You have started every guide')+'</b>'+l.map(({m})=>'<a class="hit" href="'+m.href+'"><b>Guide '+m.id+': '+esc(m.title)+'</b><small>'+esc(m.desc)+'</small></a>').join('')+'</div>'},
  next:()=>{out.innerHTML=actHTML()},labs:()=>{out.innerHTML='<div class="card"><b>Practice labs</b>'+CYMODS.map(m=>'<a class="hit" href="lab.html?lab='+m.lab+'"><b>'+esc(LAB[m.lab])+'</b><small>Guide '+m.id+' · '+CY.labCount(s,m.lab)+' of 8 tasks solved</small></a>').join('')+'</div>'},
  phishing:()=>{const l=CYL.byId('c05');out.innerHTML='<div class="card"><b>Phishing in plain words</b><p>'+esc(l.plain)+'</p><div class="cof">'+esc(l.cof)+'</div><a href="module.html?m=3#c05">Read the full lesson</a></div>'},quiz:quizCard};
 document.addEventListener('click',e=>{
  const c=e.target.closest('[data-chip]');if(c){CHIPS[c.dataset.chip]();return}
  if(e.target.closest('#review')){out.innerHTML=actHTML();out.scrollIntoView({behavior:'smooth',block:'nearest'});return}
  if(e.target.closest('#nm')){const v=prompt('What should I call you?',getName());if(v!==null){setName(v.trim().slice(0,30));greet()}return}
  if(e.target.closest('#go'))ask($('q').value)});
 $('q').addEventListener('keydown',e=>{if(e.key==='Enter')ask($('q').value)});
 document.addEventListener('keydown',e=>{if(e.key==='/'&&document.activeElement!==$('q')){e.preventDefault();$('q').focus()}});
 greet();if(location.hash==='#actions')out.innerHTML=actHTML();
})();
