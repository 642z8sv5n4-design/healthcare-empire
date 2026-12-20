import {services,missions,initial,costs,AdManager} from './economy.js';
const $=id=>document.getElementById(id), c=$('world'),g=c.getContext('2d'),key='healthcare-joystick-v1';
let s=initial();try{Object.assign(s,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
let W,H,S,ox,oy,zoom=1,joy={x:0,z:0},stick=null,target=null,clock=0,spawn=0,saveT=0,uiT=0,prev=performance.now(),effects=[],msg='Va au stock bleu pour récupérer des fournitures.',audio=null,sound=false;
const stock={x:1.2,z:8.5},cash={x:13,z:9.5},exit={x:14,z:11.5};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const roomPos=i=>({x:services[i].x+1.3,z:services[i].z+2.6});
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
function resize(){W=innerWidth;H=innerHeight;let d=Math.min(devicePixelRatio||1,2);c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0);S=Math.min(W/9,H/13)*zoom;camera()}
function camera(){ox=W*.5-(s.x-s.z)*S;oy=H*.47-(s.x+s.z)*S*.48}
addEventListener('resize',resize);resize();
function p(x,z,h=0){return [ox+(x-z)*S,oy+(x+z)*S*.48-h*S]}
function poly(a,col){g.beginPath();a.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.closePath();g.fillStyle=col;g.fill()}
function tile(x,z,w,d,col,h=0){poly([p(x,z,h),p(x+w,z,h),p(x+w,z+d,h),p(x,z+d,h)],col)}
function box(x,z,w,d,h,top,front='#b6cdd5',side='#85a9b8',base=0){poly([p(x,z+d,base),p(x+w,z+d,base),p(x+w,z+d,h),p(x,z+d,h)],front);poly([p(x+w,z,base),p(x+w,z+d,base),p(x+w,z+d,h),p(x+w,z,h)],side);tile(x,z,w,d,top,h)}
function circle(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
function label(x,z,h,t,col='#173c51'){let [a,b]=p(x,z,h);g.font='bold '+Math.max(11,S*.28)+'px system-ui';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#f6ffff';g.strokeText(t,a,b);g.fillStyle=col;g.fillText(t,a,b)}
function person(x,z,col,t,doc=false){let [a,b]=p(x,z),bob=Math.sin(t*8)*S*.025;g.fillStyle='#15394b33';g.beginPath();g.ellipse(a,b,S*.24,S*.1,0,0,7);g.fill();box(x-.12,z-.1,.10,.18,.19,'#46617a','#46617a','#354b60',.02);box(x+.02,z-.1,.10,.18,.19,'#46617a','#46617a','#354b60',.02);box(x-.16,z-.11,.32,.23,.42,col,col,col,.16);circle(a,b-S*.5+bob,S*.15,'#edbb91');circle(a,b-S*.59+bob,S*.14,doc?'#ffffff':'#694a3b');if(doc){g.fillStyle='#e65d64';g.fillRect(a-S*.04,b-S*.61,S*.08,S*.08)}}
function ring(x,z,col){let [a,b]=p(x,z,.03);g.strokeStyle=col;g.lineWidth=3;g.beginPath();g.ellipse(a,b,S*.42,S*.2,0,0,7);g.stroke()}
function room(i){let r=services[i],x=r.x,z=r.z;tile(x,z,2.6,2.6,'#a9c2c8');tile(x+.08,z+.08,2.44,2.44,'#edf5f2');box(x,z,2.6,.12,1.15,'#8dc6cf');box(x,z,.12,2.6,1.15,'#9bd5dc');box(x+.3,z+.35,.65,.5,.5,'#c7a781','#b48c67','#997455');box(x+1.2,z+.4,.95,1.4,.4,'#eaf9ff');box(x+1.2,z+.4,.95,.4,.52,'#75c6db');box(x+.35,z+.35,.35,.3,.85,'#527c95');if(s.care){box(x+.3,z+.35,.5,.35,1.05,'#6be3cf');box(x+1.25,z+.48,.8,.25,.62,'#57c6c1');} for(let k=0;k<Math.min(3,s.ready);k++)box(x+.3,z+.85,.28,.25,.48+k*.13,'#ffe2a1','#e9b65e','#c89145',.32+k*.13);label(x+1.3,z+2.5,.1,r.name);ring(x+1.3,z+2.6,'#48bd9d')}
function draw(t){camera();g.fillStyle='#91c9d1';g.fillRect(0,0,W,H);tile(-2,-2,20,17,'#7dbb93');tile(0,0,16,13,'#c3d6d4');for(let x=0;x<16;x++)for(let z=0;z<13;z++)tile(x+.015,z+.015,.97,.97,(x+z)%2?'#e1eae7':'#d6e3e3');
// Exterior ambulance lane and entrance
tile(15.8,0,2.1,14,'#536a79');
for(let z=.4;z<13.5;z+=1.2)tile(16.78,z,.10,.55,'#f9e9ae');
box(15.95,9.3,1.05,1.9,.75,'#ffffff','#e5f1f2','#a8c9d1');
box(16.03,9.5,.9,.8,1.15,'#f8ffff','#d5e8ec','#9bb9c6',.75);
box(16.03,9.55,.9,.12,1.28,'#ed5c60','#d44b53','#bc4149',1.15);
for(let i=0;i<9;i++){if(i<s.rooms)room(i);else{let r=services[i];tile(r.x,r.z,2.6,2.6,'#abc8bc');label(r.x+1.3,r.z+1.3,.1,'🔒')}}
box(.4,7.5,1.4,.8,.65,'#65b9de');box(.55,7.6,.45,.5,.95,'#f3d09a');for(let k=0;k<5;k++)box(.48,7.55,.38,.38,.82+k*.17,'#ffe4a0','#e8b76a','#b98548',.65+k*.17);label(stock.x,stock.z,1.9,'Stock');ring(stock.x,stock.z,'#168aca');
box(12.2,8.5,1.5,.7,.7,'#e6bb76');for(let k=0;k<Math.min(8,Math.ceil(s.coins/25));k++)box(12.45+(k%2)*.34,8.65,.28,.23,.82+Math.floor(k/2)*.10,'#b7e889','#6cbd65','#41965b',.72+Math.floor(k/2)*.10);label(cash.x,cash.z,1.3,'Caisse');ring(cash.x,cash.z,'#e2a632');
for(let i=0;i<s.rooms;i++){let r=services[i];person(r.x+.7,r.z+1.3,'#4ba9ce',t+i,true)}
for(let a of s.patients)person(a.x,a.z,'#e88d65',t+a.id);
for(let w of workers){person(w.x,w.z,'#56bb94',t,true);if(w.carry)box(w.x+.12,w.z,.23,.23,.61,'#ffe2a1','#e9b65e','#c89145',.43);}
ring(s.x,s.z,'#f4b83d');person(s.x,s.z,'#268cc5',t,true);if(s.carry)for(let k=0;k<s.carry;k++)box(s.x+.10,s.z,.30,.30,.62+k*.16,'#ffe2a1','#e9b65e','#c89145',.45+k*.16);
for(let e of effects){let [a,b]=p(e.x,e.z,1.3+e.age*.5);g.font='bold 17px system-ui';g.textAlign='center';g.fillStyle='#167d4f';g.fillText(e.text,a,b)}
let m=missions[s.mission];if(m){let dest=s.carry?roomPos(0):stock;if(s.coins>0)dest=cash;let [a,b]=p(dest.x,dest.z,1.4);label(dest.x,dest.z,1.4,'▼','#c27810')}}
function beep(freq=650){if(!sound)return;try{audio??=new AudioContext();let o=audio.createOscillator(),v=audio.createGain();o.frequency.value=freq;v.gain.setValueAtTime(.05,audio.currentTime);v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.12);o.connect(v);v.connect(audio.destination);o.start();o.stop(audio.currentTime+.12)}catch{}}
function effect(text,x=s.x,z=s.z){effects.push({text,x,z,age:0});beep()}
function blocked(x,z){if(x<.25||x>15.7||z<.25||z>12.7)return true;for(let i=0;i<s.rooms;i++){let r=services[i];if(x>r.x-.12&&x<r.x+2.72&&z>r.z-.12&&z<r.z+2.4)return true}return false}
function move(dx,dz){let x=s.x+dx,z=s.z+dz;if(!blocked(x,s.z))s.x=x;if(!blocked(s.x,z))s.z=z}
// Grid route for tap-to-move; recomputed only when the target changes.
let route=[],routeTarget=null;
function waypoint(a,b){
 if(routeTarget!==b){routeTarget=b;route=[];let step=.35,N=46,M=37;
 let ix=x=>Math.round(x/step),iz=z=>Math.round(z/step);
 let start=[ix(a.x),iz(a.z)],goal=[ix(b.x),iz(b.z)],queue=[start],seen=new Map([[start.join(','),null]]),found=null;
 for(let i=0;i<queue.length;i++){let [x,z]=queue[i];if(x===goal[0]&&z===goal[1]){found=[x,z];break;}
 for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let u=x+dx,v=z+dz,k=u+','+v;if(u<0||v<0||u>=N||v>=M||seen.has(k)||blocked(u*step,v*step))continue;seen.set(k,[x,z]);queue.push([u,v]);}}
 if(found){while(found&&found.join(',')!==start.join(',')){route.unshift({x:found[0]*step,z:found[1]*step});found=seen.get(found.join(','));}route.push(b);}
 }
 while(route.length&&dist(a,route[0])<.12)route.shift();
 return route[0]||null;
}
function interact(dt){if(dist(s,stock)<.65&&s.carry<s.capacity){s.stock=(s.stock||0)+dt;if(s.stock>.5){s.carry=s.capacity;s.stock=0;effect('Stock +'+s.carry);msg='Apporte les fournitures à la consultation.'}}else s.stock=0;
for(let i=0;i<s.rooms;i++){let r=services[i],pos=roomPos(i);if(dist(s,pos)<.75&&s.carry>0){s.delivered+=s.carry;s.ready+=s.carry;s.carry=0;effect('Livré !');msg='Les soins sont prêts.'}}
if(dist(s,cash)<.8&&s.coins>0){let n=s.coins;s.money+=n;s.coins=0;effect('+'+n+' $');msg='Argent encaissé !'}}
let patientId=Date.now();
let workers=[];
function updateWorkers(dt){
 while(workers.length<s.staff)workers.push({x:stock.x,z:stock.z,phase:0,carry:0,wait:0});
 for(let w of workers){
  let dest=w.phase===0?stock:w.phase===1?roomPos(0):cash;
  let d=dist(w,dest);
  if(d>.32){let v=Math.min(d,dt*1.7);w.x+=(dest.x-w.x)/d*v;w.z+=(dest.z-w.z)/d*v;}
  else if(w.phase===0){w.wait+=dt;if(w.wait>.6){w.carry=1;w.phase=1;w.wait=0;}}
  else if(w.phase===1){w.carry=0;s.ready=Math.min(20,s.ready+1);w.phase=0;}
 }
}
function tick(dt){clock+=dt;spawn+=dt;if(spawn>3){spawn=0;if(s.patients.length<Math.min(12,3+s.rooms)){let i=Math.floor(Math.random()*s.rooms);s.patients.push({id:++patientId,room:i,x:exit.x,z:exit.z,age:0,phase:0})}}
let dx=joy.x,dz=joy.z;if(Math.hypot(dx,dz)<.05&&target){let next=waypoint(s,target);if(!next){target=null;}else{let d=dist(s,next);if(d<.08){if(dist(s,target)<.2)target=null;}else{dx=(next.x-s.x)/d;dz=(next.z-s.z)/d}}}
let v=(2.7+s.speed*.45)*dt;if(dx||dz)move(dx*v,dz*v);interact(dt);
for(let i=s.patients.length-1;i>=0;i--){let a=s.patients[i],pos=roomPos(a.room);if(a.phase===0){let d=dist(a,pos);if(d>.12){a.x+=(pos.x-a.x)/d*dt*1.6;a.z+=(pos.z-a.z)/d*dt*1.6}else a.phase=1}
else if(a.phase===1){if(s.ready>0){a.age+=dt;if(a.age>Math.max(1,3-s.care*.4)){s.ready--;s.served++;s.coins+=services[a.room].rate;effect('Soigné !',pos.x,pos.z);a.phase=2}}}
else{let d=dist(a,exit);if(d<.3)s.patients.splice(i,1);else{a.x+=(exit.x-a.x)/d*dt*2;a.z+=(exit.z-a.z)/d*dt*2}}}
updateWorkers(dt);
while(s.mission<missions.length){let m=missions[s.mission];if(s[m[1]]<m[2])break;s.money+=m[3];s.mission++;msg='Mission terminée ! +'+m[3]+' effects=effects.filter(e=>e.age<1.2)}
function buy(cost,fn){if(s.money<cost){msg='Pas assez de pièces.';return}s.money-=cost;fn();save();ui()}
function ui(){$('money').textContent='💰 '+Math.floor(s.money)+' $';$('level').textContent='Hôpital '+s.rooms+' · '+s.served+' soins · Sac '+s.carry+'/'+s.capacity+' · Caisse '+s.coins+' $';let m=missions[s.mission];$('mission').textContent=m?'🎯 '+m[0]+' '+Math.min(s[m[1]],m[2])+'/'+m[2]:'🏆 20 missions terminées';$('bar').style.width=m?Math.min(100,s[m[1]]/m[2]*100)+'%':'100%';$('message').textContent=msg;let a=$('shop');a.innerHTML='';
function button(t,cost,fn){let b=document.createElement('button');b.textContent=t;b.disabled=s.money<cost;b.onclick=()=>buy(cost,fn);a.appendChild(b)}
if(s.mission<missions.length&&s[missions[s.mission][1]]>=missions[s.mission][2]){let m=missions[s.mission];button('🎁 Réclamer '+m[3]+' $',0,()=>{s.money+=m[3];s.mission++;msg='Mission terminée !';beep(900)})}
if(s.rooms<9){let r=services[s.rooms];button('🏗 '+r.name+' '+r.cost+' $',r.cost,()=>{s.rooms++;msg=r.name+' ouvert !';effect('Débloqué !')})}
if(s.speed<4){let n=costs.speed(s.speed);button('Vitesse '+n+' $',n,()=>s.speed++)}
if(s.capacity<5){let n=costs.capacity(s.capacity);button('Sac '+n+' $',n,()=>s.capacity++)}
if(s.care<4){let n=costs.care(s.care);button('Soins '+n+' $',n,()=>s.care++)}
let n=costs.staff(s.staff);button('Recruter '+n+' $',n,()=>s.staff++);
}
const pad=$('pad'),knob=$('knob');
function joystick(e){let r=pad.getBoundingClientRect(),a=(e.clientX-r.left-r.width/2)/(r.width*.36),b=(e.clientY-r.top-r.height/2)/(r.height*.36),len=Math.max(1,Math.hypot(a,b));a/=len;b/=len;knob.style.transform='translate('+a*29+'px,'+b*29+'px)';joy={x:(a+b)*.707,z:(b-a)*.707};target=null}
pad.onpointerdown=e=>{stick=e.pointerId;pad.setPointerCapture(stick);joystick(e)};pad.onpointermove=e=>{if(e.pointerId===stick)joystick(e)};function release(){stick=null;joy={x:0,z:0};knob.style.transform=''}pad.onpointerup=release;pad.onpointercancel=release;
c.onpointerdown=e=>{let a=(e.clientX-ox)/S,b=(e.clientY-oy)/(S*.48),x=(a+b)/2,z=(b-a)/2;if(!blocked(x,z))target={x,z}};
$('plus').onclick=()=>{zoom=clamp(zoom+.15,.7,1.8);resize()};$('minus').onclick=()=>{zoom=clamp(zoom-.15,.7,1.8);resize()};
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'🔊':'🔇';beep()};
$('reset').onclick=()=>{if(confirm('Effacer la partie ?')){s=initial();workers=[];target=null;msg='Nouvelle partie';save();ui()}};
$('mock').onclick=()=>{if(confirm('Simulation publicitaire : aucune vraie publicité. Recevoir 50 pièces ?')){let r=AdManager.reward('coins');s.money+=r.coins;msg='Récompense simulée +50 $';save();ui()}};
$('menu').onclick=()=>{$('shop').classList.toggle('open')};
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
function loop(now){let dt=Math.min(.05,(now-prev)/1000);prev=now;tick(dt);saveT+=dt;uiT+=dt;if(saveT>2){saveT=0;save()}if(uiT>.35){uiT=0;ui()}draw(now/1000);requestAnimationFrame(loop)}ui();requestAnimationFrame(loop);
;effect('+'+m[3]+' effects=effects.filter(e=>e.age<1.2)}
function buy(cost,fn){if(s.money<cost){msg='Pas assez de pièces.';return}s.money-=cost;fn();save();ui()}
function ui(){$('money').textContent='💰 '+Math.floor(s.money)+' $';$('level').textContent='Hôpital '+s.rooms+' · '+s.served+' soins · Sac '+s.carry+'/'+s.capacity+' · Caisse '+s.coins+' $';let m=missions[s.mission];$('mission').textContent=m?'🎯 '+m[0]+' '+Math.min(s[m[1]],m[2])+'/'+m[2]:'🏆 20 missions terminées';$('bar').style.width=m?Math.min(100,s[m[1]]/m[2]*100)+'%':'100%';$('message').textContent=msg;let a=$('shop');a.innerHTML='';
function button(t,cost,fn){let b=document.createElement('button');b.textContent=t;b.disabled=s.money<cost;b.onclick=()=>buy(cost,fn);a.appendChild(b)}
if(s.mission<missions.length&&s[missions[s.mission][1]]>=missions[s.mission][2]){let m=missions[s.mission];button('🎁 Réclamer '+m[3]+' $',0,()=>{s.money+=m[3];s.mission++;msg='Mission terminée !';beep(900)})}
if(s.rooms<9){let r=services[s.rooms];button('🏗 '+r.name+' '+r.cost+' $',r.cost,()=>{s.rooms++;msg=r.name+' ouvert !';effect('Débloqué !')})}
if(s.speed<4){let n=costs.speed(s.speed);button('Vitesse '+n+' $',n,()=>s.speed++)}
if(s.capacity<5){let n=costs.capacity(s.capacity);button('Sac '+n+' $',n,()=>s.capacity++)}
if(s.care<4){let n=costs.care(s.care);button('Soins '+n+' $',n,()=>s.care++)}
let n=costs.staff(s.staff);button('Recruter '+n+' $',n,()=>s.staff++);
}
const pad=$('pad'),knob=$('knob');
function joystick(e){let r=pad.getBoundingClientRect(),a=(e.clientX-r.left-r.width/2)/(r.width*.36),b=(e.clientY-r.top-r.height/2)/(r.height*.36),len=Math.max(1,Math.hypot(a,b));a/=len;b/=len;knob.style.transform='translate('+a*29+'px,'+b*29+'px)';joy={x:(a+b)*.707,z:(b-a)*.707};target=null}
pad.onpointerdown=e=>{stick=e.pointerId;pad.setPointerCapture(stick);joystick(e)};pad.onpointermove=e=>{if(e.pointerId===stick)joystick(e)};function release(){stick=null;joy={x:0,z:0};knob.style.transform=''}pad.onpointerup=release;pad.onpointercancel=release;
c.onpointerdown=e=>{let a=(e.clientX-ox)/S,b=(e.clientY-oy)/(S*.48),x=(a+b)/2,z=(b-a)/2;if(!blocked(x,z))target={x,z}};
$('plus').onclick=()=>{zoom=clamp(zoom+.15,.7,1.8);resize()};$('minus').onclick=()=>{zoom=clamp(zoom-.15,.7,1.8);resize()};
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'🔊':'🔇';beep()};
$('reset').onclick=()=>{if(confirm('Effacer la partie ?')){s=initial();workers=[];target=null;msg='Nouvelle partie';save();ui()}};
$('mock').onclick=()=>{if(confirm('Simulation publicitaire : aucune vraie publicité. Recevoir 50 pièces ?')){let r=AdManager.reward('coins');s.money+=r.coins;msg='Récompense simulée +50 $';save();ui()}};
$('menu').onclick=()=>{$('shop').classList.toggle('open')};
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
function loop(now){let dt=Math.min(.05,(now-prev)/1000);prev=now;tick(dt);saveT+=dt;uiT+=dt;if(saveT>2){saveT=0;save()}if(uiT>.35){uiT=0;ui()}draw(now/1000);requestAnimationFrame(loop)}ui();requestAnimationFrame(loop);
);} for(let e of effects)e.age+=dt;effects=effects.filter(e=>e.age<1.2)}
function buy(cost,fn){if(s.money<cost){msg='Pas assez de pièces.';return}s.money-=cost;fn();save();ui()}
function ui(){$('money').textContent='💰 '+Math.floor(s.money)+' $';$('level').textContent='Hôpital '+s.rooms+' · '+s.served+' soins · Sac '+s.carry+'/'+s.capacity+' · Caisse '+s.coins+' $';let m=missions[s.mission];$('mission').textContent=m?'🎯 '+m[0]+' '+Math.min(s[m[1]],m[2])+'/'+m[2]:'🏆 20 missions terminées';$('bar').style.width=m?Math.min(100,s[m[1]]/m[2]*100)+'%':'100%';$('message').textContent=msg;let a=$('shop');a.innerHTML='';
function button(t,cost,fn){let b=document.createElement('button');b.textContent=t;b.disabled=s.money<cost;b.onclick=()=>buy(cost,fn);a.appendChild(b)}
if(s.mission<missions.length&&s[missions[s.mission][1]]>=missions[s.mission][2]){let m=missions[s.mission];button('🎁 Réclamer '+m[3]+' $',0,()=>{s.money+=m[3];s.mission++;msg='Mission terminée !';beep(900)})}
if(s.rooms<9){let r=services[s.rooms];button('🏗 '+r.name+' '+r.cost+' $',r.cost,()=>{s.rooms++;msg=r.name+' ouvert !';effect('Débloqué !')})}
if(s.speed<4){let n=costs.speed(s.speed);button('Vitesse '+n+' $',n,()=>s.speed++)}
if(s.capacity<5){let n=costs.capacity(s.capacity);button('Sac '+n+' $',n,()=>s.capacity++)}
if(s.care<4){let n=costs.care(s.care);button('Soins '+n+' $',n,()=>s.care++)}
let n=costs.staff(s.staff);button('Recruter '+n+' $',n,()=>s.staff++);
}
const pad=$('pad'),knob=$('knob');
function joystick(e){let r=pad.getBoundingClientRect(),a=(e.clientX-r.left-r.width/2)/(r.width*.36),b=(e.clientY-r.top-r.height/2)/(r.height*.36),len=Math.max(1,Math.hypot(a,b));a/=len;b/=len;knob.style.transform='translate('+a*29+'px,'+b*29+'px)';joy={x:(a+b)*.707,z:(b-a)*.707};target=null}
pad.onpointerdown=e=>{stick=e.pointerId;pad.setPointerCapture(stick);joystick(e)};pad.onpointermove=e=>{if(e.pointerId===stick)joystick(e)};function release(){stick=null;joy={x:0,z:0};knob.style.transform=''}pad.onpointerup=release;pad.onpointercancel=release;
c.onpointerdown=e=>{let a=(e.clientX-ox)/S,b=(e.clientY-oy)/(S*.48),x=(a+b)/2,z=(b-a)/2;if(!blocked(x,z))target={x,z}};
$('plus').onclick=()=>{zoom=clamp(zoom+.15,.7,1.8);resize()};$('minus').onclick=()=>{zoom=clamp(zoom-.15,.7,1.8);resize()};
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'🔊':'🔇';beep()};
$('reset').onclick=()=>{if(confirm('Effacer la partie ?')){s=initial();workers=[];target=null;msg='Nouvelle partie';save();ui()}};
$('mock').onclick=()=>{if(confirm('Simulation publicitaire : aucune vraie publicité. Recevoir 50 pièces ?')){let r=AdManager.reward('coins');s.money+=r.coins;msg='Récompense simulée +50 $';save();ui()}};
$('menu').onclick=()=>{$('shop').classList.toggle('open')};
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
function loop(now){let dt=Math.min(.05,(now-prev)/1000);prev=now;tick(dt);saveT+=dt;uiT+=dt;if(saveT>2){saveT=0;save()}if(uiT>.35){uiT=0;ui()}draw(now/1000);requestAnimationFrame(loop)}ui();requestAnimationFrame(loop);
