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
  const empty = finish('return EMPTY', s => { s.result = 'EMPTY'; });
  const missing = finish('return NOT_FOUND', s => { s.result = 'NOT_FOUND'; });
  const noNext = finish('return NO_SUCCESSOR', s => { s.result = 'NO_SUCCESSOR'; });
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
      finish('return newNode', s => { s.result = 'newNode'; })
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
    branch('if tmp == NULL', s => !s.tmp, [finish('return -1', s => { s.result = -1; })]),
    finish('return index', s => { s.result = s.index; })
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
    finish('return head', s => { s.result = 'head'; })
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
        branch('if tmp->data != flag', s => s.tmp.data !== s.flag, [missing]),
        branch('if tmp->next == tmp', s => s.tmp.next === s.tmp, [clearHead]),
        branch('if tmp->next == head', s => s.tmp.next === s.head, [advanceHead]),
        skipNext
      );
    } else {
      removeAfter.push(
        branch('if tmp->next == NULL or tmp->data != flag', s => !s.tmp.next || s.tmp.data !== s.flag, [noNext]),
        skipNext,
        ...(double ? [branch('if tmp->next != NULL', s => s.tmp.next,
          [op('tmp->next->prev = tmp', s => { s.tmp.next.prev = s.tmp; })])] : [])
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
    missing
  ], {value: true, flag: true});

  add('single-delete-after-full', 'single', [
    start('deleteAfterNode(head, flag)'),
    branch('if head == NULL', s => !s.head, [empty]),
    tmpHead, inspectFlag(false),
    branch('if tmp->next == NULL and tmp->data == flag', s => !s.tmp.next && s.tmp.data === s.flag, [noNext]),
    branch('if tmp->next != NULL and tmp->data == flag', s => s.tmp.next && s.tmp.data === s.flag,
      [skipNext, finish('return head')]),
    missing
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
    branch('if tmp->data != flag', s => s.tmp.data !== s.flag, [missing]),
    branch('if tmp->next == NULL', s => !s.tmp.next, [
      finish('addAtTail(head, newNode)', s => { s.tmp.next = s.fresh; s.fresh.prev = s.tmp; })
    ]),
    after[0],
    op('newNode->prev = tmp', s => { s.fresh.prev = s.tmp; }),
    after[1],
    op('newNode->next->prev = newNode', s => { s.fresh.next.prev = s.fresh; })
  ], {flag: true, value: true});

  add('double-before', 'double', [
    start('addBeforeNode(head, flag, val)'), create,
    branch('if head == NULL', s => !s.head, [empty]),
    tmpHead, inspectFlag(false),
    branch('if tmp->data != flag', s => s.tmp.data !== s.flag, [missing]),
    branch('if tmp == head', s => s.tmp === s.head, [
      finish('head = addAtHead(head, newNode)', s => {
        s.fresh.next = s.head;
        s.head.prev = s.fresh;
        s.head = s.fresh;
      })
    ]),
    op('newNode->next = tmp', s => { s.fresh.next = s.tmp; }),
    op('newNode->prev = tmp->prev', s => { s.fresh.prev = s.tmp.prev; }),
    op('tmp->prev = newNode', s => { s.tmp.prev = s.fresh; }),
    op('newNode->prev->next = newNode', s => { s.fresh.prev.next = s.fresh; })
  ], {flag: true, value: true});

  return programs;
})();

// Transcribed from slides 8–43 of the supplied PowerPoint.
const linkedListSourceCode = {
  "single-define": {
    "language": "c",
    "lines": [
      "typedef struct Node {",
      "   int data;",
      "   struct Node* next;",
      "}Node;"
    ],
    "steps": [1, 2, 3, 4]
  },
  "single-create": {
    "language": "c",
    "lines": [
      "Node* createNode(int val) {",
      "    Node* newNode=(Node*)malloc(sizeof(Node));",
      "    newNode->data = val;",
      "    newNode->next = NULL;",
      "    return newNode;",
      "}"
    ],
    "steps": [1, 2, 3, 4, 5]
  },
  "single-print": {
    "language": "c",
    "lines": [
      "void printList(Node* head) {",
      "   Node *tmp = head;",
      "   while (tmp != NULL) {",
      "       printf(\"%d -> \", tmp->data);",
      "       tmp = tmp->next;",
      "   }",
      "   printf(\"NULL\\n\");",
      "}"
    ],
    "steps": [1, 2, 3, 4, 5, 7]
  },
  "single-find": {
    "language": "pseudocode",
    "lines": [
      "find(head, val)",
      "   tmp = head",
      "   index = 1",
      "   while (tmp!=NULL&&tmp->data!=val)",
      "       tmp = tmp->next",
      "       index++",
      "   if (tmp == NULL) return -1",
      "   else return index"
    ],
    "steps": [1, 2, 3, 4, 5, 6, 7, 7, 8]
  },
  "single-head-address": {
    "language": "c",
    "lines": [
      "void addAtHead(Node **head, int val){",
      "   Node *newNode = createNode(val);",
      "   newNode->next = *head;",
      "   *head = newNode;",
      "}"
    ],
    "steps": [1, 2, 3, 4]
  },
  "single-head-return": {
    "language": "c",
    "lines": [
      "Node* addAtHead(Node *head, int val){",
      "   Node *newNode = createNode(val);",
      "   newNode->next = head;",
      "   head = newNode;",
      "   return head;",
      "}"
    ],
    "steps": [1, 2, 3, 4, 5]
  },
  "single-tail": {
    "language": "pseudocode",
    "lines": [
      "addAtTail(head, val)",
      "   newNode = createNode(val)",
      "   if (head == NULL)",
      "       head = newNode",
      "   else",
      "       tmp = head",
      "       while (tmp->next != NULL)",
      "           tmp = tmp->next",
      "       tmp->next = newNode"
    ],
    "steps": [1, 2, 3, 4, 6, 7, 8, 9]
  },
  "single-after-full": {
    "language": "pseudocode",
    "lines": [
      "addAtAnywhere(head, flag, val)",
      "   newNode = createNode(val)",
      "   if (head == NULL)",
      "       list empty!",
      "   else",
      "       tmp = head",
      "       while (tmp->next != NULL && tmp->data != flag)",
      "           tmp = tmp->next",
      "       if (tmp->next == NULL && tmp->data == flag)",
      "          newNode->next = tmp->next",
      "          tmp->next = newNode",
      "      else if (tmp->next != NULL && tmp->data == flag)",
      "          newNode->next = tmp->next",
      "          tmp->next = newNode",
      "      else if (tmp->next == NULL && tmp->data != flag)",
      "          not found!"
    ],
    "steps": [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 0, 12, 13, 14, 0, 16]
  },
  "single-after": {
    "language": "pseudocode",
    "lines": [
      "addAtAnywhere(head, flag, val)",
      "   newNode = createNode(val)",
      "   if (head == NULL)",
      "       list empty!",
      "   else",
      "       tmp = head",
      "       while (tmp->next != NULL && tmp->data != flag)",
      "           tmp = tmp->next",
      "       if (tmp->data == flag)",
      "          newNode->next = tmp->next",
      "          tmp->next = newNode",
      "      else",
      "          not found!"
    ],
    "steps": [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 0, 13]
  },
  "single-delete-head": {
    "language": "pseudocode",
    "lines": [
      "deleteAtHead(head)",
      "   if(head != NULL)",
      "       head = head->next",
      "   else",
      "       Empty list"
    ],
    "steps": [1, 2, 5, 3]
  },
  "single-delete-tail": {
    "language": "pseudocode",
    "lines": [
      "deleteAtTail(head)",
      "   if (head == NULL)",
      "       Empty list",
      "   else if (head->next == NULL)",
      "       head = NULL",
      "   else",
      "       tmp = head",
      "       while (tmp->next->next != NULL)",
      "           tmp = tmp->next",
      "      tmp->next = NULL"
    ],
    "steps": [1, 2, 3, 4, 5, 7, 8, 9, 10]
  },
  "single-delete-after-full": {
    "language": "pseudocode",
    "lines": [
      "deleteAfterNode(head, flag){",
      " if (head == NULL)",
      "     Empty list",
      " else",
      "     tmp = head",
      "     while (tmp->next != NULL && tmp->data != flag)",
      "         tmp = tmp->next",
      "     if (tmp->next == NULL && tmp->data == flag)",
      "         Cannot delete",
      "    else if (tmp->next != NULL && tmp->data == flag)",
      "        tmp->next = tmp->next->next",
      "    else if (tmp->next == NULL && tmp->data != flag)",
      "        Cannot delete"
    ],
    "steps": [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 0, 13]
  },
  "single-delete-after": {
    "language": "pseudocode",
    "lines": [
      "deleteAfterNode(head, flag){",
      " if (head == NULL)",
      "     Empty list",
      " else",
      "     tmp = head",
      "     while (tmp->next != NULL && tmp->data != flag)",
      "         tmp = tmp->next",
      "     if (tmp->next != NULL)",
      "         tmp->next = tmp->next->next",
      "    else",
      "        Cannot delete"
    ],
    "steps": [1, 2, 3, 5, 6, 7, 8, 11, 9]
  },
  "circular-print": {
    "language": "pseudocode",
    "lines": [
      "printList(head)",
      "   if (head != NULL)",
      "      tmp = head",
      "      do",
      "         visit node",
      "         tmp = tmp->next",
      "      while (tmp != head)"
    ],
    "steps": [1, 2, 3, 4, 5, 6, 7]
  },
  "circular-head": {
    "language": "pseudocode",
    "lines": [
      "addAtHead(head, val)",
      "   new_node = createNode(val)",
      "   if (head == NULL)",
      "       head = new_node",
      "       new_node->next = new_node",
      "   else",
      "       tmp = head",
      "       while (tmp->next != head)",
      "           tmp = tmp->next",
      "      new_node->next = head",
      "      head = new_node",
      "      tmp->next = new_node"
    ],
    "steps": [1, 2, 3, 4, 5, 0, 7, 8, 9, 10, 11, 12]
  },
  "circular-tail": {
    "language": "pseudocode",
    "lines": [
      "addAtTail(head, val)",
      "   new_node = createNode(val)",
      "   if (head == NULL)",
      "      head = new_node",
      "      new_node->next = head",
      "   else",
      "      tmp = head",
      "      while (tmp->next != head)",
      "         tmp = tmp->next",
      "     new_node->next = head",
      "     tmp->next = new_node"
    ],
    "steps": [1, 2, 3, 4, 5, 0, 7, 8, 9, 10, 11]
  },
  "circular-after": {
    "language": "pseudocode",
    "lines": [
      "addAfterNode(head, data_flag, val)",
      "   new_node = createNode(val)",
      "   if (head == NULL)",
      "      Node does not exits!",
      "   else",
      "      tmp = head",
      "      while (tmp->next != head && tmp->data != data_flag)",
      "         tmp = tmp->next",
      "      if (tmp->data == data_flag)",
      "        new_node->next = tmp->next",
      "        tmp->next = new_node",
      "     else",
      "        Node does not exits!"
    ],
    "steps": [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 0, 13]
  },
  "circular-delete-head": {
    "language": "pseudocode",
    "lines": [
      "deleteAtHead(head)",
      "   if (head == NULL)",
      "       List is empty!",
      "   else if (head->next == head)",
      "       head = NULL",
      "   else",
      "       tmp = head",
      "       while (tmp->next != head)",
      "           tmp = tmp->next",
      "      tmp->next = head->next",
      "      head = head->next"
    ],
    "steps": [1, 2, 3, 4, 5, 7, 8, 9, 10, 11]
  },
  "circular-delete-tail": {
    "language": "pseudocode",
    "lines": [
      "deleteAtTail(head){",
      "   if (head == NULL)",
      "       List is empty!",
      "   else if (head->next == head)",
      "       head = NULL",
      "   else",
      "       tmp = head",
      "       while (tmp->next->next != head)",
      "           tmp = tmp->next",
      "      tmp->next = head"
    ],
    "steps": [1, 2, 3, 4, 5, 7, 8, 9, 10]
  },
  "circular-delete-after": {
    "language": "pseudocode",
    "lines": [
      "deleteAfterNode(head, flag)",
      "   if (head == NULL)",
      "       List is empty!",
      "   else",
      "       tmp = head",
      "       while (tmp->next != head && tmp->data != flag)",
      "           tmp = tmp->next",
      "       if (tmp->next == head && tmp->data == flag)",
      "           head = head->next",
      "          tmp->next = tmp->next->next",
      "      else if (tmp->next != head && tmp->data == flag)",
      "          tmp->next = tmp->next->next",
      "      else if (tmp->next == head && tmp->data != flag)",
      "          Node does not exits!"
    ],
    "steps": [1, 2, 3, 5, 6, 7, 13, 14, 0, 9, 8, 9, 12]
  },
  "double-define": {
    "language": "c",
    "lines": [
      "typedef struct Node {",
      "   int data;",
      "   struct Node* next;",
      "   struct Node* prev;",
      "}Node;"
    ],
    "steps": [1, 2, 3, 4, 5]
  },
  "double-create": {
    "language": "c",
    "lines": [
      "Node* createNode(int val) {",
      "   Node* newNode = (Node*)malloc(sizeof(Node));",
      "   newNode->data = val;",
      "   newNode->next = NULL;",
      "   newNode->prev = NULL;",
      "   return newNode;",
      "}"
    ],
    "steps": [1, 2, 3, 4, 5, 6]
  },
  "double-head": {
    "language": "pseudocode",
    "lines": [
      "addAtHead(head, val)",
      "   new_node = createNode(val)",
      "   if (head == NULL)",
      "      head = new_node",
      "   else",
      "      new_node->next = head",
      "      head->prev = new_node",
      "      head = new_node"
    ],
    "steps": [1, 2, 3, 4, 6, 7, 8]
  },
  "double-tail": {
    "language": "pseudocode",
    "lines": [
      "addAtTail(head, val)",
      "   newNode = createNode(val)",
      "   if (head == NULL)",
      "       head = newNode",
      "   else",
      "       tmp = head",
      "       while (tmp->next != NULL)",
      "           tmp = tmp->next",
      "       tmp->next = newNode",
      "      newNode->prev = tmp"
    ],
    "steps": [1, 2, 3, 4, 6, 7, 8, 9, 10]
  },
  "double-after": {
    "language": "pseudocode",
    "lines": [
      "addAfterNode(head, flag, val)",
      "   newNode = createNode(val)",
      "   if (head == NULL)",
      "  can’t add",
      "   else",
      "      tmp = head",
      "      while (tmp->next != NULL && tmp->data != flag)",
      "         tmp = tmp->next",
      "      if (tmp->next == NULL && tmp->data == flag)",
      "        addAtTail(head, val)",
      "     else if (tmp->next != NULL && tmp->data == flag)",
      "        newNode->next = tmp->next",
      "        newNode->prev = tmp",
      "        tmp->next = newNode",
      "        newNode->next->prev = newNode",
      "     else if (tmp->next == NULL && tmp->data != flag)",
      "    Not found!"
    ],
    "steps": [1, 2, 3, 4, 6, 7, 8, 16, 17, 9, 10, 12, 13, 14, 15]
  },
  "double-before": {
    "language": "pseudocode",
    "lines": [
      "addBeforeNode(head, flag, val)",
      "   newNode = createNode(val)",
      "   if (head == NULL)",
      "   else",
      "      tmp = head",
      "      while (tmp->next != NULL && tmp->data != flag)",
      "         tmp = tmp->next",
      "      if (tmp == head && tmp->data == flag)",
      "         head = addAtHead(head, val)",
      "     else if (tmp != head && tmp->data == flag)",
      "        newNode->next = tmp",
      "        newNode->prev = tmp->prev",
      "        tmp->prev = newNode",
      "        newNode->prev->next = newNode",
      "     else Not found!"
    ],
    "steps": [1, 2, 3, 0, 5, 6, 7, 0, 15, 8, 9, 11, 12, 13, 14]
  },
  "double-delete-head": {
    "language": "pseudocode",
    "lines": [
      "deleteAtHead(head)",
      "   if (head == NULL)",
      "       List is empty!",
      "   else if (head->next == NULL)",
      "       head = NULL",
      "   else",
      "       head = head->next",
      "       head->prev = NULL"
    ],
    "steps": [1, 2, 3, 4, 5, 7, 8]
  },
  "double-delete-tail": {
    "language": "pseudocode",
    "lines": [
      "deleteAtTail(head)",
      "   if (head == NULL)",
      "       List is empty!",
      "   else if (head->next == NULL)",
      "       head = NULL",
      "   else",
      "       tmp = head",
      "       while (tmp->next->next != NULL)",
      "           tmp = tmp->next",
      "      tmp->next = NULL"
    ],
    "steps": [1, 2, 3, 4, 5, 7, 8, 9, 10]
  },
  "double-delete-after": {
    "language": "pseudocode",
    "lines": [
      "deleteAfterNode(head, flag)",
      "   if (head == NULL)",
      "       List is empty!",
      "   else",
      "       tmp = head",
      "       while (tmp->next != NULL && tmp->data != flag)",
      "           tmp = tmp->next",
      "       if (tmp->next == NULL && tmp->data == flag)",
      "           can’t delete",
      "      else if (tmp->next != NULL && tmp->data == flag)",
      "      if (tmp->next->next == NULL)",
      "          tmp->next = NULL",
      "        else",
      "          tmp->next = tmp->next->next",
      "            tmp->next->prev = tmp->next->prev->prev",
      "      else",
      "    not found"
    ],
    "steps": [1, 2, 3, 5, 6, 7, 8, 9, 14, 11, 15]
  }
};
