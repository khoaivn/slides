'use strict';

const sortCodeMaxRise = 72;

function exposeRemoteSimulation({timeline, code, isPlaying, seek, setPlaying, toggleCode}) {
  // Pack position, playback, and code visibility into the existing remote acknowledgement.
  let applied;
  window.remoteSimulation = {
    read: () => Number(timeline.value) * 4 + (code.hidden ? 2 : 0) + Number(isPlaying()),
    restore(state) {
      if (state === applied) return;
      const position = Math.floor(state / 4);
      if (position > Number(timeline.max)) return;
      applied = state;
      if (position !== Number(timeline.value)) seek(position);
      if (code.hidden !== Boolean(state & 2)) toggleCode();
      setPlaying(Boolean(state & 1));
    }
  };
}

(() => {

// Sorting and searching algorithms.
const algorithms={
bubble:{name:'Bubble Sort',time:'O(n²)',space:'O(1)',stable:'Có',about:'So sánh hai phần tử liền kề và đổi chỗ nếu chúng sai thứ tự. Sau mỗi lượt, phần tử lớn nhất còn lại sẽ “nổi” về cuối mảng. Dừng sớm khi một lượt không có đổi chỗ.',code:['for end = n − 1 downto 1','  swapped = false','  for j = 0 to end − 1','    if A[j] > A[j + 1]','      swap(A[j], A[j + 1])','      swapped = true','  if !swapped: break']},
selection:{name:'Selection Sort',time:'O(n²)',space:'O(1)',stable:'Không',about:'Tìm phần tử nhỏ nhất trong phần chưa sắp xếp, rồi đưa nó về vị trí đầu của phần đó. Ranh giới giữa phần đã sắp xếp và chưa sắp xếp tiến dần sang phải.',code:['for i = 0 to n − 2','  min = i','  for j = i + 1 to n − 1','    if A[j] < A[min]','      min = j','  swap(A[i], A[min])']},
insertion:{name:'Insertion Sort',time:'O(n²)',space:'O(1)',stable:'Có',about:'Giống như xếp những lá bài trên tay: lấy phần tử tiếp theo và chèn vào đúng vị trí trong phần đã sắp xếp. Các phần tử lớn hơn được dịch sang phải. Hiệu quả với mảng nhỏ hoặc gần có thứ tự.',code:['for i = 1 to n − 1','  key = A[i]','  j = i − 1','  while j ≥ 0 and A[j] > key','    A[j + 1] = A[j]','    j = j − 1','  A[j + 1] = key']},
merge:{name:'Merge Sort',time:'O(n log n)',space:'O(n)',stable:'Có',about:'Chia mảng thành hai nửa cho đến khi mỗi phần chỉ có một phần tử. Sau đó trộn các phần đã có thứ tự bằng cách chọn phần tử nhỏ hơn ở đầu hai phần. Bộ đệm tạm được dùng khi trộn.',code:['MergeSort(A, l, r)','  if (l < r)','    mid = (l + r) / 2','    MergeSort(A, l, mid)','    MergeSort(A, mid + 1, r)','    Merge(A, l, mid, r)']},
quick:{name:'Quick Sort',time:'O(n log n)',space:'O(log n)*',stable:'Không',about:'Chọn phần tử cuối làm pivot (mốc), đưa các giá trị nhỏ hơn hoặc bằng pivot sang trái, rồi sắp xếp đệ quy hai phía. *Bộ nhớ trung bình; trường hợp xấu nhất có thời gian O(n²) và bộ nhớ O(n).',code:['quickSort(left, right)','  pivot = A[right]; i = left','  for j = left to right − 1','    if A[j] ≤ pivot','      swap(A[i], A[j]); i++','  swap(A[i], A[right])','  quickSort both partitions']},
heap:{name:'Heap Sort',time:'O(n log n)',space:'O(log n)',stable:'Không',about:'Xây dựng max-heap, trong đó mỗi cha lớn hơn hoặc bằng các con. Đưa phần tử lớn nhất ở gốc về cuối, thu nhỏ heap và khôi phục tính chất heap. Lặp lại cho đến khi mảng có thứ tự.',code:['buildMaxHeap(A)','for end = n − 1 downto 1','  swap(A[0], A[end])','  heapify(0, end)','    choose the larger child','    compare the parent with that child','    swap and continue downward']}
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
algorithms.bubbleBasic={name:'Bubble Sort (không dừng sớm)',time:'O(n²)',space:'O(1)',stable:'Có',about:'So sánh và đổi chỗ các phần tử liền kề. Luôn thực hiện đủ n − 1 lượt, kể cả khi mảng đã có thứ tự; không dùng biến kiểm tra đổi chỗ.',code:['for end = n − 1 downto 1','  for j = 0 to end − 1','    if A[j] > A[j + 1]','      swap(A[j], A[j + 1])']};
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
  const pivot=a[l];
  let i=l-1,u=r+1;
  while(true){
   do{
    i++;
    comparisons++;
   }while(a[i]<pivot);
   do{
    u--;
    comparisons++;
   }while(a[u]>pivot);
   if(i>=u)break;
   swap(i,u);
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
  const pivot=a[r];
  let i=l-1;
  for(let j=l;j<r;j++){
   comparisons++;
   if(a[j]<pivot){
    i++;
    swap(i,j);
   }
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
  emit(`Bắt đầu lượt i = ${i}.`,0,[i],[],range(0,i),{i});
  const key=a[i];
  heldKey={value:key,index:i};
  emit(`Giữ key = ${key}, tìm vị trí chèn.`,1,[i],[],range(0,i),{i});
  let j=i-1;
  emit(`Gán j = ${j}.`,2,[j],[i],range(0,j),{i,j});
  while(true){
   const hasPredecessor=j>=0;
   if(hasPredecessor)comparisons++;
   emit(hasPredecessor?`So sánh ${a[j]} với key = ${key}.`:'Đã đến đầu mảng.',3,
    hasPredecessor?[j]:[],[j+1],range(0,j).concat(range(j+2,i+1)),{i,j});
   if(!hasPredecessor||a[j]<=key)break;
   a[j+1]=a[j];
   writes++;
   heldKey={value:key,index:j};
   const sorted=range(0,j).concat(range(j+1,i+1));
   emit(`Dịch ${a[j]} sang phải; key = ${key} đang được giữ riêng.`,4,[],[j+1],sorted,{i,j});
   j--;
   emit(`Giảm j xuống ${j}.`,5,[],[j+1],sorted,{i,j});
  }
  a[j+1]=key;
  writes++;
  heldKey=null;
  emit(`Chèn ${key} tại vị trí ${j+1}.`,6,[],[j+1],range(0,i+1),{i,j});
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

algorithms.linear={name:'Linear Search',time:'O(n)',space:'O(1)',stable:'Không cần',about:'Duyệt từ trái sang phải và so sánh từng phần tử với giá trị cần tìm. Dừng tại lần khớp đầu tiên hoặc khi hết mảng. Không yêu cầu mảng có thứ tự.',code:['for i = 0 to n − 1','  if A[i] == target','    return i','return −1']};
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
 const out=Array(arr.length).fill(null),steps=[];let i=null,j=null,v=null,comparisons=0;
 const emit=(line,message,messageEn)=>steps.push({line,message,messageEn,i,j,v,comparisons,c:[...out]});
 emit(0,'Hai đoạn đầu vào đã được sắp xếp.','Both input ranges are sorted.');i=l;emit(1,'Khởi tạo i ở đầu đoạn trái.','Initialize i at the start of the left range.');j=mid+1;emit(2,'Khởi tạo j ở đầu đoạn phải.','Initialize j at the start of the right range.');v=l;emit(3,'Khởi tạo vị trí ghi v trong C.','Initialize the write position v in C.');
 while(true){emit(4,'Kiểm tra cả hai đoạn còn phần tử.','Check whether both ranges have elements left.');if(!(i<=mid&&j<=r))break;
 comparisons++;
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
    if (frame) window.deckRemote.go(window.deckRemote.current() + event.data.delta);
   });

  })();
}

// Introduction deck.
function initIntroductionDeck() {
  for (const code of document.querySelectorAll('#deck .intro-procedure .sort-code > code')) {
    const isC = !code.closest('.pseudocode');
    // Keep the existing TeX spans and their rendered formulas.
    for (const node of [...code.childNodes]) {
      if (node.nodeType === Node.TEXT_NODE) node.replaceWith(...highlightPseudocode(node.data, isC));
    }
  }
  initSlideReveals();
}

function initSlideReveals() {
    const slides = [...document.querySelectorAll('#deck .slide')];
    const reveals = new Map(slides.flatMap((slide, index) => {
      const illustrations = [...slide.querySelectorAll('.intro-property-visual')];
      const parts = [...slide.querySelectorAll('.intro-reveal, .intro-property-copy, .complexity-reveal')];
      if (!parts.length) return [];
      return [[index, {parts, illustrations, lastStep: parts.length - Number(illustrations.length > 0)}]];
    }));

    function showStep({parts, illustrations}, step) {
      const visibleCount = step + Number(illustrations.length > 0);
      parts.forEach((part, index) => {
        if (index < visibleCount) part.removeAttribute('aria-hidden');
        else part.setAttribute('aria-hidden', 'true');
      });
      illustrations.forEach((illustration, index) => {
        if (index === step) illustration.removeAttribute('aria-hidden');
        else illustration.setAttribute('aria-hidden', 'true');
      });
    }

    window.presentationStep = (from, to) => {
      const sequence = reveals.get(from);
      if (!sequence || Math.abs(to - from) !== 1) return false;
      const step = window.deckRemote.step() + Math.sign(to - from);
      if (step < 0 || step > sequence.lastStep) return false;
      showStep(sequence, step);
      return true;
    };

    for (const [index, sequence] of reveals) {
      showStep(sequence, 0);
      slides[index].addEventListener('click', () => {
        if (window.deckRemote.step() < sequence.lastStep) window.deckRemote.go(index + 1);
      });
    }

    document.addEventListener('slidechange', () => {
      for (const [index, sequence] of reveals) {
        if (index !== window.deckRemote.current()) showStep(sequence, 0);
      }
    });
}

function updateArrayPlayback(button, playing) {
  button.textContent = playing ? 'Ⅱ' : '▶';
  button.setAttribute('aria-label', playing ? 'Tạm dừng mô phỏng' : 'Chạy mô phỏng');
}

function updateSimulationProgress(timeline, position) {
  timeline.value = position;
  timeline.style.setProperty('--simulation-progress', `${100 * position / Math.max(1, Number(timeline.max))}%`);
}

// Sorting and searching simulation.
function setSortCellLabel(cell, value) {
  const label = document.createElement('span');
  label.className = 'sort-cell-label';
  label.textContent = value;
  cell.append(label);
}

function initSelectionSimulation() {
  const requestedAlgorithm=new URLSearchParams(location.search).get('algorithm');
  const showBubbleIndices=new URLSearchParams(location.search).has('bubble-indices');
  const initialAlgorithm=['selection','bubble','bubbleBasic','insertion','merge','heap','pushup','heapPushup','pushdown','heapPushdown','quick','quickDivide','lomutoPartition','quickLomuto','hoarePartition','quickHoareSort'].includes(requestedAlgorithm)?requestedAlgorithm:'selection';
  const mergeRanges = initialAlgorithm === 'merge' && new URLSearchParams(location.search).has('merge-ranges');
  document.body.classList.toggle('hoare-partition',initialAlgorithm==='hoarePartition');
  const usesIndexedTree=algorithm=>['pushup','heapPushup','pushdown','heapPushdown'].includes(algorithm);
  const usesHeapTree=algorithm=>algorithm==='heap'||usesIndexedTree(algorithm);
  document.body.classList.toggle('heap-simulation',usesHeapTree(initialAlgorithm));
  document.body.classList.toggle('indexed-heap-simulation',usesIndexedTree(initialAlgorithm));
  if(usesHeapTree(initialAlgorithm))document.querySelector('.lab').insertBefore(document.getElementById('heap-view'),document.getElementById('chart'));
  // Biến thể mã giả dành riêng cho slide sao chép.
  const selectionOptions=new URLSearchParams(location.search).get('selection-code-end')==='2'?{selectionEnd:2}:{};
  if(selectionOptions.selectionEnd===2)algorithms.selection.code[0]='for i = 0 to 2';
  if(new URLSearchParams(location.search).get('bubble-passes')==='3'){
   selectionOptions.bubblePasses=3;
   algorithms.bubbleBasic.code[0]='for end = n − 1 downto n − 3';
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
      setSortCellLabel(number, value);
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
    svg.setAttribute('viewBox',`0 0 ${width} ${height}`);svg.style.minWidth='0';svg.style.width='100%';svg.style.height=usesIndexedTree(type)?'100%':'auto';svg.style.aspectRatio=width+' / '+height;svg.setAttribute('preserveAspectRatio','xMidYMid meet');
    const points=Array.from({length:size},(_,i)=>{const level=Math.floor(Math.log2(i+1)),offset=i-(Math.pow(2,level)-1);return {x:(offset+.5)*width/Math.pow(2,level),y:36+level*80}});
    function add(tag,attrs,text,parent=svg){const el=document.createElementNS(ns,tag);for(const [key,value]of Object.entries(attrs))el.setAttribute(key,value);if(text!==undefined)el.textContent=text;parent.append(el);return el}
    for(let i=1;i<size;i++){const parent=Math.floor((i-1)/2);add('line',{x1:points[parent].x,y1:points[parent].y,x2:points[i].x,y2:points[i].y,class:'heap-edge'+(s.active.includes(i)&&s.active.includes(parent)?' highlighted':'')})}
    points.forEach((point,i)=>{const group=add('g',{class:'heap-node'+(s.pivot.includes(i)?' pivot':s.active.includes(i)?' active':''),'aria-label':`Nút ${i}, giá trị ${s.a[i]}`});add('title',{},`A[${i}] = ${s.a[i]}`,group);add('circle',{cx:point.x,cy:point.y,r:22},undefined,group);add('text',{x:point.x,y:point.y+5,'text-anchor':'middle',class:'heap-value'},s.a[i],group);add('text',{x:point.x,y:point.y+36,'text-anchor':'middle',class:'heap-index'},s.arrayIndices?.i===i?`i = ${i}`:s.arrayIndices?.tmp===i?`tmp = ${i}`:i,group)});
    if(!size)add('text',{x:width/2,y:48,'text-anchor':'middle',class:'heap-empty'},'Heap đã rỗng — mảng đã có thứ tự.');
    $('heap-sorted').replaceChildren(...s.a.slice(size).map((value,k)=>{const el=document.createElement('span');el.className='heap-chip';setSortCellLabel(el,value);el.title=`A[${size+k}]`;return el}));
    if(!s.done.length)$('heap-sorted').textContent='Chưa có phần tử';
  }
  const $=id=>document.getElementById(id);let category='sorting',target=54,lastTypes={sorting:initialAlgorithm,searching:'linear'};let type=initialAlgorithm,input=initialAlgorithm==='pushdown'?[9,67,82,60,54,31,42,23,18,12]:[42,18,67,9,54,31,82,23,60,12],steps=[],position=0,timer=null;
  if(initialAlgorithm==='pushdown')$('array').value=input.join(', ');
  let leftCount = 4;
  if (mergeRanges) {
    input = [2, 5, 8, 12, 1, 5, 7, 10];
    $('array').value = '2, 5, 8, 12 | 1, 5, 7, 10';
    $('array').setAttribute('aria-label', 'Hai đoạn đã sắp xếp, ngăn cách bằng dấu |');
    $('array').title = 'Hai đoạn đã sắp xếp, ngăn cách bằng dấu |';
    $('array-count').max = 20;
    $('array-count').value = input.length;
    $('random-array').setAttribute('aria-label', 'Tạo hai đoạn đã sắp xếp');
    $('random-array').title = 'Tạo hai đoạn đã sắp xếp';
    $('chart').hidden = true;
    $('merge-charts').hidden = false;
  }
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
  function renderMergeColumns(target, values, step, source) {
    const scale = Math.max(1, ...input.map(Math.abs));
    const low = Math.min(0, ...input) / scale;
    const high = Math.max(0, ...input) / scale;
    const range = high - low || 1;
    const baseline = -low / range;
    target.classList.toggle('has-negative-values', low < 0);
    target.style.setProperty('--baseline', baseline * 100 + '%');
    target.replaceChildren(...values.map((value, index) => {
      const cell = document.createElement('div');
      cell.className = 'cell';
      const pointer = source
        ? (index === step.i && index < leftCount ? 'i' : '') + (index === step.j && index < input.length ? 'j' : '')
        : (index === step.v ? 'v' : '');
      cell.classList.toggle('current', Boolean(pointer));
      cell.classList.toggle('writing', !source && Boolean(pointer) && value != null);

      const plot = document.createElement('div');
      plot.className = 'merge-plot';
      if (value != null) {
        const fraction = value / scale / range;
        const bar = document.createElement('div');
        bar.className = 'merge-bar';
        bar.style.bottom = (baseline + Math.min(0, fraction)) * 100 + '%';
        bar.style.height = Math.abs(fraction) * 100 + '%';
        plot.append(bar);
        const label = document.createElement('span');
        label.className = 'merge-value';
        label.style.bottom = (baseline + Math.max(0, fraction)) * 100 + '%';
        setSortCellLabel(label, value);
        plot.append(label);
      }
      const position = document.createElement('div');
      position.className = 'index';
      position.textContent = index;
      const marker = document.createElement('div');
      marker.className = 'merge-pointer';
      marker.textContent = pointer;
      cell.append(plot, position, marker);
      return cell;
    }));
  }
  function renderMergeRanges(step) {
    renderMergeColumns($('merge-input'), input, step, true);
    renderMergeColumns($('merge-output'), step.c, step, false);
    $('merge-message').textContent = document.documentElement.lang === 'en' ? step.messageEn : step.message;
  }

  function render(){const s=steps[position];if(mergeRanges){renderMergeRanges(s);}else{const max=Math.max(...input);renderHeap(s);renderBST(s);const showPassIndices=type==='selection'||(showBubbleIndices&&(type==='bubbleBasic'||type==='bubble'))||type==='quickDivide'||type==='lomutoPartition'||type==='hoarePartition'||type==='merge';$('chart').classList.toggle('with-pass-indices',showPassIndices);$('chart').classList.toggle('insertion-chart',type==='insertion');const chartStyle=getComputedStyle($('chart'));const plotHeight=$('chart').clientHeight-parseFloat(chartStyle.paddingTop)-parseFloat(chartStyle.paddingBottom);const bars=s.a.map((v,i)=>{const lifted=type==='insertion'&&s.heldKey?.index===i;if(lifted)v=s.heldKey.value;const bar=document.createElement('div');bar.className='bar'+(s.pivot.includes(i)?' pivot':s.active.includes(i)?(type==='quickDivide'&&s.line===2?' smaller':' active'):s.done.includes(i)?' done':s.excluded?.includes(i)?' excluded':'');if(lifted){bar.classList.add('held-key');bar.style.setProperty('--key-offset',`${plotHeight*(1-Math.max(3,v/max*100)/100)+100}px`);}bar.style.height=`${Math.max(3,v/max*100)}%`;const value=document.createElement('b');value.textContent=v;const index=renderArrayIndex(i,type==='insertion'||showPassIndices?s.arrayIndices:null);bar.append(value,index);bar.setAttribute('aria-label',`Vị trí ${i}: ${v}`);return bar});
  if(type==='insertion'||type==='lomutoPartition'||type==='hoarePartition'){
   bars.unshift(renderBoundaryIndex(-1,s.arrayIndices));
  }
  if(type==='hoarePartition')bars.push(renderBoundaryIndex(s.a.length,s.arrayIndices));
  $('chart').replaceChildren(...bars);}
  $('comparisons').textContent=s.comparisons;$('writes').textContent=mergeRanges?s.c.filter(value=>value!==null).length:s.writes;$('step-count').textContent=`${position} / ${steps.length-1}`;updateSimulationProgress(timeline, position);$('prev').disabled=position===0;$('next').disabled=position===steps.length-1;document.querySelectorAll('.code-line').forEach(el=>el.classList.toggle('highlight',Number(el.dataset.sourceLine)===s.line));keepSortCodeLineVisible($('code'));}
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
  const timeline = $('timeline');
  $('state').hidden = true;
  simulation.querySelector('.lab-head').append(simulation.querySelector('.legend'));
  simulation.prepend(timeline);
  layout.append(controls);
  function setup(){$('code').classList.toggle('pushup-code',usesIndexedTree(type));$('code').classList.toggle('pushdown-code',type==='pushdown');pause();position=0;steps=mergeRanges?mergeSteps(input,0,leftCount-1,input.length-1):category==='searching'?generateSearchSteps(input,type,target):generateSteps(input,type,selectionOptions);const algo=algorithms[type];$('about-title').textContent=algo.name;$('about').textContent=algo.about;for(const k of ['time','space','stable'])$(k).textContent=algo[k];$('code').replaceChildren(...pseudocodeSource(type,mergeRanges?mergeCode:algo.code).flatMap(({text,sourceLine})=>{const indent=text.match(/^\s*/)[0];return ((type==='lomutoPartition'||usesIndexedTree(type))?[text]:text.split(';')).flatMap(part=>{const statement=part.trim();const conditional=statement.match(/^((?:if\b.*|else)):\s*(.+)$/);return conditional?[{text:indent+conditional[1],sourceLine},{text:indent+'  '+conditional[2],sourceLine}]:[{text:indent+statement,sourceLine}]})}).map(({text,sourceLine},i)=>{const el=document.createElement('div');el.className='code-line';el.dataset.sourceLine=sourceLine;const n=document.createElement('span');n.className='code-number';n.textContent=String(i+1);const tokens=highlightPseudocode(text);if(usesIndexedTree(type)){const statement=document.createElement('span');statement.className='pushup-statement';statement.append(...tokens);el.append(n,statement)}else el.append(n,...tokens);return el}));$('timeline').max=steps.length-1;document.querySelectorAll('#algos button').forEach(b=>b.classList.toggle('selected',b.dataset.algo===type));updateCategoryUI();render();pause()}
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
  function applyMergeRanges() {
    const ranges = $('array').value.split('|').map(part => {
      const text = part.trim();
      return text ? text.split(/[\s,]+/).map(Number) : [];
    });
    if (ranges.length !== 2 || ranges.some(range =>
      !range.length || range.length > 10 || range.some((value, i) =>
        !Number.isFinite(value) || (i > 0 && value < range[i - 1])))) {
      $('error').textContent = document.documentElement.lang === 'en'
        ? 'Enter two sorted ranges of 1–10 numbers, separated by |.'
        : 'Nhập hai đoạn tăng dần, mỗi đoạn 1–10 số, ngăn cách bằng dấu |.';
      return;
    }
    input = ranges.flat();
    leftCount = ranges[0].length;
    $('array-count').value = input.length;
    $('error').textContent = '';
    setup();
  }
  $('apply').onclick=()=>{if(mergeRanges){applyMergeRanges();return;}const raw=$('array').value.trim(),tokens=raw.split(/[\s,;]+/);if(!raw||tokens.length<2||tokens.length>40||tokens.some(x=>!/^\d+$/.test(x)||Number(x)<1||Number(x)>999)){$('error').textContent='Nhập 2–40 số nguyên từ 1 đến 999, cách nhau bằng dấu phẩy hoặc khoảng trắng.';return}if(category==='searching'&&!readTarget())return;input=tokens.map(Number);$('error').textContent='';setup()};
  $('random-array').onclick=()=>{
   const raw=$('array-count').value.trim(),count=Number(raw);
   if (mergeRanges) {
    if (!Number.isInteger(count) || count < 2 || count > 20) {
      $('error').textContent = document.documentElement.lang === 'en'
        ? 'Size must be an integer from 2 to 20.'
        : 'Số lượng phải là số nguyên từ 2 đến 20.';
      $('array-count').focus();
      return;
    }
    const sortedRange = length => Array.from({length}, () => Math.floor(Math.random() * 99) + 1)
      .sort((a, b) => a - b).join(', ');
    const split = Math.ceil(count / 2);
    $('array').value = sortedRange(split) + ' | ' + sortedRange(count - split);
    applyMergeRanges();
    return;
   }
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
   if(editable&&['arrowleft','arrowright','e','v','p','c'].includes(key))return;
   if(key==='c'){
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    e.preventDefault();
    if(!e.repeat)$('pseudocodeToggle').click();
    return;
   }
   // Delegate shortcuts to the same handler used outside this iframe.
   if(window.parent!==window){
    try{if(window.parent.handlePresentationKey){window.parent.handlePresentationKey(e);return;}}catch{}
    if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.isComposing&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageUp','PageDown','Home','End','-','=',' ','n','o','f','l','p','c','e','v','Escape'].includes(e.key.length===1?e.key.toLowerCase():e.key)){
     e.preventDefault();e.stopImmediatePropagation();
     window.parent.postMessage({type:'presentation-key',key:e.key,code:e.code,shiftKey:e.shiftKey,repeat:e.repeat},'*');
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

  if (mergeRanges) {
    document.addEventListener('presentationlanguagechange', () => renderMergeRanges(steps[position]));
  }

  const pseudocodeToggle = document.getElementById('pseudocodeToggle');
  const pseudocode = document.getElementById('code');
  fitSortPseudocode(pseudocode, pseudocode.closest('.panel'), controls);
  pseudocodeToggle.addEventListener('click', () => {
    pseudocode.hidden = !pseudocode.hidden;
    pseudocodeToggle.setAttribute('aria-expanded', String(!pseudocode.hidden));
    keepSortCodeLineVisible(pseudocode);
  });

  // Mở sẵn mã giả khi slide yêu cầu.
  if (new URLSearchParams(location.search).get('pseudocode') === 'open') {
    pseudocode.hidden = false;
    pseudocodeToggle.setAttribute('aria-expanded', 'true');
  }

  exposeRemoteSimulation({
   timeline, code:pseudocode, isPlaying:()=>timer!==null,
   seek:next=>move(next-position), toggleCode:()=>pseudocodeToggle.click(),
   setPlaying:playing=>setPlayIcon(playing?'pause':position===steps.length-1?'replay':'play')
  });

  window.addEventListener('message', event => {
   const localFile=location.protocol==='file:'&&['null','file://'].includes(event.origin);
   if(event.source!==window.parent||(event.origin!==location.origin&&!localFile))return;
   if(event.data?.type==='selection-pseudocode')pseudocodeToggle.click();
   if(event.data?.type==='selection-play')play();
   if(event.data?.type==='selection-speed'&&[1,-1].includes(event.data.delta))changeSpeed(event.data.delta);
   if(event.data?.type==='selection-step'&&[1,-1].includes(event.data.delta))move(event.data.delta);
  });
}

function highlightPseudocode(text, isC = false){
 const keywords=new Set(['for','if','else','while','return','and','or','do','break','to','downto','Algorithm','End','end']);
 if (isC) {
  keywords.add('int');
  keywords.add('void');
 }
 const literals=new Set(['true','false','null']);
 return Array.from(text.matchAll(/"(?:[^"\\]|\\.)*"|\s+|[\p{L}_][\p{L}\p{N}_]*|\d+(?:\.\d+)?|[<>=!≤≥≠+−*/]+|./gu),match=>{
  const token=match[0];
  let kind=keywords.has(token)?'keyword':(literals.has(token)||token.startsWith('"'))?'literal':/^\d/.test(token)?'number':/^[<>=!≤≥≠+−*/]+$/.test(token)?'operator':/^[\p{L}_]/u.test(token)?(text.slice(match.index+token.length).trimStart().startsWith('(')?'function':'variable'):null;
  if(!kind)return document.createTextNode(token);
  const span=document.createElement('span');span.className='syntax-'+kind;span.textContent=token;return span;
 });
}

function keepSortCodeLineVisible(code) {
  const activeLine = code.querySelector('.highlight, .line.active');
  if (code.hidden || !activeLine || code.scrollHeight <= code.clientHeight) return;
  const viewport = code.getBoundingClientRect();
  const line = activeLine.getBoundingClientRect();
  if (line.bottom > viewport.top + code.clientHeight) {
    code.scrollTop += line.bottom - viewport.top - code.clientHeight;
  } else if (line.top < viewport.top) {
    code.scrollTop -= viewport.top - line.top;
  }
}

function fitSortPseudocode(code, panel, controls) {
  const root = document.documentElement;
  const localFile = location.protocol === 'file:';
  const targetOrigin = localFile ? '*' : location.origin;
  let rise = 0;
  let codeBottom;
  let lastRequest = 0;
  let pending = false;

  function fit() {
    pending = false;
    let requested = 0;
    if (!code.hidden) {
      code.classList.remove('sort-code-compact');
      const panelTop = panel.getBoundingClientRect().top;
      const controlsBottom = controls.getBoundingClientRect().bottom;
      const panelChrome = Math.max(0, panel.offsetHeight - code.offsetHeight);
      const border = code.offsetHeight - code.clientHeight;
      const available = controlsBottom - panelTop - panelChrome;
      if (available > 0) {
        code.style.maxHeight = Math.floor(available) + 'px';
        const requiredHeight = code.scrollHeight + border;
        requested = Math.min(sortCodeMaxRise, Math.max(0, Math.ceil(requiredHeight - available + rise)));
        const limit = codeBottom === undefined ? available : codeBottom - panelTop - panelChrome;
        code.style.maxHeight = Math.floor(limit) + 'px';
        if (code.scrollHeight > code.clientHeight && code.firstElementChild) {
          const row = getComputedStyle(code.firstElementChild);
          for (const property of ['line-height', 'padding-top', 'padding-bottom']) {
            code.style.setProperty('--sort-code-' + property, row.getPropertyValue(property));
          }
          code.classList.add('sort-code-compact');
          let fits = 0, overflows = 100;
          while (overflows - fits > 1) {
            const spacing = Math.floor((fits + overflows) / 2);
            code.style.setProperty('--sort-code-spacing', spacing / 100);
            if (code.scrollHeight <= code.clientHeight) fits = spacing;
            else overflows = spacing;
          }
          code.style.setProperty('--sort-code-spacing', fits / 100);
        }
      } else {
        code.style.maxHeight = '';
      }
      keepSortCodeLineVisible(code);
    }
    if (parent !== window && requested !== lastRequest) {
      lastRequest = requested;
      parent.postMessage({type: 'sort-code-needs-space', rise: requested}, targetOrigin);
    }
  }

  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(fit);
  }

  new ResizeObserver(schedule).observe(controls);
  new MutationObserver(schedule).observe(code, {childList: true, attributes: true, attributeFilter: ['hidden']});
  window.addEventListener('resize', schedule);
  document.fonts.ready.then(schedule);
  window.addEventListener('message', event => {
    const fromParent = event.source === parent &&
      (event.origin === location.origin || (localFile && ['null', 'file://'].includes(event.origin)));
    if (!fromParent || event.data?.type !== 'sort-code-space') return;
    const value = event.data.rise;
    if (!Number.isFinite(value) || value < 0 || value > sortCodeMaxRise) return;
    rise = value;
    codeBottom = Number.isFinite(event.data.bottom) ? event.data.bottom : undefined;
    root.style.setProperty('--sort-code-rise', rise + 'px');
    schedule();
  });
  schedule();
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
      setSortCellLabel(contents, value ?? '·');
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
    updateSimulationProgress(timeline, position);
    previous.disabled = position === 0;
    next.disabled = position === last;
    lines.forEach((line, i) => {
      const active = i + 1 === step.line;
      line.classList.toggle('active', active);
      if (active) line.setAttribute('aria-current', 'step');
      else line.removeAttribute('aria-current');
    });
    keepSortCodeLineVisible(code);
  }

  function stop() {
    clearTimeout(timer);
    timer = null;
    updateArrayPlayback(playButton, false);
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
    updateArrayPlayback(playButton, true);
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
    if (event.target.matches('input, select, textarea') || event.target.isContentEditable || event.altKey || event.ctrlKey ||
        event.metaKey || event.isComposing) return;
    const key = event.key.toLowerCase();
    if (key === ' ' && event.target.matches('button')) return;
    if (key === 'arrowup' || key === 'arrowdown') jump(position + (key === 'arrowdown' ? 1 : -1));
    else if (key === ' ') play();
    else if (key === 'c') {
      if (!event.repeat) togglePseudocode();
    } else if (['arrowleft', 'arrowright', 'e', 'v', 'p'].includes(key)) {
      if (parent === window) return;
      parent.postMessage({type: 'presentation-key', key: event.key, repeat: event.repeat}, parentOrigin);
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
  exposeRemoteSimulation({
    timeline, code, isPlaying: () => timer !== null, seek: jump,
    setPlaying: playing => updateArrayPlayback(playButton, playing), toggleCode: togglePseudocode
  });
  fitSortPseudocode(code, code, document.querySelector('.array-controls'));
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
        if (!node.parentElement?.closest('script, style, .pseudocode, #code')) {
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
if (view === 'complexity') {
  document.addEventListener('DOMContentLoaded', initSlideReveals, {once:true});
} else if (view === 'sort' || view === 'introduction') {
  if (new URLSearchParams(location.search).has('preview')) {
    document.body.classList.add('preview');
  }
  document.addEventListener('DOMContentLoaded', view === 'sort' ? initSortDeck : initIntroductionDeck, {once:true});
} else if (view === 'selection' || view === 'merge' || view === 'counting') {
  if (view === 'selection') initSelectionSimulation();
  else initCountingSimulation();
  initSimulationLanguage();
}
})();

const nodeValueMetrics = document.createElement('canvas').getContext('2d');
nodeValueMetrics.textAlign = 'center';

function centerNodeValue(label, maxWidth = Infinity) {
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

const linkedCodeMaxRise = 104;

function startLinkedListSimulation() {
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
        "  tmp = head",
        "  index = 1",
        "  while (tmp!=NULL&&tmp->data!=val)",
        "    tmp = tmp->next",
        "    index++",
        "  if (tmp == NULL) return -1",
        "  else return index"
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
        "  newNode = createNode(val)",
        "  if (head == NULL)",
        "    head = newNode",
        "  else",
        "    tmp = head",
        "    while (tmp->next != NULL)",
        "      tmp = tmp->next",
        "    tmp->next = newNode"
      ],
      "steps": [1, 2, 3, 4, 6, 7, 8, 9]
    },
    "single-after-full": {
      "language": "pseudocode",
      "lines": [
        "addAtAnywhere(head, flag, val)",
        "  newNode = createNode(val)",
        "  if (head == NULL)",
        "    list empty!",
        "  else",
        "    tmp = head",
        "    while (tmp->next!=NULL&&tmp->data!=flag)",
        "      tmp = tmp->next",
        "    if (tmp->next==NULL&&tmp->data==flag)",
        "      newNode->next = tmp->next",
        "      tmp->next = newNode",
        "    else if (tmp->next!=NULL&&tmp->data==flag)",
        "      newNode->next = tmp->next",
        "      tmp->next = newNode",
        "    else if (tmp->next==NULL&&tmp->data!=flag)",
        "      not found!"
      ],
      "steps": [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 0, 12, 13, 14, 0, 15, 16]
    },
    "single-after": {
      "language": "pseudocode",
      "lines": [
        "addAtAnywhere(head, flag, val)",
        "  newNode = createNode(val)",
        "  if (head == NULL)",
        "    list empty!",
        "  else",
        "    tmp = head",
        "    while (tmp->next!=NULL&&tmp->data!=flag)",
        "      tmp = tmp->next",
        "    if (tmp->data == flag)",
        "      newNode->next = tmp->next",
        "      tmp->next = newNode",
        "    else",
        "      not found!"
      ],
      "steps": [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 0, 13]
    },
    "single-delete-head": {
      "language": "pseudocode",
      "lines": [
        "deleteAtHead(head)",
        "  if(head != NULL)",
        "    head = head->next",
        "  else",
        "    Empty list"
      ],
      "steps": [1, 2, 5, 3]
    },
    "single-delete-tail": {
      "language": "pseudocode",
      "lines": [
        "deleteAtTail(head)",
        "  if (head == NULL)",
        "    Empty list",
        "  else if (head->next == NULL)",
        "    head = NULL",
        "  else",
        "    tmp = head",
        "    while (tmp->next->next != NULL)",
        "      tmp = tmp->next",
        "    tmp->next = NULL"
      ],
      "steps": [1, 2, 3, 4, 5, 7, 8, 9, 10]
    },
    "single-delete-after-full": {
      "language": "pseudocode",
      "lines": [
        "deleteAfterNode(head, flag){",
        "  if (head == NULL)",
        "    Empty list",
        "  else",
        "    tmp = head",
        "    while (tmp->next!=NULL&&tmp->data!=flag)",
        "      tmp = tmp->next",
        "    if (tmp->next==NULL&&tmp->data==flag)",
        "      Cannot delete",
        "    else if (tmp->next!=NULL&&tmp->data==flag)",
        "      tmp->next = tmp->next->next",
        "    else if (tmp->next==NULL&&tmp->data!=flag)",
        "      Cannot delete"
      ],
      "steps": [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 0, 12, 13]
    },
    "single-delete-after": {
      "language": "pseudocode",
      "lines": [
        "deleteAfterNode(head, flag){",
        "  if (head == NULL)",
        "    Empty list",
        "  else",
        "    tmp = head",
        "    while (tmp->next!=NULL&&tmp->data!=flag)",
        "      tmp = tmp->next",
        "    if (tmp->next != NULL)",
        "      tmp->next = tmp->next->next",
        "    else",
        "      Cannot delete"
      ],
      "steps": [1, 2, 3, 5, 6, 7, 8, 11, 9]
    },
    "circular-print": {
      "language": "pseudocode",
      "lines": [
        "printList(head)",
        "  if (head != NULL)",
        "    tmp = head",
        "    do",
        "      visit node",
        "      tmp = tmp->next",
        "    while (tmp != head)"
      ],
      "steps": [1, 2, 3, 4, 5, 6, 7]
    },
    "circular-head": {
      "language": "pseudocode",
      "lines": [
        "addAtHead(head, val)",
        "  new_node = createNode(val)",
        "  if (head == NULL)",
        "    head = new_node",
        "    new_node->next = new_node",
        "  else",
        "    tmp = head",
        "    while (tmp->next != head)",
        "      tmp = tmp->next",
        "    new_node->next = head",
        "    head = new_node",
        "    tmp->next = new_node"
      ],
      "steps": [1, 2, 3, 4, 5, 0, 7, 8, 9, 10, 11, 12]
    },
    "circular-tail": {
      "language": "pseudocode",
      "lines": [
        "addAtTail(head, val)",
        "  new_node = createNode(val)",
        "  if (head == NULL)",
        "    head = new_node",
        "    new_node->next = head",
        "  else",
        "    tmp = head",
        "    while (tmp->next != head)",
        "      tmp = tmp->next",
        "    new_node->next = head",
        "    tmp->next = new_node"
      ],
      "steps": [1, 2, 3, 4, 5, 0, 7, 8, 9, 10, 11]
    },
    "circular-after": {
      "language": "pseudocode",
      "lines": [
        "addAfterNode(head, flag, val)",
        "  new_node = createNode(val)",
        "  if (head == NULL)",
        "    Node does not exits!",
        "  else",
        "    tmp = head",
        "    while (tmp->next!=head&&tmp->data!=flag)",
        "      tmp = tmp->next",
        "    if (tmp->data == flag)",
        "      new_node->next = tmp->next",
        "      tmp->next = new_node",
        "    else",
        "      Node does not exits!"
      ],
      "steps": [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 0, 13]
    },
    "circular-delete-head": {
      "language": "pseudocode",
      "lines": [
        "deleteAtHead(head)",
        "  if (head == NULL)",
        "    List is empty!",
        "  else if (head->next == head)",
        "    head = NULL",
        "  else",
        "    tmp = head",
        "    while (tmp->next != head)",
        "      tmp = tmp->next",
        "    tmp->next = head->next",
        "    head = head->next"
      ],
      "steps": [1, 2, 3, 4, 5, 7, 8, 9, 10, 11]
    },
    "circular-delete-tail": {
      "language": "pseudocode",
      "lines": [
        "deleteAtTail(head){",
        "  if (head == NULL)",
        "    List is empty!",
        "  else if (head->next == head)",
        "    head = NULL",
        "  else",
        "    tmp = head",
        "    while (tmp->next->next != head)",
        "      tmp = tmp->next",
        "    tmp->next = head"
      ],
      "steps": [1, 2, 3, 4, 5, 7, 8, 9, 10]
    },
    "circular-delete-after": {
      "language": "pseudocode",
      "lines": [
        "deleteAfterNode(head, flag)",
        "  if (head == NULL)",
        "    List is empty!",
        "  else",
        "    tmp = head",
        "    while (tmp->next!=head&&tmp->data!=flag)",
        "      tmp = tmp->next",
        "    if (tmp->next==head&&tmp->data==flag)",
        "      head = head->next",
        "      tmp->next = tmp->next->next",
        "    else if (tmp->next!=head&&tmp->data==flag)",
        "      tmp->next = tmp->next->next",
        "    else if (tmp->next==head&&tmp->data!=flag)",
        "      Node does not exits!"
      ],
      "steps": [1, 2, 3, 5, 6, 7, 8, 0, 9, 9, 10, 11, 12, 13, 14]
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
        "  new_node = createNode(val)",
        "  if (head == NULL)",
        "    head = new_node",
        "  else",
        "    new_node->next = head",
        "    head->prev = new_node",
        "    head = new_node"
      ],
      "steps": [1, 2, 3, 4, 6, 7, 8]
    },
    "double-tail": {
      "language": "pseudocode",
      "lines": [
        "addAtTail(head, val)",
        "  newNode = createNode(val)",
        "  if (head == NULL)",
        "    head = newNode",
        "  else",
        "    tmp = head",
        "    while (tmp->next != NULL)",
        "      tmp = tmp->next",
        "    tmp->next = newNode",
        "    newNode->prev = tmp"
      ],
      "steps": [1, 2, 3, 4, 6, 7, 8, 9, 10]
    },
    "double-after": {
      "language": "pseudocode",
      "lines": [
        "addAfterNode(head, flag, val)",
        "  newNode = createNode(val)",
        "  if (head == NULL)",
        "    can’t add",
        "  else",
        "    tmp = head",
        "    while (tmp->next!=NULL&&tmp->data!=flag)",
        "      tmp = tmp->next",
        "    if (tmp->next==NULL&&tmp->data==flag)",
        "      addAtTail(head, val)",
        "    else if (tmp->next!=NULL&&tmp->data==flag)",
        "      newNode->next = tmp->next",
        "      newNode->prev = tmp",
        "      tmp->next = newNode",
        "      newNode->next->prev = newNode",
        "    else if (tmp->next==NULL&&tmp->data!=flag)",
        "      Not found!"
      ],
      "steps": [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]
    },
    "double-before": {
      "language": "pseudocode",
      "lines": [
        "addBeforeNode(head, flag, val)",
        "  newNode = createNode(val)",
        "  if (head == NULL)",
        "  else",
        "    tmp = head",
        "    while (tmp->next!=NULL&&tmp->data!=flag)",
        "      tmp = tmp->next",
        "    if (tmp==head&&tmp->data==flag)",
        "      head = addAtHead(head, val)",
        "    else if (tmp!=head&&tmp->data==flag)",
        "      newNode->next = tmp",
        "      newNode->prev = tmp->prev",
        "      tmp->prev = newNode",
        "      newNode->prev->next = newNode",
        "    else Not found!"
      ],
      "steps": [1, 2, 3, 0, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
    },
    "double-delete-head": {
      "language": "pseudocode",
      "lines": [
        "deleteAtHead(head)",
        "  if (head == NULL)",
        "    List is empty!",
        "  else if (head->next == NULL)",
        "    head = NULL",
        "  else",
        "    head = head->next",
        "    head->prev = NULL"
      ],
      "steps": [1, 2, 3, 4, 5, 7, 8]
    },
    "double-delete-tail": {
      "language": "pseudocode",
      "lines": [
        "deleteAtTail(head)",
        "  if (head == NULL)",
        "    List is empty!",
        "  else if (head->next == NULL)",
        "    head = NULL",
        "  else",
        "    tmp = head",
        "    while (tmp->next->next != NULL)",
        "      tmp = tmp->next",
        "    tmp->next = NULL"
      ],
      "steps": [1, 2, 3, 4, 5, 7, 8, 9, 10]
    },
    "double-delete-after": {
      "language": "pseudocode",
      "lines": [
        "deleteAfterNode(head, flag)",
        "  if (head == NULL)",
        "    List is empty!",
        "  else",
        "    tmp = head",
        "    while (tmp->next!=NULL&&tmp->data!=flag)",
        "      tmp = tmp->next",
        "    if (tmp->next==NULL&&tmp->data==flag)",
        "      can’t delete",
        "    else if (tmp->next!=NULL&&tmp->data==flag)",
        "      if (tmp->next->next == NULL)",
        "        tmp->next = NULL",
        "      else",
        "        tmp->next = tmp->next->next",
        "        tmp->next->prev = tmp->next->prev->prev",
        "    else",
        "      not found"
      ],
      "steps": [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 17]
    }
  };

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

  initLinkedListSimulation();

  function initLinkedListSimulation() {
    const $ = id => document.getElementById(id);
    const query = new URLSearchParams(location.search);
    const root = document.documentElement;
    const explanation = query.get('explain');
    const programId = query.get('program');
    const first = linkedListPrograms[programId];
    if (!first) return;
    const alternate = query.get('program') === 'single-head-address';
    const standaloneOutput = first.output === true;
    const timeline = $('timeline');
    const play = $('play');
    const playIcon = play.querySelector('path');
    const speed = $('speed');
    const code = $('code');
    const svg = $('graph');
    const resultPanel = $('result');
    resultPanel.classList.toggle('standalone-output', standaloneOutput);
    resultPanel.hidden = !standaloneOutput;
    const codePanel = code.parentElement;
    const desktopSafari = /Macintosh.*Version\/[\d.]+.*Safari\//.test(navigator.userAgent) &&
      navigator.maxTouchPoints === 0;
    if (desktopSafari) {
      // WebKit bug 287719: native overflow scrolling blurs the scaled slide.
      codePanel.classList.add('safari-code-scroll');
      const scrollbar = document.createElement('input');
      scrollbar.type = 'range';
      scrollbar.min = '0';
      scrollbar.step = 'any';
      scrollbar.hidden = true;
      scrollbar.dataset.accessible = 'codeScroll';
      scrollbar.setAttribute('aria-orientation', 'vertical');
      scrollbar.setAttribute('aria-controls', code.id);
      codePanel.append(scrollbar);

      const syncScrollbar = () => {
        const overflow = code.scrollHeight - code.clientHeight;
        scrollbar.hidden = overflow <= 0;
        scrollbar.max = Math.max(0, overflow);
        scrollbar.value = code.scrollTop;
      };
      const observer = new ResizeObserver(syncScrollbar);
      observer.observe(code);
      code.addEventListener('scroll', syncScrollbar);
      scrollbar.addEventListener('input', () => {
        code.scrollTop = Number(scrollbar.value);
      });
      codePanel.addEventListener('wheel', event => {
        if (scrollbar.hidden || event.ctrlKey || event.metaKey || !event.deltaY) return;
        event.preventDefault();
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? code.clientHeight : 1;
        code.scrollTop += event.deltaY * unit;
      }, {passive: false});
    }
    if (parent !== window) {
      let baseHeight;
      let requestedRise = 0;
      const targetOrigin = location.protocol === 'file:' ? '*' : location.origin;
      const observer = new ResizeObserver(() => {
        if (window.innerWidth < 721 || !code.classList.contains('pseudocode') || code.hidden) return;
        const overflow = Math.max(code.scrollHeight - code.clientHeight,
          codePanel.scrollHeight - codePanel.clientHeight);
        if (overflow <= 0) return;
        baseHeight ??= window.innerHeight;
        const rise = Math.min(linkedCodeMaxRise, window.innerHeight - baseHeight + overflow + 1);
        if (rise <= requestedRise) return;
        requestedRise = rise;
        root.style.setProperty('--linked-code-rise', `${rise}px`);
        root.classList.add('linked-code-raised');
        parent.postMessage({type:'linked-code-needs-space', rise}, targetOrigin);
      });
      observer.observe(code);
      observer.observe(codePanel);
    }
    let program = first;
    let sourceCode = linkedListSourceCode[programId];
    let steps = [];
    let position = 0;
    let timer = null;

    const labels = {
      vi: {mode:'Cách gọi hàm', address:'Truyền địa chỉ head', resultHead:'Trả về head',
        array:'Dãy số', value:'Giá trị', flag:'Mốc', speed:'Tốc độ', play:'Chạy mô phỏng',
        pause:'Tạm dừng mô phỏng', reset:'Về bước đầu', previous:'Bước trước', next:'Bước tiếp theo',
        apply:'Áp dụng', timeline:'Bước mô phỏng', graph:'Sơ đồ nút và con trỏ', codeScroll:'Cuộn mã giả',
        search:'Dừng khi gặp mốc hoặc tới nút cuối. Kiểm tra tmp->data để phân biệt hai trường hợp.',
        delete:'Chỉ xóa khi tìm thấy mốc và nút đó có nút sau. Cập nhật prev của nút còn lại nếu cần.',
        invalid:'Nhập tối đa 6 số nguyên từ −999 đến 999, cách nhau bằng dấu phẩy.',
        invalidValue:'Giá trị và mốc phải là số nguyên từ −999 đến 999.'},
      en: {mode:'Function form', address:'Pass the address of head', resultHead:'Return head',
        array:'List values', value:'Value', flag:'Target', speed:'Speed', play:'Play simulation',
        pause:'Pause simulation', reset:'Back to start', previous:'Previous step', next:'Next step',
        apply:'Apply', timeline:'Simulation step', graph:'Nodes and pointers', codeScroll:'Scroll pseudocode',
        search:'Stop at the target or at the tail. Check tmp->data to tell the two cases apart.',
        delete:'Delete only when the target has a successor. Update prev on the remaining successor if needed.',
        invalid:'Enter up to 6 integers from −999 to 999, separated by commas.',
        invalidValue:'Values and targets must be integers from −999 to 999.'}
    };
    const translation = key => labels[root.lang][key];

    function updateLanguage() {
      document.querySelectorAll('[data-label]').forEach(node => {
        node.textContent = translation(node.dataset.label);
      });
      document.querySelectorAll('[data-accessible]').forEach(node => {
        node.setAttribute('aria-label', translation(node.dataset.accessible));
        if (node.matches('button, input:not([type="range"])')) node.title = translation(node.dataset.accessible);
      });
      if (explanation === 'search' || explanation === 'delete') {
        $('explanation').hidden = false;
        $('explanation').textContent = translation(explanation);
      }
      updatePlay();
      if (steps.length) render();
    }

    function updatePlay(playing = timer !== null) {
      const label = translation(playing ? 'pause' : 'play');
      playIcon.setAttribute('d', playing ? 'M6 5h4v14H6z M14 5h4v14h-4z' : 'M5 4v16l14-8z');
      play.setAttribute('aria-label', label);
      play.title = label;
    }

    const svgElement = (tag, attrs, content) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      Object.entries(attrs).forEach(([name, value]) => el.setAttribute(name, value));
      if (content !== undefined) el.textContent = content;
      return el;
    };
    function appendSvg(tag, attrs, content, parentNode = svg) {
      const el = svgElement(tag, attrs, content);
      parentNode.append(el);
      return el;
    }

    function renderGraph(step) {
      svg.replaceChildren();
      const defs = appendSvg('defs', {});
      for (const edge of ['next', 'prev', 'head-pointer', 'scan-pointer', 'fresh-pointer']) {
        const marker = appendSvg('marker', {
          id: `linked-arrow-${edge}`, viewBox:'0 0 10 10', refX:9, refY:5, markerWidth:6, markerHeight:6, orient:'auto'
        }, undefined, defs);
        appendSvg('path', {d:'M0 0L10 5 0 10z', class:edge}, undefined, marker);
      }

      const doubled = program.kind === 'double';
      const halfHeight = doubled ? 72.6 : 48.4;
      const widthScale = doubled ? 5 / 12 : 5 / 9;
      const insertionY = doubled ? 310 : 250;
      const fieldBoundary = halfHeight / 3;
      const pointerOffset = 2 * fieldBoundary;
      function drawNode(x, y, width, nodeState, parent = svg) {
        const divider = (x1, y1, x2, y2) => appendSvg('line', {x1, y1, x2, y2, class:'node-divider'}, undefined, parent);
        const left = x - width / 2;
        const right = x + width / 2;
        const top = y - halfHeight;
        const bottom = y + halfHeight;
        const nextBoundary = doubled ? y + fieldBoundary : y;
        appendSvg('rect', {x:left, y:top, width, height:2*halfHeight, rx:5, class:nodeState}, undefined, parent);
        if (doubled) {
          const prevBoundary = y - fieldBoundary;
          appendSvg('path', {
            d:`M${left+1} ${prevBoundary} V${top+5} Q${left+1} ${top+1} ${left+5} ${top+1} H${right-5} Q${right-1} ${top+1} ${right-1} ${top+5} V${prevBoundary} Z`,
            class:'pointer-field prev-field'
          }, undefined, parent);
          divider(left, prevBoundary, right, prevBoundary);
        }
        appendSvg('path', {
          d:`M${left+1} ${nextBoundary} H${right-1} V${bottom-5} Q${right-1} ${bottom-1} ${right-5} ${bottom-1} H${left+5} Q${left+1} ${bottom-1} ${left+1} ${bottom-5} Z`,
          class:'pointer-field'
        }, undefined, parent);
        divider(left, nextBoundary, right, nextBoundary);
      }
      const drawLink = (d, edge, parent = svg) => appendSvg('path', {
        d, class:`edge ${edge}`, 'marker-end':`url(#linked-arrow-${edge})`
      }, undefined, parent);

      if (program.definition) {
        if (!step.fields.length) return;
        const y = 145;
        const width = 176 * widthScale;
        drawNode(360, y, width, '');
        centerNodeValue(appendSvg('text', {x:360, y:doubled ? y : y-halfHeight/2}, 'data'));
        if (doubled && step.fields.includes('prev')) {
          centerNodeValue(appendSvg('text', {x:360, y:y-pointerOffset}, 'prev'));
        }
        if (step.fields.includes('next')) {
          centerNodeValue(appendSvg('text', {x:360, y:y+(doubled ? pointerOffset : halfHeight/2)}, 'next'));
        }
        return;
      }

      const seen = new Set();
      for (let id = step.head; id !== undefined && id !== null && !seen.has(id); id = step.nodes[id].next) {
        seen.add(id);
      }
      // A node's identity determines its position, independently of its links.
      const originals = steps[0].nodes;
      const positions = new Map();
      const gap = Math.min(190, 570 / Math.max(originals.length - 1, 1));
      const width = Math.min(144, gap - 24) * widthScale;
      originals.forEach((node, i) => positions.set(node.id, {
        x:360 + (i - (originals.length - 1) / 2) * gap, y:117, width
      }));
      const firstNode = positions.get(originals[0]?.id);
      if (step.fresh !== undefined) {
        const insertionPoint = programId.endsWith('-tail') ? originals.at(-1) :
          program.flag ? originals.find(node => node.data === step.flag) : originals[0];
        const anchor = positions.get(insertionPoint?.id) ?? firstNode;
        positions.set(step.fresh, anchor ? {...anchor, y:insertionY} : {x:360, y:151, width});
      }
      const deleting = programId.includes('-delete-');
      const removed = id => deleting && !seen.has(id);

      for (const node of step.nodes) {
        const {x, y, width} = positions.get(node.id);
        const parent = removed(node.id) ? appendSvg('g', {class:'removed-node'}) : svg;
        const nodeState = step.tmp === node.id ? 'active-node' : step.fresh === node.id ? 'new-node' : '';
        drawNode(x, y, width, nodeState, parent);
        const valueLabel = appendSvg('text', {
          x, y:doubled ? y : y-halfHeight/2, class:'node-value'
        }, node.data ?? '—', parent);
        centerNodeValue(valueLabel, width - 6);
        if (step.tmp === node.id) {
          const right = x + width / 2;
          const originY = y - halfHeight - (doubled ? 54 : 80);
          appendSvg('text', {x:right+34, y:originY-13, class:'pointer scan-pointer'}, 'tmp', parent);
          drawLink(`M${right+34} ${originY} L${right+2} ${y-halfHeight+10}`, 'scan-pointer', parent);
        }
      }

      if (!program.standalone) {
        const originX = firstNode ? firstNode.x - firstNode.width / 2 - 34 : 254;
        const originY = -7;
        const target = positions.get(step.head);
        appendSvg('text', {x:originX, y:originY-13, class:'pointer head-pointer'}, 'head');
        if (!target) {
          drawLink(`M${originX} ${originY} V98`, 'head-pointer');
          appendSvg('text', {x:originX, y:114, class:'pointer-null'}, 'NULL');
        } else {
          const left = target.x - target.width / 2;
          const approach = target.x === firstNode?.x ? '' : ` H${left-16}`;
          drawLink(`M${originX} ${originY}${approach} V${target.y} H${left-2}`, 'head-pointer');
        }
      }
      if (step.fresh !== undefined) {
        const fresh = positions.get(step.fresh);
        const left = fresh.x - fresh.width / 2;
        const bottom = fresh.y + halfHeight;
        const pointerY = doubled ? fresh.y + 24 : bottom + 60;
        const targetX = doubled ? left - 2 : left + 12;
        const targetY = doubled ? fresh.y : bottom + 2;
        appendSvg('text', {x:left-72, y:pointerY+12, class:'pointer fresh-pointer'}, 'newNode');
        drawLink(`M${left-72} ${pointerY} L${targetX} ${targetY}`, 'fresh-pointer');
      }

      const removedLinks = appendSvg('g', {class:'removed-node'});
      for (const node of step.nodes) {
        const parent = removed(node.id) ? removedLinks : svg;
        const from = positions.get(node.id);
        for (const edge of doubled ? ['next','prev'] : ['next']) {
          const next = edge === 'next';
          const startX = from.x + from.width * (next ? .26 : -.26);
          const startY = from.y + (doubled ? (next ? pointerOffset : -pointerOffset) : halfHeight/2);
          if (node[edge] === undefined) continue;
          appendSvg('circle', {cx:startX, cy:startY, r:3.5, class:`pointer-dot ${edge}`}, undefined, parent);
          if (node[edge] === null) {
            if (doubled) {
              const direction = next ? 1 : -1;
              const side = from.x + direction * from.width / 2;
              const endX = startX + 3 * (side + direction * 14 - startX);
              drawLink(`M${startX} ${startY} H${endX}`, edge, parent);
              appendSvg('text', {x:endX+direction*21, y:startY, class:'pointer-null'}, 'NULL', parent);
              continue;
            }
            const endY = startY + 2 * (halfHeight / 2 + 20);
            const lower = positions.get(step.fresh);
            const blocked = lower && lower.x === from.x && lower.y > from.y;
            const labelX = blocked ? from.x + (next ? 1 : -1) * (from.width / 2 + 30) : startX;
            const exit = blocked ? `H${labelX}` : '';
            drawLink(`M${startX} ${startY} ${exit} V${endY}`, edge, parent);
            appendSvg('text', {x:labelX, y:endY + 15, class:'pointer-null'}, 'NULL', parent);
            continue;
          }
          const target = positions.get(node[edge]);
          if (from.x === target.x && from.y !== target.y) {
            const direction = next ? 1 : -1;
            const side = target.x + direction * target.width / 2;
            drawLink(`M${startX} ${startY} H${side+direction*18} V${target.y} H${side+direction*2}`, edge, parent);
          } else if (target === from) {
            drawLink(`M${startX} ${startY} C${from.x+from.width*.7} ${from.y+61} ${from.x-from.width*.7} ${from.y+61} ${from.x-from.width/2} ${from.y+halfHeight+1}`, edge, parent);
          } else if (program.kind === 'circular' && next && from.y === target.y && target.x < from.x) {
            const faded = parent === removedLinks;
            const lane = from.y + halfHeight + (faded ? 45 : 29);
            const landing = target.x - (faded ? target.width / 4 : 0);
            drawLink(`M${startX} ${startY} V${lane} H${landing} V${target.y+halfHeight+2}`, edge, parent);
          } else if (doubled && from.y === target.y && Math.abs(from.x-target.x) > gap+1) {
            const direction = Math.sign(target.x - from.x);
            const exit = from.x + direction * (from.width / 2 + 12);
            const approach = target.x - direction * (target.width / 2 + 12);
            const lane = from.y + (next ? 1 : -1) * (halfHeight + 16);
            const side = target.x - direction * (target.width / 2 + 2);
            drawLink(`M${startX} ${startY} H${exit} V${lane} H${approach} V${target.y} H${side}`, edge, parent);
          } else if (from.y === target.y && Math.abs(from.x-target.x) > gap+1) {
            const lane = from.y + halfHeight + (next ? 23 : 38);
            const landing = target.x + (next ? 12 : -12);
            drawLink(`M${startX} ${startY} V${lane} H${landing} V${target.y+halfHeight+2}`, edge, parent);
          } else {
            const targetX = target.x + (target.x > from.x ? -target.width / 2 : target.width / 2);
            const targetY = target.y + (doubled || next ? 0 : 33);
            drawLink(`M${startX} ${startY} L${targetX} ${targetY}`, edge, parent);
          }
        }
      }
    }

    function render() {
      const step = steps[position];
      renderGraph(step);
      [...code.querySelectorAll('.line')].forEach((line, i) => {
        line.classList.toggle('active', i === step.line);
        if (i === step.line) line.setAttribute('aria-current', 'step');
        else line.removeAttribute('aria-current');
      });
      if (standaloneOutput) resultPanel.textContent = step.output.join(' → ');
      timeline.value = position;
      timeline.style.setProperty('--simulation-progress', `${position * 100 / (steps.length - 1)}%`);
      $('previous').disabled = position === 0;
      $('next').disabled = position === steps.length - 1;
    }

    function stop() {
      clearTimeout(timer);
      timer = null;
      updatePlay();
    }

    function seek(index) {
      stop();
      position = Math.max(0, Math.min(steps.length - 1, index));
      render();
    }

    function tick() {
      position++;
      render();
      if (position === steps.length - 1) stop();
      else timer = setTimeout(tick, 650 / Number(speed.value));
    }

    function togglePlay() {
      if (timer !== null) return stop();
      if (position === steps.length - 1) {
        position = 0;
        render();
      }
      timer = setTimeout(tick, 650 / Number(speed.value));
      updatePlay();
    }

    function renderCode() {
      code.classList.toggle('pseudocode', sourceCode.language === 'pseudocode');
      code.replaceChildren(...sourceCode.lines.map((sourceLine, line) => {
        const source = sourceLine.trimStart();
        const row = document.createElement('div');
        row.className = 'line';
        const number = document.createElement('span');
        number.className = 'number';
        number.textContent = line + 1;
        const codeText = document.createElement('span');
        codeText.style.paddingInlineStart = `${sourceLine.length - source.length}ch`;
        row.append(number, codeText);
        for (const segment of source.matchAll(/"[^"]*"|\b\w+\b|->|!=|==|\+\+|=|[^]/g)) {
          const token = segment[0];
          const span = document.createElement('span');
          if (/^(typedef|struct|int|void|if|while|and|or|do|return)$/.test(token)) span.className = 'syntax-keyword';
          else if (/^(\d+|NULL|EMPTY|NOT_FOUND|NO_SUCCESSOR|".*")$/.test(token)) span.className = 'syntax-number';
          else if (/^(->|!=|==|\+\+|=)$/.test(token)) span.className = 'syntax-operator';
          else if (/^\w/.test(token)) span.className = source.slice(segment.index + token.length).startsWith('(') ?
            'syntax-function' : 'syntax-variable';
          span.textContent = token;
          codeText.append(span);
        }
        return row;
      }));
    }

    function apply() {
      const raw = $('values').value.trim();
      const values = !raw || program.standalone ? [] : raw.split(/[,\s]+/);
      const integer = text => /^-?\d+$/.test(text) && Math.abs(Number(text)) <= 999;
      const badList = values.length > 6 || values.some(text => !integer(text));
      const badArg = (program.value && !integer($('value').value)) || (program.flag && !integer($('flag').value));
      if (badList || badArg) {
        $('error').textContent = translation(badList ? 'invalid' : 'invalidValue');
        return;
      }
      $('error').textContent = '';
      const trace = traceLinkedList(program, values.map(Number), Number($('value').value), Number($('flag').value));
      steps = [trace[0]];
      for (const step of trace.slice(1)) {
        const line = sourceCode.steps[step.line];
        if (!line) continue;
        const view = {...step, line: line - 1};
        if (steps.at(-1).line === view.line && programId === 'single-find' && line === 7) steps.pop();
        steps.push(view);
      }
      timeline.max = steps.length - 1;
      seek(0);
    }

    $('values').hidden = first.standalone;
    $('value').hidden = !first.value;
    $('flag').hidden = !first.flag;
    $('value').value = first.defaultValue ?? 6;
    $('mode').hidden = !alternate;
    $('inputs').hidden = !alternate && first.standalone && !first.value;
    $('mode').onchange = () => {
      program = linkedListPrograms[$('mode').value];
      sourceCode = linkedListSourceCode[$('mode').value];
      renderCode();
      apply();
    };
    $('inputs').onsubmit = event => { event.preventDefault(); apply(); };
    $('reset').onclick = () => seek(0);
    $('previous').onclick = () => seek(position - 1);
    $('next').onclick = () => seek(position + 1);
    play.onclick = togglePlay;
    timeline.oninput = () => seek(Number(timeline.value));
    const toggleCode = () => {
      code.hidden = !code.hidden;
    };
    exposeRemoteSimulation({
      timeline, code, isPlaying: () => timer !== null, seek,
      setPlaying: updatePlay, toggleCode
    });

    const parentOrigin = location.protocol === 'file:' ? '*' : location.origin;
    document.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing ||
          event.target.matches('input, select, textarea') || event.target.isContentEditable) return;
      const key = event.key.toLowerCase();
      if (['arrowleft','arrowright','e','v','p'].includes(key) && parent !== window) {
        parent.postMessage({type:'presentation-key', key:event.key, repeat:event.repeat}, parentOrigin);
      } else if (key === 'arrowdown' || key === 'arrowup') seek(position + (key === 'arrowdown' ? 1 : -1));
      else if (key === ' ' && !event.target.matches('button')) togglePlay();
      else if (key === 'c') {
        if (!event.repeat) toggleCode();
      } else return;
      event.preventDefault();
    });
    window.addEventListener('message', event => {
      if (event.source !== parent || (parentOrigin === '*' ? !['null','file://'].includes(event.origin) : event.origin !== parentOrigin)) return;
      const {type, delta, language} = event.data ?? {};
      if (type === 'presentation-language' && ['vi','en'].includes(language)) {
        root.lang = language;
        updateLanguage();
      }
      if (type === 'selection-pause') stop();
      if (type === 'selection-play') togglePlay();
      if (type === 'selection-pseudocode') toggleCode();
      if (type === 'selection-step' && [-1,1].includes(delta)) seek(position + delta);
      if (type === 'selection-speed' && [-1,1].includes(delta)) {
        speed.selectedIndex = Math.max(0, Math.min(speed.options.length - 1, speed.selectedIndex + delta));
      }
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
    renderCode();
    apply();
    updateLanguage();
    document.fonts.ready.then(() => {
      if (steps.length) renderGraph(steps[position]);
    });
  }
}

function initSortCodeSpace() {
  const frames = [...document.querySelectorAll('#deck iframe.sort-simulation')];
  window.addEventListener('message', event => {
    const localFile = location.protocol === 'file:' && ['null', 'file://'].includes(event.origin);
    if ((event.origin !== location.origin && !localFile) || event.data?.type !== 'sort-code-needs-space') return;
    const requested = event.data.rise;
    if (!Number.isFinite(requested) || requested < 0 || requested > sortCodeMaxRise) return;
    const frame = frames.find(candidate => candidate.contentWindow === event.source);
    const slide = frame?.closest('.sort-simulation-slide');
    if (!slide) return;

    // Use the space beside the title only when the title stays left of the code column.
    const title = slide.querySelector('h2');
    const range = document.createRange();
    range.selectNodeContents(title);
    const titleEnd = (range.getBoundingClientRect().right - title.getBoundingClientRect().left) /
      (title.getBoundingClientRect().width || 1);
    const titleGap = parseFloat(getComputedStyle(title).marginBottom) || 0;
    const available = titleEnd < 0.6 ? sortCodeMaxRise : Math.max(0, titleGap - 2);
    const previousRise = parseFloat(frame.style.getPropertyValue('--sort-code-rise')) || 0;
    const previousExtension = parseFloat(frame.style.getPropertyValue('--sort-code-extension')) || 0;
    const inset = slide.clientHeight * 0.03;
    const topRoom = Math.max(0, frame.offsetTop + previousRise - inset);
    const bottomRoom = Math.max(0, slide.clientHeight - inset -
      (frame.offsetTop + frame.offsetHeight - previousExtension));
    const rise = Math.min(requested, available, topRoom);
    const extension = requested > 0 ? Math.floor(bottomRoom) : 0;
    const bottom = requested > 0 ? Math.floor(slide.clientHeight - inset -
      (frame.offsetTop + previousRise - rise)) : undefined;
    frame.style.setProperty('--sort-code-rise', rise + 'px');
    frame.style.setProperty('--sort-code-extension', extension + 'px');
    event.source.postMessage({type: 'sort-code-space', rise, bottom}, localFile ? '*' : event.origin);
  });
}

function initSortSections() {
  {
    const bar = document.querySelector('.presentation-sections');
    const sortSlides = [...document.querySelectorAll('#deck > .slide')];
    const sections = sortSlides.flatMap((slide, index) => index === 0 || slide.classList.contains('sort-section') ? [index] : []);
    for (const index of sections) {
      const link = document.createElement('a');
      link.href = `#${index + 1}`;
      link.textContent = index === 0 ? 'Introduction' : sortSlides[index].querySelector('h1').textContent.trim().replace(/ Sort$/, '');
      if (index === 0) link.dataset.vi = 'Giới thiệu';
      bar.append(link);
    }
  }
}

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

const dsaPresentation = document.body.dataset.presentation;
if (document.documentElement.dataset.page === 'deck') {
  document.body.classList.toggle('preview', new URLSearchParams(location.search).has('preview'));
  if (dsaPresentation === 'dsa-sort') {
    initSortSections();
    initSortCodeSpace();
  }
  if (dsaPresentation === 'dsa-linked-lists') addLinkedListTranslations();
  initPresentationSections();
  initPresentation();
  initRemote();
  initPresentationLanguage();
  if (dsaPresentation === 'dsa-linked-lists') initLinkedListDiagrams();
  initPresentationMath();
} else if (document.documentElement.dataset.dsaView === 'linked-lists-simulation') {
  startLinkedListSimulation();
}
