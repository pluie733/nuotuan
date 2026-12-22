'use strict';
/* ===== 糯团派对 NUOTUAN PARTY — original game ===== */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
function srand(s){return()=>{s=(s*16807)%2147483647;return s/2147483647}}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- looks ---------- */
const COLORS=[['奶白','#fbf6ef'],['樱粉','#f7c6d3'],['抹茶','#cfe5c1'],['香芋','#d9c8ef'],['蜜桃','#ffd3b8'],['天空','#c7def5'],['芝士','#fbe7a1'],['可可','#c9a892']];
const HATS=[['none','嫩芽'],['bunny','兔耳'],['bow','蝴蝶结'],['beanie','毛线帽'],['cat','猫耳'],['crown','小王冠'],['scarf','围巾']];
const BOTNAMES=['小汤圆','麻薯','豆沙','年糕','雪团','芋圆','米糍','桂花糕','奶冻','栗子','青团','糖霜'];
const KEY='nuotuan_v1';
let ME=JSON.parse(localStorage.getItem(KEY)||'null')||{name:'周迟',id:String(Math.floor(1e8+Math.random()*9e8)),color:1,hat:2,chars:[]};
function saveMe(){localStorage.setItem(KEY,JSON.stringify(ME))}
const lookOf=o=>({c:COLORS[o.color%COLORS.length][1],h:HATS[o.hat%HATS.length][0]});

/* ---------- 3D mochi ---------- */
const MAT={};function mat(c,o){const k=c+JSON.stringify(o||{});if(!MAT[k])MAT[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:0},o||{}));return MAT[k]}
const GEO={};function geo(k,f){return GEO[k]||(GEO[k]=f())}
function labelSprite(text,bg,fg){const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c=cv.getContext('2d');c.font='600 30px -apple-system,PingFang SC,sans-serif';const w=Math.min(240,c.measureText(text).width+28);c.fillStyle=bg||'rgba(255,255,255,.85)';const x=(256-w)/2;c.beginPath();c.roundRect?c.roundRect(x,10,w,44,22):c.rect(x,10,w,44);c.fill();c.fillStyle=fg||'#6d5468';c.textAlign='center';c.textBaseline='middle';c.fillText(text,128,33);const t=new THREE.CanvasTexture(cv);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(2.2,.55,1);s.renderOrder=10;return s}
function bubbleTex(sp,text){const cv=sp.userData.cv||(sp.userData.cv=document.createElement('canvas'));cv.width=512;cv.height=160;const c=cv.getContext('2d');c.clearRect(0,0,512,160);c.font='500 28px -apple-system,PingFang SC,sans-serif';
 const lines=[];let cur='';for(const ch of text){if(c.measureText(cur+ch).width>440){lines.push(cur);cur=ch}else cur+=ch}lines.push(cur);const L=lines.slice(0,3);const h=L.length*36+28;
 c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.roundRect?c.roundRect(20,150-h-14,472,h,26):c.rect(20,150-h-14,472,h);c.fill();c.beginPath();c.moveTo(240,136);c.lineTo(256,156);c.lineTo(272,136);c.fill();
 c.fillStyle='#6d5468';c.textAlign='center';L.forEach((l,i)=>c.fillText(l,256,150-h+14+i*36));
 if(sp.material.map)sp.material.map.dispose();sp.material.map=new THREE.CanvasTexture(cv);sp.material.needsUpdate=true}
function makeMochi(look,name,tagColor){
 const g=new THREE.Group(),body=new THREE.Group();g.add(body);
 const col=look.c;
 const b=new THREE.Mesh(geo('body',()=>new THREE.SphereGeometry(.6,40,28)),mat(col,{roughness:.62}));b.scale.set(1,.9,1);b.castShadow=true;b.position.y=.54;body.add(b);
 // belly highlight
 const bl=new THREE.Mesh(geo('belly',()=>new THREE.SphereGeometry(.45,24,16)),mat('#ffffff',{transparent:true,opacity:.28,roughness:.3}));bl.position.set(0,.45,.22);bl.scale.set(1,.85,.7);body.add(bl);
 const eyeM=mat('#3a2a33',{roughness:.2});
 for(const s of[-1,1]){const e=new THREE.Mesh(geo('eye',()=>new THREE.SphereGeometry(.062,16,12)),eyeM);e.position.set(s*.19,.62,.53);e.scale.set(1,1.25,.6);body.add(e);
  const hl=new THREE.Mesh(geo('hl',()=>new THREE.SphereGeometry(.02,8,6)),mat('#ffffff',{emissive:'#ffffff'}));hl.position.set(s*.19+.02,.65,.57);body.add(hl);
  const ck=new THREE.Mesh(geo('cheek',()=>new THREE.CircleGeometry(.085,20)),mat('#f59ab0',{transparent:true,opacity:.6}));ck.position.set(s*.33,.5,.47);ck.rotation.y=s*.6;body.add(ck);
  const hand=new THREE.Mesh(geo('hand',()=>new THREE.SphereGeometry(.15,16,12)),mat(col));hand.position.set(s*.58,.38,.05);hand.castShadow=true;body.add(hand);hand.name='hand'+s;
  const foot=new THREE.Mesh(geo('foot',()=>new THREE.SphereGeometry(.17,16,12)),mat(col));foot.scale.set(1,.6,1.25);foot.position.set(s*.25,.06,.05);foot.castShadow=true;g.add(foot);foot.name='foot'+s}
 const mouth=new THREE.Mesh(geo('mouth',()=>new THREE.TorusGeometry(.05,.013,6,16,Math.PI)),eyeM);mouth.position.set(0,.53,.55);mouth.rotation.z=Math.PI;body.add(mouth);
 const top=new THREE.Group();top.position.y=1.06;body.add(top);
 const h=look.h;
 if(h==='none'||h==='bow'||h==='crown'||h==='scarf'){const st=new THREE.Mesh(geo('stem',()=>new THREE.CylinderGeometry(.025,.03,.16,8)),mat('#7fae6a'));st.position.y=.06;top.add(st);
  for(const s of[-1,1]){const lf=new THREE.Mesh(geo('leaf',()=>new THREE.SphereGeometry(.13,16,10)),mat('#9fd081',{roughness:.4}));lf.scale.set(1.25,.35,.7);lf.position.set(s*.12,.16,0);lf.rotation.z=s*.35;top.add(lf)}}
 if(h==='bunny'){for(const s of[-1,1]){const ear=new THREE.Mesh(geo('ear',()=>new THREE.SphereGeometry(.12,20,14)),mat('#fffaf6'));ear.scale.set(1,2.9,.75);ear.position.set(s*.2,.25,-.02);ear.rotation.z=-s*.22;ear.castShadow=true;top.add(ear);const inn=new THREE.Mesh(geo('earin',()=>new THREE.SphereGeometry(.07,12,8)),mat('#f7b9c8'));inn.scale.set(.7,3.2,.3);inn.position.set(s*.2,.25,.08);inn.rotation.z=-s*.22;top.add(inn)}}
 if(h==='bow'||h==='scarf'&&false){}
 if(h==='bow'){const bm=mat('#f4a9bd',{roughness:.35});for(const s of[-1,1]){const w=new THREE.Mesh(geo('bowwing',()=>new THREE.ConeGeometry(.16,.3,16)),bm);w.rotation.z=s*Math.PI/2;w.position.set(s*.2,-.06,.36);w.scale.set(1,1,.5);body.add(w)}const k=new THREE.Mesh(geo('knot',()=>new THREE.SphereGeometry(.07,12,8)),bm);k.position.set(0,1.0,.36);body.add(k);body.children.forEach(c=>{if(c.geometry===GEO.bowwing)c.position.y=1.0})}
 if(h==='beanie'){const bn=new THREE.Mesh(geo('beanie',()=>new THREE.SphereGeometry(.56,32,16,0,Math.PI*2,0,Math.PI/2.2)),mat('#c9b6e6',{roughness:.9}));bn.position.y=-.36;bn.castShadow=true;top.add(bn);const rim=new THREE.Mesh(geo('rim',()=>new THREE.TorusGeometry(.5,.07,10,32)),mat('#f3edf9',{roughness:.9}));rim.rotation.x=Math.PI/2;rim.position.y=-.2;top.add(rim);const pom=new THREE.Mesh(geo('pom',()=>new THREE.SphereGeometry(.14,16,10)),mat('#fffaff',{roughness:1}));pom.position.y=.2;top.add(pom)}
 if(h==='cat'){for(const s of[-1,1]){const e=new THREE.Mesh(geo('catear',()=>new THREE.ConeGeometry(.16,.3,4)),mat(col));e.position.set(s*.3,-.06,0);e.rotation.z=-s*.35;top.add(e);const i=new THREE.Mesh(geo('catin',()=>new THREE.ConeGeometry(.08,.16,4)),mat('#f7b9c8'));i.position.set(s*.3,-.07,.06);i.rotation.z=-s*.35;top.add(i)}}
 if(h==='crown'){const cr=new THREE.Mesh(geo('crown',()=>new THREE.CylinderGeometry(.2,.18,.14,10,1,true)),mat('#f3cf6b',{metalness:.6,roughness:.3,side:THREE.DoubleSide}));cr.position.set(.18,-.04,0);cr.rotation.z=-.3;top.add(cr);for(let i=0;i<5;i++){const sp=new THREE.Mesh(geo('cspike',()=>new THREE.ConeGeometry(.04,.1,6)),mat('#f3cf6b',{metalness:.6,roughness:.3}));const a=i/5*Math.PI*2;sp.position.set(.18+Math.cos(a)*.19,.08-.06*Math.cos(a)*0,Math.sin(a)*.19);top.add(sp)}}
 if(h==='scarf'){const sc=new THREE.Mesh(geo('scarf',()=>new THREE.TorusGeometry(.5,.09,10,32)),mat('#e8798f',{roughness:.9}));sc.rotation.x=Math.PI/2;sc.position.y=.22;sc.scale.set(1,1,.9);body.add(sc);const tail=new THREE.Mesh(geo('stail',()=>new THREE.BoxGeometry(.16,.34,.06)),mat('#e8798f',{roughness:.9}));tail.position.set(.24,.08,.46);tail.rotation.z=.2;body.add(tail)}
 if(name){const lb=labelSprite(name,tagColor);lb.position.y=1.85;g.add(lb);g.userData.label=lb}
 const bub=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false}));bub.scale.set(3.4,1.06,1);bub.position.y=2.6;bub.visible=false;bub.renderOrder=11;g.add(bub);g.userData.bub=bub;
 g.userData.body=body;g.traverse(o=>{if(o.isMesh)o.castShadow=true});
 return g;
}
function animMochi(g,t,speed,air,squash){const body=g.userData.body;const run=Math.min(1,speed/7);
 const bob=Math.abs(Math.sin(t*14))*.08*run;body.position.y=bob+(air?.05:0);
 const sq=squash||0;body.scale.set(1+sq*.25,1-sq*.3,1+sq*.25);
 body.rotation.x=run*.18+(air?-.1:0);
 for(const s of[-1,1]){const f=g.getObjectByName('foot'+s);if(f){f.position.z=.05+Math.sin(t*14+(s>0?0:Math.PI))*.22*run;f.position.y=.06+Math.max(0,Math.sin(t*14+(s>0?0:Math.PI)))*.12*run+(air?.08:0)}
  const hd=body.getObjectByName('hand'+s);if(hd){hd.position.y=.38+(air?.25:0)+Math.sin(t*14+(s>0?Math.PI:0))*.05*run;hd.position.z=.05+Math.sin(t*14+(s>0?Math.PI:0))*.15*run}}}

/* ---------- layout / rotation ---------- */
const app=$('#app');let ROT=false,VW=0,VH=0;
function fit(){const w=innerWidth,h=innerHeight;ROT=h>w;VW=ROT?h:w;VH=ROT?w:h;app.style.width=VW+'px';app.style.height=VH+'px';app.style.transform=ROT?'rotate(90deg) translateY(-100%)':'none';if(R.renderer){R.renderer.setSize(VW,VH);R.cam.aspect=VW/VH;R.cam.updateProjectionMatrix()}if(PV.r)pvResize()}
function toLocal(x,y){return ROT?{x:y,y:innerWidth-x}:{x,y}}
addEventListener('resize',()=>setTimeout(fit,60));
function show(id){$$('.screen').forEach(e=>e.classList.toggle('on',e.id===id));R.active=id==='race';PV.active=id==='lobby'||$('#dress').classList.contains('on')}
let toastT;function toast(s){const t=$('#toast');t.textContent=s;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2200)}

/* ---------- lobby preview ---------- */
const PV={};
function pvInit(){const cv=$('#pv');PV.r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});PV.r.setPixelRatio(Math.min(devicePixelRatio,2));PV.s=new THREE.Scene();PV.c=new THREE.PerspectiveCamera(30,1,.1,50);PV.c.position.set(0,1.4,5.2);PV.c.lookAt(0,.7,0);
 PV.s.add(new THREE.HemisphereLight('#ffffff','#d8c4dc',.95));const d=new THREE.DirectionalLight('#fff4ef',.75);d.position.set(2,4,3);PV.s.add(d);
 const pad=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.1,.12,48),mat('#ffffff',{transparent:true,opacity:.55}));pad.position.y=-.06;PV.s.add(pad);
 pvBuild();pvResize();
 let drag=null;cv.addEventListener('pointerdown',e=>{drag={x:toLocal(e.clientX,e.clientY).x,r:PV.m.rotation.y}});addEventListener('pointermove',e=>{if(drag)PV.m.rotation.y=drag.r+(toLocal(e.clientX,e.clientY).x-drag.x)*.015});addEventListener('pointerup',()=>drag=null);
 cv.addEventListener('click',()=>{PV.jump=1});
}
function pvBuild(){if(PV.m)PV.s.remove(PV.m);PV.m=makeMochi(lookOf(ME));PV.s.add(PV.m)}
function pvResize(){const cv=$('#pv'),w=cv.clientWidth||200,h=cv.clientHeight||200;PV.r.setSize(w,h,false);PV.c.aspect=w/h;PV.c.updateProjectionMatrix()}
function pvLoop(t){if(PV.active&&PV.r){const tt=t/1000;if(PV.jump>0){PV.jump-=.03;PV.m.position.y=Math.sin((1-PV.jump)*Math.PI)*.6}else PV.m.position.y=0;if(!PV.drag)PV.m.rotation.y+=.006;animMochi(PV.m,tt,PV.jump>0?3:0,PV.jump>0,0);PV.m.userData.body.scale.y=1+Math.sin(tt*2.2)*.025;PV.r.render(PV.s,PV.c)}}

/* ---------- lobby ---------- */
function lobbyInit(){
 $('#pname').textContent=ME.name;$('#pid').textContent='糯团ID '+ME.id;
 $('#prof').onclick=()=>{const v=prompt('修改昵称（最多 10 个字）',ME.name);if(v&&v.trim()){ME.name=v.trim().slice(0,10);saveMe();$('#pname').textContent=ME.name}};
 $('#bQuick').onclick=()=>soloParty();$('#bStart').onclick=()=>soloParty();
 $('#bCreate').onclick=()=>hostRoom();$('#bJoin').onclick=()=>{const c=prompt('输入 4 位房间号');if(c)joinRoom(c.trim().toUpperCase())};
 $('#bDress').onclick=()=>openDress();$('#bChars').onclick=()=>openChars();
 const msgs=['[世界] 雪国乐园新地图有人一起吗～','[房间] 缺两只糯团，速来','[世界] 毛线帽好可爱我宣布它是本季最佳','[char] 带着自己的 char 一起跑更快乐','[系统] 冬日限定「芝士色」已上架'];let i=0;$('#ticker').textContent=msgs[0];setInterval(()=>$('#ticker').textContent=msgs[++i%msgs.length],3500);
 const q=new URLSearchParams(location.search).get('room');if(q)setTimeout(()=>{if(confirm('加入房间 '+q+'？'))joinRoom(q.toUpperCase())},600);
}
function openDress(){const d=$('#dress');d.classList.add('on');PV.active=true;
 $('#dColors').innerHTML=COLORS.map((c,i)=>`<button class="sw ${ME.color===i?'on':''}" data-i="${i}" style="background:${c[1]}"><i>${c[0]}</i></button>`).join('');
 $('#dHats').innerHTML=HATS.map((h,i)=>`<button class="chip ${ME.hat===i?'on':''}" data-i="${i}">${h[1]}</button>`).join('');
 $$('#dColors .sw').forEach(b=>b.onclick=()=>{ME.color=+b.dataset.i;saveMe();pvBuild();openDress()});
 $$('#dHats .chip').forEach(b=>b.onclick=()=>{ME.hat=+b.dataset.i;saveMe();pvBuild();openDress()});
 $('#dClose').onclick=()=>d.classList.remove('on')}

/* ---------- chars ---------- */
let editIdx=-1;
function openChars(pickMode){const m=$('#chars');m.classList.add('on');m.dataset.pick=pickMode?'1':'';
 const L=$('#charList');L.innerHTML=ME.chars.length?ME.chars.map((c,i)=>`<div class="crow"><span class="dot" style="background:${COLORS[c.color%COLORS.length][1]}"></span><div><b>${esc(c.name)}</b><i>${c.api&&c.api.key?'已接 API · '+esc(c.api.model||''):'未填 API'}</i></div>${pickMode?`<button class="pk" data-i="${i}">邀请</button>`:''}<button class="ed" data-i="${i}">编辑</button></div>`).join(''):'<p class="empty">还没有 char。点「新建 char」，贴上人设，填上你自己的 API。</p>';
 $$('#charList .ed').forEach(b=>b.onclick=()=>editChar(+b.dataset.i));
 $$('#charList .pk').forEach(b=>b.onclick=()=>{inviteChar(ME.chars[+b.dataset.i]);m.classList.remove('on')});
 $('#cNew').onclick=()=>editChar(-1);$('#cClose').onclick=()=>m.classList.remove('on');$('#cForm').classList.remove('on')}
function editChar(i){editIdx=i;const c=i>=0?ME.chars[i]:{name:'',persona:'',color:Math.floor(Math.random()*8),hat:Math.floor(Math.random()*7),api:{base:'https://api.openai.com/v1',key:'',model:'gpt-4o-mini'}};
 const f=$('#cForm');f.classList.add('on');
 $('#fName').value=c.name;$('#fPersona').value=c.persona;$('#fBase').value=c.api.base;$('#fKey').value=c.api.key;$('#fModel').value=c.api.model;$('#fColor').value=c.color;$('#fHat').value=c.hat;
 $('#fColor').innerHTML=COLORS.map((x,j)=>`<option value="${j}" ${j===c.color?'selected':''}>${x[0]}</option>`).join('');$('#fHat').innerHTML=HATS.map((x,j)=>`<option value="${j}" ${j===c.hat?'selected':''}>${x[1]}</option>`).join('');
 $('#fTest').textContent='测试一句';$('#fDel').style.display=i>=0?'':'none';
 const read=()=>({cid:c.cid||('c'+Date.now().toString(36)),name:$('#fName').value.trim().slice(0,10)||'char',persona:$('#fPersona').value.trim(),color:+$('#fColor').value,hat:+$('#fHat').value,api:{base:$('#fBase').value.trim().replace(/\/+$/,''),key:$('#fKey').value.trim(),model:$('#fModel').value.trim()}});
 $('#fSave').onclick=()=>{const v=read();if(!v.persona){toast('人设不能为空');return}if(editIdx>=0)ME.chars[editIdx]=v;else ME.chars.push(v);saveMe();openChars($('#chars').dataset.pick)};
 $('#fDel').onclick=()=>{if(confirm('删除这个 char？')){ME.chars.splice(editIdx,1);saveMe();openChars($('#chars').dataset.pick)}};
 $('#fTest').onclick=async()=>{const v=read();$('#fTest').textContent='…';try{const r=await charSay(v,[],'刚进入游戏大厅，跟大家打个招呼');$('#fTest').textContent='「'+r+'」'}catch(e){$('#fTest').textContent='失败：'+e.message}};
}
function sysPrompt(c,ownerName){return `你现在就是「${c.name}」本人，不是 AI，不是助手，不是旁白。以下是你的人设，必须一字不差地贴合：性格、说话语气、口头禅、用词习惯、对每个人的称呼和关系、你在意和讨厌的东西，全部按人设来。\n\n【人设】\n${c.persona}\n\n【当前场景】你和${ownerName||'朋友'}以及其他玩家正在玩一款叫「糯团派对」的 3D 障碍赛跑小游戏，你操控着一只叫「${c.name}」的圆滚滚糯团。是${ownerName||'朋友'}邀请你来的。\n【说话规则】\n1. 只说${c.name}此刻会说的话，像在游戏语音或聊天框里随口说的。\n2. 每次 1 到 2 句短句，总共不超过 40 个字。\n3. 不写动作、不写旁白、不加引号和括号描写、不加自己名字前缀。\n4. 绝不提到自己是 AI、模型、程序、人设或设定，也不跳出这个身份。\n5. 对游戏里刚发生的事情做出符合${c.name}性格的真实反应；人设里没写的就按${c.name}最可能的方式去说。`}
async function charSay(c,history,event,ownerName){const a=c.api||{};if(!a.key||!a.base)throw new Error('未填 API');
 const msgs=[{role:'system',content:sysPrompt(c,ownerName||ME.name)}];
 const hist=history.slice(-12).map(h=>h.name===c.name?{role:'assistant',content:h.text}:{role:'user',content:`[${h.name}]：${h.text}`});msgs.push(...hist);
 msgs.push({role:'user',content:`（游戏里刚刚发生：${event}）请以${c.name}的身份说一句。`});
 const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),20000);
 const r=await fetch(a.base+'/chat/completions',{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json','Authorization':'Bearer '+a.key},body:JSON.stringify({model:a.model||'gpt-4o-mini',messages:msgs,temperature:.9,max_tokens:120})});clearTimeout(to);
 if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();let t=(j.choices&&j.choices[0]&&(j.choices[0].message&&j.choices[0].message.content||j.choices[0].text)||'').trim();
 t=t.replace(/^[「“"']|[」”"']$/g,'').replace(new RegExp('^\\s*[\\[【]?'+c.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[\\]】]?\\s*[:：]\\s*'),'').replace(/[（(][^）)]*[）)]/g,'').replace(/\*[^*]*\*/g,'').trim();
 return t.slice(0,80)||'…'}

/* ---------- room / network ---------- */
const NET={peer:null,conns:[],host:false,code:null,online:false,myId:'me'};
let ROSTER=[];let CHAT=[];
function rosterAdd(p){if(!ROSTER.find(x=>x.id===p.id))ROSTER.push(p)}
function soloParty(){NET.online=false;NET.host=true;NET.myId='me';ROSTER=[{id:'me',name:ME.name,look:lookOf(ME),kind:'player',owner:'me'}];CHAT=[];
 for(let i=0;i<6;i++)ROSTER.push(botEntry(i));openRoom('单人派对')}
function botEntry(i){return{id:'bot'+i+Math.random().toString(36).slice(2,5),name:BOTNAMES[(i+Math.floor(Math.random()*12))%12],look:{c:COLORS[Math.floor(Math.random()*8)][1],h:HATS[Math.floor(Math.random()*7)][0]},kind:'bot',owner:NET.myId}}
function genCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<4;i++)s+=A[Math.floor(Math.random()*A.length)];return s}
function hostRoom(){if(typeof Peer==='undefined'){toast('联机组件没加载');return}NET.code=genCode();NET.host=true;NET.online=true;toast('正在创建房间…');
 const p=new Peer('nuotuan-'+NET.code,{debug:0});NET.peer=p;
 p.on('open',id=>{NET.myId=id;ROSTER=[{id,name:ME.name,look:lookOf(ME),kind:'player',owner:id}];CHAT=[];openRoom('房间 '+NET.code)});
 p.on('connection',c=>{c.on('data',d=>onData(d,c));c.on('close',()=>{NET.conns=NET.conns.filter(x=>x!==c);ROSTER=ROSTER.filter(x=>x.owner!==c.peer);broadcast({t:'roster',r:ROSTER});renderRoom()});NET.conns.push(c)});
 p.on('error',e=>{toast('联机出错：'+(e.type||e));if(e.type==='unavailable-id'){p.destroy();hostRoom()}});
}
function joinRoom(code){if(typeof Peer==='undefined'){toast('联机组件没加载');return}NET.code=code;NET.host=false;NET.online=true;toast('正在加入 '+code+'…');
 const p=new Peer({debug:0});NET.peer=p;
 p.on('open',id=>{NET.myId=id;const c=p.connect('nuotuan-'+code,{reliable:true});NET.conns=[c];
  c.on('open',()=>{c.send({t:'hello',p:{id,name:ME.name,look:lookOf(ME),kind:'player',owner:id}});ROSTER=[];CHAT=[];openRoom('房间 '+code)});
  c.on('data',d=>onData(d,c));c.on('close',()=>{toast('房主离开了房间');leaveRoom()})});
 p.on('error',e=>toast(e.type==='peer-unavailable'?'找不到房间 '+code:'联机出错：'+(e.type||e)))}
function send(m){if(!NET.online)return;if(NET.host)broadcast(m);else NET.conns[0]&&NET.conns[0].open&&NET.conns[0].send(m)}
function broadcast(m,except){for(const c of NET.conns)if(c!==except&&c.open)c.send(m)}
function onData(d,c){
 if(NET.host){
  if(d.t==='hello'){rosterAdd(d.p);broadcast({t:'roster',r:ROSTER});c.send({t:'chat',m:CHAT.slice(-20),bulk:1});sysChat(d.p.name+' 加入了房间')}
  else if(d.t==='addChar'){rosterAdd(d.p);broadcast({t:'roster',r:ROSTER});sysChat(d.p.name+' 被邀请进来了')}
  else if(d.t==='delEnt'){ROSTER=ROSTER.filter(x=>x.id!==d.id);broadcast({t:'roster',r:ROSTER})}
  else if(d.t==='chat'){addChat(d.m);broadcast(d,c)}
  else if(d.t==='st'){applyStates(d.s);broadcast(d,c)}
  else if(d.t==='fin'){onFinish(d.id,d.time);broadcast(d,c)}
  renderRoom();return}
 if(d.t==='roster'){ROSTER=d.r;renderRoom()}
 else if(d.t==='chat'){if(d.bulk)d.m.forEach(addChat);else addChat(d.m)}
 else if(d.t==='start'){startRace(d.seed)}
 else if(d.t==='st'){applyStates(d.s)}
 else if(d.t==='fin'){onFinish(d.id,d.time)}
 else if(d.t==='lobby'){if(R.on)endRace(true);show('room')}
}
function leaveRoom(){try{NET.peer&&NET.peer.destroy()}catch(e){}NET.peer=null;NET.conns=[];NET.online=false;R.on=false;show('lobby')}
function openRoom(title){show('room');$('#roomTitle').textContent=title;$('#roomCode').style.display=NET.online?'':'none';
 if(NET.online){$('#codeTxt').textContent=NET.code;$('#bCopy').onclick=()=>{const url=location.origin&&location.origin!=='null'?location.origin+location.pathname+'?room='+NET.code:'';const t=url?('来糯团派对跟我一起玩！房间号 '+NET.code+'\n'+url):('糯团派对房间号 '+NET.code);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('邀请已复制，发给好友吧')).catch(()=>prompt('复制这段发给好友',t))}}
 $('#bInviteChar').onclick=()=>openChars(true);
 $('#bAddBot').style.display=NET.host?'':'none';$('#bAddBot').onclick=()=>{if(ROSTER.length>=12){toast('房间满了');return}ROSTER.push(botEntry(ROSTER.length));if(NET.online)broadcast({t:'roster',r:ROSTER});renderRoom()};
 $('#bGo').style.display=NET.host?'':'none';$('#waitHost').style.display=NET.host?'none':'';
 $('#bGo').onclick=()=>{const seed=Math.floor(Math.random()*1e9)+1;if(NET.online)broadcast({t:'start',seed});startRace(seed)};
 $('#bLeave').onclick=()=>leaveRoom();
 const send2=()=>{const v=$('#chatIn').value.trim();if(!v)return;$('#chatIn').value='';postChat(ME.name,v,NET.myId,'player')};
 $('#chatSend').onclick=send2;$('#chatIn').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')send2()};
 renderRoom();renderChat()}
function inviteChar(c){if(ROSTER.find(x=>x.cid===c.cid&&x.owner===NET.myId)){toast(c.name+' 已经在房间里了');return}
 const p={id:NET.myId+':'+c.cid,cid:c.cid,name:c.name,look:{c:COLORS[c.color%8][1],h:HATS[c.hat%7][0]},kind:'char',owner:NET.myId,ownerName:ME.name};
 if(NET.host){rosterAdd(p);if(NET.online)broadcast({t:'roster',r:ROSTER});sysChat(c.name+' 被 '+ME.name+' 邀请进来了')}else send({t:'addChar',p});
 renderRoom();setTimeout(()=>charEvent(p.id,'被'+ME.name+'邀请进了糯团派对的房间，刚到',true),800)}
function renderRoom(){const L=$('#roster');if(!L)return;L.innerHTML=ROSTER.map(p=>`<div class="pl"><span class="dot" style="background:${p.look.c}"></span><b>${esc(p.name)}</b><i>${p.kind==='char'?'char · '+esc(p.ownerName||''):p.kind==='bot'?'糯团机器人':(p.owner===NET.myId?'我':'玩家')}</i>${(p.owner===NET.myId&&p.kind!=='player')||(NET.host&&p.kind==='bot')?`<button data-id="${esc(p.id)}">移出</button>`:''}</div>`).join('');
 $$('#roster button').forEach(b=>b.onclick=()=>{const id=b.dataset.id;if(NET.host){ROSTER=ROSTER.filter(x=>x.id!==id);if(NET.online)broadcast({t:'roster',r:ROSTER})}else send({t:'delEnt',id});ROSTER=ROSTER.filter(x=>x.id!==id);renderRoom()});
 $('#rCount').textContent=ROSTER.length+' / 12'}
function sysChat(text){postChat('系统',text,'sys','sys')}
function postChat(name,text,id,kind){const m={name,text,id,kind,ts:Date.now()};addChat(m);send({t:'chat',m});
 if(kind==='player'){for(const p of ROSTER)if(p.kind==='char'&&p.owner===NET.myId){const mention=text.includes(p.name);if(mention||Math.random()<.5)setTimeout(()=>charEvent(p.id,name+'在聊天里说：「'+text+'」',mention),400+Math.random()*900)}}}
function addChat(m){CHAT.push(m);CHAT=CHAT.slice(-60);renderChat();
 if(m.kind==='char'||m.kind==='player'){const e=R.ents&&R.ents.find(x=>x.id===m.id);if(e&&e.g)showBubble(e,m.text)}}
function renderChat(){const html=CHAT.slice(-30).map(m=>`<div class="cm ${m.kind}"><b>${esc(m.name)}</b>${esc(m.text)}</div>`).join('');$$('.chatlog').forEach(l=>{l.innerHTML=html;l.scrollTop=1e6})}
const CHARCD={};
async function charEvent(id,event,force){const p=ROSTER.find(x=>x.id===id);if(!p||p.owner!==NET.myId)return;const c=ME.chars.find(x=>x.cid===p.cid);if(!c||!c.api||!c.api.key)return;
 const now=Date.now();if(!force&&CHARCD[id]&&now-CHARCD[id]<7000)return;CHARCD[id]=now;
 try{const t=await charSay(c,CHAT.filter(m=>m.kind!=='sys'),event,ME.name);postChat(c.name,t,id,'char')}catch(e){if(force)toast(c.name+' 没接上：'+e.message)}}

/* ================= RACE ================= */
const R={};
function threeInit(){const cv=$('#cv');R.renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});R.renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));R.renderer.setSize(VW,VH);R.renderer.shadowMap.enabled=true;R.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 if(THREE.sRGBEncoding)R.renderer.outputEncoding=THREE.sRGBEncoding;
 R.cam=new THREE.PerspectiveCamera(58,VW/VH,.1,400)}
function skyTex(){const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#b9c3f2');g.addColorStop(.5,'#e7d6f1');g.addColorStop(1,'#fbe3ea');x.fillStyle=g;x.fillRect(0,0,4,256);const t=new THREE.CanvasTexture(c);return t}
function stripeTex(a,b){const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');x.fillStyle=a;x.fillRect(0,0,64,64);x.fillStyle=b;for(let i=-64;i<128;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i+8,0);x.lineTo(i+8-64,64);x.lineTo(i-64,64);x.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function buildCourse(seed){const S=new THREE.Scene();R.scene=S;const rand=srand(seed);
 S.background=skyTex();S.fog=new THREE.Fog('#efdcec',40,170);
 S.add(new THREE.HemisphereLight('#ffffff','#cdb7d6',.85));
 const sun=new THREE.DirectionalLight('#fff3ec',.85);sun.position.set(20,40,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=-30;sc.right=30;sc.top=30;sc.bottom=-30;sc.far=120;S.add(sun);S.add(sun.target);R.sun=sun;
 R.boxes=[];R.sweep=[];R.pads=[];R.tiles=[];R.discs=[];R.doors=[];R.movers=[];R.decor=[];
 const sea=new THREE.Mesh(new THREE.PlaneGeometry(600,600),mat('#f6e8ef',{roughness:.3}));sea.rotation.x=-Math.PI/2;sea.position.y=-7;sea.receiveShadow=true;S.add(sea);
 const PAL=['#ffffff','#fbe3ec','#e9e1fb','#e2f0fb','#fdf1d8'];
 const addBox=(x,y,z,w,h,d,color,opt)=>{const tex=opt&&opt.stripe?stripeTex(color,opt.stripe):null;if(tex)tex.repeat.set(w/4,d/4);const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),tex?new THREE.MeshStandardMaterial({map:tex,roughness:.6}):mat(color,{roughness:.6}));m.position.set(x,y-h/2,z);m.receiveShadow=true;m.castShadow=true;S.add(m);
  // soft rounded rim
  const rim=new THREE.Mesh(new THREE.BoxGeometry(w+.2,.18,d+.2),mat('#ffffff',{roughness:.4}));rim.position.set(x,y-.09,z);rim.receiveShadow=true;S.add(rim);if(opt&&opt.mover){m.add(rim);rim.position.set(0,h/2-.09,0)}
  const b={m,w,h,d,top:y,x,z,y0:y,opt:opt||{}};R.boxes.push(b);return b};
 // 1 start
 addBox(0,0,-6,18,2,18,'#fff6f9',{stripe:'#fbe3ec'});
 // 2 sweeper hall
 addBox(0,0,-27,14,2,24,'#eef0fb',{stripe:'#e2e5fa'});
 [[-20,1.2,.55],[-31,-1.5,.65]].forEach(([z,w,y])=>{const g=new THREE.Group();g.position.set(0,0,z);S.add(g);const post=new THREE.Mesh(new THREE.CylinderGeometry(.5,.6,1.2,24),mat('#f5a9bc'));post.position.y=.6;post.castShadow=true;g.add(post);const arm=new THREE.Group();arm.position.y=y;g.add(arm);const bar=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,13,20),mat('#ffd6e0',{roughness:.4}));bar.rotation.z=Math.PI/2;bar.castShadow=true;arm.add(bar);for(const s of[-1,1]){const cap=new THREE.Mesh(new THREE.SphereGeometry(.42,20,14),mat('#f5a9bc'));cap.position.x=s*6.5;arm.add(cap)}R.sweep.push({z,w,y,arm,L:6.6})});
 // 3 bounce pads to high deck
 addBox(0,0,-42,6,2,4,'#fff6f9');
 for(const x of[-4,0,4]){const p=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.2,.3,32),mat('#bfe6c8',{roughness:.35}));p.position.set(x,.15,-46);p.receiveShadow=true;S.add(p);const ring=new THREE.Mesh(new THREE.TorusGeometry(1.1,.12,10,32),mat('#ffffff'));ring.rotation.x=Math.PI/2;ring.position.set(x,.3,-46);S.add(ring);R.pads.push({x,z:-46,r:1.15,y:.3,m:p})}
 addBox(0,0,-46,12,1,3,'#eef0fb');
 addBox(0,4,-56,14,2,12,'#fdf1d8',{stripe:'#fbe6bc'});
 // 4 moving platforms
 [[-66,0],[-73,2],[-80,4]].forEach(([z,ph])=>{const b=addBox(0,4,z,6,1,5,'#d9e9fb',{mover:1});b.ph=ph;R.movers.push(b)});
 addBox(0,4,-90.5,14,2,10,'#fbe3ec',{stripe:'#f6d2df'});
 // pushers
 [[-88,0],[-93,1.6]].forEach(([z,ph])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(3,1.6,1.4),mat('#c8b5ee',{roughness:.45}));m.castShadow=true;S.add(m);R.movers.push({pusher:1,m,z,ph,w:3,h:1.6,d:1.4})});
 // 5 hex tiles
 const hexG=new THREE.CylinderGeometry(1.25,1.25,.5,6);
 for(let r=0;r<6;r++)for(let c=-3;c<=3;c++){const x=c*2.2+(r%2?1.1:0),z=-96.6-r*2.0;if(Math.abs(x)>7)continue;const m=new THREE.Mesh(hexG,mat(PAL[(r+c+9)%5],{roughness:.5}));m.position.set(x,3.75,z);m.castShadow=true;m.receiveShadow=true;S.add(m);R.tiles.push({x,z,y:4,m,state:0,t:0})}
 // 6 disc
 addBox(0,4,-110,6,2,4,'#eef0fb');
 const disc=new THREE.Mesh(new THREE.CylinderGeometry(6,6,.6,48),new THREE.MeshStandardMaterial({map:stripeTex('#fff6f9','#f7d4df'),roughness:.5}));disc.position.set(0,3.7,-120);disc.receiveShadow=true;disc.castShadow=true;S.add(disc);R.discs.push({x:0,z:-120,r:6,y:4,w:.7,m:disc});
 // 7 doors
 addBox(0,4,-130.5,16,2,5,'#e9e1fb',{stripe:'#ddd2f8'});
 const real=new Set();while(real.size<2)real.add(Math.floor(rand()*5));
 for(let i=0;i<5;i++){const x=-6.4+i*3.2;const m=new THREE.Mesh(new THREE.BoxGeometry(3,3.2,.5),mat(['#ffd6e0','#d6e8ff','#fff0c8','#dff3d8','#eadcff'][i],{roughness:.5}));m.position.set(x,5.6,-133);m.castShadow=true;S.add(m);
  const knob=new THREE.Mesh(new THREE.SphereGeometry(.14,12,8),mat('#ffffff'));knob.position.set(1,0,.3);m.add(knob);R.doors.push({x,z:-133,m,real:real.has(i),open:false,v:null})}
 for(const x of[-8.2,8.2]){const p=new THREE.Mesh(new THREE.BoxGeometry(.6,3.6,.8),mat('#ffffff'));p.position.set(x,5.8,-133);S.add(p);R.boxes.push({m:p,w:.6,h:3.6,d:.8,top:7.6,x,z:-133,wall:1})}
 // 8 finish
 addBox(0,4,-142,18,2,18,'#fff6f9',{stripe:'#fbe3ec'});
 const arch=new THREE.Mesh(new THREE.TorusGeometry(6,.45,16,48,Math.PI),mat('#f5a9bc',{roughness:.4}));arch.position.set(0,4,-148);S.add(arch);
 const banner=labelSprite('终点 · FINISH','#ffffff','#e2788f');banner.scale.set(6,1.5,1);banner.position.set(0,10.5,-148);S.add(banner);
 for(let i=0;i<14;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.45,16,12),mat(['#f7c6d3','#d9c8ef','#c7def5','#fbe7a1'][i%4],{roughness:.3}));const a=Math.PI*i/13;b.position.set(Math.cos(a)*6.4,4+Math.sin(a)*6.4,-148);S.add(b)}
 // decor: trees, ferris wheel, clouds, snow
 for(let i=0;i<70;i++){const side=i%2?1:-1;const x=side*rnd(14,60),z=rnd(-170,20),y=-6.5;const t=new THREE.Group();const n=1+Math.floor(rnd(2,4));for(let k=0;k<n;k++){const c=new THREE.Mesh(new THREE.ConeGeometry(2.2-k*.5,2.6,10),mat(k%2?'#ffffff':'#d7e8de',{roughness:.8}));c.position.y=k*1.5+1.3;t.add(c)}const s=rnd(1.2,2.6);t.scale.set(s,s,s);t.position.set(x,y,z);S.add(t)}
 for(let i=0;i<10;i++){const g=new THREE.Group();for(let k=0;k<5;k++){const s=new THREE.Mesh(new THREE.SphereGeometry(rnd(2,4),16,12),mat('#ffffff',{roughness:1,transparent:true,opacity:.9}));s.position.set(k*3-6,rnd(-1,1),rnd(-1,1));g.add(s)}g.position.set(rnd(-90,90),rnd(22,40),rnd(-200,-20));S.add(g);R.decor.push({cloud:g,v:rnd(.5,1.5)})}
 const fw=new THREE.Group();fw.position.set(-48,10,-120);S.add(fw);const wheel=new THREE.Group();fw.add(wheel);wheel.add(new THREE.Mesh(new THREE.TorusGeometry(14,.4,10,64),mat('#ffffff')));for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const sp=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,14,6),mat('#f7d4df'));sp.position.set(Math.cos(a)*7,Math.sin(a)*7,0);sp.rotation.z=a+Math.PI/2;wheel.add(sp);const cab=new THREE.Mesh(new THREE.SphereGeometry(1.1,14,10),mat(['#f7c6d3','#d9c8ef','#c7def5','#fbe7a1'][i%4]));cab.position.set(Math.cos(a)*14,Math.sin(a)*14,0);wheel.add(cab)}fw.rotation.y=.6;R.wheel=wheel;
 const sn=new THREE.BufferGeometry(),N=900,pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=rnd(-40,40);pos[i*3+1]=rnd(-5,30);pos[i*3+2]=rnd(-40,40)}sn.setAttribute('position',new THREE.BufferAttribute(pos,3));R.snow=new THREE.Points(sn,new THREE.PointsMaterial({color:'#ffffff',size:.18,transparent:true,opacity:.85}));S.add(R.snow);
 R.checkpoints=[{z:-6,x:0,y:0},{z:-52,x:0,y:4},{z:-89,x:0,y:4},{z:-112,x:0,y:4},{z:-129,x:0,y:4}];
 R.finishZ=-148;
}
/* --- physics --- */
const G=-26,RAD=.55;
function mkEnt(p,isLocal){const g=makeMochi(p.look,p.name,p.kind==='char'?'rgba(255,224,232,.92)':p.owner===NET.myId&&p.kind==='player'?'rgba(255,240,180,.95)':null);R.scene.add(g);
 const e={id:p.id,p,g,local:isLocal,x:rnd(-6,6),y:.6,z:rnd(-2,-10),vx:0,vy:0,vz:0,head:Math.PI,ground:false,stun:0,cp:0,dive:0,squash:0,fin:null,ai:isLocal&&p.kind!=='player'?{tx:rnd(-4,4),jt:0,skill:p.kind==='char'?rnd(.75,.95):rnd(.55,.9),door:null}:null,tx:0,ty:0,tz:0,th:0,carry:null};
 g.position.set(e.x,e.y-RAD,e.z);return e}
function moverPos(b,t){if(b.pusher)return{x:Math.sin(t*1.4+b.ph)*5.2,y:4+.8,z:b.z};return{x:Math.sin(t*.9+b.ph)*3,y:b.y0,z:b.z}}
function step(e,dt,t,ix,iz,jump,dive){
 if(e.fin)return;
 const sp=e.stun>0?2:7.2;
 const acc=e.ground?40:16;
 e.vx+= (ix*sp-e.vx)*Math.min(1,acc*dt/sp);e.vz+=(iz*sp-e.vz)*Math.min(1,acc*dt/sp);
 if(Math.hypot(ix,iz)>.1)e.head=Math.atan2(ix,iz);
 if(jump&&e.ground&&e.stun<=0){e.vy=10.5;e.ground=false;e.squash=-.6}
 if(dive&&!e.ground&&!e.dive&&e.stun<=0){e.dive=.6;const h=e.head;e.vx=Math.sin(h)*11;e.vz=Math.cos(h)*11;e.vy=Math.max(e.vy,3)}
 if(e.dive>0)e.dive-=dt;if(e.ground&&e.dive<0)e.dive=0;
 e.vy+=G*dt;if(e.stun>0)e.stun-=dt;
 // carried by mover/disc
 if(e.carry){const c=e.carry;if(c.box){const p=moverPos(c.box,t),p0=moverPos(c.box,t-dt);e.x+=p.x-p0.x}if(c.disc){const d=c.disc,a=d.w*dt,dx=e.x-d.x,dz=e.z-d.z;e.x=d.x+dx*Math.cos(a)-dz*Math.sin(a);e.z=d.z+dx*Math.sin(a)+dz*Math.cos(a)}}
 e.x+=e.vx*dt;e.y+=e.vy*dt;e.z+=e.vz*dt;
 const wasG=e.ground;e.ground=false;e.carry=null;
 // boxes
 for(const b of R.boxes){let bx=b.x,bz=b.z,top=b.top;if(b.opt&&b.opt.mover){const p=moverPos(b,t);bx=p.x;top=p.y}
  const hw=b.w/2,hd=b.d/2;if(e.x<bx-hw-RAD||e.x>bx+hw+RAD||e.z<bz-hd-RAD||e.z>bz+hd+RAD)continue;
  const inside=e.x>bx-hw-RAD*.3&&e.x<bx+hw+RAD*.3&&e.z>bz-hd-RAD*.3&&e.z<bz+hd+RAD*.3;
  const bot=e.y-RAD;
  if(inside&&!b.wall&&e.vy<=0&&bot<=top+.05&&bot>=top-.6){e.y=top+RAD;e.vy=0;e.ground=true;if(b.opt&&b.opt.mover)e.carry={box:b};continue}
  if(bot<top-.1&&e.y+RAD>top-b.h){const px=Math.min(e.x-(bx-hw-RAD),(bx+hw+RAD)-e.x),pz=Math.min(e.z-(bz-hd-RAD),(bz+hd+RAD)-e.z);
   if(px<pz){e.x+=e.x<bx?-px:px;e.vx*=-.2}else{e.z+=e.z<bz?-pz:pz;e.vz*=-.2}}}
 // pads
 for(const p of R.pads){if(Math.hypot(e.x-p.x,e.z-p.z)<p.r&&e.y-RAD<=p.y+.1&&e.y-RAD>p.y-.6&&e.vy<=0){e.vy=17.5;e.y=p.y+RAD;e.squash=.9;p.m.scale.y=.4;sfx('boing',e.local&&e.p.kind==='player')}}
 // tiles
 for(const tl of R.tiles){if(tl.state===2)continue;if(Math.hypot(e.x-tl.x,e.z-tl.z)<1.2&&e.vy<=0&&e.y-RAD<=tl.y+.05&&e.y-RAD>tl.y-.6){e.y=tl.y+RAD;e.vy=0;e.ground=true;if(tl.state===0){tl.state=1;tl.t=.55}}}
 // disc
 for(const d of R.discs){if(Math.hypot(e.x-d.x,e.z-d.z)<d.r&&e.vy<=0&&e.y-RAD<=d.y+.05&&e.y-RAD>d.y-.6){e.y=d.y+RAD;e.vy=0;e.ground=true;e.carry={disc:d}}}
 // sweepers
 for(const s of R.sweep){const a=s.w*t,dx=Math.cos(a),dz=-Math.sin(a);const rx=e.x,rz=e.z-s.z;const proj=clamp(rx*dx+rz*dz,-s.L,s.L);const cx=proj*dx,cz=proj*dz;const d=Math.hypot(rx-cx,rz-cz);
  if(d<RAD+.35&&Math.abs((e.y)-(s.y+.0))<1.0&&e.stun<=0){const tvx=-dz*Math.sign(s.w)*Math.sign(proj),tvz=dx*Math.sign(s.w)*Math.sign(proj);e.vx=tvx*12+(rx-cx)/d*4;e.vz=tvz*12+(rz-cz)/d*4;e.vy=7;e.stun=.6;e.ground=false;sfx('bonk',e.local&&e.p.kind==='player');if(e.local&&e.p.kind==='char')charEvent(e.id,'被旋转的大棒子撞飞了')}}
 // pushers
 for(const m of R.movers){if(!m.pusher)continue;const p=moverPos(m,t);if(Math.abs(e.x-p.x)<m.w/2+RAD&&Math.abs(e.z-p.z)<m.d/2+RAD&&e.y<p.y+m.h/2+RAD&&e.y>p.y-m.h/2-RAD){const v=Math.cos(t*1.4+m.ph);e.vx=Math.sign(v||1)*10;e.vy=5;e.stun=.4;e.x+=Math.sign(v||1)*.3;e.ground=false;sfx('bonk',e.local&&e.p.kind==='player')}}
 // doors
 for(const dr of R.doors){if(dr.open)continue;if(Math.abs(e.x-dr.x)<1.5+RAD*.4&&Math.abs(e.z-dr.z)<.25+RAD&&e.y<7.2){if(dr.real){dr.open=true;dr.v={x:rnd(-2,2),y:6,z:-8,r:rnd(-4,4)};sfx('pop',e.local)}else{e.z=dr.z+.25+RAD;e.vz=Math.max(0,e.vz)+3;if(e.ai)e.ai.door=null,e.ai.bad=(e.ai.bad||new Set()).add(R.doors.indexOf(dr))}}}
 if(e.ground&&!wasG)e.squash=Math.max(e.squash,.45);
 // checkpoints / fall
 for(let i=R.checkpoints.length-1;i>e.cp;i--)if(e.z<R.checkpoints[i].z+2&&e.ground){e.cp=i;break}
 if(e.y<-6){const c=R.checkpoints[e.cp];e.x=c.x+rnd(-3,3);e.y=c.y+3;e.z=c.z;e.vx=e.vy=e.vz=0;e.stun=.3;if(e.local&&e.p.kind==='char')charEvent(e.id,'从赛道上掉下去了，被传送回了存档点');if(e===R.me)toast('掉下去啦，回到存档点')}
 if(e.z<R.finishZ&&!e.fin){e.fin=R.t;send({t:'fin',id:e.id,time:R.t});onFinish(e.id,R.t)}
}
const EDGES=[-38.8,-61.8,-68.3,-75.3,-82.3,-107.6,-111.8,-125.8];
function aiInput(e,t){const ai=e.ai;let tx=ai.tx,tz=e.z-6,jump=false;
 const z=e.z;
 if(z>-14)tx=ai.tx;
 if(z<-14&&z>-40){for(const s of R.sweep){if(Math.abs(z-s.z)<3.5){const a=s.w*t,ang=((a%(Math.PI))+Math.PI)%Math.PI;if(Math.abs(Math.sin(a))<.35&&e.ground&&Math.random()<ai.skill*.3)jump=true}}}
 if(z<-39&&z>-48){tx=[-4,0,4][Math.abs(Math.floor(ai.tx))%3];}
 if(z<-61&&z>-84){tx=e.carry?e.x:0;}
 if(z<-85&&z>-97)tx=ai.tx*.6;
 if(z<-96&&z>-112){tx=ai.tx}
 if(z<-112&&z>-127){tx=0}
 if(z<-126&&z>-134){if(ai.door==null||(ai.bad&&ai.bad.has(ai.door))){const opts=[0,1,2,3,4].filter(i=>!(ai.bad&&ai.bad.has(i)));const open=R.doors.map((d,i)=>d.open?i:-1).filter(i=>i>=0&&!(ai.bad&&ai.bad.has(i)));ai.door=open.length&&Math.random()<.8?open[Math.floor(Math.random()*open.length)]:opts[Math.floor(Math.random()*opts.length)]}tx=R.doors[ai.door].x}
 if(z<-134)tx=ai.tx*.5;
 // gap detection: jump at edges
 for(const ez of EDGES)if(z<ez+1.2&&z>ez-.3&&e.ground)jump=true;
 const dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz)||1;const k=.75+ai.skill*.25;
 if(Math.random()<.004)ai.tx=rnd(-4,4);
 return{ix:dx/d*k,iz:dz/d*k,jump,dive:false}}
/* --- input --- */
const IN={keys:{},stick:null,jump:false,dive:false};
function inputInit(){const cv=$('#cv');
 cv.addEventListener('pointerdown',e=>{const p=toLocal(e.clientX,e.clientY);if(p.x<VW*.5&&!IN.stick)IN.stick={id:e.pointerId,ox:p.x,oy:p.y,x:p.x,y:p.y}});
 cv.addEventListener('pointermove',e=>{if(IN.stick&&IN.stick.id===e.pointerId){const p=toLocal(e.clientX,e.clientY);IN.stick.x=p.x;IN.stick.y=p.y}});
 const up=e=>{if(IN.stick&&IN.stick.id===e.pointerId)IN.stick=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 const hold=(el,k)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();IN[k]=true});el.addEventListener('pointerup',()=>IN[k]=false);el.addEventListener('pointercancel',()=>IN[k]=false);el.addEventListener('pointerleave',()=>IN[k]=false)};
 hold($('#bJmp'),'jump');hold($('#bDive'),'dive');
 addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA')return;IN.keys[e.key.toLowerCase()]=true;if(e.key===' ')IN.jump=true;if(e.key==='Shift'||e.key.toLowerCase()==='e')IN.dive=true});
 addEventListener('keyup',e=>{IN.keys[e.key.toLowerCase()]=false;if(e.key===' ')IN.jump=false;if(e.key==='Shift'||e.key.toLowerCase()==='e')IN.dive=false});
 $('#bRaceChat').onclick=()=>$('#raceChat').classList.toggle('on');
 const s2=()=>{const v=$('#rcIn').value.trim();if(!v)return;$('#rcIn').value='';postChat(ME.name,v,NET.myId,'player')};$('#rcSend').onclick=s2;$('#rcIn').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')s2()};
 $('#bQuit').onclick=()=>{if(confirm('退出本局？'))endRace(true)};
}
function myInput(){let x=0,z=0;const k=IN.keys;if(k.w||k.arrowup)z-=1;if(k.s||k.arrowdown)z+=1;if(k.a||k.arrowleft)x-=1;if(k.d||k.arrowright)x+=1;
 if(IN.stick){const dx=IN.stick.x-IN.stick.ox,dy=IN.stick.y-IN.stick.oy,d=Math.hypot(dx,dy);if(d>6){const m=Math.min(1,d/50);x=dx/d*m;z=dy/d*m}}
 const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}
 // camera-relative (camera looks toward -z with yaw R.yaw)
 const c=Math.cos(R.yaw),s=Math.sin(R.yaw);return{ix:x*c+z*s,iz:-x*s+z*c,jump:IN.jump,dive:IN.dive}}

/* --- race flow --- */
function startRace(seed){if(R.on)clearRace();show('race');buildCourse(seed);R.t=-3.2;R.on=true;R.ents=[];R.order=[];R.yaw=0;R.done=false;R.lastSend=0;
 ROSTER.forEach((p,i)=>{const e=mkEnt(p,p.owner===NET.myId);e.x=-7+(i%6)*2.8;e.z=-3-Math.floor(i/6)*3;e.y=.6;R.ents.push(e);if(p.id===NET.myId||(!NET.online&&p.id==='me'))R.me=e});
 if(!R.me){R.me=R.ents[0]}
 $('#results').classList.remove('on');$('#count').classList.add('on');R.last=performance.now();sfx('count',1);
 for(const e of R.ents)if(e.local&&e.p.kind==='char')setTimeout(()=>charEvent(e.id,'比赛马上开始，大家站在起跑线上',true),300+Math.random()*1500);
}
function clearRace(){if(!R.scene)return;R.scene.traverse(o=>{if(o.geometry&&!Object.values(GEO).includes(o.geometry))o.geometry.dispose()});R.scene=null}
function onFinish(id,time){const e=R.ents&&R.ents.find(x=>x.id===id);if(!e)return;if(!e.fin)e.fin=time||R.t;if(!R.order.includes(id)){R.order.push(id);
 const n=R.order.length;if(e===R.me){toast('到达终点！第 '+n+' 名');sfx('win',1)}
 if(e.local&&e.p.kind==='char')charEvent(e.id,'冲过了终点，是第'+n+'名',true);
 const myChar=R.ents.filter(x=>x.local&&x.p.kind==='char'&&x!==e);if(e===R.me&&myChar.length)myChar.forEach(c=>charEvent(c.id,ME.name+'冲过终点拿了第'+n+'名'))}
 const humans=R.ents.filter(x=>x.p.kind!=='bot');if(humans.every(x=>x.fin)&&!R.done){R.done=true;setTimeout(showResults,1500)}
 if(R.order.length===1)R.endAt=R.t+60}
function showResults(){const rows=[...R.ents].sort((a,b)=>(a.fin||1e9)-(b.fin||1e9)||a.z-b.z);
 $('#resList').innerHTML=rows.map((e,i)=>`<div class="rr ${e===R.me?'me':''}"><em>${i+1}</em><span class="dot" style="background:${e.p.look.c}"></span><b>${esc(e.p.name)}</b><i>${e.p.kind==='char'?'char':e.p.kind==='bot'?'':''}</i><s>${e.fin?e.fin.toFixed(2)+'s':'未完成'}</s></div>`).join('');
 const myRank=rows.indexOf(R.me)+1;$('#resTitle').textContent=myRank===1?'糯团冠军！':myRank<=3?'登上领奖台':'第 '+myRank+' 名';
 $('#results').classList.add('on');$('#bAgain').style.display=NET.host?'':'none';
 $('#bAgain').onclick=()=>{const seed=Math.floor(Math.random()*1e9)+1;if(NET.online)broadcast({t:'start',seed});startRace(seed)};
 $('#bBack').onclick=()=>{if(NET.host&&NET.online)broadcast({t:'lobby'});endRace()}}
function endRace(quit){R.on=false;clearRace();if(NET.online||ROSTER.length)show('room');else show('lobby');if(quit&&!NET.online){show('lobby')}}
function applyStates(list){if(!R.ents)return;for(const s of list){const e=R.ents.find(x=>x.id===s.i);if(!e||e.local)continue;e.tx=s.p[0];e.ty=s.p[1];e.tz=s.p[2];e.th=s.h;e.ts=s.a;e.has=true;if(s.f&&!e.fin)e.fin=s.f}}
function showBubble(e,text){const b=e.g.userData.bub;bubbleTex(b,text);b.visible=true;e.bubT=6}

function loop(now){requestAnimationFrame(loop);pvLoop(now);if(!R.on||!R.scene)return;
 const dt=Math.min(.033,(now-R.last)/1000);R.last=now;const T=R.t;R.t+=dt;const t=Math.max(0,R.t);
 // countdown
 if(R.t<0){$('#count').textContent=Math.ceil(-R.t);}else if(T<0){$('#count').textContent='出发！';sfx('go',1);setTimeout(()=>$('#count').classList.remove('on'),700)}
 // obstacles
 for(const s of R.sweep)s.arm.rotation.y=s.w*t;
 for(const m of R.movers){const p=moverPos(m,t);if(m.pusher)m.m.position.set(p.x,p.y,m.z);else{m.m.position.set(p.x,p.y-m.h/2,m.z)}}
 for(const d of R.discs)d.m.rotation.y-=d.w*dt;
 for(const p of R.pads)p.m.scale.y=lerp(p.m.scale.y,1,.15);
 for(const tl of R.tiles){if(tl.state===1){tl.t-=dt;tl.m.position.x=tl.x+Math.sin(R.t*60)*.05;if(tl.t<=0){tl.state=2;tl.t=5}}else if(tl.state===2){tl.m.position.y-=dt*9;tl.t-=dt;if(tl.t<=0){tl.state=0;tl.m.position.set(tl.x,3.75,tl.z)}}}
 for(const d of R.doors)if(d.open&&d.v){d.v.y-=20*dt;d.m.position.x+=d.v.x*dt;d.m.position.y+=d.v.y*dt;d.m.position.z+=d.v.z*dt;d.m.rotation.x+=d.v.r*dt;if(d.m.position.y<-20)d.v=null}
 R.wheel.rotation.z+=dt*.08;for(const c of R.decor)c.cloud.position.x+=c.v*dt*.5;
 // ents
 for(const e of R.ents){
  if(e.local&&R.t>0){let inp;if(e===R.me&&e.p.kind==='player')inp=myInput();else inp=aiInput(e,t);step(e,dt,t,inp.ix,inp.iz,inp.jump,inp.dive)}
  else if(!e.local&&e.has){e.x=lerp(e.x,e.tx,.25);e.y=lerp(e.y,e.ty,.25);e.z=lerp(e.z,e.tz,.25);let dh=e.th-e.head;dh=Math.atan2(Math.sin(dh),Math.cos(dh));e.head+=dh*.3;e.vx=e.ts||0}
  e.g.position.set(e.x,e.y-RAD,e.z);let dh=e.head-e.g.rotation.y;dh=Math.atan2(Math.sin(dh),Math.cos(dh));e.g.rotation.y+=dh*.25;
  e.squash=lerp(e.squash,0,.15);const spd=e.local?Math.hypot(e.vx,e.vz):Math.abs(e.ts||0);
  animMochi(e.g,R.t+e.id.length,e.fin?0:spd,e.local?!e.ground:false,e.squash);
  if(e.dive>0){e.g.userData.body.rotation.x=1.1}
  if(e.stun>0)e.g.userData.body.rotation.z=Math.sin(R.t*30)*.2;else e.g.userData.body.rotation.z=0;
  if(e.bubT>0){e.bubT-=dt;if(e.bubT<=0)e.g.userData.bub.visible=false}
 }
 // net send
 if(NET.online&&R.t-R.lastSend>.066){R.lastSend=R.t;const s=R.ents.filter(e=>e.local).map(e=>({i:e.id,p:[+e.x.toFixed(2),+e.y.toFixed(2),+e.z.toFixed(2)],h:+e.head.toFixed(2),a:+Math.hypot(e.vx,e.vz).toFixed(1),f:e.fin||0}));send({t:'st',s})}
 // timeout
 if(R.endAt&&R.t>R.endAt&&!R.done){R.done=true;showResults()}
 // camera
 const me=R.me;const cx=me.x*.6,cz=me.z+9.5,cy=me.y+5.2;R.cam.position.x=lerp(R.cam.position.x,cx,.08);R.cam.position.y=lerp(R.cam.position.y,cy,.08);R.cam.position.z=lerp(R.cam.position.z,cz,.1);R.cam.lookAt(me.x*.8,me.y+.6,me.z-4);
 R.sun.position.set(me.x+20,me.y+40,me.z+10);R.sun.target.position.set(me.x,me.y,me.z);
 R.snow.position.set(me.x,0,me.z);const sp=R.snow.geometry.attributes.position;for(let i=0;i<sp.count;i++){let y=sp.getY(i)-dt*2.2;if(y<-5)y=30;sp.setY(i,y)}sp.needsUpdate=true;
 // HUD
 const prog=[...R.ents].sort((a,b)=>(a.fin||1e9)-(b.fin||1e9)||a.z-b.z);$('#pos').innerHTML=`<b>${prog.indexOf(me)+1}</b><i>/ ${R.ents.length}</i>`;$('#timer').textContent=Math.max(0,R.t).toFixed(1)+'s';
 $('#prog').style.width=clamp(-me.z/(-R.finishZ)*100,0,100)+'%';
 const st=IN.stick,sk=$('#stick');if(st){sk.style.display='block';sk.style.left=st.ox-50+'px';sk.style.top=st.oy-50+'px';const dx=st.x-st.ox,dy=st.y-st.oy,d=Math.min(40,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);sk.firstElementChild.style.transform=`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px)`}else sk.style.display='none';
 R.renderer.render(R.scene,R.cam);
}
/* --- sfx --- */
let AC=null;function sfx(k,on){if(on===false)return;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);
 const P={boing:[300,900,.25,'sine'],bonk:[220,120,.15,'triangle'],pop:[500,1200,.12,'sine'],count:[660,660,.15,'sine'],go:[880,1320,.3,'sine'],win:[660,1320,.6,'triangle']}[k]||[440,440,.1,'sine'];
 o.type=P[3];o.frequency.setValueAtTime(P[0],t);o.frequency.exponentialRampToValueAtTime(P[1],t+P[2]);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+P[2]+.05);o.start(t);o.stop(t+P[2]+.1)}catch(e){}}

/* --- boot --- */
function boot(){fit();lobbyInit();threeInit();inputInit();pvInit();PV.active=true;requestAnimationFrame(loop);
 const sp=$('#splash');if(sp){setTimeout(()=>sp.classList.add('out'),1400);setTimeout(()=>sp.remove(),2400)}}
function safeBoot(){try{boot()}catch(e){const el=document.getElementById('err');if(el){el.style.display='block';el.textContent='出错：'+e.message}const sp=document.getElementById('splash');if(sp)sp.remove()}}
if(typeof window!=='undefined'&&!window.__TEST__){window.addEventListener('error',e=>{const el=document.getElementById('err');if(el){el.style.display='block';el.textContent='出错：'+(e.message||e)}});if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',safeBoot);else safeBoot()}
