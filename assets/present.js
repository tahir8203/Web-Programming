/* Presentation mode: turns one week's lessons into full-screen slides.
   → / Space / PageDown / click = next step (reveal next point, explain next code line, run the code,
   move an animation one step in click mode), ← = back, P = pause/resume animation, + / − = speed,
   A = auto-explain code, F = full screen, Esc = exit.  Route: #present/<week>/<slide>[/<lesson>] */
(function(){
'use strict';
const {$,$$,esc,el,md}=WP.util;
let P=null; // current presentation state

const who=()=>{const I=window.WP_COURSE.instructor;return '<div class="pv-who"><img src="'+I.photo+'" alt="Photo of '+esc(I.name)+'" onerror="this.remove()"><div><b>'+esc(I.name)+'</b><small>Instructor · '+esc(I.lines[0])+'</small></div></div>'};
const tableHTML=t=>'<div class="card" style="padding:0;overflow:auto"><table class="t"><tr>'+t.head.map(x=>'<th>'+md(x)+'</th>').join('')+'</tr>'+t.rows.map(r=>'<tr>'+r.map(x=>'<td>'+md(x)+'</td>').join('')+'</tr>').join('')+'</table></div>';
function buildSlides(w){const d=WP.weeks[w],cal=window.WP_COURSE.calendar.find(x=>x.w==w)||{s:[]},S=[];
  S.push({lesson:-1,label:'Week '+w,make(){return el('div','pv-title','<div class="pv-kick">Week '+w+' · '+esc(window.WP_COURSE.code)+' Web Programming</div><h1>'+esc(d.title)+'</h1>'+
    (d.intro?'<p class="pv-lead">'+md(d.intro)+'</p>':'')+
    '<div class="pv-cols"><div><h3>Today (course outline)</h3><ul>'+cal.s.filter(Boolean).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+(cal.act?'<p><span class="pill">'+esc(cal.act)+'</span></p>':'')+'</div>'+
    (d.goals?'<div><h3>By the end you can</h3><ul>'+d.goals.map(g=>'<li>'+md(g)+'</li>').join('')+'</ul></div>':'')+'</div>'+
    '<div class="pv-lessons">'+d.lessons.map((l,i)=>'<span>'+(i+1)+'. '+esc(l.title)+'</span>').join('')+'</div>'+who())}});
  d.lessons.forEach((L,i)=>{const n=(i+1)+'. '+L.title;
    // 1) concept slide: points appear one per click
    const pts=L.points||[];const bigTable=!!L.table&&pts.length>5;
    S.push({lesson:i,label:n,frags:pts.length,make(){const b=el('div','pv-concept');b.innerHTML='<div class="pv-kick">Lesson '+(i+1)+' of '+d.lessons.length+'</div><h2>'+esc(L.title)+'</h2>'+(L.text?'<p class="pv-lead">'+md(L.text)+'</p>':'')+
      (pts.length?'<ul class="points pv-frags">'+pts.map(p=>'<li>'+md(p)+'</li>').join('')+'</ul>':'')+
      (L.table&&!bigTable?tableHTML(L.table):'');return b},
      // reveal points one by one; keep the newest one on screen
      show(b,f){const li=$$('.pv-frags li',b);li.forEach((x,j)=>x.classList.toggle('on',j<f));if(f>0&&li[f-1])li[f-1].scrollIntoView({block:'nearest',behavior:'smooth'})}});
    // a long list of points + a table do not fit on one screen: give the table its own slide
    if(bigTable)S.push({lesson:i,label:n+' · table',make(){const b=el('div','pv-concept');b.innerHTML='<div class="pv-kick">'+esc(L.title)+'</div><h2>'+esc(L.tableTitle||'At a glance')+'</h2>'+tableHTML(L.table);return b}});
    // 2) one slide per animation (click mode on: → moves it step by step)
    (Array.isArray(L.viz)?L.viz:L.viz?[L.viz]:[]).forEach(v=>S.push({lesson:i,label:n+' · animation',viz:1,make(){const b=el('div','pv-viz');b.innerHTML='<div class="pv-kick">'+esc(L.title)+' · animation</div>';
      const box=WP.vizBox(Object.assign({},v,{step:true,speed:P?P.speed:1}));b.appendChild(box);const pl=/\bonce\(/.test(String((WP.labs[v.type]||{}).fn));b.appendChild(el('p','pv-hint',pl?'<b>→</b> next step (the first → starts it) · <b>P</b> play / pause · <b>+ / −</b> speed · when it has finished, <b>→</b> goes to the next slide':'Interactive: use the controls with the mouse · <b>→</b> next slide'));return b}}));
    // 3) one slide per code example: → explains each line, then runs the code
    (Array.isArray(L.code)?L.code:L.code?[L.code]:[]).forEach(c=>S.push({lesson:i,label:n+' · '+(c.file||'code'),code:1,make(){const b=el('div','pv-code');
      b.innerHTML='<div class="pv-kick">'+esc(L.title)+'</div><h2>'+esc(c.title||c.file||'Code')+'</h2>'+(c.text?'<p>'+md(c.text)+'</p>':'');
      const lab=WP.codeLab(c);b.appendChild(lab);b._cl=lab.cl;if(P)lab.cl.setSpeed(P.speed);
      b.appendChild(el('p','pv-hint','<b>→</b> next line · after the last line, <b>→</b> runs the code · <b>P</b> play / pause the explanation · <b>+ / −</b> speed'));return b}}));
    // 4) mistake / tip / task
    if(L.mistake||L.tip||L.task)S.push({lesson:i,label:n+' · remember',frags:L.task&&L.answer?1:0,show(b,f){const d=$('details.ans',b);if(d)d.open=f>0},make(){const b=el('div','pv-concept');let h='<div class="pv-kick">'+esc(L.title)+'</div><h2>Remember</h2>';
      if(L.mistake)h+='<div class="mistake"><div class="w">'+esc(L.mistake.wrong)+'</div><div class="r">'+esc(L.mistake.right)+'</div><div class="why">💡 '+md(L.mistake.why)+'</div></div>';
      if(L.tip)h+='<div class="callout tip"><b class="h">Remember</b>'+md(L.tip)+'</div>';
      if(L.task)h+='<div class="callout task">'+WP.taskHTML(L)+'</div>';b.innerHTML=h;return b}});
  });
  // quiz: one question per slide; → shows the answer, next → moves on
  (d.quiz||[]).forEach((q,qi)=>S.push({lesson:99,label:'Quiz '+(qi+1),quiz:1,make(){const b=el('div','pv-concept pv-q');
    b.innerHTML='<div class="pv-kick">Week '+w+' quiz · question '+(qi+1)+' of '+d.quiz.length+'</div><h2>'+md(q[0])+'</h2><div class="pv-opts">'+q[1].map((o,j)=>'<button type="button" data-j="'+j+'"><b>'+String.fromCharCode(65+j)+'</b> '+md(o)+'</button>').join('')+'</div><div class="pv-why"></div>';
    const reveal=j=>{if(b._shown)return;b._shown=true;$$('.pv-opts button',b).forEach((x,k)=>{x.disabled=true;if(k===q[2])x.classList.add('right');else if(k===j)x.classList.add('wrong')});$('.pv-why',b).innerHTML=(j==null?'':j===q[2]?'✅ Correct. ':'❌ Not quite. ')+'Answer: <b>'+String.fromCharCode(65+q[2])+'</b>. '+md(q[3]||'')};
    b.addEventListener('click',e=>{const x=e.target.closest('[data-j]');if(x)reveal(+x.dataset.j)});b._reveal=reveal;return b}}));
  if(d.lab)S.push({lesson:99,label:'Lab task',make(){return el('div','pv-concept','<div class="pv-kick">Week '+w+'</div><h2>🛠 '+esc(d.lab.title||'Lab task')+'</h2><ol class="pv-lab">'+d.lab.steps.map(s=>'<li>'+md(s)+'</li>').join('')+'</ol>'+(d.lab.note?'<p class="muted">'+md(d.lab.note)+'</p>':''))}});
  const nx=WP.weeks[w+1]?w+1:WP.weeks[w+2]?w+2:null;
  S.push({lesson:99,label:'End',make(){return el('div','pv-title','<div class="pv-kick">End of Week '+w+'</div><h1>Well done! 🎉</h1><p class="pv-lead">Revise the lessons on the portal, take the week quiz and finish the lab task.</p>'+(nx?'<p>Next: <b>Week '+nx+' — '+esc(WP.weeks[nx].title)+'</b></p>':'')+who())}});
  return S}

function open(w,start,lessonStart){if(!WP.weeks[w])return false;close(true);
  const slides=buildSlides(w);let i=Math.max(0,Math.min(slides.length-1,+start||0));
  if(lessonStart!=null){const k=slides.findIndex(s=>s.lesson===+lessonStart);if(k>=0)i=k}
  const root=el('div','present');root.innerHTML='<div class="pv-stage"><div class="pv-slide"></div></div>'+
   '<div class="pv-bar"><button type="button" data-p="exit" title="Exit (Esc)">✕</button><button type="button" data-p="prev" title="Back (←)">‹</button><span class="pv-count"></span><button type="button" class="pri" data-p="next" title="Next (→ / Space / click)">Next ›</button>'+
   '<div class="pv-prog"><i></i></div><span class="pv-lbl"></span>'+
   '<button type="button" data-p="pause" title="Play / pause (P)">⏯</button><label title="Speed (+ / −)">Speed <select data-p="speed"><option value="0.5">0.5×</option><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label>'+
   '<button type="button" data-p="theme" title="Light / dark slides">◐</button><button type="button" data-p="full" title="Full screen (F)">⛶</button></div>';
  document.body.appendChild(root);document.body.classList.add('presenting');
  P={w,slides,i:-1,frag:0,root,speed:P&&P.speed||1};
  $('[data-p=speed]',root).value=String(P.speed);
  root.addEventListener('click',onClick);root.addEventListener('change',e=>{if(e.target.dataset.p==='speed')setSpeed(e.target.value)});
  document.addEventListener('keydown',onKey);
  go(i);return true}

function cur(){return P&&P.slides[P.i]}
function body(){return P&&$('.pv-slide',P.root).firstElementChild}
function ctl(){const v=P&&$('.pv-slide .viz',P.root);return v?WP.anim.ctlOf(v):null}
function go(i){if(!P)return;i=Math.max(0,Math.min(P.slides.length-1,i));const s=P.slides[i];const box=$('.pv-slide',P.root);
  const back=i<P.i;P.i=i;P.frag=back&&s.frags?s.frags:0;box.innerHTML='';const b=s.make();box.appendChild(b);
  box.classList.remove('in','back');void box.offsetWidth;box.classList.add('in');if(back)box.classList.add('back');box.scrollTop=0;
  if(s.show)s.show(b,P.frag);
  $('.pv-count',P.root).textContent=(i+1)+' / '+P.slides.length;$('.pv-lbl',P.root).textContent=s.label;$('.pv-prog i',P.root).style.width=((i+1)/P.slides.length*100)+'%';
  history.replaceState(null,'','#present/'+P.w+'/'+i)}
function next(){const s=cur(),b=body();if(!s)return;
  if(s.frags&&P.frag<s.frags){P.frag++;s.show(b,P.frag);return}
  if(b&&b._cl){const c=b._cl;if(c.k<c.count-1){c.next();return}if(!c.ran){c.run();return}}
  // animation slide: → starts it in step mode, then moves it one step; when it has finished, → goes to the next slide
  const c=ctl();if(c&&c.player&&(!c.idle||!c.runs)){c.step();return}
  if(b&&b._reveal&&!b._shown){b._reveal(null);return}
  if(P.i<P.slides.length-1)go(P.i+1)}
function prev(){const s=cur(),b=body();if(!s)return;
  if(s.frags&&P.frag>0){P.frag--;s.show(b,P.frag);return}
  if(b&&b._cl&&b._cl.k>=0){b._cl.prev();return}
  go(P.i-1)}
/* P / ⏯ = the same everywhere: play or pause what is on the slide (animation, or the line-by-line explanation) */
function playPause(){const c=ctl();if(c&&c.player){c.play();return}const b=body();if(b&&b._cl&&b._cl.count)b._cl.toggleAuto()}
function setSpeed(x){P.speed=+x||1;const sel=$('[data-p=speed]',P.root);sel.value=String(P.speed);const c=ctl();if(c)c.setSpeed(P.speed);const b=body();if(b&&b._cl)b._cl.setSpeed(P.speed)}
const SPEEDS=[0.5,0.75,1,1.5,2];
function bump(d){const k=SPEEDS.indexOf(P.speed);setSpeed(SPEEDS[Math.max(0,Math.min(SPEEDS.length-1,(k<0?2:k)+d))]);WP.toast('Speed '+P.speed+'×',900)}
function full(){const r=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else if(r.requestFullscreen)r.requestFullscreen().catch(()=>{})}
function close(silent){if(!P)return;document.removeEventListener('keydown',onKey);P.root.remove();document.body.classList.remove('presenting');const w=P.w;P=null;
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});if(!silent)location.hash='#week/'+w}
function onClick(e){const t=e.target;const b=t.closest('[data-p]');
  if(b){const k=b.dataset.p;if(k==='exit')close();else if(k==='next')next();else if(k==='prev')prev();else if(k==='full')full();
    else if(k==='pause')playPause();
    else if(k==='theme')P.root.classList.toggle('light');return}
  // a click on plain slide content moves on; clicks on the code lab, animation, quiz or links act normally
  if(t.closest('.pv-bar,.codelab,.viz,.pv-opts,a,button,input,select,textarea,label,iframe,table,details'))return;
  if(t.closest('.pv-stage'))next()}
function onKey(e){if(!P)return;const tag=(e.target.tagName||'').toLowerCase();if(['input','textarea','select'].includes(tag))return;
  const k=e.key;
  if(k==='ArrowRight'||k===' '||k==='PageDown'||k==='Enter'){e.preventDefault();next()}
  else if(k==='ArrowLeft'||k==='PageUp'||k==='Backspace'){e.preventDefault();prev()}
  else if(k==='Home'){go(0)}else if(k==='End'){go(P.slides.length-1)}
  else if(k==='Escape'){if(!document.fullscreenElement)close()}
  else if(k==='f'||k==='F'){full()}
  else if(k==='p'||k==='P'||k==='a'||k==='A'){playPause()}
  else if(k==='+'||k==='='){bump(1)}else if(k==='-'||k==='_'){bump(-1)}}

WP.present={open,close,active:()=>!!P,state:()=>P&&{w:P.w,i:P.i},go:i=>go(i)};
})();
