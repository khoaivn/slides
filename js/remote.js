'use strict';

// Public Firebase web configuration. This is not a service-account credential.
const firebaseConfig = {
  apiKey: 'AIzaSyAx2DTR-mLiPlNx485bUWDnEFqxXeskX_0',
  authDomain: 'slides-35d62.firebaseapp.com',
  databaseURL: 'https://slides-35d62-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'slides-35d62',
  storageBucket: 'slides-35d62.firebasestorage.app',
  messagingSenderId: '522321101049',
  appId: '1:522321101049:web:20bb440b1c346a94606228',
  measurementId: 'G-8D8CLM7Q73'
};
const ownerEmail = 'dung.phamtrung@phenikaa-uni.edu.vn';

// The database Rules enforce the same identity; this panel is only the UI gate.
async function authorizeRemote({ controller }) {
 const panel=document.createElement('section');panel.className='remote-auth-panel';
 panel.innerHTML='<h2>Đăng nhập để điều khiển</h2><p>Chỉ tài khoản được cấp quyền mới có thể kết nối.</p><p class="remote-auth-status" role="status"></p><button type="button">Đăng nhập Google</button>';
 const message=panel.querySelector('.remote-auth-status'),login=panel.querySelector('button');
 const parent=controller?document.body:document.getElementById('remoteDialog');
 parent.prepend(panel);
 if(controller)document.querySelector('.remote-page').hidden=true;
 const explain=text=>{message.textContent=text;};
 const reveal=()=>{panel.hidden=true;if(controller)document.querySelector('.remote-page').hidden=false;else if(parent.open)parent.close();};
 if(!firebaseConfig.apiKey){explain('Chưa có Firebase Web apiKey. Cần điền firebaseConfig và bật Google trong Firebase Authentication.');login.disabled=true;throw Error('Thiếu cấu hình Firebase Authentication.');}
 let appSdk,authSdk,dbSdk;
 try{
  [appSdk,authSdk,dbSdk]=await Promise.all([
   import('https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js'),
   import('https://www.gstatic.com/firebasejs/12.4.0/firebase-auth.js'),
   import('https://www.gstatic.com/firebasejs/12.4.0/firebase-database.js')
  ]);
 }catch(error){explain('Không tải được đăng nhập. Kiểm tra Internet rồi tải lại trang.');login.disabled=true;throw error;}
 const app=appSdk.initializeApp(firebaseConfig);
 const auth=authSdk.getAuth(app);
 try{await authSdk.setPersistence(auth,authSdk.browserLocalPersistence);}catch{await authSdk.setPersistence(auth,authSdk.browserSessionPersistence);}
 const isOwner=user=>!!user&&user.email?.toLowerCase()===ownerEmail.toLowerCase()&&user.emailVerified&&user.providerData.some(provider=>provider.providerId==='google.com');
 const provider=new authSdk.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account',login_hint:ownerEmail});
 const errors={
  'auth/unauthorized-domain':'Cần thêm khoaivn.github.io vào Authentication → Settings → Authorized domains.',
  'auth/operation-not-allowed':'Cần bật Google trong Firebase Authentication → Sign-in method.',
  'auth/popup-blocked':'Safari đã chặn cửa sổ đăng nhập. Cho phép mở cửa sổ rồi nhấn Đăng nhập Google lần nữa.',
  'auth/popup-closed-by-user':'Bạn đã đóng cửa sổ đăng nhập. Nhấn lại khi sẵn sàng.',
  'auth/invalid-api-key':'Firebase apiKey chưa đúng. Kiểm tra js/remote.js.'
 };
 login.onclick=async()=>{
  login.disabled=true;explain('Đang đăng nhập…');
  try{const result=await authSdk.signInWithPopup(auth,provider);if(!isOwner(result.user)){await authSdk.signOut(auth);explain('Tài khoản này không có quyền điều khiển. Hãy chọn tài khoản được cấp quyền.');}}
  catch(error){explain(errors[error.code]||`Không đăng nhập được (${error.code||'network-error'}).`);}
  finally{login.disabled=false;}
 };
 await new Promise(resolve=>{
  let granted=false;
  authSdk.onAuthStateChanged(auth,user=>{
   if(isOwner(user)){if(granted){location.reload();return;}granted=true;reveal();resolve();}
   else{
    panel.hidden=false;if(controller)document.querySelector('.remote-page').hidden=true;
    explain(user?'Tài khoản này không có quyền điều khiển. Hãy đăng nhập bằng tài khoản được cấp quyền.':'Đăng nhập tài khoản Google được cấp quyền để tiếp tục.');
    if(granted)window.dispatchEvent(new Event('remote-access-lost'));
   }
  },error=>explain(errors[error.code]||'Không kiểm tra được trạng thái đăng nhập.'));
 });
 const account=document.createElement('div');account.className='remote-account';
 const label=document.createElement('span');label.textContent=`Đã đăng nhập: ${auth.currentUser.email}`;
 const logout=document.createElement('button');logout.type='button';logout.textContent='Đăng xuất';
 logout.onclick=async()=>{window.dispatchEvent(new Event('remote-access-lost'));await authSdk.signOut(auth);location.reload();};
 if(controller){account.append(logout);document.querySelector('.remote-heading').append(account);}else{account.append(label,logout);parent.append(account);}
 return {app,dbSdk};

}

async function initRemote() {
  if(new URLSearchParams(location.search).has('preview'))return;
   const $ = id => document.getElementById(id);
   // Convert a touch through the preview iframe into the actual slide bounds.
   function slidePoint(clientX,clientY,frame,geometry){
    const u=(clientX-frame.left)/frame.width;
    const v=(clientY-frame.top)/frame.height;
    const x=(u*geometry.viewportWidth-geometry.left)/geometry.width*1280;
    const y=(v*geometry.viewportHeight-geometry.top)/geometry.height*720;
    return {x:Math.max(0,Math.min(1280,x)),y:Math.max(0,Math.min(720,y))};
   }
   const DEFAULT_DATABASE='https://slides-35d62-default-rtdb.asia-southeast1.firebasedatabase.app';
   const PRESENTATIONS={'dsa-hash':{path:'DSA-hash.html',title:'DSA · Hash'},'dsa-search':{path:'DSA-search.html',title:'DSA · Search'},'dsa-stackqueue':{path:'DSA-stackqueue.html',title:'DSA · Stack & Queue'},'dsa-tree':{path:'DSA-tree.html',title:'DSA · Tree'},'ncs-fairim':{path:'NCS-fairIM.html',title:'fairIM'},'ncs-soict':{path:'NCS-Soict2026.html',title:'SOICT 2026'},'dsa-introdution':{path:'DSA-introduction.html',title:'DSA · Introduction'},'dsa-sort':{path:'DSA-sort.html',title:'DSA · Sort'},'dsa-complexity':{path:'DSA-complexity.html',title:'DSA · Complexity'},'dsa-linked-lists':{path:'DSA-linked-lists.html',title:'DSA · Linked Lists'},csonet:{path:'NCS-Csonet2026.html',title:'CSoNet 2026'},'ltc-introduction':{path:'LTC-introduction.html',title:'Lập trình C/C++'}};
   Object.assign(PRESENTATIONS, {
     'ltc-operators': {path:'LTC-operators.html', title:'LTC · Operators'},
     'ltc-data-types': {path:'LTC-data-types.html', title:'LTC · Basic data types'},
     'ltc-control': {path:'LTC-control.html', title:'LTC · Control flow'},
     'ltc-arrays': {path:'LTC-arrays.html', title:'LTC · Arrays and strings'},
     'ltc-arrays-2': {path:'LTC-arrays-2.html', title:'LTC · Arrays and strings (version 2)'},
     'ltc-pointers': {path:'LTC-pointers.html', title:'LTC · Pointers'},
     'ltc-functions': {path:'LTC-functions.html', title:'LTC · Functions'},
     'ltc-struct': {path:'LTC-struct.html', title:'LTC · Structures'},
     'ltc-file': {path:'LTC-file.html', title:'LTC · File input and output'},
   });
   let loadedPresentation=null,loadedPreviewUrl='';
   const FIXED_ROOM='464f25357d6c0340eca766a44c6824ce';
   const controller = document.body.dataset.remote === 'controller';
   if(!controller){
    $('remoteBtn').onclick=()=>{if(!$('remoteDialog').open)$('remoteDialog').showModal();};
    $('remoteClose').onclick=()=>$('remoteDialog').close();
   }
   let access;
   try{access=await authorizeRemote({controller});}
   catch(error){$('remoteStatus').textContent=error.message;return;}
   if(!controller)$('remoteInternal').hidden=false;
   let database='', room='', timer, session=null, busy=false, applied='', disposed=false;
   let writeQueue=Promise.resolve();
   let hostSessionId='',phoneSessionId='',fixedController=false;
   let unsubscribe=null,online=false,previewSlide=-1,connected=false;
   let lastHeartbeat=null,lastHeartbeatAt=0,heartbeatConfirmed=false;
   let tool='interact',gesture=null,stroke=null,laser=null;
   const phoneInk=new Map();
   let annotationPending=null,annotationSending=false,annotationTimer;
   let previewReady=false,previewLanguage='',presenterAnnotation=null,presentedAnnotation=null;
   const {app,dbSdk}=access;
   const phoneAnnotations=new Map();
   function loadPresentation(id,sessionId){
    if(!PRESENTATIONS[id])throw Error('Bài thuyết trình chưa được hỗ trợ. Tải lại website để cập nhật.');
    const presentation=PRESENTATIONS[id];
    const url=new URL(presentation.path,location.href);
    url.searchParams.set('preview','1');
    url.searchParams.set('v',sessionId);
    showPresentationName(presentation.title);
    if(loadedPreviewUrl===url.href)return;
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
    try{await write(path,value);}catch{status('Không gửi được Laser/Pen. Kiểm tra mạng và Publish Rules mới.');}
    finally{annotationSending=false;if(annotationPending)annotationTimer=setTimeout(flushAnnotation,80);}
   }

   function setTool(value){
    tool=value;gesture=null;stroke=null;laser=null;
    document.querySelectorAll('[data-tool]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tool===value)));
    const hints={interact:'Vuốt trái để sang slide tiếp, vuốt phải để quay lại. Chạm vào nút mô phỏng để điều khiển.',laser:'Chạm và kéo để chỉ laser',pen:'Chạm và kéo để vẽ'};
    $('remoteGestureHint').textContent=hints[value];
    $('remoteSurface').setAttribute('aria-label',hints[value]);
    queueAnnotation();
   }
   function setupTools(){
    const surface=$('remoteSurface');
    const page=surface.closest('.remote-page');
    const pointer=event=>page.classList.contains('remote-rotated')
     ? {x:event.clientY,y:-event.clientX}
     : {x:event.clientX,y:event.clientY};
    const previewBounds=()=>{
     const bounds=$('remotePreview').getBoundingClientRect();
     return page.classList.contains('remote-rotated')
      ? {left:bounds.top,top:-bounds.right,width:bounds.height,height:bounds.width}
      : bounds;
    };
    const point=event=>{
     const {x,y}=pointer(event);
     return slidePoint(x,y,previewBounds(),preview().geometry());
    };
    document.querySelectorAll('[data-tool]').forEach(button=>button.onclick=()=>setTool(button.dataset.tool));
    $('remoteClear').onclick=()=>{if(!connected)return;phoneInk.delete(session.state.slide);laser=null;queueAnnotation();};
    surface.addEventListener('pointerdown',event=>{
     if(!connected||busy||gesture||event.button!==0||!preview()?.geometry)return;
     event.preventDefault();surface.setPointerCapture(event.pointerId);gesture={...pointer(event),id:event.pointerId,slide:session.state.slide};
     if(tool==='pen'){const strokes=phoneInk.get(gesture.slide)||[];if(strokes.reduce((n,s)=>n+s.length,0)>=4000){gesture=null;status('Nét vẽ đã đầy. Xóa nét trước khi vẽ tiếp.');return;}stroke=[point(event)];strokes.push(stroke);phoneInk.set(gesture.slide,strokes);queueAnnotation();}
     if(tool==='laser'){laser=point(event);queueAnnotation();}
    });
    surface.addEventListener('pointermove',event=>{
     if(!gesture||gesture.id!==event.pointerId||!preview()?.geometry)return;
     const {x,y}=pointer(event);
     if(tool==='interact'&&Math.hypot(x-gesture.x,y-gesture.y)>12)gesture.moved=true;
     if(tool==='laser'){laser=point(event);queueAnnotation();}
     if(tool==='pen'&&stroke){const strokes=phoneInk.get(gesture.slide)||[];if(strokes.reduce((n,s)=>n+s.length,0)>=4000){status('Nét vẽ đã đầy. Xóa nét trước khi vẽ tiếp.');return;}stroke.push(point(event));queueAnnotation();}
    });
    function finish(event){
     if(!gesture||gesture.id!==event.pointerId)return;
     const previous=gesture;gesture=null;stroke=null;
     if(tool==='interact'){
      if(event.type!=='pointerup')return;
      const {x,y}=pointer(event);
      const dx=x-previous.x,dy=y-previous.y;
      if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3){
       sendNavigation(dx<0?1:-1);
       return;
      }
      if(previous.moved||Math.hypot(dx,dy)>12)return;
      const frame=$('remotePreview');
      const bounds=previewBounds();
      const action=preview()?.interactionAt?.(
       (x-bounds.left)/bounds.width*frame.contentWindow.innerWidth,
       (y-bounds.top)/bounds.height*frame.contentWindow.innerHeight
      );
      if(action)sendSlide(previous.slide,0,action);
     }
     else{laser=null;queueAnnotation();}
    }
    for(const event of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(event,finish);
    document.addEventListener('visibilitychange',()=>{if(document.hidden){gesture=null;stroke=null;laser=null;queueAnnotation();}});
    page.addEventListener('remoteorientationchange',()=>{gesture=null;stroke=null;laser=null;queueAnnotation();});
    setTool('interact');
   }
   const status = message => { $('remoteStatus').textContent=message;if(!controller){const button=$('remoteBtn');button.title=`Điều khiển điện thoại: ${message}`;button.setAttribute('aria-label',button.title);} };
   window.addEventListener('remote-access-lost',()=>{disposed=true;connected=false;session=null;annotationPending=null;clearTimeout(timer);clearTimeout(annotationTimer);stopListening();if(controller)buttons(true);status('Đã ngắt kết nối: cần đăng nhập lại.');});

   function validateDatabase(value) {
    const url=new URL(value.trim());
    if(url.protocol!=='https:' || !/^[a-z0-9-]+\.(?:[a-z0-9-]+\.)?(?:firebasedatabase\.app|firebaseio\.com)$/.test(url.hostname) || url.pathname!=='/' || url.search || url.hash) throw Error('Database URL chưa đúng. Hãy sao chép URL từ Firebase Realtime Database.');
    return url.origin;
   }
   function roomRef(){
    return dbSdk.ref(dbSdk.getDatabase(app,database),`slideRooms/${room}`);
   }
   function write(path,value){
    if(!online||disposed||!session)return Promise.reject(Error('Đang chờ kết nối.'));
    return dbSdk.set(dbSdk.child(roomRef(),path.slice(1)),value);
   }
   function stopListening(){
    clearTimeout(timer);
    unsubscribe?.();
    unsubscribe=null;
    online=false;
    connected=false;
   }
   function listen(){
    stopListening();
    const ref=roomRef();
    const connection=dbSdk.onValue(dbSdk.ref(dbSdk.getDatabase(app,database),'.info/connected'),snapshot=>{
      online=snapshot.val()===true;
      if(!online){
        connected=false;
        heartbeatConfirmed=false;
        lastHeartbeat=null;
        if(controller)buttons(true);
        status('Mất kết nối. Đang thử lại…');
      }
    });
    const updates=dbSdk.onValue(ref,snapshot=>receive(snapshot.val()),error=>{
      stopListening();
      if(controller)buttons(true);
      status(error.message);
      if(!disposed)timer=setTimeout(listen,5000);
    });
    const clock=setInterval(()=>{
      if(disposed||!session||!online)return;
      if(controller){
        if(connected&&performance.now()-lastHeartbeatAt>=15000){
          connected=false;
          buttons(true);
          preview()?.hideLaser();
          status('Máy tính mất kết nối. Đang chờ kết nối lại…');
        }
      }else if(session.expiresAt-Date.now()<60000){
        startHost(true);
      }else{
        publishState().catch(error=>status(error.message));
      }
    },1000);
    unsubscribe=()=>{connection();updates();clearInterval(clock);};
   }

   function sendNavigation(delta){if(session)sendSlide(Math.max(0,Math.min(session.total-1,session.state.slide+delta)),delta);}
   function closeSlidePicker(){if(!controller)return;$('remoteSlideOptions').hidden=true;$('remoteSlidePicker').setAttribute('aria-expanded','false');}
   function buttons(disabled) { document.querySelectorAll('[data-remote-nav]').forEach(button=>button.disabled=disabled); }
   // Keep the step with the acknowledgement inside the existing validated string field.
   // Older clients that send a plain command ID remain readable.
   function readAck(ack){
    try{const value=JSON.parse(ack);if(Array.isArray(value)&&typeof value[0]==='string'&&Number.isInteger(value[1])&&value[1]>=0&&value[1]<=1000)return {id:value[0],step:value[1],language:value[2],interaction:value[3]};}catch{}
    return {id:ack,step:0,language:undefined};
   }
   function showPresentationName(title){
    const heading=$('remoteSlideName');
    heading.textContent=title||'Slide';
    heading.title=title;
   }
   function showState(state) {
    if(!state || !Number.isInteger(state.slide))return;
    $('remoteCounter').textContent=`${state.slide+1} / ${session.total}`;
    if(controller){
     const {step,language,interaction}=readAck(state.ack);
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
      const frameDocument=$('remotePreview').contentDocument;
      const sectionStarts=new Set([...frameDocument.querySelectorAll('.presentation-sections a[href^="#"]')]
       .map(link=>Number(link.hash.slice(1))-1));
      let section=0;
      const frameSlides=frameDocument.querySelectorAll('#deck .slide');
      deck.labels().forEach((title,index)=>{
       const label=`${index+1}. ${title}`;
       $('remoteSlide').add(new Option(label,index));
       const item=document.createElement('button');
       item.type='button';item.setAttribute('role','option');item.dataset.slide=index;item.textContent=label;
       if(index>0&&(sectionStarts.has(index)||frameSlides[index]?.hasAttribute('data-section-start')))section++;
       item.dataset.sectionColor=String(section%5);
       item.onclick=()=>{closeSlidePicker();sendSlide(index);};
       $('remoteSlideOptions').append(item);
      });
     }
     const changedSlide=previewSlide!==state.slide;
     if(changedSlide){gesture=null;stroke=null;laser=null;previewSlide=state.slide;}
     deck.sync(state.slide,step);
     deck.syncInteraction?.(interaction);
     if(changedSlide){
      deck.annotation({...currentAnnotation(),laser:false});
      presentedAnnotation=null;
     }
     renderPresenterAnnotation();
     $('remoteNext').disabled=busy||!deck.canNext();
     $('remoteSlide').value=String(state.slide);
     $('remoteSlidePicker').textContent=($('remoteSlide').selectedOptions[0]?.textContent||'Chọn slide')+' ▾';
     $('remoteSlideOptions').querySelectorAll('[data-slide]').forEach(item=>item.setAttribute('aria-selected',String(Number(item.dataset.slide)===state.slide)));
     const notes=deck.notes();
     if($('remoteNotes').textContent!==notes)$('remoteNotes').textContent=notes;
     $('remoteNotes').lang=frameLanguage;
    }
   }
   function hostState(ack){
    const deck=window.deckRemote;
    const state=[ack,deck.step(),document.documentElement.lang];
    const interaction=deck.interactionState();
    if(interaction!==undefined){
     state.push(interaction);
     if(JSON.stringify(state).length>64)state.pop();
    }
    return {slide:deck.current(),ack:JSON.stringify(state),heartbeat:{'.sv':'timestamp'}};
   }
   function publishState(ack=applied) {
    const state=hostState(ack);
    const active=session;
    writeQueue=writeQueue.catch(()=>{}).then(()=>{if(!disposed&&session?.sessionId===active.sessionId)return write('/state',state);});
    return writeQueue;
   }
   function receive(value){
    if(disposed)return;
    try {

     if(!value || value.expiresAt<=Date.now()){
      if(controller&&fixedController){connected=false;session=null;busy=false;phoneSessionId='';preview()?.resetAnnotations();showPresentationName('');buttons(true);status('Đang chờ máy tính mở trang slide…');return;}
      if(!controller){disposed=true;stopListening();session=null;$('remoteSetup').hidden=false;$('remoteConnection').hidden=true;}
      throw Error('Phòng đã đóng hoặc hết hạn. Tạo phòng mới trên máy tính.');
     }
     if(!controller&&value.sessionId!==hostSessionId){disposed=true;stopListening();session=null;$('remoteSetup').hidden=false;$('remoteConnection').hidden=true;status('Đã chuyển quyền điều khiển sang phiên máy tính mới.');return;}
     if(controller&&phoneSessionId!==(value.sessionId||'')){phoneSessionId=value.sessionId||'';lastHeartbeat=null;lastHeartbeatAt=0;heartbeatConfirmed=false;busy=false;applied='';previewSlide=-1;phoneInk.clear();phoneAnnotations.clear();presenterAnnotation=null;presentedAnnotation=null;preview()?.resetAnnotations();gesture=null;stroke=null;laser=null;annotationPending=null;}
     if(disposed)return;
     const previous=session;
     session=value;
     if(!controller){
      if(previous?.background!==value.background)window.deckRemote.background(value.background||'#ffffff');
      if(value.annotation&&value.annotation.at!==previous?.annotation?.at)window.deckRemote.annotation(value.annotation);
     }

     if(controller) {
      loadPresentation(value.presentation||'csonet',value.sessionId||'remote-preview-sync');

      receivePhoneAnnotation(value.annotation);
      if(value.presenterAnnotation?.at!==presenterAnnotation?.at){presenterAnnotation=value.presenterAnnotation||null;renderPresenterAnnotation();}
      if(busy && readAck(value.state?.ack).id===applied)busy=false;
      // Observe heartbeat progress without comparing clocks on different devices.
      const heartbeat=value.state?.heartbeat;
      if(Number.isFinite(heartbeat)&&heartbeat!==lastHeartbeat){
       heartbeatConfirmed=lastHeartbeat!==null;
       lastHeartbeat=heartbeat;lastHeartbeatAt=performance.now();
      }
      const live=online&&heartbeatConfirmed&&performance.now()-lastHeartbeatAt<15000;connected=live;
      buttons(!live||busy);showState(value.state);
      status(live?(busy?'Đang chờ máy tính thực hiện…':'Đã kết nối với máy tính'):(heartbeatConfirmed?'Máy tính mất kết nối. Đang chờ kết nối lại…':'Đang chờ tín hiệu từ máy tính…'));
      if(!live){buttons(true);if(heartbeatConfirmed){preview()?.hideLaser();presentedAnnotation=null;}}
     } else {
      if(value.command && value.command.id!==applied) {
       applied=value.command.id;
       const target=value.command.slide;
       if(/^![pnbrc]:/.test(applied)){
        if(target===window.deckRemote.current())window.deckRemote.interact(applied[1]);
       }else if(!value.command.action&&Number.isInteger(target)&&target>=0&&target<value.total){
        const direction=value.command.id[0];
        window.deckRemote.go(direction==='+'?window.deckRemote.current()+1:direction==='-'?window.deckRemote.current()-1:target,direction==='+'||direction==='-');
       }
       publishState().catch(error=>status(error.message));
      }

      status('Phòng đang mở · iPhone có thể kết nối');
     }
    } catch(error){status(error.message);if(controller){connected=false;preview()?.hideLaser();presentedAnnotation=null;buttons(true);}}

   }
   async function startHost(automatic=false) {
    stopListening();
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
     await dbSdk.set(roomRef(),session);
     if(disposed)return;
     const link=new URL('remote.html',location.href);if(database!==DEFAULT_DATABASE)link.hash=new URLSearchParams({db:database}).toString();
     $('remoteLink').value=link.href;if($('remoteOpen'))$('remoteOpen').href=link.href;$('remoteConnection').hidden=false;$('remoteSetup').hidden=true;
     listen();queuePresenterAnnotation();
    } catch(error){status(error.message+' · Đang tự thử kết nối lại…');session=null;if(!disposed)timer=setTimeout(()=>startHost(true),5000);}finally{$('remoteStart').disabled=false;}
   }
   async function sendSlide(slide,direction=0,interaction) {
    if(!connected || busy || !session || slide<0 || slide>=session.total)return;
    const prefix=interaction?`!${interaction}:`:direction>0?'+':direction<0?'-':'';
    busy=true;buttons(true);applied=prefix+crypto.randomUUID();status('Đang gửi…');
    try{await write('/command',{id:applied,slide});}
    catch(error){busy=false;status(error.message);if(session)showState(session.state);}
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
       try{await write('/background',color);if(session?.sessionId===active){session.background=color;preview()?.background(color);showState(session.state);}}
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
      listen();
     }catch(error){status(error.message);}
    })();
   } else {
    $('remoteBtn').onclick=()=>{$('remoteDialog').showModal();};
    $('remoteClose').onclick=()=>$('remoteDialog').close();
    $('databaseUrl').value=localStorage.getItem('csonetDatabase')||DEFAULT_DATABASE;
    $('remoteStart').onclick=()=>startHost();
    $('remoteCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('remoteLink').value);status('Đã sao chép liên kết. Mở trên trình duyệt điện thoại hoặc máy tính.');}catch{$('remoteLink').select();status('Hãy sao chép liên kết trong ô phía trên.');}};
    $('remoteStop').onclick=async()=>{
     disposed=true;await writeQueue.catch(()=>{});
     try{await dbSdk.runTransaction(roomRef(),active=>active?.sessionId===hostSessionId?null:undefined,{applyLocally:false});status('Đã ngắt kết nối. Mở lại trang slide để tự kết nối.');}catch(error){status(error.message);}
     stopListening();session=null;room='';$('remoteSetup').hidden=false;$('remoteConnection').hidden=true;
    };
    document.addEventListener('presentationannotationchange',queuePresenterAnnotation);
    document.addEventListener('presentationinkclear',()=>{
     if(session&&!disposed)write('/annotation',{...window.deckRemote.annotationSnapshot(),ink:'[]',laser:false}).catch(error=>status(error.message));
    });
    for(const event of ['slidechange','presentationstepchange','presentationlanguagechange'])document.addEventListener(event,()=>{if(session&&!disposed)publishState().catch(error=>status(error.message));});
    // Restore the host when browser history brings back a suspended presentation.
    window.addEventListener('pageshow',event=>{if(event.persisted)startHost(true);});
    // Opening the presentation is sufficient; preview iframes return above.
    startHost(true);
   }
}

if (document.body.dataset.remote === 'controller') {
 const page=document.querySelector('.remote-page');
 const previewFrame=document.getElementById('remotePreview');
 const previewBox=previewFrame.parentElement;
 new ResizeObserver(([{contentRect:{width,height}}])=>{
  if(!width||!height)return;
  const scale=Math.min(width/previewFrame.clientWidth,height/previewFrame.clientHeight);
  previewFrame.style.transform=`translate(-50%,-50%) scale(${scale})`;
 }).observe(previewBox);
 const button=document.getElementById('remoteOrientation');
 const picker=document.getElementById('remoteSlidePicker');
 const pageNavigation=picker.parentElement;
 const displayControls=button.parentElement;
 const notesToggle=document.getElementById('remoteNotesToggle');
 const notesPane=document.getElementById('remoteNotesPane');
 let selectedNotesVisibility;
 function showNotes(show){
  notesPane.hidden=!show;
  notesToggle.setAttribute('aria-expanded',String(show));
  notesToggle.title=show?'Ẩn ghi chú':'Hiện ghi chú';
 }
 notesToggle.onclick=()=>{
  selectedNotesVisibility=notesPane.hidden;
  showNotes(selectedNotesVisibility);
 };
 const viewport=matchMedia('(orientation: portrait)');
 let selectedOrientation;
 function updateOrientation(){
  const natural=viewport.matches?'portrait':'landscape';
  const orientation=selectedOrientation??natural;
  const next=orientation==='portrait'?'ngang':'dọc';
  page.dataset.orientation=orientation;
  showNotes(selectedNotesVisibility??(orientation==='portrait'));
  page.classList.toggle('remote-rotated',orientation!==natural);
  if(orientation==='landscape'){
   if(picker.previousElementSibling!==displayControls)displayControls.after(picker);
  }else if(picker.parentElement!==pageNavigation){
   pageNavigation.append(picker);
  }
  button.textContent=orientation==='portrait'?'Dọc':'Ngang';
  button.setAttribute('aria-label',`Đang hiển thị ${orientation==='portrait'?'dọc':'ngang'}. Chuyển sang chế độ ${next}`);
  button.title=button.getAttribute('aria-label');
  page.dispatchEvent(new Event('remoteorientationchange'));
 }
 button.onclick=()=>{
  selectedOrientation=page.dataset.orientation==='portrait'?'landscape':'portrait';
  updateOrientation();
 };
 viewport.addEventListener('change',updateOrientation);
 updateOrientation();
 initRemote();
}
