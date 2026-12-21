'use strict';

// Both languages share the same slide tree, examples and reveal order.
const lesson = document.querySelector('#deck');
function element(tag, text, vi) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (vi) node.dataset.vi = vi;
  return node;
}

function section(en, vi, cover = false) {
  const slide = element('section');
  slide.className = 'slide';
  slide.dataset.title = en;
  slide.dataset.viTitle = vi;
  slide.dataset.time = '—';
  slide.append(element(cover ? 'h1' : 'h2', en, vi));
  const body = element('div');
  body.className = 'lesson-body dsa-prose';
  if (cover) {
    const author = element('p', 'dung.phamtrung@phenikaa-uni.edu.vn');
    author.className = 'authors';
    if (en.length > 21 || vi.length > 21) slide.classList.add('long-cover');
    slide.append(author);
  } else slide.append(body);
  const notes = element('aside');
  notes.className = 'speaker-notes';
  slide.append(notes);
  lesson.append(slide);
  return body;
}

function code(source) {
  const pre = element('pre');
  pre.className = 'pseudocode';
  pre.append(element('code', source));
  return pre;
}

function table(rows, centered = false) {
  const grid = element('table');
  if (centered) grid.className = 'node-fields';
  rows.forEach((cells, i) => {
    const row = grid.insertRow();
    for (const cell of cells) {
      row.append(element(i ? 'td' : 'th', ...[cell].flat()));
    }
  });
  return grid;
}

function page(en, vi, ...parts) {
  const body = section(en, vi);
  for (const part of parts) {
    const block = Array.isArray(part) ? element('p', ...part) : part;
    if (body.childElementCount) block.classList.add('intro-reveal');
    body.append(block);
  }
  return body;
}

function formula(tex) {
  const line = element('div');
  line.className = 'dsa-formula';
  const math = element('span');
  math.dataset.tex = tex;
  line.append(math);
  return line;
}

section(lesson.getAttribute('aria-label'), lesson.dataset.viLabel, true);

// The prompt is visible first. Inputs, expected results and hints are separate steps.
let exerciseNumber = 0;
function exercise(en, vi, input, output, hint) {
  exerciseNumber++;
  const body = page('Exercise ' + exerciseNumber, 'Bài tập ' + exerciseNumber, [en, vi]);
  body.classList.add('exercise');
  if (input != null) {
    const examples = element('div');
    examples.className = 'dsa-columns';
    for (const [title, label, sample] of [['Input','Đầu vào',input], ['Output','Đầu ra',output]]) {
      const block = element('div');
      block.className = 'intro-reveal';
      block.append(element('h3', title, label), element('samp', sample));
      examples.append(block);
    }
    body.append(examples);
  }
  if (hint) {
    const note = element('p', ...hint);
    note.className = 'intro-reveal';
    body.append(note);
  }
  return body;
}
