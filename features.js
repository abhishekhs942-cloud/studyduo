(()=>{
const $=s=>document.querySelector(s),L=(k,d)=>{try{return JSON.parse(localStorage.getItem('x_'+k))??d}catch{return d}},S=(k,v)=>{try{localStorage.setItem('x_'+k,JSON.stringify(v))}catch{toast('Storage is full')}};
const day=(n=0)=>new Date(Date.now()+n*864e5).toLocaleDateString('en-CA');
const h=(t,a={},...c)=>{const e=Object.assign(document.createElement(t),a);e.append(...c.flat().filter(x=>x!=null));return e};
const B=(t,f,c='sec-btn')=>h('button',{type:'button',className:c,textContent:t,onclick:f}),I=(p,a={})=>h('input',{placeholder:p,...a}),row=(...c)=>h('div',{className:'xr'},c);
document.head.append(h('style',{textContent:`.xr{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.xr>span{flex:1;min-width:120px;overflow-wrap:anywhere}
dialog.x,#lock{width:100%;max-width:640px;height:100%;max-height:100%;margin:auto;border:0;padding:16px;background:var(--bg);color:var(--text);overflow:auto}
.x input,.x select,.x textarea,#home input{font:inherit;padding:10px;border:1px solid var(--border-strong);border-radius:8px;background:var(--card);color:var(--text);max-width:100%}
.sec-btn,.btn-primary{min-height:44px}canvas{max-width:100%}
#toast2{position:fixed;left:12px;right:12px;bottom:90px;padding:12px;background:var(--card);border:1px solid var(--border-strong);border-radius:8px;z-index:99}
html.light{--bg:#F6F7F9;--surface:#fff;--card:#fff;--card-hover:#eef1f5;--border:#dde1e7;--border-strong:#c5ccd6;--text:#141920;--muted:#526071;--cyan:#2857B8;--blue:#2857B8}html.light .pill-btn.active,html.light .btn-primary{color:#fff}`}));
function toast(m,act,fn){$('#toast2')?.remove();const t=h('div',{id:'toast2',role:'status'},row(h('span',{textContent:m}),act&&B(act,()=>{t.remove();fn()})));(document.querySelector('dialog[open]')||document.body).append(t);setTimeout(()=>t.remove(),7000)}
function sheet(title,...body){const d=h('dialog',{className:'x'},row(h('span',{},h('b',{textContent:title})),B('Back',()=>history.back())),...body);document.body.append(d);d.showModal();history.pushState({x:1},'');d.oncancel=e=>{e.preventDefault();history.back()};return d}
addEventListener('popstate',()=>{const d=[...document.querySelectorAll('dialog.x')].pop();d?.remove()});
const redo=f=>{const d=[...document.querySelectorAll('dialog.x')].pop();d?.remove();history.back();setTimeout(f,50)};
const act=()=>{const a=L('act',{});a[day()]=(a[day()]||0)+1;S('act',a)};
const db=new Promise((ok,no)=>{const r=indexedDB.open('chsl-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{autoIncrement:true});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const run=async(m,fn)=>{const d=await db;return new Promise((ok,no)=>{const t=d.transaction('f',m),q=fn(t.objectStore('f'));t.oncomplete=()=>ok(q?.result);t.onabort=t.onerror=()=>no(t.error)})};
const all=async()=>{const k=await run('readonly',s=>s.getAllKeys()),v=await run('readonly',s=>s.getAll());return v.map((r,i)=>({cat:'Notes',sub:'',...(r instanceof Blob?{file:r}:r),id:k[i]}))};
const put=({id,...r})=>run('readwrite',s=>id==null?s.add(r):s.put(r,id));
const save=(blob,name)=>{const a=h('a',{href:URL.createObjectURL(blob),download:name});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
const lib=()=>window.pdfjsLib?Promise.resolve():new Promise((ok,no)=>document.head.append(h('script',{src:PDF+'pdf.min.js',onload:ok,onerror:no})));
const PDF='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
async function view(r){S('last',{file:r.id});const f=r.file,box=h('div');
if(f.type.startsWith('image/'))box.append(h('img',{src:URL.createObjectURL(f),style:'max-width:100%'}));
else if(f.type!=='application/pdf')return save(f,f.name);
sheet(f.name,B('Save copy',()=>save(f,f.name)),box);
if(f.type==='application/pdf')try{await lib();pdfjsLib.GlobalWorkerOptions.workerSrc=PDF+'pdf.worker.min.js';const p=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;let n=0;const more=B('More pages',async()=>{for(let i=0;i<5&&n<p.numPages;i++){const g=await p.getPage(++n),w=g.getViewport({scale:1}).width,v=g.getViewport({scale:Math.min(2.5,1200/w)}),c=h('canvas',{width:v.width,height:v.height});box.insertBefore(c,more);await g.render({canvasContext:c.getContext('2d'),viewport:v}).promise}if(n>=p.numPages)more.remove()});box.append(more);more.click()}catch{box.append('Could not open this PDF here. Use Save copy. The viewer needs internet the first time.')}}
const CATS=['PYQs','Solutions','Notes'];
async function files(cat='PYQs'){const sel=h('select',{},CATS.map(c=>h('option',{textContent:c,selected:c===cat}))),sub=I('Subject'),q=I('Search files'),list=h('div'),list_=await all();
const up=I('',{type:'file',multiple:true,onchange:async()=>{try{for(const f of up.files)await put({file:f,cat:sel.value,sub:sub.value.trim()});act();redo(()=>files(sel.value))}catch{toast('Could not save. Check free storage.')}}});
const draw=()=>{list.replaceChildren();CATS.forEach(c=>{const m=list_.filter(r=>r.cat===c&&(r.file.name+r.sub).toLowerCase().includes(q.value.toLowerCase())).sort((a,b)=>(b.star|0)-(a.star|0)||a.sub.localeCompare(b.sub));if(m.length)list.append(h('h3',{textContent:c}),...m.map(r=>row(h('span',{textContent:(r.sub?r.sub+': ':'')+r.file.name}),B('Open',()=>view(r)),B(r.star?'★':'☆',async()=>{r.star=!r.star;await put(r);draw()}),B('Delete',async()=>{await run('readwrite',s=>s.delete(r.id));list_.splice(list_.indexOf(r),1);draw();toast('Deleted','Undo',async()=>{await put(r);list_.push(r);draw()})}))))});if(!list.children.length)list.append('No files yet. Add your first PYQ.')};
q.oninput=draw;sheet('Library',row(sel,sub),up,row(q),list);draw()}
const vids=()=>typeof SSC_VIDEOS==='undefined'?[]:SSC_VIDEOS;
const mist=()=>typeof state==='undefined'?[]:state.mistakes||[];
const text=o=>Object.entries(o).filter(([k,v])=>typeof v==='string'&&!/id|date|created/i.test(k)).map(x=>x[1]).join(' | ');
function openVid(v){S('last',{vid:v.id});act();open(v.url||v.link||'https://www.youtube.com/results?search_query='+encodeURIComponent(v.title),'_blank')}
async function search(){const q=I('Videos, files, mistakes'),out=h('div'),fs=await all(),marks=L('marks',[]);
const draw=()=>{const s=q.value.toLowerCase(),hit=t=>t.toLowerCase().includes(s);out.replaceChildren(...vids().filter(v=>s?hit(v.title+v.topic):marks.includes(v.id)).slice(0,30).map(v=>row(h('span',{textContent:v.title}),B('Watch',()=>openVid(v)),B(marks.includes(v.id)?'★':'☆',()=>{const i=marks.indexOf(v.id);i<0?marks.push(v.id):marks.splice(i,1);S('marks',marks);draw()}))),...(s?fs.filter(r=>hit(r.file.name+r.sub)).map(r=>row(h('span',{textContent:r.file.name}),B('Open',()=>view(r)))):[]),...(s?mist().map(text).filter(hit).map(t=>h('p',{textContent:t})):[]))};
q.oninput=draw;sheet('Search and bookmarks',row(q),out);draw()}
function revise(){const r=L('rev',{}),gap=[1,3,7,15,30],due=mist().map(m=>({k:String(m.id??text(m)),t:text(m)})).filter(x=>!r[x.k]||r[x.k].due<=day());
sheet('Revision due',due.length?due.map(x=>{const e=h('div',{},h('p',{textContent:x.t}));const set=ok=>{const n=ok?Math.min((r[x.k]?.n??-1)+1,4):0;r[x.k]={n,due:day(gap[n])};S('rev',r);act();e.remove()};e.append(row(B('Remembered',()=>set(1)),B('Forgot',()=>set(0))));return e}):h('p',{textContent:'Nothing due. Mistakes you save appear here.'}))}
function mocks(){const m=L('mocks',[]),a=I('Score',{type:'number'}),b=I('Out of',{type:'number'}),w=I('Weak topics, comma separated'),n={};m.forEach(x=>x.w.split(',').map(s=>s.trim()).filter(Boolean).forEach(t=>n[t]=(n[t]||0)+1));
sheet('Mock tests',row(a,b),row(w),B('Save score',()=>{if(!(+b.value>0)||a.value==='')return toast('Enter score and total');m.unshift({d:day(),s:+a.value,o:+b.value,w:w.value});S('mocks',m);act();redo(mocks)}),h('p',{textContent:'Weakest: '+(Object.entries(n).sort((x,y)=>y[1]-x[1]).slice(0,3).map(x=>x[0]).join(', ')||'none yet')}),m.map((x,i)=>row(h('span',{textContent:`${x.d}: ${x.s}/${x.o} (${Math.round(x.s/x.o*100)}%)`}),B('Delete',()=>{const [g]=m.splice(i,1);S('mocks',m);redo(mocks);setTimeout(()=>toast('Deleted','Undo',()=>{m.splice(i,0,g);S('mocks',m);redo(mocks)}),120)}))))}
function ai(){const k=I('Gemini API key',{type:'password',value:L('key','')}),md=I('Model',{value:L('model','gemini-flash-latest')}),q=h('textarea',{rows:4,style:'width:100%',placeholder:'Ask a study question'}),out=h('p',{style:'white-space:pre-wrap'});
sheet('Study assistant',h('p',{textContent:'Your key stays on this phone. Questions are sent to Google. Check answers against your books.'}),row(k,md),q,B('Ask',async()=>{S('key',k.value.trim());S('model',md.value.trim());if(!navigator.onLine)return out.textContent='No internet.';out.textContent='Thinking...';try{const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${md.value.trim()}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':k.value.trim()},body:JSON.stringify({contents:[{parts:[{text:q.value}]}]})}),j=await r.json();out.textContent=j.candidates?.[0]?.content?.parts?.map(p=>p.text).join('')||j.error?.message||'No answer.'}catch{out.textContent='Request failed. Try again.'}},'btn-primary'),out)}
const b64=f=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(f)});
async function backup(){const ls={...localStorage};delete ls.x_key;delete ls.x_pin;const fs=[];for(const r of await all())fs.push({...r,id:undefined,name:r.file.name,file:await b64(r.file)});save(new Blob([JSON.stringify({ls,fs})]),'study-backup-'+day()+'.json');S('backed',day())}
async function restore(f){try{const j=JSON.parse(await f.text());if(!j.ls||!j.fs)throw 0;if(!confirm('Replace progress and add the backed up files?'))return;for(const {name,file,id,...r} of j.fs){const x=await(await fetch(file)).blob();await put({...r,file:new File([x],name,{type:x.type})})}Object.entries(j.ls).forEach(([k,v])=>localStorage.setItem(k,v));location.reload()}catch{toast('That backup could not be restored')}}
const hash=async p=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p)))].join('.');
function look(){const c=L('look',{});document.documentElement.classList.toggle('light',!!c.light);document.body.style.zoom=c.size||1}
function settings(){const c=L('look',{}),pin=I('New PIN, empty to remove',{type:'password',inputMode:'numeric'}),up=I('',{type:'file',accept:'.json',onchange:()=>restore(up.files[0])}),size=h('select',{onchange:()=>{c.size=+size.value;S('look',c);look()}},[[1,'Normal'],[1.12,'Large'],[1.25,'Larger']].map(([v,t])=>h('option',{value:v,textContent:t,selected:v==c.size})));
sheet('Settings',row(B('Light or dark',()=>{c.light=!c.light;S('look',c);look()}),size),row(pin,B('Set PIN',async()=>{S('pin',pin.value?await hash(pin.value):'');toast(pin.value?'PIN set':'PIN removed')})),h('h3',{textContent:'Backup'}),B('Back up everything',backup),h('p',{textContent:'Restore from a backup file:'}),up,h('p',{textContent:'About: version 4.0. PIN only deters casual access.'}))}
function progress(){const done=typeof state==='undefined'?{}:state.completedSsc||{},has=id=>Array.isArray(done)?done.includes(id):!!done[id],m=L('mocks',[]);
sheet('Subject progress',...[...new Set(vids().map(v=>v.subject))].map(s=>{const v=vids().filter(x=>x.subject===s),n=v.filter(x=>has(x.id)).length;return h('div',{},h('p',{textContent:`${s}: ${n} of ${v.length} videos done`}),h('progress',{value:n,max:v.length,style:'width:100%'}))}),h('p',{textContent:'Weak topics from mocks: '+([...new Set(m.flatMap(x=>x.w.split(',').map(t=>t.trim()).filter(Boolean)))].join(', ')||'none yet')}))}
function calendar(){const r=L('rev',{}),due=mist().map(x=>({t:text(x),d:r[String(x.id??text(x))]?.due||day()}));
sheet('Revision calendar',...Array.from({length:31},(_,i)=>{const d=day(i),m=due.filter(x=>i?x.d===d:x.d<=d);return m.length?h('div',{},h('h3',{textContent:i?d:'Today'}),...m.map(x=>h('p',{textContent:x.t}))):null}),due.length?null:h('p',{textContent:'Save mistakes to see revision dates.'}),B('Revise now',()=>redo(revise)))}
function drive(){const u=I('Paste your Google Drive folder link',{value:L('drive',''),style:'width:100%'}),ok=()=>u.value.startsWith('https://drive.google.com/');
sheet('Shared Drive folder',row(u),row(B('Save link',()=>{if(!ok())return toast('Paste a drive.google.com link');S('drive',u.value.trim());toast('Saved')}),B('Open folder',()=>ok()?open(u.value.trim(),'_blank'):toast('Add the link first'),'btn-primary')))}
async function edit(){const fs=await all();sheet('Edit files',...fs.map(r=>{const n=I('Name',{value:r.file.name}),s=I('Subject',{value:r.sub}),c=h('select',{},CATS.map(x=>h('option',{textContent:x,selected:x===r.cat})));
return h('div',{},row(n),row(s,c,B('Save',async()=>{if(!n.value.trim())return toast('Enter a name');try{r.file=new File([r.file],n.value.trim(),{type:r.file.type});r.sub=s.value.trim();r.cat=c.value;await put(r);toast('Saved')}catch{toast('Could not save')}})))}),fs.length?null:h('p',{textContent:'No files yet.'}))}
const home=h('div',{id:'home',className:'card',style:'padding:14px'});
function draw(){const a=L('act',{}),tasks=L('tasks',[]),exam=L('exam',''),last=L('last',null),t=I('Add a task for today'),d=I('',{type:'date',value:exam,onchange:()=>{S('exam',d.value);draw()}});
let streak=0;for(let i=a[day()]?0:-1;a[day(i)];i--)streak++;const wk=[-6,-5,-4,-3,-2,-1,0].map(i=>a[day(i)]||0),max=Math.max(...wk,1),mine=tasks.filter(x=>x.d===day()),left=Math.ceil((new Date(exam)-new Date(day()))/864e5);
home.replaceChildren(h('b',{textContent:exam?(left>=0?left+' days to exam':'Exam date has passed'):'Set your exam date'}),row(d),
h('div',{textContent:`Streak: ${streak} days. Today: ${mine.filter(x=>x.ok).length}/${mine.length} tasks.`}),
h('div',{style:'display:flex;gap:4px;align-items:flex-end;height:48px;margin:8px 0',ariaLabel:'Activity in the last 7 days: '+wk.join(', ')},wk.map(v=>h('i',{style:`flex:1;height:${4+v/max*44}px;background:var(--cyan)`}))),
...mine.map(x=>row(h('span',{textContent:(x.ok?'✓ ':'')+x.t}),B(x.ok?'Undo':'Done',()=>{x.ok=!x.ok;S('tasks',tasks);if(x.ok)act();draw()}))),
row(t,B('Add',()=>{if(t.value.trim()){tasks.push({d:day(),t:t.value.trim()});S('tasks',tasks);draw()}})),
row(last&&B('Continue where you left off',async()=>{if(last.vid){const v=vids().find(v=>v.id===last.vid);v&&openVid(v)}else{const r=(await all()).find(r=>r.id===last.file);r?view(r):toast('That file was deleted')}},'btn-primary')),
row(B('Library',()=>files()),B('Search',search),B('Revise',revise),B('Mock tests',mocks),B('Assistant',ai),B('Settings',settings),B('Progress',progress),B('Calendar',calendar),B('Drive folder',drive),B('Edit files',edit)))}
look();$('#view-home').prepend(home);draw();setInterval(()=>{if(!document.querySelector('dialog[open]')&&!home.contains(document.activeElement))draw()},15000);
navigator.storage?.persist?.();
addEventListener('offline',()=>toast('Offline. Saved files still work.'));
document.querySelectorAll('.nav-btn').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.view!=='home')history.pushState({v:1},'')}));
addEventListener('popstate',()=>{if(!document.querySelector('dialog'))$('.nav-btn[data-view=home]')?.click()});
if(L('pin','')){const p=I('PIN',{type:'password',inputMode:'numeric'}),l=h('dialog',{id:'lock',oncancel:e=>e.preventDefault()},h('b',{textContent:'Enter PIN'}),row(p,B('Unlock',async()=>{if(await hash(p.value)===L('pin')){l.remove()}else p.value=''})));document.body.append(l);l.showModal();l.addEventListener('close',()=>l.isConnected&&l.showModal())}
else if(!L('seen')){S('seen',1);sheet('Welcome',h('p',{textContent:'Add your PYQs in Library, set your exam date, and back up from Settings once a week.'}))}
if(mist().length+(L('mocks',[]).length)&&(!L('backed')||L('backed')<day(-7)))toast('Time for a backup','Back up',backup);
const go=new URLSearchParams(location.search).get('go');go==='files'?files():go==='revise'?revise():0;
navigator.serviceWorker?.ready.then(r=>{const ask=()=>r.waiting&&toast('Update available','Update',()=>{navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload());r.waiting.postMessage('skip')});ask();r.onupdatefound=()=>{const w=r.installing;w.onstatechange=()=>w.state==='installed'&&ask()}});
})();
