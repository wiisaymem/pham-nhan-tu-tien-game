/* Van Du Ky v35: presentation only; no gameplay state, storage or key handlers. */
(()=>{'use strict';if(window.VDKMotion35)return;const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const css=document.createElement('style');css.id='vdk-motion-35';css.textContent=`
:root{--motion35-ease:cubic-bezier(.2,.7,.25,1)}
button{transition:background-color .16s ease,border-color .16s ease,box-shadow .16s ease,filter .16s ease;touch-action:manipulation}
@media(hover:hover){button:not(:disabled):hover{box-shadow:0 0 0 1px #b9f3d335,0 3px 12px #062f3538;filter:brightness(1.06)}}
button:focus-visible,input:focus-visible{outline:2px solid #b7ead6;outline-offset:3px}
button:active:not(:disabled){filter:brightness(1.13)}
.bar i{position:relative;overflow:hidden;transition:width .2s linear;isolation:isolate}
.bar i::after{content:'';position:absolute;inset:0;background:linear-gradient(100deg,transparent 20%,#fff8 48%,transparent 75%);opacity:.25;transform:translateX(-100%);animation:v35-flow 4.8s linear infinite;pointer-events:none}
#mpbar::after{animation-delay:-1.6s}#xpbar::after{animation-delay:-3.2s}
.bar:has(i[style*="100%"]) {box-shadow:0 0 5px #c4f5ce60}
#modal{transition:opacity .18s ease,display .18s allow-discrete;opacity:1}
#modal.hide{opacity:0;pointer-events:none}
#panel{transform-origin:50% 45%;overscroll-behavior:contain}
#gate{transition:opacity .22s ease,display .22s allow-discrete}
#gate.hide{opacity:0;pointer-events:none}
#login:not(.hide),#sectscreen:not(.hide){animation:v35-enter .28s var(--motion35-ease) both}
#ui:not(.hide){animation:v35-fade .3s ease both}
.sect{position:relative;overflow:hidden}
.sect::after{content:'';position:absolute;left:12px;right:12px;bottom:8px;height:1px;background:linear-gradient(90deg,transparent,#d5f4cf65,transparent);pointer-events:none}
.skill{overflow:hidden}
.skill:not(:disabled):has(.cool.hide){box-shadow:inset 0 0 8px #b5eac51f,0 0 3px #aee5d025}
.skill .cool{overflow:hidden;isolation:isolate}
.skill .cool::before{content:'';position:absolute;inset:-60%;background:conic-gradient(from 0deg,transparent 0deg,#b9ecea28 55deg,transparent 100deg);animation:v35-sweep 2.4s linear infinite;pointer-events:none;z-index:-1}
.itemSlot,.equipCell{transition:border-color .16s ease,box-shadow .16s ease,background-color .16s ease}
@keyframes v35-flow{to{transform:translateX(100%)}}
@keyframes v35-sweep{to{transform:rotate(360deg)}}
@keyframes v35-enter{from{opacity:0;transform:translateY(10px) scale(.992)}to{opacity:1;transform:none}}
@keyframes v35-fade{from{opacity:0}to{opacity:1}}
@starting-style{#modal:not(.hide){opacity:0}#gate:not(.hide){opacity:0}}
@media(max-width:700px){.bar i::after,.skill .cool::before{animation:none!important}.bar i::after{transform:translateX(0);opacity:.12}}
@media(prefers-reduced-motion:reduce){#vdk-motion-35~*{scroll-behavior:auto}button,.bar i,#modal,#gate,.itemSlot,.equipCell{transition:none!important}#login,#sectscreen,#ui,.bar i::after,.skill .cool::before{animation:none!important}}
`;document.head.append(css);
let openings=0;const panel=document.querySelector('#panel');let pending=false;
const enter=()=>{pending=false;if(reduced.matches||!panel||document.querySelector('#modal')?.classList.contains('hide'))return;panel.getAnimations().forEach(a=>a.cancel());panel.animate([{opacity:.45,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:190,easing:'cubic-bezier(.2,.7,.25,1)'});openings++};
const panelObserver=panel?new MutationObserver(()=>{if(!pending){pending=true;queueMicrotask(enter)}}):null;panelObserver?.observe(panel,{childList:true});
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('button');if(!b||b.disabled||reduced.matches)return;b.animate([{transform:'scale(1)'},{transform:'scale(.975)'},{transform:'scale(1)'}],{duration:150,easing:'ease-out'});},{passive:true});
if(typeof notify==='function'){const prior=notify;notify=function(...args){const result=prior.apply(this,args);if(!reduced.matches&&/nhận|nhặt|thu được|thưởng|mua thành công|bán được/i.test(String(args[0]))){const status=document.querySelector('#status');status?.getAnimations().forEach(a=>a.cancel());status?.animate([{opacity:.45,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:320,easing:'ease-out'});document.querySelector('#level')?.animate([{filter:'brightness(1)'},{filter:'brightness(1.6)'},{filter:'brightness(1)'}],{duration:520})}return result}}
window.VDKMotion35=Object.freeze({version:35,get panelOpenings(){return openings},reducedMotion:()=>reduced.matches});
})();
