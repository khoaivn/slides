'use strict';

(() => {

// Sorting and searching algorithms.
const algorithms={
bubble:{name:'Bubble Sort',time:'O(n²)',space:'O(1)',stable:'Có',about:'So sánh hai phần tử liền kề và đổi chỗ nếu chúng sai thứ tự. Sau mỗi lượt, phần tử lớn nhất còn lại sẽ “nổi” về cuối mảng. Dừng sớm khi một lượt không có đổi chỗ.',code:['for end = n − 1 xuống 1','  swapped = false','  for j = 0 đến end − 1','    if A[j] > A[j + 1]','      swap(A[j], A[j + 1])','      swapped = true','  if !swapped: break']},
selection:{name:'Selection Sort',time:'O(n²)',space:'O(1)',stable:'Không',about:'Tìm phần tử nhỏ nhất trong phần chưa sắp xếp, rồi đưa nó về vị trí đầu của phần đó. Ranh giới giữa phần đã sắp xếp và chưa sắp xếp tiến dần sang phải.',code:['for i = 0 đến n − 2','  min = i','  for j = i + 1 đến n − 1','    if A[j] < A[min]','      min = j','  swap(A[i], A[min])']},
insertion:{name:'Insertion Sort',time:'O(n²)',space:'O(1)',stable:'Có',about:'Giống như xếp những lá bài trên tay: lấy phần tử tiếp theo và chèn vào đúng vị trí trong phần đã sắp xếp. Các phần tử lớn hơn được dịch sang phải. Hiệu quả với mảng nhỏ hoặc gần có thứ tự.',code:['for i = 1 đến n − 1','  key = A[i]; j = i − 1','  while j ≥ 0 and A[j] > key','    A[j + 1] = A[j]; j = j − 1','  A[j + 1] = key']},
merge:{name:'Merge Sort',time:'O(n log n)',space:'O(n)',stable:'Có',about:'Chia mảng thành hai nửa cho đến khi mỗi phần chỉ có một phần tử. Sau đó trộn các phần đã có thứ tự bằng cách chọn phần tử nhỏ hơn ở đầu hai phần. Bộ đệm tạm được dùng khi trộn.',code:['MergeSort(A, l, r)','  if (l < r)','    mid = (l + r) / 2','    MergeSort(A, l, mid)','    MergeSort(A, mid + 1, r)','    Merge(A, l, mid, r)']},
quick:{name:'Quick Sort',time:'O(n log n)',space:'O(log n)*',stable:'Không',about:'Chọn phần tử cuối làm pivot (mốc), đưa các giá trị nhỏ hơn hoặc bằng pivot sang trái, rồi sắp xếp đệ quy hai phía. *Bộ nhớ trung bình; trường hợp xấu nhất có thời gian O(n²) và bộ nhớ O(n).',code:['quickSort(left, right)','  pivot = A[right]; i = left','  for j = left đến right − 1','    if A[j] ≤ pivot','      swap(A[i], A[j]); i++','  swap(A[i], A[right])','  quickSort hai phía của pivot']},
heap:{name:'Heap Sort',time:'O(n log n)',space:'O(log n)',stable:'Không',about:'Xây dựng max-heap, trong đó mỗi cha lớn hơn hoặc bằng các con. Đưa phần tử lớn nhất ở gốc về cuối, thu nhỏ heap và khôi phục tính chất heap. Lặp lại cho đến khi mảng có thứ tự.',code:['xây dựng max-heap','for end = n − 1 xuống 1','  swap(A[0], A[end])','  heapify(0, end)','    chọn con lớn nhất','    so sánh cha với con','    swap và tiếp tục xuống dưới']}
};
algorithms.pushup={
 name:'PushUP',time:'O(n)',space:'O(1)',stable:'—',
 about:'Duyệt các nút cha từ nút cha cuối cùng về gốc. Chọn con lớn hơn và đổi chỗ tối đa một lần tại mỗi nút cha.',
 code:[
  'PushUP(A, max_index)',
  '  par = (max_index - 1) / 2',
  '  for (i = par; i >= 0; i--)',
  '    tmp = 2*i + 1',
  '    if (2*i + 2 <= max_index && A[tmp] < A[2*i + 2])',
  '      tmp = 2*i + 2',
  '    if (A[tmp] > A[i])',
  '      swap(A[tmp], A[i])'
 ]
};
algorithms.heapPushup={
 name:'HeapSort',time:'O(n²)',space:'O(1)',stable:'Không',
 about:'Gọi PushUP trên đoạn từ gốc đến i, rồi đưa giá trị lớn nhất ở gốc về vị trí i. Giảm i và lặp lại.',
 code:[
  'HeapSort(A, n)',
  '  for (i = n - 1; i > 0; i--)',
  '    PushUP(A, i)',
  '    swap(A[0], A[i])'
 ]
};
algorithms.pushdown={
 name:'PushDown',time:'O(log n)',space:'O(1)',stable:'—',
 about:'Từ gốc, so sánh nút đang xét với con lớn hơn. Nếu cần, đổi chỗ rồi tiếp tục xuống vị trí vừa đổi.',
 code:[
  'PushDown(A, root, max_i)',
  '  i = root',
  '  while (2*i + 1 <= max_i)',
  '    tmp = 2 * i + 1',
  '    if (2 * i + 2 <= max_i && A[tmp] < A[2 * i + 2])',
  '      tmp = tmp + 1',
  '    if (A[i] < A[tmp])',
  '      swap(A[i], A[tmp])',
  '      i = tmp',
  '    else',
  '      break'
 ]
};
algorithms.heapPushdown={
 name:'HeapSort',time:'O(n log n)',space:'O(1)',stable:'Không',
 about:'Tạo max-heap từ dưới lên bằng PushDown. Đưa giá trị lớn nhất về cuối đoạn còn lại, rồi vun đống từ gốc.',
 code:[
  'HeapSort(A, n)',
  '  par = (n - 2) / 2',
  '  for (i = par; i >= 0; i--)',
  '    pushDown(A, i, n - 1)',
  '  for (i = n - 1; i > 0; i--)',
  '    swap(A[0], A[i])',
  '    pushDown(A, 0, i - 1)'
 ]
};
algorithms.bubbleBasic={name:'Bubble Sort (không dừng sớm)',time:'O(n²)',space:'O(1)',stable:'Có',about:'So sánh và đổi chỗ các phần tử liền kề. Luôn thực hiện đủ n − 1 lượt, kể cả khi mảng đã có thứ tự; không dùng biến kiểm tra đổi chỗ.',code:['for end = n − 1 xuống 1','  for j = 0 đến end − 1','    if A[j] > A[j + 1]','      swap(A[j], A[j + 1])']};
algorithms.quickHoare={name:'Quick Sort (Hoare)',time:'O(n log n)',space:'O(log n)*',stable:'Không',about:'Chọn giá trị giữa đoạn làm pivot. Hai con trỏ đi từ hai đầu, dừng ở các giá trị sai phía và đổi chỗ. Khi hai con trỏ gặp hoặc vượt nhau, chia tại j và đệ quy [left..j], [j+1..right]. Điểm chia không nhất thiết là vị trí cuối cùng của pivot. *Trung bình; xấu nhất O(n²) thời gian và O(n) bộ nhớ.',code:['quickSort(left, right)','  if left ≥ right: return','  pivot = A[(left + right) / 2]','  i = left − 1; j = right + 1','  while true','    do i++ while A[i] < pivot','    do j-- while A[j] > pivot','    if i ≥ j: break','    swap(A[i], A[j])','  quickSort(left, j)','  quickSort(j + 1, right)']};
algorithms.quickDivide={name:'Quick Sort',time:'O(n log n)',space:'O(log n)*',stable:'Không',about:'Chọn trung vị để chia đoạn thành phần nhỏ và phần lớn có số lượng bằng nhau hoặc chênh lệch một phần tử. Tiếp tục chia từng phần đến khi còn tối đa một phần tử. Các giá trị bằng nhau có thể nằm ở cả hai phía.',code:['quickSort(A, l, r)','  if (l < r)','    pi = partition(A, l, r)','    quickSort(A, l, pi)','    quickSort(A, pi + 1, r)']};
algorithms.lomutoPartition={name:'Lomuto Partition',time:'O(n)',space:'O(1)',stable:'Không',about:'Chọn phần tử cuối làm pivot. Sau phân hoạch, các phần tử bên trái nhỏ hơn pivot, các phần tử bên phải lớn hơn hoặc bằng pivot.',code:['lomutoPartition(A, l, r)','  pivot = A[r]','  i = l - 1','  for (j = l; j < r; j++)','    if (A[j] < pivot)','      i++','      swap(A[i], A[j])','  swap(A[i + 1], A[r])','  return i + 1']};
algorithms.quickLomuto={name:'Quick Sort (Lomuto)',time:'O(n log n)',space:'O(log n)*',stable:'Không',about:'Dùng Lomuto để đưa pivot về đúng vị trí, rồi sắp xếp hai đoạn không chứa pivot.',code:['quickSort(A, l, r)','  if (l < r)','    pi = lomutoPartition(A, l, r)','    quickSort(A, l, pi - 1)','    quickSort(A, pi + 1, r)']};
algorithms.hoarePartition={name:'Hoare Partition',time:'O(n)',space:'O(1)',stable:'Không',about:'Chọn phần tử đầu làm mốc. Hai con trỏ đi từ hai đầu, đổi chỗ các phần tử sai phía và trả về ranh giới khi gặp nhau.',code:['hoarePartition(A, l, r)','  pivot = A[l]','  i = l - 1','  j = r + 1','  while (true)','    do','      i++','    while (A[i] < pivot)','    do','      j--','    while (A[j] > pivot)','    if (i >= j)','      return j','    swap(A[i], A[j])']};
algorithms.quickHoareSort={name:'Quick Sort (Hoare)',time:'O(n log n)',space:'O(log n)*',stable:'Không',about:'Dùng Hoare chọn phần tử đầu làm mốc để chia đoạn, rồi đệ quy hai phần tại ranh giới trả về.',code:['quickSort(A, l, r)','  if (l < r)','    pi = hoarePartition(A, l, r)','    quickSort(A, l, pi)','    quickSort(A, pi + 1, r)']};
function generateSteps(input,type,options={}){const a=[...input],steps=[];let comparisons=0,writes=0,heldKey=null;const emit=(message,line,active=[],pivot=[],done=[],arrayIndices=null)=>steps.push({a:[...a],message,line,active:[...active],pivot:[...pivot],done:[...done],comparisons,writes,heldKey:heldKey?{...heldKey}:null,arrayIndices});const swap=(i,j)=>{if(i!==j){[a[i],a[j]]=[a[j],a[i]];writes++}};const range=(l,r)=>Array.from({length:Math.max(0,r-l)},(_,i)=>l+i);const n=a.length;emit('Mảng đã sẵn sàng. Nhấn Chạy mô phỏng hoặc đi từng bước.',-1);
if(type==='bubble'){
 const done=[];
 for(let i=n-1;i>0;i--){
  let changed=false;
  for(let j=0;j<i;j++){
   comparisons++;
   emit('So sánh '+a[j]+' và '+a[j+1]+'.',3,[j,j+1],[],done,{i,j});
   if(a[j]>a[j+1]){
    swap(j,j+1);
    changed=true;
    emit('Đổi chỗ hai phần tử liền kề.',4,[],[j,j+1],done,{i,j});
   }
  }
  done.push(i);
  emit(a[i]+' đã ở đúng vị trí.',0,[],[],done,{i});
  if(!changed){
   emit('Không có đổi chỗ trong lượt này. Mảng đã có thứ tự.',6,[],[],range(0,n),{i});
   break;
  }
 }
}
if(type==='bubbleBasic'){
 const done=[];
 const last=options.bubblePasses===3?Math.max(1,n-3):1;
 const outerName=options.bubbleUseI?'i':'end';
 for(let i=n-1;i>=last;i--){
  emit('Bắt đầu lượt với '+outerName+' = '+i+'; luôn thực hiện đủ các lượt.',0,[],[],done,{i});
  for(let j=0;j<i;j++){
   comparisons++;
   emit('So sánh '+a[j]+' và '+a[j+1]+'.',2,[j,j+1],[],done,{i,j});
   if(a[j]>a[j+1]){
    swap(j,j+1);
    emit('Đổi chỗ hai phần tử liền kề.',3,[j,j+1],[],done,{i,j});
   }
  }
  done.push(i);
  emit(a[i]+' đã ở đúng vị trí. Tiếp tục lượt kế tiếp nếu còn.',0,[],[],done,{i});
 }
}
// Show each complete partition, then recurse on its two parts.
if(type==='hoarePartition'){
 if(n){
  const l=0,r=n-1,pivot=a[l];let pivotIndex=l,i=l-1,j=r+1;
  emit(`hoarePartition(A, ${l}, ${r})`,0,range(l,r+1));
  emit(`Chọn pivot = A[${l}] = ${pivot}.`,1,[],[pivotIndex]);
  emit(`i = ${i}.`,2,[],[pivotIndex],[],{i});
  emit(`j = ${j}.`,3,[],[pivotIndex],[],{i,j});
  while(true){
   emit('Bắt đầu một lượt quét từ hai đầu.',4,[],[pivotIndex],[],{i,j});
   do{
    emit('Dịch con trỏ i sang phải ít nhất một lần.',5,[],[pivotIndex],[],{i,j});
    i++;emit(`Tăng i lên ${i}.`,6,[i],[pivotIndex],[],{i,j});
    comparisons++;emit(`A[${i}] = ${a[i]} < pivot ${pivot}: ${a[i]<pivot?'đúng, tiếp tục':'sai, dừng i'}.`,7,[i],[pivotIndex],[],{i,j});
   }while(a[i]<pivot);
   do{
    emit('Dịch con trỏ j sang trái ít nhất một lần.',8,[i],[pivotIndex],[],{i,j});
    j--;emit(`Giảm j xuống ${j}.`,9,[i,j],[pivotIndex],[],{i,j});
    comparisons++;emit(`A[${j}] = ${a[j]} > pivot ${pivot}: ${a[j]>pivot?'đúng, tiếp tục':'sai, dừng j'}.`,10,[i,j],[pivotIndex],[],{i,j});
   }while(a[j]>pivot);
   emit(`i = ${i}, j = ${j}: i ≥ j là ${i>=j?'đúng':'sai'}.`,11,[i,j],[pivotIndex],[],{i,j});
   if(i>=j){emit(`Trả về j = ${j}. Phần trái [${l}…${j}] ≤ ${pivot}, phần phải [${j+1}…${r}] ≥ ${pivot}. Đây là ranh giới chia, không phải vị trí cố định của pivot.`,12,range(l,j+1),range(j+1,r+1),[],{i,j});break}
   swap(i,j);if(pivotIndex===i)pivotIndex=j;else if(pivotIndex===j)pivotIndex=i;
   emit(`Đổi chỗ A[${i}] và A[${j}]. Giá trị pivot vẫn là ${pivot}.`,13,[i,j],[pivotIndex],[],{i,j});
  }
 }
}
if(type==='lomutoPartition'){
 const left=0,right=n-1;
 emit(`lomutoPartition(A, ${left}, ${right})`,0,range(left,right+1));
 if(n){
  const pivot=a[right];let i=left-1;
  emit(`Chọn pivot = A[${right}] = ${pivot}.`,1,[],[right]);
  emit(`Khởi tạo i = ${i}.`,2,[],[right],[],{i});
  for(let j=left;j<right;j++){
   emit(`j = ${j}: xét A[${j}] = ${a[j]}.`,3,[j],[right],range(left,i+1),{i,j});
   comparisons++;
   emit(`${a[j]} < ${pivot}: ${a[j]<pivot?'đúng':'sai'}.`,4,[j],[right],range(left,i+1),{i,j});
   if(a[j]<pivot){
    i++;emit(`Tăng i lên ${i}.`,5,[i,j],[right],range(left,i),{i,j});
    swap(i,j);emit(`Đổi chỗ A[${i}] và A[${j}].`,6,i===j?[]:[j],[right],range(left,i+1),{i,j});
   }
  }
  swap(i+1,right);
  emit(`Đưa pivot ${pivot} về vị trí ${i+1}.`,7,[],[i+1],range(left,i+1),{i});
  emit(`Trả về ${i+1}. Bên trái < ${pivot}, bên phải ≥ ${pivot}.`,8,[],[i+1],range(left,i+1),{i});
 }
}
if(type==='quickHoareSort'){
 const done=[];
 const sort=(l,r)=>{
  emit(`quickSort(A, ${l}, ${r})`,0,range(l,r+1),[],done);
  emit(l<r?`Đoạn [${l}…${r}] cần phân hoạch.`:`Đoạn [${l}…${r}] có tối đa một phần tử, dừng.`,1,range(l,r+1),[],done);
  if(l>=r){if(l===r)done.push(l);return}
  const pivot=a[l];let pivotIndex=l,i=l-1,u=r+1;
  emit(`Hoare: chọn pivot = A[${l}] = ${pivot}.`,2,[],[pivotIndex],done);
  while(true){
   do{i++;comparisons++;emit(`i = ${i}: ${a[i]} < pivot ${pivot}: ${a[i]<pivot?'đúng, đi tiếp':'sai, dừng i'}.`,2,[i],[pivotIndex],done)}while(a[i]<pivot);
   do{u--;comparisons++;emit(`u = ${u}: ${a[u]} > pivot ${pivot}: ${a[u]>pivot?'đúng, đi tiếp':'sai, dừng u'}.`,2,[i,u],[pivotIndex],done)}while(a[u]>pivot);
   if(i>=u)break;
   swap(i,u);if(pivotIndex===i)pivotIndex=u;else if(pivotIndex===u)pivotIndex=i;
   emit(`Đổi chỗ A[${i}] và A[${u}], tiếp tục quét hai đầu.`,2,[i,u],[pivotIndex],done);
  }
  const pi=u;
  emit(`Hoare trả về pi = ${pi}: phần trái ≤ ${pivot}, phần phải ≥ ${pivot}. pi là ranh giới chia, chưa phải vị trí cố định của pivot.`,2,range(l,pi+1),range(pi+1,r+1),done);
  emit(`Tiếp tục sắp xếp phần trái [${l}…${pi}].`,3,range(l,pi+1),[],done);
  sort(l,pi);
  emit(`Tiếp tục sắp xếp phần phải [${pi+1}…${r}].`,4,range(pi+1,r+1),[],done);
  sort(pi+1,r);
 };
 sort(0,n-1);
}
if(type==='quickLomuto'){
 const done=[];
 const sort=(l,r)=>{
  emit(`quickSort(A, ${l}, ${r})`,0,range(l,r+1),[],done);
  emit(l<r?`Đoạn [${l}…${r}] cần phân hoạch.`:`Đoạn [${l}…${r}] có tối đa một phần tử, dừng.`,1,range(l,r+1),[],done);
  if(l>=r){if(l===r)done.push(l);return}
  const pivot=a[r];let i=l-1;
  emit(`Lomuto: chọn pivot = A[${r}] = ${pivot}, i = ${i}.`,2,[],[r],done);
  for(let j=l;j<r;j++){
   comparisons++;
   emit(`A[${j}] = ${a[j]} < pivot ${pivot}: ${a[j]<pivot?'đúng':'sai'}.`,2,[j],[r],done);
   if(a[j]<pivot){i++;swap(i,j);emit(`i = ${i}: đổi chỗ A[${i}] và A[${j}], đưa giá trị bé hơn pivot sang trái.`,2,[i,j],[r],done)}
  }
  const pi=i+1;swap(pi,r);done.push(pi);
  emit(`Lomuto trả về pi = ${pi}. Pivot ${pivot} đã đúng vị trí, bên trái < ${pivot}, bên phải ≥ ${pivot}.`,2,[],[pi],done);
  emit(`Sắp xếp phần trái [${l}…${pi-1}], bỏ qua pivot.`,3,range(l,pi),[],done);
  sort(l,pi-1);
  emit(`Sắp xếp phần phải [${pi+1}…${r}], bỏ qua pivot.`,4,range(pi+1,r+1),[],done);
  sort(pi+1,r);
 };
 sort(0,n-1);
}
if(type==='quickDivide'){
 const done=[];
 const sort=(left,right)=>{
  const bounds={l:left,r:right};
  emit(`quickSort(A, ${left}, ${right})`,0,range(left,right+1),[],done,bounds);
  emit(left<right?`Đoạn [${left}…${right}] cần chia tiếp.`:`Đoạn [${left}…${right}] có tối đa một phần tử, dừng.`,1,range(left,right+1),[],done,bounds);
  if(left>=right){if(left===right)done.push(left);return}
  // Partition by rank while preserving the input order within each half.
  const pi=Math.floor((left+right)/2);
  const values=a.slice(left,right+1);
  const leftSize=pi-left+1;
  const partitionIndices={...bounds,pi};
  // Find the boundary value without sorting the displayed segment.
  let boundary;
  for(const value of values){
   let less=0,equal=0;
   for(const other of values){
    comparisons++;
    if(other<value)less++;
    else if(other===value)equal++;
   }
   if(less<leftSize&&less+equal>=leftSize){boundary=value;break}
  }
  const lessCount=values.filter(value=>value<boundary).length;
  let equalSlots=leftSize-lessCount;
  const lower=[],upper=[];
  for(const value of values){
   if(value<boundary||(value===boundary&&equalSlots-->0))lower.push(value);
   else upper.push(value);
  }
  const partitioned=lower.concat(upper);
  for(let offset=0;offset<partitioned.length;offset++){
   if(a[left+offset]!==partitioned[offset])writes++;
   a[left+offset]=partitioned[offset];
  }
  emit(`Chia đều theo số lượng: phần nhỏ [${left}…${pi}] có ${pi-left+1} phần tử, phần lớn [${pi+1}…${right}] có ${right-pi} phần tử. Giá trị bằng nhau có thể ở cả hai phần.`,2,range(left,pi+1),range(pi+1,right+1),done,partitionIndices);
  emit(`Tiếp tục chia phần trái [${left}…${pi}].`,3,range(left,pi+1),[],done,partitionIndices);
  sort(left,pi);
  emit(`Tiếp tục chia phần phải [${pi+1}…${right}].`,4,range(pi+1,right+1),[],done,partitionIndices);
  sort(pi+1,right);
 };
 sort(0,n-1);
}
if(type==='quickHoare'){const done=[];const sort=(l,r)=>{if(l>r)return;if(l===r){done.push(l);emit(`Đoạn một phần tử tại ${l} đã có thứ tự.`,1,[],[],done);return}const mid=Math.floor((l+r)/2),pivot=a[mid];let pivotIndex=mid,i=l-1,j=r+1;emit(`Đoạn [${l}…${r}]: chọn pivot = ${pivot} tại ${mid}.`,2,[],[pivotIndex],done);emit(`Khởi tạo i = ${i}, j = ${j}.`,3,[],[pivotIndex],done);while(true){do{i++;comparisons++;emit(`i = ${i}: so sánh ${a[i]} < pivot ${pivot}.`,5,[i],[pivotIndex],done)}while(a[i]<pivot);do{j--;comparisons++;emit(`j = ${j}: so sánh ${a[j]} > pivot ${pivot}.`,6,[j],[pivotIndex],done)}while(a[j]>pivot);emit(`Kiểm tra i = ${i}, j = ${j}: ${i>=j?'dừng phân hoạch':'tiếp tục đổi chỗ'}.`,7,[i,j],[pivotIndex],done);if(i>=j)break;swap(i,j);if(pivotIndex===i)pivotIndex=j;else if(pivotIndex===j)pivotIndex=i;emit(`Đổi chỗ A[${i}] và A[${j}]; pivot vẫn là ${pivot}.`,8,[i,j],[pivotIndex],done)}emit(`Chia tại j = ${j}: [${l}…${j}] và [${j+1}…${r}]. Điểm chia chưa phải vị trí cố định của pivot.`,9,[j,j+1],[pivotIndex],done);sort(l,j);emit(`Sắp xếp đoạn phải [${j+1}…${r}].`,10,range(j+1,r+1),[],done);sort(j+1,r)};sort(0,n-1)}
if(type==='selection'){
 const end=options.selectionEnd===undefined?n-1:options.selectionEnd+1;
 for(let i=0;i<Math.min(n,end);i++){
  let min=i;
  const done=range(0,i);
  emit(`Bắt đầu lượt i = ${i}.`,0,[],[],done,{i});
  emit(`Tìm giá trị nhỏ nhất từ vị trí ${i}.`,1,[],[min],done,{i,min});
  for(let j=i+1;j<n;j++){
   emit(`Xét phần tử tại vị trí j = ${j}.`,2,[j],[min],done,{i,j,min});
   comparisons++;
   emit(`So sánh ${a[j]} với giá trị nhỏ nhất hiện tại ${a[min]}.`,3,[j],[min],done,{i,j,min});
   if(a[j]<a[min]){
    min=j;
    emit(`Giá trị nhỏ nhất mới là ${a[min]}.`,4,[],[min],done,{i,j,min});
   }
  }
  swap(i,min);
  emit(`Đưa ${a[i]} về vị trí ${i}.`,5,[],[i,min],range(0,i+1),{i,min});
 }
}
if(type==='insertion'){
 for(let i=1;i<n;i++){
  const key=a[i];
  let j=i-1;
  heldKey={value:key,index:i};
  emit(`Giữ key = ${key}, tìm vị trí chèn.`,1,[i],[],range(0,i),{i,j});
  while(j>=0){
   comparisons++;
   emit(`So sánh ${a[j]} với key = ${key}.`,2,[j],[j+1],range(0,j).concat(range(j+2,i+1)),{i,j});
   if(a[j]<=key)break;
   const shiftedIndex=j;
   a[j+1]=a[j];
   writes++;
   heldKey={value:key,index:shiftedIndex};
   j--;
   emit(`Dịch ${a[shiftedIndex]} sang phải; key = ${key} đang được giữ riêng.`,3,[],[shiftedIndex],range(0,shiftedIndex).concat(range(shiftedIndex+1,i+1)),{i,j});
  }
  a[j+1]=key;
  writes++;
  heldKey=null;
  emit(`Chèn ${key} tại vị trí ${j+1}.`,4,[],[j+1],range(0,i+1),{i,j});
 }
}
if(type==='merge'){
 const sort=(l,r)=>{
  emit(`MergeSort(A, ${l}, ${r})`,0,range(l,r+1),[],[],{l,r});
  emit(l<r?`l < r: tiếp tục chia đoạn [${l}…${r}].`:`l < r sai: đoạn có tối đa một phần tử, dừng.`,1,range(l,r+1),[],[],{l,r});
  if(l>=r)return;
  const m=Math.floor((l+r)/2);
  const indices={l,r,mid:m};
  emit(`mid = ⌊(${l} + ${r}) / 2⌋ = ${m}.`,2,range(l,m+1),range(m+1,r+1),[],indices);
  emit(`Sắp xếp đoạn trái [${l}…${m}].`,3,range(l,m+1),[],[],indices);
  sort(l,m);
  emit(`Sắp xếp đoạn phải [${m+1}…${r}].`,4,range(m+1,r+1),[],[],indices);
  sort(m+1,r);
  const left=a.slice(l,m+1),right=a.slice(m+1,r+1),buffer=[];
  let i=0,j=0;
  while(i<left.length&&j<right.length){
   comparisons++;
   buffer.push(left[i]<=right[j]?left[i++]:right[j++]);
  }
  buffer.push(...left.slice(i),...right.slice(j));
  for(let k=0;k<buffer.length;k++){
   a[l+k]=buffer[k];writes++;
  }
  emit(`Merge(A, ${l}, ${m}, ${r}): đoạn [${l}…${r}] đã được trộn có thứ tự.`,5,range(l,r+1),[],[],indices);
 };
 sort(0,n-1);
}
if(type==='quick'){const done=[];const sort=(l,r)=>{if(l>r)return;if(l===r){done.push(l);emit(`Phần tử tại ${l} đã đúng vị trí.`,0,[],[],done);return}let pivot=a[r],i=l;emit(`Chọn pivot = ${pivot} ở vị trí ${r}.`,1,[],[r],done);for(let j=l;j<r;j++){comparisons++;emit(`So sánh ${a[j]} với pivot = ${pivot}.`,3,[j],[r],done);if(a[j]<=pivot){swap(i,j);emit('Đưa phần tử sang phía trái pivot.',4,[i,j],[r],done);i++}}swap(i,r);done.push(i);emit(`Pivot ${pivot} đã ở vị trí cuối cùng ${i}.`,5,[],[i],done);sort(l,i-1);sort(i+1,r)};sort(0,n-1)}
if(type==='heap'){let done=[];const heapify=(size,root)=>{let largest=root;for(const child of [2*root+1,2*root+2])if(child<size){comparisons++;emit(`So sánh con ${a[child]} với ${a[largest]}.`,5,[largest,child],[],done);if(a[child]>a[largest])largest=child}if(largest!==root){swap(root,largest);emit('Đổi chỗ để khôi phục max-heap.',6,[],[root,largest],done);heapify(size,largest)}};for(let i=Math.floor(n/2)-1;i>=0;i--)heapify(n,i);emit('Max-heap đã được xây dựng.',0);for(let end=n-1;end>0;end--){swap(0,end);done.push(end);emit(`Đưa giá trị lớn nhất ${a[end]} về cuối.`,2,[],[0],done);heapify(end,0)}}
function pushup(maxIndex,trace){
 const par=Math.floor((maxIndex-1)/2);
 trace?.(`par = ${par}`,1,par<0?[]:[par]);
 for(let i=par;i>=0;i--){
  const right=2*i+2;
  let tmp=2*i+1;
  trace?.(`i = ${i}`,2,[i],[],{i});
  trace?.(`tmp = ${tmp}`,3,[i],[tmp],{i,tmp});
  const hasRight=right<=maxIndex;
  if(hasRight)comparisons++;
  trace?.('Kiểm tra con phải.',4,hasRight?[i,right]:[i],[tmp],{i,tmp});
  if(hasRight&&a[tmp]<a[right]){
   tmp=right;
   trace?.(`tmp = ${tmp}`,5,[i],[tmp],{i,tmp});
  }
  comparisons++;
  trace?.('So sánh nút cha với con đã chọn.',6,[i],[tmp],{i,tmp});
  if(a[tmp]>a[i]){
   swap(tmp,i);
   trace?.('Đổi chỗ hai giá trị.',7,[i],[tmp],{i,tmp});
  }
 }
}
if(type==='pushup'){
 emit('PushUP(A, max_index)',0);
 pushup(n-1,(message,line,active,pivot,indices)=>emit(message,line,active,pivot,[],indices));
 emit('Đã duyệt hết các nút cha.',-1);
}
if(type==='heapPushup'){
 const done=[];
 emit('HeapSort(A, n)',0);
 for(let i=n-1;i>0;i--){
  emit(`i = ${i}`,1,[0,i],[],done,{end:i});
  pushup(i);
  emit(`PushUP(A, ${i})`,2,[],[0],done,{end:i});
  swap(0,i);
  done.push(i);
  emit(`Đưa ${a[i]} về vị trí ${i}.`,3,[0],[],done,{end:i});
 }
}
function pushdown(root,maxIndex,trace){
 let i=root;
 trace?.('i = root',1,[i],[],{i});
 while(true){
  const left=2*i+1,right=left+1;
  trace?.('Kiểm tra nút đang xét có con trái.',2,[i],[],{i});
  if(left>maxIndex)break;
  let tmp=left;
  trace?.(`tmp = ${tmp}`,3,[i],[tmp],{i,tmp});
  const hasRight=right<=maxIndex;
  if(hasRight)comparisons++;
  trace?.('Kiểm tra con phải.',4,hasRight?[i,right]:[i],[tmp],{i,tmp});
  if(hasRight&&a[tmp]<a[right]){
   tmp++;
   trace?.(`tmp = ${tmp}`,5,[i],[tmp],{i,tmp});
  }
  comparisons++;
  trace?.('So sánh nút đang xét với con đã chọn.',6,[i],[tmp],{i,tmp});
  if(a[i]<a[tmp]){
   swap(i,tmp);
   trace?.('Đổi chỗ hai giá trị.',7,[i],[tmp],{i,tmp});
   i=tmp;
   trace?.(`i = ${i}`,8,[i],[],{i});
  }else{
   trace?.('Nút đang xét đã lớn hơn hoặc bằng con đã chọn.',9,[i],[tmp],{i,tmp});
   trace?.('Dừng vòng lặp.',10,[i],[tmp],{i,tmp});
   break;
  }
 }
}
if(type==='pushdown'){
 emit('PushDown(A, root, max_i)',0);
 pushdown(0,n-1,(message,line,active,pivot,indices)=>emit(message,line,active,pivot,[],indices));
 emit('Đã hoàn thành PushDown.',-1);
}
if(type==='heapPushdown'){
 const par=Math.floor((n-2)/2);
 const done=[];
 emit('HeapSort(A, n)',0);
 emit(`par = ${par}`,1,[],[],done,{end:par});
 for(let i=par;i>=0;i--){
  emit(`i = ${i}`,2,[i],[],done,{end:i});
  pushdown(i,n-1);
  emit(`pushDown(A, ${i}, ${n-1})`,3,[i],[],done,{end:i});
 }
 for(let i=n-1;i>0;i--){
  emit(`i = ${i}`,4,[0,i],[],done,{end:i});
  swap(0,i);
  done.push(i);
  emit(`Đưa ${a[i]} về vị trí ${i}.`,5,[0],[],done,{end:i});
  pushdown(0,i-1);
  emit(`pushDown(A, 0, ${i-1})`,6,[0],[],done,{end:i});
 }
}
if(type==='pushup'||type==='pushdown'||type==='lomutoPartition'||type==='hoarePartition'){
 // A single pass or partition does not mark the array as sorted.
}else if(type==='bubbleBasic'&&options.bubblePasses===3&&n>4){
 emit('Đã chạy 3 lượt đầu. Ba phần tử cuối đã đúng vị trí; phần còn lại chưa được sắp xếp.',-1,[],[],range(n-3,n));
}else if(type==='selection'&&options.selectionEnd!==undefined&&options.selectionEnd<n-2){
 emit('Hoàn thành các lượt i = 0 đến '+options.selectionEnd+'. Các phần tử còn lại chưa được sắp xếp.',-1,[],[],range(0,Math.min(n,options.selectionEnd+1)));
}else{emit('Hoàn thành! Mảng đã được sắp xếp tăng dần.',-1,[],[],range(0,n))}return steps}

algorithms.linear={name:'Linear Search',time:'O(n)',space:'O(1)',stable:'Không cần',about:'Duyệt từ trái sang phải và so sánh từng phần tử với giá trị cần tìm. Dừng tại lần khớp đầu tiên hoặc khi hết mảng. Không yêu cầu mảng có thứ tự.',code:['for i = 0 đến n − 1','  if A[i] == target','    return i','return −1']};
algorithms.binary={name:'Binary Search',time:'O(log n)',space:'O(1)',stable:'Tăng dần',about:'Chỉ hoạt động trên mảng đã sắp xếp tăng dần. So sánh giá trị cần tìm với phần tử giữa, rồi loại bỏ một nửa phạm vi. Công cụ sắp xếp bản sao mảng trước khi tìm; các chỉ số hiển thị thuộc mảng đã sắp xếp. Khi trùng giá trị, có thể trả về bất kỳ vị trí khớp nào.',code:['left = 0; right = n − 1','while left ≤ right','  mid = (left + right) / 2','  if A[mid] == target: return mid','  if A[mid] < target: left = mid + 1','  else: right = mid − 1','return −1']};
function generateSearchSteps(input,type,target){
 if(type==='bst')return generateBSTSteps(input,target);
 const a=type==='binary'?[...input].sort((x,y)=>x-y):[...input],steps=[];let comparisons=0;
 const emit=(message,line,active=[],pivot=[],done=[],excluded=[],result=null)=>steps.push({a:[...a],message,line,active,pivot,done,excluded,comparisons,writes:0,result});
 emit(type==='binary'?`Đã sắp xếp bản sao mảng tăng dần. Tìm ${target} trong mảng này.`:`Tìm ${target} từ trái sang phải.`,-1);
 if(type==='linear'){for(let i=0;i<a.length;i++){comparisons++;emit(`So sánh A[${i}] = ${a[i]} với ${target}.`,1,[i],[],[],Array.from({length:i},(_,j)=>j));if(a[i]===target){emit(`Tìm thấy ${target} tại chỉ số ${i}.`,2,[],[],[i],Array.from({length:i},(_,j)=>j),i);return steps}}}
 else{let l=0,r=a.length-1;const excluded=()=>a.map((_,i)=>i).filter(i=>i<l||i>r);while(l<=r){let m=Math.floor((l+r)/2);emit(`Phạm vi [${l}…${r}], chọn mid = ${m}.`,2,[l,r],[m],[],excluded());comparisons++;emit(`So sánh A[${m}] = ${a[m]} với ${target}.`,3,[l,r],[m],[],excluded());if(a[m]===target){emit(`Tìm thấy ${target} tại chỉ số ${m} trong mảng đã sắp xếp.`,3,[],[],[m],excluded(),m);return steps}if(a[m]<target){l=m+1;emit(`${a[m]} < ${target}: loại nửa trái, left = ${l}.`,4,[],[],[],excluded())}else{r=m-1;emit(`${a[m]} > ${target}: loại nửa phải, right = ${r}.`,5,[],[],[],excluded())}}}
 emit(`Không tìm thấy ${target} trong mảng.`,type==='linear'?3:6,[],[],[],a.map((_,i)=>i),-1);return steps;
}

algorithms.bst={name:'Binary Search Tree',time:'O(h)',space:'O(n)*',stable:'Không cần',about:'Dựng cây theo thứ tự các phần tử trong mảng: giá trị nhỏ hơn đi trái, lớn hơn hoặc bằng đi phải. Tìm từ gốc, chỉ theo một nhánh ở mỗi bước. Giá trị trùng được chèn bên phải. Tìm kiếm mất O(h), với h là chiều cao cây: O(log n) khi cân bằng, O(n) khi cây lệch. *Lưu cây tốn O(n); tìm kiếm lặp dùng O(1) bộ nhớ phụ. Thống kê so sánh chỉ tính giai đoạn tìm kiếm.',code:['node = root','while node ≠ null','  if target == node.value: return node.index','  if target < node.value','    node = node.left','  else: node = node.right','return −1']};
function generateBSTSteps(input,target){
 const nodes=input.map((value,index)=>({value,index,left:null,right:null}));
 for(let i=1;i<nodes.length;i++){let current=0;while(true){const side=nodes[i].value<nodes[current].value?'left':'right';if(nodes[current][side]===null){nodes[current][side]=i;break}current=nodes[current][side]}}
 let current=nodes.length?0:null,comparisons=0;const steps=[],path=[];
 const emit=(message,line,active=[],done=[],result=null)=>steps.push({a:[...input],tree:nodes,message,line,active,pivot:[],done,excluded:[],path:[...path],comparisons,writes:0,result});
 emit(`Cây được dựng theo thứ tự mảng. Bắt đầu tìm ${target} từ gốc.`,0);
 while(current!==null){path.push(current);comparisons++;const node=nodes[current];emit(`So sánh ${target} với nút ${node.value} (A[${current}]).`,2,[current]);if(target===node.value){emit(`Tìm thấy ${target} tại nút A[${current}].`,2,[],[current],current);return steps}const left=target<node.value,side=left?'left':'right';emit(`${target} ${left?'<':'>'} ${node.value}: đi sang ${left?'trái':'phải'}.`,left?4:5,[current]);current=node[side]}
 emit(`Gặp nhánh rỗng. Không tìm thấy ${target} trong cây.`,6,[],[],-1);return steps;
}

// Merge simulation algorithm.
const mergeCode=['Merge(A, l, mid, r)','  i = l','  j = mid + 1','  v = l','  while (i <= mid && j <= r)','    if (A[i] <= A[j])','      C[v] = A[i]','      i++','    else','      C[v] = A[j]','      j++','    v++','  while (i <= mid)','    C[v] = A[i]','    i++','    v++','  while (j <= r)','    C[v] = A[j]','    j++','    v++','  return C'];
function mergeSteps(arr,l,mid,r){
 const out=Array(arr.length).fill(null),steps=[];let i=null,j=null,v=null;
 const emit=(line,message,messageEn)=>steps.push({line,message,messageEn,i,j,v,c:[...out]});
 emit(0,'Hai đoạn đầu vào đã được sắp xếp.','Both input ranges are sorted.');i=l;emit(1,'Khởi tạo i ở đầu đoạn trái.','Initialize i at the start of the left range.');j=mid+1;emit(2,'Khởi tạo j ở đầu đoạn phải.','Initialize j at the start of the right range.');v=l;emit(3,'Khởi tạo vị trí ghi v trong C.','Initialize the write position v in C.');
 while(true){emit(4,'Kiểm tra cả hai đoạn còn phần tử.','Check whether both ranges have elements left.');if(!(i<=mid&&j<=r))break;
 emit(5,`So sánh A[${i}] = ${arr[i]} và A[${j}] = ${arr[j]}.`,`Compare A[${i}] = ${arr[i]} and A[${j}] = ${arr[j]}.`);
 if(arr[i]<=arr[j]){out[v]=arr[i];emit(6,`Ghi ${arr[i]} từ đoạn trái vào C[${v}].`,`Write ${arr[i]} from the left range to C[${v}].`);i++;emit(7,'Tăng i.','Increment i.');}
 else{emit(8,'Phần tử ở đoạn phải nhỏ hơn.','The element in the right range is smaller.');out[v]=arr[j];emit(9,`Ghi ${arr[j]} từ đoạn phải vào C[${v}].`,`Write ${arr[j]} from the right range to C[${v}].`);j++;emit(10,'Tăng j.','Increment j.');}
 v++;emit(11,'Tăng v.','Increment v.');}
 while(true){emit(12,'Kiểm tra phần còn lại của đoạn trái.','Check for remaining elements in the left range.');if(i>mid)break;out[v]=arr[i];emit(13,`Chép ${arr[i]} vào C[${v}].`,`Copy ${arr[i]} to C[${v}].`);i++;emit(14,'Tăng i.','Increment i.');v++;emit(15,'Tăng v.','Increment v.');}
 while(true){emit(16,'Kiểm tra phần còn lại của đoạn phải.','Check for remaining elements in the right range.');if(j>r)break;out[v]=arr[j];emit(17,`Chép ${arr[j]} vào C[${v}].`,`Copy ${arr[j]} to C[${v}].`);j++;emit(18,'Tăng j.','Increment j.');v++;emit(19,'Tăng v.','Increment v.');}
 emit(20,'Trả về C: hai đoạn đã được trộn thành một đoạn có thứ tự.','Return C. Both ranges have been merged into one sorted range.');return steps;
}

// Sort deck.
function initSortDeck() {
  // Fit dense source slides within the shared 1280 × 720 canvas.
  (() => {
    function fitSourceContent() {
      for (const slide of document.querySelectorAll('.sort-slide')) {
        const body = slide.querySelector('.sort-body');
        if (!body || !body.querySelector('.sort-text')) continue;
        const original = slide.getAttribute('style');
        Object.assign(slide.style, {display:'block',position:'absolute',visibility:'hidden',transform:'none'});
        const text = body.querySelector('.sort-text');
        for (const child of text.children) child.style.zoom = '';
        let factor = 1;
        for (let attempt = 0; attempt < 8; attempt++) {
          const height = text.scrollHeight;
          const widest = Math.max(text.clientWidth, ...Array.from(text.querySelectorAll('pre')).map(el => el.scrollWidth));
          if (height <= body.clientHeight + 1 && widest <= text.clientWidth + 1) break;
          factor *= Math.min(.96, body.clientHeight / height, text.clientWidth / widest);
          for (const child of text.children) child.style.zoom = factor;
        }
        if (original === null) slide.removeAttribute('style'); else slide.setAttribute('style', original);
      }
    }
    if (document.fonts) document.fonts.ready.then(fitSourceContent); else fitSourceContent();
  })();

  // Reveal the sorted row one value at a time before advancing the deck.
  (() => {
    const example = document.querySelector('.sort-slide[data-source-slide="4"]');
    const row = Array.from(example.querySelectorAll('.sort-reveal-number'))
      .sort((a, b) => Number(a.getAttribute('x')) - Number(b.getAttribute('x')));
    const sources = Array.from(example.querySelectorAll('svg text:not(.sort-reveal-number)'));
    const sourceForNumber = row.map(number => sources.find(source =>
      source.textContent.trim() === number.textContent.trim()));
    const exampleIndex = Array.from(document.querySelectorAll('.slide')).indexOf(example);
    let revealed = 0;
    let wasActive = example.classList.contains('active');
    function render() {
      row.forEach((number, index) => {
        const visible = index < revealed;
        number.setAttribute('visibility', visible ? 'visible' : 'hidden');
        number.setAttribute('aria-hidden', String(!visible));
        const source = sourceForNumber[index];
        if (source) {
          source.setAttribute('visibility', visible ? 'hidden' : 'visible');
          source.setAttribute('aria-hidden', String(visible));
        }
      });
    }
    window.presentationStep = (from, to) => {
      if (from !== exampleIndex) return false;
      if (to === from + 1 && revealed < row.length) {
        revealed++;
        render();
        return true;
      }
      if (to === from - 1 && revealed > 0) {
        revealed--;
        render();
        return true;
      }
      return false;
    };
    document.addEventListener('slidechange', () => {
      const active = example.classList.contains('active');
      if (active && !wasActive) { revealed = 0; render(); }
      wasActive = active;
    });
    render();
  })();

  (() => {
   const frames = [...document.querySelectorAll('iframe.sort-simulation')];
   document.addEventListener('slidechange', () => {
    for(const frame of frames)if(!frame.closest('.slide').classList.contains('active'))frame.contentWindow?.postMessage({type:'selection-pause'},location.protocol==='file:'||location.origin==='null'?'*':location.origin);
   });
   window.addEventListener('message',event=>{
    if(event.origin!==location.origin||event.data?.type!=='selection-slide'||![1,-1].includes(event.data.delta))return;
    const frame=frames.find(frame=>frame.contentWindow===event.source&&frame.closest('.slide').classList.contains('active'));
    if(frame)go(current+event.data.delta);
   });

  })();
}

// Introduction deck.
function initIntroductionDeck() {
  {
    const slides = [...document.querySelectorAll('#deck .slide')];
    const reveals = new Map(slides.flatMap((slide, index) => {
      const parts = [...slide.querySelectorAll('.intro-reveal')];
      return parts.length ? [[index, parts]] : [];
    }));

    function showStep(parts, step) {
      parts.forEach((part, index) => {
        if (index < step) part.removeAttribute('aria-hidden');
        else part.setAttribute('aria-hidden', 'true');
      });
    }

    window.presentationStep = (from, to) => {
      const parts = reveals.get(from);
      if (!parts || Math.abs(to - from) !== 1) return false;
      const step = window.deckRemote.step() + Math.sign(to - from);
      if (step < 0 || step > parts.length) return false;
      showStep(parts, step);
      return true;
    };

    for (const [index, parts] of reveals) {
      showStep(parts, 0);
      slides[index].addEventListener('click', () => {
        if (window.deckRemote.step() < parts.length) window.deckRemote.go(index + 1);
      });
    }

    document.addEventListener('slidechange', () => {
      for (const [index, parts] of reveals) {
        if (index !== window.deckRemote.current()) showStep(parts, 0);
      }
    });
  }
}

// Sorting and searching simulation.
function initSelectionSimulation() {
  const requestedAlgorithm=new URLSearchParams(location.search).get('algorithm');
  const showBubbleIndices=new URLSearchParams(location.search).has('bubble-indices');
  const initialAlgorithm=['selection','bubble','bubbleBasic','insertion','merge','heap','pushup','heapPushup','pushdown','heapPushdown','quick','quickDivide','lomutoPartition','quickLomuto','hoarePartition','quickHoareSort'].includes(requestedAlgorithm)?requestedAlgorithm:'selection';
  document.body.classList.toggle('hoare-partition',initialAlgorithm==='hoarePartition');
  const usesIndexedTree=algorithm=>['pushup','heapPushup','pushdown','heapPushdown'].includes(algorithm);
  const usesHeapTree=algorithm=>algorithm==='heap'||usesIndexedTree(algorithm);
  document.body.classList.toggle('heap-simulation',usesHeapTree(initialAlgorithm));
  if(usesHeapTree(initialAlgorithm))document.querySelector('.lab').insertBefore(document.getElementById('heap-view'),document.getElementById('chart'));
  // Biến thể mã giả dành riêng cho slide sao chép.
  const selectionOptions=new URLSearchParams(location.search).get('selection-code-end')==='2'?{selectionEnd:2}:{};
  if(selectionOptions.selectionEnd===2)algorithms.selection.code[0]='for i = 0 đến 2';
  if(new URLSearchParams(location.search).get('bubble-passes')==='3'){
   selectionOptions.bubblePasses=3;
   algorithms.bubbleBasic.code[0]='for end = n − 1 đến n - 3';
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
      number.textContent=value;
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
    svg.setAttribute('viewBox',`0 0 ${width} ${height}`);svg.style.minWidth='0';svg.style.width='100%';svg.style.height='auto';svg.style.aspectRatio=width+' / '+height;svg.setAttribute('preserveAspectRatio','xMidYMid meet');
    const points=Array.from({length:size},(_,i)=>{const level=Math.floor(Math.log2(i+1)),offset=i-(Math.pow(2,level)-1);return {x:(offset+.5)*width/Math.pow(2,level),y:36+level*80}});
    function add(tag,attrs,text,parent=svg){const el=document.createElementNS(ns,tag);for(const [key,value]of Object.entries(attrs))el.setAttribute(key,value);if(text!==undefined)el.textContent=text;parent.append(el);return el}
    for(let i=1;i<size;i++){const parent=Math.floor((i-1)/2);add('line',{x1:points[parent].x,y1:points[parent].y,x2:points[i].x,y2:points[i].y,class:'heap-edge'+(s.active.includes(i)&&s.active.includes(parent)?' highlighted':'')})}
    points.forEach((point,i)=>{const group=add('g',{class:'heap-node'+(s.pivot.includes(i)?' pivot':s.active.includes(i)?' active':''),'aria-label':`Nút ${i}, giá trị ${s.a[i]}`});add('title',{},`A[${i}] = ${s.a[i]}`,group);add('circle',{cx:point.x,cy:point.y,r:22},undefined,group);add('text',{x:point.x,y:point.y+5,'text-anchor':'middle',class:'heap-value'},s.a[i],group);add('text',{x:point.x,y:point.y+36,'text-anchor':'middle',class:'heap-index'},s.arrayIndices?.i===i?`i = ${i}`:s.arrayIndices?.tmp===i?`tmp = ${i}`:i,group)});
    if(!size)add('text',{x:width/2,y:48,'text-anchor':'middle',class:'heap-empty'},'Heap đã rỗng — mảng đã có thứ tự.');
    $('heap-sorted').replaceChildren(...s.a.slice(size).map((value,k)=>{const el=document.createElement('span');el.className='heap-chip';el.textContent=value;el.title=`A[${size+k}]`;return el}));
    if(!s.done.length)$('heap-sorted').textContent='Chưa có phần tử';
  }
  const $=id=>document.getElementById(id);let category='sorting',target=54,lastTypes={sorting:initialAlgorithm,searching:'linear'};let type=initialAlgorithm,input=initialAlgorithm==='pushdown'?[9,67,82,60,54,31,42,23,18,12]:[42,18,67,9,54,31,82,23,60,12],steps=[],position=0,timer=null;
  if(initialAlgorithm==='pushdown')$('array').value=input.join(', ');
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
  function render(){const s=steps[position],max=Math.max(...input);renderHeap(s);renderBST(s);const showPassIndices=type==='selection'||(showBubbleIndices&&(type==='bubbleBasic'||type==='bubble'))||type==='quickDivide'||type==='lomutoPartition'||type==='hoarePartition'||type==='merge';$('chart').classList.toggle('with-pass-indices',showPassIndices);$('chart').classList.toggle('insertion-chart',type==='insertion');const chartStyle=getComputedStyle($('chart'));const plotHeight=$('chart').clientHeight-parseFloat(chartStyle.paddingTop)-parseFloat(chartStyle.paddingBottom);const bars=s.a.map((v,i)=>{const lifted=type==='insertion'&&s.heldKey?.index===i;if(lifted)v=s.heldKey.value;const bar=document.createElement('div');bar.className='bar'+(s.pivot.includes(i)?' pivot':s.active.includes(i)?(type==='quickDivide'&&s.line===2?' smaller':' active'):s.done.includes(i)?' done':s.excluded?.includes(i)?' excluded':'');if(lifted){bar.classList.add('held-key');bar.style.setProperty('--key-offset',`${plotHeight*(1-Math.max(3,v/max*100)/100)+100}px`);}bar.style.height=`${Math.max(3,v/max*100)}%`;const value=document.createElement('b');value.textContent=v;const index=renderArrayIndex(i,type==='insertion'||showPassIndices?s.arrayIndices:null);bar.append(value,index);bar.setAttribute('aria-label',`Vị trí ${i}: ${v}`);return bar});
  if(type==='insertion'||type==='lomutoPartition'||type==='hoarePartition'){
   bars.unshift(renderBoundaryIndex(-1,s.arrayIndices));
  }
  if(type==='hoarePartition')bars.push(renderBoundaryIndex(s.a.length,s.arrayIndices));
  $('chart').replaceChildren(...bars);
  $('comparisons').textContent=s.comparisons;$('writes').textContent=s.writes;$('step-count').textContent=`${position} / ${steps.length-1}`;timeline.value=position;if(type==='selection')timeline.style.setProperty('--simulation-progress', `${100*position/Math.max(1,steps.length-1)}%`);$('prev').disabled=position===0;$('next').disabled=position===steps.length-1;document.querySelectorAll('.code-line').forEach(el=>el.classList.toggle('highlight',Number(el.dataset.sourceLine)===s.line))}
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
  const controls = document.querySelector('.data-row');
  const layout = document.querySelector('.layout');
  const simulation = layout.querySelector('.lab');
  const labHead = simulation.querySelector('.lab-head');
  const legend = simulation.querySelector('.legend');
  const timeline = $('timeline');
  function placeControls() {
   const selection = type==='selection';
   $('state').hidden = selection;
   if(selection && controls.parentElement!==layout){
    labHead.append(legend);
    simulation.prepend(timeline);
    layout.append(controls);
   }else if(!selection && controls.parentElement===layout){
    layout.before(controls);
    controls.querySelector('.shortcuts').before(timeline);
    simulation.append(legend);
   }
  }
  function setup(){placeControls();$('code').classList.toggle('pushup-code',usesIndexedTree(type));$('code').classList.toggle('pushdown-code',type==='pushdown');pause();position=0;steps=category==='searching'?generateSearchSteps(input,type,target):generateSteps(input,type,selectionOptions);const algo=algorithms[type];$('about-title').textContent=algo.name;$('about').textContent=algo.about;for(const k of ['time','space','stable'])$(k).textContent=algo[k];$('code').replaceChildren(...pseudocodeSource(type,algo.code).flatMap(({text,sourceLine})=>{const indent=text.match(/^\s*/)[0];return ((type==='lomutoPartition'||usesIndexedTree(type))?[text]:text.split(';')).flatMap(part=>{const statement=part.trim();const conditional=statement.match(/^((?:if\b.*|else)):\s*(.+)$/);return conditional?[{text:indent+conditional[1],sourceLine},{text:indent+'  '+conditional[2],sourceLine}]:[{text:indent+statement,sourceLine}]})}).map(({text,sourceLine},i)=>{const el=document.createElement('div');el.className='code-line';el.dataset.sourceLine=sourceLine;const n=document.createElement('span');n.className='code-number';n.textContent=String(i+1);const tokens=highlightPseudocode(text);if(usesIndexedTree(type)){const statement=document.createElement('span');statement.className='pushup-statement';statement.append(...tokens);el.append(n,statement)}else el.append(n,...tokens);return el}));$('timeline').max=steps.length-1;document.querySelectorAll('#algos button').forEach(b=>b.classList.toggle('selected',b.dataset.algo===type));updateCategoryUI();render();pause()}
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
  $('apply').onclick=()=>{const raw=$('array').value.trim(),tokens=raw.split(/[\s,;]+/);if(!raw||tokens.length<2||tokens.length>40||tokens.some(x=>!/^\d+$/.test(x)||Number(x)<1||Number(x)>999)){$('error').textContent='Nhập 2–40 số nguyên từ 1 đến 999, cách nhau bằng dấu phẩy hoặc khoảng trắng.';return}if(category==='searching'&&!readTarget())return;input=tokens.map(Number);$('error').textContent='';setup()};
  $('random-array').onclick=()=>{
   const raw=type==='selection'?String(input.length):$('array-count').value.trim(),count=Number(raw);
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
   if(editable&&['arrowleft','arrowright','e','v'].includes(key))return;
   if(key==='p'){
    if(editable||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    e.preventDefault();
    if(!e.repeat)$('pseudocodeToggle').click();
    return;
   }
   // Delegate shortcuts to the same handler used outside this iframe.
   if(window.parent!==window){
    try{if(window.parent.handlePresentationKey){window.parent.handlePresentationKey(e);return;}}catch{}
    if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.isComposing&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageUp','PageDown','Home','End','-','=',' ','n','o','f','l','p','c','e','v','Escape'].includes(e.key.length===1?e.key.toLowerCase():e.key)){
     e.preventDefault();e.stopImmediatePropagation();
     window.parent.postMessage({type:'presentation-key',key:e.key,code:e.code,shiftKey:e.shiftKey},'*');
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

  const pseudocodeToggle = document.getElementById('pseudocodeToggle');
  const pseudocode = document.getElementById('code');
  pseudocodeToggle.addEventListener('click', () => {
    pseudocode.hidden = !pseudocode.hidden;
    pseudocodeToggle.setAttribute('aria-expanded', String(!pseudocode.hidden));
  });

  // Mở sẵn mã giả khi slide yêu cầu.
  if (new URLSearchParams(location.search).get('pseudocode') === 'open') {
    pseudocode.hidden = false;
    pseudocodeToggle.setAttribute('aria-expanded', 'true');
  }

  window.addEventListener('message', event => {
   const localFile=location.protocol==='file:'&&['null','file://'].includes(event.origin);
   if(event.source!==window.parent||(event.origin!==location.origin&&!localFile))return;
   if(event.data?.type==='selection-pseudocode')pseudocodeToggle.click();
   if(event.data?.type==='selection-play')play();
   if(event.data?.type==='selection-speed'&&[1,-1].includes(event.data.delta))changeSpeed(event.data.delta);
   if(event.data?.type==='selection-step'&&[1,-1].includes(event.data.delta))move(event.data.delta);
  });
}

function highlightPseudocode(text){
 const keywords=new Set(['for','if','else','while','return','and','or','do','break','đến','xuống']);
 const literals=new Set(['true','false','null']);
 return Array.from(text.matchAll(/\s+|[\p{L}_][\p{L}\p{N}_]*|\d+(?:\.\d+)?|[<>=!≤≥≠+−*/]+|./gu),match=>{
  const token=match[0];
  let kind=keywords.has(token)?'keyword':literals.has(token)?'literal':/^\d/.test(token)?'number':/^[<>=!≤≥≠+−*/]+$/.test(token)?'operator':/^[\p{L}_]/u.test(token)?(text.slice(match.index+token.length).trimStart().startsWith('(')?'function':'variable'):null;
  if(!kind)return document.createTextNode(token);
  const span=document.createElement('span');span.className='syntax-'+kind;span.textContent=token;return span;
 });
}

// Merge simulation.
function initMergeSimulation() {
  const $=id=>document.getElementById(id);let arr=[],mid,steps=[],position=0,timer=null;
  mergeCode.forEach((text,i)=>{const row=document.createElement('div');row.className='line';const n=document.createElement('span');n.className='number';n.textContent=i+1;row.append(n,...highlightPseudocode(text));$('code').append(row);});
  function stop(){clearTimeout(timer);timer=null;$('play').textContent='▶ Chạy mô phỏng';}
  function cells(target,values,s,source){target.replaceChildren(...values.map((value,k)=>{const el=document.createElement('div');el.className='cell'+(source?(k<=mid?' left':' right'):'');const pointer=source?(k===s.i&&s.i<=mid?'i':'')+(k===s.j&&s.j<arr.length?'j':''):(k===s.v?'v':'');if(pointer)el.classList.add('current');const p=document.createElement('div');p.className='pointer';p.textContent=pointer;const v=document.createElement('div');v.className='value';v.textContent=value??'·';const index=document.createElement('div');index.className='index';index.textContent=k;el.append(p,v,index);return el;}));}
  function render(){const s=steps[position];cells($('arr'),arr,s,true);cells($('out'),s.c,s,false);$('vars').textContent=`l=0  mid=${mid}  r=${arr.length-1}  i=${s.i??'—'}  j=${s.j??'—'}  v=${s.v??'—'}`;showMessage();$('count').textContent=`${position} / ${steps.length-1}`;$('timeline').value=position;$('prev').disabled=position===0;$('next').disabled=position===steps.length-1;document.querySelectorAll('.line').forEach((el,i)=>el.classList.toggle('active',i===s.line));}
  function showMessage(){
   const step=steps[position];
   $('message').textContent=document.documentElement.lang==='en'?step.messageEn:step.message;
  }
  document.addEventListener('presentationlanguagechange',showMessage);
  function apply(){stop();const parse=id=>$(id).value.trim().split(/[\s,]+/).map(Number);const l=parse('leftInput'),r=parse('rightInput');if([l,r].some(a=>!a.length||a.length>10||a.some(x=>!Number.isFinite(x))||a.some((x,i)=>i&&x<a[i-1]))){$('error').textContent='Mỗi đoạn cần 1–10 số theo thứ tự tăng dần.';return;}$('error').textContent='';arr=l.concat(r);mid=l.length-1;steps=mergeSteps(arr,0,mid,arr.length-1);position=0;$('timeline').max=steps.length-1;render();}
  function move(delta){stop();position=Math.max(0,Math.min(steps.length-1,position+delta));render();}
  function tick(){if(position<steps.length-1){position++;render();}if(position===steps.length-1){stop();return;}timer=setTimeout(tick,700/Number($('speed').value));}
  function play(){if(timer){stop();return;}if(position===steps.length-1){position=0;render();}$('play').textContent='Ⅱ Tạm dừng';timer=setTimeout(tick,700/Number($('speed').value));}
  $('play').onclick=play;$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);$('reset').onclick=()=>{stop();position=0;render();};$('apply').onclick=apply;$('timeline').oninput=()=>{stop();position=Number($('timeline').value);render();};
  function togglePseudocode(){
   const code=$('code');
   code.hidden=!code.hidden;
  }
  document.addEventListener('keydown',e=>{
   if(e.target.matches('input,select,textarea')||e.target.isContentEditable)return;
   if(e.key.toLowerCase()==='p'){
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    e.preventDefault();
    if(!e.repeat)togglePseudocode();
    return;
   }
   if(['arrowleft','arrowright','e','v'].includes(e.key.toLowerCase())&&window.parent!==window){
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    e.preventDefault();
    const parentOrigin=location.protocol==='file:'||location.origin==='null'?'*':location.origin;
    window.parent.postMessage({type:'presentation-key',key:e.key},parentOrigin);
    return;
   }
   if(['ArrowUp','ArrowDown',' '].includes(e.key)){
    e.preventDefault();
    if(e.key===' ')play();
    else move(e.key==='ArrowUp'?-1:1);
   }
  });
  window.addEventListener('message',e=>{if(e.source!==parent)return;const local=location.protocol==='file:'&&['null','file://'].includes(e.origin);if(e.origin!==location.origin&&!local)return;if(e.data?.type==='selection-pseudocode')togglePseudocode();if(e.data?.type==='selection-pause')stop();if(e.data?.type==='selection-play')play();if(e.data?.type==='selection-step'&&[1,-1].includes(e.data.delta))move(e.data.delta);if(e.data?.type==='selection-speed'&&[1,-1].includes(e.data.delta))$('speed').selectedIndex=Math.max(0,Math.min(3,$('speed').selectedIndex+e.data.delta));});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});apply();
}

// Counting Sort simulation.
function initCountingSimulation() {
  const cumulative = new URLSearchParams(location.search).get('variant') === 'cumulative';
  const input = [3, 0, 2, 3, 0, 2, 3, 2, 0, 3, 3, 0, 2, 2, 3];
  const k = Math.max(...input);
  const count = Array(k + 1).fill(0);
  const output = Array(input.length).fill(null);
  const steps = [];
  let index = null;
  let afterCumulative;

  function record(line, i = null, j = null, value = null, outputCell = null) {
    steps.push({line, i, j, index, value, outputCell, count: [...count], output: [...output]});
  }

  record(1);
  for (let i = 0; i <= input.length; i++) {
    record(2, i, null, input[i] ?? null);
    if (i === input.length) break;
    const value = input[i];
    count[value]++;
    record(3, i, null, value);
  }
  const frequencies = [...count];
  if (cumulative) {
    for (let i = 1; i <= k + 1; i++) {
      record(4, i, null, i <= k ? i : null);
      if (i > k) break;
      count[i] += count[i - 1];
      record(5, i, null, i);
    }
    afterCumulative = steps.length - 1;
    for (let i = input.length - 1; i >= -1; i--) {
      record(6, i, null, input[i] ?? null);
      if (i < 0) break;
      const j = input[i];
      record(7, i, j, j);
      count[j]--;
      record(8, i, j, j, count[j]);
      output[count[j]] = j;
      record(9, i, j, j, count[j]);
    }
    record(10);
  } else {
    index = 0;
    record(4);
    for (let i = 0; i <= k + 1; i++) {
      record(5, i, null, i <= k ? i : null);
      if (i > k) break;
      for (let j = 0; j <= count[i]; j++) {
        record(6, i, j, i);
        if (j === count[i]) break;
        const written = index;
        output[index] = i;
        record(7, i, j, i, written);
        index++;
        record(8, i, j, i, written);
      }
    }
    record(9);
  }

  const byId = id => document.getElementById(id);
  const code = byId('code');
  if (cumulative) {
    code.replaceChildren(byId('cumulative-code').content.cloneNode(true));
    byId('count-after-snapshot').hidden = false;
  }
  const lines = [...code.querySelectorAll('.line')];
  for (const line of lines) {
    const text = line.querySelector('.code-text');
    text.replaceChildren(...highlightPseudocode(text.textContent));
  }
  const playButton = byId('play');
  const previous = byId('prev');
  const next = byId('next');
  const speed = byId('speed');
  const timeline = byId('timeline');
  const last = steps.length - 1;
  let position = 0;
  let timer = null;

  function renderCells(target, values, active, isOutput = false) {
    target.replaceChildren(...values.map((value, cellIndex) => {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.classList.toggle('current', cellIndex === active);
      cell.classList.toggle('filled', isOutput && value !== null);
      const contents = document.createElement('div');
      contents.className = 'value';
      contents.textContent = value ?? '·';
      const label = document.createElement('div');
      label.className = 'index';
      label.textContent = cellIndex;
      cell.append(contents, label);
      return cell;
    }));
  }

  function render() {
    const step = steps[position];
    const reading = step.line === 2 || step.line === 3 ||
      (cumulative && step.line >= 6 && step.line <= 9);
    renderCells(byId('input'), input, reading ? step.i : null);
    const accumulating = cumulative && (step.line === 4 || step.line === 5);
    renderCells(byId('frequencies'), accumulating ? frequencies : step.count, accumulating ? null : step.value);
    if (cumulative) {
      const cumulativeCount = accumulating ? step.count : steps[afterCumulative].count;
      const visibleCount = accumulating || position >= afterCumulative ? cumulativeCount : Array(k + 1).fill(null);
      renderCells(byId('count-after'), visibleCount, accumulating ? step.value : null);
    }
    renderCells(byId('output'), step.output, step.outputCell, true);
    const positionLabel = cumulative ? 'C[j]' : 'index';
    const positionValue = cumulative ? step.count[step.j] : step.index;
    byId('vars').textContent =
      `k = ${k}   i = ${step.i ?? '—'}   j = ${step.j ?? '—'}   ${positionLabel} = ${positionValue ?? '—'}`;
    byId('count').textContent = `${position + 1} / ${steps.length}`;
    timeline.value = position;
    previous.disabled = position === 0;
    next.disabled = position === last;
    lines.forEach((line, i) => {
      const active = i + 1 === step.line;
      line.classList.toggle('active', active);
      if (active) line.setAttribute('aria-current', 'step');
      else line.removeAttribute('aria-current');
    });
  }

  function updatePlayButton(playing) {
    playButton.textContent = playing ? 'Ⅱ' : '▶';
    playButton.setAttribute('aria-label', playing ? 'Tạm dừng mô phỏng' : 'Chạy mô phỏng');
  }

  function stop() {
    clearTimeout(timer);
    timer = null;
    updatePlayButton(false);
  }

  function jump(value) {
    stop();
    position = Math.max(0, Math.min(last, value));
    render();
  }

  function tick() {
    position++;
    render();
    if (position === last) stop();
    else timer = setTimeout(tick, 550 / Number(speed.value));
  }

  function play() {
    if (timer !== null) {
      stop();
      return;
    }
    if (position === last) {
      position = 0;
      render();
    }
    updatePlayButton(true);
    timer = setTimeout(tick, 550 / Number(speed.value));
  }

  function togglePseudocode() {
    code.hidden = !code.hidden;
  }

  byId('reset').onclick = () => jump(0);
  previous.onclick = () => jump(position - 1);
  next.onclick = () => jump(position + 1);
  playButton.onclick = play;
  timeline.max = last;
  timeline.oninput = () => jump(Number(timeline.value));

  const parentOrigin = location.protocol === 'file:' || location.origin === 'null' ? '*' : location.origin;
  document.addEventListener('keydown', event => {
    if (event.target.matches('input, select, textarea') || event.altKey || event.ctrlKey ||
        event.metaKey || event.isComposing) return;
    const key = event.key.toLowerCase();
    if (key === ' ' && event.target.matches('button')) return;
    if (key === 'arrowup' || key === 'arrowdown') jump(position + (key === 'arrowdown' ? 1 : -1));
    else if (key === ' ') play();
    else if (key === 'p' && !event.repeat) togglePseudocode();
    else if (['arrowleft', 'arrowright', 'e', 'v'].includes(key)) {
      if (parent === window) return;
      parent.postMessage({type: 'presentation-key', key: event.key}, parentOrigin);
    } else return;
    event.preventDefault();
  });

  window.addEventListener('message', event => {
    if (event.source !== parent || (parentOrigin !== '*' && event.origin !== parentOrigin)) return;
    const {type, delta} = event.data ?? {};
    if (type === 'selection-pause') stop();
    if (type === 'selection-play') play();
    if (type === 'selection-pseudocode') togglePseudocode();
    if (type === 'selection-step' && (delta === -1 || delta === 1)) jump(position + delta);
    if (type === 'selection-speed' && (delta === -1 || delta === 1)) {
      speed.selectedIndex = Math.max(0, Math.min(speed.options.length - 1, speed.selectedIndex + delta));
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  render();
}

// Shared simulation language.
function initSimulationLanguage() {
  {
    const root = document.documentElement;
    const attributes = ['aria-label', 'title', 'placeholder'];
    const originals = new WeakMap();

    function localize(node, key, value, write) {
      let saved = originals.get(node);
      let entry = saved?.[key];
      if (!entry || entry.rendered !== value) {
        const label = value.trim().replace(/\s+/g, ' ');
        const en = Object.hasOwn(presentationTranslations.en, label) ? presentationTranslations.en[label] : undefined;
        const vi = Object.hasOwn(presentationTranslations.vi, label) ? presentationTranslations.vi[label] : undefined;
        if (en === undefined && vi === undefined) return;
        if (!saved) originals.set(node, saved = {});
        saved[key] = entry = {
          en: en === undefined ? value : value.replace(/\S[\s\S]*\S|\S/, () => en),
          vi: vi === undefined ? value : value.replace(/\S[\s\S]*\S|\S/, () => vi)
        };
      }
      entry.rendered = entry[root.lang];
      if (value !== entry.rendered) write(entry.rendered);
    }

    function translate(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (!node.parentElement?.closest('script, style')) {
          localize(node, 'text', node.data, value => { node.data = value; });
        }
      } else if (node.nodeType === Node.ELEMENT_NODE && !node.matches('script, style')) {
        for (const name of attributes) {
          if (node.hasAttribute(name)) {
            localize(node, name, node.getAttribute(name), value => node.setAttribute(name, value));
          }
        }
        node.childNodes.forEach(translate);
      }
    }

    const observer = new MutationObserver(records => {
      observer.disconnect();
      for (const record of records) {
        if (record.type === 'childList') record.addedNodes.forEach(translate);
        else translate(record.target);
      }
      observe();
    });

    function observe() {
      observer.observe(root, { subtree: true, childList: true, characterData: true,
        attributes: true, attributeFilter: attributes });
    }

    function setLanguage(language) {
      observer.disconnect();
      root.lang = language;
      translate(root);
      observe();
      document.dispatchEvent(new Event('presentationlanguagechange'));
    }

    window.addEventListener('message', event => {
      const localFile = location.protocol === 'file:' && ['null', 'file://'].includes(event.origin);
      if (event.source !== parent || (event.origin !== location.origin && !localFile)) return;
      const { type, language } = event.data ?? {};
      if (type === 'presentation-language' && (language === 'en' || language === 'vi')) {
        setLanguage(language);
      }
    });
    observe();
  }
}

if (typeof module !== 'undefined' && typeof document === 'undefined') {
  module.exports = {algorithms, generateSteps, generateSearchSteps, generateBSTSteps, mergeSteps, mergeCode};
  return;
}

const view = document.documentElement.dataset.dsaView;
if (view === 'sort' || view === 'introduction') {
  if (new URLSearchParams(location.search).has('preview')) {
    document.body.classList.add('preview');
  }
  document.addEventListener('DOMContentLoaded', view === 'sort' ? initSortDeck : initIntroductionDeck, {once:true});
} else if (view === 'selection' || view === 'merge' || view === 'counting') {
  if (view === 'selection') initSelectionSimulation();
  else if (view === 'merge') initMergeSimulation();
  else initCountingSimulation();
  initSimulationLanguage();
}
})();
