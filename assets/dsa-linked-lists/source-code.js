'use strict';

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
      "   Node *temp = head;",
      "   while (temp != NULL) {",
      "       printf(\"%d -> \", temp->data);",
      "       temp = temp->next;",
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
