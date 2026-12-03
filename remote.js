'use strict';
(async() => {
 if(new URLSearchParams(location.search).has('preview'))return;
 const $ = id => document.getElementById(id);
 // Convert a touch through the rotated iframe into the actual slide bounds.
 function slidePoint(clientX,clientY,frame,rotated,geometry){
  const u=rotated?(clientY-frame.top)/frame.height:(clientX-frame.left)/frame.width;
  const v=rotated?(frame.right-clientX)/frame.width:(clientY-frame.top)/frame.height;
  const x=(u*geometry.viewportWidth-geometry.left)/geometry.width*1280;
  const y=(v*geometry.viewportHeight-geometry.top)/geometry.height*720;
  return {x:Math.max(0,Math.min(1280,x)),y:Math.max(0,Math.min(720,y))};
 }
 const DEFAULT_DATABASE='https://slides-35d62-default-rtdb.asia-southeast1.firebasedatabase.app';
 const PRESENTATIONS={'ncs-soict':{path:'NCS-Soict2026.html',title:'SOICT 2026'},'dsa-sort':{path:'dsa-sort.html',title:'DSA · Sort'},'dsa-linked-lists':{path:'DSA-linked-lists.html',title:'DSA · Linked Lists'},csonet:{path:'NCS-Csonet2026.html',title:'CSONET'},'ltc-introduction':{path:'LTC-introduction.html',title:'Lập trình C/C++'}};
 let loadedPresentation=null,loadedPreviewUrl='';
 const FIXED_ROOM='464f25357d6c0340eca766a44c6824ce';
 const controller = document.body.dataset.remote === 'controller';
 if(!controller){
  $('remoteBtn').onclick=()=>{if(!$('remoteDialog').open)$('remoteDialog').showModal();};
  $('remoteClose').onclick=()=>$('remoteDialog').close();
 }
 let access;
 try{const {authorizeRemote}=await import('./remote-auth.js?v=20261110-manual-login');access=await authorizeRemote({controller});}
 catch(error){$('remoteStatus').textContent=error.message;return;}
 if(!controller)$('remoteInternal').hidden=false;
 let database='', room='', timer, session=null, busy=false, applied='', disposed=false;
 let writeQueue=Promise.resolve();
 let hostSessionId='',phoneSessionId='',fixedController=false;
 let annotationStream=null,previewSlide=-1,connected=false;
 let lastHeartbeat=null,lastHeartbeatAt=0,heartbeatConfirmed=false;
 let tool='swipe',gesture=null,stroke=null,laser=null;
 const phoneInk=new Map();
 let annotationPending=null,annotationSending=false,annotationTimer;
 let previewReady=false,previewLanguage='',presenterAnnotation=null,presentedAnnotation=null;
 let streamGeneration=0;
 const phoneAnnotations=new Map();
 function loadPresentation(id,sessionId){
  if(!PRESENTATIONS[id])throw Error('Bài thuyết trình chưa được hỗ trợ. Tải lại website để cập nhật.');
  const url=new URL(PRESENTATIONS[id].path,location.href);
  url.searchParams.set('preview','1');
  url.searchParams.set('v',sessionId);
  if(loadedPreviewUrl===url.href)return;
  showSlideName('');
  loadedPresentation=id;loadedPreviewUrl=url.href;previewSlide=-1;previewReady=false;previewLanguage='';
  $('remotePreview').src=loadedPreviewUrl;
 }
 function preview(){return previewReady?$('remotePreview').contentWindow.deckRemote:null;}
 function currentAnnotation(){const index=session?.state?.slide??0;return {slide:index,ink:JSON.stringify(phoneInk.get(index)||[]),laser:!!laser,x:laser?.x||0,y:laser?.y||0,at:Date.now()};}
 function renderPresenterAnnotation(){
  const deck=preview();
  if(!deck||presenterAnnotation===presentedAnnotation)return;
  if(presenterAnnotation&&presenterAnnotation.slide!==deck.current())return;
  deck.annotation(presenterAnnotation,true);
  presentedAnnotation=presenterAnnotation;
 }
 function receivePhoneAnnotation(data){
  if(!data||data.at<=(phoneAnnotations.get(data.slide)?.at??0))return;
  try{
   const strokes=JSON.parse(data.ink);
   if(!Array.isArray(strokes))return;
   phoneAnnotations.set(data.slide,data);
   phoneInk.set(data.slide,strokes);
   if(gesture?.slide===data.slide){gesture=null;stroke=null;laser=null;}
   if(previewSlide===data.slide)preview()?.annotation(data);
  }catch{}
 }
 function queueWrite(path,value){
  annotationPending={path,value,sessionId:session.sessionId};
  if(!annotationTimer&&!annotationSending)annotationTimer=setTimeout(flushAnnotation,80);
 }
 function queuePresenterAnnotation(){
  if(session&&!disposed)queueWrite('/presenterAnnotation',window.deckRemote.annotationSnapshot());
 }
 function queueAnnotation(){
  if(!connected)return;
  const value=currentAnnotation();
  phoneAnnotations.set(value.slide,value);
  preview()?.annotation(value);
  queueWrite('/annotation',value);
 }
 async function flushAnnotation(){
  annotationTimer=null;if(annotationSending||!annotationPending)return;
  const {path,value,sessionId}=annotationPending;annotationPending=null;
  if(session?.sessionId!==sessionId||disposed)return;
  annotationSending=true;
  try{await request(path,'PUT',value);}catch{status('Không gửi được Laser/Pen. Kiểm tra mạng và Publish Rules mới.');}
  finally{annotationSending=false;if(annotationPending)annotationTimer=setTimeout(flushAnnotation,80);}
 }
 function stopAnnotationStream(){
  streamGeneration++;annotationStream?.close();annotationStream=null;
 }
 async function startAnnotationStream(){
  stopAnnotationStream();
  const generation=streamGeneration;
  const token=await access.getToken();if(disposed||generation!==streamGeneration)return;
  const path=controller?'presenterAnnotation':'annotation';
  const stream=new EventSource(`${database}/slideRooms/${room}/${path}.json?auth=${encodeURIComponent(token)}`);
  annotationStream=stream;
  stream.addEventListener('put',event=>{
   if(generation!==streamGeneration)return;
   try{
    const value=JSON.parse(event.data);
    if(value.path!=='/')return;
    if(controller){
     if(!value.data||!presenterAnnotation||value.data.at>=presenterAnnotation.at){
      presenterAnnotation=value.data;renderPresenterAnnotation();
     }
    }else if(value.data)window.deckRemote.annotation(value.data);
   }catch{status('Không đọc được dữ liệu Laser/Pen.');}
  });
  for(const name of ['cancel','auth_revoked'])stream.addEventListener(name,()=>{stream.close();if(annotationStream===stream)annotationStream=null;});
 }
 function setTool(value){
  tool=value;gesture=null;stroke=null;laser=null;
  document.querySelectorAll('[data-tool]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tool===value)));
  $('remoteGestureHint').textContent=value==='swipe'?'Vuốt trái: tiếp · Vuốt phải: trước':value==='laser'?'Chạm và kéo để chỉ laser':'Chạm và kéo để vẽ · Chọn biểu tượng bàn tay để vuốt slide';
  queueAnnotation();
 }
 function setupTools(){
  const surface=$('remoteSurface');
  const rotated=()=>matchMedia('(orientation:portrait) and (pointer:coarse)').matches;
  const point=event=>slidePoint(event.clientX,event.clientY,$('remotePreview').getBoundingClientRect(),rotated(),preview().geometry());
  document.querySelectorAll('[data-tool]').forEach(button=>button.onclick=()=>setTool(button.dataset.tool));
  $('remoteClear').onclick=()=>{if(!connected)return;phoneInk.delete(session.state.slide);laser=null;queueAnnotation();};
  surface.addEventListener('pointerdown',event=>{
   if(!connected||busy||gesture||event.button!==0||!preview()?.geometry)return;
   event.preventDefault();surface.setPointerCapture(event.pointerId);gesture={x:event.clientX,y:event.clientY,id:event.pointerId,slide:session.state.slide};
   if(tool==='pen'){const strokes=phoneInk.get(gesture.slide)||[];if(strokes.reduce((n,s)=>n+s.length,0)>=4000){gesture=null;status('Nét vẽ đã đầy. Xóa nét trước khi vẽ tiếp.');return;}stroke=[point(event)];strokes.push(stroke);phoneInk.set(gesture.slide,strokes);queueAnnotation();}
   if(tool==='laser'){laser=point(event);queueAnnotation();}
  });
  surface.addEventListener('pointermove',event=>{
   if(!gesture||gesture.id!==event.pointerId||!preview()?.geometry)return;
   if(tool==='laser'){laser=point(event);queueAnnotation();}
   if(tool==='pen'&&stroke){const strokes=phoneInk.get(gesture.slide)||[];if(strokes.reduce((n,s)=>n+s.length,0)>=4000){status('Nét vẽ đã đầy. Xóa nét trước khi vẽ tiếp.');return;}stroke.push(point(event));queueAnnotation();}
  });
  function finish(event){
   if(!gesture||gesture.id!==event.pointerId)return;
   const previous=gesture;gesture=null;stroke=null;
   if(tool==='swipe'&&event.type==='pointerup'){const dx=rotated()?event.clientY-previous.y:event.clientX-previous.x,dy=rotated()?previous.x-event.clientX:event.clientY-previous.y;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3)sendNavigation(dx<0?1:-1);}
   else{laser=null;queueAnnotation();}
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(event,finish);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){gesture=null;stroke=null;laser=null;queueAnnotation();}});
  setTool('swipe');
 }
 const status = message => { $('remoteStatus').textContent=message;if(!controller){const button=$('remoteBtn');button.title=`Điều khiển điện thoại: ${message}`;button.setAttribute('aria-label',button.title);} };
 window.addEventListener('remote-access-lost',()=>{disposed=true;connected=false;session=null;annotationPending=null;clearTimeout(timer);clearTimeout(annotationTimer);stopAnnotationStream();if(controller)buttons(true);status('Đã ngắt kết nối: cần đăng nhập lại.');});
 access.onTokenChanged(()=>{if(session&&!disposed)startAnnotationStream().catch(error=>status(error.message));});
 function validateDatabase(value) {
  const url=new URL(value.trim());
  if(url.protocol!=='https:' || !/^[a-z0-9-]+\.(?:[a-z0-9-]+\.)?(?:firebasedatabase\.app|firebaseio\.com)$/.test(url.hostname) || url.pathname!=='/' || url.search || url.hash) throw Error('Database URL chưa đúng. Hãy sao chép URL từ Firebase Realtime Database.');
  return url.origin;
 }
 async function request(path='',method='GET',data) {
  const token=await access.getToken();
  const response=await fetch(`${database}/slideRooms/${room}${path}.json?auth=${encodeURIComponent(token)}`,{method,cache:'no-store',headers:{'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data),signal:AbortSignal.timeout(10000)});
  if(!response.ok){const denied=response.status===401||response.status===403;const action=method==='GET'?'đọc phòng':'ghi phòng';const error=Error(denied?`Firebase từ chối ${action} (HTTP ${response.status}). Kiểm tra tài khoản Google và Publish đúng firebase.rules.json mới nhất.`:`Lỗi kết nối (${response.status}).`);error.permissionDenied=denied;throw error;}
  return response.json();
 }
 function sendNavigation(delta){if(session)sendSlide(Math.max(0,Math.min(session.total-1,session.state.slide+delta)),delta);}
 function closeSlidePicker(){if(!controller)return;$('remoteSlideOptions').hidden=true;$('remoteSlidePicker').setAttribute('aria-expanded','false');}
 function buttons(disabled) { document.querySelectorAll('[data-remote-nav]').forEach(button=>button.disabled=disabled); }
 // Keep the step with the acknowledgement inside the existing validated string field.
 // Older clients that send a plain command ID remain readable.
 function readAck(ack){
  try{const value=JSON.parse(ack);if(Array.isArray(value)&&typeof value[0]==='string'&&Number.isInteger(value[1])&&value[1]>=0&&value[1]<=1000)return {id:value[0],step:value[1],language:value[2]};}catch{}
  return {id:ack,step:0,language:undefined};
 }
 function showSlideName(title,language='vi'){
  const heading=$('remoteSlideName');
  heading.textContent=title||'Slide';
  heading.title=title;
  heading.lang=language;
 }
 function showState(state) {
  if(!state || !Number.isInteger(state.slide))return;
  $('remoteCounter').textContent=`${state.slide+1} / ${session.total}`;
  if(controller){
   const {step,language}=readAck(state.ack);
   const deck=preview();
   const background=session.background||'#ffffff';
   $('remotePrevious').disabled=busy||(state.slide===0&&step===0);
   $('remoteNext').disabled=busy||(state.slide===session.total-1&&step>0);
   document.querySelectorAll('[data-background]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.background===background)));
   if(!deck)return;
   deck.background(background);
   const frameLanguage=language||$('remotePreview').contentDocument.documentElement.lang;
   if(previewLanguage!==frameLanguage){
    deck.setLanguage?.(frameLanguage);
    previewLanguage=frameLanguage;
    $('remoteSlide').replaceChildren();$('remoteSlideOptions').replaceChildren();
    deck.labels().forEach((title,index)=>{
     const label=`${index+1}. ${title}`;
     $('remoteSlide').add(new Option(label,index));
     const item=document.createElement('button');
     item.type='button';item.setAttribute('role','option');item.dataset.slide=index;item.textContent=label;
     item.onclick=()=>{closeSlidePicker();sendSlide(index);};
     $('remoteSlideOptions').append(item);
    });
   }
   const changedSlide=previewSlide!==state.slide;
   if(changedSlide){gesture=null;stroke=null;laser=null;previewSlide=state.slide;}
   deck.sync(state.slide,step);
   if(changedSlide){
    deck.annotation({...currentAnnotation(),laser:false});
    presentedAnnotation=null;
   }
   renderPresenterAnnotation();
   $('remoteNext').disabled=busy||!deck.canNext();
   $('remoteSlide').value=String(state.slide);
   $('remoteSlidePicker').textContent=($('remoteSlide').selectedOptions[0]?.textContent||'Chọn slide')+' ▾';
   $('remoteSlideOptions').querySelectorAll('[data-slide]').forEach(item=>item.setAttribute('aria-selected',String(Number(item.dataset.slide)===state.slide)));
   const title=deck.labels()[deck.current()]||'';
   showSlideName(title,frameLanguage);
   $('remoteTitle').textContent=title;
   const notes=deck.notes();
   if($('remoteNotes').textContent!==notes)$('remoteNotes').textContent=notes;
   $('remoteTitle').lang=frameLanguage;$('remoteNotes').lang=frameLanguage;
  }
 }
 function hostState(ack){
  const deck=window.deckRemote;
  return {slide:deck.current(),ack:JSON.stringify([ack,deck.step(),document.documentElement.lang]),heartbeat:{'.sv':'timestamp'}};
 }
 function publishState(ack=applied) {
  const state=hostState(ack);
  const active=session;
  writeQueue=writeQueue.catch(()=>{}).then(()=>{if(!disposed&&session?.sessionId===active.sessionId)return request('/state','PUT',state);});
  return writeQueue;
 }
 async function poll() {
  if(disposed)return;
  if(!controller&&session&&session.expiresAt<=Date.now()){await startHost(true);return;}
  try {
   const value=await request();
   if(!value || value.expiresAt<=Date.now()){
    if(controller&&fixedController){connected=false;session=null;busy=false;stopAnnotationStream();phoneSessionId='';preview()?.resetAnnotations();showSlideName('');buttons(true);status('Đang chờ máy tính mở trang slide…');timer=setTimeout(poll,1500);return;}
    throw Error('Phòng đã đóng hoặc hết hạn. Tạo phòng mới trên máy tính.');
   }
   if(!controller&&value.sessionId!==hostSessionId){disposed=true;stopAnnotationStream();session=null;$('remoteSetup').hidden=false;$('remoteConnection').hidden=true;status('Đã chuyển quyền điều khiển sang phiên máy tính mới.');return;}
   if(controller&&phoneSessionId!==(value.sessionId||'')){phoneSessionId=value.sessionId||'';lastHeartbeat=null;lastHeartbeatAt=0;heartbeatConfirmed=false;busy=false;applied='';previewSlide=-1;phoneInk.clear();phoneAnnotations.clear();presenterAnnotation=null;presentedAnnotation=null;preview()?.resetAnnotations();gesture=null;stroke=null;laser=null;annotationPending=null;stopAnnotationStream();}
   if(disposed)return;
   if(!controller&&value.expiresAt-Date.now()<60000){session=value;await startHost(true);return;}
   session=value;
   if(!controller)window.deckRemote.background(value.background||'#ffffff');
   if(controller) {
    loadPresentation(value.presentation||'csonet',value.sessionId||'remote-preview-sync');
    if(!annotationStream)startAnnotationStream().catch(error=>status(error.message));
    receivePhoneAnnotation(value.annotation);
    if(value.presenterAnnotation&&(!presenterAnnotation||value.presenterAnnotation.at>presenterAnnotation.at))presenterAnnotation=value.presenterAnnotation;
    if(busy && readAck(value.state?.ack).id===applied)busy=false;
    // Observe heartbeat progress without comparing clocks on different devices.
    const heartbeat=value.state?.heartbeat;
    if(Number.isFinite(heartbeat)&&heartbeat!==lastHeartbeat){
     heartbeatConfirmed=lastHeartbeat!==null;
     lastHeartbeat=heartbeat;lastHeartbeatAt=performance.now();
    }
    const live=heartbeatConfirmed&&performance.now()-lastHeartbeatAt<15000;connected=live;
    buttons(!live||busy);showState(value.state);
    status(live?(busy?'Đang chuyển slide…':'Đã kết nối với máy tính'):(heartbeatConfirmed?'Máy tính mất kết nối. Đang chờ kết nối lại…':'Đang chờ tín hiệu từ máy tính…'));
    if(!live){buttons(true);if(heartbeatConfirmed){preview()?.hideLaser();presentedAnnotation=null;}}
   } else {
    if(value.command && value.command.id!==applied) {
     applied=value.command.id;
     const target=value.command.slide;
     if(!value.command.action&&Number.isInteger(target)&&target>=0&&target<value.total){
      const direction=value.command.id[0];
      window.deckRemote.go(direction==='+'?window.deckRemote.current()+1:direction==='-'?window.deckRemote.current()-1:target,direction==='+'||direction==='-');
     }
    }
    await publishState();
    status('Phòng đang mở · iPhone có thể kết nối');
   }
  } catch(error){status(error.message);if(controller){connected=false;preview()?.hideLaser();presentedAnnotation=null;buttons(true);}}
  if(!disposed)timer=setTimeout(poll,1000);
 }
 async function startHost(automatic=false) {
  clearTimeout(timer);
  disposed=false;
  const previous=session;
  $('remoteStart').disabled=true;
  try {
   database=validateDatabase($('databaseUrl').value);
   localStorage.setItem('csonetDatabase',database);
   room=FIXED_ROOM;hostSessionId=crypto.randomUUID();applied='';
   const slides=window.deckRemote.total;
   session={presentation:document.body.dataset.presentation||'csonet',sessionId:hostSessionId,total:slides,expiresAt:Date.now()+4*60*60*1000,state:hostState('')};
   if(previous?.background)session.background=previous.background;
   if(previous?.annotation)session.annotation=previous.annotation;
   await request('','PUT',session);
   const link=new URL('remote.html',location.href);if(database!==DEFAULT_DATABASE)link.hash=new URLSearchParams({db:database}).toString();
   $('remoteLink').value=link.href;if($('remoteOpen'))$('remoteOpen').href=link.href;$('remoteConnection').hidden=false;$('remoteSetup').hidden=true;
   disposed=false;queuePresenterAnnotation();startAnnotationStream().catch(error=>status(error.message));poll();
  } catch(error){status(error.message+' · Đang tự thử kết nối lại…');session=null;if(!disposed)timer=setTimeout(()=>startHost(true),5000);}finally{$('remoteStart').disabled=false;}
 }
 async function sendSlide(slide,direction=0) {
  if(busy || !session || slide<0 || slide>=session.total)return;
  busy=true;buttons(true);applied=(direction>0?'+':direction<0?'-':'')+crypto.randomUUID();status('Đang gửi…');
  try{await request('/command','PUT',{id:applied,slide});}
  catch(error){busy=false;status(error.message);showState(session.state);}
 }
 if(controller) {
  (async()=>{
   try{
    const params=new URLSearchParams(location.hash.slice(1));database=validateDatabase(params.get('db')||DEFAULT_DATABASE);room=params.get('room')||FIXED_ROOM;fixedController=!params.has('room');
    if(!/^[a-f0-9]{32}$/.test(room))throw Error('Liên kết không hợp lệ. Hãy mở liên kết từ máy tính.');
    $('remotePrevious').onclick=()=>sendNavigation(-1);
    $('remoteNext').onclick=()=>sendNavigation(1);
    $('remoteSlide').onchange=event=>sendSlide(Number(event.target.value));
    $('remoteSlidePicker').onclick=()=>{const popup=$('remoteSlideOptions');popup.hidden=!popup.hidden;$('remoteSlidePicker').setAttribute('aria-expanded',String(!popup.hidden));if(!popup.hidden)popup.querySelector('[aria-selected="true"]')?.focus();};
    document.addEventListener('click',event=>{if(!$('remoteSlideOptions').contains(event.target)&&!$('remoteSlidePicker').contains(event.target))closeSlidePicker();});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'){closeSlidePicker();$('remoteSlidePicker').focus();}});
    $('remoteBackground').onclick=()=>{const panel=$('remoteBackgroundOptions');panel.hidden=!panel.hidden;$('remoteBackground').setAttribute('aria-expanded',String(!panel.hidden));};
    document.querySelectorAll('[data-background]').forEach(button=>button.onclick=async()=>{
     if(!connected||!session)return;
     const color=button.dataset.background;const active=session.sessionId;
     $('remoteBackgroundOptions').hidden=true;$('remoteBackground').setAttribute('aria-expanded','false');
     try{await request('/background','PUT',color);if(session?.sessionId===active){session.background=color;preview()?.background(color);showState(session.state);}}
     catch(error){status('Không đổi được màu nền. '+error.message);}
    });
    document.addEventListener('click',event=>{if(!$('remoteBackgroundOptions').contains(event.target)&&!$('remoteBackground').contains(event.target)){$('remoteBackgroundOptions').hidden=true;$('remoteBackground').setAttribute('aria-expanded','false');}});
    document.addEventListener('keydown',event=>{
     if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||!connected||!session)return;
     if(event.target.closest('input,textarea,select,button,[contenteditable="true"]'))return;
     const delta=['ArrowRight','ArrowDown','PageDown',' '].includes(event.key)?1:['ArrowLeft','ArrowUp','PageUp'].includes(event.key)?-1:0;
     if(delta){event.preventDefault();sendNavigation(delta);}
    });
    setupTools();
    $('remotePreview').addEventListener('load',()=>{
     const frame=$('remotePreview').contentDocument;
     if(frame?.URL!==loadedPreviewUrl||frame.body?.dataset.presentation!==loadedPresentation)return;
     previewReady=!!$('remotePreview').contentWindow.deckRemote;
     if(previewReady&&session)showState(session.state);
    });
    poll();
   }catch(error){status(error.message);}
  })();
 } else {
  $('remoteBtn').onclick=()=>{$('remoteDialog').showModal();};
  $('remoteClose').onclick=()=>$('remoteDialog').close();
  $('databaseUrl').value=localStorage.getItem('csonetDatabase')||DEFAULT_DATABASE;
  $('remoteStart').onclick=()=>startHost();
  $('remoteCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('remoteLink').value);status('Đã sao chép liên kết. Mở trên trình duyệt điện thoại hoặc máy tính.');}catch{$('remoteLink').select();status('Hãy sao chép liên kết trong ô phía trên.');}};
  $('remoteStop').onclick=async()=>{
   disposed=true;stopAnnotationStream();clearTimeout(timer);await writeQueue.catch(()=>{});
   try{const active=await request();if(active?.sessionId===hostSessionId)await request('','DELETE');status('Đã ngắt kết nối. Mở lại trang slide để tự kết nối.');}catch(error){status(error.message);}
   session=null;room='';$('remoteSetup').hidden=false;$('remoteConnection').hidden=true;
  };
  document.addEventListener('presentationannotationchange',queuePresenterAnnotation);
  document.addEventListener('presentationinkclear',()=>{
   if(session&&!disposed)request('/annotation','PUT',{...window.deckRemote.annotationSnapshot(),ink:'[]',laser:false}).catch(error=>status(error.message));
  });
  for(const event of ['slidechange','presentationstepchange','presentationlanguagechange'])document.addEventListener(event,()=>{if(session&&!disposed)publishState().catch(error=>status(error.message));});
  // Restore the host when browser history brings back a suspended presentation.
  window.addEventListener('pageshow',event=>{if(event.persisted)startHost(true);});
  // Opening the presentation is sufficient; preview iframes return above.
  startHost(true);
 }
})();
