'use strict';

function initLinkedListDiagrams() {
  const frames = [...document.querySelectorAll('#deck iframe.sort-simulation')];
  window.addEventListener('message', event => {
    const localFile = location.protocol === 'file:' && ['null', 'file://'].includes(event.origin);
    if ((event.origin !== location.origin && !localFile) || event.data?.type !== 'linked-code-needs-space') return;
    const {rise} = event.data;
    if (!Number.isFinite(rise) || rise <= 0 || rise > linkedCodeMaxRise) return;
    const frame = frames.find(frame => frame.contentWindow === event.source);
    const slide = frame?.closest('.sort-simulation-slide');
    if (!slide) return;
    slide.classList.add('linked-code-raised');
    slide.style.setProperty('--linked-code-rise', `${rise}px`);
  });

  function centerDiagramValues() {
    document.querySelectorAll(".linked-diagram .node-value, .linked-flow text").forEach(label => centerNodeValue(label));
  }
  centerDiagramValues();
  document.fonts.ready.then(centerDiagramValues);
  document.addEventListener("presentationlanguagechange", centerDiagramValues);
  document.addEventListener('slidechange', () => {
    const targetOrigin = location.protocol === 'file:' ? '*' : location.origin;
    document.querySelectorAll('.slide:not(.active) iframe.sort-simulation').forEach(frame => {
      frame.contentWindow?.postMessage({type: 'selection-pause'}, targetOrigin);
    });
  });
}

function addLinkedListTranslations() {
  Object.assign(presentationTranslations.en, {
    "Cho tmp dừng ở nút cuối nếu danh sách không có giá trị flag.": "Stop tmp at the tail if the list does not contain flag.",
    "Cho tmp dừng khi gặp nút có giá trị bằng flag.": "Stop tmp when it reaches a node whose value equals flag.",
    "Flag ở nút cuối: (1) sai và (2) sai.": "Flag is at the tail. (1) is false and (2) is false.",
    "Flag ở một nút trước nút cuối: (1) đúng và (2) sai.": "Flag is before the tail. (1) is true and (2) is false.",
    "Không có flag trong danh sách: (1) sai và (2) đúng.": "Flag is absent. (1) is false and (2) is true.",
    "Lưu đồ thêm một phần tử vào giữa danh sách": "Flowchart for inserting into a linked list",
    "Bắt đầu": "Start",
    "Tạo nút mới": "Create a new node",
    "Tìm nút có giá trị flag": "Find node with value flag",
    "Flag có ở cuối?": "Flag at the tail?",
    "Flag có ở đầu, giữa?": "Flag at head or inside?",
    "Thêm nút vào cuối": "Append the new node",
    "Thêm nút vào sau flag": "Insert after flag",
    "Kết thúc": "End",
    "Nút có hai phần data và next": "Node with data and next fields",
    "Danh sách liên kết": "Linked Lists",
    "Nguồn: 2. slide Linked lists.pptx, trang 1.": "Source: 2. slide Linked lists.pptx, slide 1.",
    "Minh họa danh sách liên kết từ tài liệu nguồn": "Linked list illustration from the source slides",
    "Danh sách liên kết là một tập hợp tuyến tính các phần tử dữ liệu.": "A linked list is a linear collection of data elements.",
    "Mỗi phần tử là một nút (node).": "Each element is a node.",
    "Mỗi nút chứa dữ liệu và con trỏ đến nút liền sau, nút liền trước hoặc cả hai, tùy loại danh sách.": "Each node stores data and links to its successor, predecessor, or both, depending on the list type.",
    "Nguồn: 2. slide Linked lists.pptx, trang 2.": "Source: 2. slide Linked lists.pptx, slide 2.",
    "Nền tảng cho ngăn xếp, hàng đợi và đồ thị": "Building blocks for stacks, queues, and graphs",
    "Quản lý bộ nhớ động và các vùng nhớ trống": "Dynamic memory management and free lists",
    "Quản lý danh sách tên": "Managing name lists",
    "Biểu diễn số nguyên lớn": "Representing large integers",
    "Biểu diễn đa thức": "Representing polynomials",
    "Biểu diễn ma trận thưa": "Representing sparse matrices",
    "Duyệt ảnh, lịch sử web và danh sách phát nhạc": "Browsing photos, web history, and playlists",
    "Cài đặt Fibonacci heap": "Implementing Fibonacci heaps",
    "Ứng dụng": "Applications",
    "Nguồn: 2. slide Linked lists.pptx, trang 3.": "Source: 2. slide Linked lists.pptx, slide 3.",
    "Danh sách liên kết đơn": "Singly Linked Lists",
    "Danh sách liên kết vòng": "Circular Linked Lists",
    "Danh sách liên kết kép": "Doubly Linked Lists",
    "Các loại danh sách liên kết": "Types of Linked Lists",
    "Nguồn: 2. slide Linked lists.pptx, trang 4.": "Source: 2. slide Linked lists.pptx, slide 4.",
    "Nguồn: 2. slide Linked lists.pptx, trang 5.": "Source: 2. slide Linked lists.pptx, slide 5.",
    "Trong danh sách liên kết đơn, mỗi nút có một con trỏ đến nút tiếp theo.": "Each node in a singly linked list has a pointer to its successor.",
    "Sơ đồ danh sách liên kết": "Linked list diagram",
    "Nguồn: 2. slide Linked lists.pptx, trang 6.": "Source: 2. slide Linked lists.pptx, slide 6.",
    "Tạo một nút": "Create a Node",
    "Duyệt danh sách": "Traverse the List",
    "Thêm phần tử ở đầu, ở cuối hoặc ở giữa": "Insert an element at the head, tail, or in the middle",
    "Xóa phần tử ở đầu, ở cuối hoặc ở giữa": "Delete an element at the head, tail, or in the middle",
    "Bài toán": "Operations",
    "Nguồn: 2. slide Linked lists.pptx, trang 7.": "Source: 2. slide Linked lists.pptx, slide 7.",
    "Mô phỏng danh sách liên kết": "Linked list simulation",
    "Định nghĩa một nút": "Define a Node",
    "Nguồn: 2. slide Linked lists.pptx, trang 8.": "Source: 2. slide Linked lists.pptx, slide 8.",
    "Nguồn: 2. slide Linked lists.pptx, trang 9. Khai báo, cấp phát bộ nhớ và gán dữ liệu cùng con trỏ next.": "Source: 2. slide Linked lists.pptx, slide 9. Declare the node, allocate memory, and initialize its data and next pointer.",
    "Nguồn: 2. slide Linked lists.pptx, trang 10. Đi từ head đến NULL và xử lý dữ liệu của từng nút.": "Source: 2. slide Linked lists.pptx, slide 10. Walk from head to NULL and process the data in each node.",
    "Duyệt danh sách để tìm kiếm": "Search by Traversing the List",
    "Nguồn: 2. slide Linked lists.pptx, trang 11. Vị trí bắt đầu từ 1. Trả về −1 khi không tìm thấy.": "Source: 2. slide Linked lists.pptx, slide 11. Positions start at 1. Return −1 when the value is absent.",
    "Thêm vào đầu danh sách": "Insert at the Head",
    "Nguồn: 2. slide Linked lists.pptx, trang 12. Chọn giữa hai cách gọi từ tài liệu nguồn. Một cách sửa head qua Node **, cách kia trả về head mới.": "Source: 2. slide Linked lists.pptx, slide 12. Choose between the two source forms. One updates head through Node ** and the other returns the new head.",
    "Thêm vào cuối danh sách": "Insert at the Tail",
    "Nguồn: 2. slide Linked lists.pptx, trang 13. Tạo nút. Nếu head là NULL, gán head. Nếu danh sách có nút, tìm nút cuối và nối vào sau.": "Source: 2. slide Linked lists.pptx, slide 13. Create a node. If head is NULL, set head. Otherwise, find the tail and link the new node after it.",
    "Tạo nút mới và kiểm tra danh sách rỗng.": "Create the new node and check whether the list is empty.",
    "Duyệt để tìm nút mang giá trị flag.": "Traverse the list to find the node whose value matches flag.",
    "Nếu flag ở cuối, nối nút mới vào cuối danh sách.": "If flag is at the tail, append the new node.",
    "Nếu flag ở đầu hoặc giữa, nối nút mới ngay sau flag.": "If flag is at the head or in the middle, link the new node immediately after it.",
    "Báo không tìm thấy nếu danh sách không có flag.": "Report a missing target when flag is absent.",
    "Thêm một phần tử vào giữa danh sách": "Insert into the List",
    "Nguồn: 2. slide Linked lists.pptx, trang 14.": "Source: 2. slide Linked lists.pptx, slide 14.",
    "Nguồn: 2. slide Linked lists.pptx, trang 15.": "Source: 2. slide Linked lists.pptx, slide 15.",
    "Nguồn: 2. slide Linked lists.pptx, trang 16. Điều kiện tmp->next != NULL giúp tmp dừng ở nút cuối. Điều kiện tmp->data != flag giúp dừng khi gặp mốc. Ở nút cuối có mốc, cả hai điều kiện sai. Khi gặp mốc trước nút cuối, chỉ điều kiện thứ hai sai. Khi không có mốc, chỉ điều kiện thứ nhất sai.": "Source: 2. slide Linked lists.pptx, slide 16. The condition tmp->next != NULL stops tmp at the tail. The condition tmp->data != flag stops the search at a match. Both are false at a matching tail. Only the second is false at an earlier match. Only the first is false when the target is absent.",
    "Nguồn: 2. slide Linked lists.pptx, trang 17.": "Source: 2. slide Linked lists.pptx, slide 17.",
    "Xóa ở đầu danh sách": "Delete the Head",
    "Nguồn: 2. slide Linked lists.pptx, trang 18.": "Source: 2. slide Linked lists.pptx, slide 18.",
    "Xóa ở cuối danh sách": "Delete the Tail",
    "Nguồn: 2. slide Linked lists.pptx, trang 19.": "Source: 2. slide Linked lists.pptx, slide 19.",
    "Xóa nút sau một nút cho trước": "Delete After a Node",
    "Nguồn: 2. slide Linked lists.pptx, trang 20.": "Source: 2. slide Linked lists.pptx, slide 20.",
    "Nguồn: 2. slide Linked lists.pptx, trang 21. Sau khi tìm được mốc, xác nhận nút khớp và có nút sau trước khi cập nhật next.": "Source: 2. slide Linked lists.pptx, slide 21. After the search, confirm the match and the existence of a successor before updating next.",
    "Nguồn: 2. slide Linked lists.pptx, trang 22.": "Source: 2. slide Linked lists.pptx, slide 22.",
    "Trong danh sách liên kết vòng, nút cuối trỏ lại nút đầu.": "In a circular linked list, the tail points back to the head.",
    "Nguồn: 2. slide Linked lists.pptx, trang 23.": "Source: 2. slide Linked lists.pptx, slide 23.",
    "Nguồn: 2. slide Linked lists.pptx, trang 24.": "Source: 2. slide Linked lists.pptx, slide 24.",
    "Nguồn: 2. slide Linked lists.pptx, trang 25. Vòng do–while dừng khi tmp trở lại head để mỗi nút được duyệt đúng một lần.": "Source: 2. slide Linked lists.pptx, slide 25. The do–while loop stops when tmp returns to head, visiting each node once.",
    "Nguồn: 2. slide Linked lists.pptx, trang 26.": "Source: 2. slide Linked lists.pptx, slide 26.",
    "Nguồn: 2. slide Linked lists.pptx, trang 27.": "Source: 2. slide Linked lists.pptx, slide 27.",
    "Thêm vào sau một nút": "Insert After a Node",
    "Nguồn: 2. slide Linked lists.pptx, trang 28.": "Source: 2. slide Linked lists.pptx, slide 28.",
    "Nguồn: 2. slide Linked lists.pptx, trang 29.": "Source: 2. slide Linked lists.pptx, slide 29.",
    "Nguồn: 2. slide Linked lists.pptx, trang 30.": "Source: 2. slide Linked lists.pptx, slide 30.",
    "Nguồn: 2. slide Linked lists.pptx, trang 31. Nếu nút bị xóa là head, cập nhật head. Nếu danh sách chỉ có một nút khớp mốc, kết quả là danh sách rỗng.": "Source: 2. slide Linked lists.pptx, slide 31. If the removed successor is head, update head. If the list has only one matching node, the result is empty.",
    "Nguồn: 2. slide Linked lists.pptx, trang 32.": "Source: 2. slide Linked lists.pptx, slide 32.",
    "Mỗi nút có next trỏ đến nút sau và prev trỏ về nút trước.": "Each node has next pointing to its successor and prev pointing to its predecessor.",
    "Nguồn: 2. slide Linked lists.pptx, trang 33.": "Source: 2. slide Linked lists.pptx, slide 33.",
    "Nguồn: 2. slide Linked lists.pptx, trang 34.": "Source: 2. slide Linked lists.pptx, slide 34.",
    "Nguồn: 2. slide Linked lists.pptx, trang 35. Cấp phát nút, gán dữ liệu và khởi tạo cả next lẫn prev bằng NULL.": "Source: 2. slide Linked lists.pptx, slide 35. Allocate the node, assign its data, and initialize both next and prev to NULL.",
    "Nguồn: 2. slide Linked lists.pptx, trang 36.": "Source: 2. slide Linked lists.pptx, slide 36.",
    "Nguồn: 2. slide Linked lists.pptx, trang 37.": "Source: 2. slide Linked lists.pptx, slide 37.",
    "Nguồn: 2. slide Linked lists.pptx, trang 38.": "Source: 2. slide Linked lists.pptx, slide 38.",
    "Điều kiện tìm mốc trong danh sách kép": "Search Conditions in a Doubly Linked List",
    "Nguồn: 2. slide Linked lists.pptx, trang 39. Điều kiện tmp->next != NULL giúp tmp dừng ở nút cuối. Điều kiện tmp->data != flag giúp dừng khi gặp mốc. Ở nút cuối có mốc, cả hai điều kiện sai. Khi gặp mốc trước nút cuối, chỉ điều kiện thứ hai sai. Khi không có mốc, chỉ điều kiện thứ nhất sai.": "Source: 2. slide Linked lists.pptx, slide 39. The condition tmp->next != NULL stops tmp at the tail. The condition tmp->data != flag stops the search at a match. Both are false at a matching tail. Only the second is false at an earlier match. Only the first is false when the target is absent.",
    "Thêm vào trước một nút": "Insert Before a Node",
    "Nguồn: 2. slide Linked lists.pptx, trang 40.": "Source: 2. slide Linked lists.pptx, slide 40.",
    "Nguồn: 2. slide Linked lists.pptx, trang 41.": "Source: 2. slide Linked lists.pptx, slide 41.",
    "Nguồn: 2. slide Linked lists.pptx, trang 42. Sau khi tìm nút áp cuối, đặt next của nó thành NULL.": "Source: 2. slide Linked lists.pptx, slide 42. After finding the penultimate node, set its next pointer to NULL.",
    "Nguồn: 2. slide Linked lists.pptx, trang 43. Nếu sau khi bỏ qua nút bị xóa vẫn còn nút kế tiếp, cập nhật prev của nút đó về tmp.": "Source: 2. slide Linked lists.pptx, slide 43. If a successor remains after bypassing the removed node, set its prev pointer to tmp.",
    "Các trường hợp khi xóa sau mốc": "Cases When Deleting After a Target",
    "Nguồn: 2. slide Linked lists.pptx, trang 44. Điều kiện tmp->next != NULL giúp tmp dừng ở nút cuối. Điều kiện tmp->data != flag giúp dừng khi gặp mốc. Ở nút cuối có mốc, cả hai điều kiện sai. Khi gặp mốc trước nút cuối, chỉ điều kiện thứ hai sai. Khi không có mốc, chỉ điều kiện thứ nhất sai.": "Source: 2. slide Linked lists.pptx, slide 44. The condition tmp->next != NULL stops tmp at the tail. The condition tmp->data != flag stops the search at a match. Both are false at a matching tail. Only the second is false at an earlier match. Only the first is false when the target is absent."
  });
}
