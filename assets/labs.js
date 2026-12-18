/* Animated concept widgets. Each one: WP.lab(name, {title, icon, desc, week}, (root, opts) => {...}).
   A lesson shows one with  viz:{type:'name', ...options}. Everything here is plain JS + CSS, no libraries. */
(function(){
'use strict';
const {$,$$,esc,el,md}=WP.util;
/* every pause goes through the widget's animation controller: speed, pause and click-to-step */
const wait=(n,ms)=>WP.anim.wait(n,ms);
/* --- shared pieces --- */
function cap(root){const c=el('div','vz-cap');root.appendChild(c);return t=>{c.classList.remove('anim');void c.offsetWidth;c.classList.add('anim');c.innerHTML=md(t)}}
function laneUI(root,left,right){const lane=el('div','lane','<div class="box" data-s="l"><span class="ic">'+left[0]+'</span>'+left[1]+'</div><div class="track"></div><div class="box" data-s="r"><span class="ic">'+right[0]+'</span>'+right[1]+'</div>');
  const stage=el('div','vz-stage');stage.appendChild(lane);root.appendChild(stage);const tr=$('.track',lane),L=$('[data-s=l]',lane),Rr=$('[data-s=r]',lane);
  async function send(text,dir,cls){const p=el('div','packet'+(cls?' '+cls:''));p.textContent=text;tr.appendChild(p);const max=Math.max(0,tr.clientWidth-p.offsetWidth);
    p.style.transition='none';p.style.left=(dir>0?0:max)+'px';void p.offsetWidth;p.style.transition='';p.style.opacity=1;p.style.left=(dir>0?max:0)+'px';
    await wait(root,1150);p.style.opacity=0;await wait(root,250);p.remove()}
  const on=(b,v)=>(b==='l'?L:Rr).classList.toggle('on',v);
  return{stage,send,on,L,R:Rr}}
function btn(t,cls){return el('button','btn sm'+(cls?' '+cls:''),t)}
function row(root){const r=el('div','vz-row');root.appendChild(r);return r}
let busy=new WeakMap();async function once(root,fn){const c=WP.anim.ctlOf(root),k=c.box||root;if(busy.get(k))return;busy.set(k,1);c.run(1);try{await fn()}finally{busy.delete(k);c.run(-1)}}
/* story(): the full demo that ▶ Play / ⏭ Step / → runs (several parts in a row); the widget's own buttons still run one part */
function story(root,fn){WP.anim.ctlOf(root).story=()=>once(root,fn)}

/* 1. Client / server request–response */
WP.lab('web',{title:'How a web page reaches you',icon:'🌐',week:1,desc:'Watch the browser send an HTTP **request** and the web server send back a **response**.'},(root,o)=>{
  const choices=o.choices||[
    {label:'index.html',req:'GET /index.html HTTP/1.1',res:'200 OK · text/html',page:'<h3 style="margin:0">Welcome to UCP Okara</h3><p style="margin:4px 0">Admissions open for Fall 2026.</p>',cap:'The file exists, so the server answers **200 OK** and sends the HTML.'},
    {label:'about.html',req:'GET /about.html HTTP/1.1',res:'200 OK · text/html',page:'<h3 style="margin:0">About us</h3><p style="margin:4px 0">We teach Computer Science.</p>',cap:'Another page, same steps: request → response → the browser draws it.'},
    {label:'missing.html',req:'GET /missing.html HTTP/1.1',res:'404 Not Found',err:1,page:'<h3 style="margin:0;color:#b91c1c">404 – Page not found</h3>',cap:'No such file on the server, so it answers **404 Not Found**.'}];
  const r=row(root);r.appendChild(el('span','muted','Type a URL:'));const sel=el('select','vz-in mono');choices.forEach((c,i)=>sel.appendChild(new Option('http://www.ucp.edu.pk/'+c.label,i)));r.appendChild(sel);const go=btn('▶ Send request','pri');r.appendChild(go);
  const ln=laneUI(root,o.client||['💻','Browser<br><small>client</small>'],o.server||['🖥️','Web server<br><small>Apache</small>']);
  const pg=el('div','minipage','<span style="color:#94a3b8">The page will appear here.</span>');pg.style.marginTop='10px';ln.stage.appendChild(pg);const say=cap(root);say('Pick a URL and press **Send request**.');
  async function req(c){pg.style.opacity=.3;
    ln.on('l',1);say('1️⃣ The browser sends an HTTP **request**: `'+c.req+'`');await ln.send(c.req,1);ln.on('l',0);
    ln.on('r',1);say('2️⃣ The server looks for the file (or runs the PHP code)…');await wait(root,900);ln.on('r',0);
    say('3️⃣ The server sends an HTTP **response**: `'+c.res+'`');await ln.send(c.res,-1,c.err?'err':'res');
    ln.on('l',1);pg.innerHTML=c.page;pg.style.opacity=1;say('4️⃣ The browser reads the HTML and draws the page. '+c.cap);await wait(root,900);ln.on('l',0)}
  go.onclick=()=>once(root,()=>req(choices[sel.value]));
  // the full story: a page that exists, then a page that does not
  story(root,async()=>{sel.value=0;await req(choices[0]);const bad=choices.findIndex(c=>c.err);if(bad<0)return;
    sel.value=bad;say('Now ask for a page that does **not** exist on the server…');await wait(root,1300);await req(choices[bad]);
    say('Same four steps every time. Only the **status code** changes: **200** = found, **404** = not found.')})});

/* 2. Three-tier architecture */
WP.lab('tiers',{title:'Three-tier architecture',icon:'🏛️',week:1,desc:'Presentation tier ↔ Application tier ↔ Data tier, shown with a student login.'},(root)=>{
  const st=el('div','vz-stage');st.innerHTML='<div class="lane" style="min-height:120px"><div class="box" data-t="0"><span class="ic">💻</span><b>Presentation</b><br><small>Browser: HTML, CSS, JS</small></div><div class="track" data-k="0"></div><div class="box" data-t="1"><span class="ic">⚙️</span><b>Application</b><br><small>Server: PHP logic</small></div><div class="track" data-k="1"></div><div class="box" data-t="2"><span class="ic">🗄️</span><b>Data</b><br><small>MySQL database</small></div></div>';
  root.appendChild(st);const go=btn('▶ Ali logs in','pri');row(root).appendChild(go);const say=cap(root);say('Each tier has one job. Press the button to follow one request through all three.');
  const T=$$('.box',st),K=$$('.track',st);
  async function pkt(k,text,dir,cls){const tr=K[k];const p=el('div','packet'+(cls?' '+cls:''));p.textContent=text;tr.appendChild(p);const max=Math.max(0,tr.clientWidth-p.offsetWidth);p.style.transition='none';p.style.left=(dir>0?0:max)+'px';void p.offsetWidth;p.style.transition='';p.style.opacity=1;p.style.left=(dir>0?max:0)+'px';await wait(root,1150);p.remove()}
  const on=i=>T.forEach((t,j)=>t.classList.toggle('on',i===j));
  go.onclick=()=>once(root,async()=>{on(0);say('**Presentation tier:** Ali types username + password in an HTML form and clicks Login.');await wait(root,1100);await pkt(0,'POST login.php',1);
    on(1);say('**Application tier:** PHP receives the data and asks the database: does this user exist?');await wait(root,900);await pkt(1,'SELECT … WHERE user=?',1);
    on(2);say('**Data tier:** MySQL finds Ali’s row and returns it.');await wait(root,900);await pkt(1,'1 row: Ali',-1,'res');
    on(1);say('**Application tier:** PHP checks the password and builds the welcome page.');await wait(root,900);await pkt(0,'200 OK · Welcome Ali',-1,'res');
    on(0);say('**Presentation tier:** the browser shows “Welcome, Ali!”. The browser never talks to the database directly.');await wait(root,1200);on(-1)})});

/* 3. URL parts */
WP.lab('url',{title:'Parts of a URL',icon:'🔗',week:1,desc:'Type any URL and see its protocol, domain, port, path, query string and fragment.'},(root,o)=>{
  const inp=el('input','vz-in mono');inp.value=o.url||'https://www.ucp.edu.pk:443/students/result.php?roll=101&sem=7#marks';inp.style.width='100%';root.appendChild(inp);
  const view=el('div','vz-stage urlparts');view.style.marginTop='10px';root.appendChild(view);const leg=el('div','legend');root.appendChild(leg);const r=row(root);const play=btn('▶ Explain each part','pri');r.appendChild(play);const say=cap(root);
  const INFO={protocol:'How to talk: http or https (secure).',host:'The domain name: which server on the Internet.',port:'Door number on the server (80 = http, 443 = https). Usually hidden.',path:'Which file/folder on the server.',query:'Extra data after ? as name=value pairs, joined with &.',hash:'A spot inside the page (never sent to the server).'};
  let parts=[];
  function parse(){let u;try{u=new URL(inp.value)}catch(e){view.innerHTML='<span style="color:var(--bad)">Not a valid URL (start with http:// or https://)</span>';leg.innerHTML='';parts=[];return}
    const pm=/^[a-z]+:\/\/[^\/:?#]+(:\d+)/i.exec(inp.value.trim());
    parts=[['protocol',u.protocol+'//'],['host',u.hostname],['port',pm?pm[1]:''],['path',u.pathname],['query',u.search],['hash',u.hash]].filter(p=>p[1]);
    view.innerHTML=parts.map((p,i)=>'<span data-i="'+i+'">'+esc(p[1])+'</span>').join('');
    leg.innerHTML=parts.map((p,i)=>'<div data-i="'+i+'"><b>'+p[0]+'</b>'+esc(INFO[p[0]])+'</div>').join('');
    if(u.search){const q=[...u.searchParams].map(([k,v])=>'`'+k+'` = `'+v+'`').join(', ');say('Query string data the server receives: '+q)}else say('Hover or tap a part to see what it means.')}
  function hi(i){$$('[data-i]',root).forEach(x=>x.classList.toggle('on',+x.dataset.i===i));if(parts[i])say('**'+parts[i][0]+'** — '+INFO[parts[i][0]])}
  root.addEventListener('mouseover',e=>{const t=e.target.closest('[data-i]');if(t)hi(+t.dataset.i)});root.addEventListener('click',e=>{const t=e.target.closest('[data-i]');if(t)hi(+t.dataset.i)});
  inp.oninput=parse;parse();play.onclick=()=>once(root,async()=>{for(let i=0;i<parts.length;i++){hi(i);await wait(root,1700)}hi(-1)})});

/* 4. Anatomy of an HTML tag + entities */
WP.lab('tags',{title:'Anatomy of an HTML element',icon:'🏷️',week:1,desc:'Opening tag, attribute, value, content and closing tag — plus HTML entities.'},(root)=>{
  const parts=[['&lt;a','Opening tag starts with < and the tag name **a** (anchor = link).'],[' href','**Attribute name**: extra information about the element.'],['="https://ucp.edu.pk"','**Attribute value**, always inside quotes.'],[' target','Another attribute.'],['="_blank"','Value `_blank` = open in a new tab.'],['&gt;','The opening tag ends with >.'],['Visit UCP','**Content**: what the user sees.'],['&lt;/a&gt;','**Closing tag**: same name with a slash.']];
  const st=el('div','vz-stage urlparts');st.innerHTML=parts.map((p,i)=>'<span data-i="'+i+'">'+p[0]+'</span>').join('');root.appendChild(st);
  const pv=el('div','minipage','Result: <a href="#" onclick="return false">Visit UCP</a>');pv.style.marginTop='8px';root.appendChild(pv);
  const r=row(root);const play=btn('▶ Explain the element','pri');r.appendChild(play);const say=cap(root);say('An **element** = opening tag + content + closing tag.');
  const hi=i=>{$$('[data-i]',st).forEach(x=>x.classList.toggle('on',+x.dataset.i===i));if(parts[i])say(parts[i][1])};
  st.onclick=e=>{const t=e.target.closest('[data-i]');if(t)hi(+t.dataset.i)};
  play.onclick=()=>once(root,async()=>{for(let i=0;i<parts.length;i++){hi(i);await wait(root,1600)}hi(-1);say('Done! Browsers show only the content; tags tell them **how** to show it.')});
  root.appendChild(el('h4','','HTML entities: type a special character'));
  const ents=[['<','&amp;lt;','less than'],['>','&amp;gt;','greater than'],['&','&amp;amp;','ampersand'],['"','&amp;quot;','double quote'],['©','&amp;copy;','copyright'],[' ','&amp;nbsp;','non-breaking space']];
  const er=el('div','vz-row');ents.forEach(e=>{const b=el('span','chip',esc(e[0]===' '?'␣':e[0])+' → '+e[1]);b.title=e[2];b.style.cursor='pointer';b.onclick=()=>{$$('.chip',er).forEach(x=>x.classList.remove('on'));b.classList.add('on');say('Write `'+e[1].replace('&amp;','&')+'` in HTML to show **'+(e[0]===' '?'a space that never breaks':e[0])+'** ('+e[2]+'). We need it because < and > start tags.')};er.appendChild(b)});root.appendChild(er)});

/* 5. XAMPP control panel */
WP.lab('xampp',{title:'XAMPP: start the server, open localhost',icon:'🧰',week:2,desc:'Start Apache and MySQL, then see how **localhost/hello.php** maps to **C:\\xampp\\htdocs\\hello.php**.'},(root)=>{
  const st=el('div','vz-stage');st.innerHTML='<table class="tablev"><tr><th>Module</th><th>Port</th><th>Status</th><th></th></tr><tr data-m="a"><td>Apache (web server + PHP)</td><td>80, 443</td><td class="s">⚪ Stopped</td><td><button class="btn sm">Start</button></td></tr><tr data-m="m"><td>MySQL (database)</td><td>3306</td><td class="s">⚪ Stopped</td><td><button class="btn sm">Start</button></td></tr></table>';
  root.appendChild(st);const r=row(root);const inp=el('input','vz-in mono');inp.value='localhost/hello.php';r.appendChild(inp);const go=btn('▶ Open in browser','pri');r.appendChild(go);
  const map=el('div','vz-stage');map.style.marginTop='8px';map.innerHTML='<div class="kv"><span>URL</span><span data-u>—</span><span>File</span><span data-f>—</span></div><div class="minipage" style="margin-top:8px">Browser window</div>';root.appendChild(map);const say=cap(root);say('Start **Apache** first. MySQL is only needed when PHP uses a database.');
  const on={a:0,m:0};const TR=m=>$('tr[data-m='+m+']',st);
  function stop(m){const tr=TR(m);on[m]=0;$('.s',tr).textContent='⚪ Stopped';$('button',tr).textContent='Start';tr.style.background=''}
  async function start(m){const tr=TR(m);tr.style.background='rgba(245,158,11,.14)';$('.s',tr).textContent='🟡 Starting…';await wait(root,800);on[m]=1;$('.s',tr).textContent='🟢 Running';$('button',tr).textContent='Stop';tr.style.background='rgba(16,185,129,.12)';
    say(m==='a'?'Apache is running: your PC is now a web server called **localhost** (127.0.0.1).':'MySQL is running on port **3306**. Open **localhost/phpmyadmin** to manage databases.')}
  $$('tr[data-m] button',st).forEach(b=>b.onclick=()=>{const m=b.closest('tr').dataset.m;if(on[m])stop(m);else once(root,()=>start(m))});
  async function open(){const u=inp.value.trim().replace(/^https?:\/\//,'');const path=u.replace(/^localhost\/?/,'');const pg=$('.minipage',map);
    $('[data-u]',map).textContent='http://'+u;$('[data-f]',map).textContent='C:\\xampp\\htdocs\\'+(path||'index.php').replace(/\//g,'\\');
    pg.innerHTML='⏳ Loading…';await wait(root,700);
    if(!/^localhost/.test(u)){pg.innerHTML='This lab only opens <b>localhost</b> addresses.';return}
    if(!on.a){pg.innerHTML='<b style="color:#b91c1c">This site can’t be reached</b><br>localhost refused to connect. (Apache is stopped — press Start.)';say('❌ No web server is running, so nothing answers on port 80.');return}
    if(/\.php$/.test(path)){pg.innerHTML='<h3 style="margin:0">Hello, World!</h3><small>PHP ran on the server; the browser only got this HTML.</small>';say('✅ Apache found **htdocs\\'+path+'**, PHP ran it, and the HTML result came back.')}
    else if(/\.html?$/.test(path)){pg.innerHTML='<h3 style="margin:0">Static page</h3><small>HTML files are sent as they are.</small>';say('An .html file is sent without running PHP.')}
    else{pg.innerHTML='<b>Index of /'+esc(path)+'</b><br>📁 hello.php<br>📁 project/';say('A folder: Apache lists its files (or opens index.php if it exists).')}}
  go.onclick=()=>once(root,open);
  // the full story: try with Apache stopped (fails) → start Apache → works → MySQL is optional
  story(root,async()=>{stop('a');stop('m');inp.value='localhost/hello.php';
    say('1️⃣ Apache is **stopped**. Watch what happens when we open the page now…');await wait(root,1300);await open();await wait(root,1500);
    say('2️⃣ So first press **Start** next to Apache in the XAMPP Control Panel.');await wait(root,1200);await start('a');await wait(root,1400);
    say('3️⃣ Now open **localhost/hello.php** again…');await wait(root,1000);await open();await wait(root,1700);
    say('4️⃣ **MySQL** is only needed when PHP uses a database (from Week 7). Start it the same way.');await wait(root,1200);await start('m');await wait(root,1200);
    say('Rule: **Start Apache → save the file in htdocs → open localhost/file.php**. Never double-click a .php file.')})});

/* 5b. First PHP page, from start to finish (for a brand-new student) */
WP.lab('firstphp',{title:'Your first PHP page, click by click',icon:'🚀',week:2,desc:'Watch every step a new student does: start Apache, test localhost, make a folder in htdocs, write hello.php in VS Code, save, and open it in the browser.'},(root)=>{
  const apps=[['cp','🧰','XAMPP Control Panel'],['ex','📁','File Explorer'],['vs','📝','VS Code'],['br','🌐','Browser']];
  const bar=el('div','fp-bar');apps.forEach(a=>bar.appendChild(el('span','fp-app','<i>'+a[1]+'</i>'+a[2])));
  const win=el('div','fp-win');const st=el('div','vz-stage fp');st.append(bar,win);root.appendChild(st);
  const r=row(root);const go=btn('▶ Show me step by step','pri');r.appendChild(go);
  const say=cap(root);say('Press **Show me step by step** (or **⏭ Step**) to see Steps 3–10 of the lesson, in order. (Steps 1–2, download and install, are done once.)');
  const show=(k,title,html)=>{$$('.fp-app',bar).forEach((s,i)=>s.classList.toggle('on',apps[i][0]===k));win.innerHTML='<div class="fp-title">'+title+'</div><div class="fp-body">'+html+'</div>';return $('.fp-body',win)};
  const type=async(node,text,ms)=>{for(const ch of text){node.textContent+=ch;await wait(root,ms||45)}};
  const CODE='<?php\n  echo "Hello, World!";\n?>';
  const cpHTML=on=>'<table class="tablev"><tr><th>Module</th><th>Port(s)</th><th>Actions</th></tr><tr class="'+(on?'fp-run':'')+'"><td>Apache</td><td>'+(on?'80, 443':'')+'</td><td><span class="fp-btn'+(on?'':' fp-hot')+'">'+(on?'Stop':'Start')+'</span></td></tr><tr><td>MySQL</td><td></td><td><span class="fp-btn">Start</span></td></tr></table><div class="fp-log">'+(on?'[Apache] Status change detected: <b>running</b>':'Ready. Click <b>Start</b> next to Apache.')+'</div>';
  const vs=(files,code,dirty,status)=>'<div class="fp-vs"><div class="fp-side"><b>EXPLORER</b><div>📂 WEEK2</div>'+files.map(f=>'<div class="fp-f'+(f.on?' on':'')+'">🐘 '+f.n+'</div>').join('')+'</div><div class="fp-ed"><div class="fp-tab">'+(files.length?'hello.php'+(dirty?' <b class="fp-dot">●</b>':' ✕'):'Welcome')+'</div><pre class="fp-code mono"></pre><div class="fp-st">'+(status||'')+'</div></div></div>';
  const brHTML=url=>'<div class="fp-url mono">🔒 <span class="fp-u">'+url+'</span></div><div class="minipage fp-page">…</div>';
  go.onclick=()=>once(root,async()=>{
    // 1. control panel
    let b=show('cp','XAMPP Control Panel v3.3.0',cpHTML(0));
    say('**Step 3 — Start Apache.** Open **XAMPP Control Panel** (Start menu → type **XAMPP**). Click **Start** next to **Apache**.');await wait(root,1600);
    b=show('cp','XAMPP Control Panel v3.3.0',cpHTML(1));say('Apache turns **green** and shows ports **80, 443**. Your PC is now a web server called **localhost**. (Click Start next to MySQL too, only when you need a database.)');await wait(root,1800);
    // 2. browser test
    b=show('br','Browser',brHTML(''));const u=$('.fp-u',b),pg=$('.fp-page',b);
    say('**Step 4 — Test the server.** Open Chrome or Edge and type **localhost** in the address bar, then press Enter.');await type(u,'localhost');await wait(root,900);
    pg.innerHTML='<h3 style="margin:0;color:#fb7a24">Welcome to XAMPP</h3><small>for Windows 8.2.12</small>';say('You see the **XAMPP dashboard**. Apache is working. If you see “This site can’t be reached”, Apache is not started.');await wait(root,1800);
    // 3. explorer
    b=show('ex','File Explorer','<div class="fp-path mono">This PC › Local Disk (C:) › xampp › <b>htdocs</b></div><div class="fp-list"><div>📁 dashboard</div><div>📁 img</div><div>📁 webalizer</div><div>📄 index.php</div></div>');
    say('**Step 5 — Make your folder.** First find the web folder: Open **File Explorer** → **C:** → **xampp** → **htdocs**. Only files inside **htdocs** can be opened with localhost.');await wait(root,1800);
    $('.fp-list',b).insertAdjacentHTML('beforeend','<div class="fp-new">📁 <span class="fp-n"></span></div>');say('Right-click → **New → Folder** and name it **week2** (small letters, no spaces).');await type($('.fp-n',b),'week2',90);await wait(root,1400);
    // 4. VS Code
    b=show('vs','Visual Studio Code',vs([],'',0,''));say('**Step 6 — Open it in VS Code.** **File → Open Folder…** → choose **C:\\xampp\\htdocs\\week2** → **Select Folder**. Click **Yes, I trust the authors** if asked.');await wait(root,1900);
    b=show('vs','Visual Studio Code',vs([{n:'hello.php',on:1}],'',1,'New file'));say('**Step 7 — Write your first file.** Click the **New File** icon next to WEEK2 and type **hello.php**. The name must end in **.php**.');await wait(root,1800);
    say('**Step 7 (continued) — type the code.** Type exactly what you see. The dot **●** on the tab means “not saved yet”.');await type($('.fp-code',b),CODE,55);await wait(root,1200);
    b=show('vs','Visual Studio Code',vs([{n:'hello.php',on:1}],'',0,'✓ Saved: C:\\xampp\\htdocs\\week2\\hello.php'));$('.fp-code',b).textContent=CODE;
    say('**Step 7 (continued) — save.** Press **Ctrl + S**. The dot disappears: the file is now in htdocs\\week2.');await wait(root,1800);
    // 5. browser
    b=show('br','Browser',brHTML(''));const u2=$('.fp-u',b),pg2=$('.fp-page',b);
    say('**Step 8 — Run it.** In the browser type **localhost/week2/hello.php** and press Enter. (Never double-click the file: that skips Apache.)');await type(u2,'localhost/week2/hello.php',50);await wait(root,900);
    pg2.innerHTML='⏳ Apache gives hello.php to PHP…';say('Apache finds **htdocs\\week2\\hello.php**, gives it to **PHP**, and PHP runs the `echo`…');await wait(root,1200);
    pg2.innerHTML='<p style="margin:0;font-size:18px">Hello, World!</p>';say('🎉 **Hello, World!** PHP ran on the server and sent back plain HTML. Right-click → View page source: there is no PHP in it.');await wait(root,1900);
    // 6. edit → save → refresh
    b=show('vs','Visual Studio Code',vs([{n:'hello.php',on:1}],'',1,''));const cd=$('.fp-code',b);cd.textContent='<?php\n  echo "Hello, ';
    say('**Step 9 — Change, save, refresh.** Change **World** to your name…');await type(cd,'Ali!";\n?>',80);await wait(root,1100);
    b=show('vs','Visual Studio Code',vs([{n:'hello.php',on:1}],'',0,'✓ Saved'));$('.fp-code',b).textContent='<?php\n  echo "Hello, Ali!";\n?>';say('…press **Ctrl + S** to save…');await wait(root,1300);
    b=show('br','Browser',brHTML('localhost/week2/hello.php'));$('.fp-page',b).innerHTML='<p style="margin:0;font-size:18px">Hello, Ali!</p>';
    say('…and press **F5** in the browser. **Write → Save → Refresh** is the loop you will use all semester. **Step 10:** when you finish, click **Stop** in the Control Panel.');await wait(root,600)})});

/* 6. GET vs POST */
WP.lab('getpost',{title:'GET vs POST: where does the form data go?',icon:'📮',week:2,desc:'Submit the same form with GET and with POST and compare the URL and the request body.'},(root)=>{
  const r=row(root);const nm=el('input','vz-in');nm.value='Ali';nm.placeholder='name';const pw=el('input','vz-in');pw.value='secret123';pw.type='password';r.append('Name',nm,'Password',pw);
  const r2=row(root);const g=btn('Send with GET','pri'),p=btn('Send with POST','cy');r2.append(g,p);
  const ln=laneUI(root,['💻','Browser'],['🖥️','login.php']);
  const info=el('div','vz-stage');info.style.marginTop='10px';info.innerHTML='<div class="kv"><span>Method</span><span data-m>—</span><span>Address bar</span><span data-u>localhost/login.php</span><span>Request body</span><span data-b>—</span><span>In history?</span><span data-h>—</span></div>';root.appendChild(info);const say=cap(root);say('Both methods send the same data. The difference is **where** it travels.');
  async function send(m){const q='name='+encodeURIComponent(nm.value)+'&pass='+encodeURIComponent(pw.value);const U=$('[data-u]',info),B=$('[data-b]',info),H=$('[data-h]',info);
    $('[data-m]',info).innerHTML='<b>'+m+'</b>';g.classList.toggle('on',m==='GET');p.classList.toggle('on',m==='POST');
    U.textContent='localhost/login.php';B.textContent='—';H.textContent='—';ln.on('l',1);
    if(m==='GET'){say('**GET** adds the data to the **URL** after a `?`. Everyone can see it — even the password!');U.innerHTML='localhost/login.php<b style="color:var(--bad)">?'+esc(q)+'</b>';B.textContent='(empty)';await ln.send('GET /login.php?'+q,1);H.textContent='Yes — saved in history and bookmarks ⚠️'}
    else{say('**POST** puts the data in the hidden request **body**. The URL stays clean.');B.innerHTML='<b style="color:var(--ok)">'+esc(q)+'</b>';await ln.send('POST /login.php  [body]',1,'');H.textContent='No'}
    ln.on('l',0);ln.on('r',1);say(m==='GET'?'PHP reads it with `$_GET["name"]`. Use GET for searches and links (safe to bookmark).':'PHP reads it with `$_POST["name"]`. Use POST for passwords, sign-ups and anything that changes data.');await wait(root,1100);
    await ln.send('200 OK · Welcome '+nm.value,-1,'res');ln.on('r',0)}
  g.onclick=()=>once(root,()=>send('GET'));p.onclick=()=>once(root,()=>send('POST'));
  // the full story: the same form sent both ways
  story(root,async()=>{await send('GET');await wait(root,1300);say('Now the **same form** again, this time with POST…');await wait(root,1200);await send('POST');await wait(root,900);
    say('**GET** = data in the URL (visible, bookmarkable). **POST** = data in the body (hidden). Never send a password with GET.')})});

/* 7. Git workflow */
WP.lab('git',{title:'Git: working folder → staging → commit → GitHub',icon:'🌿',week:2,desc:'Click the commands in order and watch files move through Git’s four places.'},(root)=>{
  const z=el('div','git-zones','<div class="zone" data-z="w"><h5>📁 Working folder</h5></div><div class="zone" data-z="s"><h5>📋 Staging area</h5></div><div class="zone" data-z="l"><h5>🗃️ Local repo</h5></div><div class="zone" data-z="g"><h5>☁️ GitHub</h5></div>');root.appendChild(z);
  const term=el('div','console');term.innerHTML='<span class="ph">Terminal…</span>';const r=row(root);const say=cap(root);
  const cmds=[['✏️ Edit index.html',null],['git add .','add'],['git commit -m "First page"','commit'],['git push origin main','push']];
  let n=0,commits=0;const Z=k=>$('[data-z='+k+']',z);
  const out=t=>{if(n++===0)term.innerHTML='';const d=el('div','row');d.textContent=t;term.appendChild(d);term.scrollTop=1e9};
  cmds.forEach(([t,a])=>{const b=btn(t,a?'':'pri');b.onclick=()=>{
    if(!a){out('(you saved index.html and style.css in VS Code)');['index.html','style.css'].forEach(f=>{if(![...Z('w').children].some(x=>x.textContent===f)){const s=el('span','gfile');s.textContent=f;Z('w').appendChild(s)}});say('Changed files sit in your **working folder**. Git notices them but has not saved them yet.')}
    else if(a==='add'){const fs=$$('.gfile',Z('w'));if(!fs.length)return say('Nothing to add. Edit a file first.');out('$ git add .');fs.forEach(f=>Z('s').appendChild(f));say('`git add` puts the changes on the **staging area** — a list of what goes into the next snapshot.')}
    else if(a==='commit'){const fs=$$('.gfile',Z('s'));if(!fs.length)return say('Staging area is empty. Run `git add` first.');out('$ git commit -m "First page"');out('['+'main '+(1000+Math.floor(Math.random()*9000)).toString(16)+'] First page, '+fs.length+' files changed');fs.forEach(f=>f.remove());commits++;const c=el('span','gfile commit');c.textContent='📸 commit '+commits+': First page';Z('l').appendChild(c);say('`git commit` saves a permanent **snapshot** with a message, in your local repository.')}
    else{const cs=$$('.gfile',Z('l')).filter(x=>!x.dataset.pushed);if(!cs.length)return say('No new commits to push.');out('$ git push origin main');out('To https://github.com/student/my-site.git');cs.forEach(c=>{c.dataset.pushed=1;const k=c.cloneNode(true);Z('g').appendChild(k)});say('`git push` uploads your commits to **GitHub**, so teammates (and your teacher) can see them.')}};r.appendChild(b)});
  root.appendChild(term);say('Click the buttons from left to right.')});

/* 8. CSS types / cascade */
WP.lab('csstypes',{title:'Inline vs internal vs external CSS',icon:'🎨',week:3,desc:'Switch the three kinds of CSS on and off and see which one wins.'},(root)=>{
  const opts=[['ext','External: style.css → h1 { color: blue; }','blue'],['int','Internal: <style> h1 { color: green; } </style>','green'],['inl','Inline: <h1 style="color: red">','red']];
  const r=el('div');opts.forEach(o=>{const l=el('label','vz-row','<input type="checkbox" data-k="'+o[0]+'" checked> <code>'+esc(o[1])+'</code>');r.appendChild(l)});root.appendChild(r);
  const pv=el('div','minipage','<h1 style="margin:0;transition:color .4s">Welcome to CSS</h1>');root.appendChild(pv);const say=cap(root);
  function upd(){const on=k=>$('[data-k='+k+']',r).checked;const h=$('h1',pv);let c='black',why='No CSS: the browser default (black).';
    if(on('ext')){c='blue';why='Only the external file applies: **blue**.'}
    if(on('int')){c='green';why=on('ext')?'Internal and external have the same strength; the one written **later** wins. Here the <style> comes after the <link>, so **green**.':'Internal CSS applies: **green**.'}
    if(on('inl')){c='red';why='**Inline wins** over internal and external because it is written on the element itself: **red**.'}
    h.style.color=c;say(why)}
  r.onchange=upd;upd()});

/* 9. Box model */
WP.lab('boxmodel',{title:'The CSS box model',icon:'📦',week:3,desc:'Change margin, border, padding and width and watch the total size.'},(root)=>{
  const v={w:120,p:16,b:4,m:16},r=el('div','grid g2');
  [['w','width',40,200],['p','padding',0,40],['b','border',0,16],['m','margin',0,40]].forEach(([k,n,a,b])=>{const d=el('label','vz-row','<code style="width:70px">'+n+'</code><input type="range" min="'+a+'" max="'+b+'" value="'+v[k]+'" data-k="'+k+'"><b data-v="'+k+'">'+v[k]+'px</b>');r.appendChild(d)});
  root.appendChild(r);const bs=el('label','vz-row','<input type="checkbox" data-bs> <code>box-sizing: border-box</code>');root.appendChild(bs);
  const st=el('div','vz-stage boxmodel','<div class="bm-m"><span class="bm-lbl">margin</span><div class="bm-b"><div class="bm-p"><div class="bm-c">content</div></div></div></div>');root.appendChild(st);const say=cap(root);
  function upd(){const B=$('[data-bs]',bs).checked;const cw=B?Math.max(0,v.w-2*v.p-2*v.b):v.w;$('.bm-m',st).style.padding=v.m+'px';$('.bm-b',st).style.padding=v.b+'px';$('.bm-p',st).style.padding=v.p+'px';$('.bm-c',st).style.width=cw+'px';$('.bm-c',st).textContent=cw+'px';
    const total=B?v.w+2*v.m:v.w+2*v.p+2*v.b+2*v.m;say(B?'With **border-box**, width ('+v.w+'px) already includes padding and border. Space taken = '+v.w+' + 2×'+v.m+' margin = **'+total+'px**.':'Space taken = width '+v.w+' + 2×padding '+v.p+' + 2×border '+v.b+' + 2×margin '+v.m+' = **'+total+'px**.')}
  root.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){v[k]=+e.target.value;$('[data-v='+k+']',root).textContent=v[k]+'px'}upd()});upd()});

/* 10. display */
WP.lab('display',{title:'display: block, inline, inline-block, flex, none',icon:'🧱',week:4,desc:'Apply a display value to three boxes and see how they line up.'},(root)=>{
  const vals={block:'Each box starts on a **new line** and takes the full width.',inline:'Boxes sit **in one line** like words; width and height are **ignored**.','inline-block':'Side by side like inline, but width/height **work** (great for buttons and gallery cards).',flex:'The parent becomes a **flex container**: children line up in a row, with easy spacing (gap) and alignment.',none:'The boxes are **removed** from the page (no space left).'};
  const r=row(root);Object.keys(vals).forEach(k=>{const b=btn(k);b.dataset.v=k;r.appendChild(b)});
  const st=el('div','vz-stage disp-stage','<span>Box 1</span><span>Box 2 is longer</span><span>Box 3</span>');root.appendChild(st);const code=el('pre','console');root.appendChild(code);const say=cap(root);
  function set(k){$$('button',r).forEach(b=>b.classList.toggle('pri',b.dataset.v===k));const fl=k==='flex';st.style.display=fl?'flex':'block';st.style.gap=fl?'10px':'';
    $$('span',st).forEach(s=>{s.style.display=fl?'block':k;s.style.width=k==='inline'?'':'110px';s.style.height=k==='inline'?'':'44px'});
    code.textContent=fl?'.parent { display: flex; gap: 10px; }':'span { display: '+k+'; width: 110px; height: 44px; }';say(vals[k])}
  r.onclick=e=>{const b=e.target.closest('[data-v]');if(b)set(b.dataset.v)};set('block')});

/* 11. position */
WP.lab('position',{title:'CSS position',icon:'📍',week:4,desc:'static, relative, absolute, fixed and sticky — scroll the box to see the difference.'},(root)=>{
  const info={static:'Default. The box follows normal flow; top/left do nothing.',relative:'Moved **from its own normal place** (top:20px; left:40px). Its old space is kept.',absolute:'Taken out of the flow and placed inside the nearest **positioned parent** (here the grey area, which is position: relative).',fixed:'Pinned to the **screen**: it stays put while you scroll.',sticky:'Normal until you scroll past it, then it **sticks** at top: 0.'};
  const r=row(root);Object.keys(info).forEach(k=>{const b=btn(k);b.dataset.v=k;r.appendChild(b)});
  const st=el('div','pos-stage','<div class="pos-inner"><p style="margin:0 0 8px">Paragraph before the box.</p><div class="pos-box">BOX</div><p>Paragraph after the box. Scroll down ↓</p><p style="margin-top:220px">…end of the page.</p></div>');root.appendChild(st);
  const code=el('pre','console');root.appendChild(code);const say=cap(root);let cur='static';const bx=$('.pos-box',st);
  function set(k){cur=k;$$('button',r).forEach(b=>b.classList.toggle('pri',b.dataset.v===k));Object.assign(bx.style,{position:k==='fixed'?'absolute':k,top:'',left:'',right:'',zIndex:2});
    if(k==='relative'){bx.style.top='20px';bx.style.left='40px'}if(k==='absolute'){bx.style.top='10px';bx.style.right='10px'}if(k==='fixed'){bx.style.right='10px';place()}if(k==='sticky'){bx.style.top='0'}
    code.textContent='.box {\n  position: '+k+';'+(k==='relative'?'\n  top: 20px; left: 40px;':k==='absolute'?'\n  top: 10px; right: 10px;':k==='fixed'?'\n  bottom: 10px; right: 10px;':k==='sticky'?'\n  top: 0;':'')+'\n}';say(info[k])}
  function place(){if(cur==='fixed')bx.style.top=(st.scrollTop+st.clientHeight-60)+'px'}
  st.onscroll=place;r.onclick=e=>{const b=e.target.closest('[data-v]');if(b)set(b.dataset.v)};set('static')});

/* 12. Regex tester */
WP.lab('regex',{title:'Regular expression tester',icon:'🔍',week:5,desc:'Pick a pattern (email, mobile, CNIC…), type a value and see it match live.'},(root)=>{
  const P=[{n:'Pakistani mobile',re:'^03\\d{9}$',ex:'03001234567',parts:[['^','start of text'],['03','must begin with 03'],['\\d{9}','exactly 9 more digits'],['$','end of text']]},
    {n:'Email',re:'^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$',ex:'ali@ucp.edu.pk',parts:[['^','start'],['[^\\s@]+','one or more characters that are not space or @'],['@','the @ sign'],['[^\\s@]+','domain name'],['\\.','a real dot'],['[^\\s@]+','ending like com or pk'],['$','end']]},
    {n:'CNIC',re:'^\\d{5}-\\d{7}-\\d$',ex:'35302-1234567-1',parts:[['^','start'],['\\d{5}','5 digits'],['-','a dash'],['\\d{7}','7 digits'],['-','a dash'],['\\d','1 digit'],['$','end']]},
    {n:'Password (8+ chars, a digit)',re:'^(?=.*\\d).{8,}$',ex:'pakistan1947',parts:[['^','start'],['(?=.*\\d)','somewhere there must be a digit'],['.{8,}','at least 8 characters'],['$','end']]},
    {n:'Name (letters and spaces)',re:'^[A-Za-z ]{3,30}$',ex:'Ayesha Khan',parts:[['^','start'],['[A-Za-z ]','a letter or space'],['{3,30}','3 to 30 of them'],['$','end']]}];
  const r=row(root);const sel=el('select','vz-in');P.forEach((p,i)=>sel.appendChild(new Option(p.n,i)));r.appendChild(sel);
  const r2=row(root);const pat=el('input','vz-in mono');pat.style.flex='1';r2.append('Pattern /',pat,'/');
  const r3=row(root);const val=el('input','vz-in mono');val.style.flex='1';r3.append('Value',val);
  const res=el('div','vz-stage');res.style.minHeight='60px';root.appendChild(res);const chips=el('div','vz-row');root.appendChild(chips);const say=cap(root);
  function load(){const p=P[sel.value];pat.value=p.re;val.value=p.ex;chips.innerHTML=p.parts.map(x=>'<span class="chip" title="'+esc(x[1])+'">'+esc(x[0])+'</span>').join('');test()}
  function test(){let re;try{re=new RegExp(pat.value)}catch(e){res.innerHTML='<b style="color:var(--bad)">Pattern error:</b> '+esc(e.message);return}
    const ok=re.test(val.value);res.innerHTML='<div style="font-size:20px;font-weight:800;color:'+(ok?'var(--ok)':'var(--bad)')+';animation:pop .4s">'+(ok?'✅ Valid':'❌ Invalid')+'</div><code>/'+esc(pat.value)+'/.test("'+esc(val.value)+'")</code> → <b>'+ok+'</b>';
    say(ok?'The whole value fits the pattern, so `test()` returns **true**.':'Something does not fit. Try removing a digit, adding a space or a letter, and watch the result change.')}
  chips.onmouseover=e=>{const c=e.target.closest('.chip');if(c){$$('.chip',chips).forEach(x=>x.classList.toggle('on',x===c));say('`'+c.textContent+'` → '+c.title)}};
  sel.onchange=load;pat.oninput=test;val.oninput=test;load()});

/* 13. DOM tree */
WP.lab('dom',{title:'The DOM tree and JavaScript',icon:'🌳',week:6,desc:'Run DOM methods and watch the tree and the page change together.'},(root)=>{
  const wrap=el('div','grid g2');const tree=el('div','vz-stage tree');const pv=el('div','vz-stage');pv.innerHTML='<div class="minipage" id="__dom"><h3 id="title" style="margin:0">My Courses</h3><ul id="list" style="margin:6px 0"><li>HTML</li><li>CSS</li></ul><p id="msg" style="margin:0">Hello!</p></div>';wrap.append(tree,pv);root.appendChild(wrap);
  const page=$('.minipage',pv);const code=el('pre','console');root.appendChild(code);const say=cap(root);
  function draw(mark){const lines=[];(function walk(n,d){if(n.nodeType!==1)return;const id=n.id?'#'+n.id:'';const txt=[...n.childNodes].filter(c=>c.nodeType===3&&c.textContent.trim()).map(c=>' "'+c.textContent.trim()+'"').join('');
    lines.push('<div style="padding-left:'+(d*22)+'px">'+(d?'└─ ':'')+'<span class="nd" data-uid="'+(n.dataset.uid||(n.dataset.uid=Math.random().toString(36).slice(2,7)))+'">'+(d?'&lt;'+n.tagName.toLowerCase()+id+'&gt;'+esc(txt):'document.body')+'</span></div>');[...n.children].forEach(c=>walk(c,d+1))})(page,0);
    tree.innerHTML='<b style="font-family:var(--font)">DOM tree</b>'+lines.join('');if(mark){const m=$('[data-uid="'+mark[0]+'"]',tree);if(m)m.classList.add(mark[1])}}
  const ops=[['getElementById + textContent','const msg = document.getElementById("msg");\nmsg.textContent = "Welcome, Ali!";',()=>{const m=$('#msg',page);m.textContent='Welcome, Ali!';return[m,'hit','`getElementById("msg")` finds the <p> node; `textContent` changes its text.']}],
    ['createElement + appendChild','const li = document.createElement("li");\nli.textContent = "JavaScript";\ndocument.getElementById("list").appendChild(li);',()=>{const li=document.createElement('li');li.textContent=['JavaScript','PHP','MySQL','AJAX'][$$('li',page).length%4];$('#list',page).appendChild(li);return[li,'new','A **new node** is created, then attached as the last child of the <ul>.']}],
    ['style + classList','const t = document.querySelector("#title");\nt.style.color = "crimson";',()=>{const t=$('#title',page);t.style.color=t.style.color?'':'crimson';return[t,'hit','`querySelector` takes any CSS selector. Changing `.style` updates the look instantly.']}],
    ['remove()','document.querySelector("#list li:last-child").remove();',()=>{const l=$$('li',page).pop();if(!l)return[null,'','The list is empty.'];l.remove();return[$('#list',page),'hit','The last <li> node is **removed** from the tree, so it disappears from the page.']}]];
  const r=row(root);ops.forEach(([t,c,f])=>{const b=btn(t);b.onclick=()=>{code.textContent=c;const [n,k,m]=f();if(n&&!n.dataset.uid)n.dataset.uid=Math.random().toString(36).slice(2,7);draw(n?[n.dataset.uid,k]:null);say(m)};r.appendChild(b)});
  draw();say('The browser turns HTML into a **tree of objects** (the DOM). JavaScript changes the tree; the page follows.')});

/* 14. Traditional vs AJAX */
WP.lab('ajax',{title:'Traditional request vs AJAX',icon:'⚡',week:7,desc:'Check a username both ways: full page reload vs updating one small part.'},(root)=>{
  const mk=t=>'<div class="minipage" style="position:relative"><div style="background:#1e3a8a;color:#fff;padding:4px 8px;border-radius:6px;font-size:12px">🏫 UCP Portal — header, menu, logo…</div><div style="margin:8px 0">Username: <b>ali</b> <span data-r style="font-weight:700"></span></div><div style="font-size:12px;color:#64748b">Footer, sidebar, images…</div><div data-white style="position:absolute;inset:0;background:#fff;opacity:0;transition:opacity .25s;display:grid;place-items:center;border-radius:8px">⏳ Reloading whole page…</div></div><p style="margin:6px 0 0;font-size:13px">Data downloaded: <b data-kb>0 KB</b></p>';
  const g=el('div','grid g2');const a=el('div','vz-stage','<b>Traditional (full reload)</b>'+mk());const b=el('div','vz-stage','<b>AJAX (partial update)</b>'+mk());g.append(a,b);root.appendChild(g);
  const r=row(root);const ba=btn('Check “ali” the traditional way'),bb=btn('Check “ali” with AJAX','pri');r.append(ba,bb);const say=cap(root);say('Both ask the server the same question: is the username **ali** free?');
  let kA=0,kB=0;
  async function trad(){const w=$('[data-white]',a);a.classList.add('on');w.style.opacity=1;$('[data-r]',a).textContent='';say('**Traditional:** the form is submitted. The browser throws the page away and downloads the **whole page** again (header, menu, CSS, images).');await wait(root,1700);kA+=48;$('[data-kb]',a).textContent=kA+' KB';w.style.opacity=0;$('[data-r]',a).textContent='❌ Taken';$('[data-r]',a).style.color='#b91c1c';say('The page is back. The user waited, the screen flashed white and **48 KB** were downloaded for one small answer.');await wait(root,1200);a.classList.remove('on')}
  async function ajx(){const s=$('[data-r]',b);b.classList.add('on');s.textContent='⏳';say('**AJAX:** JavaScript sends a small request **in the background** (XMLHttpRequest). The page stays on screen; you can keep typing.');await wait(root,1300);kB+=0.01;s.textContent='❌ Taken';s.style.color='#b91c1c';s.style.animation='pop .4s';$('[data-kb]',b).textContent='12 bytes ('+kB.toFixed(2)+' KB total)';say('Only the word “Taken” came back and only that **one span** changed. Faster, smoother, less data.');await wait(root,1200);b.classList.remove('on')}
  ba.onclick=()=>once(root,trad);bb.onclick=()=>once(root,ajx);
  // the full story: the old way first, then AJAX, then compare
  story(root,async()=>{await trad();say('Now the same question with **AJAX**…');await wait(root,1100);await ajx();say('Compare the two boxes: **48 KB + white flash** against **12 bytes and no reload**. That is why modern sites use AJAX.')})});

/* 15. XHR readyState + sync vs async */
WP.lab('xhr',{title:'XMLHttpRequest: readyState and async',icon:'📡',week:7,desc:'Step through readyState 0 → 4, then compare a synchronous and an asynchronous call.'},(root)=>{
  const S=[['0','UNSENT','`new XMLHttpRequest()` — object created.'],['1','OPENED','`xhr.open("GET","check.php?u=ali",true)` — request set up.'],['2','HEADERS','`xhr.send()` — sent; the response headers arrived.'],['3','LOADING','The response body is downloading…'],['4','DONE','Finished. If `status == 200`, read `xhr.responseText`.']];
  const st=el('div','states',S.map(s=>'<div><b>'+s[0]+'</b>'+s[1]+'</div>').join(''));root.appendChild(st);const r=row(root);const go=btn('▶ Send request','pri');r.appendChild(go);const say=cap(root);say('Every XHR request counts **readyState** from 0 up to 4. Press **Send request**.');
  async function states(){const d=$$('div',st);d.forEach(x=>x.className='');for(let i=0;i<5;i++){d.forEach((x,j)=>{x.classList.toggle('on',j===i);x.classList.toggle('done',j<i)});say('readyState **'+S[i][0]+'** — '+S[i][2]);await wait(root,1300)}d[4].classList.remove('on');d[4].classList.add('done');say('`onload` / `onreadystatechange` runs: status **200**, responseText = **"Taken"**.');await wait(root,1000)}
  go.onclick=()=>once(root,states);
  root.appendChild(el('h4','','Synchronous vs asynchronous'));
  const clk=el('div','vz-stage','<div style="display:flex;align-items:center;gap:12px"><span data-sp style="font-size:28px;display:inline-block">⏳</span><span>The page: <b data-t>0</b> clicks on “Like”</span><button class="btn sm" data-like>👍 Like</button></div><div class="timeline"><i style="background:rgba(37,99,235,.25)"></i><span>request timeline</span></div>');root.appendChild(clk);
  const r2=row(root);const sy=btn('Call with async = false'),as=btn('Call with async = true','pri');r2.append(sy,as);const say2=cap(root);say2('The spinning ⏳ shows that the page is alive. Try both buttons and click 👍 while the request runs.');
  let likes=0,frozen=false;const sp=$('[data-sp]',clk);let ang=0;setInterval(()=>{if(!frozen&&document.contains(sp)){ang+=12;sp.style.transform='rotate('+ang+'deg)'}},60);
  $('[data-like]',clk).onclick=()=>{if(frozen){say2('🧊 Click ignored — the page is **frozen** while waiting.');return}likes++;$('[data-t]',clk).textContent=likes};
  async function call(sync){const bar=$('.timeline i',clk);bar.style.transition='none';bar.style.width='0';void bar.offsetWidth;bar.style.transition='width 2.5s linear';bar.style.width='100%';clk.classList.toggle('frozen',sync);
    if(sync){frozen=true;say2('**Synchronous (async = false)**: the browser stops everything until the reply arrives. The ⏳ stops spinning and Like does nothing…')}else say2('**Asynchronous (async = true)**: the request runs in the background. The ⏳ keeps spinning — keep clicking Like, the page still works!');
    await wait(root,2600);frozen=false;clk.classList.remove('frozen');say2(sync?'Reply arrived; the page unfreezes. That is why we always use **async = true**.':'Reply arrived and a callback handled it. The user never waited.')}
  sy.onclick=()=>once(root,()=>call(true));as.onclick=()=>once(root,()=>call(false));
  // the full story: the five states, then the frozen page, then the smooth page
  story(root,async()=>{await states();await call(true);await wait(root,1300);await call(false);await wait(root,600)})});

/* 16. PHP + MySQL insert */
WP.lab('db',{title:'PHP + MySQL: saving a form',icon:'🗄️',week:7,desc:'Fill a form; watch PHP run a prepared INSERT and MySQL add the row.'},(root)=>{
  const r=row(root);const nm=el('input','vz-in');nm.value='Ayesha';const em=el('input','vz-in');em.value='ayesha@ucp.edu.pk';const go=btn('Save student','pri');r.append('Name',nm,'Email',em,go);
  const ln=laneUI(root,['📝','Form'],['🗄️','MySQL<br><small>table: students</small>']);
  const sql=el('pre','console');sql.textContent='$stmt = $conn->prepare("INSERT INTO students (name, email) VALUES (?, ?)");';root.appendChild(sql);
  const tb=el('table','tablev','<tr><th>id</th><th>name</th><th>email</th></tr><tr><td>1</td><td>Ali</td><td>ali@ucp.edu.pk</td></tr>');root.appendChild(tb);const say=cap(root);say('PHP sits in the middle: it receives the form and talks to MySQL.');let id=1;
  go.onclick=()=>once(root,async()=>{if(!nm.value.trim()){say('Name is empty — PHP should check this and stop.');return}
    say('1️⃣ The form is POSTed to **save.php**.');ln.on('l',1);await ln.send('POST save.php',1);ln.on('l',0);
    say('2️⃣ PHP binds the values to the `?` placeholders — the data can never change the SQL itself (no SQL injection).');sql.textContent='$stmt->bind_param("ss", $name, $email);  // "'+nm.value+'", "'+em.value+'"\n$stmt->execute();';await wait(root,1200);
    ln.on('r',1);say('3️⃣ MySQL runs the INSERT and adds a new row.');const tr=el('tr','new');tr.innerHTML='<td>'+(++id)+'</td><td>'+esc(nm.value)+'</td><td>'+esc(em.value)+'</td>';tb.appendChild(tr);await ln.send('1 row inserted',-1,'res');ln.on('r',0);
    say('4️⃣ PHP redirects with `header("Location: list.php")` so a refresh does not insert the row twice.')})});

/* 17. File handling */
WP.lab('file',{title:'PHP file modes: r, w, a',icon:'📄',week:8,desc:'Write, append and read notes.txt and see what each mode does to the file.'},(root)=>{
  const r=row(root);const t=el('input','vz-in');t.value='Ali logged in';t.style.flex='1';r.append('Text',t);
  const r2=row(root);const w=btn('fopen "w" + fwrite'),a=btn('fopen "a" + fwrite','pri'),rd=btn('fopen "r" + fread / file_get_contents');r2.append(w,a,rd);
  const g=el('div','grid g2');const fb=el('div','filebox');const ob=el('div','console server');ob.innerHTML='<span class="ph">Echo output…</span>';g.append(el('div','','<b>📄 notes.txt (on the server)</b>'),el('div','','<b>🌐 Browser</b>'));g.children[0].appendChild(fb);g.children[1].appendChild(ob);root.appendChild(g);
  const code=el('pre','console');root.appendChild(code);const say=cap(root);let lines=['First line'];
  const draw=(nw)=>{fb.innerHTML=lines.map((l,i)=>'<div'+(nw&&i>=lines.length-nw?' class="new"':'')+'>'+esc(l)+'</div>').join('')||'<span style="color:#a08b4a">(empty file)</span>'};draw();
  w.onclick=()=>{lines=[t.value];draw(1);code.textContent='$f = fopen("notes.txt", "w");\nfwrite($f, "'+t.value+'\\n");\nfclose($f);';say('**"w" = write**: the old content is **erased**, then the new line is written. (Creates the file if missing.)')};
  a.onclick=()=>{lines.push(t.value);draw(1);code.textContent='$f = fopen("notes.txt", "a");\nfwrite($f, "'+t.value+'\\n");\nfclose($f);';say('**"a" = append**: the new line is added at the **end**. Old lines stay. Perfect for logs.')};
  rd.onclick=()=>{ob.innerHTML='';lines.forEach((l,i)=>{const d=el('div','row',esc(l)+'<br>');d.style.animationDelay=i*.15+'s';ob.appendChild(d)});code.textContent='echo nl2br(file_get_contents("notes.txt"));';say('**"r" = read**: the file is read and its text is echoed to the browser. The file does not change.')}});

/* 18. Cookies & sessions */
WP.lab('cookie',{title:'Cookies and sessions',icon:'🍪',week:10,desc:'Log in, visit pages, close the browser and log out. Watch the cookie jar and the server’s session store.'},(root)=>{
  const g=el('div','grid g2');const B=el('div','vz-stage','<b>💻 Browser — cookie jar</b><div class="jar" data-j></div><div class="minipage" data-p style="margin-top:8px">login.php</div>');const S=el('div','vz-stage','<b>🖥️ Server — session store</b><div data-s class="kv" style="margin-top:6px"></div>');g.append(B,S);root.appendChild(g);
  const r=row(root);const rem=el('label','','<input type="checkbox" data-rem> Remember me (7 days)');const L=btn('Log in as Ali','pri'),D=btn('Open dashboard.php'),C=btn('Close browser'),O=btn('Log out');r.append(L,rem,D,C,O);
  const hdr=el('pre','console');hdr.textContent='HTTP headers appear here';root.appendChild(hdr);const say=cap(root);
  let jar={},store={};const sid=()=>Math.random().toString(16).slice(2,10);
  function draw(){$('[data-j]',B).innerHTML=Object.entries(jar).map(([k,v])=>'<span class="cookie'+(k==='PHPSESSID'?' sess':'')+'">'+k+'='+esc(v.v)+(v.exp?' (7 days)':' (session)')+'</span>').join('')||'<small class="muted">empty</small>';
    $('[data-s]',S).innerHTML=Object.entries(store).map(([k,v])=>'<span>'+k+'</span><span>$_SESSION = '+esc(JSON.stringify(v))+'</span>').join('')||'<small class="muted">no sessions</small>'}
  L.onclick=()=>{const id=sid();store[id]={user:'Ali',role:'student'};jar.PHPSESSID={v:id};if($('[data-rem]',rem).checked)jar.remember={v:'Ali',exp:1};
    hdr.textContent='session_start();  $_SESSION["user"] = "Ali";'+($('[data-rem]',rem).checked?'\nsetcookie("remember", "Ali", time() + 7*24*3600);':'')+'\n\n← Set-Cookie: PHPSESSID='+id+(jar.remember?'\n← Set-Cookie: remember=Ali; Max-Age=604800':'');$('[data-p]',B).innerHTML='✅ Logged in';say('The server stores your data in a **session** (on the server) and gives the browser only a **session ID cookie**.');draw()};
  D.onclick=()=>{const c=Object.entries(jar).map(([k,v])=>k+'='+v.v).join('; ');const id=jar.PHPSESSID&&jar.PHPSESSID.v;const s=id&&store[id];
    hdr.textContent='→ GET /dashboard.php\n→ Cookie: '+(c||'(none)')+'\n\nsession_start();\nif (isset($_SESSION["user"])) …';
    if(s){$('[data-p]',B).innerHTML='<b>Dashboard</b><br>Welcome back, '+s.user+'!';say('The browser **sends the cookie automatically**. PHP finds the matching session and knows it is Ali.')}
    else if(jar.remember){const id2=sid();store[id2]={user:jar.remember.v,role:'student'};jar.PHPSESSID={v:id2};$('[data-p]',B).innerHTML='<b>Dashboard</b><br>Welcome back, '+jar.remember.v+' (remembered)';say('No session, but the **remember** cookie is still there, so PHP logs Ali in again and starts a new session.');draw()}
    else{$('[data-p]',B).innerHTML='🔒 Please log in first.<br><small>header("Location: login.php")</small>';say('No session cookie → PHP does not know who you are → redirect to login.')}};
  C.onclick=()=>{Object.keys(jar).forEach(k=>{if(!jar[k].exp)delete jar[k]});$('[data-p]',B).innerHTML='(browser closed and opened again)';say('**Session cookies** die when the browser closes. Cookies with an expiry date (remember) survive.');draw()};
  O.onclick=()=>{const id=jar.PHPSESSID&&jar.PHPSESSID.v;if(id)delete store[id];delete jar.PHPSESSID;delete jar.remember;hdr.textContent='session_unset();\nsession_destroy();\nsetcookie("remember", "", time() - 3600);  // delete';$('[data-p]',B).innerHTML='👋 Logged out';say('Logout: the server **destroys the session** and the cookies are deleted (expiry in the past).');draw()};
  draw();say('Start with **Log in as Ali**.')});

/* 19. OOP: class → objects */
WP.lab('oop',{title:'Class and objects in PHP',icon:'🧩',week:11,desc:'A class is a blueprint. Press new Student() to stamp out objects and call their methods.'},(root)=>{
  const bp=el('div','classbp','class <b>Student</b> {<br>&nbsp;&nbsp;public $name;<br>&nbsp;&nbsp;public $semester;<br>&nbsp;&nbsp;function introduce() { … }<br>}');root.appendChild(bp);
  const r=row(root);const n=el('input','vz-in');n.value='Ali';const s=el('input','vz-in');s.type='number';s.value='7';s.style.width='70px';const mk=btn('$s = new Student(…)','pri');r.append('name',n,'semester',s,mk);
  const objs=el('div','vz-row');root.appendChild(objs);const out=el('pre','console');out.innerHTML='<span class="ph">output…</span>';root.appendChild(out);const say=cap(root);say('One class, many objects. Each object has its **own** values.');let k=0;
  mk.onclick=()=>{k++;const nm=n.value||'Student',sm=s.value||1;const o=el('div','obj','<b>$s'+k+'</b> : Student<br>name = "'+esc(nm)+'"<br>semester = '+esc(sm)+'<br><button class="btn sm" style="margin-top:6px">introduce()</button>');
    $('button',o).onclick=()=>{out.textContent='$s'+k+'->introduce();\n→ Hi, I am '+nm+' from semester '+sm+'.';o.style.animation='none';void o.offsetWidth;o.style.animation='pop .4s';say('`->` calls a method on **this** object, so it uses this object’s own name.')};
    objs.appendChild(o);out.textContent='$s'+k+' = new Student("'+nm+'", '+sm+');  // constructor runs';say('`new` creates an object from the class; the **constructor** fills in its properties.')}});

/* 20. SOAP / web service */
WP.lab('soap',{title:'A SOAP web service call',icon:'🧼',week:11,desc:'A client sends an XML envelope; the service replies with an XML envelope. WSDL is the menu of operations.'},(root)=>{
  const wsdl=el('div','vz-stage','<b>📜 WSDL (the service menu)</b><div class="kv" style="margin-top:6px"><span>Service</span><span>ResultService</span><span>Operation</span><span>getGrade(marks: int) → string</span><span>Address</span><span>http://localhost/soap/server.php</span></div>');root.appendChild(wsdl);
  const r=row(root);const m=el('input','vz-in');m.type='number';m.value='78';m.style.width='90px';const go=btn('▶ Call getGrade()','pri');r.append('marks',m,go);
  const ln=laneUI(root,['💻','SOAP client<br><small>client.php</small>'],['🖥️','SOAP server<br><small>server.php</small>']);
  const g=el('div','grid g2');const rq=el('pre','console server'),rs=el('pre','console server');rq.textContent='request envelope';rs.textContent='response envelope';g.append(rq,rs);root.appendChild(g);const say=cap(root);say('Both sides speak **XML** over HTTP. Neither side needs to know the other’s programming language.');
  const grade=x=>x>=85?'A':x>=70?'B':x>=60?'C':x>=50?'D':'F';
  go.onclick=()=>once(root,async()=>{const v=+m.value||0;rq.textContent='<soap:Envelope>\n  <soap:Body>\n    <getGrade>\n      <marks>'+v+'</marks>\n    </getGrade>\n  </soap:Body>\n</soap:Envelope>';rs.textContent='(waiting for the server…)';
    ln.on('l',1);say('1️⃣ The client wraps the call in a SOAP **envelope** (left box) and POSTs it.');await ln.send('POST  <getGrade>',1);ln.on('l',0);
    ln.on('r',1);say('2️⃣ The server unpacks the XML and runs the PHP function `getGrade('+v+')` → **'+grade(v)+'**.');await wait(root,1100);
    rs.textContent='<soap:Envelope>\n  <soap:Body>\n    <getGradeResponse>\n      <return>'+grade(v)+'</return>\n    </getGradeResponse>\n  </soap:Body>\n</soap:Envelope>';
    say('3️⃣ The server wraps the answer in a **response envelope** (right box) and sends it back.');await ln.send('200 OK  <return>'+grade(v)+'</return>',-1,'res');ln.on('r',0);
    ln.on('l',1);say('4️⃣ The client reads `<return>` → grade **'+grade(v)+'**. It never saw the PHP code, only XML.');await wait(root,900);ln.on('l',0)})});

/* 21. Responsive design */
WP.lab('responsive',{title:'Responsive design and media queries',icon:'📱',week:12,desc:'Drag the width from phone to laptop and watch the layout adapt.'},(root)=>{
  const r=row(root);const w=el('input');w.type='range';w.min=320;w.max=1000;w.value=360;w.style.flex='1';const lab=el('b','',w.value+'px');r.append('Screen width',w,lab);
  const fr=el('div','devframe');fr.innerHTML='<div data-nav style="background:#1e3a8a;color:#fff;padding:6px 10px;display:flex;justify-content:space-between;font-size:13px"><b>MyShop</b><span data-links></span></div><div data-grid style="display:grid;gap:8px;padding:8px">'+[1,2,3,4,5,6].map(i=>'<div style="background:#e0e7ff;border-radius:6px;padding:14px;text-align:center;font-size:12px">Product '+i+'</div>').join('')+'</div>';
  const st=el('div','vz-stage');st.appendChild(fr);root.appendChild(st);const code=el('pre','console');root.appendChild(code);const say=cap(root);
  function upd(){const W=+w.value;lab.textContent=W+'px';const sc=Math.min(1,(st.clientWidth-30)/W);fr.style.width=W*sc+'px';const cols=W<576?1:W<768?2:3;$('[data-grid]',fr).style.gridTemplateColumns='repeat('+cols+',1fr)';$('[data-links]',fr).textContent=W<576?'☰':'Home · Shop · Contact';
    code.textContent=W<576?'/* phone: default styles */\n.grid { grid-template-columns: 1fr; }':W<768?'@media (min-width: 576px) {\n  .grid { grid-template-columns: 1fr 1fr; }\n}':'@media (min-width: 768px) {\n  .grid { grid-template-columns: 1fr 1fr 1fr; }\n}';
    say(W<576?'**Phone**: one column and a ☰ menu button.':W<768?'**Tablet**: the 576px media query turns on → two columns.':'**Laptop**: the 768px media query turns on → three columns and full menu.')}
  w.oninput=upd;window.addEventListener('resize',upd);setTimeout(upd,50)});

/* 22. Bootstrap grid */
WP.lab('grid',{title:'Bootstrap’s 12-column grid',icon:'🔲',week:13,desc:'Choose a screen size and see how col-12 col-md-6 col-lg-4 behave.'},(root)=>{
  const r=row(root);const sizes=[['xs','Phone (<576px)'],['md','Tablet (≥768px)'],['lg','Laptop (≥992px)']];sizes.forEach(s=>{const b=btn(s[1]);b.dataset.s=s[0];r.appendChild(b)});
  const ruler=el('div','bsrow');for(let i=1;i<=12;i++){const c=el('div','bscol');c.style.width=100/12+'%';c.innerHTML='<div style="background:var(--panel2);color:var(--muted);padding:2px">'+i+'</div>';ruler.appendChild(c)}
  const st=el('div','vz-stage');st.appendChild(ruler);const rw=el('div','bsrow');rw.style.marginTop='8px';for(let i=1;i<=3;i++){const c=el('div','bscol');c.innerHTML='<div>col-12 col-md-6 col-lg-4</div>';rw.appendChild(c)}st.appendChild(rw);root.appendChild(st);
  const code=el('pre','console');code.textContent='<div class="row">\n  <div class="col-12 col-md-6 col-lg-4">Card 1</div>\n  <div class="col-12 col-md-6 col-lg-4">Card 2</div>\n  <div class="col-12 col-md-6 col-lg-4">Card 3</div>\n</div>';root.appendChild(code);const say=cap(root);
  function set(s){$$('button',r).forEach(b=>b.classList.toggle('pri',b.dataset.s===s));const span=s==='xs'?12:s==='md'?6:4;$$('.bscol',rw).forEach(c=>c.style.width=span/12*100+'%');say('On '+s+' screens each card uses **'+span+' of 12** columns → '+(12/span)+' card'+(span===12?'':'s')+' per row.'+(s==='md'?' The third card wraps to the next row.':''))}
  r.onclick=e=>{const b=e.target.closest('[data-s]');if(b)set(b.dataset.s)};set('xs')});

/* 23. Angular binding (simulated) */
WP.lab('angular',{title:'Angular data binding (simulation)',icon:'🅰️',week:14,desc:'Interpolation {{ }}, two-way [(ngModel)], (click) events and *ngFor — shown live with plain JS.'},(root)=>{
  const g=el('div','grid g2');const tpl=el('pre','console');tpl.textContent='<!-- app.component.html -->\n<input [(ngModel)]="name">\n<h2>Hello, {{ name }}!</h2>\n<button (click)="add()">Add course</button>\n<li *ngFor="let c of courses">{{ c }}</li>';
  const ui=el('div','minipage','<input data-in value="Ali" style="padding:4px 8px;border:1px solid #cbd5e1;border-radius:6px"><h3 style="margin:6px 0">Hello, <span data-o>Ali</span>!</h3><button data-add style="padding:4px 10px">Add course</button><ul data-l style="margin:6px 0"></ul>');
  g.append(tpl,ui);root.appendChild(g);const ts=el('pre','console');root.appendChild(ts);const say=cap(root);
  const courses=['HTML','CSS'];const extra=['JavaScript','PHP','Angular','Python'];
  const st=()=>{ts.textContent='// app.component.ts\nname = "'+$('[data-in]',ui).value+'";\ncourses = '+JSON.stringify(courses)+';'};
  const list=(nw)=>{$('[data-l]',ui).innerHTML=courses.map((c,i)=>'<li'+(nw&&i===courses.length-1?' style="animation:nodeIn .5s;color:#047857;font-weight:700"':'')+'>'+esc(c)+'</li>').join('')};
  $('[data-in]',ui).oninput=e=>{const o=$('[data-o]',ui);o.textContent=e.target.value;o.style.animation='none';void o.offsetWidth;o.style.animation='pop .3s';st();say('**Two-way binding**: typing changes `name` in the component, and `{{ name }}` updates at once.')};
  $('[data-add]',ui).onclick=()=>{courses.push(extra[(courses.length-2)%extra.length]);list(1);st();say('`(click)` called `add()`, which pushed to the array; ***ngFor** drew one more <li>.')};
  list();st();say('Type in the box or press the button. (This is a JavaScript simulation; real Angular needs `ng serve`.)')});

/* 24. REST API */
WP.lab('rest',{title:'REST API: GET, POST, PUT, DELETE',icon:'🔌',week:15,desc:'Send HTTP methods to /api/students and watch the JSON response and the data change.'},(root)=>{
  const START=()=>[{id:1,name:'Ali'},{id:2,name:'Ayesha'}];let data=START(),next=3;
  const r=row(root);const m=el('select','vz-in mono');['GET','POST','PUT','DELETE'].forEach(x=>m.appendChild(new Option(x)));const u=el('input','vz-in mono');u.value='/api/students';u.style.flex='1';const b=el('input','vz-in mono');b.value='{"name":"Bilal"}';const go=btn('Send','pri');r.append(m,u,go);const r2=row(root);r2.append('Body (JSON)',b);
  const ln=laneUI(root,['💻','Client<br><small>Angular / fetch()</small>'],['🖥️','REST API<br><small>server</small>']);
  const g=el('div','grid g2');const res=el('pre','console server');res.textContent='Response…';const db=el('div','');g.append(res,db);root.appendChild(g);const say=cap(root);say('Choose a method and press **Send**. The table on the right is the data on the server.');
  const drawDb=(hi)=>{db.innerHTML='<table class="tablev"><tr><th>id</th><th>name</th></tr>'+data.map(d=>'<tr'+(d.id===hi?' class="new"':'')+'><td>'+d.id+'</td><td>'+esc(d.name)+'</td></tr>').join('')+'</table>'};drawDb();
  const preset=()=>{const v=m.value;u.value=v==='GET'||v==='POST'?'/api/students':'/api/students/2';b.value=v==='PUT'?'{"name":"Ayesha Khan"}':v==='POST'?'{"name":"Bilal"}':'';b.disabled=v==='GET'||v==='DELETE'};m.onchange=preset;preset();
  const WHAT={GET:'**GET** = read. Nothing changes on the server.',POST:'**POST** = create. The body carries the new student.',PUT:'**PUT** = update. The id in the URL says **which** student.',DELETE:'**DELETE** = remove the student with that id.'};
  const AFTER={GET:'**GET** returned the list as JSON. It never changes anything.',POST:'**POST** created a new student → **201 Created**. See the new row.',PUT:'**PUT** changed the existing student → **200 OK**.',DELETE:'**DELETE** removed it → **204 No Content** (nothing to send back).'};
  async function req(){const M=m.value,U=u.value.trim();const id=+(U.match(/\/(\d+)$/)||[])[1];let body={};try{body=JSON.parse(b.value||'{}')}catch(e){}
    ln.on('l',1);say('➡ Request: **'+M+' '+U+'** — '+WHAT[M]);await ln.send(M+' '+U,1);ln.on('l',0);let st=200,out,hi;
    if(!/^\/api\/students(\/\d+)?$/.test(U)){st=404;out={error:'Not found'}}
    else if(M==='GET'){out=id?data.find(d=>d.id===id)||(st=404,{error:'No student '+id}):data}
    else if(M==='POST'){const n={id:next++,name:body.name||'New'};data.push(n);st=201;out=n;hi=n.id}
    else if(M==='PUT'){const d=data.find(x=>x.id===id);if(d){d.name=body.name||d.name;out=d;hi=d.id}else{st=404;out={error:'No student '+id}}}
    else{const i=data.findIndex(x=>x.id===id);if(i>=0){data.splice(i,1);st=204;out=null}else{st=404;out={error:'No student '+id}}}
    const stText={200:'OK',201:'Created',204:'No Content',404:'Not Found'}[st];
    ln.on('r',1);drawDb(hi);res.textContent='HTTP '+st+' '+stText+'\nContent-Type: application/json\n\n'+(out==null?'(no content)':JSON.stringify(out,null,2));
    say('⬅ Response: status **'+st+' '+stText+'**'+(out==null?'':' with JSON')+'.');await ln.send(st+' '+stText,-1,st<300?'res':'err');ln.on('r',0);
    say(st===404?'**404 Not Found**: that address or id does not exist.':AFTER[M]);await wait(root,900)}
  go.onclick=()=>once(root,req);
  // the full story: read, create, update, delete (CRUD) on the same list
  story(root,async()=>{data=START();next=3;drawDb();
    for(const M of ['GET','POST','PUT','DELETE']){m.value=M;preset();await wait(root,300);await req()}
    m.value='GET';preset();say('The four methods = **CRUD**: POST **C**reate, GET **R**ead, PUT **U**pdate, DELETE **D**elete. One URL, four actions.')})});

/* 25. PHP foreach loop */
WP.lab('foreach',{title:'PHP arrays and foreach',icon:'🔁',week:6,desc:'Watch foreach visit every key => value pair of an associative array.'},(root)=>{
  const arr=[['name','Ayesha'],['semester','7'],['city','Okara'],['cgpa','3.6']];
  const code=el('pre','console');code.textContent='$student = ["name" => "Ayesha", "semester" => 7, "city" => "Okara", "cgpa" => 3.6];\nforeach ($student as $key => $value) {\n    echo "$key: $value<br>";\n}';root.appendChild(code);
  const st=el('div','vz-stage');st.innerHTML='<div class="vz-row">'+arr.map((a,i)=>'<span class="chip" data-i="'+i+'"><b>"'+a[0]+'"</b> => '+a[1]+'</span>').join('')+'</div><div class="kv" style="margin-top:8px"><span>$key</span><span data-k>—</span><span>$value</span><span data-v>—</span></div>';root.appendChild(st);
  const out=el('div','minipage');out.style.marginTop='8px';root.appendChild(out);const r=row(root);const go=btn('▶ Run the loop','pri');r.appendChild(go);const say=cap(root);say('An **associative array** stores named keys. `foreach` visits them in order.');
  go.onclick=()=>once(root,async()=>{out.innerHTML='';for(let i=0;i<arr.length;i++){$$('.chip',st).forEach((c,j)=>c.classList.toggle('on',j===i));$('[data-k]',st).textContent='"'+arr[i][0]+'"';$('[data-v]',st).textContent=arr[i][1];say('Round '+(i+1)+': `$key` = '+arr[i][0]+', `$value` = '+arr[i][1]+' → echo one line.');await wait(root,900);const d=el('div','row');d.style.animation='rowIn .35s';d.textContent=arr[i][0]+': '+arr[i][1];out.appendChild(d);await wait(root,600)}
    $$('.chip',st).forEach(c=>c.classList.remove('on'));say('No more elements, so the loop ends. 4 elements → 4 rounds.')})});

/* 26. Event loop of a form validation */
WP.lab('validate',{title:'Client-side validation flow',icon:'✅',week:5,desc:'See how onsubmit="return validateForm()" lets the form go or stops it.'},(root)=>{
  const r=row(root);const n=el('input','vz-in');n.placeholder='Name';const p=el('input','vz-in');p.placeholder='Phone 03xxxxxxxxx';const go=btn('Submit','pri');r.append(n,p,go);
  const steps=el('div','states','<div>1<br>onsubmit fires</div><div>2<br>check name</div><div>3<br>check phone regex</div><div>4<br>return true/false</div><div>5<br>sent to server?</div>');root.appendChild(steps);const say=cap(root);say('Leave a box empty or type a wrong phone, then press Submit.');
  async function check(){const d=$$('div',steps);d.forEach(x=>x.className='');const set=(i)=>d.forEach((x,j)=>{x.classList.toggle('on',j===i);x.classList.toggle('done',j<i&&!x.classList.contains('bad'))});const fail=i=>{d[i].classList.add('bad')};
    set(0);say('The browser calls `validateForm()` **before** sending anything.');await wait(root,1000);
    set(1);if(n.value.trim()===''){fail(1);say('❌ `name.trim() === ""` → `alert("Name is required")` and **return false**.');await wait(root,1100);set(3);fail(3);say('The function returns **false**.');await wait(root,800);set(4);fail(4);say('🛑 Because the function returned **false**, the form is **not sent**. No server trip wasted.');await wait(root,900);return}
    say('✔ Name is filled.');await wait(root,900);set(2);if(!/^03\d{9}$/.test(p.value)){fail(2);say('❌ `/^03\\d{9}$/.test(phone)` is **false** → alert and **return false**.');await wait(root,1100);set(3);fail(3);say('The function returns **false**.');await wait(root,800);set(4);fail(4);say('🛑 Form stopped. The user fixes the phone and tries again.');await wait(root,900);return}
    say('✔ Phone matches the pattern `03` + 9 digits.');await wait(root,900);set(3);say('Everything is valid → **return true**.');await wait(root,900);set(4);d[4].classList.add('done');say('✅ The browser sends the form to the server (PHP should **check again** — users can switch off JavaScript).');await wait(root,900)}
  go.onclick=()=>once(root,check);
  // the full story: empty name → wrong phone → everything correct
  story(root,async()=>{n.value='';p.value='';say('Try 1: both boxes are **empty**. Submit…');await wait(root,1200);await check();
    n.value='Ali';p.value='12345';say('Try 2: the name is filled, but the phone is **12345**. Submit…');await wait(root,1300);await check();
    p.value='03001234567';say('Try 3: name **Ali** and phone **03001234567**. Submit…');await wait(root,1300);await check()})});
})();
