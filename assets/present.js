/* Presentation mode: turns one week's lessons into full-screen slides that always fit the screen.
   Two separate controls:
     SLIDES  →  / PageDown = next slide      ←  / PageUp = previous slide      (buttons: ‹ Previous slide · Next slide ›)
     STEPS   Space / Enter / ↓ / click = next small step on this slide (next code line, run the code, next animation
             step, highlight the next point, show the answer)      ↑ / Backspace = one step back
   So a teacher who does not need the line-by-line explanation just presses → and moves on.
   S = list of slides · P = play / pause · + / − = speed · F = full screen · ? = all keys · Esc = exit.
   Route: #present/<week>/<slide>[/<lesson>] */
(function(){
'use strict';
const {$,$$,esc,el,md}=WP.util;
let P=null; // current presentation state

const who=()=>{const I=window.WP_COURSE.instructor;return '<div class="pv-who"><img src="'+I.photo+'" alt="Photo of '+esc(I.name)+'" onerror="this.remove()"><div><b>'+esc(I.name)+'</b><small>Instructor · '+esc(I.lines[0])+'</small></div></div>'};
const head=(icon,kind,where)=>'<div class="pv-head"><span class="pv-badge">'+icon+' '+kind+'</span><span class="pv-kick">'+where+'</span></div>';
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
    const where='Week '+w+' · Lesson '+(i+1)+' of '+d.lessons.length;
    S.push({lesson:i,label:n,frags:pts.length,points:1,make(){const b=el('div','pv-concept');const sw=WP.simpleOf(w,i),ex=WP.exampleOf(w,i);
      b.innerHTML=head('📖','Concept',where)+'<h2>'+esc(L.title)+'</h2>'+
      (sw||ex?'<div class="pv-duo'+(sw&&ex?'':' one')+'">'+(sw?'<div class="simple"><b class="h">💡 In simple words</b>'+md(sw)+'</div>':'')+(ex?'<div class="simple ex"><b class="h">🧪 Simple example</b>'+md(ex)+'</div>':'')+'</div>':'')+
      (L.text?'<p class="pv-lead">'+md(L.text)+'</p>':'')+
      (pts.length?'<ul class="points pv-frags'+(pts.length>3?' two':'')+'">'+pts.map(p=>'<li>'+md(p)+'</li>').join('')+'</ul>':'')+
      (L.table&&!bigTable?tableHTML(L.table):'');return b},
      // every point is visible from the start; a step puts the spotlight on one point at a time
      show(b,f){const ul=$('.pv-frags',b);if(!ul)return;ul.classList.toggle('spot',f>0);$$('li',ul).forEach((x,j)=>x.classList.toggle('on',j===f-1))}});
    // a long list of points + a table do not fit on one screen: give the table its own slide
    if(bigTable)S.push({lesson:i,label:n+' · table',make(){const b=el('div','pv-concept');b.innerHTML=head('📋','Table',where+' · '+esc(L.title))+'<h2>'+esc(L.tableTitle||'At a glance')+'</h2>'+tableHTML(L.table);return b}});
    // 2) one slide per animation (click mode on: → moves it step by step)
    (Array.isArray(L.viz)?L.viz:L.viz?[L.viz]:[]).forEach(v=>S.push({lesson:i,label:n+' · animation',viz:1,make(){const b=el('div','pv-viz');b.innerHTML=head('🎬','Animation',where+' · '+esc(L.title));
      const box=WP.vizBox(Object.assign({},v,{step:true,speed:P?P.speed:1}));b.appendChild(box);const pl=/\bonce\(/.test(String((WP.labs[v.type]||{}).fn));b.appendChild(el('p','pv-hint',pl?'<b>Space</b> (or the <b>Next step</b> button) shows one step at a time · <b>P</b> plays it without stopping · <b>→</b> next slide':'This one is <b>interactive</b>: use its buttons and sliders with the mouse · <b>→</b> next slide'));return b}}));
    // 3) one slide per code example: → explains each line, then runs the code
    (Array.isArray(L.code)?L.code:L.code?[L.code]:[]).forEach(c=>S.push({lesson:i,label:n+' · '+(c.file||'code'),code:1,make(){const b=el('div','pv-code');
      b.innerHTML=head('💻','Code example',where+' · '+esc(L.title))+'<h2>'+esc(c.title||c.file||'Code')+'</h2>'+(c.text?'<p>'+md(c.text)+'</p>':'');
      const lab=WP.codeLab(c);b.appendChild(lab);b._cl=lab.cl;if(P)lab.cl.setSpeed(P.speed);
      b.appendChild(el('p','pv-hint','<b>Space</b> (or the <b>Next line</b> button) explains one line at a time, then runs the code · <b>→</b> skips to the next slide · click a word in the code to see what it means'));return b}}));
    // 4) mistake / tip / task
    if(L.mistake||L.tip||L.task)S.push({lesson:i,label:n+' · remember',frags:L.task&&L.answer?1:0,answer:1,show(b,f){const d=$('details.ans',b);if(d)d.open=f>0},make(){const b=el('div','pv-concept');let h=head('📌','Remember',where+' · '+esc(L.title))+'<h2>Remember</h2>';
      if(L.mistake)h+='<div class="mistake"><div class="w">'+esc(L.mistake.wrong)+'</div><div class="r">'+esc(L.mistake.right)+'</div><div class="why">💡 '+md(L.mistake.why)+'</div></div>';
      if(L.tip)h+='<div class="callout tip"><b class="h">Remember</b>'+md(L.tip)+'</div>';
      if(L.task)h+='<div class="callout task">'+WP.taskHTML(L)+'</div>';b.innerHTML=h;return b}});
  });
  // quiz: one question per slide; → shows the answer, next → moves on
  (d.quiz||[]).forEach((q,qi)=>S.push({lesson:99,label:'Quiz '+(qi+1),quiz:1,make(){const b=el('div','pv-concept pv-q');
    b.innerHTML=head('❓','Quiz','Week '+w+' · question '+(qi+1)+' of '+d.quiz.length)+'<h2>'+md(q[0])+'</h2><div class="pv-opts">'+q[1].map((o,j)=>'<button type="button" data-j="'+j+'"><b>'+String.fromCharCode(65+j)+'</b> '+md(o)+'</button>').join('')+'</div><div class="pv-why"></div>';
    const reveal=j=>{if(b._shown)return;b._shown=true;$$('.pv-opts button',b).forEach((x,k)=>{x.disabled=true;if(k===q[2])x.classList.add('right');else if(k===j)x.classList.add('wrong')});$('.pv-why',b).innerHTML=(j==null?'':j===q[2]?'✅ Correct. ':'❌ Not quite. ')+'Answer: <b>'+String.fromCharCode(65+q[2])+'</b>. '+md(q[3]||'')};
    b.addEventListener('click',e=>{const x=e.target.closest('[data-j]');if(x)reveal(+x.dataset.j)});b._reveal=reveal;return b}}));
  if(d.lab)S.push({lesson:99,label:'Lab task',make(){return el('div','pv-concept',head('🛠','Lab task','Week '+w)+'<h2>'+esc(d.lab.title||'Lab task')+'</h2><ol class="pv-lab">'+d.lab.steps.map(s=>'<li>'+md(s)+'</li>').join('')+'</ol>'+(d.lab.note?'<p class="muted">'+md(d.lab.note)+'</p>':''))}});
  const nx=WP.weeks[w+1]?w+1:WP.weeks[w+2]?w+2:null;
  S.push({lesson:99,label:'End',make(){return el('div','pv-title','<div class="pv-kick">End of Week '+w+'</div><h1>Well done! 🎉</h1><p class="pv-lead">Revise the lessons on the portal, take the week quiz and finish the lab task.</p>'+(nx?'<p>Next: <b>Week '+nx+' — '+esc(WP.weeks[nx].title)+'</b></p>':'')+who())}});
  return S}

function open(w,start,lessonStart){if(!WP.weeks[w])return false;close(true);
  const slides=buildSlides(w);let i=Math.max(0,Math.min(slides.length-1,+start||0));
  if(lessonStart!=null){const k=slides.findIndex(s=>s.lesson===+lessonStart);if(k>=0)i=k}
  const root=el('div','present');root.innerHTML='<div class="pv-stage"><div class="pv-slide"></div></div>'+
   '<div class="pv-bar"><button type="button" data-p="exit" title="Exit the slides (Esc)">✕ Exit</button><button type="button" data-p="list" title="List of all slides (S)">☰ Slides</button>'+
   '<span class="pv-sep"></span><button type="button" data-p="pslide" title="Previous slide (←)">‹ Previous slide</button>'+
   '<button type="button" class="pri" data-p="nslide" title="Next slide (→)">Next slide ›</button>'+
   '<span class="pv-steps"><span class="pv-sep"></span><span class="pv-stl">On this slide:</span><button type="button" data-p="prev" title="One step back (↑)">‹</button>'+
   '<button type="button" class="stp" data-p="next" title="Next step on this slide (Space / Enter / ↓ / click)">Next step ›</button></span>'+
   '<span class="pv-count"></span><div class="pv-prog"><i></i></div><span class="pv-lbl"></span>'+
   '<button type="button" data-p="pause" title="Play / pause (P)">▶ Play</button><label title="Speed (+ / −)">Speed <select data-p="speed"><option value="0.5">0.5×</option><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label>'+
   '<button type="button" data-p="theme" title="Light / dark slides">◐</button><button type="button" data-p="full" title="Full screen (F)">⛶</button><button type="button" data-p="help" title="All keys (?)">?</button></div>';
  document.body.appendChild(root);document.body.classList.add('presenting');
  P={w,slides,i:-1,frag:0,root,speed:P&&P.speed||1};
  $('[data-p=speed]',root).value=String(P.speed);
  root.addEventListener('click',onClick);root.addEventListener('change',e=>{if(e.target.dataset.p==='speed')setSpeed(e.target.value)});
  document.addEventListener('keydown',onKey);
  // swipe on a touch screen: left = next slide, right = previous slide
  let tx=null,ty=0;root.addEventListener('touchstart',e=>{const t=e.target;tx=t.closest('.code,.viz,.out,table,.pv-over,.pv-bar')?null:e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
  root.addEventListener('touchend',e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;tx=null;if(Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy)){if(dx<0)go(P.i+1);else go(P.i-1)}},{passive:true});
  window.addEventListener('resize',P.onResize=()=>fit(true));
  P.timer=setInterval(refresh,300);
  go(i);
  if(!sessionStorage.getItem('wp-pv-hint')){sessionStorage.setItem('wp-pv-hint','1');WP.toast('→ next slide  ·  Space = next line / step  ·  ? shows all keys',5000)}
  return true}

function cur(){return P&&P.slides[P.i]}
function body(){return P&&$('.pv-slide',P.root).firstElementChild}
function ctl(){const v=P&&$('.pv-slide .viz',P.root);return v?WP.anim.ctlOf(v):null}
function go(i){if(!P)return;i=Math.max(0,Math.min(P.slides.length-1,i));const s=P.slides[i];const box=$('.pv-slide',P.root);
  const back=i<P.i;P.i=i;P.frag=0;box.innerHTML='';box.style.zoom='';box.style.maxWidth='';P.z=1;const b=s.make();box.appendChild(b);
  box.classList.remove('in','back');void box.offsetWidth;box.classList.add('in');if(back)box.classList.add('back');box.scrollTop=0;
  if(s.show)s.show(b,P.frag);
  $('.pv-lbl',P.root).textContent=s.label;$('.pv-prog i',P.root).style.width=((i+1)/P.slides.length*100)+'%';
  history.replaceState(null,'','#present/'+P.w+'/'+i);refresh();fit(true);requestAnimationFrame(()=>fit(true));setTimeout(()=>fit(true),350)}
/* screen fit: when a slide is taller than the screen, shrink the whole slide a little (and let it use the full width)
   so the heading, the example and the controls are all visible without scrolling */
function fit(reset){if(!P)return;const box=$('.pv-slide',P.root),st=$('.pv-stage',P.root);if(!box||!st)return;
  if(reset){box.style.zoom='';box.style.maxWidth='';P.z=1}
  for(let n=0;n<4;n++){const avail=st.clientHeight,h=box.getBoundingClientRect().height;if(h<=avail+2||P.z<=0.62)break;
    P.z=Math.max(0.62,P.z*Math.max(0.8,avail/h)-0.01);box.style.zoom=P.z;box.style.maxWidth=Math.round(1280/P.z)+'px'}}
/* the next small step on this slide: [button text, small status], or null when nothing is left to step through */
function plan(){const s=cur(),b=body();if(!s)return null;
  if(s.frags&&P.frag<s.frags)return s.answer?['Show the answer ›','']:[P.frag?'Next point ›':'Point by point ›','point '+P.frag+' of '+s.frags];
  if(b&&b._cl){const c=b._cl;if(c.k<c.count-1)return[c.k<0?'Explain line 1 ›':'Next line ›',c.k<0?c.count+' lines to explain':'line step '+(c.k+1)+' of '+c.count];if(!c.ran)return['▶ Run the code','all lines explained']}
  const c=ctl();if(c&&c.player&&(!c.idle||!c.runs))return c.idle?['▶ Start animation','']:['Next step ›',c.paused?'paused':c.mode==='step'?'step '+c.stepNo:'playing'];
  if(b&&b._reveal&&!b._shown)return['Show the answer ›',''];
  return null}
function hasSteps(){const s=cur(),b=body(),c=ctl();return !!(s&&(s.frags||(b&&(b._cl&&b._cl.count||b._reveal))||(c&&c.player)))}
function refresh(){if(!P)return;const p=plan(),nb=$('[data-p=next]',P.root),grp=$('.pv-steps',P.root),has=hasSteps();
  grp.style.display=has?'':'none';const t=p?p[0]:'✓ Done',sub=p?p[1]:'';if(nb.textContent!==t)nb.textContent=t;nb.disabled=!p;
  const pb0=$('[data-p=prev]',P.root),b0=body();pb0.disabled=!(P.frag>0||(b0&&b0._cl&&b0._cl.k>=0));
  $('[data-p=pslide]',P.root).disabled=P.i===0;const ns=$('[data-p=nslide]',P.root),last=P.i>=P.slides.length-1;ns.disabled=last;const nt=last?'✓ End of week':'Next slide ›';if(ns.textContent!==nt)ns.textContent=nt;
  const cn=$('.pv-count',P.root),ct='Slide '+(P.i+1)+' / '+P.slides.length+(sub?' · '+sub:'');if(cn.textContent!==ct)cn.textContent=ct;
  // the Play button appears only when the slide has something to play
  const pb=$('[data-p=pause]',P.root),c=ctl(),b=body(),cl=b&&b._cl&&b._cl.count?b._cl:null;const can=!!(c&&c.player)||!!cl;pb.style.display=can?'':'none';
  if(can){const pt=c&&c.player?(c.idle?(c.runs?'↺ Play again':'▶ Play'):c.paused?'▶ Resume':c.mode==='step'?'▶ Play':'⏸ Pause'):(cl.playing?'⏸ Pause':'▶ Play lines');if(pb.textContent!==pt)pb.textContent=pt}
  fit(false)}
/* keep the newest explanation on screen (tall code / animation slides) */
function keepVisible(sel){const b=body();setTimeout(()=>{const x=b&&$$(sel,b).filter(e=>e.offsetParent).pop();if(x)x.scrollIntoView({block:'nearest',behavior:'smooth'})},60)}
/* next(): one small step on this slide; when nothing is left it moves to the next slide (so Space alone walks through everything) */
function next(){const s=cur(),b=body();if(!s)return;
  if(s.frags&&P.frag<s.frags){P.frag++;s.show(b,P.frag);keepVisible('.pv-frags li.on');refresh();return}
  if(b&&b._cl){const c=b._cl;if(c.k<c.count-1){c.next();keepVisible('.explain');refresh();return}if(!c.ran){c.run();keepVisible('.cl-body');refresh();return}}
  // animation slide: → starts it in step mode, then moves it one step; when it has finished, → goes to the next slide
  const c=ctl();if(c&&c.player&&(!c.idle||!c.runs)){c.step();keepVisible('.vz-cap');refresh();return}
  if(b&&b._reveal&&!b._shown){b._reveal(null);refresh();return}
  if(P.i<P.slides.length-1)go(P.i+1)}
function prev(){const s=cur(),b=body();if(!s)return;
  if(s.frags&&P.frag>0){P.frag--;s.show(b,P.frag);refresh();return}
  if(b&&b._cl&&b._cl.k>=0){b._cl.prev();keepVisible('.explain');refresh();return}}
/* P / ⏯ = the same everywhere: play or pause what is on the slide (animation, or the line-by-line explanation) */
function playPause(){const c=ctl();if(c&&c.player){c.play();refresh();return}const b=body();if(b&&b._cl&&b._cl.count)b._cl.toggleAuto();refresh()}
/* ☰ Slides: every slide of the week, grouped by lesson — click one to jump there */
function closeOver(){const o=P&&$('.pv-over',P.root);if(o){o.remove();return true}return false}
function over(title,html){closeOver();const o=el('div','pv-over','<div class="pv-panel"><div class="pv-ph"><b>'+title+'</b><button type="button" data-p="closeover">✕ Close</button></div><div class="pv-pb">'+html+'</div></div>');P.root.appendChild(o);const on=$('.on',o);if(on)on.scrollIntoView({block:'center'})}
function list(){const d=WP.weeks[P.w];let h='',last=null;
  P.slides.forEach((s,i)=>{if(s.lesson!==last||s.lesson<0){if(last!==null)h+='</div>';last=s.lesson;
      h+='<div class="pv-grp"><h4>'+(s.lesson<0?'Start':s.lesson===99?'Quiz, lab and end':'Lesson '+(s.lesson+1)+' — '+esc(d.lessons[s.lesson].title))+'</h4>'}
    const kind=s.viz?'🎬 Animation':s.code?'💻 '+esc(s.label.split(' · ').pop()):s.quiz?'❓ '+esc(s.label):s.lesson<0?'🏁 Title':s.lesson===99?esc(s.label):/remember$/.test(s.label)?'📌 Remember':/table$/.test(s.label)?'📋 Table':'📖 Concept';
    h+='<button type="button" data-go="'+i+'"'+(i===P.i?' class="on"':'')+'><small>'+(i+1)+'</small>'+kind+'</button>'});
  over('Week '+P.w+' — all '+P.slides.length+' slides',h+'</div>')}
const KEYS=[['→  PageDown','<b>Next slide</b>'],['←  PageUp','<b>Previous slide</b>'],['Space  Enter  ↓  click','<b>Next step on this slide</b>: explain the next code line, run the code, next animation step, highlight the next point, show the answer. When nothing is left it goes to the next slide.'],['↑  Backspace','One step back'],['S','List of all slides (jump anywhere)'],['P','Play / pause the animation or the line-by-line explanation'],['+  −','Faster / slower'],['F','Full screen'],['Home  End','First / last slide'],['?','This help'],['Esc','Close this box, or exit the slides']];
function help(){over('How to control the slides','<p class="pv-tip"><b>Two controls.</b> The blue button <b>Next slide ›</b> (key <b>→</b>) changes the slide. The green button (key <b>Space</b>) does the next small step on the slide you are on — for example the line-by-line explanation. Skip it whenever you do not need it.</p><table class="pv-keys">'+KEYS.map(k=>'<tr><td>'+k[0].split('  ').map(x=>'<kbd>'+x+'</kbd>').join(' ')+'</td><td>'+k[1]+'</td></tr>').join('')+'</table>')}
function setSpeed(x){P.speed=+x||1;const sel=$('[data-p=speed]',P.root);sel.value=String(P.speed);const c=ctl();if(c)c.setSpeed(P.speed);const b=body();if(b&&b._cl)b._cl.setSpeed(P.speed)}
const SPEEDS=[0.5,0.75,1,1.5,2];
function bump(d){const k=SPEEDS.indexOf(P.speed);setSpeed(SPEEDS[Math.max(0,Math.min(SPEEDS.length-1,(k<0?2:k)+d))]);WP.toast('Speed '+P.speed+'×',900)}
function full(){const r=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else if(r.requestFullscreen)r.requestFullscreen().catch(()=>{})}
function close(silent){if(!P)return;clearInterval(P.timer);window.removeEventListener('resize',P.onResize);document.removeEventListener('keydown',onKey);P.root.remove();document.body.classList.remove('presenting');const w=P.w;P=null;
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});if(!silent)location.hash='#week/'+w}
function onClick(e){const t=e.target;const b=t.closest('[data-p]');
  const g=t.closest('[data-go]');if(g){closeOver();go(+g.dataset.go);return}
  if(b){const k=b.dataset.p;if(k==='exit')close();else if(k==='next')next();else if(k==='prev')prev();else if(k==='full')full();
    else if(k==='nslide')go(P.i+1);else if(k==='pslide')go(P.i-1);else if(k==='list')list();else if(k==='help')help();else if(k==='closeover')closeOver();
    else if(k==='pause')playPause();
    else if(k==='theme')P.root.classList.toggle('light');return}
  // a click on plain slide content moves on; clicks on the code lab, animation, quiz or links act normally
  if(t.classList.contains('pv-over')){closeOver();return}
  if(t.closest('.pv-over,.pv-bar,.codelab,.viz,.pv-opts,a,button,input,select,textarea,label,iframe,table,details'))return;
  if(t.closest('.pv-stage'))next()}
function onKey(e){if(!P)return;const tag=(e.target.tagName||'').toLowerCase();if(['input','textarea','select'].includes(tag))return;
  const k=e.key;
  if(k==='Escape'&&closeOver())return;
  if($('.pv-over',P.root)){if(k==='s'||k==='S'||k==='?'||k==='h'||k==='H')closeOver();return}
  if(k==='ArrowRight'||k==='PageDown'){e.preventDefault();go(P.i+1)}
  else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();go(P.i-1)}
  else if(k===' '||k==='Enter'||k==='ArrowDown'){e.preventDefault();next()}
  else if(k==='ArrowUp'||k==='Backspace'){e.preventDefault();prev()}
  else if(k==='s'||k==='S'||k==='o'||k==='O'){list()}
  else if(k==='?'||k==='h'||k==='H'){help()}
  else if(k==='Home'){go(0)}else if(k==='End'){go(P.slides.length-1)}
  else if(k==='Escape'){if(!document.fullscreenElement)close()}
  else if(k==='f'||k==='F'){full()}
  else if(k==='p'||k==='P'||k==='a'||k==='A'){playPause()}
  else if(k==='+'||k==='='){bump(1)}else if(k==='-'||k==='_'){bump(-1)}}

WP.present={open,close,active:()=>!!P,state:()=>P&&{w:P.w,i:P.i},go:i=>go(i)};
})();
