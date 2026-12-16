'use strict';

// The same instruction tree supplies both the displayed code and the trace.
const linkedListPrograms = (() => {
  const programs = {};
  const op = (text, run) => ({text, run});
  const branch = (text, test, body) => ({text, test, body});
  const loop = (text, test, body) => ({text, test, body, loop: true});
  const finish = (text, run = () => {}) => op(text, state => {
    run(state);
    state.finished = true;
  });
  const start = text => op(text, () => {});
  const show = (text, field) => op(text, s => { s.fields.push(field); });
  const add = (name, kind, instructions, options = {}) => {
    const lines = [];
    function number(block, depth = 0) {
      return block.map(instruction => {
        const line = lines.push('  '.repeat(depth) + instruction.text) - 1;
        const body = instruction.body && number(instruction.body, depth + 1);
        const repeatUntil = instruction.repeatUntil && number([instruction.repeatUntil], depth)[0];
        return {...instruction, line, body, repeatUntil};
      });
    }
    programs[name] = {kind, ...options, instructions: number(instructions), lines};
  };

  const alloc = op('newNode = allocate(Node)', s => {
    s.fresh = {id: s.nodes.length, data: undefined, next: undefined, prev: undefined};
    s.nodes.push(s.fresh);
  });
  const create = op('newNode = createNode(val)', s => {
    s.fresh = {id: s.nodes.length, data: s.val, next: null, prev: null};
    s.nodes.push(s.fresh);
  });
  const tmpHead = op('tmp = head', s => { s.tmp = s.head; });
  const advance = op('tmp = tmp->next', s => { s.tmp = s.tmp.next; });
  const setHead = op('head = newNode', s => { s.head = s.fresh; });
  const linkNext = op('newNode->next = head', s => { s.fresh.next = s.head; });
  const empty = finish('return EMPTY');
  const missing = finish('return NOT_FOUND');
  const noNext = finish('return NO_SUCCESSOR');
  const inspectFlag = circular => loop(
    `while tmp->next != ${circular ? 'head' : 'NULL'} and tmp->data != flag`,
    s => s.tmp.next !== (circular ? s.head : null) && s.tmp.data !== s.flag,
    [advance]
  );
  const tail = circular => loop(
    `while tmp->next != ${circular ? 'head' : 'NULL'}`,
    s => s.tmp.next !== (circular ? s.head : null),
    [advance]
  );
  const penultimate = circular => loop(
    `while tmp->next->next != ${circular ? 'head' : 'NULL'}`,
    s => s.tmp.next.next !== (circular ? s.head : null),
    [advance]
  );
  const after = [
    op('newNode->next = tmp->next', s => { s.fresh.next = s.tmp.next; }),
    op('tmp->next = newNode', s => { s.tmp.next = s.fresh; })
  ];
  const skipNext = op('tmp->next = tmp->next->next', s => { s.tmp.next = s.tmp.next.next; });
  const clearHead = finish('head = NULL', s => { s.head = null; });
  const advanceHead = op('head = head->next', s => { s.head = s.head.next; });

  for (const kind of ['single', 'double']) {
    const double = kind === 'double';
    add(kind + '-define', kind, [
      start('typedef struct Node {'),
      show('  int data;', 'data'),
      show('  struct Node *next;', 'next'),
      ...(double ? [show('  struct Node *prev;', 'prev')] : []),
      start('} Node;')
    ], {standalone: true, definition: true});
    add(kind + '-create', kind, [
      start('Node *createNode(int val)'),
      alloc,
      op('newNode->data = val', s => { s.fresh.data = s.val; }),
      op('newNode->next = NULL', s => { s.fresh.next = null; }),
      ...(double ? [op('newNode->prev = NULL', s => { s.fresh.prev = null; })] : []),
      finish('return newNode')
    ], {standalone: true, value: true});
  }

  add('single-print', 'single', [
    start('void printList(Node *head)'),
    op('tmp = head', s => { s.tmp = s.head; }),
    loop('while tmp != NULL', s => s.tmp !== null, [
      op('printf("%d -> ", tmp->data)', s => { s.output.push(s.tmp.data); }),
      op('tmp = tmp->next', advance.run)
    ]),
    op('printf("NULL\\n")', s => { s.output.push('NULL'); })
  ], {output: true});
  add('single-find', 'single', [
    start('find(head, val)'),
    tmpHead,
    op('index = 1', s => { s.index = 1; }),
    loop('while tmp != NULL and tmp->data != val', s => s.tmp && s.tmp.data !== s.val, [
      advance,
      op('index++', s => { s.index++; })
    ]),
    branch('if tmp == NULL', s => !s.tmp, [finish('return -1')]),
    finish('return index')
  ], {value: true, defaultValue: 3});

  add('single-head-address', 'single', [
    start('void addAtHead(Node **head, int val)'),
    create,
    op('newNode->next = *head', linkNext.run),
    op('*head = newNode', setHead.run)
  ], {value: true});
  add('single-head-return', 'single', [
    start('Node *addAtHead(Node *head, int val)'),
    create, linkNext, setHead,
    finish('return head')
  ], {value: true});

  for (const kind of ['single', 'circular', 'double']) {
    const circular = kind === 'circular';
    const double = kind === 'double';
    const selfLink = op('newNode->next = newNode', s => { s.fresh.next = s.fresh; });
    const newPrev = op('newNode->prev = tmp', s => { s.fresh.prev = s.tmp; });
    const tailLink = op('tmp->next = newNode', s => { s.tmp.next = s.fresh; });

    if (circular) {
      add('circular-head', kind, [
        start('addAtHead(head, val)'), create,
        branch('if head == NULL', s => !s.head, [setHead, selfLink, finish('return head')]),
        tmpHead, tail(true), linkNext, setHead, tailLink
      ], {value: true});
    } else if (double) {
      add('double-head', kind, [
        start('addAtHead(head, val)'), create,
        branch('if head == NULL', s => !s.head, [finish('head = newNode', setHead.run)]),
        linkNext,
        op('head->prev = newNode', s => { s.head.prev = s.fresh; }),
        setHead
      ], {value: true});
    }

    add(kind + '-tail', kind, [
      start('addAtTail(head, val)'), create,
      branch('if head == NULL', s => !s.head, [
        ...(circular ? [setHead, selfLink, finish('return head')] : [finish('head = newNode', setHead.run)])
      ]),
      tmpHead, tail(circular),
      ...(circular ? [linkNext] : []), tailLink,
      ...(double ? [newPrev] : [])
    ], {value: true});

    if (!double) {
      const body = kind === 'single' ? 'addAtAnywhere' : 'addAfterNode';
      add(kind + '-after', kind, [
        start(`${body}(head, flag, val)`), create,
        branch('if head == NULL', s => !s.head, [circular ? missing : empty]),
        tmpHead, inspectFlag(circular),
        branch('if tmp->data == flag', s => s.tmp.data === s.flag, [...after, finish('return head')]),
        missing
      ], {value: true, flag: true});
    }

    const removeHead = [
      start('deleteAtHead(head)'),
      branch('if head == NULL', s => !s.head, [empty])
    ];
    if (circular || double) removeHead.push(
      branch(`if head->next == ${circular ? 'head' : 'NULL'}`,
        s => s.head.next === (circular ? s.head : null), [clearHead])
    );
    if (circular) removeHead.push(tmpHead, tail(true),
      op('tmp->next = head->next', s => { s.tmp.next = s.head.next; }));
    removeHead.push(advanceHead);
    if (double) removeHead.push(op('head->prev = NULL', s => { s.head.prev = null; }));
    add(kind + '-delete-head', kind, removeHead);

    add(kind + '-delete-tail', kind, [
      start('deleteAtTail(head)'),
      branch('if head == NULL', s => !s.head, [empty]),
      branch(`if head->next == ${circular ? 'head' : 'NULL'}`,
        s => s.head.next === (circular ? s.head : null), [clearHead]),
      tmpHead, penultimate(circular),
      op(`tmp->next = ${circular ? 'head' : 'NULL'}`, s => { s.tmp.next = circular ? s.head : null; })
    ]);

    const removeAfter = [
      start('deleteAfterNode(head, flag)'),
      branch('if head == NULL', s => !s.head, [empty]),
      tmpHead, inspectFlag(circular)
    ];
    if (circular) {
      removeAfter.push(
        branch('if tmp->next == head and tmp->data == flag', s => s.tmp.next === s.head && s.tmp.data === s.flag, [
          branch('if tmp->next == tmp', s => s.tmp.next === s.tmp, [clearHead]),
          advanceHead,
          finish('tmp->next = tmp->next->next', skipNext.run)
        ]),
        branch('else if tmp->next != head and tmp->data == flag', s => s.tmp.next !== s.head && s.tmp.data === s.flag, [
          finish('tmp->next = tmp->next->next', skipNext.run)
        ]),
        branch('else if tmp->next == head and tmp->data != flag', s => s.tmp.next === s.head && s.tmp.data !== s.flag, [missing])
      );
    } else if (double) {
      removeAfter.push(
        branch('if tmp->next == NULL and tmp->data == flag', s => !s.tmp.next && s.tmp.data === s.flag, [noNext]),
        branch('else if tmp->next != NULL and tmp->data == flag', s => s.tmp.next && s.tmp.data === s.flag, [
          branch('if tmp->next->next == NULL', s => !s.tmp.next.next, [
            finish('tmp->next = NULL', s => { s.tmp.next = null; })
          ]),
          skipNext,
          finish('tmp->next->prev = tmp', s => { s.tmp.next.prev = s.tmp; })
        ]),
        missing
      );
    } else {
      removeAfter.push(
        branch('if tmp->next == NULL or tmp->data != flag', s => !s.tmp.next || s.tmp.data !== s.flag, [noNext]),
        skipNext
      );
    }
    add(kind + '-delete-after', kind, removeAfter, {flag: true});
  }

  add('single-after-full', 'single', [
    start('addAtAnywhere(head, flag, val)'), create,
    branch('if head == NULL', s => !s.head, [empty]),
    tmpHead, inspectFlag(false),
    branch('if tmp->next == NULL and tmp->data == flag', s => !s.tmp.next && s.tmp.data === s.flag,
      [...after, finish('return head')]),
    branch('if tmp->next != NULL and tmp->data == flag', s => s.tmp.next && s.tmp.data === s.flag,
      [...after, finish('return head')]),
    branch('else if tmp->next == NULL and tmp->data != flag', s => !s.tmp.next && s.tmp.data !== s.flag, [missing])
  ], {value: true, flag: true});

  add('single-delete-after-full', 'single', [
    start('deleteAfterNode(head, flag)'),
    branch('if head == NULL', s => !s.head, [empty]),
    tmpHead, inspectFlag(false),
    branch('if tmp->next == NULL and tmp->data == flag', s => !s.tmp.next && s.tmp.data === s.flag, [noNext]),
    branch('if tmp->next != NULL and tmp->data == flag', s => s.tmp.next && s.tmp.data === s.flag,
      [skipNext, finish('return head')]),
    branch('else if tmp->next == NULL and tmp->data != flag', s => !s.tmp.next && s.tmp.data !== s.flag, [noNext])
  ], {flag: true});

  const visit = op('visit(tmp->data)', s => { s.output.push(s.tmp.data); });
  const repeatVisit = {
    text: 'do',
    body: [visit, advance],
    repeatUntil: branch('while tmp != head', s => s.tmp !== s.head, [])
  };
  add('circular-print', 'circular', [
    start('printList(head)'),
    branch('if head != NULL', s => s.head, [tmpHead, repeatVisit])
  ], {output: true});

  add('double-after', 'double', [
    start('addAfterNode(head, flag, val)'), create,
    branch('if head == NULL', s => !s.head, [empty]),
    tmpHead, inspectFlag(false),
    branch('if tmp->next == NULL and tmp->data == flag', s => !s.tmp.next && s.tmp.data === s.flag, [
      finish('addAtTail(head, newNode)', s => { s.tmp.next = s.fresh; s.fresh.prev = s.tmp; })
    ]),
    branch('else if tmp->next != NULL and tmp->data == flag', s => s.tmp.next && s.tmp.data === s.flag, [
      after[0],
      op('newNode->prev = tmp', s => { s.fresh.prev = s.tmp; }),
      after[1],
      finish('newNode->next->prev = newNode', s => { s.fresh.next.prev = s.fresh; })
    ]),
    branch('else if tmp->next == NULL and tmp->data != flag', s => !s.tmp.next && s.tmp.data !== s.flag, [missing])
  ], {flag: true, value: true});

  add('double-before', 'double', [
    start('addBeforeNode(head, flag, val)'), create,
    branch('if head == NULL', s => !s.head, [empty]),
    tmpHead, inspectFlag(false),
    branch('if tmp == head and tmp->data == flag', s => s.tmp === s.head && s.tmp.data === s.flag, [
      finish('head = addAtHead(head, newNode)', s => {
        s.fresh.next = s.head;
        s.head.prev = s.fresh;
        s.head = s.fresh;
      })
    ]),
    branch('else if tmp != head and tmp->data == flag', s => s.tmp !== s.head && s.tmp.data === s.flag, [
      op('newNode->next = tmp', s => { s.fresh.next = s.tmp; }),
      op('newNode->prev = tmp->prev', s => { s.fresh.prev = s.tmp.prev; }),
      op('tmp->prev = newNode', s => { s.tmp.prev = s.fresh; }),
      finish('newNode->prev->next = newNode', s => { s.fresh.prev.next = s.fresh; })
    ]),
    missing
  ], {flag: true, value: true});

  return programs;
})();

function traceLinkedList(program, values, val, flag) {
  const nodes = values.map((data, id) => ({id, data, next: null, prev: null}));
  nodes.forEach((node, id) => {
    node.next = nodes[id + 1] ?? (program.kind === 'circular' ? nodes[0] : null);
    if (program.kind === 'double') node.prev = nodes[id - 1] ?? null;
  });
  const state = {nodes, head: nodes[0] ?? null, val, flag, fields: [], output: []};
  const idOf = node => node === undefined ? undefined : node === null ? null : node.id;
  const steps = [];
  function record(line = -1) {
    steps.push({
      line, head: idOf(state.head), tmp: idOf(state.tmp), fresh: idOf(state.fresh),
      nodes: nodes.map(node => ({...node, next: idOf(node.next), prev: idOf(node.prev)})),
      flag, fields: [...state.fields], output: [...state.output]
    });
  }
  function execute(block) {
    for (const instruction of block) {
      if (instruction.repeatUntil) {
        let again;
        do {
          record(instruction.line);
          execute(instruction.body);
          again = Boolean(instruction.repeatUntil.test(state));
          record(instruction.repeatUntil.line);
        } while (again);
      } else if (instruction.test) {
        let passes;
        do {
          passes = Boolean(instruction.test(state));
          record(instruction.line);
          if (passes) execute(instruction.body);
        } while (instruction.loop && passes && !state.finished);
      } else {
        instruction.run(state);
        record(instruction.line);
      }
      if (state.finished) return;
    }
  }
  record();
  execute(program.instructions);
  return steps;
}
