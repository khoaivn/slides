'use strict';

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

startPresentation({beforeStart: initSoictSteps, afterMath: initSoictAnimation});
