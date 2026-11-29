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
