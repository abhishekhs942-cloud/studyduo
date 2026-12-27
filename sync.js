(()=>{
const h=(t,a={},...c)=>{const e=Object.assign(document.createElement(t),a);e.append(...c);return e};
const L=(k,d)=>{try{return JSON.parse(localStorage.getItem('x_'+k))??d}catch{return d}};
const B=(t,f)=>h('button',{type:'button',className:'sec-btn',textContent:t,onclick:f});
const I=(p,type='text')=>h('input',{placeholder:p,type,style:'padding:10px;width:100%;margin:4px 0'});
const day=(n=0)=>new Date(Date.now()+n*864e5).toLocaleDateString('en-CA');
const box=h('div',{className:'card',style:'padding:14px'}),msg=h('p',{role:'status'});
document.querySelector('#view-home').prepend(box);
const show=(...c)=>box.replaceChildren(h('b',{textContent:'Study together'}),...c,msg);
const fail=e=>msg.textContent=e.message||'Something went wrong.';
const load=f=>new Promise((ok,no)=>document.head.append(h('script',{src:`https://www.gstatic.com/firebasejs/10.12.2/firebase-${f}-compat.js`,onload:ok,onerror:()=>no(new Error('No internet. Shared items will load when you are online.'))})));
const cfg=L('fb',null);
if(!cfg){const t=h('textarea',{rows:5,style:'width:100%',placeholder:'Paste your Firebase config here'});
return show(t,B('Save',()=>{const c={};['apiKey','authDomain','projectId','appId'].forEach(k=>c[k]=t.value.match(new RegExp(k+`["']?\\s*:\\s*["']([^"']+)`))?.[1]);if(!c.apiKey||!c.projectId)return msg.textContent='That does not look like the full config.';localStorage.setItem('x_fb',JSON.stringify(c));location.reload()}))}
(async()=>{
await load('app');await load('auth');await load('firestore');
firebase.initializeApp(cfg);const auth=firebase.auth(),db=firebase.firestore();db.enablePersistence().catch(()=>{});
let stop=[];
auth.onAuthStateChanged(u=>{stop.forEach(f=>f());stop=[];
if(!u){const e=I('Email','email'),p=I('Password','password');return show(e,p,B('Sign in',()=>auth.signInWithEmailAndPassword(e.value.trim(),p.value).catch(fail)),B('Change config',()=>{localStorage.removeItem('x_fb');location.reload()}))}
const people=h('div'),list=h('div'),name=I('Your name'),task=I('Add a shared task');name.value=L('name','');
const push=()=>{const a=L('act',{}),mine=L('tasks',[]).filter(x=>x.d===day()),m=L('mocks',[])[0];let s=0;for(let i=a[day()]?0:-1;a[day(i)];i--)s++;
db.doc('people/'+u.uid).set({name:L('name','')||u.email.split('@')[0],day:day(),streak:s,done:mine.filter(x=>x.ok).length,total:mine.length,mock:m?m.s+'/'+m.o:''}).catch(fail)};
name.onchange=()=>{localStorage.setItem('x_name',JSON.stringify(name.value.trim()));push()};
show(name,people,list,task,B('Add',()=>{if(!task.value.trim())return;db.collection('tasks').add({t:task.value.trim(),ok:false,at:Date.now()}).catch(fail);task.value=''}),B('Sign out',()=>auth.signOut()));
stop.push(db.collection('people').onSnapshot(q=>people.replaceChildren(...q.docs.map(d=>{const x=d.data(),t=x.day===day();return h('p',{textContent:`${x.name}${d.id===u.uid?' (you)':''}: streak ${t||x.day===day(-1)?x.streak:0} days, ${t?x.done+'/'+x.total:'0'} tasks today${x.mock?', last mock '+x.mock:''}`})})),fail));
stop.push(db.collection('tasks').orderBy('at').onSnapshot(q=>list.replaceChildren(...q.docs.map(d=>{const x=d.data();return h('p',{},h('span',{textContent:(x.ok?'✓ ':'')+x.t+' '}),B(x.ok?'Undo':'Done',()=>d.ref.update({ok:!x.ok}).catch(fail)),B('Delete',()=>confirm('Delete this task for both of you?')&&d.ref.delete().catch(fail)))})),fail));
push();const timer=setInterval(push,60000);stop.push(()=>clearInterval(timer))});
})().catch(e=>{show(B('Retry',()=>location.reload()));fail(e)});
})();
