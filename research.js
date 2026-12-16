'use strict';

function initFairImSteps() {
  initPresentationSections();
  const slide = document.querySelector('#deck .flyer-example');
  const walkers = slide.querySelector('.flyer-walkers');
  function setStep(step) {
    slide.dataset.step = step;
    if (step < 2) {
      walkers.pauseAnimations();
      walkers.setCurrentTime(0);
    } else {
      walkers.unpauseAnimations();
    }
  }
  setStep(0);
  const index = [...document.querySelectorAll('#deck > .slide')].indexOf(slide);
  window.presentationStep = (from, to) => {
    if (from !== index || Math.abs(to - from) !== 1) return false;
    const step = Number(slide.dataset.step) + to - from;
    if (step < 0 || step > 3) return false;
    setStep(step);
    return true;
  };
  slide.addEventListener('click', event => {
    if (event.target.closest('a,button') || document.querySelector('#penBtn[aria-pressed="true"],#laserBtn[aria-pressed="true"]')) return;
    window.deckRemote.go(index + 1);
  });
  document.addEventListener('slidechange', () => {
    if (!slide.classList.contains('active')) setStep(0);
  });
}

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
  if($('quotaToggle')){
   $('quotaToggle').onclick=()=>{blocked=!blocked;quota();};
   document.addEventListener('presentationlanguagechange',quota);
  }
  const results={email:[533.860,532.127,478.412,534.246],grqc:[585.273,585.984,531.081,578.531]};
  const names=['Fair-Greedy','Fair-Threshold','OPFSA','MPFSA'];
  function chart(dataset){const values=results[dataset];$('resultsChart').replaceChildren(...values.map((value,i)=>{const row=document.createElement('div');row.className='bar-row';const name=document.createElement('span');name.textContent=names[i];const track=document.createElement('div');track.className='bar-track';const bar=document.createElement('div');bar.className='bar';bar.style.width=`${value/650*100}%`;track.append(bar);const number=document.createElement('span');number.className='bar-value';number.textContent=value.toFixed(3);row.append(name,track,number);return row;}));$('resultsChart').setAttribute('aria-label',`Objective values at B = 30 on ${dataset==='email'?'Email-Eu-core':'ca-GrQc'}. Bars use a common zero baseline and a 650-unit scale.`);document.querySelectorAll('[data-dataset]').forEach(b=>{b.classList.toggle('selected',b.dataset.dataset===dataset);b.setAttribute('aria-pressed',String(b.dataset.dataset===dataset));});}
  document.querySelectorAll('[data-dataset]').forEach(b=>b.onclick=()=>chart(b.dataset.dataset));
  if ($('quotaToggle')) quota();
  if ($('resultsChart')) chart('email');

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

function initSoictSteps() {
  const sectionBar = document.querySelector('.presentation-sections');
  const sectionLinks = [...sectionBar.querySelectorAll('a')];
  const sectionSlideCounts = new Map();
  for (const slide of document.querySelectorAll('#deck .slide')) {
    const section = slide.dataset.section;
    sectionSlideCounts.set(section, (sectionSlideCounts.get(section) ?? 0) + 1);
  }
  sectionBar.style.gridTemplateColumns = sectionLinks
    .map(link => `minmax(0, ${sectionSlideCounts.get(link.dataset.section)}fr)`)
    .join(' ');
  document.addEventListener('slidechange', () => {
    const section = document.querySelector('#deck .slide.active')?.dataset.section;
    for (const link of sectionLinks) {
      if (link.dataset.section === section) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  });

  const challengeColumns = document.querySelector('.soict-challenge-columns');
  const challengeSlide = challengeColumns.closest('.slide');
  const challengeIndex = [...document.querySelectorAll('#deck .slide')].indexOf(challengeSlide);
  const challengeParts = [...challengeColumns.children];
  let challengeStep = 0;

  function showChallengeStep(step) {
    challengeStep = step;
    challengeParts.forEach((part, index) => {
      if (index > step) part.setAttribute('aria-hidden', 'true');
      else part.removeAttribute('aria-hidden');
    });
  }

  window.presentationStep = (from, to) => {
    if (from !== challengeIndex || Math.abs(to - from) !== 1) return false;
    const step = challengeStep + Math.sign(to - from);
    if (step < 0 || step >= challengeParts.length) return false;
    showChallengeStep(step);
    return true;
  };

  challengeSlide.addEventListener('click', () => {
    if (challengeStep < challengeParts.length - 1) window.deckRemote.go(challengeIndex + 1);
  });

  document.addEventListener('slidechange', () => {
    if (!challengeSlide.classList.contains('active')) showChallengeStep(0);
  });

  showChallengeStep(0);
}

function initSoictAnimation(presentationBounds) {
  {
    const example = document.querySelector('.soict-stream-example');
    const problemSlide = example.closest('.slide');
    const viewport = example.querySelector('.soict-stream-window');
    const stream = viewport.querySelector('.soict-stream-items');
    const overlay = example.querySelector('.soict-stream-overlay');
    const motion = matchMedia('screen and (prefers-reduced-motion: no-preference)');
    const pending = 'soict-stream-pending';
    const highlighted = 'soict-stream-highlighted';
    const items = [...stream.children];
    const selection = example.querySelector('.stream-selection-items');
    let picks = [];
    let playing = false;
    let frame = 0;

    function localPoint(rect, bounds, scaleX, scaleY) {
      return { x: (rect.left - bounds.left) / scaleX, y: (rect.top - bounds.top) / scaleY };
    }

    function place(node, x, y) {
      node.style.left = `${x}px`;
      node.style.top = `${y}px`;
    }

    function advance(now) {
      const bounds = presentationBounds(overlay);
      const scaleX = bounds.width / overlay.clientWidth;
      const scaleY = bounds.height / overlay.clientHeight;
      const track = presentationBounds(viewport);
      const midpoint = track.left + track.width / 2;
      const pickup = track.left + track.width * (2 / 3);

      for (const pick of picks) {
        if (pick.landed) continue;
        if (!pick.flight) {
          const rect = presentationBounds(pick.source);
          const center = rect.left + rect.width / 2;
          if (center >= midpoint) pick.source.classList.add(highlighted);
          if (center < pickup) continue;
          const token = pick.source.cloneNode(true);
          token.classList.add('soict-stream-flight');
          token.removeAttribute('data-tex');
          const start = localPoint(rect, bounds, scaleX, scaleY);
          start.x = Math.min(start.x, (pickup - bounds.left - rect.width / 2) / scaleX);
          place(token, start.x, start.y);
          overlay.append(token);
          pick.source.classList.add(pending);
          pick.flight = { token, start, time: now };
        }

        const { token, start, time } = pick.flight;
        const progress = Math.min(1, (now - time) / 650);
        const ease = progress * progress * (3 - 2 * progress);
        const end = localPoint(presentationBounds(pick.target), bounds, scaleX, scaleY);
        place(token, start.x + (end.x - start.x) * ease, start.y + (end.y - start.y) * ease);
        if (progress === 1) {
          token.remove();
          pick.target.classList.remove(pending);
          pick.landed = true;
        }
      }

      frame = picks.every(pick => pick.landed) ? 0 : requestAnimationFrame(advance);
    }

    function clearRound() {
      cancelAnimationFrame(frame);
      overlay.replaceChildren();
      for (const { source, target } of picks) {
        source.classList.remove(pending, highlighted);
        target.classList.remove(pending);
      }
      picks = [];
    }

    function startRound() {
      clearRound();
      const available = items.map((_, index) => index);
      const count = 2 + Math.floor(Math.random() * 4);
      const chosen = Array.from({ length: count }, () => {
        const index = Math.floor(Math.random() * available.length);
        return available.splice(index, 1)[0];
      }).sort((a, b) => b - a);

      picks = chosen.map(index => {
        const source = items[index];
        const target = source.cloneNode(true);
        target.classList.add(pending);
        return { source, target, flight: null, landed: false };
      });
      selection.replaceChildren(...picks.map(({ target }) => target));
      frame = requestAnimationFrame(advance);
    }

    function syncStream() {
      const active = motion.matches && problemSlide.classList.contains('active');
      if (active === playing) return;
      playing = active;
      if (active) startRound();
      else clearRound();
    }

    stream.addEventListener('animationiteration', event => {
      if (playing && event.animationName === 'soict-stream-conveyor') startRound();
    });
    document.addEventListener('slidechange', syncStream);
    motion.addEventListener('change', syncStream);
    syncStream();
  }

  {
    const curve = document.getElementById('normal-density');
    const slide = curve.closest('.slide');
    const shade = document.getElementById('normal-center');
    const guides = document.getElementById('normal-guides');
    const lowerLabel = document.getElementById('normal-lower');
    const upperLabel = document.getElementById('normal-upper');
    const motion = matchMedia('screen and (prefers-reduced-motion: no-preference)');
    const mean = 380;
    const baseline = 230;
    const minSpread = 85;
    const maxSpread = 115;
    const period = 8000;
    let frame = 0;
    let startedAt;

    function draw(spread) {
      // With a fixed vertical scale, the height of the density is proportional to 1/σ.
      const peak = 193 * minSpread / spread;
      const densityY = x => baseline - peak * Math.exp(-0.5 * ((x - mean) / spread) ** 2);
      const lower = mean - spread;
      const upper = mean + spread;
      const edgeY = densityY(upper).toFixed(2);
      const point = x => `${x.toFixed(2)} ${densityY(x).toFixed(2)}`;
      const samples = (from, to, segments) => Array.from(
        { length: segments + 1 },
        (_, i) => point(from + (to - from) * i / segments)
      ).join(' L ');
      curve.setAttribute('d', `M ${samples(40, 720, 170)}`);
      shade.setAttribute('d', `M ${lower} ${baseline} L ${samples(lower, upper, 64)} L ${upper} ${baseline} Z`);
      guides.setAttribute('d', `M 40 ${baseline} H 720 M ${mean} ${baseline - peak} V ${baseline} M ${lower} ${edgeY} V ${baseline} M ${upper} ${edgeY} V ${baseline}`);
      lowerLabel.setAttribute('x', lower);
      upperLabel.setAttribute('x', upper);
    }

    function advanceNormal(now) {
      startedAt ??= now;
      const phase = (now - startedAt) / period;
      const fraction = (1 - Math.cos(2 * Math.PI * phase)) / 2;
      draw(minSpread + (maxSpread - minSpread) * fraction);
      frame = requestAnimationFrame(advanceNormal);
    }

    function syncNormal() {
      if (motion.matches && slide.classList.contains('active')) {
        if (!frame) frame = requestAnimationFrame(advanceNormal);
      } else if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        startedAt = undefined;
        draw(minSpread);
      }
    }

    document.addEventListener('slidechange', syncNormal);
    motion.addEventListener('change', syncNormal);
    syncNormal();
  }
}

if (document.body.dataset.presentation) {
  const csonet = document.body.dataset.presentation === 'csonet';
  document.body.classList.toggle('preview', new URLSearchParams(location.search).has('preview'));
  if (csonet) initCsonetSteps();
  else if (document.body.dataset.presentation === 'ncs-fairim') initFairImSteps();
  else if (document.body.dataset.presentation === 'ncs-soict') initSoictSteps();

  const presentationBounds = initPresentation();
  initRemote();
  if (csonet) initCsonetSlides();
  initPresentationLanguage();
  initPresentationMath();
  if (document.body.dataset.presentation === 'ncs-soict') initSoictAnimation(presentationBounds);
}
