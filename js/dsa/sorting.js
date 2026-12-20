'use strict';

function prepareSimulationLayout(tree, indexed) {
  const layout = document.querySelector('.layout');
  const lab = layout.querySelector('.lab');
  const controls = document.querySelector('.data-row');
  const timeline = document.getElementById('timeline');
  document.body.classList.toggle('heap-simulation', tree);
  document.body.classList.toggle('indexed-heap-simulation', indexed);
  if (tree) lab.insertBefore(document.getElementById('heap-view'), document.getElementById('chart'));
  document.getElementById('state').hidden = true;
  lab.querySelector('.lab-head').append(lab.querySelector('.legend'));
  lab.prepend(timeline);
  layout.append(controls);
  return {controls, timeline};
}

function initSelectionSimulation() {
  const requestedAlgorithm=new URLSearchParams(location.search).get('algorithm');
  const showBubbleIndices=new URLSearchParams(location.search).has('bubble-indices');
  const initialAlgorithm=['selection','bubble','bubbleBasic','insertion','merge','heap','pushup','heapPushup','pushdown','heapPushdown','quick','quickDivide','lomutoPartition','quickLomuto','hoarePartition','quickHoareSort'].includes(requestedAlgorithm)?requestedAlgorithm:'selection';
  const mergeRanges = initialAlgorithm === 'merge' && new URLSearchParams(location.search).has('merge-ranges');
  document.body.classList.toggle('hoare-partition',initialAlgorithm==='hoarePartition');
  const usesIndexedTree=algorithm=>['pushup','heapPushup','pushdown','heapPushdown'].includes(algorithm);
  const usesHeapTree=algorithm=>algorithm==='heap'||usesIndexedTree(algorithm);
  const {controls, timeline} = prepareSimulationLayout(usesHeapTree(initialAlgorithm), usesIndexedTree(initialAlgorithm));
  // Biến thể mã giả dành riêng cho slide sao chép.
  const selectionOptions=new URLSearchParams(location.search).get('selection-code-end')==='2'?{selectionEnd:2}:{};
  if(selectionOptions.selectionEnd===2)algorithms.selection.code[0]='for i = 0 to 2';
  if(new URLSearchParams(location.search).get('bubble-passes')==='3'){
   selectionOptions.bubblePasses=3;
   algorithms.bubbleBasic.code[0]='for end = n − 1 downto n − 3';
  }
  if(showBubbleIndices||selectionOptions.bubblePasses===3){
   selectionOptions.bubbleUseI=true;
   for(const variant of [algorithms.bubbleBasic,algorithms.bubble]){
    variant.code=variant.code.map(line=>line.replace(/\bend\b/g,'i'));
   }
  }
  function renderHeap(s){
    $('heap-view').hidden=!usesHeapTree(type);
    if(!usesHeapTree(type))return;
    $('heap-view').querySelector('.heap-output').hidden=usesIndexedTree(type);
    const array=$('pushup-array');
    array.hidden=!usesIndexedTree(type);
    if(!array.hidden)array.replaceChildren(...s.a.map((value,index)=>{
      const cell=document.createElement('li');
      const number=document.createElement('b');
      number.className=s.done.includes(index)?'done':s.pivot.includes(index)?'pivot':s.active.includes(index)?'active':'';
      setSortCellLabel(number, value);
      const label=document.createElement('small');
      label.textContent=s.arrayIndices?.end===index?`i = ${index}`:index;
      cell.title=`A[${index}] = ${value}`;
      cell.append(number,label);
      return cell;
    }));
    const size=s.a.length-s.done.length;
    const svg=$('heap-tree'),ns='http://www.w3.org/2000/svg';
    svg.replaceChildren();
    const levels=Math.max(1,Math.ceil(Math.log2(size+1))),width=Math.max(600,Math.pow(2,levels-1)*64),height=levels*80+24;
    svg.setAttribute('viewBox',`0 0 ${width} ${height}`);svg.style.minWidth='0';svg.style.width='100%';svg.style.height=usesIndexedTree(type)?'100%':'auto';svg.style.aspectRatio=width+' / '+height;svg.setAttribute('preserveAspectRatio','xMidYMid meet');
    const points=Array.from({length:size},(_,i)=>{const level=Math.floor(Math.log2(i+1)),offset=i-(Math.pow(2,level)-1);return {x:(offset+.5)*width/Math.pow(2,level),y:36+level*80}});
    function add(tag,attrs,text,parent=svg){const el=document.createElementNS(ns,tag);for(const [key,value]of Object.entries(attrs))el.setAttribute(key,value);if(text!==undefined)el.textContent=text;parent.append(el);return el}
    for(let i=1;i<size;i++){const parent=Math.floor((i-1)/2);add('line',{x1:points[parent].x,y1:points[parent].y,x2:points[i].x,y2:points[i].y,class:'heap-edge'+(s.active.includes(i)&&s.active.includes(parent)?' highlighted':'')})}
    points.forEach((point,i)=>{const group=add('g',{class:'heap-node'+(s.pivot.includes(i)?' pivot':s.active.includes(i)?' active':''),'aria-label':`Nút ${i}, giá trị ${s.a[i]}`});add('title',{},`A[${i}] = ${s.a[i]}`,group);add('circle',{cx:point.x,cy:point.y,r:22},undefined,group);add('text',{x:point.x,y:point.y+5,'text-anchor':'middle',class:'heap-value'},s.a[i],group);add('text',{x:point.x,y:point.y+36,'text-anchor':'middle',class:'heap-index'},s.arrayIndices?.i===i?`i = ${i}`:s.arrayIndices?.tmp===i?`tmp = ${i}`:i,group)});
    if(!size)add('text',{x:width/2,y:48,'text-anchor':'middle',class:'heap-empty'},'Heap đã rỗng — mảng đã có thứ tự.');
    $('heap-sorted').replaceChildren(...s.a.slice(size).map((value,k)=>{const el=document.createElement('span');el.className='heap-chip';setSortCellLabel(el,value);el.title=`A[${size+k}]`;return el}));
    if(!s.done.length)$('heap-sorted').textContent='Chưa có phần tử';
  }
  const $=id=>document.getElementById(id);let category='sorting',target=54,lastTypes={sorting:initialAlgorithm,searching:'linear'};let type=initialAlgorithm,input=initialAlgorithm==='pushdown'?[9,67,82,60,54,31,42,23,18,12]:[42,18,67,9,54,31,82,23,60,12],steps=[],position=0,timer=null;
  if(initialAlgorithm==='pushdown')$('array').value=input.join(', ');
  let leftCount = 4;
  if (mergeRanges) {
    input = [2, 5, 8, 12, 1, 5, 7, 10];
    $('array').value = '2, 5, 8, 12 | 1, 5, 7, 10';
    $('array').setAttribute('aria-label', 'Hai đoạn đã sắp xếp, ngăn cách bằng dấu |');
    $('array').title = 'Hai đoạn đã sắp xếp, ngăn cách bằng dấu |';
    $('array-count').max = 20;
    $('array-count').value = input.length;
    $('random-array').setAttribute('aria-label', 'Tạo hai đoạn đã sắp xếp');
    $('random-array').title = 'Tạo hai đoạn đã sắp xếp';
    $('chart').hidden = true;
    $('merge-charts').hidden = false;
  }
  function pause(){clearTimeout(timer);timer=null;setPlayIcon(position===steps.length-1?'replay':'play');$('state').textContent=position===steps.length-1?'Hoàn thành':position?'Tạm dừng':'Sẵn sàng'}
  function renderArrayIndex(position,indices){
   const index=document.createElement('small');index.textContent=position;
   const labels=Object.keys(indices??{}).filter(name=>indices[name]===position);
   if(labels.length){
    const markers=document.createElement('span');
    markers.className='array-index-markers';
    for(const name of labels){
     const marker=document.createElement('span');
     marker.className=`array-index-${name}`;
     marker.textContent=name;
     markers.append(marker);
    }
    index.append(markers);
   }
   return index;
  }
  function renderBoundaryIndex(position,indices){
   const boundary=document.createElement('div');
   boundary.className='bar array-index-boundary';
   boundary.setAttribute('aria-label','Chỉ số '+position+', ngoài mảng');
   boundary.append(renderArrayIndex(position,indices));
   return boundary;
  }
  function renderMergeColumns(target, values, step, source) {
    const scale = Math.max(1, ...input.map(Math.abs));
    const low = Math.min(0, ...input) / scale;
    const high = Math.max(0, ...input) / scale;
    const range = high - low || 1;
    const baseline = -low / range;
    target.classList.toggle('has-negative-values', low < 0);
    target.style.setProperty('--baseline', baseline * 100 + '%');
    target.replaceChildren(...values.map((value, index) => {
      const cell = document.createElement('div');
      cell.className = 'cell';
      const pointer = source
        ? (index === step.i && index < leftCount ? 'i' : '') + (index === step.j && index < input.length ? 'j' : '')
        : (index === step.v ? 'v' : '');
      cell.classList.toggle('current', Boolean(pointer));
      cell.classList.toggle('writing', !source && Boolean(pointer) && value != null);

      const plot = document.createElement('div');
      plot.className = 'merge-plot';
      if (value != null) {
        const fraction = value / scale / range;
        const bar = document.createElement('div');
        bar.className = 'merge-bar';
        bar.style.bottom = (baseline + Math.min(0, fraction)) * 100 + '%';
        bar.style.height = Math.abs(fraction) * 100 + '%';
        plot.append(bar);
        const label = document.createElement('span');
        label.className = 'merge-value';
        label.style.bottom = (baseline + Math.max(0, fraction)) * 100 + '%';
        setSortCellLabel(label, value);
        plot.append(label);
      }
      const position = document.createElement('div');
      position.className = 'index';
      position.textContent = index;
      const marker = document.createElement('div');
      marker.className = 'merge-pointer';
      marker.textContent = pointer;
      cell.append(plot, position, marker);
      return cell;
    }));
  }
  function renderMergeRanges(step) {
    renderMergeColumns($('merge-input'), input, step, true);
    renderMergeColumns($('merge-output'), step.c, step, false);
    $('merge-message').textContent = document.documentElement.lang === 'en' ? step.messageEn : step.message;
  }

  function render(){const s=steps[position];if(mergeRanges){renderMergeRanges(s);}else{const max=Math.max(...input);renderHeap(s);renderBST(s);const showPassIndices=type==='selection'||(showBubbleIndices&&(type==='bubbleBasic'||type==='bubble'))||type==='quickDivide'||type==='lomutoPartition'||type==='hoarePartition'||type==='merge';$('chart').classList.toggle('with-pass-indices',showPassIndices);$('chart').classList.toggle('insertion-chart',type==='insertion');const chartStyle=getComputedStyle($('chart'));const plotHeight=$('chart').clientHeight-parseFloat(chartStyle.paddingTop)-parseFloat(chartStyle.paddingBottom);const bars=s.a.map((v,i)=>{const lifted=type==='insertion'&&s.heldKey?.index===i;if(lifted)v=s.heldKey.value;const bar=document.createElement('div');bar.className='bar'+(s.pivot.includes(i)?' pivot':s.active.includes(i)?(type==='quickDivide'&&s.line===2?' smaller':' active'):s.done.includes(i)?' done':s.excluded?.includes(i)?' excluded':'');if(lifted){bar.classList.add('held-key');bar.style.setProperty('--key-offset',`${plotHeight*(1-Math.max(3,v/max*100)/100)+100}px`);}bar.style.height=`${Math.max(3,v/max*100)}%`;const value=document.createElement('b');value.textContent=v;const index=renderArrayIndex(i,type==='insertion'||showPassIndices?s.arrayIndices:null);bar.append(value,index);bar.setAttribute('aria-label',`Vị trí ${i}: ${v}`);return bar});
  if(type==='insertion'||type==='lomutoPartition'||type==='hoarePartition'){
   bars.unshift(renderBoundaryIndex(-1,s.arrayIndices));
  }
  if(type==='hoarePartition')bars.push(renderBoundaryIndex(s.a.length,s.arrayIndices));
  $('chart').replaceChildren(...bars);}
  $('comparisons').textContent=s.comparisons;$('writes').textContent=mergeRanges?s.c.filter(value=>value!==null).length:s.writes;$('step-count').textContent=`${position} / ${steps.length-1}`;updateSimulationProgress(timeline, position);$('prev').disabled=position===0;$('next').disabled=position===steps.length-1;document.querySelectorAll('.code-line').forEach(el=>el.classList.toggle('highlight',Number(el.dataset.sourceLine)===s.line));keepSortCodeLineVisible($('code'));}
  // Add a function heading while retaining the generator's source-line mapping.
  const pseudocodeFunctions={
   selection:'selectionSort(A, n)',
   bubble:'bubbleSort(A, n)',
   bubbleBasic:'bubbleSort(A, n)',
   insertion:'insertionSort(A, n)',
   heap:'heapSort(A, n)',
   linear:'linearSearch(A, n, target)',
   binary:'binarySearch(A, n, target)',
   bst:'bstSearch(root, target)'
  };
  function pseudocodeSource(type,code){
   const signature=pseudocodeFunctions[type];
   const lines=code.map((text,sourceLine)=>({text:(signature?'  ':'')+text,sourceLine}));
   return signature?[{text:signature,sourceLine:-2},...lines]:lines;
  }
  function setup(){$('code').classList.toggle('pushup-code',usesIndexedTree(type));$('code').classList.toggle('pushdown-code',type==='pushdown');pause();position=0;steps=mergeRanges?mergeSteps(input,0,leftCount-1,input.length-1):category==='searching'?generateSearchSteps(input,type,target):generateSteps(input,type,selectionOptions);const algo=algorithms[type];$('about-title').textContent=algo.name;$('about').textContent=algo.about;for(const k of ['time','space','stable'])$(k).textContent=algo[k];$('code').replaceChildren(...pseudocodeSource(type,mergeRanges?mergeCode:algo.code).flatMap(({text,sourceLine})=>{const indent=text.match(/^\s*/)[0];return ((type==='lomutoPartition'||usesIndexedTree(type))?[text]:text.split(';')).flatMap(part=>{const statement=part.trim();const conditional=statement.match(/^((?:if\b.*|else)):\s*(.+)$/);return conditional?[{text:indent+conditional[1],sourceLine},{text:indent+'  '+conditional[2],sourceLine}]:[{text:indent+statement,sourceLine}]})}).map(({text,sourceLine},i)=>{const el=document.createElement('div');el.className='code-line';el.dataset.sourceLine=sourceLine;const n=document.createElement('span');n.className='code-number';n.textContent=String(i+1);const tokens=highlightPseudocode(text);const statement=document.createElement('span');statement.className='code-text';statement.append(...tokens);el.append(n,statement);return el}));$('timeline').max=steps.length-1;document.querySelectorAll('#algos button').forEach(b=>b.classList.toggle('selected',b.dataset.algo===type));updateCategoryUI();render();pause()}
  function tick(){if(position<steps.length-1){position++;render()}if(position===steps.length-1){pause();return}timer=setTimeout(tick,650/Number($('speed').value))}
  function play(){if(timer){pause();return}if(position===steps.length-1)position=0;setPlayIcon('pause');$('state').textContent='Đang chạy';timer=setTimeout(tick,650/Number($('speed').value));render()}
  function move(delta){pause();position=Math.max(0,Math.min(steps.length-1,position+delta));render();pause()}
  const groups={sorting:[initialAlgorithm],searching:['linear','binary','bst']};
  function buildMenu(){
   $('algos').replaceChildren(...groups[category].map(key=>{const b=document.createElement('button');b.textContent=algorithms[key].name;b.dataset.algo=key;b.onclick=()=>{type=key;lastTypes[category]=key;setup()};return b}));
   $('algos').setAttribute('aria-label',category==='sorting'?'Chọn thuật toán sắp xếp':'Chọn thuật toán tìm kiếm');
  }
  function updateCategoryUI(){
   const searching=category==='searching';
   $('search-controls').hidden=!searching;
   $('legend-neutral').textContent=searching?'Chưa xét':'Chưa xử lý';$('legend-pivot').textContent=searching?'Vị trí giữa':'Mốc / ghi';$('legend-done').textContent=searching?'Tìm thấy':'Đã sắp xếp';
   let smallerLegend=$('legend-smaller');
   if(!smallerLegend){smallerLegend=document.createElement('span');smallerLegend.id='legend-smaller';const swatch=document.createElement('i');swatch.className='smaller';smallerLegend.append(swatch,document.createTextNode('Phần bé hơn'));document.querySelector('.legend').insertBefore(smallerLegend,$('legend-done').parentElement);}
   smallerLegend.hidden=type!=='quickDivide';
   document.querySelector('.legend .active').parentElement.lastChild.textContent='Đang xét';
   if(type==='quickDivide'){$('legend-pivot').textContent='Phần lớn hơn';}
   if(type==='lomutoPartition')$('legend-done').textContent='Nhỏ hơn pivot';
   if(usesIndexedTree(type))$('legend-pivot').textContent='Con đã chọn';
   $('legend-pivot').parentElement.hidden=type==='heapPushdown';
   $('legend-done').parentElement.hidden=type==='pushup'||type==='pushdown';
   $('property-label').textContent=searching?'THỨ TỰ MẢNG':'ỔN ĐỊNH';
   document.querySelectorAll('[data-category]').forEach(b=>{const selected=b.dataset.category===category;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',selected)});
   document.querySelectorAll('#algos button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.algo===type));
  }
  document.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{category=b.dataset.category;type=lastTypes[category];buildMenu();setup()});
  $('play').onclick=play;$('next').onclick=()=>move(1);$('prev').onclick=()=>move(-1);$('reset').onclick=()=>{pause();position=0;render();pause()};$('timeline').oninput=()=>{pause();position=Number($('timeline').value);render();pause()};$('speed').oninput=()=>{$('speed-value').textContent=$('speed').value+'×'};
  function applyMergeRanges() {
    const ranges = $('array').value.split('|').map(part => {
      const text = part.trim();
      return text ? text.split(/[\s,]+/).map(Number) : [];
    });
    if (ranges.length !== 2 || ranges.some(range =>
      !range.length || range.length > 10 || range.some((value, i) =>
        !Number.isFinite(value) || (i > 0 && value < range[i - 1])))) {
      $('error').textContent = document.documentElement.lang === 'en'
        ? 'Enter two sorted ranges of 1–10 numbers, separated by |.'
        : 'Nhập hai đoạn tăng dần, mỗi đoạn 1–10 số, ngăn cách bằng dấu |.';
      return;
    }
    input = ranges.flat();
    leftCount = ranges[0].length;
    $('array-count').value = input.length;
    $('error').textContent = '';
    setup();
  }
  $('apply').onclick=()=>{if(mergeRanges){applyMergeRanges();return;}const raw=$('array').value.trim(),tokens=raw.split(/[\s,;]+/);if(!raw||tokens.length<2||tokens.length>40||tokens.some(x=>!/^\d+$/.test(x)||Number(x)<1||Number(x)>999)){$('error').textContent='Nhập 2–40 số nguyên từ 1 đến 999, cách nhau bằng dấu phẩy hoặc khoảng trắng.';return}if(category==='searching'&&!readTarget())return;input=tokens.map(Number);$('error').textContent='';setup()};
  $('random-array').onclick=()=>{
   const raw=$('array-count').value.trim(),count=Number(raw);
   if (mergeRanges) {
    if (!Number.isInteger(count) || count < 2 || count > 20) {
      $('error').textContent = document.documentElement.lang === 'en'
        ? 'Size must be an integer from 2 to 20.'
        : 'Số lượng phải là số nguyên từ 2 đến 20.';
      $('array-count').focus();
      return;
    }
    const sortedRange = length => Array.from({length}, () => Math.floor(Math.random() * 99) + 1)
      .sort((a, b) => a - b).join(', ');
    const split = Math.ceil(count / 2);
    $('array').value = sortedRange(split) + ' | ' + sortedRange(count - split);
    applyMergeRanges();
    return;
   }
   if(!/^\d+$/.test(raw)||count<2||count>40){$('error').textContent='Số lượng phải là số nguyên từ 2 đến 40.';$('array-count').focus();return}
   if(category==='searching'&&!readTarget())return;
   input=Array.from({length:count},()=>Math.floor(Math.random()*99)+1);
   $('array').value=input.join(', ');$('error').textContent='';setup();
  };
  document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{let a=Array.from({length:12},()=>Math.floor(Math.random()*90)+10);if(b.dataset.preset==='ascending')a.sort((x,y)=>x-y);if(b.dataset.preset==='descending')a.sort((x,y)=>y-x);if(b.dataset.preset==='duplicates')a=a.map(x=>[20,40,60,80][x%4]);if(category==='searching'&&!readTarget())return;input=a;$('array').value=a.join(', ');$('error').textContent='';setup()});
  function readTarget(){const raw=$('target').value;if(!/^\d+$/.test(raw)||Number(raw)<1||Number(raw)>999){$('error').textContent='Giá trị cần tìm phải là số nguyên từ 1 đến 999.';return false}target=Number(raw);return true}
  $('target').onchange=()=>{if(readTarget()){$('error').textContent='';setup()}};
  function changeSpeed(delta){
   const slider=$('speed');
   slider.value=String(Math.min(Number(slider.max),Math.max(Number(slider.min),Number(slider.value)+delta*Number(slider.step))));
   slider.dispatchEvent(new Event('input',{bubbles:true}));
  }
  document.addEventListener('keydown',e=>{
   const editable=e.target.matches('input,textarea,select')||e.target.isContentEditable;
   const key=e.key.toLowerCase();
   if(editable&&['arrowleft','arrowright','e','v','p','c'].includes(key))return;
   if(key==='c'){
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    e.preventDefault();
    if(!e.repeat)$('pseudocodeToggle').click();
    return;
   }
   // Delegate shortcuts to the same handler used outside this iframe.
   if(window.parent!==window){
    try{if(window.parent.handlePresentationKey){window.parent.handlePresentationKey(e);return;}}catch{}
    if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.isComposing&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageUp','PageDown','Home','End','-','=',' ','n','o','f','l','p','c','e','v','Escape'].includes(e.key.length===1?e.key.toLowerCase():e.key)){
     e.preventDefault();e.stopImmediatePropagation();
     window.parent.postMessage({type:'presentation-key',key:e.key,code:e.code,shiftKey:e.shiftKey,repeat:e.repeat},'*');
     return;
    }
   }
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.key==='-'||e.key==='='){e.preventDefault();e.stopImmediatePropagation();changeSpeed(e.key==='='?1:-1);return;}
   if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&window.parent!==window){
    e.preventDefault();e.stopImmediatePropagation();
    const delta=e.key==='ArrowRight'?1:-1;
    // Cùng nguồn: dùng trực tiếp nút chuyển slide để không phụ thuộc cầu nối message.
    try{
     const button=window.parent.document.getElementById(delta===1?'nextBtn':'prevBtn');
     if(button){button.click();return}
    }catch{}
    window.parent.postMessage({type:'selection-slide',delta},location.protocol==='file:'||location.origin==='null'?'*':location.origin);
    return;
   }
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopImmediatePropagation();move(e.key==='ArrowDown'?1:-1);return}
   if(e.target.matches('textarea,select,input:not([type=range])')||e.target.isContentEditable)return;
   if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();play()}
  },true);buildMenu();setup();

  function renderBST(s){
   $('bst-view').hidden=type!=='bst';if(type!=='bst')return;
   const svg=$('bst-tree'),ns='http://www.w3.org/2000/svg',nodes=s.tree,points=[];let rank=0,maxDepth=0;
   function layout(i,depth){if(i===null)return;layout(nodes[i].left,depth+1);points[i]={x:42+rank++*64,y:38+depth*78};maxDepth=Math.max(maxDepth,depth);layout(nodes[i].right,depth+1)}
   layout(0,0);const width=Math.max(600,nodes.length*64+20),height=(maxDepth+1)*78+30;
   svg.replaceChildren();svg.setAttribute('viewBox',`0 0 ${width} ${height}`);svg.style.minWidth='0';svg.style.width='100%';svg.style.height='auto';svg.style.aspectRatio=width+' / '+height;svg.setAttribute('preserveAspectRatio','xMidYMid meet');
   function add(tag,attrs,text,parent=svg){const el=document.createElementNS(ns,tag);for(const [key,value]of Object.entries(attrs))el.setAttribute(key,value);if(text!==undefined)el.textContent=text;parent.append(el);return el}
   nodes.forEach((node,i)=>{for(const side of ['left','right']){const child=node[side];if(child===null)continue;const followed=s.path.includes(i)&&s.path.includes(child);add('line',{x1:points[i].x,y1:points[i].y,x2:points[child].x,y2:points[child].y,class:'heap-edge'+(followed?' highlighted':'')})}});
   nodes.forEach((node,i)=>{const p=points[i],state=s.done.includes(i)?' found':s.active.includes(i)?' active':s.path.includes(i)?' visited':'';const group=add('g',{class:'heap-node'+state,'aria-label':`A[${i}] = ${node.value}`});add('title',{},`A[${i}] = ${node.value}`,group);add('circle',{cx:p.x,cy:p.y,r:22},undefined,group);add('text',{x:p.x,y:p.y+5,'text-anchor':'middle',class:'heap-value'},node.value,group);add('text',{x:p.x,y:p.y+36,'text-anchor':'middle',class:'heap-index'},i,group)});
   $('bst-size').textContent=`${nodes.length} nút · ${maxDepth+1} tầng`;
   $('bst-path').textContent='Đường đi: '+(s.path.length?s.path.map(i=>`${nodes[i].value} [${i}]`).join(' → '):'Chưa bắt đầu');
  }

  function setPlayIcon(state){
   const button=$('play'),labels={play:'Chạy mô phỏng',pause:'Tạm dừng',replay:'Chạy lại'};
   const paths={play:'<path d="m8 5 11 7-11 7Z"/>',pause:'<path d="M9 5v14M15 5v14"/>',replay:'<path d="M3 10a9 9 0 1 1 2.6 8.4M3 4v6h6"/>'};
   button.querySelector('svg').innerHTML=paths[state];
   button.setAttribute('aria-label',labels[state]);button.title=labels[state];
  }

  // Stop playback when the containing presentation leaves this slide.
  window.addEventListener('message', event => {
    if (event.source === window.parent && event.data?.type === 'selection-pause') pause();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  if (mergeRanges) {
    document.addEventListener('presentationlanguagechange', () => renderMergeRanges(steps[position]));
  }

  const pseudocodeToggle = document.getElementById('pseudocodeToggle');
  const pseudocode = document.getElementById('code');
  pseudocode.classList.add('pseudocode', 'sort-pseudocode');
  pseudocode.lang = 'en';
  pseudocode.translate = false;
  fitSortPseudocode(pseudocode, pseudocode.closest('.panel'), controls);
  pseudocodeToggle.addEventListener('click', () => {
    pseudocode.hidden = !pseudocode.hidden;
    pseudocodeToggle.setAttribute('aria-expanded', String(!pseudocode.hidden));
    keepSortCodeLineVisible(pseudocode);
  });

  // Mở sẵn mã giả khi slide yêu cầu.
  if (new URLSearchParams(location.search).get('pseudocode') === 'open') {
    pseudocode.hidden = false;
    pseudocodeToggle.setAttribute('aria-expanded', 'true');
  }

  exposeRemoteSimulation({
   timeline, code:pseudocode, isPlaying:()=>timer!==null,
   seek:next=>move(next-position), toggleCode:()=>pseudocodeToggle.click(),
   setPlaying:playing=>setPlayIcon(playing?'pause':position===steps.length-1?'replay':'play')
  });

  window.addEventListener('message', event => {
   const localFile=location.protocol==='file:'&&['null','file://'].includes(event.origin);
   if(event.source!==window.parent||(event.origin!==location.origin&&!localFile))return;
   if(event.data?.type==='selection-pseudocode')pseudocodeToggle.click();
   if(event.data?.type==='selection-play')play();
   if(event.data?.type==='selection-speed'&&[1,-1].includes(event.data.delta))changeSpeed(event.data.delta);
   if(event.data?.type==='selection-step'&&[1,-1].includes(event.data.delta))move(event.data.delta);
  });
}

const simulationAlgorithm = new URLSearchParams(location.search).get('algorithm');
if (['Preorder', 'Inorder', 'Postorder', 'Search', 'Insert', 'Delete'].includes(simulationAlgorithm)) {
  initTreeSimulation(simulationAlgorithm, prepareSimulationLayout(true, true));
} else {
  initSelectionSimulation();
  initSimulationLanguage();
}
