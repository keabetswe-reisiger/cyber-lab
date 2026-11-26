/* cy-lab.js: the practice-lab engine (lab.html?lab=id). A lab = {title, module, intro, scenario(): html, tasks:[{id,q,type:'choice'|'num',choices,answer,why,tol,unit}]}.
   Each correct task is saved with CY.markLab; CY.LABMIN (5) solved tasks count the lab as done. */
(function(){
 const $=CY.$,esc=CY.esc;const id=new URLSearchParams(location.search).get('lab');const L=window.CYLABS[id];const root=$('v');
 if(!L){root.innerHTML='<div class="card"><h2>Choose a lab</h2><ul>'+Object.keys(CYLABS).map(k=>'<li><a href="lab.html?lab='+k+'">'+esc(CYLABS[k].title)+'</a></li>').join('')+'</ul></div>';return}
 document.title=L.title+' | Cybersecurity Lab';
 const hashStr=s=>{let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h||1};
 const msg={},hint={};
 const num=v=>{const x=parseFloat(String(v).replace(/[\s,]/g,''));return Number.isFinite(x)?x:NaN};
 function taskHTML(t,s,i){const done=!!(s.labs[id]||{})[t.id];const m=msg[t.id];let inp;
  if(t.type==='choice'){const o=CY.rng(hashStr(id+t.id)).shuf(t.choices);inp='<div>'+o.map((c,k)=>`<button class="opt ${m&&m.pick===c?(m.ok?'right':'wrong'):(done&&c===t.answer?'right':'')}" data-t="${t.id}|${k}" ${done?'disabled':''}>${esc(c)}</button>`).join('')+'</div>'}
  else inp=`<div class="row"><label for="in_${t.id}">Your answer${t.unit?' ('+esc(t.unit)+')':''}</label><input id="in_${t.id}" type="text" inputmode="decimal" style="width:160px" autocomplete="off"><button data-n="${t.id}" ${done?'disabled':''}>Check</button></div>`;
  return `<div class="exr${done?' done':''}"><h3>Task ${i+1}${done?' <span class="tag ok">solved</span>':''}</h3><div>${t.q}</div>${inp}${m?`<div class="msg ${m.ok?'ok':'no'}">${esc(m.t)}</div>`:''}${done&&!m?`<div class="why">${esc(t.why)}</div>`:''}${t.hint?`<div style="margin-top:6px"><button data-h="${t.id}">${hint[t.id]?'Hide hint':'Show a hint'}</button></div>${hint[t.id]?`<div class="msg info">${esc(t.hint)}</div>`:''}`:''}</div>`}
 function render(){const y=window.scrollY;const s=CY.state();const n=CY.labCount(s,id);const keep={};document.querySelectorAll('input[id^=in_]').forEach(i=>keep[i.id]=i.value);
  root.innerHTML=`<section class="hero"><span class="pill">Practice lab · guide ${L.module}</span><h1>${esc(L.title)}</h1>${CY.author("8 tasks")}</section><div class="article wide">${CY.banner(L.title,L.intro,CYMETA[L.module].grad,["Material","Tasks","Hints"],"Lab")}</div><div class="article"><div class="card"><div class="crumbs2"><a href="guides.html">All guides</a> / <a href="module.html?m=${L.module}">Guide ${L.module}</a> / Lab</div>
   <div class="kv"><span>Solved <b>${n} of ${L.tasks.length}</b></span><span>Need <b>${CY.LABMIN}</b> to complete the lab</span></div><div class="bar" role="img" aria-label="Lab progress"><i style="width:${Math.min(100,Math.round(100*n/CY.LABMIN))}%"></i></div>${n>=CY.LABMIN?'<div class="msg ok"><b>Lab complete.</b> You can keep solving the rest for practice.</div>':''}</div>
   ${L.scenario?'<h2 class="sec">The material</h2><div class="card" id="scn">'+L.scenario()+'</div>':''}<h2 class="sec">Tasks</h2>${L.tasks.map((t,i)=>taskHTML(t,s,i)).join('')}<div class="row" style="margin-top:8px"><a class="btn" href="module.html?m=${L.module}">Back to guide ${L.module}</a></div></div>`;
  Object.keys(keep).forEach(k=>{const e=$(k);if(e)e.value=keep[k]});window.scrollTo(0,y);if(L.after)L.after()}
 document.addEventListener('click',e=>{
  const c=e.target.closest('[data-t]');if(c){const [tid,k]=c.dataset.t.split('|');const t=L.tasks.find(x=>x.id===tid);const o=CY.rng(hashStr(id+tid)).shuf(t.choices);const pick=o[+k];const ok=pick===t.answer;
   msg[tid]={ok,pick,t:ok?'Correct. '+t.why:'Not quite. Read the material again, or use the hint, and try another option.'};if(ok)CY.markLab(id,tid);render();return}
  const n=e.target.closest('[data-n]');if(n){const tid=n.dataset.n;const t=L.tasks.find(x=>x.id===tid);const raw=$('in_'+tid).value;const v=num(raw);const ok=Number.isFinite(v)&&Math.abs(v-t.answer)<=(t.tol==null?0.01:t.tol);
   msg[tid]=ok?{ok:true,t:'Correct. '+t.why}:{ok:false,t:String(raw).trim()===''?'Type your answer first.':'Not quite. Work it out again from the material.'};if(ok)CY.markLab(id,tid);render();return}
  const h=e.target.closest('[data-h]');if(h){hint[h.dataset.h]=!hint[h.dataset.h];render()}});
 render();
})();
