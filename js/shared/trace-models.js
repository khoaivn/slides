'use strict';

// Build snapshots of the examples. Learner input is data, never executable code.
function traceModel(source, deck, variant) {
  const lines = source.split('\n');
  const model = {language: /std::|int &x/.test(source) ? 'C++' : 'C'};
  const configure = (initial, hint, run) => {
    model.initial = initial;
    model.hint = hint;
    model.run = input => {
      const steps = [];
      function step(line, vars = [], options = {}) {
        steps.push({
          line, vars, output: options.output ?? '', stack: [...(options.stack || [])],
          offset:options.offset || 0, array: [...(options.array || [])], focus:options.focus, write:options.write
        });
      }
      if (run(input, step) === false || !steps.length) return null;
      return steps;
    };
  };
  function integer(value, min, max, run) {
    configure(value, [`Integer from ${min} to ${max}`, `Số nguyên từ ${min} đến ${max}`], (raw, step) => {
      const n = Number(raw);
      if (!/^-?\d+$/.test(raw) || n < min || n > max) return false;
      return run(n, step);
    });
  }
  function sequence(initial, run, sorted = false) {
    model.array = true;
    model.sorted = sorted;
    const hint = sorted ? ['1–9 sorted integers','1–9 số nguyên tăng dần'] : ['1–9 integers','1–9 số nguyên'];
    configure(initial, hint, (raw, step) => {
      const a = raw.split(/[,\s]+/);
      if (a.length > 9 || a.some(v => !/^-?\d{1,3}$/.test(v))) return false;
      const values = a.map(Number);
      if (sorted && values.some((v, i) => i && v < values[i - 1])) return false;
      run(values, step);
    });
  }
  function example(...rows) {
    configure(null, null, (_, step) => {
      for (const [line, vars, output, stack] of rows) step(line, vars, {output, stack});
    });
  }
  const helpers = {source, deck, lines, variant, model, configure, integer, sequence, example};
  if (deck.startsWith('ltc-')) programmingTrace(helpers);
  else algorithmTrace(helpers);
  return model;
}
