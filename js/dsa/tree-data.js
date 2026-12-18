'use strict';

const treeExamples = {
  binary: [2,7,5,2,6,null,9,null,null,5,11,null,null,4],
  bst: [34,17,66,null,25,50,71,null,null,null,null,null,null,68,94],
  deletion: [34,17,66,null,25,50,71,null,null,null,null,45,56,68,94]
};
treeExamples.deletion[28] = 70;

// Move each child of 6 outward by one gap, tripling the gap between circles.
function spaceBinaryLeaves(points, radius) {
  const gap = points[10][0] - points[9][0] - 2 * radius;
  points[9][0] -= gap;
  points[10][0] += gap;
}

// Array positions identify nodes even when values repeat.
function treeDiagram(values, path = [], wide = false) {
  const canvasWidth = wide ? 840 : 560;
  const depth = values.length > 15 ? 4 : 3;
  const spacing = wide ? 360 / depth : 116;
  const height = wide ? 444 : depth === 4 ? 550 : 440;
  const points = values.map((value, i) => {
    const level = Math.floor(Math.log2(i + 1));
    const width = canvasWidth / 2 ** level;
    return [(i + 1.5 - 2 ** level) * width, 42 + level * spacing];
  });
  if (values === treeExamples.binary) spaceBinaryLeaves(points, 29);
  let edges = '', nodes = '';
  values.forEach((value, i) => {
    if (value == null) return;
    const [x, y] = points[i];
    if (i) {
      const [a, b] = points[Math.floor((i - 1) / 2)];
      edges += `<line x1="${a}" y1="${b}" x2="${x}" y2="${y}"/>`;
    }
    nodes += `<g data-index="${i}" class="${path.includes(i) ? 'visited' : ''}"><circle cx="${x}" cy="${y}" r="29"/><text x="${x}" y="${y + 8}">${value}</text></g>`;
  });
  return `<svg viewBox="0 0 ${canvasWidth} ${height}">${edges}${nodes}</svg>`;
}
