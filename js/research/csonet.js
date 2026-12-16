'use strict';

function initCsonetSteps() {
  (()=>{
   const closing=document.querySelector('.slide.closing');
   const finalIndex=[...document.querySelectorAll('.slide')].indexOf(closing);
   const next=document.getElementById('nextBtn');
   const quotaToggle=document.getElementById('quotaToggle');
   const quotaSlide=quotaToggle.closest('.slide');
   const quotaIndex=[...document.querySelectorAll('.slide')].indexOf(quotaSlide);
   const properties=document.querySelector('.ksub-properties');
   const propertiesSlide=properties.closest('.slide');
   const propertiesIndex=[...document.querySelectorAll('.slide')].indexOf(propertiesSlide);
   const propertyParts=[...properties.children];
   const monotonicityIndex=propertyParts.findIndex(part=>part.tagName==='H3'&&part.textContent==='Monotonicity');
   let propertyStep=0;
   function showProperties(step){
    propertyStep=step;
    propertyParts.forEach((part,index)=>{
     const visible=step===2||(step===1&&index<monotonicityIndex);
     part.classList.toggle('property-revealed',visible);
     part.setAttribute('aria-hidden',String(!visible));
    });
   }
   showProperties(0);
   const challenges=document.querySelector('.challenges');
   const challengesSlide=challenges.closest('.slide');
   const challengesIndex=[...document.querySelectorAll('.slide')].indexOf(challengesSlide);
   const challengeParts=[...challenges.children];
   let challengeStep=0;
   function showChallenges(step){
    challengeStep=step;
    challengeParts.forEach((part,index)=>{
     const visible=index<step;
     part.classList.toggle('challenge-revealed',visible);
     part.setAttribute('aria-hidden',String(!visible));
    });
   }
   showChallenges(0);
   let quotaBlocked=false;
   function toggleQuota(){quotaToggle.click();quotaBlocked=!quotaBlocked;}
   function reveal(){closing.classList.add('thanked');next.disabled=true;}
   window.presentationStep=(from,to)=>{
    if(from===challengesIndex&&to>from&&challengeStep<2){showChallenges(challengeStep+1);return true;}
    if(from===challengesIndex&&to<from&&challengeStep>0){showChallenges(challengeStep-1);return true;}
    if(from===propertiesIndex&&to>from&&propertyStep<2){showProperties(propertyStep+1);return true;}
    if(from===propertiesIndex&&to<from&&propertyStep>0){showProperties(propertyStep-1);return true;}
    if(from===quotaIndex&&to>from&&!quotaBlocked){toggleQuota();return true;}
    if(from===quotaIndex&&to<from&&quotaBlocked){toggleQuota();return true;}
    if(from===finalIndex&&to>from&&!closing.classList.contains('thanked')){reveal();return true;}
    if(from===finalIndex&&to<from&&closing.classList.contains('thanked')){closing.classList.remove('thanked');next.disabled=false;return true;}
    return false;
   };
   closing.addEventListener('click',event=>{
    if(!event.target.closest('a,button')&&!document.getElementById('penBtn')?.matches('[aria-pressed="true"]'))window.deckRemote.go(finalIndex+1);
   });
   document.addEventListener('slidechange',()=>{
    if(!challengesSlide.classList.contains('active'))showChallenges(0);
    if(!propertiesSlide.classList.contains('active'))showProperties(0);
    if(!quotaSlide.classList.contains('active')&&quotaBlocked)toggleQuota();
    if(closing.classList.contains('active'))next.disabled=closing.classList.contains('thanked');
    else closing.classList.remove('thanked');
   });
  })();
}

function initCsonetSlides() {
  const $ = id => document.getElementById(id);
  let blocked = false;
  function quota(){const vi=document.documentElement.lang==='vi';const counts=blocked?[6,1,0]:[4,1,0];$('quotaCounts').replaceChildren(...counts.map((n,i)=>{const div=document.createElement('div');div.append(document.createTextNode(`${vi?'Nhãn':'Label'} ${i+1}`));const b=document.createElement('b');b.textContent=n;div.append(b);return div;}));$('quotaCalculation').textContent=blocked?'6 + 2 + 2 = 10 > 9':'4 + 2 + 2 = 8 ≤ 9';$('quotaCalculation').dataset.tex=blocked?'6+2+2=10>9':'4+2+2=8\\le9';window.renderPresentationMath?.($('quotaCalculation'));$('quotaStatus').textContent=vi?(blocked?'Không thể mở rộng: thiếu một chỗ':'Có thể mở rộng: đủ chỗ để đáp ứng mọi hạn mức'):(blocked?'Not extendable: one slot short':'Extendable: enough room to meet all quotas');$('quotaStatus').classList.toggle('blocked',blocked);$('quotaToggle').textContent=vi?(blocked?'Hiện trường hợp có thể mở rộng':'Hiện trường hợp không thể mở rộng'):(blocked?'Show an extendable state':'Show a blocked state');}
  $('quotaToggle').onclick = () => {
    blocked = !blocked;
    quota();
  };
  document.addEventListener('presentationlanguagechange', quota);
  quota();

  document.querySelectorAll('#deck > .slide').forEach((slide,index)=>{
   const number=document.createElement('span');
   number.className='slide-page-number';
   number.textContent=String(index+1);
   number.setAttribute('aria-label','Slide '+(index+1));
   slide.append(number);
  });

  (()=>{
   const slide=document.querySelector('.streaming-layout').closest('.slide');
   const ids=['streamBin1','streamBin2','streamBinK'];
   function elementText(node,value,prefix=''){
    node.replaceChildren(document.createTextNode(prefix+'e'));
    const index=document.createElement('sub');index.textContent=String(value);node.append(index);
   }
   const events=Array.from({length:20},(_,index)=>({number:index+1,e:'e'+(index+1),label:[0,null,1,2,0,1,null,2][index%8]}));
   let step=0,timer=null,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
   function reset(){ids.forEach(id=>document.getElementById(id).replaceChildren());document.getElementById('streamSkipped').replaceChildren();step=0;}
   function updateDecision(){
    const event=events[step-1];
    const label=event.label===2?'k':String(event.label+1);
    const vi=document.documentElement.lang==='vi';
    document.getElementById('streamDecision').textContent=event.label===null
     ? (vi?'Không gán nhãn cho '+event.e:'Leave '+event.e+' unlabeled')
     : (vi?'Gán '+event.e+' cho nhãn '+label:'Assign '+event.e+' to label '+label);
   }
   document.addEventListener('presentationlanguagechange',updateDecision);
   function advance(){
    if(step===events.length){reset();}
    const event=events[step++];
    const belt=document.getElementById('streamFlowBelt');
    const tokens=belt.querySelectorAll('b');
    tokens.forEach((token,index)=>{const value=step+3-index;if(value<=20)elementText(token,value);else token.replaceChildren();});
    belt.classList.remove('flowing');void belt.offsetWidth;if(!paused)belt.classList.add('flowing');
    updateDecision();
    if(event.label===null){const token=document.createElement('span');token.className='just-added';token.style.display='inline-block';const bin=document.getElementById('streamSkipped');elementText(token,event.number,bin.childNodes.length?', ':'');bin.append(token);}
    else{const bin=document.getElementById(ids[event.label]);const token=document.createElement('span');token.className='just-added';token.style.display='inline-block';elementText(token,event.number,bin.childNodes.length?', ':'');bin.append(token);}
   }
   function sync(){clearInterval(timer);timer=null;document.getElementById('streamFlowBelt').style.animationPlayState=paused?'paused':'running';if(slide.classList.contains('active')&&!paused&&!document.hidden)timer=setInterval(advance,1800);}
   document.addEventListener('slidechange',sync);document.addEventListener('visibilitychange',sync);advance();sync();
  })();
}

startPresentation({beforeStart: initCsonetSteps, afterStart: initCsonetSlides});
