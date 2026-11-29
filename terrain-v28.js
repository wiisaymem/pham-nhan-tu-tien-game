// Phan 2: V28 world layout only. Does not replace combat or wander-v27.
(()=>{'use strict';
const build=MapSystem.build;
const report=[];
MapSystem.build=function(){build.call(this);report.length=0;world.forEach((w,id)=>{if(id>=27||Maps[id].safe)return;
const before=w.mobs.length,bosses=w.mobs.filter(e=>e.boss).map(e=>JSON.stringify(e)),added=[];
// Low outcrops in uncovered corridors; leave NPC, exits and boss arena clear.
const raised=w.platforms.filter(p=>p.y>0).map(p=>[Math.max(340,p.x1),Math.min(4330,p.x2)]).filter(p=>p[1]>p[0]).sort((a,b)=>a[0]-b[0]);
let end=340,gaps=[];for(const [a,b] of raised){if(a-end>=130)gaps.push([end,a]);end=Math.max(end,b)}if(4330-end>=130)gaps.push([end,4330]);
for(const [a,b] of gaps){const margin=16,len=Math.min(360,b-a-margin*2),x=(a+b-len)/2;const p={id:w.platforms.length,x1:Math.round(x),x2:Math.round(x+len),y:[24,40,56][(id+added.length)%3],terrain28:true};w.platforms.push(p);added.push({...p})}
// Half on ground, half on raised walkways. Interleave kinds, not clusters.
const normal=w.mobs.filter(e=>!e.boss),groups=new Map();for(const e of normal){const key=e.type; if(!groups.has(key))groups.set(key,[]);groups.get(key).push(e)}
const ordered=[];while(ordered.length<normal.length)for(const a of groups.values())if(a.length)ordered.push(a.shift());
const original=w.platforms.slice(),upper=[];
for(const p of original.filter(p=>p.y>0)){let parts=[[Math.max(340,p.x1),Math.min(4330,p.x2)]];for(const q of original.filter(q=>q.y>p.y)){parts=parts.flatMap(([a,b])=>q.x2<=a||q.x1>=b?[[a,b]]:[[a,Math.min(b,q.x1)],[Math.max(a,q.x2),b]].filter(([x,y])=>y>x))}for(const [a,b] of parts){if(b-a<90)continue;let support=p;if(a!==p.x1||b!==p.x2){support={...p,id:w.platforms.length,x1:a,x2:b,support28:true};w.platforms.push(support)}upper.push({p:support,a:a+24,b:b-24})}}upper.sort((a,b)=>a.a-b.a);
// Allocate upper homes by cumulative usable length, avoiding the old six-unit piles.
const length=upper.reduce((n,s)=>n+s.b-s.a,0),nUpper=upper.length?Math.floor(ordered.length/2):0,nGround=ordered.length-nUpper;
let slots=[];for(let j=0;j<nGround;j++)slots.push({x:340+(j+.5)*(4330-340)/nGround,p:w.platforms[0]});
for(let j=0;j<nUpper;j++){let d=(j+.5)*length/nUpper,s=upper[upper.length-1];for(const v of upper){s=v;if(d<=v.b-v.a)break;d-=v.b-v.a}slots.push({x:Math.min(s.b,s.a+d),p:s.p})}
for(const p of added){if(slots.some(s=>s.p.id===p.id))continue;const donors=slots.filter(s=>s.p.id&&slots.filter(t=>t.p.id===s.p.id).length>1).sort((a,b)=>Math.abs(a.x-(p.x1+p.x2)/2)-Math.abs(b.x-(p.x1+p.x2)/2));if(donors[0]){donors[0].x=(p.x1+p.x2)/2;donors[0].p=w.platforms[p.id]}}
slots.sort((a,b)=>a.x-b.x||a.p.y-b.p.y);ordered.forEach((e,j)=>{const s=slots[j];e.x=e.home=Math.round(s.x);e.y=s.p.y;e.platform=s.p.id;e.aggro9=false;delete e.motion20});
const xs=normal.map(e=>e.home).sort((a,b)=>a-b),g=[xs[0]-340,...xs.slice(1).map((x,j)=>x-xs[j]),4330-xs[xs.length-1]];
report.push({id,name:Maps[id].name,before,after:w.mobs.length,normal:normal.length,added,upper:nUpper,ground:nGround,maxGap:Math.max(...g),bossesUnchanged:bosses.every((b,j)=>b===JSON.stringify(w.mobs.filter(e=>e.boss)[j]))});
});enemies=world[player.map].mobs;};
window.Terrain28={version:28,report};
})();

// Phan 2: V31 vector creature presentation only; no combat/save/AI writes.
(()=>{'use strict';
const states31=new WeakMap();
const palettes31={
 forest:[['Ngoc la','#70bb87','#cff2ae'],['Truc non','#9acb73','#f0ecc1'],['Lam ngoc','#64b7a9','#b7f2d8'],['Hoa dao','#cfa1b4','#ffe0c3']],
 mountain:[['May ngoc','#88bdac','#e2f3d1'],['Lam son','#7eaec9','#d1edff'],['Tu van','#ae9dce','#ecdcff'],['Nhat san','#e2a070','#fff0b4']],
 cave:[['Thuy tinh','#78bccc','#caf5ec'],['Tu thach','#a397d0','#e5d8ff'],['Ho luu ly','#6cacc3','#b5edf5'],['Hong ngoc','#c991b2','#ffe0ea']],
 desert:[['Cat vang','#d8bd7b','#fff1bc'],['Oc dao','#8abe9b','#dcf6bc'],['Cam san ho','#dca07c','#ffe5bd'],['Ngoc bich','#8ebeb0','#e4efd0']],
 swamp:[['Lau non','#9dc17e','#e5edb5'],['Luc bao','#69b49c','#c7efd1'],['Lam dam','#77b4bc','#cef0e4'],['Sen hong','#bca0bf','#ffe0dd']],
 sea:[['San ho','#dfa994','#ffe8c9'],['Cat ngoc','#d6c38e','#fff1bc'],['Bich hai','#78bfbe','#c8fff0'],['Long cung','#9fa9d7','#e9e0ff']]
};
function state31(e){let a=states31.get(e);if(!a){a={x:e.x,gait:e.phase||0,speed:0,strike:-99,lastAttack:0,wasDead:!!e.dead,rebirth:0};states31.set(e,a)}return a}
for(const [theme,ps] of Object.entries(palettes31))palettes31[theme]=ps.map((p,slot)=>({name:p[0],body:p[1],light:p[2],slot,theme}));
function palette31(e,id=player?.map||0){let m=Maps[id]||{},di=id>=27?id-27:-1,z=Zones[m.zone],slot=di>=0?di:Math.max(0,id-(z?.start||1))%4,theme=di>=0?['cave','forest','mountain','sea'][di]:m.theme;if(e.boss)slot=(slot+state31(e).rebirth+(di>=0?Math.max(0,(player.dungeon12?.used?.[di]||1)-1):0))%4;else if(di>=0)slot=(slot+Math.floor(e.phase||0))%4;let p=(palettes31[theme]||palettes31.forest)[slot];return p}
function gait31(e){let a=state31(e);return a.speed>.3?Math.sin(a.gait):0}
function wing31(e){let a=state31(e);return Math.sin(time*(e.boss?7:9)+e.phase+Math.min(2,a.speed/35))* (a.speed>1?1:.65)}
const originalUpdate31=update;
update=function(dt){originalUpdate31(dt);if(!player||paused)return;for(let e of enemies){let a=state31(e),d=e.x-a.x;if(a.wasDead&&!e.dead)a.rebirth=(a.rebirth+1)%4;a.wasDead=!!e.dead;a.speed=Math.abs(d)/Math.max(.001,dt);if(!e.dead&&Math.abs(d)<30)a.gait+=Math.abs(d)*(e.boss?.105:.19);a.x=e.x;if(!e.dead&&(e.attack||0)>a.lastAttack+.5)a.strike=time;a.lastAttack=e.attack||0}};
window.Sprite31={version:31,palettes:palettes31,palette:(e,id)=>palette31(e,id),state:e=>({...state31(e)}),policy:'presentation-only; WeakMap; no entity/save writes',deathSeconds:.8};
})();

// Phan 2: V37 retains the V34 NPC vector motion byte-for-byte, removes all monster vector layers.
(()=>{'use strict';const oldPerson=SpriteSystem.person;
function stroke(x,y,kx,ky,tx,ty,col,w=2){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(kx,ky,tx,ty);ctx.stroke()}
SpriteSystem.person=function(x,y,color,dark,weapon,phase,pose,dir){let n=player&&NPCs.find(n=>Math.abs(n.x-camera-x)<2&&Math.abs(y-ground)<2&&n.color===color);if(!n)return oldPerson(x,y,color,dark,weapon,phase,pose,dir);if(x<-120||x>width+120)return;let seed=n.x*.013,t=time*1.7+seed,breath=Math.sin(t)*.006;ctx.save();ctx.translate(x,y);ctx.scale(1+breath*.4,1+breath);ctx.rotate(Math.sin(t*.6)*.006);ctx.translate(-x,-y);oldPerson(x,y,color,dark,weapon,phase,pose,dir);ctx.save();ctx.translate(x,y);let wave=Math.sin(time*1.9+seed);stroke(-8,-25,-15,-28-wave*2,-15,-33-wave*3,color,3);ellipse(-15,-34-wave*3,2.1,2.6,'#ecc796');ctx.restore();ctx.restore()};
window.SpriteDetail34={version:34,policy:'NPC vector secondary motion retained; monsters replaced by V37'};})();

// Phan 2: V34 maximin spawn placement on existing supports, 72 normals retained.
(()=>{'use strict';if(window.Spacing34)return;const build=MapSystem.build,reports=[],territories=new WeakMap(),baseBounds=bounds20;
bounds20=function(e,w){let b=baseBounds(e,w),t=territories.get(e);return !window.TerrainLevels39?.active&&t&&!e.aggro9?[Math.max(b[0],t[0]),Math.min(b[1],t[1])]:b};
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function nearest(es){let d=Infinity;for(let i=0;i<es.length;i++)for(let j=i+1;j<es.length;j++)d=Math.min(d,distance(es[i],es[j]));return d}
MapSystem.build=function(){build.call(this);reports.length=0;world.forEach((w,id)=>{if(id>=27||Maps[id].safe)return;let es=w.mobs.filter(e=>!e.boss),boss=w.mobs.filter(e=>e.boss),before=nearest(es),candidates=[];for(let p of w.platforms){if(p.detail34)continue;for(let x=Math.max(360,p.x1+26);x<=Math.min(4310,p.x2-26);x+=10){if(p.y>0&&w.platforms.some(q=>q.y>p.y&&q.x1<x&&q.x2>x))continue;if(boss.some(e=>Math.hypot(e.x-x,e.y-p.y)<100))continue;candidates.push({x,y:p.y,p:p.id,d:Infinity})}}
let selected=[];let ng=Math.floor(es.length/2);for(let j=0;j<ng;j++){let c={x:360+(j+.5)*3950/ng,y:0,p:0,d:0,used:true};selected.push(c);for(let v of candidates)v.d=Math.min(v.d,(v.x-c.x)**2+(v.y-c.y)**2)}for(let j=ng;j<es.length;j++){let best=null;for(let c of candidates){if(c.used||c.y===0)continue;if(!best||c.d>best.d||(c.d===best.d&&c.x<best.x))best=c}if(!best)break;best.used=true;selected.push(best);for(let c of candidates)c.d=Math.min(c.d,(c.x-best.x)**2+(c.y-best.y)**2)}
selected.sort((a,b)=>a.x-b.x||a.y-b.y);let ordered=es.slice().sort((a,b)=>(a.type||0)-(b.type||0)),kinds=new Map();for(let e of ordered){if(!kinds.has(e.type))kinds.set(e.type,[]);kinds.get(e.type).push(e)}ordered=[];while(ordered.length<es.length)for(let a of kinds.values())if(a.length)ordered.push(a.shift());
ordered.forEach((e,j)=>{let s=selected[j];if(!s)return;e.x=e.home=s.x;e.y=s.y;e.platform=s.p;e.aggro9=false;delete e.motion20});
for(let e of es){let p=w.platforms[e.platform],lo=Math.max(360,p.x1+20),hi=Math.min(4310,p.x2-20);for(let o of es){if(o===e||Math.abs(o.y-e.y)>=40)continue;let guard=Math.sqrt(1600-(o.y-e.y)**2),mid=(e.home+o.home)/2;if(o.home<e.home)lo=Math.max(lo,mid+guard/2);else hi=Math.min(hi,mid-guard/2)}territories.set(e,[Math.min(e.home,lo),Math.max(e.home,hi)])}
reports.push({id,name:Maps[id].name,count:es.length,bosses:boss.length,before,after:nearest(es),mobileCells:es.filter(e=>{let t=territories.get(e);return Math.max(e.home-t[0],t[1]-e.home)>=30}).length,sameLane:(()=>{let a=Infinity;for(let i=0;i<es.length;i++)for(let j=i+1;j<es.length;j++)if(es[i].y===es[j].y)a=Math.min(a,Math.abs(es[i].x-es[j].x));return a})()});});enemies=world[player.map].mobs};window.Spacing34={version:34,report:reports,nearest,territory:e=>territories.get(e)?.slice(),policy:'maximin on existing supports; no AI, counts, damage or rewards changes'};
})();
// Phan 2: three long terraced earth bands, split only at two jump corridors.
(()=>{'use strict';if(window.TerrainLevels39)return;const build=MapSystem.build,report=[];
const count=w=>Object.fromEntries([...new Set([0,...w.platforms.map(p=>p.y)])].sort((a,b)=>a-b).map(y=>[y,w.mobs.filter(e=>!e.boss&&e.y===y).length]));
MapSystem.build=function(){build.call(this);report.length=0;world.forEach((w,id)=>{if(id>=27||Maps[id].safe)return;const es=w.mobs.filter(e=>!e.boss),before=count(w),oldHeights=[...new Set(w.platforms.map(p=>p.y))].filter(y=>y>0).sort((a,b)=>a-b),bosses=w.mobs.filter(e=>e.boss).map(e=>JSON.stringify(e));
const start=340,end=4460,n=es.length/4,ground=w.platforms[0];w.platforms=[{...ground,id:0}];const lanes=[[w.platforms[0]],[],[],[]];
for(let section=0;section<3;section++)for(let k=0;k<3;k++){let x=340+section*1410+k*100,p={id:w.platforms.length,x1:x,x2:x+1300-k*200,y:[24,40,56][k],terrace39:true};w.platforms.push(p);lanes[k+1].push(p)}
let groups=new Map();for(let e of es){if(!groups.has(e.type))groups.set(e.type,[]);groups.get(e.type).push(e)}let ordered=[];while(ordered.length<es.length)for(let a of groups.values())if(a.length)ordered.push(a.shift());
let slots=[];for(let j=0;j<n;j++){slots.push({x:start+(j+.5)*(end-start)/n,p:w.platforms[0]});for(let l=1;l<4;l++){let p=lanes[l][Math.floor(j/6)];slots.push({x:p.x1+(j%6+.5)*(p.x2-p.x1)/6,p})}}slots.sort((a,b)=>a.x-b.x||a.p.y-b.p.y);ordered.forEach((e,j)=>{let s=slots[j];e.x=e.home=s.x;e.y=s.p.y;e.platform=s.p.id;e.aggro9=false;delete e.motion20});
for(let h of w.herbs){let p=w.platforms.filter(p=>h.x>=p.x1&&h.x<=p.x2).sort((a,b)=>b.y-a.y)[0]||w.platforms[0];h.y=p.y;h.platform=p.id}
report.push({id,name:Maps[id].name,oldHeights,heights:[24,40,56],before,after:count(w),normal:es.length,bossesUnchanged:bosses.every((s,j)=>s===JSON.stringify(w.mobs.filter(e=>e.boss)[j])),segmentsPerTier:3,sectionLengths:[1300,1100,900],baseGaps:110,stepInset:100});});enemies=world[player.map].mobs;};window.TerrainLevels39={active:true,version:39,report,heights:[24,40,56]};})();
