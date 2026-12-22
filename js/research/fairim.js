'use strict';

// Grid coordinates are in the map's 528 × 660 viewBox before rotation.
// Each row starts at the indicated column. Missing blocks form the city edge.
function drawNeighborhood(slide) {
  const streets = [
    [4, [190,64],[224,48],[277,27],[310,17],[380,25]],
    [4, [200,100],[244,82],[294,67],[345,63],[387,55],[429,48],[452,40]],
    [3, [162,146],[210,133],[255,117],[305,106],[359,101],[400,91],[438,84],[466,79]],
    [0, [20,234],[66,218],[102,203],[149,186],[208,171],[252,155],[319,149],[370,143],[412,133],[447,121],[477,118]],
    [0, [48,267],[96,254],[136,239],[176,222],[219,210],[262,196],[328,190],[378,183],[422,175],[454,165],[484,158]],
    [0, [58,304],[105,289],[144,274],[188,262],[229,251],[273,241],[338,231],[387,223],[430,215]],
    [0, [68,340],[116,325],[154,312],[199,300],[239,290],[280,279],[347,266],[394,258],[440,253]],
    [0, [84,375],[131,361],[169,348],[212,336],[248,328],[304,318],[355,307],[403,300],[450,291]],
    [0, [93,409],[143,397],[177,384],[219,373],[256,366],[315,356],[365,348],[409,341],[460,329]],
    [-1,[64,458],[104,445],[152,434],[185,423],[228,412],[267,403],[327,393],[369,382],[422,378],[468,365]],
    [-1,[75,494],[113,481],[159,470],[193,461],[240,450],[276,443],[341,438],[374,429],[432,422],[478,404]],
    [-1,[78,531],[121,518],[167,508],[201,498],[252,489],[285,481],[350,476],[389,467],[438,460]],
    [0, [129,554],[178,545],[210,536],[263,528],[307,520],[360,516],[398,506],[445,495]],
    [0, [135,590],[184,582],[221,573],[271,566],[318,559],[370,553],[403,545]],
    [1, [204,618],[245,610],[293,602],[329,595],[380,590]],
    [2, [240,645],[295,640],[355,631]]
  ];
  const point = (row, col) => streets[row][col - streets[row][0] + 1];
  const map = slide.querySelector('.neighborhood');
  const parks = new Set(['2,6','3,2','4,7','5,3','6,1','7,6','8,3','10,0','12,2']);
  const tiles = [];
  for (let row = 0; row < streets.length - 1; row++) {
    const first = Math.max(streets[row][0], streets[row + 1][0]);
    for (let col = first; point(row,col+1) && point(row+1,col+1); col++) {
      const lake = row === 11 && col === 4;
      const end = col + (lake ? 2 : 1);
      const corners = [point(row,col), point(row,end), point(row+1,end), point(row+1,col)];
      const area = row >= 9 || (row >= 8 && col < 6) ? 'c' : col < 5 ? 'a' : 'b';
      const park = lake || parks.has([row,col].join(','));
      tiles.push(`<polygon class="${park ? 'park' : area}" points="${corners.join(' ')}"/>`);
      // Interpolate each lot along both sides of its block.
      const [a,b,c,d] = corners;
      const mix = (p,q,t) => p.map((v,i) => v + t*(q[i]-v));
      const lot = (u,v) => mix(mix(a,b,u),mix(d,c,u),v).map(Math.round);
      if (park) {
        const [x,y] = lot(.5,.5);
        tiles.push(`<use href="#${lake ? 'pond' : 'grove'}" x="${x}" y="${y}"/>`);
      } else {
        for (const v of [.31,.69]) {
          const left = mix(a,d,v), right = mix(b,c,v);
          const angle = Math.round(Math.atan2(right[1]-left[1], right[0]-left[0])*180/Math.PI);
          const count = right[0]-left[0] > 39 ? 3 : 2;
          for (let i = 0; i < count; i++) {
            const [x,y] = lot((i+1)/(count+1),v);
            const shape = (row*7+col+i+Math.round(v*10))%9 === 0 ? 'tree' : 'roof';
            tiles.push(`<use href="#${shape}" transform="translate(${x} ${y}) rotate(${angle})"/>`);
          }
        }
      }
      if (lake) col++;
    }
  }
  map.insertAdjacentHTML('beforeend', tiles.join(''));
  for (const route of slide.querySelectorAll('[data-streets]')) {
    const points = route.dataset.streets.split(' ').map(pair => point(...pair.split(',').map(Number)));
    route.style.setProperty('--route', `path("M${points.join(' L')} Z")`);
  }
}

function initCascade() {
  const demo = document.querySelector('.ic-demo');
  const slide = demo.closest('.slide');
  const svg = demo.querySelector(':scope > svg');
  const [back, play, next] = demo.querySelectorAll('button');
  const points = {A:[45,110], B:[223,40], C:[223,180], D:[401,110], E:[575,110]};
  // A fixed sample makes replay and backward steps deterministic.
  const arcs = [
    ['A','B',1,.6,.21], ['A','C',1,.6,.48],
    ['B','D',2,.3,.74], ['C','D',2,.3,.12],
    ['D','E',3,.6,.83]
  ];
  const captions = [
    ['A starts active. All other vertices are inactive.', 'Ban đầu chỉ có đỉnh nguồn A hoạt động.'],
    ['Round 1. A gets one independent attempt per neighbor. Each has a 60% chance of success.', 'Lượt 1. A thử kích hoạt B và C, mỗi đỉnh đúng một lần. Hai lần thử độc lập, mỗi lần có xác suất thành công 60%.'],
    ['Both attempts succeed. B and C become active. A stays active and does not try again.', 'Cả hai lần thử đều thành công. B và C hoạt động. A vẫn hoạt động và không thử lại.'],
    ['Round 2. B and C each try to activate D independently, each with a 30% chance.', 'Lượt 2. B và C thử kích hoạt D một cách độc lập. Mỗi lần thử có xác suất thành công 30%.'],
    ['B fails, but C succeeds. One success is enough to activate D.', 'B thất bại, C thành công. Chỉ cần một lần thành công là D hoạt động.'],
    ['Round 3. D has one chance to activate E. It succeeds if the random draw is below 0.6.', 'Lượt 3. D chỉ thử kích hoạt E một lần. D thành công nếu số ngẫu nhiên nhỏ hơn 0,6.'],
    ['D draws 0.83 and fails. No new vertex becomes active, so the cascade stops.', 'D rút được 0,83 nên thất bại. Không có đỉnh mới hoạt động, quá trình lan truyền dừng lại.']
  ];
  const last = captions.length - 1;
  let step = 0;
  let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer;

  function render() {
    clearTimeout(timer);
    const vi = document.documentElement.lang === 'vi';
    const active = new Set(['A']);
    const edges = arcs.map(([u,v,round,p,draw]) => {
      const done = step >= round * 2;
      const state = done ? (draw < p ? 'hit' : 'miss') : step === round * 2 - 1 ? 'trial' : '';
      if (state === 'hit') active.add(v);
      const [x,y] = points[u];
      const [a,b] = points[v];
      const scale = 28 / Math.hypot(a-x,b-y);
      const dx = (a-x)*scale, dy = (b-y)*scale;
      return `<g class="${state}">
        <path d="M${x+dx} ${y+dy} L${a-dx} ${b-dy}" stroke="currentColor" stroke-width="3" marker-end="url(#ic-tip)"/>
        <text x="${(x+a)/2}" y="${(y+b)/2 + (y+b>220 ? 34 : -17)}" fill="currentColor">${100*p}%</text>
      </g>`;
    });
    const nodes = Object.entries(points).map(([name,[x,y]]) =>
      `<g transform="translate(${x} ${y})" class="${active.has(name) ? 'on' : ''}">
        <circle r="26"/><text y="8">${name}</text>
      </g>`);
    svg.querySelectorAll(':scope > g').forEach(group => group.remove());
    svg.insertAdjacentHTML('beforeend', edges.join('') + nodes.join(''));
    demo.querySelector('p').textContent = captions[step][vi ? 1 : 0];
    back.disabled = step === 0;
    next.disabled = step === last;
    const action = playing ? (vi ? 'Tạm dừng' : 'Pause') :
      step === last ? (vi ? 'Phát lại' : 'Replay') : (vi ? 'Phát' : 'Play');
    for (const [button, label] of [[back, vi ? 'Lùi' : 'Back'], [play, action], [next, vi ? 'Tiếp' : 'Next']]) {
      button.title = label;
      button.setAttribute('aria-label', label);
    }
    const icon = playing ? 'M8 5v14M16 5v14' :
      step === last ? 'M3 10a9 9 0 1 1 2.6 8.4M3 4v6h6' : 'M6 4l13 8-13 8Z';
    play.querySelector('path').setAttribute('d', icon);
    if (playing && slide.classList.contains('active') && !document.hidden) {
      timer = setTimeout(() => move(1, true), 3200);
    }
  }

  function move(delta, run = false) {
    step = Math.max(0, Math.min(last, step + delta));
    playing = run && step < last;
    render();
  }
  back.onclick = () => move(-1);
  next.onclick = () => move(1);
  play.onclick = () => move(step === last ? -last : 0, !playing);
  document.addEventListener('slidechange', render);
  document.addEventListener('visibilitychange', render);
  new MutationObserver(render).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  render();
}

function initFairImSteps() {
  initCascade();
  initPresentationSections();
  const slide = document.querySelector('#deck .flyer-example');
  drawNeighborhood(slide);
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

startPresentation({beforeStart: initFairImSteps});
