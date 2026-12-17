'use strict';

(() => {
  const deck = document.getElementById('deck');
  const p = (vi, en) => `<p data-vi="${vi}">${en}</p>`;
  const math = tex => `<span data-tex="${tex}"></span>`;
  const code = text => `<div class="pseudocode">${text}</div>`;
  const picture = id => `<img src="assets/tree/image${id}.${id === 9 ? 'jpg' : 'png'}" alt="">`;

  function slide(vi, en, left, right = '') {
    const section = document.createElement('section');
    section.className = 'slide';
    section.dataset.title = en;
    section.dataset.viTitle = vi;
    section.dataset.sourceSlide = deck.children.length + 1;
    section.dataset.time = '—';
    section.innerHTML = left
      ? `<h2 data-vi="${vi}">${en}</h2><div class="tree-body"><div>${left}</div>${right}</div>`
      : `<h1 data-vi="${vi}">${en}</h1><p class="authors">dung.phamtrung@phenikaa-uni.edu.vn</p>`;
    if (!left) section.classList.add('tree-cover');
    section.insertAdjacentHTML("beforeend", `<aside class="speaker-notes" data-vi="4. slide Tree.pptx, trang ${section.dataset.sourceSlide}">4. slide Tree.pptx, slide ${section.dataset.sourceSlide}</aside>`);
    deck.append(section);
    return section;
  }

  // Array positions identify nodes even when values repeat.
  function diagram(values, path = []) {
    const points = values.map((value, i) => {
      const level = Math.floor(Math.log2(i + 1));
      const width = 560 / 2 ** level;
      return [(i + 1.5 - 2 ** level) * width, 42 + level * 116];
    });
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
    return `<svg viewBox="0 0 560 440">${edges}${nodes}</svg>`;
  }

  slide('Cây', 'Trees');
  slide('Cây gia phả', 'Family tree', picture(7));
  slide('Cây thư mục', 'Directory tree', picture(11));
  slide('Sơ đồ tổ chức', 'Organizational chart', picture(9));
  slide('Từ thân cây đến các nhánh', 'From trunk to branches', picture(15), picture(1));
  slide('Cách biểu diễn cây', 'Representing a tree', picture(1), picture(5));
  slide('Cây là gì?', 'What is a tree?',
    p('Cây gồm các nút nối với nhau bằng các cạnh theo quan hệ cha và con.',
      'A tree consists of nodes connected by edges between parents and children.') +
    p('Mỗi nút ngoài gốc có đúng một nút cha. Từ gốc đến mỗi nút chỉ có một đường đi đơn.',
      'Every node except the root has one parent. A unique simple path connects the root to each node.'), picture(4));
  slide('Nút gốc và nút lá', 'Root and leaf nodes',
    p('Nút gốc không có cha. Trong hình, nút 0 là gốc.', 'The root has no parent. Here, node 0 is the root.') +
    p('Nút lá không có con. Nút 4 là một lá dù nó không nằm ở tầng cuối.',
      'A leaf has no children. Node 4 is a leaf even though it is above the bottom level.'), picture(4));
  slide('Cây nhị phân', 'Binary trees',
    p('Mỗi nút có tối đa hai con. Ta phân biệt con trái và con phải.',
      'Each node has at most two children, distinguished as left and right.') +
    p('Nút gốc 2 có con trái là 7 và con phải là 5.', 'Root 2 has left child 7 and right child 5.'), picture(5));
  slide('Lưu trữ bằng con trỏ', 'Pointer representation',
    p('Mỗi nút lưu một giá trị và hai con trỏ. Con trỏ rỗng cho biết nút con tương ứng không tồn tại.',
      'Each node holds a value and two pointers. A null pointer indicates a missing child.') +
    code('record Node\n    value: integer\n    left: pointer to Node\n    right: pointer to Node'), picture(5));

  for (const base of [1, 0]) {
    slide('Mảng đánh chỉ số từ ' + base, 'Array indexing from ' + base,
      p('Với nút ở vị trí n, ta tính chỉ số của các nút liên quan như sau.',
        'For a node at index n, the related indices are') +
      p('Con trái', 'Left child') + math(base ? '2n' : '2n+1') +
      p('Con phải', 'Right child') + math(base ? '2n+1' : '2n+2') +
      p('Nút cha (trừ trường hợp nút gốc)', 'Parent (except for the root)') +
      math(base ? '\\lfloor n/2 \\rfloor' : '\\lfloor (n-1)/2 \\rfloor'),
      base ? diagram([1,2,3,4,5,6,7]) : picture(8));
  }
  slide('Vị trí trống trong mảng', 'Empty array positions',
    p('Nút 5 ở vị trí 2 chỉ có con phải. Ta để trống vị trí 5 và lưu nút 9 ở vị trí 6.',
      'Node 5 at index 2 has only a right child. We leave index 5 empty and store node 9 at index 6.') +
    p('Mảng bắt đầu từ chỉ số 0.', 'The array starts at index 0.') +
    '<p>[2, 7, 5, 2, 6, ∅, 9, ∅, ∅, 5, 11, ∅, ∅, 4]</p>', picture(5));

  function trace(vi, en, values, order, intro) {
    const section = slide(vi, en, intro +
      '<button data-vi="Bước tiếp">Next step</button> <button data-vi="Làm lại">Reset</button><output aria-live="polite"></output>',
      diagram(values));
    const [next, reset] = section.querySelectorAll('button');
    let count = 0;
    function show(n) {
      count = n;
      next.disabled = count === order.length;
      const visited = order.slice(0, count);
      for (const node of section.querySelectorAll('g')) {
        const index = Number(node.dataset.index);
        node.classList.toggle('visited', visited.includes(index));
        node.classList.toggle('current', visited.at(-1) === index);
      }
      section.querySelector('output').textContent = visited.map(i => values[i]).join(' → ');
    }
    next.onclick = () => show(count + 1);
    reset.onclick = () => show(0);
  }

  const letters = [...'ABCDEFG'];
  for (const [position, vi, en, order] of [
    [0, 'tiền thứ tự', 'Preorder', [0,1,3,4,2,5,6]],
    [1, 'trung thứ tự', 'Inorder', [3,1,4,0,5,2,6]],
    [2, 'hậu thứ tự', 'Postorder', [3,4,1,7,8,5,6,2,0]]
  ]) {
    const steps = [en + '(node.left)', en + '(node.right)'];
    steps.splice(position, 0, 'Visit(node)');
    slide('Duyệt ' + vi, en + ' traversal',
      p(['Thăm nút trước khi duyệt hai cây con.', 'Thăm nút sau cây con trái và trước cây con phải.', 'Thăm nút sau khi duyệt cả hai cây con.'][position],
        ['Visit the node before both subtrees.', 'Visit the node between the left and right subtrees.', 'Visit the node after both subtrees.'][position]) +
      code(en + '(node)\n    if node = null then return\n    ' + steps.join('\n    ')), picture(5));
    if (!position) {
      slide('Duyệt tiền thứ tự trên mảng', 'Preorder traversal on an array',
        p('Bắt đầu ở chỉ số 0. Bỏ qua các vị trí trống hoặc ngoài mảng.', 'Start at index 0. Skip empty positions and indices beyond the array.') +
        code(`Preorder(i)
    if ${math("i \\geq ")}length(A) or A[i] = null
        return
    Visit(A[i])
    Preorder(${math('2i+1')})
    Preorder(${math('2i+2')})`) +
        '<p>34 → 17 → 68 → 66 → 71</p>', diagram([34,17,66,null,68,71]));
    }
    const values = letters.slice();
    if (position === 2) {
      values[11] = 'X';
      values[12] = 'U';
    }
    trace('Thực hành duyệt ' + vi, en + ' practice', values,
      order.map(i => i > 6 ? i + 4 : i),
      p('Bắt đầu từ A. Hãy dự đoán nút tiếp theo trước mỗi bước.', 'Start at A. Predict the next node before each step.'));
  }

  const bst = [34,17,66,null,25,50,71,null,null,null,null,null,null,68,94];
  slide('Cây nhị phân tìm kiếm (BST)', 'Binary search trees (BSTs)',
    p('Với mỗi nút, mọi khóa trong cây con trái đều nhỏ hơn khóa của nút đó.',
      'At each node, every key in the left subtree is smaller than the node’s key.') +
    p('Theo quy ước ở đây, mọi khóa trong cây con phải đều lớn hơn hoặc bằng khóa của nút.',
      'In this implementation, every key in the right subtree is greater than or equal to the node’s key.'), diagram(bst));
  trace('Tìm khóa 68', 'Searching for 68', bst, [0,2,6,13],
    code(`Search(node, key)
    while node ≠ null
        if key = node.key then return node
        if key &lt; node.key
            node ← node.left
        else
            node ← node.right
    return null`));
  const inserted = bst.slice();
  inserted[11] = 45;
  slide('Chèn khóa 45', 'Inserting 45',
    p('Từ 34, đi sang phải đến 66 rồi sang trái đến 50. Chèn 45 vào vị trí con trái còn trống của 50.',
      'From 34, go right to 66 and left to 50. Insert 45 as the missing left child of 50.') +
    code(`Insert(t, k)
    if t = null then return Node(k)
    if k &lt; t.key
        t.left ← Insert(t.left, k)
    else
        t.right ← Insert(t.right, k)
    return t`), diagram(inserted,[0,2,5,11]));
  slide('Bài tập xây dựng cây tìm kiếm', 'Building a search tree',
    p('Với mỗi dãy, hãy bắt đầu từ cây rỗng và chèn lần lượt từng khóa từ trái sang phải.',
      'For each sequence, start with an empty tree and insert the keys from left to right.') +
    '<p>45, 47, 36, 31, 29, 48, 9, 73, 32, 46</p><p>34, 47, 50, 11, 87, 85, 91, 71, 32</p>' +
    p('Duyệt trung thứ tự để kiểm tra xem các khóa có tăng dần không.', 'Check that an inorder traversal yields the keys in ascending order.'));
  slide('Ba trường hợp xóa nút', 'Three deletion cases',
    p('Nút lá 25 có thể xóa trực tiếp.', 'Remove leaf 25 directly.') +
    p('Nút 17 chỉ có một con. Khi xóa 17, nối 34 với 25.', 'Node 17 has one child. To delete 17, link 34 to 25.') +
    p('Nút 34 có hai con. Thay khóa 34 bằng khóa nhỏ nhất trong cây con phải là 45, rồi xóa nút 45 cũ.',
      'Node 34 has two children. Replace 34 with 45, the smallest key in the right subtree, then remove the original 45.'), diagram(inserted,[0,11]));
  slide('Thuật toán xóa nút', 'Deletion algorithm',
    code(`Delete(t, k)
    if t = null then return null
    if k &lt; t.key
        t.left ← Delete(t.left, k)
    else if k &gt; t.key
        t.right ← Delete(t.right, k)
    else
        if t.left = null then return t.right
        if t.right = null then return t.left
        t.key ← Minimum(t.right).key
        t.right ← Delete(t.right, t.key)
    return t`),
    '<div>' + p('Hàm trả về gốc mới của cây con sau khi xóa.', 'The function returns the new subtree root after deletion.') +
    p('Để tìm khóa nhỏ nhất, đi theo các con trái cho đến khi không còn con trái.', 'To find the minimum, follow left children until there is no left child.') + '</div>');
  slide('So sánh độ phức tạp', 'Time complexity',
    p('Tìm tuần tự trong n phần tử có thể phải kiểm tra cả n phần tử.', 'A linear search may inspect all n elements.') +
    math('O(n)') + p('Trên cây tìm kiếm có chiều cao h, mỗi lần so sánh chỉ cần đi xuống một nhánh.', 'In a search tree of height h, each comparison follows a single branch.') + math('O(h+1)'),
    '<div>' + p('Nếu cây luôn cân bằng, chi phí tìm kiếm và xây dựng bằng n lần chèn lần lượt là', 'When the tree stays balanced, search and construction by n insertions respectively cost') +
    math('O(\\log n),\\quad O(n\\log n)') +
    p('Nếu chèn các khóa tăng dần vào BST không tự cân bằng, cây có thể lệch hẳn sang phải. Khi đó, chi phí tương ứng là', 'Inserting sorted keys into an ordinary BST can produce a right chain. The corresponding worst-case costs are') +
    math('O(n),\\quad O(n^2)') + '</div>');

  startPresentation({beforeStart: initPresentationSections});
})();
