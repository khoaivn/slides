'use strict';

// Shared limits for the slide and its embedded simulation, in CSS pixels.
const sortCodeMaxRise = 72;
const linkedCodeMaxRise = 104;

let nodeValueMetrics;

function centerNodeValue(label, maxWidth = Infinity) {
  nodeValueMetrics ??= document.createElement('canvas').getContext('2d');
  nodeValueMetrics.textAlign = 'center';
  const style = getComputedStyle(label);
  nodeValueMetrics.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const metrics = nodeValueMetrics.measureText(label.textContent);
  const scale = metrics.width > maxWidth ? maxWidth / metrics.width : 1;
  if (scale < 1) {
    label.setAttribute('textLength', maxWidth);
    label.setAttribute('lengthAdjust', 'spacingAndGlyphs');
  }
  label.style.dominantBaseline = 'alphabetic';
  label.setAttribute('dx', scale * (metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) / 2);
  label.setAttribute('dy', (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2);
}
