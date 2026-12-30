/* Web Programming (CASE-2163) portal engine.
   - Router (#home, #outline, #week/N[/L], #exam/N, #labs[/name], #playground)
   - Lesson renderer with a "code lab": line-by-line explanation, Run, Type & Run animation,
     live browser preview for HTML/CSS/JS (real), and an animated server pipeline for PHP/Python/Angular/SQL
     (those need a server, so the panel shows the output the server sends back).
   - Quiz, progress (localStorage), theme, playground. No build step, no external libraries. */
(function(){
'use strict';
const WP=window.WP=window.WP||{};
WP.weeks=WP.weeks||{};WP.labs=WP.labs||{};
WP.week=(n,d)=>{d.n=n;WP.weeks[n]=d};
WP.lab=(name,meta,fn)=>{WP.labs[name]=Object.assign({name,fn},meta)};

/* ---------- helpers ---------- */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function md(s){return esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
WP.util={$,$$,esc,el,md,sleep};
function toast(msg,ms=2200){const t=el('div','toast',msg);document.body.appendChild(t);setTimeout(()=>t.remove(),ms)}
WP.toast=toast;
function confetti(){const c=el('div','confetti');const cols=['#2563eb','#06b6d4','#10b981','#f59e0b','#8b5cf6','#ef4444'];
  for(let i=0;i<70;i++){const p=el('i');p.style.left=Math.random()*100+'%';p.style.background=cols[i%cols.length];p.style.animationDelay=Math.random()*.5+'s';p.style.transform='rotate('+Math.random()*360+'deg)';c.appendChild(p)}
  document.body.appendChild(c);setTimeout(()=>c.remove(),2600)}

/* ---------- progress ---------- */
const KEY='wp-progress-v1';
let P;try{P=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){P={}}
P.done=P.done||{};P.quiz=P.quiz||{};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
const lessonDone=(w,i)=>!!P.done[w+':'+i];
function weekStats(w){const d=WP.weeks[w];if(!d)return{done:0,total:0};const t=d.lessons.length;let n=0;for(let i=0;i<t;i++)if(lessonDone(w,i))n++;return{done:n,total:t}}
function allStats(){let d=0,t=0;Object.keys(WP.weeks).forEach(w=>{const s=weekStats(w);d+=s.done;t+=s.total});return{done:d,total:t}}

/* ---------- syntax highlighting (per line) ---------- */
const KW={
  js:'const|let|var|function|return|if|else|for|while|do|new|true|false|null|undefined|class|this|async|await|import|export|from|of|in|typeof|switch|case|break|default|try|catch|throw|extends',
  php:'echo|print|if|else|elseif|foreach|for|while|as|function|return|true|false|null|new|class|public|private|protected|extends|require|require_once|include|isset|empty|exit|die|array|static|try|catch|throw|interface|implements|use|namespace|const|fn|TRUE|FALSE|NULL',
  py:'def|return|if|elif|else|for|while|in|import|from|as|class|True|False|None|and|or|not|with|try|except|pass|lambda|is|global',
  sql:'SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|PRIMARY|KEY|INT|VARCHAR|AUTO_INCREMENT|NOT|NULL|AND|OR|ORDER|BY|DATABASE|USE|LIMIT|DESC|ASC|TEXT|UNIQUE|DEFAULT|IF|EXISTS|DROP',
};
KW.ts=KW.js+'|interface|implements|constructor|private|public|readonly|string|number|boolean|any|void';
const kwRe=(w,f='g')=>new RegExp('\\b(?:'+w+')\\b',f);
const R={
  com2:/\/\/.*$/g, comB:/\/\*.*?(\*\/|$)/g,
  str:/`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,
  num:/\b\d+(?:\.\d+)?\b/g, fn:/[A-Za-z_$][\w$]*(?=\s*\()/g,
  rx:/\/(?![*\/\s])(?:\\.|\[[^\]]*\]|[^\/\\\n])+\/[gimsuy]*(?=\s*[.;,)]|\s*$)/g,
  tag:/<!DOCTYPE[^>]*>|<\/?[A-Za-z][\w:.-]*|\/?>/g, attr:/[\w:@*.\[\]()#-]+(?==\s*["'{])/g, hcom:/<!--.*?(-->|$)/g
};
const RULES={
  html:[['c',R.hcom],['tg',R.tag],['s',/"[^"]*"|'[^']*'/g],['at',R.attr]],
  css:[['c',R.comB],['s',/"[^"]*"|'[^']*'/g],['at',/@[\w-]+/g],['n',/#[0-9a-fA-F]{3,8}\b|-?\b\d+(?:\.\d+)?(?:px|em|rem|%|vh|vw|s|ms|deg|fr)?/g],['f',/[a-z-]+(?=\s*:(?!:)[^{]*$)/g],['k',/::?[a-z-]+(?=[\w\s.,#:()-]*\{)/g],['tg',/[.#][A-Za-z][\w-]*/g]],
  js:[['c',R.com2],['c',R.comB],['s',R.str],['s',R.rx],['k',kwRe(KW.js)],['n',R.num],['f',R.fn]],
  php:[['c',R.com2],['c',R.comB],['tg',/<\?php|\?>/g],['s',R.str],['v',/\$\w+/g],['tg',R.tag],['k',kwRe(KW.php)],['n',R.num],['f',R.fn],['at',/[\w-]+(?==["'])/g]],
  py:[['c',/#.*$/g],['s',/"""|'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g],['at',/@[\w.]+/g],['k',kwRe(KW.py)],['n',R.num],['f',R.fn]],
  sql:[['c',/--.*$/g],['s',/'(?:[^'\\]|\\.)*'|"[^"]*"/g],['k',kwRe(KW.sql,'gi')],['n',R.num],['f',R.fn]],
  ts:[['c',R.com2],['c',R.comB],['s',R.str],['at',/@\w+/g],['k',kwRe(KW.ts)],['n',R.num],['f',R.fn]],
  bash:[['c',/#.*$/g],['s',R.str],['k',/^\s*(?:git|cd|mkdir|npm|npx|ng|pip|python|php|mysql|ls)\b/g],['at',/\s--?[\w-]+/g]],
};
RULES.xml=RULES.html;RULES.json=RULES.js;
RULES.http=[['k',/^(?:GET|POST|PUT|DELETE|HEAD)\b|HTTP\/\d\.\d/g],['at',/^[\w-]+(?=:)/g],['n',/\b\d{3}\b/g],['tg',R.tag],['s',/"[^"]*"/g]];
function tok(line,rs){let out='',i=0;
  while(i<line.length){let best=null,bc='';
    for(const [c,re] of rs){re.lastIndex=i;const m=re.exec(line);if(m&&m[0].length&&(!best||m.index<best.index)){best=m;bc=c}}
    if(!best){out+=esc(line.slice(i));break}
    out+=esc(line.slice(i,best.index))+'<span class="'+bc+'">'+esc(best[0])+'</span>';i=best.index+best[0].length}
  return out}
/* highlights all lines; HTML files switch to JS / CSS rules inside <script> / <style> blocks */
function hlLines(lines,lang){let mode=null;return lines.map(l=>{
  if(lang!=='html')return tok(l,RULES[lang]||RULES.js);
  if(mode){if(/<\/(script|style)>/i.test(l)){mode=null;return tok(l,RULES.html)}return tok(l,RULES[mode])}
  const o=/<(script|style)\b[^>]*>/i.exec(l);
  if(o&&!/<\/(script|style)>/i.test(l)&&!/\bsrc=/.test(l))mode=o[1].toLowerCase()==='style'?'css':'js';
  return tok(l,RULES.html)})}
WP.hl=hlLines;

/* ---------- iframe preview helper ---------- */
let FRAME_ID=0;const FRAMES={};
window.addEventListener('message',e=>{const d=e.data;if(d&&d.wp&&FRAMES[d.id])FRAMES[d.id](d)});
function helper(id){return '<script>(function(){var ID="'+id+'";function S(t,d){try{parent.postMessage({wp:1,id:ID,t:t,d:d},"*")}catch(e){}}'+
 'function F(v){if(typeof v==="string")return v;try{return JSON.stringify(v)}catch(e){return String(v)}}'+
 '["log","info","warn","error"].forEach(function(k){var o=console[k];console[k]=function(){S("log",{k:k,s:[].map.call(arguments,F).join(" ")});try{o.apply(console,arguments)}catch(e){}}});'+
 'window.onerror=function(m,s,l){S("log",{k:"error",s:m+(l?" (line "+l+")":"")})};'+
 'window.alert=function(m){S("alert",String(m))};window.confirm=function(m){S("alert",String(m));return true};'+
 'document.addEventListener("submit",function(e){var f=e.target;if(e.defaultPrevented){S("blocked",{});return}e.preventDefault();var d=[];new FormData(f).forEach(function(v,k){d.push([k,String(v)])});S("submit",{method:(f.getAttribute("method")||"GET").toUpperCase(),action:f.getAttribute("action")||"",data:d})});'+
 'document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;var h=a.getAttribute("href");if(h.charAt(0)==="#")return;e.preventDefault();S("nav",h)});'+
 '})();<\/script>'}
function withHelper(id,html){const m=/^\s*<!DOCTYPE[^>]*>/i.exec(html);return m?m[0]+helper(id)+html.slice(m[0].length):helper(id)+html}
const BLANK=msg=>'<body style="font-family:Segoe UI,Arial;color:#94a3b8;display:grid;place-items:center;height:90vh;margin:0;text-align:center;font-size:14px"><div>'+msg+'</div></body>';

/* ---------- code lab ---------- */
const DEF_NOTE={
  php:'PHP runs on the server (XAMPP: Apache + PHP). This panel shows what the server sends back to the browser.',
  py:'Python runs on your computer (or a server). This panel shows the terminal output.',
  sql:'SQL runs inside MySQL (phpMyAdmin in XAMPP). This panel shows the result.',
  ts:'Angular code needs Node.js and the Angular CLI (ng serve). This panel shows what the browser displays.',
  bash:'Type these commands in a terminal (Git Bash / Command Prompt). This panel shows the typical output.',
  xml:'This XML travels between client and server. This panel shows the result.',
  json:'This JSON travels between client and server. This panel shows the result.',
  http:'The browser writes this message for you. This panel shows what the web server answers.'
};
const ENGINE={php:'Apache + PHP',py:'Python',sql:'MySQL',ts:'Angular',http:'Web server',bash:'Terminal',xml:'Web service',json:'REST API',js:'Browser JS'};
const LANGNAME={html:'HTML',css:'CSS',js:'JavaScript',php:'PHP',py:'Python',sql:'SQL',ts:'TypeScript',http:'HTTP',bash:'Terminal',xml:'XML',json:'JSON'};

function codeLab(c){
  const id='cl'+(++FRAME_ID), lang=c.lang||'html';
  const src=String(c.src).replace(/^\n+|\s+$/g,'');
  const mode=c.run||(lang==='html'||lang==='css'?'build':lang==='js'?'js':'server');
  const partial=c.partial!==false&&mode==='build';
  const L=src.split('\n');
  const steps=(c.lines||[]).map(x=>{const r=String(x[0]).split('-').map(Number);return{a:r[0],b:r[1]||r[0],label:String(x[0]),text:x[1],out:typeof x[2]==='string'?x[2]:x[2]&&x[2].out}});
  const hasOut=steps.some(s=>s.out!=null);
  const showFrame=mode==='build'||(mode==='js'&&(lang==='html'||c.html))||(mode==='server'&&(c.html||c.server));
  const showConsole=mode==='js'||(mode==='server'&&(c.output!=null||hasOut));
  const wrap=el('div','codelab');
  const canPg=['html','css','js'].includes(lang);
  wrap.innerHTML=
   '<div class="cl-top"><span class="file"><span class="lang">'+(LANGNAME[lang]||lang)+'</span>'+esc(c.file||'code')+'</span><span class="sp"></span>'+
   '<button class="btn sm pri" data-a="run" title="Run the code">▶ Run</button>'+
   '<button class="btn sm cy" data-a="type" title="Watch the code being typed, then run">⌨ Type &amp; Run</button>'+
   (canPg?'<button class="btn sm" data-a="pg" title="Edit this code yourself">✎ Try it</button>':'')+
   '<label class="cl-spd" title="Speed of Type &amp; Run and Auto explain">Speed <select data-spd><option value="0.5">0.5×</option><option value="0.75">0.75×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label>'+
   '<button class="btn sm" data-a="copy">⧉ Copy</button></div>'+
   '<div class="cl-body"><pre class="code" tabindex="0"></pre><div class="out"></div></div>'+
   (steps.length?'<div class="cl-prog"><i></i></div><div class="explain"><button class="btn sm" data-a="prev" title="Previous line (←)">‹ Back</button><div class="msg"></div><span class="cnt"></span><button class="btn sm" data-a="auto" title="Explain every line automatically">▶ Play all</button><button class="btn sm pri" data-a="next" title="Explain the next line (→)">Next line ›</button></div>'+
   '<details class="linelist" open><summary>📖 Line-by-line explanation ('+steps.length+' steps)</summary><table></table></details>':'');
  const pre=$('.code',wrap), out=$('.out',wrap), msg=$('.msg',wrap), cnt=$('.cnt',wrap);
  const head=el('div','out-head','<span class="dot"></span><span class="lbl"></span>');out.appendChild(head);
  const lbl=$('.lbl',head);
  let spd=1,ran=false;const S=ms=>sleep(ms/spd); // every code-lab animation pause follows the speed setting
  let pipe=null,browser=null,frame=null,addr=null,cons=null,strip=null;
  if(mode==='server'){const p=c.pipe||['📄 '+(c.file||'code'),'⚙ '+(ENGINE[lang]||'Server'),'🌐 Browser'];
    pipe=el('div','pipe','<span class="st">'+p[0]+'</span><span class="ar"></span><span class="st"><span class="gear">'+p[1].slice(0,1)+'</span>'+esc(p[1].slice(1))+'</span><span class="ar"></span><span class="st">'+p[2]+'</span>');out.appendChild(pipe)}
  if(showFrame){browser=el('div','browser','<div class="chrome"><i></i><i></i><i></i><div class="addr"></div></div><iframe title="Output preview" loading="lazy"></iframe>');
    out.appendChild(browser);frame=$('iframe',browser);addr=$('.addr',browser);addr.textContent=c.url||('localhost/'+(lang==='css'||lang==='js'?'index.html':(c.file||'index.html')));}
  if(showConsole){cons=el('div','console'+(mode==='server'?' server':''));out.appendChild(cons)}
  const note=c.note||(mode==='server'?DEF_NOTE[lang]:'');
  if(note)out.appendChild(el('div','note-run','ⓘ '+md(note)));
  /* --- code rendering --- */
  function paint(lines,caretAt){const h=hlLines(lines,lang);pre.innerHTML=h.map((x,i)=>'<span class="ln" data-n="'+(i+1)+'">'+(x||' ')+(caretAt===i?'<span class="caret"></span>':'')+'</span>').join('')}
  paint(L);
  /* --- line list --- */
  if(steps.length){const tb=$('.linelist table',wrap);
    tb.innerHTML=steps.map((s,i)=>'<tr data-i="'+i+'"><td>'+(s.a===s.b?'Line '+s.a:'Lines '+s.label)+'</td><td><span class="src">'+esc(L.slice(s.a-1,s.b).map(x=>x.trim()).join('  ').slice(0,140))+'</span>'+md(s.text)+'</td></tr>').join('');
    tb.addEventListener('click',e=>{const tr=e.target.closest('tr');if(tr){stopAuto();go(+tr.dataset.i);wrap.scrollIntoView({behavior:'smooth',block:'start'})}})}
  /* --- frame / console plumbing --- */
  let prevSigs=null,logs=0;
  function sigs(doc){const r=[];if(!doc||!doc.body)return r;$$('*',doc.body).forEach(e=>{let p=[],n=e;while(n&&n!==doc.body){let i=0,s=n;while((s=s.previousElementSibling))i++;p.unshift(n.tagName+i);n=n.parentElement}r.push([p.join('>'),e])});return r}
  function frameLoaded(highlightNew){let doc;try{doc=frame.contentDocument}catch(e){return}
    if(!doc)return;const st=doc.createElement('style');st.textContent='@keyframes wpPop{0%{opacity:0;transform:scale(.85)}60%{opacity:1;transform:scale(1.04)}100%{transform:none}}[data-wp-new]{animation:wpPop .6s ease;outline:2px dashed #06b6d4;outline-offset:2px;transition:outline-color 1s}[data-wp-new].fade{outline-color:transparent}';(doc.head||doc.documentElement).appendChild(st);
    const now=sigs(doc);
    if(highlightNew&&prevSigs){const old=new Set(prevSigs);const fresh=now.filter(x=>!old.has(x[0])).map(x=>x[1]);fresh.forEach(e=>e.setAttribute('data-wp-new',''));setTimeout(()=>fresh.forEach(e=>e.classList.add('fade')),1200)}
    prevSigs=now.map(x=>x[0])}
  function setFrame(html,highlightNew){if(!frame)return;frame.onload=()=>frameLoaded(highlightNew);frame.srcdoc=withHelper(id,html);browser.classList.remove('flash');void browser.offsetWidth;browser.classList.add('flash')}
  function pageFor(code){ // full HTML document that the browser preview shows
    code=withFiles(code);
    if(lang==='css')return '<!DOCTYPE html><html><head><style>'+code+'</style></head><body>'+(c.html||'')+'</body></html>';
    if(lang==='js')return '<!DOCTYPE html><html><head><style>body{font-family:Segoe UI,Arial;padding:10px}</style></head><body>'+(c.html||'')+'<script>'+code+'<\/script></body></html>';
    return code}
  // files:{'style.css':'…','app.js':'…'} — linked files that the example page loads with <link href> / <script src>
  function withFiles(code){if(!c.files)return code;Object.keys(c.files).forEach(n=>{const f=String(c.files[n]).replace(/<\/script/gi,'<\\/script');const q=n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      code=code.replace(new RegExp('<link[^>]*href=["\']'+q+'["\'][^>]*>','gi'),m=>/stylesheet/i.test(m)?'<style>'+f+'</style>':m)
               .replace(new RegExp('<script[^>]*src=["\']'+q+'["\'][^>]*>\\s*</script>','gi'),()=>'<script>'+f+'<\/script>')});return code}
  function clearConsole(ph){if(!cons)return;logs=0;cons.innerHTML='<span class="ph">'+esc(ph||'Console output appears here…')+'</span>'}
  function addRow(text,k){if(!cons)return;if(!logs)cons.innerHTML='';logs++;const r=el('div','row'+(k&&k!=='log'&&k!=='info'?' '+k:''));r.textContent=text;cons.appendChild(r);cons.scrollTop=cons.scrollHeight;return r}
  async function typeRows(text){if(!cons)return;const lines=String(text).split('\n');for(const l of lines){const r=addRow('');const step=Math.max(1,Math.ceil(l.length/25));for(let i=0;i<=l.length;i+=step){r.textContent=l.slice(0,i);await S(16)}r.textContent=l}}
  function showAlert(m){if(!browser)return toast('alert: '+m);$$('.fakealert',browser).forEach(x=>x.remove());const a=el('div','fakealert','<small>localhost says</small><div>'+esc(m)+'</div><button>OK</button>');$('button',a).onclick=()=>a.remove();browser.appendChild(a)}
  function showStrip(html){if(strip)strip.remove();strip=el('div','reqstrip',html);browser.after(strip)}
  FRAMES[id]=d=>{
    if(d.t==='log')addRow(d.d.s,d.d.k);
    else if(d.t==='alert')showAlert(d.d);
    else if(d.t==='blocked')showStrip('🛑 <b>Form not sent</b> — the JavaScript check returned <code>false</code>, so the browser stayed on this page.');
    else if(d.t==='nav')showStrip('🔗 <b>Link clicked:</b> the browser would now request <code>'+esc(d.d)+'</code>');
    else if(d.t==='submit')onSubmit(d.d)};
  async function onSubmit(r){const q=r.data.map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(v)).join('&');const act=r.action||c.file||'index.html';const get=r.method!=='POST';
    showStrip('<span class="m'+(get?'':' post')+'">'+r.method+'</span><b>Request sent to</b> <code>'+esc(act)+'</code><br>'+(get?'📎 Data is added to the URL: <code>?'+esc(q||'(empty)')+'</code>':'📦 Data travels hidden in the request body: <code>'+esc(q||'(empty)')+'</code> (not in the URL)'));
    addr.textContent=(r.action||!c.url?'localhost/'+act:c.url.replace(/\?.*$/,''))+(get&&q?'?'+q:'');addr.classList.add('flash');setTimeout(()=>addr.classList.remove('flash'),900);
    if(c.server){const data={};r.data.forEach(([k,v])=>{if(k.endsWith('[]')){(data[k.slice(0,-2)]=data[k.slice(0,-2)]||[]).push(v)}else data[k]=v});
      if(pipe)await runPipe();const res=c.server({method:r.method,action:act,data})||{};
      if(res.html!=null){prevSigs=null;setFrame(res.html,false)}
      if(res.text!=null&&cons){clearConsole();await typeRows(res.text)}}
    else{toast('No server in this preview: with XAMPP, '+act+' would receive this data.',3200)}}
  async function runPipe(){const sts=$$('.st',pipe),ars=$$('.ar',pipe);sts.forEach(s=>s.classList.remove('on'));
    sts[0].classList.add('on');await S(350);ars[0].classList.add('on');await S(450);ars[0].classList.remove('on');sts[0].classList.remove('on');
    sts[1].classList.add('on');await S(800);sts[1].classList.remove('on');ars[1].classList.add('on');await S(450);ars[1].classList.remove('on');
    sts[2].classList.add('on');setTimeout(()=>sts[2].classList.remove('on'),900)}
  /* --- run --- */
  let running=false;
  async function run(){if(running)return;running=true;ran=true;stopAuto();head.classList.add('live');
    if(mode==='server'){lbl.textContent='Server output';clearConsole('…');if(frame)setFrame(BLANK('⏳ Waiting for the server…'),false);
      await runPipe();
      if(frame){prevSigs=null;setFrame(c.html||BLANK('Fill the form and submit it.'),false)}
      if(cons){clearConsole();if(c.output!=null)await typeRows(c.output);else cons.innerHTML='<span class="ph">(no text output)</span>'}}
    else{lbl.textContent=mode==='build'?'Browser output':'Browser + console';clearConsole('(no console output yet)');if(strip){strip.remove();strip=null}
      prevSigs=null;setFrame(pageFor(src),false)}
    running=false}
  async function typeRun(){if(running)return;stopAuto();go(-1,true);running=true;const total=src.length;const per=Math.max(1,Math.ceil(total/150));
    for(let i=0;i<=total;i+=per){const part=src.slice(0,i).split('\n');paint(part,part.length-1);pre.scrollTop=pre.scrollHeight;await S(14)}
    paint(L);pre.scrollTop=0;running=false;run()}
  /* --- step through lines --- */
  const START_MSG='👉 Press <b>Next line ›</b> to read this code <b>one line at a time</b>. <span class="tipw">💡 Click any word in the code to see what it means.</span>';
  let k=-1,auto=null;
  async function go(i,silent){k=Math.max(-1,Math.min(steps.length-1,i));const lines=$$('.ln',pre);
    pre.classList.toggle('stepping',k>=0);if(cnt)cnt.textContent=k>=0?'Step '+(k+1)+' of '+steps.length:steps.length+' steps';
    $$('.linelist tr',wrap).forEach((tr,j)=>tr.classList.toggle('on',j===k));
    const pb=$('.cl-prog i',wrap);if(pb)pb.style.width=((k+1)/steps.length*100)+'%';
    if(k<0){lines.forEach(x=>x.classList.remove('on'));if(msg)msg.innerHTML=START_MSG;return}
    const s=steps[k];lines.forEach((x,j)=>x.classList.toggle('on',j+1>=s.a&&j+1<=s.b));
    const first=lines[s.a-1];if(first){const top=first.offsetTop-pre.clientHeight/3;pre.scrollTo({top:Math.max(0,top),behavior:'smooth'})}
    msg.classList.remove('anim');void msg.offsetWidth;msg.classList.add('anim');
    msg.innerHTML='<span class="lnb">'+(s.a===s.b?'Line '+s.a:'Lines '+s.label)+'</span>'+md(s.text)+(k===steps.length-1&&!ran?'<span class="fin">✓ That was the last line. Now press <b>▶ Run</b> to see the result.</span>':'');
    if(silent)return;
    if(partial){lbl.textContent='Output up to line '+s.b;head.classList.add('live');setFrame(pageFor(L.slice(0,s.b).join('\n')),true)}
    else if(mode==='build'&&frame&&!frame.srcdoc){setFrame(pageFor(src),false)}
    if(hasOut&&cons){lbl.textContent='Output, line by line';head.classList.add('live');
      const outs=steps.slice(0,k+1).filter(x=>x.out!=null);clearConsole('(this line prints nothing)');
      const last=s.out!=null?outs.pop():null;outs.forEach(o=>String(o.out).split('\n').forEach(t=>addRow(t)));
      if(last)await typeRows(last.out);else if(!outs.length)clearConsole('(nothing printed yet)')}}
  function stopAuto(){if(auto){clearTimeout(auto);auto=null;const b=$('[data-a=auto]',wrap);if(b)b.textContent='▶ Play all'}}
  function toggleAuto(){if(auto)return stopAuto();const b=$('[data-a=auto]',wrap);b.textContent='⏸ Pause';if(k>=steps.length-1)go(-1,true);go(k+1);const tick=()=>{if(k>=steps.length-1)return stopAuto();go(k+1);auto=setTimeout(tick,3400/spd)};auto=setTimeout(tick,3400/spd)}
  wrap.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
    if(a==='run')run();else if(a==='type')typeRun();else if(a==='next'){stopAuto();go(k+1)}else if(a==='prev'){stopAuto();go(k-1)}else if(a==='auto')toggleAuto();
    else if(a==='copy'){navigator.clipboard&&navigator.clipboard.writeText(src).then(()=>toast('Code copied'),()=>toast('Copy failed'))}
    else if(a==='pg'){const pg={html:'',css:'',js:''};if(lang==='html')pg.html=src;else if(lang==='css'){pg.css=src;pg.html=c.html||''}else{pg.js=src;pg.html=c.html||''}
      sessionStorage.setItem('wp-pg',JSON.stringify(pg));location.hash='#playground'}});
  wrap.addEventListener('change',e=>{if(e.target.matches('[data-spd]'))spd=+e.target.value||1});
  pre.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();stopAuto();go(k+1)}else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();stopAuto();go(k-1)}});
  /* --- word help: click a word in the code to see what it means --- */
  let tipEl=null;const hideTip=()=>{if(tipEl){tipEl.remove();tipEl=null}};
  pre.addEventListener('click',e=>{hideTip();const ln=e.target.closest('.ln');if(!ln||!WP.wordHelp)return;
    let node,off;if(document.caretRangeFromPoint){const r=document.caretRangeFromPoint(e.clientX,e.clientY);if(r){node=r.startContainer;off=r.startOffset}}
    else if(document.caretPositionFromPoint){const r=document.caretPositionFromPoint(e.clientX,e.clientY);if(r){node=r.offsetNode;off=r.offset}}
    if(!node||node.nodeType!==3||!ln.contains(node))return;
    let col=off;const tw=document.createTreeWalker(ln,NodeFilter.SHOW_TEXT);let t;while((t=tw.nextNode())&&t!==node)col+=t.nodeValue.length;
    const n=+ln.dataset.n,line=L[n-1]||'';const sub=lang==='html'?subLang(n):lang;const h=WP.wordHelp(line,col,sub);if(!h)return;
    tipEl=el('div','wordtip','<b>'+esc(h.word)+'</b>'+md(h.text));wrap.appendChild(tipEl);
    const wr=wrap.getBoundingClientRect();tipEl.style.left=Math.max(8,Math.min(wr.width-tipEl.offsetWidth-8,e.clientX-wr.left-20))+'px';tipEl.style.top=(e.clientY-wr.top+16)+'px'});
  document.addEventListener('click',e=>{if(tipEl&&!pre.contains(e.target))hideTip()});
  // inside an HTML file, lines between <style> / <script> tags are CSS / JS
  function subLang(n){let m='html';for(let i=0;i<n-1;i++){const l=L[i];if(/<style\b/i.test(l)&&!/<\/style>/i.test(l))m='css';else if(/<script\b/i.test(l)&&!/<\/script>/i.test(l)&&!/\bsrc=/.test(l))m='js';else if(/<\/(style|script)>/i.test(l))m='html'}return m}
  if(msg)msg.innerHTML=START_MSG;if(cnt)cnt.textContent=steps.length+' steps';
  /* --- initial state --- */
  if(mode==='server'){lbl.textContent='Server output';if(frame)setFrame(BLANK('▶ Press <b>&nbsp;Run&nbsp;</b> to send this file to the server'),false);clearConsole('▶ Press Run to send the code to the server and see its output.')}
  else{lbl.textContent=mode==='build'?'Browser output':'Browser + console';clearConsole('(no console output yet)');
    // render lazily when it scrolls into view
    let shown=false;const show=()=>{if(shown)return;shown=true;io.disconnect();setFrame(pageFor(src),false)};const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting))show()});io.observe(wrap);setTimeout(show,1500)}
  /* control API used by presentation mode */
  wrap.cl={count:steps.length,get k(){return k},get ran(){return ran},get playing(){return !!auto},next(){stopAuto();go(k+1)},prev(){stopAuto();go(k-1)},run,toggleAuto,
    setSpeed(x){spd=+x||1;const sel=$('[data-spd]',wrap);if(sel)sel.value=String(spd)}};
  return wrap}
WP.codeLab=codeLab;
/* everyday-language summary of a lesson: from the lesson itself (simple:'…') or from assets/simple.js */
WP.exampleOf=(w,i)=>{const L=WP.weeks[w]&&WP.weeks[w].lessons[i];return L?(L.example||((WP.EXAMPLES||{})[w]||[])[i]||''):''};
WP.simpleOf=(w,i)=>{const L=WP.weeks[w]&&WP.weeks[w].lessons[i];return L?(L.simple||((WP.SIMPLE||{})[w]||[])[i]||''):''};

/* ---------- animated widgets ---------- */
/* Two kinds of widget:
   - an ANIMATION (its code uses once()/wait): one control bar everywhere — ▶ Play / ⏸ Pause, ⏭ Step, Speed.
     ⏭ Step starts it (or moves it on) one step at a time; ▶ Play lets it run by itself.
   - an INTERACTIVE tool (box model, regex tester…): it reacts at once to its own controls, so it gets no player bar. */
function vizBox(v){const lab=WP.labs[v.type];const box=el('div','viz');
  if(!lab){box.innerHTML='<div class="viz-b">Unknown animation: '+esc(v.type)+'</div>';return box}
  const player=/\bonce\(/.test(String(lab.fn));box.classList.add(player?'player':'interactive');
  box.innerHTML='<div class="viz-h"><span class="tag">'+(player?'Animation':'Interactive')+'</span><span class="vt">'+esc(v.title||lab.title)+'</span><span class="sp"></span>'+
    (player?'<span class="vctl"><button type="button" class="btn sm pri" data-c="play" title="Play / pause (P)">▶ Play</button>'+
    '<button type="button" class="btn sm" data-c="step" title="One step at a time (→ in presentation)">⏭ Step</button>'+
    '<span class="vst" aria-live="polite"></span>'+
    '<label class="spd" title="Animation speed">Speed <select data-c="speed"><option value="0.5">0.5×</option><option value="0.75">0.75×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label></span>'
    :'<span class="vhint">🖐 Try the controls below — it changes instantly</span>')+'</div><div class="viz-b"></div>';
  const c=ctlOf(box);c.player=player;if(v.step)c.mode='step';if(v.speed)c.setSpeed(v.speed);
  try{lab.fn($('.viz-b',box),v)}catch(e){console.error(e);$('.viz-b',box).textContent='Animation failed to load: '+e.message}
  c.ui();return box}
WP.vizBox=vizBox;

/* ---------- animation controller (one per .viz box) ----------
   mode 'auto' = waits are timed; mode 'step' = every pause point waits for ⏭ Step (→ / a click on the stage). */
const CTL=new WeakMap();
function ctlOf(node){const box=node&&node.closest?node.closest('.viz'):null;if(!box)return FREE;let c=CTL.get(box);if(!c){c=makeCtl(box);CTL.set(box,c)}return c}
function makeCtl(box){const c={speed:1,paused:false,mode:'auto',busy:0,runs:0,stepNo:0,player:false,waiters:[],res:[],box,
  get idle(){return c.busy===0},
  ui(){const q=s=>box.querySelector('.vctl [data-c='+s+']');const waiting=c.waiters.length>0;
    box.classList.toggle('waiting',waiting);box.classList.toggle('running',c.busy>0);box.classList.toggle('stepmode',c.mode==='step');
    if(!q('play'))return;
    const pb=q('play');pb.textContent=c.idle?(c.runs?'↺ Play again':'▶ Play'):c.paused?'▶ Resume':c.mode==='step'?'▶ Play':'⏸ Pause';
    pb.classList.toggle('cy',c.paused);q('step').classList.toggle('cy',c.mode==='step'&&!c.idle);q('speed').value=String(c.speed);
    $('.vst',box).textContent=c.idle?(c.runs?'✓ Finished':''):c.paused?'Paused':waiting?'Step '+c.stepNo+' · press ⏭ Step':c.mode==='step'?'Step '+c.stepNo:'Playing…'},
  start(){if(c.story){c.story();c.ui();return}const b=box.querySelector('.viz-b button.pri:not(:disabled)')||box.querySelector('.viz-b button:not(:disabled)');if(b)b.click();c.ui()},
  run(d){c.busy=Math.max(0,c.busy+d);if(d>0&&c.busy===1){c.stepNo=0;c.paused=false}if(d<0&&c.busy===0){c.runs++;c.waiters.splice(0).forEach(r=>r())}c.ui()},
  release(){const w=c.waiters.shift();if(w)w();c.ui();return !!w},
  play(){if(c.paused){c.pause(false);return}
    if(c.idle){c.mode='auto';c.start();return}
    if(c.mode==='step'){c.mode='auto';c.waiters.splice(0).forEach(r=>r());c.ui();return}
    c.pause(true)},
  step(){if(c.idle){c.mode='step';c.start();return}
    const wasAuto=c.mode!=='step';c.mode='step';if(c.paused)c.pause(false);if(wasAuto&&!c.waiters.length){c.wake();c.ui();return}c.release()},
  wake(){(c.intr||[]).slice().forEach(f=>f())},
  setSpeed(x){c.speed=+x||1;box.style.setProperty('--spd',c.speed);c.wake();c.ui()},
  pause(v){c.paused=v==null?!c.paused:v;if(c.paused)c.wake();else c.res.splice(0).forEach(r=>r());c.ui()}};
  box.addEventListener('click',e=>{const b=e.target.closest('.vctl [data-c]');
    if(b){const k=b.dataset.c;if(k==='play')c.play();else if(k==='step')c.step();return}
    // a click on the stage (not on a control) while it waits = the next step
    if(c.waiters.length&&!e.target.closest('button,input,select,textarea,a,label'))c.step()});
  box.addEventListener('change',e=>{if(e.target.dataset.c==='speed')c.setSpeed(e.target.value)});
  return c}
const FREE={speed:1,paused:false,mode:'auto',busy:0,runs:0,waiters:[],res:[],idle:true,run(){},ui(){},step(){},play(){},release(){return false}};
WP.anim={ctlOf,
  /* one pause point of an animation: in step mode it waits for ⏭ Step; otherwise it is a timer that honours speed and pause */
  async wait(node,ms){const c=ctlOf(node);if(ms>=400&&c.stepNo!=null)c.stepNo++;const block=()=>new Promise(r=>{c.waiters.push(r);c.ui()});
    if(c.mode==='step'&&ms>=400)return block();
    let left=ms;
    while(left>0){
      if(c.paused){await new Promise(r=>c.res.push(r));continue}
      if(c.mode==='step'&&ms>=400)return block(); // ⏭ pressed while it was playing: stop here
      const sp=c.speed,t0=performance.now();
      await new Promise(r=>{const id=setTimeout(done,left/sp);function done(){clearTimeout(id);const i=(c.intr||[]).indexOf(done);if(i>=0)c.intr.splice(i,1);r()}(c.intr=c.intr||[]).push(done)});
      left-=(performance.now()-t0)*sp}}};

/* ---------- quiz ---------- */
function quizBlock(items,key,onDone){const box=el('div','quiz');let answered=0,right=0;
  const sc=el('div','card','<span class="score">Score: 0 / '+items.length+'</span> <span class="muted">· answer each question; the explanation appears after you choose.</span>');box.appendChild(sc);
  items.forEach((q,qi)=>{const [text,opts,ans,why]=q;const d=el('div','qq','<p>'+(qi+1)+'. '+md(text)+'</p><div class="opts"></div>');
    const o=$('.opts',d);opts.forEach((t,i)=>{const b=el('button','',md(t));b.onclick=()=>{$$('button',o).forEach(x=>x.disabled=true);b.classList.add(i===ans?'right':'wrong');o.children[ans].classList.add('right');
      answered++;if(i===ans)right++;d.appendChild(el('div','why',(i===ans?'✅ Correct. ':'❌ Not quite. ')+md(why||'')));
      $('.score',sc).textContent='Score: '+right+' / '+items.length;
      if(answered===items.length){if(key){P.quiz[key]=[right,items.length];save()}if(right/items.length>=.7)confetti();onDone&&onDone(right)}};o.appendChild(b)});box.appendChild(d)});
  return box}

WP.quizBlock=quizBlock;
/* "Try it yourself" box; an optional L.answer hides behind a Show answer toggle so students think first */
function taskHTML(L){return '<b class="h">Try it yourself</b>'+md(L.task)+(L.answer?'<details class="ans"><summary>Show answer</summary><div>'+md(L.answer)+'</div></details>':'')}
WP.taskHTML=taskHTML;
/* ---------- pages ---------- */
const C=()=>window.WP_COURSE;
const page=()=>$('#page');
function weekTitle(n){const w=WP.weeks[n];if(w)return w.title;const cal=C().calendar.find(x=>x.w==n);return cal&&cal.exam?cal.exam:'Week '+n}
function actPill(a){if(!a)return'';return '<span class="pill '+(/Assign/.test(a)?'a':/Quiz/.test(a)?'q':'e')+'">'+esc(a)+'</span>'}

function renderNav(){const nav=$('#nav');const r=location.hash||'#home';
  let h='<a href="#home" data-r="#home"><span>🏠</span> Home</a><a href="#outline" data-r="#outline"><span>📋</span> Course Outline</a><a href="#labs" data-r="#labs"><span>🎬</span> Animation Labs</a><a href="#playground" data-r="#playground"><span>🧪</span> Code Playground</a><div class="grp">Weeks</div>';
  C().calendar.forEach(c=>{if(c.exam){h+='<a class="exam" href="#exam/'+c.w+'" data-r="#exam/'+c.w+'"><span class="wk">W'+c.w+'</span> '+esc(c.exam)+'</a>';return}
    const s=weekStats(c.w);h+='<a href="#week/'+c.w+'" data-r="#week/'+c.w+'"><span class="wk">W'+c.w+'</span> <span>'+esc(weekTitle(c.w))+'</span>'+(s.total&&s.done===s.total?'<span class="chk">✓</span>':'')+'</a>'});
  nav.innerHTML=h;$$('a',nav).forEach(a=>{const d=a.dataset.r;if(r===d||r.startsWith(d+'/'))a.classList.add('on')})}

function home(){const c=C(),st=allStats(),pct=st.total?Math.round(st.done/st.total*100):0;
  const last=P.last&&P.last.startsWith('#week/')?P.last:'#week/1';
  let h='<section class="hero"><div><span class="pill" style="background:rgba(255,255,255,.12);color:#cfe3ff;border-color:rgba(255,255,255,.2)">'+c.code+' · '+c.program+'</span><h1>'+c.title+'</h1><p>Learn how websites really work — from HTML and CSS to JavaScript, PHP, MySQL, AJAX, Bootstrap, Angular and Python — with small, everyday examples, live output and line-by-line explanations.</p>'+
   '<div class="facts"><span>⏱ '+c.credits+' credit hours</span><span>📅 '+c.duration+'</span><span>🎓 Prerequisite: '+c.prereq+'</span></div>'+
   '<a class="btn cy" href="'+last+'">▶ '+(st.done||P.last?'Continue learning':'Start Week 1')+'</a> <a class="btn" style="background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.3)" href="#outline">📋 Course outline</a></div>'+
   '<div class="hero-side"><figure class="hero-portrait"><div class="pf"><img src="'+c.instructor.photo+'" alt="'+esc(c.instructor.name)+', course instructor" onerror="this.closest(\'figure\').remove()"></div><figcaption><b>'+esc(c.instructor.name)+'</b><span>Instructor · '+esc(c.instructor.lines[0])+'</span></figcaption></figure><div class="flow" aria-hidden="true"><div class="node c"><span class="ic">💻</span>Browser<br><small>(client)</small></div><div class="wire"></div><span class="pkt req">GET /index.html</span><span class="pkt res">200 OK · HTML</span><div class="node s"><span class="ic">🖥️</span>Web server<br><small>Apache + PHP</small></div></div></div></section>';
  h+='<div style="margin-top:16px"><div class="card"><h3 style="margin-top:0">Your progress</h3><div class="bar"><i style="width:0" data-w="'+pct+'%"></i></div><p class="muted" style="margin:.6em 0 0">'+st.done+' of '+st.total+' lessons understood ('+pct+'%). Progress is saved in this browser.</p>'+
   '<p style="margin:.6em 0 0">How to study each lesson: read → press <b>Line ›</b> to see each line explained → press <b>▶ Run</b> or <b>⌨ Type &amp; Run</b> → change it in <b>✎ Try it</b> → take the week quiz.</p></div>'+
   '</div>';
  h+='<section class="prof-card"><div class="prof-ring"><div class="prof-av"><img src="'+c.instructor.photo+'" loading="lazy" alt="Portrait of '+esc(c.instructor.name)+'" onerror="this.remove()"></div></div><span class="prof-kick">Instructor</span><h2>'+esc(c.instructor.name)+'</h2><p class="prof-q">'+esc(c.instructor.lines[0])+'</p><div class="prof-roles">'+c.instructor.lines.slice(1).map(x=>{const k=x.indexOf(',');return '<div><b>'+esc(k>0?x.slice(0,k):x)+'</b><span>'+esc(k>0?x.slice(k+1).trim():'')+'</span></div>'}).join('')+'</div></section>';
  h+='<h2>16 weeks, one step at a time</h2><div class="grid g3">';
  c.calendar.forEach(w=>{const s=weekStats(w.w),d=WP.weeks[w.w];
    if(w.exam){h+='<a class="card weekcard" href="#exam/'+w.w+'"><span class="n">WEEK '+w.w+'</span><h3>📝 '+w.exam+'</h3><p>'+(w.w===9?'Revise Weeks 1–8 and practise with mixed questions.':'Revise the whole course and practise with mixed questions.')+'</p></a>';return}
    h+='<a class="card weekcard" href="#week/'+w.w+'"><span class="n">WEEK '+w.w+'</span> '+actPill(w.act)+(s.total&&s.done===s.total?'<span class="done">✓</span>':'')+'<h3>'+esc(weekTitle(w.w))+'</h3><p>'+esc(d?d.summary||'':'')+'</p>'+(s.total?'<div class="bar" style="margin-top:10px;height:6px"><i style="width:'+(s.done/s.total*100)+'%"></i></div>':'')+'</a>'});
  h+='</div>';page().innerHTML=h;
  requestAnimationFrame(()=>$$('.bar>i[data-w]').forEach(i=>i.style.width=i.dataset.w))}

function outline(){const c=C();let h='<div class="crumbs"><a href="#home">Home</a> › Course Outline</div><h1>Course Outline — '+c.title+' ('+c.code+')</h1>'+
  '<div class="grid g4"><div class="card"><b>Program</b><br>'+c.program+'</div><div class="card"><b>Credit hours</b><br>'+c.credits+'</div><div class="card"><b>Duration</b><br>'+c.duration+'</div><div class="card"><b>Prerequisites</b><br>'+c.prereq+'</div></div>'+
  '<h2>Course introduction</h2><p>The course aims to introduce basic concepts that will help students to:</p><ul class="points">'+c.intro.map((x,i)=>'<li style="animation-delay:'+i*.03+'s">'+esc(x)+'</li>').join('')+'</ul>'+
  '<h2>Course objective &amp; learning outcomes</h2><div class="card">'+esc(c.objective)+'</div>'+
  '<h2>Calendar of activities</h2><div class="card" style="padding:0;overflow:auto"><table class="t"><tr><th>Week</th><th>Session 1</th><th>Session 2</th><th>Activity</th></tr>'+
  c.calendar.map(w=>'<tr><td><a href="'+(w.exam?'#exam/':'#week/')+w.w+'"><b>'+w.w+'</b></a></td>'+(w.exam?'<td colspan="2"><b>'+esc(w.s[0])+'</b></td>':'<td>'+esc(w.s[0])+'</td><td>'+esc(w.s[1])+'</td>')+'<td>'+actPill(w.act)+'</td></tr>').join('')+'</table></div>'+
  '<h2>Reference books</h2><ol>'+c.books.map(b=>'<li>'+esc(b)+'</li>').join('')+'</ol>'+
  '<h2>Class rules</h2><ul>'+c.rules.map(b=>'<li>'+esc(b)+'</li>').join('')+'</ul>'+
  '<div class="callout"><b class="h">Participation</b>'+esc(c.participation)+'</div><div class="callout" style="border-left-color:var(--bad)"><b class="h">Violation of academic honesty policy</b>'+esc(c.honesty)+'</div>'+
  '<p class="muted">Marks distribution is not part of the outline; the instructor announces it in class.</p>';
  page().innerHTML=h}

function lessonView(w,i){const d=WP.weeks[w],L=d.lessons[i];const box=el('div','lesson');
  box.appendChild(el('div','lnum','LESSON '+(i+1)+' OF '+d.lessons.length));
  box.appendChild(el('h2','',esc(L.title))).style.marginTop='4px';
  const sw=WP.simpleOf(w,i),ex=WP.exampleOf(w,i);if(sw)box.appendChild(el('div','simple','<b class="h">💡 In simple words</b>'+md(sw)));
  if(ex)box.appendChild(el('div','simple ex','<b class="h">🧪 Simple example</b>'+md(ex)));
  if(L.text)box.appendChild(el('p','text',md(L.text)));
  if(L.points){const u=el('ul','points');L.points.forEach((p,j)=>{const li=el('li','',md(p));li.style.animationDelay=j*.08+'s';u.appendChild(li)});box.appendChild(u)}
  if(L.table){if(L.tableTitle)box.appendChild(el('h3','',esc(L.tableTitle)));const t=el('div','card');t.style.padding='0';t.style.overflow='auto';t.innerHTML='<table class="t"><tr>'+L.table.head.map(x=>'<th>'+md(x)+'</th>').join('')+'</tr>'+L.table.rows.map(r=>'<tr>'+r.map(x=>'<td>'+md(x)+'</td>').join('')+'</tr>').join('')+'</table>';box.appendChild(t)}
  (Array.isArray(L.viz)?L.viz:L.viz?[L.viz]:[]).forEach(v=>box.appendChild(vizBox(v)));
  (Array.isArray(L.code)?L.code:L.code?[L.code]:[]).forEach(c=>{if(c.title)box.appendChild(el('h3','',esc(c.title)));if(c.text)box.appendChild(el('p','',md(c.text)));box.appendChild(codeLab(c))});
  if(L.mistake){const m=L.mistake;box.appendChild(el('h3','','Common mistake'));const x=el('div','mistake','<div class="w">'+esc(m.wrong)+'</div><div class="r">'+esc(m.right)+'</div><div class="why">💡 '+md(m.why)+'</div>');box.appendChild(x)}
  if(L.tip)box.appendChild(el('div','callout tip','<b class="h">Remember</b>'+md(L.tip)));
  if(L.task)box.appendChild(el('div','callout task',taskHTML(L)));
  const done=lessonDone(w,i);const f=el('div','lessonfoot');
  f.innerHTML='<span><button class="btn '+(done?'ok':'pri')+'" data-done>'+(done?'✓ Understood':'I understood this lesson ✓')+'</button> <a class="btn" href="#present/'+w+'/0/'+i+'">▶ Present this lesson</a></span><span>'+(i>0?'<a class="btn" href="#week/'+w+'/'+(i-1)+'">‹ Previous</a> ':'')+(i<d.lessons.length-1?'<a class="btn pri" href="#week/'+w+'/'+(i+1)+'">Next lesson ›</a>':'<a class="btn cy" href="#week/'+w+'/quiz">Take the week quiz ›</a>')+'</span>';
  $('[data-done]',f).onclick=e=>{const k=w+':'+i;if(P.done[k]){delete P.done[k]}else{P.done[k]=1;confetti()}save();const b=e.currentTarget;const on=!!P.done[k];b.className='btn '+(on?'ok':'pri');b.textContent=on?'✓ Understood':'I understood this lesson ✓';renderNav();tabsRefresh(w)};
  box.appendChild(f);return box}
function tabsRefresh(w){$$('.lessontabs button[data-i]').forEach(b=>{const i=+b.dataset.i;const dn=$('.d',b);if(dn)dn.textContent=lessonDone(w,i)?'✓':''})}

function week(n,sub){const d=WP.weeks[n],cal=C().calendar.find(x=>x.w==n);
  if(!d){page().innerHTML='<h1>Week '+n+'</h1><p>This week is not available.</p>';return}
  let h='<div class="crumbs"><a href="#home">Home</a> › Week '+n+'</div><div class="wkhead"><h1>Week '+n+': '+esc(d.title)+'</h1><span>'+actPill(cal&&cal.act)+' <a class="btn pri" href="#present/'+n+'/0" title="Full-screen slides for class">▶ Present this week</a></span></div>';
  if(d.intro)h+='<p class="text">'+md(d.intro)+'</p>';
  h+='<div class="sessions">'+(cal?cal.s.filter(Boolean).map((s,i)=>'<div class="card"><h4>Session '+(i+1)+' (outline)</h4>'+esc(s)+'</div>').join(''):'')+'</div>';
  if(d.goals)h+='<div class="card"><b>By the end of this week you can:</b><ul style="margin:.4em 0 0">'+d.goals.map(g=>'<li>'+md(g)+'</li>').join('')+'</ul></div>';
  h+='<div class="lessontabs">'+d.lessons.map((l,i)=>'<button data-i="'+i+'">'+(i+1)+'. '+esc(l.title)+'<span class="d">'+(lessonDone(n,i)?'✓':'')+'</span></button>').join('')+(d.quiz?'<button data-t="quiz">📝 Quiz</button>':'')+(d.lab?'<button data-t="lab">🛠 Lab task</button>':'')+'</div><div id="lessonbox"></div>';
  page().innerHTML=h;
  const box=$('#lessonbox');
  if(sub==='quiz'&&d.quiz){const prev=P.quiz[n];box.appendChild(el('h2','','Week '+n+' quiz'));if(prev)box.appendChild(el('p','muted','Last score: '+prev[0]+' / '+prev[1]));box.appendChild(quizBlock(d.quiz,String(n)))}
  else if(sub==='lab'&&d.lab){box.innerHTML='<h2>Practical lab task</h2><div class="callout task"><b class="h">'+esc(d.lab.title||'Lab')+'</b><ol style="margin:.3em 0 0">'+d.lab.steps.map(s=>'<li>'+md(s)+'</li>').join('')+'</ol></div>'+(d.lab.note?'<p class="muted">'+md(d.lab.note)+'</p>':'')}
  else{const i=Math.min(Math.max(0,+sub||0),d.lessons.length-1);box.appendChild(lessonView(n,i))}
  $$('.lessontabs button').forEach(b=>{const on=(b.dataset.i!=null&&String(+sub||0)===b.dataset.i&&sub!=='quiz'&&sub!=='lab')||(b.dataset.t&&b.dataset.t===sub);b.classList.toggle('on',!!on);
    b.onclick=()=>{location.hash='#week/'+n+'/'+(b.dataset.i!=null?b.dataset.i:b.dataset.t)}});
  const on=$('.lessontabs button.on');if(on)on.scrollIntoView({block:'nearest',inline:'center'})}

function exam(n){const cal=C().calendar.find(x=>x.w==n);const weeks=n==9?[1,2,3,4,5,6,7,8]:Object.keys(WP.weeks).map(Number);
  let h='<div class="crumbs"><a href="#home">Home</a> › Week '+n+'</div><h1>📝 Week '+n+': '+esc(cal.exam)+'</h1><p class="text">'+(n==9?'The mid term comes after Week 8. Revise every lesson of Weeks 1–8 below, then practise with the mixed questions.':'The final term comes after Week 16. Revise the lessons below, then practise with the mixed questions.')+' Exam rules and marks are announced by the instructor.</p><h2>Revision checklist</h2><div class="grid g2">';
  weeks.forEach(w=>{const d=WP.weeks[w];if(!d)return;h+='<div class="card"><b>Week '+w+': '+esc(d.title)+'</b><ul style="margin:.4em 0 0;padding-left:20px">'+d.lessons.map((l,i)=>'<li><a href="#week/'+w+'/'+i+'">'+esc(l.title)+'</a> '+(lessonDone(w,i)?'✓':'')+'</li>').join('')+'</ul></div>'});
  h+='</div><h2>Mixed practice questions</h2><div id="exq"></div>';page().innerHTML=h;
  let pool=[];weeks.forEach(w=>{const d=WP.weeks[w];if(d&&d.quiz)d.quiz.forEach(q=>pool.push(q))});
  pool=pool.map(q=>[Math.random(),q]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).slice(0,20);
  $('#exq').appendChild(pool.length?quizBlock(pool,'exam'+n):el('p','muted','No questions yet.'))}

function labs(name){if(name&&WP.labs[name]){const l=WP.labs[name];page().innerHTML='<div class="crumbs"><a href="#home">Home</a> › <a href="#labs">Animation Labs</a> › '+esc(l.title)+'</div><h1>'+l.icon+' '+esc(l.title)+'</h1><p class="text">'+md(l.desc)+'</p>'+(l.week?'<p><a class="btn sm" href="#week/'+l.week+'">Used in Week '+l.week+' ›</a></p>':'');page().appendChild(vizBox({type:name}));return}
  let h='<div class="crumbs"><a href="#home">Home</a> › Animation Labs</div><h1>🎬 Animation Labs</h1><p class="text">Every concept animation from the lessons in one place. Click one to open it.</p><div class="grid g3 labgrid">';
  Object.values(WP.labs).sort((a,b)=>(a.week||0)-(b.week||0)).forEach(l=>{h+='<a class="card" style="text-decoration:none;color:inherit" href="#labs/'+l.name+'"><span class="ic">'+l.icon+'</span><h3 style="margin:.3em 0">'+esc(l.title)+'</h3><p class="muted" style="margin:0;font-size:14px">'+md(l.desc)+'</p>'+(l.week?'<span class="pill" style="margin-top:8px">Week '+l.week+'</span>':'')+'</a>'});
  page().innerHTML=h+'</div>'}

function playground(){let pg={html:'<h1>Hello, Web!</h1>\n<p id="msg">Edit me.</p>\n<button onclick="greet()">Click me</button>',css:'body { font-family: Arial; padding: 20px; }\nh1 { color: #2563eb; }',js:'function greet() {\n  document.getElementById("msg").textContent = "You clicked the button!";\n  console.log("Button clicked");\n}'};
  try{const s=JSON.parse(sessionStorage.getItem('wp-pg'));if(s){pg=s;sessionStorage.removeItem('wp-pg')}}catch(e){}
  page().innerHTML='<div class="crumbs"><a href="#home">Home</a> › Playground</div><h1>🧪 Code Playground</h1><p class="text">Write HTML, CSS and JavaScript and see the result straight away. (PHP and Python need a server, so they do not run here: use XAMPP / Python on your PC.)</p>'+
   '<div class="pg"><div><label>HTML</label><textarea id="pgh" spellcheck="false"></textarea><label>CSS</label><textarea id="pgc" spellcheck="false"></textarea><label>JavaScript</label><textarea id="pgj" spellcheck="false"></textarea><p><button class="btn pri" id="pgrun">▶ Run</button> <button class="btn" id="pgclr">Clear</button> <span class="muted" style="font-size:13px">Runs automatically as you type.</span></p></div>'+
   '<div><div class="browser" style="margin:0;min-height:360px"><div class="chrome"><i></i><i></i><i></i><div class="addr">localhost/playground.html</div></div><iframe title="Playground output"></iframe></div><label style="display:block;margin-top:10px">Console</label><div class="console" id="pgcons" style="margin:4px 0"><span class="ph">console.log output appears here…</span></div></div></div>';
  const h=$('#pgh'),c=$('#pgc'),j=$('#pgj'),fr=$('.pg iframe'),cons=$('#pgcons');h.value=pg.html;c.value=pg.css;j.value=pg.js;
  const id='pg'+(++FRAME_ID);let n=0;
  FRAMES[id]=d=>{if(d.t==='log'){if(!n)cons.innerHTML='';n++;const r=el('div','row'+(d.d.k==='error'?' error':d.d.k==='warn'?' warn':''));r.textContent=d.d.s;cons.appendChild(r);cons.scrollTop=1e9}else if(d.t==='alert')toast('alert: '+d.d,3000);else if(d.t==='submit')toast('Form submitted ('+d.d.method+'): '+d.d.data.map(x=>x.join('=')).join('&'),3500)};
  const run=()=>{n=0;cons.innerHTML='<span class="ph">console.log output appears here…</span>';fr.srcdoc=withHelper(id,'<!DOCTYPE html><html><head><style>'+c.value+'</style></head><body>'+h.value+'<script>'+j.value.replace(/<\/script/gi,'<\\/script')+'<\/script></body></html>')};
  let t;[h,c,j].forEach(x=>{x.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(run,700)});x.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();const s=x.selectionStart;x.setRangeText('  ',s,x.selectionEnd,'end')}})});
  $('#pgrun').onclick=run;$('#pgclr').onclick=()=>{h.value=c.value=j.value='';run()};run()}

/* ---------- router ---------- */
function route(){const hsh=location.hash||'#home';const p=hsh.slice(1).split('/');document.body.classList.remove('menu');
  if(p[0]==='present'&&WP.present&&WP.weeks[p[1]]){const st=WP.present.active()&&WP.present.state();if(st&&st.w===+p[1]){if(st.i!==(+p[2]||0))WP.present.go(+p[2]||0)}else WP.present.open(+p[1],+p[2]||0,p[3]);return}
  if(WP.present&&WP.present.active())WP.present.close(true);
  Object.keys(FRAMES).forEach(k=>delete FRAMES[k]); // old page's previews are gone
  if(p[0]==='week'&&WP.weeks[p[1]]){P.last=hsh;save();week(+p[1],p[2])}
  else if(p[0]==='exam')exam(+p[1]);
  else if(p[0]==='outline')outline();
  else if(p[0]==='labs')labs(p[1]);
  else if(p[0]==='playground')playground();
  else home();
  renderNav();
  const pg=page();pg.style.animation='none';void pg.offsetWidth;pg.style.animation='';
  if(!(p[0]==='week'&&p[2]!=null&&document.querySelector('.lessontabs')))window.scrollTo(0,0);
  else{const t=$('.lessontabs');const y=t.getBoundingClientRect().top+window.scrollY-10;if(window.scrollY>y)window.scrollTo({top:y})}}
function theme(t){document.documentElement.dataset.theme=t;try{localStorage.setItem('wp-theme',t)}catch(e){}const b=$('#themeBtn');if(b)b.textContent=t==='dark'?'☀️ Light theme':'🌙 Dark theme'}
document.addEventListener('DOMContentLoaded',()=>{
  let t='light';try{t=localStorage.getItem('wp-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){}theme(t);
  $('#themeBtn').onclick=()=>theme(document.documentElement.dataset.theme==='dark'?'light':'dark');
  $('#menuBtn').onclick=()=>document.body.classList.toggle('menu');
  document.addEventListener('click',e=>{if(document.body.classList.contains('menu')&&!e.target.closest('.side')&&!e.target.closest('#menuBtn'))document.body.classList.remove('menu')});
  $('#resetBtn').onclick=()=>{if(confirm('Reset all your lesson progress and quiz scores in this browser?')){P={done:{},quiz:{}};save();route();toast('Progress reset')}};
  window.addEventListener('hashchange',route);route()});
})();
