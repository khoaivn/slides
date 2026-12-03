'use strict';
const slides=[...document.querySelectorAll('.slide')];
const $=id=>document.getElementById(id);
let current=0,blocked=false,lastFocus=null,presentationStepIndex=0;
const rotatePortrait=document.body.hasAttribute('data-presentation')&&!document.body.classList.contains('preview')
 ? matchMedia('screen and (orientation: portrait)') : null;
function presentationPoint({clientX,clientY}){
 return rotatePortrait?.matches
  ? {x:clientY,y:document.body.getBoundingClientRect().right-clientX}
  : {x:clientX,y:clientY};
}
function presentationBounds(element){
 const bounds=element.getBoundingClientRect();
 if(!rotatePortrait?.matches)return bounds;
 return {left:bounds.top,top:document.body.getBoundingClientRect().right-bounds.right,width:bounds.height,height:bounds.width};
}
function fit(){const d=$('deck');const scaleX=d.clientWidth/1280,scaleY=d.clientHeight/720;slides.forEach(s=>s.style.transform=`scale(${scaleX},${scaleY})`);}
function go(index,updateHash=true){
 if(updateHash&&window.presentationStep?.(current,index)){
  presentationStepIndex=Math.max(0,presentationStepIndex+Math.sign(index-current));
  document.dispatchEvent(new Event('presentationstepchange'));
  return;
 }
 const next=Math.min(slides.length-1,Math.max(0,index));
 const focused=document.activeElement;
 const leavingFocusedSimulation=next!==current&&focused?.matches('iframe.sort-simulation')&&slides[current]?.contains(focused);
 if(index!==current)presentationStepIndex=0;
 current=next;
 slides.forEach((s,i)=>{
  s.classList.toggle('active',i===current);
  s.setAttribute('aria-hidden',String(i!==current));
 });
 $('counter').textContent=`${String(current+1).padStart(2,'0')} / ${slides.length}`;
 $('sectionLabel').textContent=slides[current].dataset.title;
 $('progressFill').style.width=`${(current+1)/slides.length*100}%`;
 $('prevBtn').disabled=current===0;
 $('nextBtn').disabled=current===slides.length-1;
 $('noteText').textContent=slides[current].querySelector('.speaker-notes').textContent;
 $('slideTime').textContent=`Suggested time ${slides[current].dataset.time}`;
 document.querySelectorAll('#overviewGrid button').forEach((b,i)=>b.classList.toggle('current',i===current));
 if(leavingFocusedSimulation)$('deck').focus({preventScroll:true});
 if(updateHash)history.replaceState(null,'',`#${current+1}`);
 fit();
 document.dispatchEvent(new Event('slidechange'));
}
function fromHash(){const number=Number(location.hash.slice(1));go(Number.isInteger(number)&&number>=1&&number<=slides.length?number-1:0,false);}
function notes(show=$('notesPanel').hidden){$('notesPanel').hidden=!show;$('notesBtn').setAttribute('aria-pressed',String(show));}
function overview(show=$('overview').hidden){if(show){lastFocus=document.activeElement;$('overview').hidden=false;document.querySelectorAll('#overviewGrid button')[current].focus();}else{$('overview').hidden=true;lastFocus?.focus();}}
function setImmersiveView(active){
 document.documentElement.classList.toggle('presentation-immersive',active);
 document.dispatchEvent(new Event('presentationfullscreenchange'));
}
async function fullscreen(){
 if(document.fullscreenElement){
  await document.exitFullscreen();
  return;
 }
 if(document.documentElement.classList.contains('presentation-immersive')){
  setImmersiveView(false);
  return;
 }
 try{
  if(document.fullscreenEnabled&&document.documentElement.requestFullscreen){
   await document.documentElement.requestFullscreen();
   if(document.fullscreenElement)return;
  }
 }catch{
  // A rejected native request can still use the presentation viewport.
 }
 setImmersiveView(true);
}
$('prevBtn').onclick=()=>go(current-1);$('nextBtn').onclick=()=>go(current+1);$('notesBtn').onclick=()=>notes();$('closeNotes').onclick=()=>notes(false);$('overviewBtn').onclick=()=>overview();$('closeOverview').onclick=()=>overview(false);$('fullBtn').onclick=fullscreen;
slides.forEach((s,i)=>{const b=document.createElement('button');const n=document.createElement('span');n.textContent=`${String(i+1).padStart(2,'0')} · ${s.dataset.time}`;b.append(n,document.createTextNode(s.dataset.title));b.onclick=()=>{go(i);overview(false);};$('overviewGrid').append(b);});
// One shortcut handler for every deck and its embedded simulations.
window.handlePresentationKey = function(e) {
 const editable=e.target?.matches?.('input,textarea,select')||e.target?.isContentEditable;
 if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&editable)return false;
 if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return false;
 const key=e.key.toLowerCase();
 if(key==='e'||key==='v'){
  if(editable||!window.deckRemote?.setLanguage)return false;
  e.preventDefault();e.stopImmediatePropagation();
  window.deckRemote.setLanguage(key==='e'?'en':'vi',{updateUrl:true});
  return true;
 }
 if(!$('overview').hidden){
  if(e.key==='Escape'){e.preventDefault();overview(false);return true;}
  if(e.key==='Tab'){
   const buttons=[...$('overview').querySelectorAll('button')];
   if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1).focus();}
   else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus();}
  }
  return false;
 }
 const frame=slides[current]?.querySelector('iframe.sort-simulation');
 if(key==='p'&&frame){
  if(editable)return false;
  e.preventDefault();e.stopImmediatePropagation();
  if(!e.repeat)frame.contentWindow?.postMessage({type:'selection-pseudocode'},location.protocol==='file:'||location.origin==='null'?'*':location.origin);
  return true;
 }
 const handled=['arrowright','arrowleft','arrowdown','arrowup','pagedown','pageup','home','end','-','=',' ','n','o','f','l','p','c','escape'].includes(key);
 if(!handled)return false;
 e.preventDefault();e.stopImmediatePropagation();
 if(key==='-'||key==='='){
  frame?.contentWindow?.postMessage({type:'selection-speed',delta:key==='='?1:-1},location.protocol==='file:'||location.origin==='null'?'*':location.origin);
  return true;
 }
 if(frame&&['arrowup','arrowdown',' '].includes(key)){
  frame.contentWindow?.postMessage(key===' '?{type:'selection-play'}:{type:'selection-step',delta:key==='arrowdown'?1:-1},location.protocol==='file:'||location.origin==='null'?'*':location.origin);
  return true;
 }
 switch(key){
  case 'arrowright':case 'arrowdown':case 'pagedown':case ' ':go(current+1);break;
  case 'arrowleft':case 'arrowup':case 'pageup':go(current-1);break;
  case 'home':go(0);break;
  case 'end':go(slides.length-1);break;
  case 'n':notes();break;
  case 'o':overview();break;
  case 'f':fullscreen();break;
  case 'l':setAnnotationMode('laser');break;
  case 'p':setAnnotationMode('pen');break;
  case 'c':$('clearInkBtn').click();break;
  case 'escape':
   if(document.documentElement.classList.contains('presentation-immersive'))setImmersiveView(false);
   notes(false);setAnnotationMode(null);break;
 }
 return true;
};
document.addEventListener('keydown',window.handlePresentationKey,true);
window.addEventListener('message',event=>{
 if(event.data?.type!=='presentation-key')return;
 const localFile=location.protocol==='file:'&&['null','file://'].includes(event.origin);
 if(event.origin!==location.origin&&!localFile)return;
 const frame=slides[current]?.querySelector('iframe.sort-simulation');
 if(!frame||event.source!==frame.contentWindow)return;
 const {key,code,altKey,ctrlKey,metaKey,shiftKey,isComposing}=event.data;
 if(typeof key!=='string')return;
 window.handlePresentationKey({key,code,altKey,ctrlKey,metaKey,shiftKey,isComposing,preventDefault(){},stopImmediatePropagation(){}});
});

let touchStart=null;
$('deck').addEventListener('touchstart',event=>{
 touchStart=presentationPoint(event.changedTouches[0]);
},{passive:true});
$('deck').addEventListener('touchend',event=>{
 const start=touchStart;
 touchStart=null;
 if(!start||event.target.closest('button,a'))return;
 const point=presentationPoint(event.changedTouches[0]);
 const dx=point.x-start.x,dy=point.y-start.y;
 if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)go(current+(dx<0?1:-1));
},{passive:true});
function quota(){const vi=document.documentElement.lang==='vi';const counts=blocked?[6,1,0]:[4,1,0];$('quotaCounts').replaceChildren(...counts.map((n,i)=>{const div=document.createElement('div');div.append(document.createTextNode(`${vi?'Nhãn':'Label'} ${i+1}`));const b=document.createElement('b');b.textContent=n;div.append(b);return div;}));$('quotaCalculation').textContent=blocked?'6 + 2 + 2 = 10 > 9':'4 + 2 + 2 = 8 ≤ 9';$('quotaCalculation').dataset.tex=blocked?'6+2+2=10>9':'4+2+2=8\\le9';window.renderPresentationMath?.($('quotaCalculation'));$('quotaStatus').textContent=vi?(blocked?'Không thể mở rộng: thiếu một chỗ':'Có thể mở rộng: đủ chỗ để đáp ứng mọi hạn mức'):(blocked?'Not extendable: one slot short':'Extendable: enough room to meet all quotas');$('quotaStatus').classList.toggle('blocked',blocked);$('quotaToggle').textContent=vi?(blocked?'Hiện trường hợp có thể mở rộng':'Hiện trường hợp không thể mở rộng'):(blocked?'Show an extendable state':'Show a blocked state');}
if($('quotaToggle')){
 $('quotaToggle').onclick=()=>{blocked=!blocked;quota();};
 document.addEventListener('presentationlanguagechange',quota);
}
const results={email:[533.860,532.127,478.412,534.246],grqc:[585.273,585.984,531.081,578.531]};
const names=['Fair-Greedy','Fair-Threshold','OPFSA','MPFSA'];
function chart(dataset){const values=results[dataset];$('resultsChart').replaceChildren(...values.map((value,i)=>{const row=document.createElement('div');row.className='bar-row';const name=document.createElement('span');name.textContent=names[i];const track=document.createElement('div');track.className='bar-track';const bar=document.createElement('div');bar.className='bar';bar.style.width=`${value/650*100}%`;track.append(bar);const number=document.createElement('span');number.className='bar-value';number.textContent=value.toFixed(3);row.append(name,track,number);return row;}));$('resultsChart').setAttribute('aria-label',`Objective values at B = 30 on ${dataset==='email'?'Email-Eu-core':'ca-GrQc'}. Bars use a common zero baseline and a 650-unit scale.`);document.querySelectorAll('[data-dataset]').forEach(b=>{b.classList.toggle('selected',b.dataset.dataset===dataset);b.setAttribute('aria-pressed',String(b.dataset.dataset===dataset));});}
document.querySelectorAll('[data-dataset]').forEach(b=>b.onclick=()=>chart(b.dataset.dataset));window.addEventListener('resize',fit);window.addEventListener('hashchange',fromHash);for(const event of ['fullscreenchange','presentationfullscreenchange'])document.addEventListener(event,()=>{
 const active=!!document.fullscreenElement||document.documentElement.classList.contains('presentation-immersive');
 $('fullBtn').setAttribute('aria-pressed',String(active));
 fit();
});if($('quotaToggle'))quota();if($('resultsChart'))chart('email');fromHash();

// Presentation annotation tools. Coordinates are stored relative to each slide.
const inkCanvas=$('annotationCanvas'),inkContext=inkCanvas.getContext('2d');
const slideInk=new Map();
const remoteSlideInk=new Map();
let remoteLaserTimer,displayedLaserSource;
let annotationMode=null,activeStroke=null,localLaser=null;
const annotationChanged=()=>document.dispatchEvent(new Event('presentationannotationchange'));
function annotationSnapshot(){
 return {slide:current,ink:JSON.stringify(slideInk.get(current)||[]),laser:!!localLaser,
  x:localLaser?.x??0,y:localLaser?.y??0,at:Date.now()};
}
function hideLaser(){
 clearTimeout(remoteLaserTimer);displayedLaserSource=undefined;
 $('laserPointer').hidden=true;clearLaserTrail();
}
function clearLocalLaser(){
 if(!localLaser)return;
 localLaser=null;hideLaser();annotationChanged();
}
function pointLocalLaser(event){
 if(displayedLaserSource!=='local')hideLaser();
 localLaser=inkPoint(event);displayedLaserSource='local';moveLaser(presentationPoint(event));annotationChanged();
}
function annotationBounds(){return presentationBounds(slides[current]);}
function renderInk(){
 const bounds=annotationBounds(),ratio=window.devicePixelRatio||1;
 inkCanvas.style.left=`${bounds.left}px`;inkCanvas.style.top=`${bounds.top}px`;
 inkCanvas.style.width=`${bounds.width}px`;inkCanvas.style.height=`${bounds.height}px`;
 inkCanvas.width=Math.round(bounds.width*ratio);inkCanvas.height=Math.round(bounds.height*ratio);
 inkContext.setTransform(ratio*bounds.width/1280,0,0,ratio*bounds.height/720,0,0);
 inkContext.strokeStyle='#e53935';inkContext.fillStyle='#e53935';inkContext.lineWidth=3;inkContext.lineCap='round';inkContext.lineJoin='round';
 for(const stroke of [...(slideInk.get(current)||[]),...(remoteSlideInk.get(current)||[])]){
  if(!stroke.length)continue;
  inkContext.beginPath();inkContext.moveTo(stroke[0].x,stroke[0].y);
  if(stroke.length===1){inkContext.arc(stroke[0].x,stroke[0].y,1.5,0,Math.PI*2);inkContext.fill();}
  else{for(const point of stroke.slice(1))inkContext.lineTo(point.x,point.y);inkContext.stroke();}
 }
}
function setAnnotationMode(mode){
 annotationMode=annotationMode===mode?null:mode;activeStroke=null;
 inkCanvas.style.pointerEvents=annotationMode?'auto':'none';
 inkCanvas.style.cursor=annotationMode==='pen'?'crosshair':annotationMode==='laser'?'none':'default';
 $('laserBtn').setAttribute('aria-pressed',String(annotationMode==='laser'));
 $('penBtn').setAttribute('aria-pressed',String(annotationMode==='pen'));
 clearLocalLaser();hideLaser();
}
function inkPoint(event){
 const b=annotationBounds(),point=presentationPoint(event);
 return {x:Math.max(0,Math.min(1280,(point.x-b.left)/b.width*1280)),y:Math.max(0,Math.min(720,(point.y-b.top)/b.height*720))};
}
let lastLaserPoint=null;
function clearLaserTrail(){document.querySelectorAll('.laser-trail').forEach(dot=>dot.remove());lastLaserPoint=null;}
function moveLaser(point){
 if(lastLaserPoint){
  const dx=point.x-lastLaserPoint.x,dy=point.y-lastLaserPoint.y;
  const steps=Math.min(60,Math.ceil(Math.hypot(dx,dy)/4));
  for(let i=0;i<steps;i++){
   const dot=document.createElement('div');dot.className='laser-trail';dot.setAttribute('aria-hidden','true');
   dot.style.left=`${lastLaserPoint.x+dx*i/steps}px`;dot.style.top=`${lastLaserPoint.y+dy*i/steps}px`;
   document.body.append(dot);dot.addEventListener('animationend',()=>dot.remove(),{once:true});
  }
 }
 lastLaserPoint=point;
 $('laserPointer').style.left=`${point.x}px`;$('laserPointer').style.top=`${point.y}px`;$('laserPointer').hidden=false;
}
$('laserBtn').onclick=()=>setAnnotationMode('laser');
$('penBtn').onclick=()=>setAnnotationMode('pen');
$('clearInkBtn').onclick=()=>{slideInk.delete(current);remoteSlideInk.delete(current);activeStroke=null;renderInk();annotationChanged();document.dispatchEvent(new Event('presentationinkclear'));};
inkCanvas.addEventListener('pointerdown',event=>{
 if(event.button!==0)return;
 if(annotationMode==='laser'){pointLocalLaser(event);return;}
 if(annotationMode!=='pen')return;
 event.preventDefault();inkCanvas.setPointerCapture(event.pointerId);
 activeStroke=[inkPoint(event)];if(!slideInk.has(current))slideInk.set(current,[]);
 const strokes=slideInk.get(current);
 if(strokes.reduce((count,stroke)=>count+stroke.length,0)>=4000){activeStroke=null;return;}
 strokes.push(activeStroke);renderInk();annotationChanged();
});
inkCanvas.addEventListener('pointermove',event=>{if(annotationMode==='laser')pointLocalLaser(event);else if(activeStroke&&slideInk.get(current).reduce((count,stroke)=>count+stroke.length,0)<4000){activeStroke.push(inkPoint(event));renderInk();annotationChanged();}});
function endInk(){activeStroke=null;}
inkCanvas.addEventListener('pointerup',endInk);inkCanvas.addEventListener('pointercancel',endInk);inkCanvas.addEventListener('lostpointercapture',endInk);
inkCanvas.addEventListener('pointerleave',clearLocalLaser);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearLocalLaser();});
document.addEventListener('slidechange',()=>{
 activeStroke=null;localLaser=null;hideLaser();renderInk();annotationChanged();
});
window.addEventListener('resize',renderInk);document.addEventListener('fullscreenchange',renderInk);document.addEventListener('presentationfullscreenchange',renderInk);
renderInk();

function resetAnnotations(){
 slideInk.clear();remoteSlideInk.clear();hideLaser();renderInk();
}
function receiveRemoteAnnotation(data,fromPresenter=false){
 if(data===null&&fromPresenter){slideInk.clear();if(displayedLaserSource===true)hideLaser();renderInk();return;}
 if(!data || !Number.isInteger(data.slide) || data.slide<0 || data.slide>=slides.length)return;
 try{
  const strokes=JSON.parse(data.ink||'[]');
  if(!Array.isArray(strokes)||strokes.length>4000)return;
  let count=0;
  for(const stroke of strokes){if(!Array.isArray(stroke))return;for(const p of stroke){if(++count>4000||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.x>1280||p.y<0||p.y>720)return;}}
  (fromPresenter?slideInk:remoteSlideInk).set(data.slide,strokes);
  if(data.slide!==current)return;
  renderInk();
 }catch{return;}
 if(localLaser)return;
 if(data.laser&&(fromPresenter||Date.now()-data.at<3000)&&Number.isFinite(data.x)&&Number.isFinite(data.y)){
  if(displayedLaserSource!==fromPresenter)hideLaser();
  displayedLaserSource=fromPresenter;
  const b=annotationBounds();moveLaser({x:b.left+data.x/1280*b.width,y:b.top+data.y/720*b.height});
  clearTimeout(remoteLaserTimer);
  if(!fromPresenter)remoteLaserTimer=setTimeout(hideLaser,700);
 }else if(displayedLaserSource===fromPresenter)hideLaser();
}
function syncPresentation(slide,step=0){
 if(!Number.isInteger(slide)||slide<0||slide>=slides.length||!Number.isInteger(step)||step<0||step>1000)return;
 if(slide!==current)go(slide,false);
 while(presentationStepIndex!==step){
  const direction=Math.sign(step-presentationStepIndex);
  if(!window.presentationStep?.(current,current+direction))break;
  presentationStepIndex+=direction;
  document.dispatchEvent(new Event('presentationstepchange'));
 }
}
window.deckRemote={
 labels:()=>slides.map(slide=>slide.dataset.title),
 notes:()=>slides[current].querySelector('.speaker-notes')?.textContent||'',
 annotationSnapshot,resetAnnotations,hideLaser,
 step:()=>presentationStepIndex,sync:syncPresentation,canNext:()=>!$('nextBtn').disabled,background:color=>{if(/^#[0-9a-f]{6}$/i.test(color))document.documentElement.style.setProperty('--slide-background',color);},go,current:()=>current,total:slides.length,annotation:receiveRemoteAnnotation,geometry:()=>{const b=annotationBounds();return {left:b.left,top:b.top,width:b.width,height:b.height,viewportWidth:innerWidth,viewportHeight:innerHeight};}};
