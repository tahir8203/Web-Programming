/* Checks every week file: loads it, then reports code lines that have no explanation, bad line ranges,
   bad quiz answers and unknown animation types.  Usage:  node tools/check-weeks.js [w02 w03 ...] */
const fs=require('fs'),path=require('path'),vm=require('vm');
const dir=path.join(__dirname,'..','assets','weeks');
const labsSrc=fs.readFileSync(path.join(__dirname,'..','assets','labs.js'),'utf8');
const LABS=new Set([...labsSrc.matchAll(/WP\.lab\('([\w-]+)'/g)].map(m=>m[1]));
const files=(process.argv.slice(2).length?process.argv.slice(2).map(f=>f.replace(/\.js$/,'')+'.js'):fs.readdirSync(dir).filter(f=>/^w\d+\.js$/.test(f)));
let problems=0;const warn=(f,m)=>{problems++;console.log(f+': '+m)};
for(const f of files){const weeks={};const ctx={WP:{week:(n,d)=>{d.n=n;weeks[n]=d}},console};
  try{vm.runInNewContext(fs.readFileSync(path.join(dir,f),'utf8'),ctx,{filename:f})}catch(e){warn(f,'LOAD ERROR '+e.message);continue}
  const ws=Object.values(weeks);if(!ws.length){warn(f,'no WP.week call');continue}
  for(const w of ws){
    ['title','summary','lessons','quiz','lab'].forEach(k=>{if(!w[k])warn(f,'missing '+k)});
    (w.lessons||[]).forEach((L,li)=>{
      (Array.isArray(L.viz)?L.viz:L.viz?[L.viz]:[]).forEach(v=>{if(!LABS.has(v.type))warn(f,'lesson '+(li+1)+': unknown viz '+v.type)});
      (Array.isArray(L.code)?L.code:L.code?[L.code]:[]).forEach((c,ci)=>{const tag='lesson '+(li+1)+' code '+(ci+1)+' ('+(c.file||'?')+')';
        const src=String(c.src||'').replace(/^\n+|\s+$/g,'');const lines=src.split('\n');const cov=new Array(lines.length+1).fill(false);
        if(!c.lines||!c.lines.length){warn(f,tag+': no line explanations');return}
        c.lines.forEach(x=>{const r=String(x[0]).split('-').map(Number);const a=r[0],b=r[1]||r[0];if(!a||b<a||b>lines.length)warn(f,tag+': bad range '+x[0]+' (code has '+lines.length+' lines)');for(let i=a;i<=b&&i<=lines.length;i++)cov[i]=true;if(!x[1])warn(f,tag+': empty explanation at '+x[0])});
        lines.forEach((l,i)=>{if(l.trim()&&!cov[i+1])warn(f,tag+': line '+(i+1)+' not explained: '+l.trim().slice(0,60))});
        const run=c.run||(['html','css'].includes(c.lang||'html')?'build':c.lang==='js'?'js':'server');
        if(run==='server'&&c.output==null&&c.html==null&&!c.server&&!c.lines.some(x=>x[2]!=null))warn(f,tag+': server code has no output/html');
      })});
    (w.quiz||[]).forEach((q,i)=>{if(!Array.isArray(q)||q.length<3||!Array.isArray(q[1])||q[2]<0||q[2]>=q[1].length)warn(f,'quiz '+(i+1)+' malformed')});
  }
  console.log(f+': '+ws.map(w=>'week '+w.n+' — '+(w.lessons||[]).length+' lessons, '+(w.quiz||[]).length+' quiz').join('; ')||'');
}
/* every lesson needs its "In simple words" text (assets/simple.js, or simple:'…' in the lesson) */
if(!process.argv.slice(2).length){const sctx={WP:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','assets','simple.js'),'utf8'),sctx);const SIM=sctx.WP.SIMPLE||{};const ectx={WP:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','assets','examples.js'),'utf8'),ectx);const EXS=ectx.WP.EXAMPLES||{};
  for(const f of files){const weeks={};vm.runInNewContext(fs.readFileSync(path.join(dir,f),'utf8'),{WP:{week:(n,d)=>{weeks[n]=d}},console});
    for(const n in weeks){const ls=weeks[n].lessons||[],sm=SIM[n]||[];ls.forEach((L,i)=>{if(!L.simple&&!sm[i])warn(f,'lesson '+(i+1)+' has no "In simple words" text');if(!L.example&&!(EXS[n]||[])[i])warn(f,'lesson '+(i+1)+' has no "Simple example" text')});if((EXS[n]||[]).length>ls.length)warn(f,'examples.js has too many texts for week '+n);if(sm.length>ls.length)warn(f,'simple.js has '+sm.length+' texts for week '+n+' but the week has '+ls.length+' lessons')}}}
console.log(problems?problems+' problem(s)':'All good');process.exitCode=problems?1:0;
