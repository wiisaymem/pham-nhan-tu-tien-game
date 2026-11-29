/* Phan 2: 45 PNG item sprites. Presentation only; no save or gameplay changes. */
(()=>{'use strict';if(window.ItemSprites45)return;
const base='https://raw.githubusercontent.com/wiisaymem/tu-tien-cuon-ngang/main/assets/items/',names=["kiem-cap-1","kiem-cap-2","kiem-cap-3","kiem-cap-4","quat-cap-1","quat-cap-2","quat-cap-3","quat-cap-4","la-bua-cap-1","la-bua-cap-2","la-bua-cap-3","la-bua-cap-4","truong-cap-1","truong-cap-2","truong-cap-3","truong-cap-4","ao-cap-1","ao-cap-2","ao-cap-3","ao-cap-4","dai-cap-1","dai-cap-2","dai-cap-3","dai-cap-4","giay-cap-1","giay-cap-2","giay-cap-3","giay-cap-4","nhan-cap-1","nhan-cap-2","nhan-cap-3","nhan-cap-4","da-cuong-hoa-cap-1","da-cuong-hoa-cap-2","da-cuong-hoa-cap-3","linh-duoc","tinh-thach","bua-nang-cap","bua-luyen-che","bua-bao-ho","sach-ky-nang","ui-nhan-vat","ui-ky-nang","ui-cai-dat","ui-nhiem-vu"],images={},errors=[];
const url=n=>base+n+'.png?items=45a';
for(const n of names){const im=new Image();im.crossOrigin='anonymous';im.src=url(n);im.onerror=()=>errors.push(n);images[n]=im}
const tier=q=>Math.max(1,Math.min(4,(Number(q)||0)+1)),weapons=['kiem','quat','truong','la-bua'];
function key(g={}){const slot=g.slot||'weapon',q=tier(g.quality),s=g.sect??player?.sect??0;return (slot==='weapon'?weapons[s]:({armor:'ao',boots:'giay',belt:'dai',ring:'nhan',charm:'la-bua'})[slot]||'ao')+'-cap-'+q}
const oldGear=Pixel18.gear.bind(Pixel18),oldItem=Pixel18.item.bind(Pixel18);
Pixel18.gear=g=>url(key(g));
Pixel18.item=function(word){const w=String(word).toLowerCase().normalize('NFC'),m=w.match(/cấp\s*([1-4])/),q=m?+m[1]-1:/thiên|kim loan/.test(w)?3:/huyền|tử hà/.test(w)?2:/linh phẩm|đào vân/.test(w)?1:0;
if(/ngoại trang|đồ ăn|rương/.test(w))return oldItem(word);
if(/đá cường|tinh thạch cấp/.test(w))return url('da-cuong-hoa-cap-'+Math.min(3,q+1));
if(/tinh thạch|linh thạch|^lt$/.test(w))return url('tinh-thach');
if(/bùa.*luyện/.test(w))return url('bua-luyen-che');
if(/bùa.*bảo/.test(w))return url('bua-bao-ho');
if(/bùa.*(?:nâng|may|cường)/.test(w))return url('bua-nang-cap');
if(/sách|bí kíp/.test(w))return url('sach-ky-nang');
if(/linh dược|linh thảo|dược liệu/.test(w))return url('linh-duoc');
let slot=/vũ khí|kiếm|quạt|trượng|cung|lá bùa/.test(w)?'weapon':/giáp|đạo bào|^áo/.test(w)?'armor':/giày/.test(w)?'boots':/đai/.test(w)?'belt':/nhẫn/.test(w)?'ring':null;
if(slot){let s=/kiếm/.test(w)?0:/quạt/.test(w)?1:/trượng/.test(w)?2:/cung|lá bùa/.test(w)?3:player?.sect??0;return url(key({slot,quality:q,sect:s}))}return oldItem(word)};
function draw(g,x,y,size=68,dir=1){if(!g)return;let im=images[key(g)];if(!im?.complete||!im.naturalWidth)return;ctx.save();ctx.translate(x,y);ctx.scale(dir,1);ctx.drawImage(im,-size/2,-size/2,size,size);ctx.restore()}
const person=SpriteSystem.person;
SpriteSystem.person=function(x,y,color,dark,weapon,phase,pose,dir){let isPlayer=player&&Math.abs(x-(player.x-camera))<1&&Math.abs(y-(ground-player.z))<2&&color===Sects[player.sect].color;if(!isPlayer)return person.apply(this,arguments);draw(player.equipped,x-10*(dir||1),y-35,72,dir||1);return person.call(this,x,y,color,dark,-1,phase,pose,dir)};
portrait5=function(){let el=document.querySelector('#portrait5');if(!el||!player)return;let old=ctx;try{ctx=el.getContext('2d');ctx.clearRect(0,0,220,250);let bg=ctx.createRadialGradient(110,120,10,110,120,110);bg.addColorStop(0,'#629d8666');bg.addColorStop(1,'#173d4400');ctx.fillStyle=bg;ctx.fillRect(0,0,220,250);draw(player.equipped,78,120,168);let s=Sects[player.sect];ctx.save();ctx.translate(110,205);ctx.scale(2.5,2.5);person(0,0,s.color,s.dark||'#345d68',-1,0,false,1);ctx.restore();el.setAttribute('aria-label','Nhân vật và vũ khí đang trang bị sau lưng')}finally{ctx=old}};
const css=document.createElement('style');css.textContent='.item-ui45{width:24px!important;height:24px!important;object-fit:contain;vertical-align:middle;margin-right:4px;pointer-events:none}';document.head.append(css);
function menus(){for(const [sel,n]of [['#character','ui-nhan-vat'],['#skillTab7','ui-ky-nang'],['#settings','ui-cai-dat'],['#quest','ui-nhiem-vu']]){const b=document.querySelector(sel);if(!b||b.querySelector('.item-ui45'))continue;const im=document.createElement('img');im.className='item-ui45';im.alt='';im.src=url(n);b.prepend(im)}}
const decorate=UI16.decorate.bind(UI16);UI16.decorate=function(){decorate();menus()};
new MutationObserver(menus).observe(document.body,{childList:true,subtree:true});menus();
window.ItemSprites45={version:45,names,images,errors,key,url,draw,presentationOnly:true};
})();
