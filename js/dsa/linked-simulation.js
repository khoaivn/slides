'use strict';

function initLinkedListSimulation() {
  const $ = id => document.getElementById(id);
  const query = new URLSearchParams(location.search);
  const root = document.documentElement;
  const explanation = query.get('explain');
  const programId = query.get('program');
  const first = linkedListPrograms[programId];
  if (!first) return;
  const alternate = programId === 'single-head-address';
  const standaloneOutput = first.output === true;
  const timeline = $('timeline');
  const play = $('play');
  const playIcon = play.querySelector('path');
  const speed = $('speed');
  const code = $('code');
  const svg = $('graph');
  const resultPanel = $('result');
  resultPanel.classList.toggle('standalone-output', standaloneOutput);
  resultPanel.hidden = !standaloneOutput;
  const codePanel = code.parentElement;
  const desktopSafari = /Macintosh.*Version\/[\d.]+.*Safari\//.test(navigator.userAgent) &&
    navigator.maxTouchPoints === 0;
  if (desktopSafari) {
    // WebKit bug 287719: native overflow scrolling blurs the scaled slide.
    codePanel.classList.add('safari-code-scroll');
    const scrollbar = document.createElement('input');
    scrollbar.type = 'range';
    scrollbar.min = '0';
    scrollbar.step = 'any';
    scrollbar.hidden = true;
    scrollbar.dataset.accessible = 'codeScroll';
    scrollbar.setAttribute('aria-orientation', 'vertical');
    scrollbar.setAttribute('aria-controls', code.id);
    codePanel.append(scrollbar);

    const syncScrollbar = () => {
      const overflow = code.scrollHeight - code.clientHeight;
      scrollbar.hidden = overflow <= 0;
      scrollbar.max = Math.max(0, overflow);
      scrollbar.value = code.scrollTop;
    };
    const observer = new ResizeObserver(() => requestAnimationFrame(syncScrollbar));
    observer.observe(code);
    code.addEventListener('scroll', syncScrollbar);
    scrollbar.addEventListener('input', () => {
      code.scrollTop = Number(scrollbar.value);
    });
    codePanel.addEventListener('wheel', event => {
      if (scrollbar.hidden || event.ctrlKey || event.metaKey || !event.deltaY) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? code.clientHeight : 1;
      code.scrollTop += event.deltaY * unit;
    }, {passive: false});
  }
  if (parent !== window && programId === 'double-delete-after') {
    // Keep the diagram aligned while the 17-line code panel uses the title space.
    root.classList.add('linked-code-raised', 'linked-delete-after');
  } else if (parent !== window) {
    let baseHeight;
    let requestedRise = 0;
    const targetOrigin = location.protocol === 'file:' ? '*' : location.origin;
    const observer = new ResizeObserver(() => requestAnimationFrame(() => {
      if (window.innerWidth < 721 || !code.classList.contains('pseudocode') || code.hidden) return;
      const overflow = Math.max(code.scrollHeight - code.clientHeight,
        codePanel.scrollHeight - codePanel.clientHeight);
      if (overflow <= 0) return;
      baseHeight ??= window.innerHeight;
      const rise = Math.min(linkedCodeMaxRise, window.innerHeight - baseHeight + overflow + 1);
      if (rise <= requestedRise) return;
      requestedRise = rise;
      root.style.setProperty('--linked-code-rise', `${rise}px`);
      root.classList.add('linked-code-raised');
      parent.postMessage({type:'linked-code-needs-space', rise}, targetOrigin);
    }));
    observer.observe(code);
    observer.observe(codePanel);
  }
  let program = first;
  let sourceCode = linkedListSourceCode[programId];
  let steps = [];
  let position = 0;
  let timer = null;

  const labels = {
    vi: {mode:'Cách gọi hàm', address:'Truyền địa chỉ head', resultHead:'Trả về head',
      array:'Dãy số', value:'Giá trị', flag:'Mốc', speed:'Tốc độ', play:'Chạy mô phỏng',
      pause:'Tạm dừng mô phỏng', reset:'Về bước đầu', previous:'Bước trước', next:'Bước tiếp theo',
      apply:'Áp dụng', timeline:'Bước mô phỏng', graph:'Sơ đồ nút và con trỏ', codeScroll:'Cuộn mã giả',
      search:'Dừng khi gặp mốc hoặc tới nút cuối. Kiểm tra tmp->data để phân biệt hai trường hợp.',
      delete:'Chỉ xóa khi tìm thấy mốc và nút đó có nút sau. Cập nhật prev của nút còn lại nếu cần.',
      invalid:'Nhập tối đa 6 số nguyên từ −999 đến 999, cách nhau bằng dấu phẩy.',
      invalidValue:'Giá trị và mốc phải là số nguyên từ −999 đến 999.'},
    en: {mode:'Function form', address:'Pass the address of head', resultHead:'Return head',
      array:'List values', value:'Value', flag:'Target', speed:'Speed', play:'Play simulation',
      pause:'Pause simulation', reset:'Back to start', previous:'Previous step', next:'Next step',
      apply:'Apply', timeline:'Simulation step', graph:'Nodes and pointers', codeScroll:'Scroll pseudocode',
      search:'Stop at the target or at the tail. Check tmp->data to tell the two cases apart.',
      delete:'Delete only when the target has a successor. Update prev on the remaining successor if needed.',
      invalid:'Enter up to 6 integers from −999 to 999, separated by commas.',
      invalidValue:'Values and targets must be integers from −999 to 999.'}
  };
  const translation = key => labels[root.lang][key];

  function updateLanguage() {
    document.querySelectorAll('[data-label]').forEach(node => {
      node.textContent = translation(node.dataset.label);
    });
    document.querySelectorAll('[data-accessible]').forEach(node => {
      node.setAttribute('aria-label', translation(node.dataset.accessible));
      if (node.matches('button, input:not([type="range"])')) node.title = translation(node.dataset.accessible);
    });
    if (explanation === 'search' || explanation === 'delete') {
      $('explanation').hidden = false;
      $('explanation').textContent = translation(explanation);
    }
    updatePlay();
    if (steps.length) render();
  }

  function updatePlay(playing = timer !== null) {
    const label = translation(playing ? 'pause' : 'play');
    playIcon.setAttribute('d', playing ? 'M6 5h4v14H6z M14 5h4v14h-4z' : 'M5 4v16l14-8z');
    play.setAttribute('aria-label', label);
    play.title = label;
  }

  const svgElement = (tag, attrs, content) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([name, value]) => el.setAttribute(name, value));
    if (content !== undefined) el.textContent = content;
    return el;
  };
  function appendSvg(tag, attrs, content, parentNode = svg) {
    const el = svgElement(tag, attrs, content);
    parentNode.append(el);
    return el;
  }

  function renderGraph(step) {
    svg.replaceChildren();
    const defs = appendSvg('defs', {});
    for (const edge of ['next', 'prev', 'head-pointer', 'scan-pointer', 'fresh-pointer']) {
      const marker = appendSvg('marker', {
        id: `linked-arrow-${edge}`, viewBox:'0 0 10 10', refX:9, refY:5, markerWidth:6, markerHeight:6, orient:'auto'
      }, undefined, defs);
      appendSvg('path', {d:'M0 0L10 5 0 10z', class:edge}, undefined, marker);
    }

    const doubled = program.kind === 'double';
    const halfHeight = doubled ? 72.6 : 48.4;
    const widthScale = doubled ? 5 / 12 : 5 / 9;
    const insertionY = doubled ? 310 : 250;
    const fieldBoundary = halfHeight / 3;
    const pointerOffset = 2 * fieldBoundary;
    function drawNode(x, y, width, nodeState, parent = svg) {
      const divider = (x1, y1, x2, y2) => appendSvg('line', {x1, y1, x2, y2, class:'node-divider'}, undefined, parent);
      const left = x - width / 2;
      const right = x + width / 2;
      const top = y - halfHeight;
      const bottom = y + halfHeight;
      const nextBoundary = doubled ? y + fieldBoundary : y;
      appendSvg('rect', {x:left, y:top, width, height:2*halfHeight, rx:5, class:nodeState}, undefined, parent);
      if (doubled) {
        const prevBoundary = y - fieldBoundary;
        appendSvg('path', {
          d:`M${left+1} ${prevBoundary} V${top+5} Q${left+1} ${top+1} ${left+5} ${top+1} H${right-5} Q${right-1} ${top+1} ${right-1} ${top+5} V${prevBoundary} Z`,
          class:'pointer-field prev-field'
        }, undefined, parent);
        divider(left, prevBoundary, right, prevBoundary);
      }
      appendSvg('path', {
        d:`M${left+1} ${nextBoundary} H${right-1} V${bottom-5} Q${right-1} ${bottom-1} ${right-5} ${bottom-1} H${left+5} Q${left+1} ${bottom-1} ${left+1} ${bottom-5} Z`,
        class:'pointer-field'
      }, undefined, parent);
      divider(left, nextBoundary, right, nextBoundary);
    }
    const drawLink = (d, edge, parent = svg) => appendSvg('path', {
      d, class:`edge ${edge}`, 'marker-end':`url(#linked-arrow-${edge})`
    }, undefined, parent);

    if (program.definition) {
      if (!step.fields.length) return;
      const y = 145;
      const width = 176 * widthScale;
      drawNode(360, y, width, '');
      centerNodeValue(appendSvg('text', {x:360, y:doubled ? y : y-halfHeight/2}, 'data'));
      if (doubled && step.fields.includes('prev')) {
        centerNodeValue(appendSvg('text', {x:360, y:y-pointerOffset}, 'prev'));
      }
      if (step.fields.includes('next')) {
        centerNodeValue(appendSvg('text', {x:360, y:y+(doubled ? pointerOffset : halfHeight/2)}, 'next'));
      }
      return;
    }

    const seen = new Set();
    for (let id = step.head; id !== undefined && id !== null && !seen.has(id); id = step.nodes[id].next) {
      seen.add(id);
    }
    // A node's identity determines its position, independently of its links.
    const originals = steps[0].nodes;
    const positions = new Map();
    const gap = Math.min(190, 570 / Math.max(originals.length - 1, 1));
    const width = Math.min(144, gap - 24) * widthScale;
    originals.forEach((node, i) => positions.set(node.id, {
      x:360 + (i - (originals.length - 1) / 2) * gap, y:117, width
    }));
    const firstNode = positions.get(originals[0]?.id);
    if (step.fresh !== undefined) {
      const insertionPoint = programId.endsWith('-tail') ? originals.at(-1) :
        program.flag ? originals.find(node => node.data === step.flag) : originals[0];
      const anchor = positions.get(insertionPoint?.id) ?? firstNode;
      positions.set(step.fresh, anchor ? {...anchor, y:insertionY} : {x:360, y:151, width});
    }
    const deleting = programId.includes('-delete-');
    const removed = id => deleting && !seen.has(id);

    for (const node of step.nodes) {
      const {x, y, width} = positions.get(node.id);
      const parent = removed(node.id) ? appendSvg('g', {class:'removed-node'}) : svg;
      const nodeState = step.tmp === node.id ? 'active-node' : step.fresh === node.id ? 'new-node' : '';
      drawNode(x, y, width, nodeState, parent);
      const valueLabel = appendSvg('text', {
        x, y:doubled ? y : y-halfHeight/2, class:'node-value'
      }, node.data ?? '—', parent);
      centerNodeValue(valueLabel, width - 6);
      if (step.tmp === node.id) {
        const right = x + width / 2;
        const originY = y - halfHeight - (doubled ? 54 : 80);
        appendSvg('text', {x:right+34, y:originY-13, class:'pointer scan-pointer'}, 'tmp', parent);
        drawLink(`M${right+34} ${originY} L${right+2} ${y-halfHeight+10}`, 'scan-pointer', parent);
      }
    }

    if (!program.standalone) {
      const originX = firstNode ? firstNode.x - firstNode.width / 2 - 34 : 254;
      const originY = -7;
      const target = positions.get(step.head);
      appendSvg('text', {x:originX, y:originY-13, class:'pointer head-pointer'}, 'head');
      if (!target) {
        drawLink(`M${originX} ${originY} V98`, 'head-pointer');
        appendSvg('text', {x:originX, y:114, class:'pointer-null'}, 'NULL');
      } else {
        const left = target.x - target.width / 2;
        const approach = target.x === firstNode?.x ? '' : ` H${left-16}`;
        drawLink(`M${originX} ${originY}${approach} V${target.y} H${left-2}`, 'head-pointer');
      }
    }
    if (step.fresh !== undefined) {
      const fresh = positions.get(step.fresh);
      const left = fresh.x - fresh.width / 2;
      const bottom = fresh.y + halfHeight;
      const pointerY = doubled ? fresh.y + 24 : bottom + 60;
      const targetX = doubled ? left - 2 : left + 12;
      const targetY = doubled ? fresh.y : bottom + 2;
      appendSvg('text', {x:left-72, y:pointerY+12, class:'pointer fresh-pointer'}, 'newNode');
      drawLink(`M${left-72} ${pointerY} L${targetX} ${targetY}`, 'fresh-pointer');
    }

    const removedLinks = appendSvg('g', {class:'removed-node'});
    for (const node of step.nodes) {
      const parent = removed(node.id) ? removedLinks : svg;
      const from = positions.get(node.id);
      for (const edge of doubled ? ['next','prev'] : ['next']) {
        const next = edge === 'next';
        const startX = from.x + from.width * (next ? .26 : -.26);
        const startY = from.y + (doubled ? (next ? pointerOffset : -pointerOffset) : halfHeight/2);
        if (node[edge] === undefined) continue;
        appendSvg('circle', {cx:startX, cy:startY, r:3.5, class:`pointer-dot ${edge}`}, undefined, parent);
        if (node[edge] === null) {
          if (doubled) {
            const direction = next ? 1 : -1;
            const side = from.x + direction * from.width / 2;
            const endX = startX + 3 * (side + direction * 14 - startX);
            drawLink(`M${startX} ${startY} H${endX}`, edge, parent);
            appendSvg('text', {x:endX+direction*21, y:startY, class:'pointer-null'}, 'NULL', parent);
            continue;
          }
          const endY = startY + 2 * (halfHeight / 2 + 20);
          const lower = positions.get(step.fresh);
          const blocked = lower && lower.x === from.x && lower.y > from.y;
          const labelX = blocked ? from.x + (next ? 1 : -1) * (from.width / 2 + 30) : startX;
          const exit = blocked ? `H${labelX}` : '';
          drawLink(`M${startX} ${startY} ${exit} V${endY}`, edge, parent);
          appendSvg('text', {x:labelX, y:endY + 15, class:'pointer-null'}, 'NULL', parent);
          continue;
        }
        const target = positions.get(node[edge]);
        if (from.x === target.x && from.y !== target.y) {
          const direction = next ? 1 : -1;
          const side = target.x + direction * target.width / 2;
          drawLink(`M${startX} ${startY} H${side+direction*18} V${target.y} H${side+direction*2}`, edge, parent);
        } else if (target === from) {
          drawLink(`M${startX} ${startY} C${from.x+from.width*.7} ${from.y+61} ${from.x-from.width*.7} ${from.y+61} ${from.x-from.width/2} ${from.y+halfHeight+1}`, edge, parent);
        } else if (program.kind === 'circular' && next && from.y === target.y && target.x < from.x) {
          const faded = parent === removedLinks;
          const lane = from.y + halfHeight + (faded ? 45 : 29);
          const landing = target.x - (faded ? target.width / 4 : 0);
          drawLink(`M${startX} ${startY} V${lane} H${landing} V${target.y+halfHeight+2}`, edge, parent);
        } else if (doubled && from.y === target.y && Math.abs(from.x-target.x) > gap+1) {
          const direction = Math.sign(target.x - from.x);
          const exit = from.x + direction * (from.width / 2 + 12);
          const approach = target.x - direction * (target.width / 2 + 12);
          const lane = from.y + (next ? 1 : -1) * (halfHeight + 16);
          const side = target.x - direction * (target.width / 2 + 2);
          drawLink(`M${startX} ${startY} H${exit} V${lane} H${approach} V${target.y} H${side}`, edge, parent);
        } else if (from.y === target.y && Math.abs(from.x-target.x) > gap+1) {
          const lane = from.y + halfHeight + (next ? 23 : 38);
          const landing = target.x + (next ? 12 : -12);
          drawLink(`M${startX} ${startY} V${lane} H${landing} V${target.y+halfHeight+2}`, edge, parent);
        } else {
          const targetX = target.x + (target.x > from.x ? -target.width / 2 : target.width / 2);
          const targetY = target.y + (doubled || next ? 0 : 33);
          drawLink(`M${startX} ${startY} L${targetX} ${targetY}`, edge, parent);
        }
      }
    }
  }

  function render() {
    const step = steps[position];
    renderGraph(step);
    [...code.querySelectorAll('.line')].forEach((line, i) => {
      line.classList.toggle('active', i === step.line);
      if (i === step.line) line.setAttribute('aria-current', 'step');
      else line.removeAttribute('aria-current');
    });
    if (standaloneOutput) resultPanel.textContent = step.output.join(' → ');
    timeline.value = position;
    timeline.style.setProperty('--simulation-progress', `${position * 100 / (steps.length - 1)}%`);
    $('previous').disabled = position === 0;
    $('next').disabled = position === steps.length - 1;
  }

  function stop() {
    clearTimeout(timer);
    timer = null;
    updatePlay();
  }

  function seek(index) {
    stop();
    position = Math.max(0, Math.min(steps.length - 1, index));
    render();
  }

  function tick() {
    position++;
    render();
    if (position === steps.length - 1) stop();
    else timer = setTimeout(tick, 650 / Number(speed.value));
  }

  function togglePlay() {
    if (timer !== null) return stop();
    if (position === steps.length - 1) {
      position = 0;
      render();
    }
    timer = setTimeout(tick, 650 / Number(speed.value));
    updatePlay();
  }

  function renderCode() {
    code.classList.toggle('pseudocode', sourceCode.language === 'pseudocode');
    code.replaceChildren(...sourceCode.lines.map((sourceLine, line) => {
      const source = sourceLine.trimStart();
      const row = document.createElement('div');
      row.className = 'line';
      const number = document.createElement('span');
      number.className = 'number';
      number.textContent = line + 1;
      const codeText = document.createElement('span');
      codeText.style.paddingInlineStart = `${sourceLine.length - source.length}ch`;
      row.append(number, codeText);
      for (const segment of source.matchAll(/"[^"]*"|\b\w+\b|->|!=|==|\+\+|=|[^]/g)) {
        const token = segment[0];
        const span = document.createElement('span');
        if (/^(typedef|struct|int|void|if|while|and|or|do|return)$/.test(token)) span.className = 'syntax-keyword';
        else if (/^(\d+|NULL|EMPTY|NOT_FOUND|NO_SUCCESSOR|".*")$/.test(token)) span.className = 'syntax-number';
        else if (/^(->|!=|==|\+\+|=)$/.test(token)) span.className = 'syntax-operator';
        else if (/^\w/.test(token)) span.className = source.slice(segment.index + token.length).startsWith('(') ?
          'syntax-function' : 'syntax-variable';
        span.textContent = token;
        codeText.append(span);
      }
      return row;
    }));
  }

  function apply() {
    const raw = $('values').value.trim();
    const values = !raw || program.standalone ? [] : raw.split(/[,\s]+/);
    const integer = text => /^-?\d+$/.test(text) && Math.abs(Number(text)) <= 999;
    const badList = values.length > 6 || values.some(text => !integer(text));
    const badArg = (program.value && !integer($('value').value)) || (program.flag && !integer($('flag').value));
    if (badList || badArg) {
      $('error').textContent = translation(badList ? 'invalid' : 'invalidValue');
      return;
    }
    $('error').textContent = '';
    const trace = traceLinkedList(program, values.map(Number), Number($('value').value), Number($('flag').value));
    steps = [trace[0]];
    for (const step of trace.slice(1)) {
      const line = sourceCode.steps[step.line];
      if (!line) continue;
      const view = {...step, line: line - 1};
      if (steps.at(-1).line === view.line && programId === 'single-find' && line === 7) steps.pop();
      steps.push(view);
    }
    timeline.max = steps.length - 1;
    seek(0);
  }

  $('values').hidden = first.standalone;
  $('value').hidden = !first.value;
  $('flag').hidden = !first.flag;
  $('value').value = first.defaultValue ?? 6;
  $('mode').hidden = !alternate;
  $('inputs').hidden = !alternate && first.standalone && !first.value;
  $('mode').onchange = () => {
    program = linkedListPrograms[$('mode').value];
    sourceCode = linkedListSourceCode[$('mode').value];
    renderCode();
    apply();
  };
  $('inputs').onsubmit = event => { event.preventDefault(); apply(); };
  $('reset').onclick = () => seek(0);
  $('previous').onclick = () => seek(position - 1);
  $('next').onclick = () => seek(position + 1);
  play.onclick = togglePlay;
  timeline.oninput = () => seek(Number(timeline.value));
  const toggleCode = () => {
    code.hidden = !code.hidden;
  };
  exposeRemoteSimulation({
    timeline, code, isPlaying: () => timer !== null, seek,
    setPlaying: updatePlay, toggleCode
  });

  const parentOrigin = location.protocol === 'file:' ? '*' : location.origin;
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing ||
        event.target.matches('input, select, textarea') || event.target.isContentEditable) return;
    const key = event.key.toLowerCase();
    if (['arrowleft','arrowright','e','v','p'].includes(key) && parent !== window) {
      parent.postMessage({type:'presentation-key', key:event.key, repeat:event.repeat}, parentOrigin);
    } else if (key === 'arrowdown' || key === 'arrowup') seek(position + (key === 'arrowdown' ? 1 : -1));
    else if (key === ' ' && !event.target.matches('button')) togglePlay();
    else if (key === 'c') {
      if (!event.repeat) toggleCode();
    } else return;
    event.preventDefault();
  });
  window.addEventListener('message', event => {
    if (event.source !== parent || (parentOrigin === '*' ? !['null','file://'].includes(event.origin) : event.origin !== parentOrigin)) return;
    const {type, delta, language} = event.data ?? {};
    if (type === 'presentation-language' && ['vi','en'].includes(language)) {
      root.lang = language;
      updateLanguage();
    }
    if (type === 'selection-pause') stop();
    if (type === 'selection-play') togglePlay();
    if (type === 'selection-pseudocode') toggleCode();
    if (type === 'selection-step' && [-1,1].includes(delta)) seek(position + delta);
    if (type === 'selection-speed' && [-1,1].includes(delta)) {
      speed.selectedIndex = Math.max(0, Math.min(speed.options.length - 1, speed.selectedIndex + delta));
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  renderCode();
  apply();
  updateLanguage();
  document.fonts.ready.then(() => {
    if (steps.length) renderGraph(steps[position]);
  });
}

initLinkedListSimulation();
