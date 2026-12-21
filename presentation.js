'use strict';

// Replace the artwork only. Each deck keeps its localized labels and shortcuts.
function renderPresentationTools() {
  const icons = {
    '.library-link:not(#languageToggle)': 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
    '#remoteBtn': 'M8 2.5h8A2.5 2.5 0 0 1 18.5 5v14a2.5 2.5 0 0 1-2.5 2.5H8A2.5 2.5 0 0 1 5.5 19V5A2.5 2.5 0 0 1 8 2.5ZM10 5h4m-3 13.5h2',
    '#laserBtn': 'M12 2v4m0 12v4M2 12h4m12 0h4M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    '#penBtn': 'm3 21 1.3-5.3L16.6 3.4a2.83 2.83 0 0 1 4 4L8.3 19.7 3 21Zm11-15 4 4M4.3 15.7l4 4',
    '#clearInkBtn': 'm3.2 12.8 9.6-9.6a2 2 0 0 1 2.8 0l5.2 5.2a2 2 0 0 1 0 2.8L11 21H8.6l-5.4-5.4a2 2 0 0 1 0-2.8ZM7 9l8 8m-4 4h10',
    '#overviewBtn': [3,14].flatMap(x => [3,14].map(y =>
      `M${x+1.5} ${y}h4q1.5 0 1.5 1.5v4q0 1.5-1.5 1.5h-4Q${x} ${y+7} ${x} ${y+5.5}v-4q0-1.5 1.5-1.5Z`
    )).join(' '),
    '#notesBtn': 'M5 3h14q2 0 2 2v9l-7 7H5q-2 0-2-2V5q0-2 2-2Zm9 18v-5q0-2 2-2h5M7.5 8h9m-9 4h4',
    '#fullBtn': 'M3 9V5q0-2 2-2h4m6 0h4q2 0 2 2v4m0 6v4q0 2-2 2h-4m-6 0H5q-2 0-2-2v-4'
  };
  for (const [selector, path] of Object.entries(icons)) {
    const button = document.querySelector('.toolbar .tools ' + selector);
    if (!button) continue;
    button.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="${path}"/></svg>`;
  }
}

function initPresentation() {
  renderPresentationTools();
  const slides=[...document.querySelectorAll('.slide')];
  const $=id=>document.getElementById(id);
  let current=0,lastFocus=null,presentationStepIndex=0;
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
  const deck = $('deck');
  function fit() {
    const x = deck.clientWidth / 1280, y = deck.clientHeight / 720;
    if (!x || !y) return;
    const fill = `scale(${x},${y})`;
    const contain = `scale(${Math.min(x, y)})`;
    for (const slide of slides) {
      slide.style.transform = slide.dataset.fit === 'contain' ? contain : fill;
    }
  }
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
   const frame=slides[current]?.querySelector('iframe.sort-simulation:not(.reading-lesson > iframe)');
   if(editable&&(key==='p'||key==='c'))return false;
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
    case 'p':
     if(!e.repeat)setAnnotationMode('pen');
     break;
    case 'c':
     if(e.repeat)break;
     slides[current]?.classList.toggle('slide-code-hidden');
     frame?.contentWindow?.postMessage({type:'selection-pseudocode'},location.protocol==='file:'||location.origin==='null'?'*':location.origin);
     break;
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
   const frame=slides[current]?.querySelector('iframe.sort-simulation:not(.reading-lesson > iframe)');
   if(!frame||event.source!==frame.contentWindow)return;
   const {key,code,altKey,ctrlKey,metaKey,shiftKey,isComposing,repeat}=event.data;
   if(typeof key!=='string')return;
   window.handlePresentationKey({key,code,altKey,ctrlKey,metaKey,shiftKey,isComposing,repeat,preventDefault(){},stopImmediatePropagation(){}});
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
  window.addEventListener('resize',fit);window.addEventListener('hashchange',fromHash);for(const event of ['fullscreenchange','presentationfullscreenchange'])document.addEventListener(event,()=>{
   const active=!!document.fullscreenElement||document.documentElement.classList.contains('presentation-immersive');
   $('fullBtn').setAttribute('aria-pressed',String(active));
   fit();
  });
  fromHash();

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
  // Layout can settle after the first measurement without a window resize.
  function refitDeck() {
    fit();
    renderInk();
  }
  new ResizeObserver(refitDeck).observe(deck);
  window.addEventListener('pageshow', refitDeck);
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
  const interactionSelectors = {
   p:'button#play', n:'button#next', b:'button#prev, button#previous',
   r:'button#reset', c:'button#pseudocodeToggle'
  };
  const activeSimulation = () => slides[current].querySelector('iframe.sort-simulation');
  function interactionAt(x,y){
   let target=document.elementFromPoint(x,y);
   const frame=activeSimulation();
   if(frame&&target===frame&&frame.contentDocument){
    const bounds=frame.getBoundingClientRect();
    target=frame.contentDocument.elementFromPoint(
     (x-bounds.left)/bounds.width*frame.clientWidth,
     (y-bounds.top)/bounds.height*frame.clientHeight
    );
   }
   const button=target?.closest('button:not(:disabled)');
   if(!button)return;
   if(!frame||button.ownerDocument!==frame.contentDocument)return;
   return Object.keys(interactionSelectors).find(action=>button.matches(interactionSelectors[action]));
  }
  function interact(action){
   if(!Object.hasOwn(interactionSelectors,action))return;
   activeSimulation()?.contentDocument?.querySelector(interactionSelectors[action])?.click();
  }
  function interactionState(){
   return activeSimulation()?.contentWindow?.remoteSimulation?.read();
  }
  function syncInteraction(state){
   if(!Number.isSafeInteger(state)||state<0)return;
   activeSimulation()?.contentWindow?.remoteSimulation?.restore(state);
  }
  window.deckRemote={
   labels:()=>slides.map(slide=>slide.dataset.title),
   notes:()=>slides[current].querySelector('.speaker-notes')?.textContent||'',
   annotationSnapshot,resetAnnotations,hideLaser,interactionAt,interact,interactionState,syncInteraction,
   step:()=>presentationStepIndex,sync:syncPresentation,canNext:()=>!$('nextBtn').disabled,background:color=>{if(/^#[0-9a-f]{6}$/i.test(color))document.documentElement.style.setProperty('--slide-background',color);},go,current:()=>current,total:slides.length,annotation:receiveRemoteAnnotation,geometry:()=>{const b=annotationBounds();return {left:b.left,top:b.top,width:b.width,height:b.height,viewportWidth:innerWidth,viewportHeight:innerHeight};}};
  return presentationBounds;
}

function initPresentationSections() {
  {
    const bar = document.querySelector('.presentation-sections');
    const slides = [...document.querySelectorAll('#deck > .slide')];
    const links = [...bar.querySelectorAll('a')];
    const starts = links.map(link => Number(link.hash.slice(1)) - 1);
    const ends = [...starts.slice(1), slides.length];

    bar.style.gridTemplateColumns = starts
      .map((start, index) => `minmax(0, ${ends[index] - start}fr)`)
      .join(' ');

    document.addEventListener('slidechange', () => {
      const active = slides.findIndex(slide => slide.classList.contains('active'));
      links.forEach((link, index) => {
        if (active >= starts[index] && active < ends[index]) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    });
  }
}

function initPresentationLanguage() {
  {
    const toggle = document.getElementById('languageToggle');
    const deckSlides = [...document.querySelectorAll('#deck .slide')];
    const simulations = [...document.querySelectorAll('iframe.sort-simulation')];
    const defaultLanguage = document.documentElement.lang;
    const dictionaries = presentationTranslations;
    const edits = [];

    function register(value, write, vietnamese) {
      if (!value) return;
      const key = value.trim().replace(/\s+/g, ' ');
      const vi = vietnamese ?? (Object.hasOwn(dictionaries.vi, key) ? dictionaries.vi[key] : undefined);
      const en = Object.hasOwn(dictionaries.en, key) ? dictionaries.en[key] : undefined;
      if (vi !== undefined || en !== undefined) {
        edits.push({
          en: en === undefined ? value : value.replace(/\S[\s\S]*\S|\S/, () => en),
          vi: vi === undefined ? value : value.replace(/\S[\s\S]*\S|\S/, () => vi),
          write
        });
      }
    }

    // Algorithm listings stay in English when the surrounding slide changes language.
    for (const listing of document.querySelectorAll('#deck .pseudocode, #deck pre')) {
      listing.lang = 'en';
      listing.translate = false;
    }

    const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (!parent || parent.closest('script, style, code, pre, [translate="no"], [data-tex], #languageToggle, #overviewGrid, #sectionLabel, #slideTime, #noteText, #quotaCounts, #quotaStatus, #quotaToggle, #streamDecision')) continue;
      register(node.data, value => { node.data = value; }, parent.dataset.vi);
    }
    for (const name of ['title', 'aria-label', 'alt', 'data-title', 'placeholder']) {
      for (const node of document.querySelectorAll('[' + name + ']')) {
        if (node === toggle || node.closest('[translate="no"]')) continue;
        const vietnamese = name === 'aria-label' ? node.dataset.viLabel :
          name === 'data-title' ? node.dataset.viTitle : undefined;
        register(node.getAttribute(name), value => node.setAttribute(name, value), vietnamese);
      }
    }

    function languageUrl(language) {
      const url = new URL(location.href);
      url.searchParams.set('lang', language);
      return url;
    }

    function syncSlideLabels() {
      const slide = deckSlides.find(item => item.classList.contains('active'));
      if (!slide) return;
      const vietnamese = document.documentElement.lang === 'vi';
      document.getElementById('sectionLabel').textContent = slide.dataset.title;
      document.getElementById('noteText').textContent = slide.querySelector('.speaker-notes').textContent;
      document.getElementById('slideTime').textContent =
        (vietnamese ? 'Thời lượng gợi ý ' : 'Suggested time ') + slide.dataset.time;
      toggle.href = languageUrl(toggle.hreflang);
    }

    function updateFullscreenLabel() {
      const button = document.getElementById('fullBtn');
      const active = document.fullscreenElement || document.documentElement.classList.contains('presentation-immersive');
      const english = active ? 'Exit fullscreen (F)' : 'Fullscreen (F)';
      button.title = document.documentElement.lang === 'vi' ? dictionaries.vi[english] : english;
      button.setAttribute('aria-label', button.title);
    }

    function syncSimulation(frame) {
      const origin = location.protocol === 'file:' ? '*' : location.origin;
      frame.contentWindow?.postMessage({
        type: 'presentation-language',
        language: document.documentElement.lang
      }, origin);
    }

    for (const frame of simulations) {
      frame.addEventListener('load', () => syncSimulation(frame));
    }

    function setLanguage(language) {
      const vietnamese = language === 'vi';
      document.documentElement.lang = language;
      for (const edit of edits) edit.write(edit[language]);

      const overviewButtons = document.querySelectorAll('#overviewGrid button');
      deckSlides.forEach((slide, index) => {
        // SOICT titles are translated in the slide headings.
        const heading = slide.querySelector('h2');
        if (heading?.querySelector('[data-vi]') || heading?.hasAttribute('data-vi')) {
          slide.dataset.title = heading.textContent.trim();
        }
        overviewButtons[index].lastChild.textContent = slide.dataset.title;
        slide.querySelector('.slide-page-number')?.setAttribute('aria-label',
          (vietnamese ? 'Trang ' : 'Slide ') + (index + 1));
      });

      const target = vietnamese ? 'en' : 'vi';
      toggle.lang = target;
      toggle.hreflang = target;
      toggle.textContent = target.toUpperCase();
      toggle.title = vietnamese ? 'Switch to English' : 'Chuyển sang tiếng Việt';
      toggle.setAttribute('aria-label', toggle.title);
      syncSlideLabels();
      updateFullscreenLabel();
      simulations.forEach(syncSimulation);
      document.dispatchEvent(new Event('presentationlanguagechange'));
    }

    document.addEventListener('slidechange', syncSlideLabels);
    document.addEventListener('fullscreenchange', updateFullscreenLabel);
    document.addEventListener('presentationfullscreenchange', updateFullscreenLabel);
    toggle.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      window.deckRemote.setLanguage(toggle.hreflang, {updateUrl: true});
    });
    window.deckRemote.setLanguage = (language, {updateUrl = false} = {}) => {
      if (language !== 'en' && language !== 'vi') return;
      if (updateUrl) history.replaceState(history.state, '', languageUrl(language));
      if (document.documentElement.lang !== language) setLanguage(language);
    };
    const requested = new URLSearchParams(location.search).get('lang');
    setLanguage(requested === 'en' || requested === 'vi' ? requested : defaultLanguage);
  }
}

// Register any slide-specific steps before the first navigation event.
function startPresentation({beforeStart, afterStart, afterLanguage, afterMath} = {}) {
  document.body.classList.toggle('preview', new URLSearchParams(location.search).has('preview'));
  beforeStart?.();
  window.prepareCodeSlides?.();
  const bounds = initPresentation();
  initRemote();
  afterStart?.();
  initPresentationLanguage();
  afterLanguage?.();
  window.initPresentationMath?.();
  afterMath?.(bounds);
}
