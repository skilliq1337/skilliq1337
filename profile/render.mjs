import fs from 'node:fs';
const cfg = JSON.parse(fs.readFileSync('profile/config.json'));
const file = 'profile/data/github.json';
const sample = !fs.existsSync(file);
const d = sample ? { followers:{totalCount:0}, pullRequests:{totalCount:4}, issues:{totalCount:2}, createdAt:'2025-01-01',
  contributionsCollection:{ totalCommitContributions:120, contributionCalendar:{ totalContributions:126,
    weeks:Array.from({length:53},(_,w)=>({contributionDays:Array.from({length:7},(_,i)=>({date:new Date(Date.UTC(2025,11,14)+(w*7+i)*864e5).toISOString().slice(0,10),contributionCount:(w*i+w)%9%5}))}))}},
  repositories:{totalCount:1,nodes:[{name:'sample-project',url:`https://github.com/${cfg.username}`,description:'Sample data',stargazerCount:1,primaryLanguage:{name:'JavaScript',color:'#f1e05a'},languages:{edges:[{size:1,node:{name:'JavaScript',color:'#f1e05a'}}]}}]}}
  : JSON.parse(fs.readFileSync(file));

const name = (cfg.name || cfg.username.replace(/\d+$/,'')).toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,8);
const repos = d.repositories.nodes.filter(r => r.name.toLowerCase() !== cfg.username.toLowerCase());
const projects = cfg.projects?.length ? cfg.projects : repos;
const sizes = {};
for (const r of repos) for (const e of r.languages.edges) (sizes[e.node.name] ??= {size:0,color:e.node.color||'#888'}).size += e.size;
const total = Object.values(sizes).reduce((a,b)=>a+b.size,0);
const langs = Object.entries(sizes).sort((a,b)=>b[1].size-a[1].size);
const stack = (cfg.stack.length ? cfg.stack : langs.map(l=>l[0])).slice(0,16);
const about = cfg.about.length ? cfg.about : [repos[0] && `working on ${repos[0].name}`,
  langs[0] && `writing mostly ${langs[0][0]}`, `${d.repositories.totalCount} public repos and counting`,
  `init: joined GitHub in ${d.createdAt.slice(0,4)}`].filter(Boolean);

const themes = { dark:{bg:'#0A0F1C',bd:'#1C2740',tx:'#F3F7FF',mu:'#8FA0BF',s:['#111A2E','#162456','#193CB8','#155DFC','#51A2FF']},
  light:{bg:'#F5F8FF',bd:'#D3DFF5',tx:'#0B1430',mu:'#566689',s:['#E3ECFB','#BEDBFF','#51A2FF','#155DFC','#193CB8']} };
const esc = s => String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const cut = (s,n) => String(s??'').length>n ? String(s).slice(0,n-1)+'…' : String(s??'');
const sq = (x,y,s,f,delay) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s/5}" fill="${f}"${delay==null?'':` class="p" style="animation-delay:${delay.toFixed(2)}s"`}/>`;
const tx = (x,y,s,size,fill,extra='') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`;
const wrap = (s,n) => { const l=['']; for (const w of String(s).split(' ')) { const i=l.length-1; if ((l[i]+' '+w).trim().length>n) l.push(w); else l[i]=(l[i]+' '+w).trim(); } return l.length>2 ? [l[0],cut(l.slice(1).join(' '),n)] : l; };
const card = (w,h,t,body,label) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="'JetBrains Mono',ui-monospace,Menlo,Consolas,monospace">
<style>.p{animation:p 12s ease infinite backwards}@keyframes p{0%{opacity:0}5%,94%{opacity:1}100%{opacity:0}}@media (prefers-reduced-motion:reduce){.p{animation:none}}</style>
<rect x="1" y="1" width="${w-2}" height="${h-2}" rx="18" fill="${t.bg}" stroke="${t.bd}" stroke-width="2"/>${body}${sample&&label?tx(w-24,30,'Sample data',14,t.mu,'text-anchor="end"'):''}</svg>`;
const title = (t,s) => sq(32,28,14,t.s[3]) + tx(56,41,s,20,t.tx,'font-weight="700"');

const F = {A:'ehhvhhh',B:'uhhuhhu',C:'ehggghe',D:'uhhhhhu',E:'vgguggv',F:'vgguggg',G:'ehgnhhe',H:'hhhvhhh',I:'e44444e',J:'72222ic',K:'hikokih',L:'ggggggv',M:'hrllhhh',N:'hhpljhh',O:'ehhhhhe',P:'uhhuggg',Q:'ehhhlid',R:'uhhukih',S:'fgge11u',T:'v444444',U:'hhhhhhe',V:'hhhhha4',W:'hhhllla',X:'hha4ahh',Y:'hha4444',Z:'v1248gv',
0:'ehjlphe',1:'4c4444e',2:'eh1248v',3:'v2421he',4:'26aiv22',5:'vgu11he',6:'68guhhe',7:'v124888',8:'ehhehhe',9:'ehhf12c'};

let face = null;
if (d.avatarUrl) try {
  const sharp = (await import('sharp')).default;
  const buf = Buffer.from(await (await fetch(d.avatarUrl)).arrayBuffer());
  face = await sharp(buf).flatten({background:'#fff'}).resize(40,40).grayscale().normalise().raw().toBuffer({resolveWithObject:true});
} catch (e) { console.log('Avatar skipped:', e.message); }

const days = d.contributionsCollection.contributionCalendar.weeks.flatMap(w=>w.contributionDays);
let best=0, bestEnd=0, run=0;
days.forEach((x,i)=>{ run = x.contributionCount ? run+1 : 0; if (run>best) { best=run; bestEnd=i; } });
let cur=0; for (let i=days.length-1;i>=0;i--) { if (days[i].contributionCount) cur++; else if (i<days.length-1) break; }

let si = {};
try { si = await import('simple-icons'); } catch { console.log('simple-icons not installed'); }
const norm = s => String(s).toLowerCase().replace(/\+/g,'plus').replace(/#/g,'sharp').replace(/\./g,'dot').replace(/[^a-z0-9]/g,'');
const alias = {html:'html5',css:'css3',shell:'gnubash',vue:'vuedotjs',tailwind:'tailwindcss',nextjs:'nextdotjs',nodejs:'nodedotjs',java:'openjdk',cybersecurity:'kalilinux',packettracer:'cisco','3dsmax':'autodesk',revit:'autodeskrevit',scss:'sass',dockerfile:'docker',jupyternotebook:'jupyter'};
const icons = Object.values(si).filter(i=>i?.path);
function icon(name,x,y,size,t) {
  const n=norm(name);
  const own={fullstack:'<path d="M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    d5render:'<path d="M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
    vray:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'}[n];
  if (own) return `<g transform="translate(${x} ${y}) scale(${size/24})" fill="none" stroke="${t.s[3]}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${own}</g>`;
  const i=icons.find(i=>i.slug===(alias[n]||n));
  if (!i) return sq(x,y,size,t.s[3]);
  const [r,g,b]=[0,2,4].map(k=>parseInt(i.hex.slice(k,k+2),16)), l=(r*299+g*587+b*114)/1000;
  const fill=(t===themes.dark?l<70:l>200) ? t.tx : '#'+i.hex;
  return `<path transform="translate(${x} ${y}) scale(${size/24})" fill="${fill}" d="${i.path}"/>`;
}

function cards(t) {
  const out = {};
  let b='';
  if (face) for (let i=0;i<1600;i++) { const g=face.data[i*face.info.channels];
    const lvl = g>240 ? 0 : 1+Math.min(3,Math.floor((t===themes.dark?g:240-g)/61));
    b+=sq(40+(i%40)*8.5,40+Math.floor(i/40)*8.5,7.2,t.s[lvl],(i%40+Math.floor(i/40))*0.02); }
  const cols=name.length*6+1, x0=face?420:60, c=Math.min(22,(1220-x0)/cols);
  for (let x=0;x<cols;x++) for (let y=0;y<9;y++) {
    const ch=F[name[Math.floor((x-1)/6)]], col=(x-1)%6;
    const on = x>0 && y>0 && y<8 && col<5 && ch && (parseInt(ch[y-1],32)>>(4-col))&1;
    b+=sq(x0+x*c,50+y*c,c-3,t.s[0]); if (on) b+=sq(x0+x*c,50+y*c,c-3,t.s[3],x*0.05); }
  b+=tx(x0,310,cut(cfg.role||d.bio||'Developer',60),22,t.tx,'font-weight="700"')+tx(x0,345,cfg.location||d.location||`@${cfg.username}`,17,t.mu);
  out.header=card(1280,420,t,b);

  b=title(t,'about')+`<path d="M48 80V${80+(about.length-1)*42}" stroke="${t.s[3]}" stroke-width="3"/>`;
  about.slice(0,6).forEach((m,i)=>{ let h=0; for (const ch of m) h=(h*31+ch.charCodeAt(0))>>>0;
    b+=`<g class="p" style="animation-delay:${i*0.4}s">${sq(41,73+i*42,14,t.s[3])}${tx(76,86+i*42,h.toString(16).padStart(7,'0').slice(0,7),17,t.mu)}${tx(166,86+i*42,(i?'':'(HEAD -> main) ')+cut(m,80),17,t.tx)}</g>`; });
  out.about=card(1280,110+Math.min(about.length,6)*42,t,b,true);

  b=title(t,'stack'); stack.forEach((s,i)=>{ const x=36+(i%8)*152, y=66+Math.floor(i/8)*152;
    b+=`<g class="p" style="animation-delay:${i*0.2}s">${sq(x,y,140,t.s[0])}${icon(s,x+48,y+24,44,t)}${tx(x+70,y+114,cut(s,14),15,t.tx,'text-anchor="middle"')}</g>`; });
  out.stack=card(1280,stack.length>8?388:236,t,b,true);

  b=title(t,'stats'); [['commits',d.contributionsCollection.totalCommitContributions],['PRs',d.pullRequests.totalCount],['issues',d.issues.totalCount],['stars',repos.reduce((a,r)=>a+r.stargazerCount,0)],['repos',d.repositories.totalCount]].forEach(([l,n],i)=>{
    const h=n?Math.min(9,1+Math.round(Math.log2(n))):0, x=48+i*114;
    for (let k=0;k<h;k++) b+=sq(x+24,300-k*25,22,t.s[2+(k%3)],i*0.2+k*0.12);
    b+=tx(x+35,310-h*25,n,20,t.tx,'text-anchor="middle"')+tx(x+35,350,l,15,t.mu,'text-anchor="middle"'); });
  out.stats=card(630,380,t,b,true);

  b=title(t,'languages'); const cells=[]; let acc=0;
  for (const [,v] of langs) { acc+=v.size; while (cells.length<Math.round(acc/total*100)) cells.push(v.color); }
  for (let i=0;i<100;i++) b+=sq(36+(i%10)*28,66+Math.floor(i/10)*28,24,cells[i]||t.s[0],i*0.03);
  langs.slice(0,8).forEach(([n,v],i)=>{ b+=sq(344,76+i*34,14,v.color)+tx(368,89+i*34,`${cut(n,14)} ${Math.round(v.size/total*100)}%`,15,t.tx); });
  out.languages=card(630,380,t,b,true);

  b=title(t,'streak'); const max=Math.max(1,...days.map(x=>x.contributionCount)), off=new Date(days[0].date).getUTCDay();
  days.forEach((x,i)=>{ const k=i+off, px=36+Math.floor(k/7)*17, py=70+(k%7)*17, hot=i<=bestEnd&&i>bestEnd-best;
    b+=sq(px,py,14,t.s[x.contributionCount?Math.ceil(x.contributionCount/max*4):0],Math.floor(k/7)*0.03);
    if (hot) b+=sq(px,py,14,t.s[4],2+(i-bestEnd+best)*0.15); });
  [['total',d.contributionsCollection.contributionCalendar.totalContributions],['current streak',cur],['longest streak',best]].forEach(([l,n],i)=>{
    b+=tx(970,92+i*48,n,28,t.s[3],'font-weight="700"')+tx(1050,90+i*48,l,15,t.mu); });
  if (best) b+=tx(36,215,`longest: ${days[bestEnd-best+1].date} to ${days[bestEnd].date}`,14,t.mu);
  out.streak=card(1280,240,t,b,true);

  projects.slice(0,4).forEach((r,i)=>{ out['project'+i]=card(630,170,t,title(t,cut(r.name,38))+wrap(r.description||'No description yet',58).map((l,j)=>tx(32,76+j*24,l,16,t.mu)).join('')
    +sq(32,122,14,r.primaryLanguage?.color||t.s[3])+tx(56,135,r.tags||r.primaryLanguage?.name||'code',15,t.tx),true); });
  for (const k of ['github',...Object.keys(cfg.links)]) out['link-'+k]=card(300,70,t,icon(k,28,23,24,t)+tx(62,42,k,20,t.tx));
  b=tx(40,52,'$ git push origin main',20,t.tx); for (let i=0;i<60;i++) b+=sq(40+i*20,70,16,t.s[0])+sq(40+i*20,70,16,t.s[3],i*0.07);
  b+=`<g class="p" style="animation-delay:4.5s">${tx(40,122,'Everything up-to-date',17,t.mu)}</g>`;
  out.footer=card(1280,145,t,b);
  return out;
}

fs.rmSync('cards',{recursive:true,force:true}); fs.mkdirSync('cards');
let keys=[];
for (const [mode,t] of Object.entries(themes)) for (const [k,svg] of Object.entries(cards(t))) {
  fs.writeFileSync(`cards/${k}-${mode}.svg`,svg); if (mode==='dark') keys.push(k); }
const pic=(k,w,url)=>{ const p=`<picture><source media="(prefers-color-scheme: dark)" srcset="cards/${k}-dark.svg"><img src="cards/${k}-light.svg" width="${w}" alt="${k}"></picture>`; return url?`<a href="${esc(url)}">${p}</a>`:p; };
const full=['header','about','stack'].map(k=>pic(k,'100%'));
fs.writeFileSync('README.md',[...full, pic('stats','49%')+' '+pic('languages','49%'), pic('streak','100%'),
  projects.slice(0,4).map((r,i)=>pic('project'+i,'49%',r.url)).join(' '),
  keys.filter(k=>k.startsWith('link-')).map(k=>pic(k,'23%',k==='link-github'?`https://github.com/${cfg.username}`:cfg.links[k.slice(5)])).join(' '),
  pic('footer','100%')].map(x=>`<p align="center">${x}</p>`).join('\n')+'\n');
