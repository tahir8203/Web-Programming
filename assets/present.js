/* Presentation mode: turns one week's lessons into full-screen slides.
   One rule: → (or Space / click / the big Next button) always does the NEXT SMALL STEP — show the next point,
   explain the next code line, run the code, move the animation one step — and the button says which one.
   ← = one step back · ↓ / ↑ = jump to the next / previous slide · S = list of slides · P = play / pause
   + / − = speed · F = full screen · ? = all keys · Esc = exit.   Route: #present/<week>/<slide>[/<lesson>] */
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
    S.push({lesson:i,label:n,frags:pts.length,make(){const b=el('div','pv-concept');b.innerHTML='<div class="pv-kick">Lesson '+(i+1)+' of '+d.lessons.length+'</div><h2>'+esc(L.title)+'</h2>'+(WP.simpleOf(w,i)?'<div class="simple"><b class="h">💡 In simple words</b>'+md(WP.simpleOf(w,i))+'</div>':'')+(L.text?'<p class="pv-lead">'+md(L.text)+'</p>':'')+
      (pts.length?'<ul class="points pv-frags">'+pts.map(p=>'<li>'+md(p)+'</li>').join('')+'</ul>':'')+
      (L.table&&!bigTable?tableHTML(L.table):'');return b},
      // reveal points one by one; keep the newest one on screen
      show(b,f){const li=$$('.pv-frags li',b);li.forEach((x,j)=>x.classList.toggle('on',j<f));if(f>0&&li[f-1])li[f-1].scrollIntoView({block:'nearest',behavior:'smooth'})}});
    // a long list of points + a table do not fit on one screen: give the table its own slide
    if(bigTable)S.push({lesson:i,label:n+' · table',make(){const b=el('div','pv-concept');b.innerHTML='<div class="pv-kick">'+esc(L.title)+'</div><h2>'+esc(L.tableTitle||'At a glance')+'</h2>'+tableHTML(L.table);return b}});
    // 2) one slide per animation (click mode on: → moves it step by step)
    (Array.isArray(L.viz)?L.viz:L.viz?[L.viz]:[]).forEach(v=>S.push({lesson:i,label:n+' · animation',viz:1,make(){const b=el('div','pv-viz');b.innerHTML='<div class="pv-kick">'+esc(L.title)+' · animation</div>';
      const box=WP.vizBox(Object.assign({},v,{step:true,speed:P?P.speed:1}));b.appendChild(box);const pl=/\bonce\(/.test(String((WP.labs[v.type]||{}).fn));b.appendChild(el('p','pv-hint',pl?'Press <b>→</b> again and again: each press shows <b>one step</b>. <b>P</b> plays it without stopping.':'This one is <b>interactive</b>: use its buttons and sliders with the mouse. <b>→</b> goes to the next slide.'));return b}}));
    // 3) one slide per code example: → explains each line, then runs the code
    (Array.isArray(L.code)?L.code:L.code?[L.code]:[]).forEach(c=>S.push({lesson:i,label:n+' · '+(c.file||'code'),code:1,make(){const b=el('div','pv-code');
      b.innerHTML='<div class="pv-kick">'+esc(L.title)+'</div><h2>'+esc(c.title||c.file||'Code')+'</h2>'+(c.text?'<p>'+md(c.text)+'</p>':'');
      const lab=WP.codeLab(c);b.appendChild(lab);b._cl=lab.cl;if(P)lab.cl.setSpeed(P.speed);
      b.appendChild(el('p','pv-hint','Press <b>→</b>: each press explains <b>one line</b>; after the last line it <b>runs the code</b>. Click a word in the code to see what it means.'));return b}}));
    // 4) mistake / tip / task
    if(L.mistake||L.tip||L.task)S.push({lesson:i,label:n+' · remember',frags:L.task&&L.answer?1:0,answer:1,show(b,f){const d=$('details.ans',b);if(d)d.open=f>0},make(){const b=el('div','pv-concept');let h='<div class="pv-kick">'+esc(L.title)+'</div><h2>Remember</h2>';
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
   '<div class="pv-bar"><button type="button" data-p="exit" title="Exit the slides (Esc)">✕ Exit</button><button type="button" data-p="list" title="List of all slides (S)">☰ Slides</button>'+
   '<span class="pv-sep"></span><button type="button" data-p="pslide" title="Previous slide (↑)">«</button><button type="button" data-p="prev" title="One step back (←)">‹ Back</button>'+
   '<button type="button" class="pri" data-p="next" title="Next step (→ / Space / click)">Next ›</button><button type="button" data-p="nslide" title="Skip to the next slide (↓)">»</button>'+
   '<span class="pv-count"></span><div class="pv-prog"><i></i></div><span class="pv-lbl"></span>'+
   '<button type="button" data-p="pause" title="Play / pause (P)">▶ Play</button><label title="Speed (+ / −)">Speed <select data-p="speed"><option value="0.5">0.5×</option><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label>'+
   '<button type="button" data-p="theme" title="Light / dark slides">◐</button><button type="button" data-p="full" title="Full screen (F)">⛶</button><button type="button" data-p="help" title="All keys (?)">?</button></div>';
  document.body.appendChild(root);document.body.classList.add('presenting');
  P={w,slides,i:-1,frag:0,root,speed:P&&P.speed||1};
  $('[data-p=speed]',root).value=String(P.speed);
  root.addEventListener('click',onClick);root.addEventListener('change',e=>{if(e.target.dataset.p==='speed')setSpeed(e.target.value)});
  document.addEventListener('keydown',onKey);
  // swipe on a touch screen: left = next step, right = back
  let tx=null,ty=0;root.addEventListener('touchstart',e=>{const t=e.target;tx=t.closest('.code,.viz,.out,table,.pv-over,.pv-bar')?null:e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
  root.addEventListener('touchend',e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;tx=null;if(Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy)){if(dx<0)next();else prev()}},{passive:true});
  P.timer=setInterval(refresh,300);
  go(i);
  if(!sessionStorage.getItem('wp-pv-hint')){sessionStorage.setItem('wp-pv-hint','1');WP.toast('→ next step  ·  ← back  ·  ? shows all keys',4200)}
  return true}

function cur(){return P&&P.slides[P.i]}
function body(){return P&&$('.pv-slide',P.root).firstElementChild}
function ctl(){const v=P&&$('.pv-slide .viz',P.root);return v?WP.anim.ctlOf(v):null}
function go(i){if(!P)return;i=Math.max(0,Math.min(P.slides.length-1,i));const s=P.slides[i];const box=$('.pv-slide',P.root);
  const back=i<P.i;P.i=i;P.frag=back&&s.frags?s.frags:0;box.innerHTML='';const b=s.make();box.appendChild(b);
  box.classList.remove('in','back');void box.offsetWidth;box.classList.add('in');if(back)box.classList.add('back');box.scrollTop=0;
  if(s.show)s.show(b,P.frag);
  $('.pv-lbl',P.root).textContent=s.label;$('.pv-prog i',P.root).style.width=((i+1)/P.slides.length*100)+'%';
  history.replaceState(null,'','#present/'+P.w+'/'+i);refresh()}
/* what will → do right now?  [button text, small status] — shown on the Next button so nobody has to guess */
function plan(){const s=cur(),b=body();if(!s)return['Next ›',''];
  if(s.frags&&P.frag<s.frags)return[s.answer?'Show the answer ›':P.frag?'Next point ›':'Show first point ›',s.answer?'':'point '+P.frag+' of '+s.frags];
  if(b&&b._cl){const c=b._cl;if(c.k<c.count-1)return[c.k<0?'Explain line by line ›':'Next line ›',c.k<0?c.count+' steps':'step '+(c.k+1)+' of '+c.count];if(!c.ran)return['▶ Run the code','all lines explained']}
  const c=ctl();if(c&&c.player&&(!c.idle||!c.runs))return c.idle?['▶ Start the animation','']:c.paused?['Next step ›','paused']:c.mode==='step'?['Next step ›','step '+c.stepNo]:['Next step ›','playing'];
  if(b&&b._reveal&&!b._shown)return['Show the answer ›',''];
  return P.i<P.slides.length-1?['Next slide ›',s.frags?'all points shown':c&&c.player?'animation finished':b&&b._cl?'code has run':'']:['✓ End of week',''];}
function refresh(){if(!P)return;const[t,sub]=plan();const nb=$('[data-p=next]',P.root);if(nb.textContent!==t)nb.textContent=t;
  const cn=$('.pv-count',P.root),ct='Slide '+(P.i+1)+' / '+P.slides.length+(sub?' · '+sub:'');if(cn.textContent!==ct)cn.textContent=ct;
  // the Play button appears only when the slide has something to play
  const pb=$('[data-p=pause]',P.root),c=ctl(),b=body(),cl=b&&b._cl&&b._cl.count?b._cl:null;const can=!!(c&&c.player)||!!cl;pb.style.display=can?'':'none';
  if(can){const pt=c&&c.player?(c.idle?(c.runs?'↺ Play again':'▶ Play'):c.paused?'▶ Resume':c.mode==='step'?'▶ Play':'⏸ Pause'):(cl.playing?'⏸ Pause':'▶ Play lines');if(pb.textContent!==pt)pb.textContent=pt}}
/* keep the newest explanation on screen (tall code / animation slides) */
function keepVisible(sel){const b=body();setTimeout(()=>{const x=b&&$$(sel,b).filter(e=>e.offsetParent).pop();if(x)x.scrollIntoView({block:'nearest',behavior:'smooth'})},60)}
function next(){const s=cur(),b=body();if(!s)return;
  if(s.frags&&P.frag<s.frags){P.frag++;s.show(b,P.frag);refresh();return}
  if(b&&b._cl){const c=b._cl;if(c.k<c.count-1){c.next();keepVisible('.explain');refresh();return}if(!c.ran){c.run();keepVisible('.cl-body');refresh();return}}
  // animation slide: → starts it in step mode, then moves it one step; when it has finished, → goes to the next slide
  const c=ctl();if(c&&c.player&&(!c.idle||!c.runs)){c.step();keepVisible('.vz-cap');refresh();return}
  if(b&&b._reveal&&!b._shown){b._reveal(null);refresh();return}
  if(P.i<P.slides.length-1)go(P.i+1)}
function prev(){const s=cur(),b=body();if(!s)return;
  if(s.frags&&P.frag>0){P.frag--;s.show(b,P.frag);refresh();return}
  if(b&&b._cl&&b._cl.k>=0){b._cl.prev();keepVisible('.explain');refresh();return}
  go(P.i-1)}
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
const KEYS=[['→  Space  click','Next small step: next point, next code line, run the code, next animation step'],['←','One step back'],['↓  PageDown','Skip to the next slide'],['↑  PageUp','Go to the previous slide'],['S','List of all slides (jump anywhere)'],['P','Play / pause the animation or the line-by-line explanation'],['+  −','Faster / slower'],['F','Full screen'],['Home  End','First / last slide'],['?','This help'],['Esc','Close this box, or exit the slides']];
function help(){over('How to control the slides','<p class="pv-tip">You only need one key: keep pressing <b>→</b>. The blue button at the bottom always says what the next press will do.</p><table class="pv-keys">'+KEYS.map(k=>'<tr><td>'+k[0].split('  ').map(x=>'<kbd>'+x+'</kbd>').join(' ')+'</td><td>'+k[1]+'</td></tr>').join('')+'</table>')}
function setSpeed(x){P.speed=+x||1;const sel=$('[data-p=speed]',P.root);sel.value=String(P.speed);const c=ctl();if(c)c.setSpeed(P.speed);const b=body();if(b&&b._cl)b._cl.setSpeed(P.speed)}
const SPEEDS=[0.5,0.75,1,1.5,2];
function bump(d){const k=SPEEDS.indexOf(P.speed);setSpeed(SPEEDS[Math.max(0,Math.min(SPEEDS.length-1,(k<0?2:k)+d))]);WP.toast('Speed '+P.speed+'×',900)}
function full(){const r=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else if(r.requestFullscreen)r.requestFullscreen().catch(()=>{})}
function close(silent){if(!P)return;clearInterval(P.timer);document.removeEventListener('keydown',onKey);P.root.remove();document.body.classList.remove('presenting');const w=P.w;P=null;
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
  if(k==='ArrowRight'||k===' '||k==='Enter'){e.preventDefault();next()}
  else if(k==='ArrowLeft'||k==='Backspace'){e.preventDefault();prev()}
  else if(k==='ArrowDown'||k==='PageDown'){e.preventDefault();go(P.i+1)}
  else if(k==='ArrowUp'||k==='PageUp'){e.preventDefault();go(P.i-1)}
  else if(k==='s'||k==='S'||k==='o'||k==='O'){list()}
  else if(k==='?'||k==='h'||k==='H'){help()}
  else if(k==='Home'){go(0)}else if(k==='End'){go(P.slides.length-1)}
  else if(k==='Escape'){if(!document.fullscreenElement)close()}
  else if(k==='f'||k==='F'){full()}
  else if(k==='p'||k==='P'||k==='a'||k==='A'){playPause()}
  else if(k==='+'||k==='='){bump(1)}else if(k==='-'||k==='_'){bump(-1)}}

WP.present={open,close,active:()=>!!P,state:()=>P&&{w:P.w,i:P.i},go:i=>go(i)};
})();
