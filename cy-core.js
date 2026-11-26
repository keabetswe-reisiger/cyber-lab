/* cy-core.js: shared helpers and saved progress for the Cybersecurity Lab.
   Everything is kept under ONE localStorage key, 'cy-v1' (always in try/catch; falls back to memory if storage is blocked).
   Shape: { les:{lessonId:{done,best}}, ex:{exerciseId:true}, labs:{lab:{taskId:true}}, chk:{m1:{best,tries:[{ts,ok,n,pct}]}}, mock:[{ts,ok,total,pct,by}] } */
(function(){
 const KEY='cy-v1',LABMIN=5;let mem=null;
 const rd=()=>{if(mem)return mem;try{const v=JSON.parse(localStorage.getItem(KEY));return v&&typeof v==='object'?v:{}}catch(e){return {}}};
 const norm=s=>{s.les=s.les||{};s.ex=s.ex||{};s.labs=s.labs||{};s.chk=s.chk||{};s.mock=s.mock||[];return s};
 const CY=window.CY={
  LABMIN,
  esc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))},
  $(id){return document.getElementById(id)},
  rng(seed){let a=seed>>>0||1;const r=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};r.int=(x,y)=>x+Math.floor(r()*(y-x+1));r.shuf=x=>{x=x.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};return r},
  state(){return norm(rd())},
  save(s){norm(s);try{localStorage.setItem(KEY,JSON.stringify(s));mem=null;return true}catch(e){mem=s;return false}},
  markLab(lab,task){const s=CY.state();s.labs[lab]=s.labs[lab]||{};s.labs[lab][task]=true;CY.save(s)},
  labCount(s,lab){return Object.keys((s.labs||{})[lab]||{}).length},
  labDone(s,lab){return CY.labCount(s,lab)>=LABMIN},
  /* progress of one module = lessons done + exercises right + lab done + checkpoint passed (80%) */
  moduleProgress(m,s){s=s||CY.state();const les=m.lessons.filter(id=>(s.les[id]||{}).done).length;
   const exIds=Array.from({length:m.ex||0},(_,k)=>'m'+m.id+'e'+(k+1));const ex=exIds.filter(id=>s.ex[id]).length;
   const lab=m.lab?(CY.labDone(s,m.lab)?1:0):0;const c=(s.chk['m'+m.id]||{});const chk=(c.best||0)>=80?1:0;
   const need=m.lessons.length+exIds.length+(m.lab?1:0)+1;
   return{les,lesN:m.lessons.length,ex,exN:exIds.length,lab,labN:m.lab?1:0,chk,chkN:1,have:les+ex+lab+chk,need}}
 };

 CY.author=(extra)=>`<div class="author"><span class="av">CL</span><div><b>Cybersecurity Lab</b><span class="d">Updated November 26, 2026${extra?' · '+CY.esc(extra):''}</span></div></div>`;
 CY.banner=(head,sub,grad,items,cta)=>`<div class="feature" style="background:linear-gradient(135deg,${grad[0]},${grad[1]})"><div class="mock"><span class="mk">CyberLab</span>${(items||['Lessons','Lab','Checkpoint']).map(x=>'<span>'+CY.esc(x)+'</span>').join('')}<span class="ghost">${CY.esc(cta||'Start')}</span></div><b>${CY.esc(head)}</b><span class="sub">${CY.esc(sub||'')}</span></div>`;
 document.addEventListener('DOMContentLoaded',()=>{if(document.querySelector('.float'))return;const f=document.createElement('div');f.className='float';f.innerHTML='<a class="buy" href="exam.html"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2l-2 5v13h16V7l-2-5zM4 7h16M9 11a3 3 0 006 0"/></svg>Take the exam</a><div class="n"><b>96</b>practice questions</div>';document.body.appendChild(f)});
 if('serviceWorker' in navigator&&location.protocol.startsWith('http')){try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}}
})();
