/* cy-module.js: renders one module (module.html?m=N): progress, Start here, outcomes, lessons with quizzes, applied practice (lab + guided exercises), checkpoint. */
(function(){
 const $=CY.$,esc=CY.esc;
 const LABNAME={cia:'CIA sorter',pass:'Password lab',phish:'Phishing spotter',backup:'Backup planner',url:'Address inspector',perm:'Permissions audit',log:'Log detective',flaw:'Flaw finder'};
 const LABDESC={cia:'Sort real-life incidents into the security goal they break.',pass:'Count combinations and see why length wins.',phish:'Decide which messages are phishing and learn the red flags.',backup:'Judge backup setups against the 3-2-1 rule and ransomware.',url:'Read web addresses like a security analyst and find the real domain.',perm:'Audit a small shop\'s permissions and find who has too much access.',log:'Read a sign-in log and find the attack, the victim and the damage.',flaw:'Spot injection, broken access control and other flaws in short snippets.'};
 const mid=parseInt(new URLSearchParams(location.search).get('m'),10);
 const M=CYMODS.find(m=>m.id===mid);const root=$('v');
 if(!M){root.innerHTML='<div class="card"><h2>Guide not found</h2><p>Choose a module on the <a href="guides.html">modules page</a>.</p></div>';return}
 document.title='Module '+M.id+': '+M.title+' | Cybersecurity Lab';
 const LS=M.lessons.map(CYL.byId),EX=Object.keys(CYEX).filter(k=>k.startsWith('m'+M.id+'e')).map(k=>CYEX[k]),START=CYSTART[M.id],POOL=CYQ.forModule(M.id);
 const hours=Math.round(LS.reduce((a,l)=>a+l.h,0)*2)/2;
 const open=new Set();let ans={},msg={},hintOn={},run=null,showRev=false;
 if(location.hash&&LS.some(l=>l.id===location.hash.slice(1)))open.add(location.hash.slice(1));
 const num=v=>{const x=parseFloat(String(v).replace(/[R%\s,]/g,''));return Number.isFinite(x)?x:NaN};
 const shufOpts=(texts,correct,seed)=>CY.rng(seed).shuf(texts.map(t=>({t,ok:t===correct})));
 const hashStr=s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h||1};
 function head(P){const meta=CYMETA[M.id];const pre=M.prereq.length?'Works best after guide'+(M.prereq.length>1?'s ':' ')+M.prereq.join(' and '):'No prerequisite';const done=P.have>=P.need;
  const step=(l,h,n,ok)=>`<span class="tag${ok?' ok':''}">${l} ${h} of ${n}</span>`;
  const toc=['<li><a href="#start">Start here</a></li>','<li><a href="#outcomes">What you will be able to do</a></li>','<li><a href="#lessons">Lessons</a><ol class="toc sub">'+LS.map(l=>'<li><a href="#l-'+l.id+'" data-jump="'+l.id+'">'+esc(l.t)+'</a></li>').join('')+'</ol></li>','<li><a href="#practice">Applied practice</a></li>','<li><a href="#checkpoint">Module checkpoint</a></li>'].join('');
  return `<section class="hero"><span class="pill">${esc(meta.cat)}</span><h1>${esc(M.title)}</h1>${CY.author('About '+hours+' hours')}</section>
  <div class="article wide">${CY.banner(meta.head,'Guide '+M.id+' of '+CYMODS.length+' · '+esc(pre),meta.grad,['Lessons','Lab','Checkpoint'],'Guide '+M.id)}</div>
  <div class="article"><p class="lede-p" style="font-size:19px;color:var(--mute)">${esc(M.desc)}</p>
  <div class="progress-strip"><span>Progress <b>${P.have} of ${P.need}</b> steps</span><div class="bar" role="img" aria-label="Module progress ${P.have} of ${P.need}"><i style="width:${Math.round(100*P.have/P.need)}%"></i></div></div>
  <div class="steps">${step('Lessons',P.les,P.lesN,P.les===P.lesN)}${step('Exercises',P.ex,P.exN,P.ex===P.exN)}${M.lab?step('Lab',P.lab,1,P.lab===1):''}${step('Checkpoint',P.chk,1,P.chk===1)}</div>
  ${done?'<div class="msg ok"><b>Guide complete.</b> Every lesson, exercise, the lab and the checkpoint are done.</div>':''}
  <div class="toc-card card" style="padding:18px 22px!important"><b style="font-size:18px;color:var(--navy)">In this article</b><ol class="toc" style="margin-top:6px">${toc}</ol></div>`}
 const dl=g=>g.map(x=>`<dt style="font-weight:700">${esc(x[0])}</dt><dd style="margin:0 0 6px">${esc(x[1])}</dd>`).join('');
 const ol=t=>`<ol style="margin:0;padding-left:20px">${t.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`;
 function start(){return `<h2 class="sec" id="start">Start here</h2><div class="card"><div class="lbl">In plain words</div><div class="plain">${esc(START.plain)}</div><div class="lbl">Coffee analogy</div><div class="cof">${esc(START.cof)}</div><div class="lbl">Worked example</div><div class="ex">${esc(START.ex)}</div><div class="lbl">Words to know</div><dl style="margin:0">${dl(START.gl)}</dl><div class="lbl">Try it</div>${ol(START.tryit)}</div>`}
 function outcomes(){return `<h2 class="sec" id="outcomes">What you will be able to do</h2><div class="card"><ul style="margin:0;padding-left:20px">${M.outcomes.map(o=>`<li>${esc(o)}</li>`).join('')}</ul></div>`}
 function quizOf(l){const a=ans[l.id]||{};return `<div class="lbl">Quick quiz</div>`+l.q.map((q,qi)=>{const o=shufOpts(q[1],q[1][q[2]],hashStr(l.id)+qi*101);const pick=a[qi];
  return `<div style="margin:10px 0"><div><b>${qi+1}.</b> ${esc(q[0])}</div>${o.map((x,oi)=>`<button class="opt ${pick!=null?(x.ok?'right':(pick===oi?'wrong':'')):''}" data-lq="${l.id}|${qi}|${oi}" ${pick!=null?'disabled':''}>${esc(x.t)}</button>`).join('')}${pick!=null?`<div class="why">${o[pick].ok?'Correct. ':'Not quite. '}${esc(q[3])}</div>`:''}</div>`}).join('')}
 function lessonHTML(l,s){const p=s.les[l.id]||{};
  return `<details class="lsn${p.done?' done':''}" id="l-${l.id}" data-l="${l.id}" ${open.has(l.id)?'open':''}><summary>${esc(l.t)}</summary><div class="in"><div class="row"><span class="tag">${esc(l.lv)}</span><span class="tag">${esc(l.topic)}</span><span class="tag">about ${l.h} h</span></div>
  <div class="lbl">In plain words</div><div class="plain">${esc(l.plain)}</div><div class="lbl">Coffee analogy</div><div class="cof">${esc(l.cof)}</div><div class="lbl">Worked example</div><div class="ex" style="white-space:pre-wrap">${esc(l.ex)}</div>
  <div class="lbl">Words to know</div><dl style="margin:0">${dl(l.gl)}</dl><div class="lbl">Try it</div>${ol(l.tryit)}${quizOf(l)}
  <div class="row" style="margin-top:10px"><button data-done="${l.id}">${p.done?'Mark as not done':'Mark this lesson as done'}</button>${p.best!=null?`<span class="mute">Best quiz score ${p.best} of 3</span>`:''}</div></div></details>`}
 const lessons=s=>`<h2 class="sec" id="lessons">Lessons</h2><p class="mute">${LS.length} lessons. Open one, read it, answer its quiz. A score of 2 out of 3 marks it done.</p>`+LS.map(l=>lessonHTML(l,s)).join('');
 function exHTML(e,s){const done=!!s.ex[e.id];const m=msg[e.id];let input;
  if(e.type==='choice'){const o=shufOpts(e.choices(),e.answer(),hashStr(e.id));input=`<div>${o.map((x,oi)=>`<button class="opt ${m&&m.pick===oi?(m.ok?'right':'wrong'):''}" data-ex="${e.id}|${oi}" ${done?'disabled':''}>${esc(x.t)}</button>`).join('')}</div>`}
  else input=`<div class="row"><label for="in_${e.id}">Your answer${e.unit?' ('+esc(e.unit)+')':''}</label><input id="in_${e.id}" type="text" inputmode="decimal" style="width:150px" autocomplete="off"><button data-exn="${e.id}">Check</button></div>`;
  return `<div class="exr${done?' done':''}"><h3>${esc(e.title)}${done?' <span class="tag ok">done</span>':''}</h3><div>${esc(e.task)}</div>${input}${m?`<div class="msg ${m.ok?'ok':'no'}">${esc(m.t)}</div>`:''}${done&&!m?'<div class="mute">Solved earlier.</div>':''}<div style="margin-top:6px"><button data-hint="${e.id}">${hintOn[e.id]?'Hide hint':'Show a hint'}</button></div>${hintOn[e.id]?`<div class="msg info">${esc(e.hint)}</div>`:''}</div>`}
 function practice(s){let h='<h2 class="sec" id="practice">Applied practice</h2>';
  if(M.lab){const n=CY.labCount(s,M.lab);h+=`<div class="card"><h3>${esc(LABNAME[M.lab])}</h3><div>${esc(LABDESC[M.lab])}</div><div class="mute" style="margin:6px 0">Solve ${CY.LABMIN} tasks to count the lab as done. Tasks solved so far: ${n}.</div><a class="btn" href="lab.html?lab=${M.lab}">Open the ${esc(LABNAME[M.lab].toLowerCase())}</a></div>`}
  return h+'<p class="mute">Guided exercises are checked by the page. Every answer is a fixed fact or a calculation you can do by hand.</p>'+EX.map(e=>exHTML(e,s)).join('')}
 function checkpoint(s){const c=s.chk['m'+M.id]||{};const tries=c.tries||[];
  let h=`<h2 class="sec" id="checkpoint">Module checkpoint</h2><div class="card"><p>Ten questions drawn from ${POOL.length} on this module, explained afterwards. Pass mark: 80% (8 of 10). ${c.best!=null?`Your best so far: <b>${c.best}%</b>${c.best>=80?', passed':''}.`:'You have not tried it yet.'}</p>`;
  if(!run)h+=`<button class="pri" data-cp="start">${tries.length?'Try the checkpoint again':'Start the checkpoint'}</button>`;
  else if(run.done){const ok=run.items.filter(x=>x.o[x.a]&&x.o[x.a].ok).length,n=run.items.length,pct=Math.round(100*ok/n);
   h+=`<div class="msg ${pct>=80?'ok':'info'}"><b>${ok} out of ${n} (${pct}%).</b> ${pct>=80?'Checkpoint passed.':'Below 80%. Read the explanations, revisit the lessons and try again. The next attempt draws a different set.'}</div><div class="row"><button data-cp="start">Try again</button><button data-cp="review">${showRev?'Hide the review':'Review my answers'}</button></div>`;
   if(showRev)h+=run.items.map((x,i)=>`<div class="exr"><b>${i+1}. ${esc(x.q.q)}</b><div>Your answer: ${x.a==null?'<i>none</i>':esc(x.o[x.a].t)}${x.a!=null&&x.o[x.a].ok?' (correct)':''}</div>${x.a!=null&&x.o[x.a].ok?'':`<div>Correct answer: ${esc(x.q.c)}</div>`}<div class="why">${esc(x.q.why)}</div></div>`).join('')}
  else{const it=run.items[run.i];h+=`<div class="row" style="justify-content:space-between"><span class="tag">Question ${run.i+1} of ${run.items.length}</span></div><p style="font-size:17px;margin:10px 0"><b>${esc(it.q.q)}</b></p>${it.o.map((x,oi)=>`<button class="opt ${it.a===oi?'on':''}" data-cpa="${oi}" aria-pressed="${it.a===oi}">${esc(x.t)}</button>`).join('')}<div class="row" style="justify-content:space-between;margin-top:10px"><button data-cp="prev" ${run.i===0?'disabled':''}>Previous</button>${run.i===run.items.length-1?'<button class="pri" data-cp="finish">Finish and see the result</button>':'<button data-cp="next">Next</button>'}</div>`}
  if(tries.length&&(!run||run.done))h+=`<div class="lbl">Your attempts</div><div class="tw"><table><thead><tr><th>Date</th><th>Score</th><th>Percent</th></tr></thead><tbody>${tries.slice().reverse().slice(0,5).map(t=>`<tr><td>${new Date(t.ts).toLocaleString()}</td><td>${t.ok} / ${t.n}</td><td>${t.pct}%</td></tr>`).join('')}</tbody></table></div>`;
  return h+'</div>'}
 function nav(){const p=CYMODS.find(m=>m.id===M.id-1),n=CYMODS.find(m=>m.id===M.id+1);
  return `<div class="row" style="justify-content:space-between;margin-top:8px">${p?`<a class="btn" href="${p.href}">Previous: guide ${p.id}</a>`:'<span></span>'}<a class="btn" href="guides.html">All guides</a>${n?`<a class="btn" href="${n.href}">Next: guide ${n.id}</a>`:'<a class="btn" href="exam.html">Exam practice</a>'}</div>`}
 function render(){const y=window.scrollY;const s=CY.state();const P=CY.moduleProgress(M,s);root.innerHTML=head(P)+start()+outcomes()+lessons(s)+practice(s)+checkpoint(s)+nav()+'</div>';window.scrollTo(0,y)}
 document.addEventListener('toggle',e=>{const d=e.target.closest&&e.target.closest('details[data-l]');if(d){if(d.open)open.add(d.dataset.l);else open.delete(d.dataset.l)}},true);
 document.addEventListener('click',e=>{
  const jp=e.target.closest('[data-jump]');if(jp){open.add(jp.dataset.jump);setTimeout(()=>{render();const el=$('l-'+jp.dataset.jump);if(el)el.scrollIntoView()},0);return}
  const lq=e.target.closest('[data-lq]');if(lq){const [id,qi,oi]=lq.dataset.lq.split('|');const l=CYL.byId(id);ans[id]=ans[id]||{};ans[id][+qi]=+oi;const a=ans[id];
   if(Object.keys(a).length===l.q.length){let ok=0;l.q.forEach((q,i)=>{const o=shufOpts(q[1],q[1][q[2]],hashStr(id)+i*101);if(o[a[i]].ok)ok++});const s=CY.state();const pr=s.les[id]||{};s.les[id]=Object.assign(pr,{best:Math.max(pr.best||0,ok),done:ok>=2||pr.done});CY.save(s)}
   open.add(id);render();return}
  const dn=e.target.closest('[data-done]');if(dn){const id=dn.dataset.done;const s=CY.state();const pr=s.les[id]||{};s.les[id]=Object.assign(pr,{done:!pr.done});CY.save(s);open.add(id);render();return}
  const h=e.target.closest('[data-hint]');if(h){hintOn[h.dataset.hint]=!hintOn[h.dataset.hint];const keep={};document.querySelectorAll('input[id^=in_]').forEach(i=>keep[i.id]=i.value);render();Object.keys(keep).forEach(k=>{const i=$(k);if(i)i.value=keep[k]});return}
  const ec=e.target.closest('[data-ex]');if(ec){const [id,oi]=ec.dataset.ex.split('|');const ex=CYEX[id];const o=shufOpts(ex.choices(),ex.answer(),hashStr(id));const ok=o[+oi].ok;
   msg[id]={ok,pick:+oi,t:ok?'Correct. '+ex.why():'Not quite. Open the hint and try another option.'};if(ok){const s=CY.state();s.ex[id]=true;CY.save(s)}render();return}
  const en=e.target.closest('[data-exn]');if(en){const id=en.dataset.exn;const ex=CYEX[id];const raw=$('in_'+id).value;const v=num(raw),a=ex.answer();const ok=Number.isFinite(v)&&Math.abs(v-a)<=ex.tol;
   msg[id]=ok?{ok:true,t:'Correct. '+ex.why()}:{ok:false,t:String(raw).trim()===''?'Type your answer first.':'Not quite. Work it out again, or open the hint.'};if(ok){const s=CY.state();s.ex[id]=true;CY.save(s)}render();const i=$('in_'+id);if(i&&!ok)i.value=raw;return}
  const ca=e.target.closest('[data-cpa]');if(ca&&run&&!run.done){run.items[run.i].a=+ca.dataset.cpa;render();return}
  const cp=e.target.closest('[data-cp]');if(!cp)return;const k=cp.dataset.cp;
  if(k==='start'){const r=CY.rng((Date.now()%1e9)+11);const pick=r.shuf(POOL).slice(0,10);run={items:pick.map(q=>({q,o:r.shuf([{t:q.c,ok:true}].concat(q.w.map(t=>({t,ok:false})))),a:null})),i:0,done:false};showRev=false}
  else if(k==='next')run.i++;else if(k==='prev')run.i--;else if(k==='review')showRev=!showRev;
  else if(k==='finish'){const un=run.items.filter(x=>x.a==null).length;if(un&&!confirm(un+' question(s) are unanswered. Finish anyway?'))return;run.done=true;const ok=run.items.filter(x=>x.o[x.a]&&x.o[x.a].ok).length,n=run.items.length,pct=Math.round(100*ok/n);
   const s=CY.state();const c=s.chk['m'+M.id]=s.chk['m'+M.id]||{tries:[]};c.tries=(c.tries||[]).concat([{ts:Date.now(),ok,n,pct}]).slice(-10);c.best=Math.max(c.best||0,pct);CY.save(s)}
  render()});
 render();
 if(location.hash&&$('l-'+location.hash.slice(1)))$('l-'+location.hash.slice(1)).scrollIntoView();
})();
