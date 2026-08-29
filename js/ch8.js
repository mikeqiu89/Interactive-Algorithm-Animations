/* ============ 第8章 排序 Chapter 8 Sorting ============ */
(function () {
  const P = DSV.palette;
  const T = DSV.t;
  const ch = DSV.addChapter('sort', T('第8章 排序', 'Ch.8 Sorting'), '🔀',
    T('插入（直接/折半/希尔）、交换（冒泡/快排）、选择（简单选择/堆）、归并、基数、计数 → 外部排序（多路归并、败者树、置换选择、最佳归并树）。每趟动画下方同步显示书中的 C 代码。',
      'Insertion (direct/binary/shell), exchange (bubble/quick), selection (simple/heap), merge, radix, counting → external sorting (multiway merge, loser tree, replacement selection, optimal merge tree). Each animation is paired with the book’s C code.'));

  function mkSortViz(slug, title, desc, cx, code, genFn, extraControls) {
    DSV.addViz(ch, {
      slug, title, desc, complexity: cx, code,
      build() {
        const input = el('input', 'btn'); input.style.width = '210px'; input.placeholder = T('待排序数据', 'data to sort');
        const mk = () => {
          let a = parseNums(input.value);
          if (a.length < 4 || a.length > 12) { a = [49, 38, 65, 97, 76, 13, 27, 49]; input.value = a.join(' '); }
          return { a };
        };
        const pl = new Player({
          host: this, w: 920, h: 380,
          title, desc, complexity: cx, code,
          controls: [...(extraControls ? extraControls() : []), btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), input],
          initial: mk,
          gen: genFn,
          draw(ctx, st, env) {
            drawBars(ctx, st, env);
            if (st.stat2) label(ctx, st.stat2, env.w / 2, 26, P.muted, 12.5);
          }
        });
        pl.setData(mk());
      }
    });
  }

  /* ---------- 直接插入排序 ---------- */
  mkSortViz('insertsort', T('直接插入排序', 'Straight Insertion Sort'),
    T('把 L[i] 插入前面已有序的子表：从 i-1 往前看，比它大的都<b>后移一格</b>，最后放到空位。基本有序时效率高（O(n)），适合顺序表和链表。',
      'Insert L[i] into the sorted prefix: scan back from i−1, <b>shift larger elements right one slot</b>, then drop it in. Very fast on nearly-sorted data (O(n)); works on arrays and lists.'),
    '<span>' + T('空间 O(1)', 'Space O(1)') + '</span><span>' + T('最好 O(n)（有序）', 'best O(n) (sorted)') + '</span><span>' + T('最坏/平均 O(n²)', 'worst/avg O(n²)') + '</span><b>' + T('稳定', 'stable') + '</b>',
    [
      '<span style="color:#c586c0">void</span> InsertSort(<span style="color:#c586c0">int</span> A[], <span style="color:#c586c0">int</span> n){',
      T('  <span style="color:#c586c0">for</span>(i=2; i&lt;=n; i++)            <span style="color:#6a9955">// 依次插入 A[2..n]</span>', '  <span style="color:#c586c0">for</span>(i=2; i&lt;=n; i++)            <span style="color:#6a9955">// insert A[2..n] one by one</span>'),
      '    <span style="color:#c586c0">if</span>(A[i] &lt; A[i-1]){',
      T('      A[0] = A[i];               <span style="color:#6a9955">// 哨兵暂存待插入元素</span>', '      A[0] = A[i];               <span style="color:#6a9955">// sentinel holds the key</span>'),
      '      <span style="color:#c586c0">for</span>(j=i-1; A[0]&lt;A[j]; --j)',
      T('        A[j+1] = A[j];           <span style="color:#6a9955">// 后移</span>', '        A[j+1] = A[j];           <span style="color:#6a9955">// shift right</span>'),
      T('      A[j+1] = A[0];             <span style="color:#6a9955">// 放入空位</span>', '      A[j+1] = A[0];             <span style="color:#6a9955">// drop into place</span>'),
      '    }',
      '}'
    ],
    function (d) {
      const st = [], a = d.a.slice();
      let cmp = 0, mov = 0;
      const S = o => Object.assign({ arr: a.slice(), key: -1 }, o);
      st.push(S({ msg: T('第 1 个元素视为已有序，从第 2 个开始逐个插入', 'The first element counts as sorted; insert from the second one on'), line: 1 }));
      for (let i = 1; i < a.length; i++) {
        const key = a[i];
        let j = i - 1;
        st.push(S({ key: i, msg: T(`取出 A[${i}] = ${key}（哨兵），往前找插入位置`, `Take A[${i}] = ${key} (sentinel); scan left for its slot`), line: 4 }));
        while (j >= 0 && a[j] > key) {
          cmp++;
          a[j + 1] = a[j]; mov++;
          st.push(S({ arr: a.slice(), compare: [j], key: j + 1, msg: T(`A[${j}]=${a[j]} > ${key} → 后移一格`, `A[${j}]=${a[j]} > ${key} → shift right one slot`), line: 6 }));
          j--;
        }
        if (j >= 0) cmp++;
        a[j + 1] = key; mov++;
        st.push(S({ arr: a.slice(), key: j + 1, sorted: Array.from({ length: i + 1 }, (_, k) => k), msg: T(`放入 A[${j + 1}] = ${key}，前 ${i + 1} 个有序`, `Place A[${j + 1}] = ${key}; first ${i + 1} now sorted`), line: 7 }));
      }
      st.push(S({ arr: a.slice(), sorted: a.map((_, i) => i), msg: T(`<span class="ok">排序完成！</span>移动 ${mov} 次、比较 ${cmp} 次`, `<span class="ok">Sorted!</span> ${mov} moves, ${cmp} comparisons`), line: 7 }));
      return st;
    });

  /* ---------- 折半插入排序 ---------- */
  mkSortViz('binsertsort', T('折半插入排序', 'Binary Insertion Sort'),
    T('先用<b>折半查找</b>定位插入位置（比较次数降到 O(nlog₂n)），再统一后移。元素移动次数不变，依然是 O(n²)。',
      'Use <b>binary search</b> to find the insert position (comparisons drop to O(nlog₂n)), then shift in one go. Moves don’t change — still O(n²).'),
    '<span>' + T('比较 O(nlog₂n)', 'comparisons O(nlog₂n)') + '</span><span>' + T('移动仍 O(n²)', 'moves still O(n²)') + '</span><b>' + T('稳定', 'stable') + '</b>',
    [
      '<span style="color:#c586c0">void</span> InsertSort2(<span style="color:#c586c0">int</span> A[], <span style="color:#c586c0">int</span> n){',
      '  <span style="color:#c586c0">for</span>(i=2; i&lt;=n; i++){',
      '    A[0]=A[i]; low=1; high=i-1;',
      '    <span style="color:#c586c0">while</span>(low&lt;=high){ mid=(low+high)/2;',
      '      <span style="color:#c586c0">if</span>(A[mid]&gt;A[0]) high=mid-1; <span style="color:#c586c0">else</span> low=mid+1; }',
      '    <span style="color:#c586c0">for</span>(j=i-1; j&gt;=high+1; --j) A[j+1]=A[j];',
      '    A[high+1]=A[0];',
      '  }',
      '}'
    ],
    function (d) {
      const st = [], a = d.a.slice();
      const S = o => Object.assign({ arr: a.slice(), key: -1 }, o);
      st.push(S({ msg: T('前 1 个有序。对每个元素：先二分定位，再整体后移', 'First element sorted. For each: binary-locate the slot, then shift in bulk'), line: 1 }));
      for (let i = 1; i < a.length; i++) {
        const key = a[i];
        let low = 0, high = i - 1;
        st.push(S({ key: i, range: [0, i - 1], rangeTag: T('有序区', 'sorted'), msg: T(`A[${i}]=${key}，在 [0..${i - 1}] 中折半查找插入点`, `A[${i}]=${key}; binary-search its slot within [0..${i - 1}]`), line: 3 }));
        while (low <= high) {
          const mid = (low + high) >> 1;
          st.push(S({ key: i, compare: [mid], range: [low, high], rangeTag: T('查找中', 'searching'), msg: T(`mid=${mid}，A[${mid}]=${a[mid]} ${a[mid] > key ? '>' : '≤'} ${key} → ${a[mid] > key ? 'high=mid-1' : 'low=mid+1'}`, `mid=${mid}; A[${mid}]=${a[mid]} ${a[mid] > key ? '>' : '≤'} ${key} → ${a[mid] > key ? 'high=mid−1' : 'low=mid+1'}`), line: 5 }));
          if (a[mid] > key) high = mid - 1; else low = mid + 1;
        }
        for (let j = i - 1; j >= high + 1; j--) a[j + 1] = a[j];
        a[high + 1] = key;
        st.push(S({ arr: a.slice(), key: high + 1, sorted: Array.from({ length: i + 1 }, (_, k) => k), msg: T(`插入点 = high+1 = ${high + 1}，[0..${i}] 有序 ✓`, `Insert point = high+1 = ${high + 1}; [0..${i}] sorted ✓`), line: 7 }));
      }
      st.push(S({ arr: a.slice(), sorted: a.map((_, i) => i), msg: T(`<span class="ok">完成！</span>比较次数 ≈ O(nlog₂n)，但移动次数没有减少`, `<span class="ok">Done!</span> Comparisons ≈ O(nlog₂n), but moves are unchanged`), line: 7 }));
      return st;
    });

  /* ---------- 希尔排序 ---------- */
  mkSortViz('shellsort', T('希尔排序（缩小增量排序）', 'Shell Sort (diminishing increments)'),
    T('按增量 d 分成 d 组，各组内做<b>直接插入</b>；逐趟缩小 d（d=n/2 → … → 1）。先让序列「基本有序」，最后一趟 d=1 时只需少量移动。',
      'Split the array into d groups by increment d and <b>insertion-sort</b> each; shrink d each pass (n/2 → … → 1). Gets the array “nearly sorted” first, so the final d=1 pass barely moves anything.'),
    '<span>' + T('空间 O(1)', 'Space O(1)') + '</span><span>' + T('时间约 O(n^1.3)，最坏 O(n²)', '≈O(n^1.3), worst O(n²)') + '</span><b>' + T('不稳定', 'unstable') + '</b><span>' + T('仅适用于顺序表', 'sequential lists only') + '</span>',
    [
      '<span style="color:#c586c0">void</span> ShellSort(<span style="color:#c586c0">int</span> A[], <span style="color:#c586c0">int</span> n){',
      T('  <span style="color:#c586c0">for</span>(d=n/2; d&gt;=1; d=d/2)      <span style="color:#6a9955">// 增量变化</span>', '  <span style="color:#c586c0">for</span>(d=n/2; d&gt;=1; d=d/2)      <span style="color:#6a9955">// increments</span>'),
      T('    <span style="color:#c586c0">for</span>(i=d+1; i&lt;=n; ++i)      <span style="color:#6a9955">// 各子表交替插入</span>', '    <span style="color:#c586c0">for</span>(i=d+1; i&lt;=n; ++i)      <span style="color:#6a9955">// groups interleaved</span>'),
      '      <span style="color:#c586c0">if</span>(A[i]&lt;A[i-d]){',
      '        A[0]=A[i];',
      '        <span style="color:#c586c0">for</span>(j=i-d; j&gt;0 &amp;&amp; A[0]&lt;A[j]; j-=d) A[j+d]=A[j];',
      '        A[j+d]=A[0];',
      '      }',
      '}'
    ],
    function (d) {
      const st = [], a = d.a.slice(), n = a.length;
      const S = o => Object.assign({ arr: a.slice(), key: -1 }, o);
      for (let gap = n >> 1; gap >= 1; gap >>= 1) {
        st.push(S({ range: [0, n - 1], rangeTag: T(`增量 d=${gap}`, `gap d=${gap}`), msg: T(`<b>增量 d = ${gap}</b>：把数组按 下标 mod ${gap} 分成 ${gap} 组，各组内做直接插入`, `<b>Increment d = ${gap}</b>: group by index mod ${gap} (${gap} groups) and insertion-sort each`), line: 2 }));
        for (let i = gap; i < n; i++) {
          const key = a[i];
          let j = i - gap;
          if (a[j] <= key) continue;
          st.push(S({ key: i, msg: T(`组内插入：A[${i}]=${key} 与同组前一位 A[${j}]=${a[j]} 比较`, `In-group insert: compare A[${i}]=${key} with its group predecessor A[${j}]=${a[j]}`), line: 4 }));
          while (j >= 0 && a[j] > key) {
            a[j + gap] = a[j];
            st.push(S({ arr: a.slice(), compare: [j], key: j + gap, msg: T(`A[${j}]=${a[j]} > ${key} → 后移 ${gap} 格`, `A[${j}]=${a[j]} > ${key} → shift ${gap} right`), line: 6 }));
            j -= gap;
          }
          a[j + gap] = key;
          st.push(S({ arr: a.slice(), key: j + gap, msg: T(`放入 A[${j + gap}]=${key}`, `Place A[${j + gap}]=${key}`), line: 7 }));
        }
        st.push(S({ arr: a.slice(), sorted: a.map((_, i) => i), range: [0, n - 1], rangeTag: T(`d=${gap} 完成`, `d=${gap} done`), msg: T(`d=${gap} 一趟结束：${a.join(' ')}${gap === 1 ? ' <span class="ok">← 最终结果</span>' : '（已基本有序）'}`, `Pass d=${gap} done: ${a.join(' ')}${gap === 1 ? ' <span class="ok">← final result</span>' : ' (nearly sorted now)'}`), line: 2 }));
      }
      return st;
    });

  /* ---------- 冒泡排序 ---------- */
  mkSortViz('bubblesort', T('冒泡排序', 'Bubble Sort'),
    T('从后往前（或从前往后）<b>两两比较相邻元素</b>，逆序就交换，每趟把最小（大）元素「冒」到一端。某趟无交换可提前结束（有序时 O(n)）。可用于链表。',
      'Compare <b>adjacent pairs</b> front-to-back (or back-to-front), swapping on inversion, so each pass “bubbles” the min (max) to one end. Stops early when a pass makes no swap (O(n) when sorted). Works on lists too.'),
    '<span>' + T('空间 O(1)', 'Space O(1)') + '</span><span>' + T('最好 O(n)', 'best O(n)') + '</span><span>' + T('最坏/平均 O(n²)', 'worst/avg O(n²)') + '</span><b>' + T('稳定', 'stable') + '</b>',
    [
      '<span style="color:#c586c0">void</span> BubbleSort(<span style="color:#c586c0">int</span> A[], <span style="color:#c586c0">int</span> n){',
      '  <span style="color:#c586c0">for</span>(i=0; i&lt;n-1; i++){',
      T('    flag = <span style="color:#569cd6">false</span>;               <span style="color:#6a9955">// 本趟是否交换</span>', '    flag = <span style="color:#569cd6">false</span>;               <span style="color:#6a9955">// swapped this pass?</span>'),
      T('    <span style="color:#c586c0">for</span>(j=n-1; j&gt;i; j--)       <span style="color:#6a9955">// 从后往前两两比较</span>', '    <span style="color:#c586c0">for</span>(j=n-1; j&gt;i; j--)       <span style="color:#6a9955">// adjacent pairs, back to front</span>'),
      '      <span style="color:#c586c0">if</span>(A[j-1]&gt;A[j]){ swap; flag=<span style="color:#569cd6">true</span>; }',
      T('    <span style="color:#c586c0">if</span>(!flag) <span style="color:#c586c0">return</span>;          <span style="color:#6a9955">// 一趟没交换→已有序</span>', '    <span style="color:#c586c0">if</span>(!flag) <span style="color:#c586c0">return</span>;          <span style="color:#6a9955">// no swap → sorted</span>'),
      '  }',
      '}'
    ],
    function (d) {
      const st = [], a = d.a.slice(), n = a.length;
      let cmp = 0, swp = 0;
      const S = o => Object.assign({ arr: a.slice(), sorted: [] }, o);
      for (let i = 0; i < n - 1; i++) {
        let flag = false;
        st.push(S({ sorted: Array.from({ length: i }, (_, k) => k), range: [0, n - 1 - i], rangeTag: T(`第 ${i + 1} 趟`, `pass ${i + 1}`), msg: T(`<b>第 ${i + 1} 趟</b>：从后往前两两比较相邻元素`, `<b>Pass ${i + 1}</b>: compare adjacent pairs from back to front`), line: 2 }));
        for (let j = n - 1; j > i; j--) {
          cmp++;
          if (a[j - 1] > a[j]) {
            [a[j - 1], a[j]] = [a[j], a[j - 1]];
            swp++; flag = true;
            st.push(S({ arr: a.slice(), swap: [j - 1, j], sorted: Array.from({ length: i }, (_, k) => k), msg: T(`A[${j - 1}]=${a[j]} > A[${j}]=${a[j - 1]}？逆序 → 交换`, `A[${j - 1}]=${a[j]} > A[${j}]=${a[j - 1]}? inversion → swap`), line: 5 }));
          }
        }
        st.push(S({ arr: a.slice(), sorted: Array.from({ length: i + 1 }, (_, k) => k), msg: T(`第 ${i + 1} 趟结束：最小元素冒到头部${flag ? '' : '，<b>本趟无交换 → 提前结束！</b>'}`, `Pass ${i + 1} done: the minimum bubbled to the front${flag ? '' : '; <b>no swap this pass → finish early!</b>'}`), line: 6 }));
        if (!flag) break;
      }
      st.push(S({ arr: a.slice(), sorted: a.map((_, i) => i), msg: T(`<span class="ok">排序完成！</span>比较 ${cmp} 次、交换 ${swp} 次`, `<span class="ok">Sorted!</span> ${cmp} comparisons, ${swp} swaps`), line: 6 }));
      return st;
    });

  /* ---------- 快速排序 ---------- */
  mkSortViz('quicksort', T('快速排序 · Partition 划分过程', 'Quick Sort · the Partition Process'),
    T('每趟选第一个元素为<b>枢轴</b>，low/high 指针相向移动：比枢轴小的丢左边、大的丢右边，最后枢轴落到最终位置 —— <b>左边 ≤ 它 ≤ 右边</b>，再对左右子表递归。平均性能最优的内部排序。',
      'Each pass picks the first element as <b>pivot</b>; low/high pointers sweep toward each other — small items to the left, large to the right — until the pivot lands at its final spot (<b>left ≤ it ≤ right</b>), then recurse on both sides. The best average performer among internal sorts.'),
    '<span>' + T('空间 O(log₂n)（递归栈）', 'Space O(log₂n) (stack)') + '</span><span>' + T('平均 O(nlog₂n)', 'avg O(nlog₂n)') + '</span><span>' + T('最坏 O(n²)（基本有序时）', 'worst O(n²) (nearly sorted)') + '</span><b>' + T('不稳定', 'unstable') + '</b>',
    [
      '<span style="color:#c586c0">void</span> QuickSort(<span style="color:#c586c0">int</span> A[], <span style="color:#c586c0">int</span> low, <span style="color:#c586c0">int</span> high){',
      '  <span style="color:#c586c0">if</span>(low &lt; high){',
      T('    pivotpos = Partition(A, low, high);  <span style="color:#6a9955">// 划分</span>', '    pivotpos = Partition(A, low, high);  <span style="color:#6a9955">// partition</span>'),
      T('    QuickSort(A, low, pivotpos-1);       <span style="color:#6a9955">// 左子表</span>', '    QuickSort(A, low, pivotpos-1);       <span style="color:#6a9955">// left part</span>'),
      T('    QuickSort(A, pivotpos+1, high);      <span style="color:#6a9955">// 右子表</span>', '    QuickSort(A, pivotpos+1, high);      <span style="color:#6a9955">// right part</span>'),
      '  }',
      '}',
      '<span style="color:#c586c0">int</span> Partition(<span style="color:#c586c0">int</span> A[], <span style="color:#c586c0">int</span> low, <span style="color:#c586c0">int</span> high){',
      '  pivot = A[low];',
      '  <span style="color:#c586c0">while</span>(low &lt; high){',
      '    <span style="color:#c586c0">while</span>(low&lt;high &amp;&amp; A[high]&gt;=pivot) --high;',
      T('    A[low] = A[high];                    <span style="color:#6a9955">// 小的丢左边</span>', '    A[low] = A[high];                    <span style="color:#6a9955">// small to the left</span>'),
      '    <span style="color:#c586c0">while</span>(low&lt;high &amp;&amp; A[low]&lt;=pivot) ++low;',
      T('    A[high] = A[low];                    <span style="color:#6a9955">// 大的丢右边</span>', '    A[high] = A[low];                    <span style="color:#6a9955">// large to the right</span>'),
      '  }',
      T('  A[low] = pivot;  <span style="color:#c586c0">return</span> low;   <span style="color:#6a9955">// 枢轴归位</span>', '  A[low] = pivot;  <span style="color:#c586c0">return</span> low;   <span style="color:#6a9955">// pivot lands</span>'),
      '}'
    ],
    function (d) {
      const st = [], a = d.a.slice(), n = a.length;
      const S = o => Object.assign({ arr: a.slice(), low: -1, high: -1, pivot: -1 }, o);
      const tasks = [[0, n - 1]];
      while (tasks.length) {
        const [lo, hi] = tasks.shift();
        if (lo >= hi) {
          if (lo === hi) st.push(S({ range: [lo, hi], rangeTag: T('单元素', 'single'), msg: T(`[${lo}..${hi}] 只剩一个元素，天然有序，返回`, `[${lo}..${hi}] has one element — already sorted, return`), line: 2 }));
          continue;
        }
        st.push(S({ range: [lo, hi], rangeTag: T(`待划分 [${lo}..${hi}]`, `to partition [${lo}..${hi}]`), pivot: lo, low: lo, high: hi, msg: T(`QuickSort([${lo}..${hi}])：取 A[${lo}]=${a[lo]} 为<b>枢轴 pivot</b>，low=${lo}，high=${hi}`, `QuickSort([${lo}..${hi}]): take A[${lo}]=${a[lo]} as <b>pivot</b>, low=${lo}, high=${hi}`), line: 8 }));
        const pivot = a[lo];
        let L = lo, H = hi;
        while (L < H) {
          while (L < H && a[H] >= pivot) H--;
          if (L < H) { a[L] = a[H]; st.push(S({ arr: a.slice(), range: [lo, hi], rangeTag: T('划分中', 'partitioning'), pivot: L, low: L, high: H, msg: T(`high 左移：A[${H}]=${a[H]} < ${pivot} → 挖出填到左边 A[${L}]`, `high moves left: A[${H}]=${a[H]} < ${pivot} → fill it into the left at A[${L}]`), line: 11 })); }
          while (L < H && a[L] <= pivot) L++;
          if (L < H) { a[H] = a[L]; st.push(S({ arr: a.slice(), range: [lo, hi], rangeTag: '划分中', pivot: H, low: L, high: H, msg: T(`low 右移：A[${L}]=${a[L]} > ${pivot} → 填到右边 A[${H}]`, `low moves right: A[${L}]=${a[L]} > ${pivot} → fill it into the right at A[${H}]`), line: 13 })); }
        }
        a[L] = pivot;
        st.push(S({ arr: a.slice(), range: [lo, hi], rangeTag: T('划分完成', 'partitioned'), pivot: L, msg: T(`low==high=${L} → 枢轴 <b>${pivot}</b> 归位 A[${L}]：左边都 ≤ ${pivot} ≤ 右边。递归 [${lo}..${L - 1}] 和 [${L + 1}..${hi}]`, `low==high=${L} → pivot <b>${pivot}</b> lands at A[${L}]: everything left ≤ ${pivot} ≤ everything right. Recurse [${lo}..${L - 1}] and [${L + 1}..${hi}]`), line: 15 }));
        tasks.push([lo, L - 1], [L + 1, hi]);
      }
      st.push(S({ arr: a.slice(), sorted: a.map((_, i) => i), msg: T(`<span class="ok">排序完成！</span>每一趟至少有一个元素（枢轴）放到最终位置`, `<span class="ok">Sorted!</span> Each pass places at least one element (a pivot) at its final position`), line: 4 }));
      return st;
    });

  /* ---------- 简单选择排序 ---------- */
  mkSortViz('selectsort', T('简单选择排序', 'Simple Selection Sort'),
    T('第 i 趟从 [i..n-1] 中<b>选出最小元素</b>与第 i 个交换。比较次数固定 n(n-1)/2，与初始状态无关；交换次数 ≤ n-1。',
      'Pass i <b>selects the minimum</b> of [i..n−1] and swaps it with position i. Comparisons are fixed at n(n−1)/2 regardless of input; swaps ≤ n−1.'),
    '<span>' + T('空间 O(1)', 'Space O(1)') + '</span><span>' + T('比较恒为 O(n²)', 'always O(n²) comparisons') + '</span><span>' + T('交换 O(n)', 'O(n) swaps') + '</span><b>' + T('不稳定', 'unstable') + '</b>',
    [
      '<span style="color:#c586c0">void</span> SelectSort(<span style="color:#c586c0">int</span> A[], <span style="color:#c586c0">int</span> n){',
      '  <span style="color:#c586c0">for</span>(i=0; i&lt;n-1; i++){',
      T('    min = i;                       <span style="color:#6a9955">// 记录最小元素位置</span>', '    min = i;                       <span style="color:#6a9955">// track the minimum’s index</span>'),
      '    <span style="color:#c586c0">for</span>(j=i+1; j&lt;n; j++)',
      '      <span style="color:#c586c0">if</span>(A[j]&lt;A[min]) min=j;',
      '    <span style="color:#c586c0">if</span>(min!=i) swap(A[i], A[min]);',
      '  }',
      '}'
    ],
    function (d) {
      const st = [], a = d.a.slice(), n = a.length;
      let cmp = 0;
      const S = o => Object.assign({ arr: a.slice(), sorted: [] }, o);
      for (let i = 0; i < n - 1; i++) {
        let mn = i;
        st.push(S({ sorted: Array.from({ length: i }, (_, k) => k), range: [i, n - 1], rangeTag: T(`第 ${i + 1} 趟待选区`, `pass ${i + 1} range`), msg: T(`<b>第 ${i + 1} 趟</b>：在 [${i}..${n - 1}] 中找最小值，暂定 A[${i}]=${a[i]}`, `<b>Pass ${i + 1}</b>: find the minimum of [${i}..${n - 1}], tentatively A[${i}]=${a[i]}`), line: 3 }));
        for (let j = i + 1; j < n; j++) {
          cmp++;
          st.push(S({ arr: a.slice(), compare: [mn, j], sorted: Array.from({ length: i }, (_, k) => k), msg: T(`比较 A[${j}]=${a[j]} 与当前最小 A[${mn}]=${a[mn]}${a[j] < a[mn] ? ' → 更新 min=' + j : ''}`, `Compare A[${j}]=${a[j]} with current min A[${mn}]=${a[mn]}${a[j] < a[mn] ? ' → min=' + j : ''}`), line: 5 }));
          if (a[j] < a[mn]) mn = j;
        }
        if (mn !== i) {
          [a[i], a[mn]] = [a[mn], a[i]];
          st.push(S({ arr: a.slice(), swap: [i, mn], sorted: Array.from({ length: i + 1 }, (_, k) => k), msg: T(`最小值 ${a[i]} 与 A[${i}] 交换 → 前 ${i + 1} 个有序`, `Swap the minimum ${a[i]} with A[${i}] → first ${i + 1} sorted`), line: 6 }));
        } else {
          st.push(S({ arr: a.slice(), sorted: Array.from({ length: i + 1 }, (_, k) => k), msg: T(`A[${i}] 本来就最小，无需交换`, `A[${i}] is already the minimum — no swap`), line: 6 }));
        }
      }
      st.push(S({ arr: a.slice(), sorted: a.map((_, i) => i), msg: T(`<span class="ok">完成！</span>共比较 ${cmp} 次（固定 n(n-1)/2，与初始序列无关）`, `<span class="ok">Done!</span> ${cmp} comparisons (fixed n(n−1)/2, input-independent)`), line: 6 }));
      return st;
    });

  /* ---------- 堆排序 ---------- */
  DSV.addViz(ch, {
    slug: 'heapsort', title: T('堆排序 · 建大根堆 + 输出堆顶', 'Heap Sort · Build a Max-Heap & Drain It'),
    desc: T('把数组看成<b>完全二叉树</b>（i 的孩子 = 2i+1、2i+2）。先自底向上建大根堆（从最后非终端结点 ⌊n/2⌋-1 起 sift down），再每趟：堆顶与堆底交换 → 堆大小 -1 → 重新下沉调整。',
      'Treat the array as a <b>complete binary tree</b> (children of i = 2i+1, 2i+2). Build a max-heap bottom-up (sift down from node ⌊n/2⌋−1), then each pass: swap root with the heap’s last leaf → shrink the heap → sift down again.'),
    complexity: '<span>' + T('空间 O(1)', 'Space O(1)') + '</span><b>' + T('建堆 O(n)，排序 O(nlog₂n)', 'heapify O(n), sort O(nlog₂n)') + '</b><span>' + T('不稳定', 'unstable') + '</span><span>' + T('适合海量数据 Top-K', 'great for Top-K on huge data') + '</span>',
    build() {
      const input = el('input', 'btn'); input.style.width = '210px'; input.placeholder = T('待排序数据', 'data to sort');
      const mk = () => {
        let a = parseNums(input.value);
        if (a.length < 4 || a.length > 10) { a = [49, 38, 65, 97, 76, 13, 27]; input.value = a.join(' '); }
        return { a };
      };
      const pl = new Player({
        host: this, w: 920, h: 500,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), input],
        initial: mk,
        code: [
          '<span style="color:#c586c0">void</span> BuildMaxHeap(<span style="color:#c586c0">int</span> A[], <span style="color:#c586c0">int</span> len){',
          T('  <span style="color:#c586c0">for</span>(i=len/2; i&gt;=1; i--)  <span style="color:#6a9955">// 从后往前检查所有非终端结点</span>', '  <span style="color:#c586c0">for</span>(i=len/2; i&gt;=1; i--)  <span style="color:#6a9955">// check internal nodes back to front</span>'),
          '    HeadAdjust(A, i, len);',
          '}',
          T('<span style="color:#c586c0">void</span> HeadAdjust(<span style="color:#c586c0">int</span> A[], <span style="color:#c586c0">int</span> k, <span style="color:#c586c0">int</span> len){  <span style="color:#6a9955">// 下沉</span>', '<span style="color:#c586c0">void</span> HeadAdjust(<span style="color:#c586c0">int</span> A[], <span style="color:#c586c0">int</span> k, <span style="color:#c586c0">int</span> len){  <span style="color:#6a9955">// sift down</span>'),
          '  A[0]=A[k];',
          T('  <span style="color:#c586c0">for</span>(i=2*k; i&lt;=len; i*=2){     <span style="color:#6a9955">// 沿大的孩子下沉</span>', '  <span style="color:#c586c0">for</span>(i=2*k; i&lt;=len; i*=2){     <span style="color:#6a9955">// follow the larger child</span>'),
          '    <span style="color:#c586c0">if</span>(i&lt;len &amp;&amp; A[i]&lt;A[i+1]) i++;',
          '    <span style="color:#c586c0">if</span>(A[0]&gt;=A[i]) <span style="color:#c586c0">break</span>; <span style="color:#c586c0">else</span> { A[k]=A[i]; k=i; }',
          '  }',
          '  A[k]=A[0];',
          '}',
          T('<span style="color:#6a9955">// 排序：swap(A[1],A[len--]); HeadAdjust(A,1,len);</span>', '<span style="color:#6a9955">// sort: swap(A[1],A[len--]); HeadAdjust(A,1,len);</span>')
        ],
        gen(d) {
          const st = [], a = d.a.slice(), n = a.length;
          const S = o => Object.assign({ arr: a.slice(), heapSize: n, phase: '' }, o);
          function sift(k, size, phase) {
            let cur = k;
            while (true) {
              const l = 2 * cur + 1, r = 2 * cur + 2;
              if (l >= size) { st.push(S({ arr: a.slice(), heapSize: size, phase, treeHl: [cur], msg: T(`A[${cur}] 是叶子，下沉结束`, `A[${cur}] is a leaf — sift ends`) })); break; }
              let big = l;
              if (r < size && a[r] > a[l]) big = r;
              st.push(S({ arr: a.slice(), heapSize: size, phase, treeHl: [cur, big], compare: [cur, big], msg: T(`比较 A[${cur}]=${a[cur]} 与较大孩子 A[${big}]=${a[big]}${a[cur] >= a[big] ? ' → 已满足大根堆，结束' : ' → 交换并继续下沉'}`, `Compare A[${cur}]=${a[cur]} with its larger child A[${big}]=${a[big]}${a[cur] >= a[big] ? ' → max-heap holds, stop' : ' → swap and keep sifting'}`) }));
              if (a[cur] >= a[big]) break;
              [a[cur], a[big]] = [a[big], a[cur]];
              cur = big;
            }
          }
          st.push(S({ msg: T(`数组按完全二叉树存放：A[i] 的孩子 = A[2i+1]、A[2i+2]（0起）。从最后非终端结点 ${Math.floor(n / 2) - 1} 起倒序建堆`, `The array doubles as a complete binary tree: children of A[i] = A[2i+1], A[2i+2] (0-based). Build the heap backwards from the last internal node ${Math.floor(n / 2) - 1}`), line: 1 }));
          for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
            st.push(S({ arr: a.slice(), heapSize: n, phase: T('建堆', 'heapify'), treeHl: [i], msg: T(`<b>建堆</b>：检查非终端结点 A[${i}]=${a[i]}，把它下沉到正确位置`, `<b>Heapify</b>: check internal node A[${i}]=${a[i]} and sift it into place`), line: 2 }));
            sift(i, n, T('建堆', 'heapify'));
            st.push(S({ arr: a.slice(), heapSize: n, phase: T('建堆', 'heapify'), treeHl: [i], msg: T(`以 ${i} 为根的子树已是大根堆`, `Subtree rooted at ${i} is now a max-heap`) }));
          }
          st.push(S({ arr: a.slice(), heapSize: n, phase: T('建堆完成', 'heap ready'), treeHl: [0], msg: T(`<span class="ok">大根堆建成！</span>堆顶 A[0]=${a[0]} 是最大值`, `<span class="ok">Max-heap built!</span> The root A[0]=${a[0]} is the maximum`) }));
          for (let size = n - 1; size >= 1; size--) {
            [a[0], a[size]] = [a[size], a[0]];
            st.push(S({ arr: a.slice(), heapSize: size, phase: T('排序', 'sort'), swap: [0, size], sorted: Array.from({ length: n - size }, (_, k) => size + k), treeHl: [0, size], msg: T(`堆顶与堆底交换 → 最大值归位（橙色），堆大小 ${size + 1}→${size}`, `Swap root with the heap’s last leaf → the maximum is placed (orange); heap size ${size + 1}→${size}`) }));
            st.push(S({ arr: a.slice(), heapSize: size, phase: T('排序', 'sort'), treeHl: [0], sorted: Array.from({ length: n - size }, (_, k) => size + k), msg: T(`新堆顶 A[0]=${a[0]} 下沉，重新调整 [0..${size - 1}]`, `The new root A[0]=${a[0]} sifts down, re-adjusting [0..${size - 1}]`) }));
            sift(0, size, T('排序', 'sort'));
          }
          st.push(S({ arr: a.slice(), heapSize: 0, sorted: a.map((_, i) => i), msg: T(`<span class="ok">排序完成！</span>建堆 O(n)，之后 n-1 趟每趟 O(logn) ⇒ 总 O(nlog₂n)`, `<span class="ok">Sorted!</span> Heapify O(n), then n−1 passes of O(logn) ⇒ O(nlog₂n) total`) }));
          return st;
        },
        draw(ctx, st, env) {
          const n = st.arr.length;
          const treeArr = st.arr;
          const positions = [];
          for (let i = 0; i < n; i++) {
            const d = Math.floor(Math.log2(i + 1));
            const posInLevel = i - (Math.pow(2, d) - 1);
            const cnt = Math.pow(2, d);
            positions.push({ x: 30 + (posInLevel + 0.5) * (330 / cnt), y: 70 + d * 78, d });
          }
          const heapSize = st.heapSize;
          for (let i = 1; i < n; i++) {
            const par = (i - 1) >> 1;
            const dead = i >= heapSize;
            arrow(ctx, positions[par].x, positions[par].y + 16, positions[i].x, positions[i].y - 16,
              dead ? P.ghost : (st.treeHl && (st.treeHl.includes(i) || st.treeHl.includes(par)) ? P.warn : P.nodeBorder), 1.5);
          }
          for (let i = 0; i < n; i++) {
            const p = positions[i], dead = i >= heapSize;
            let fill = dead ? P.cell : 'rgba(91,140,255,.14)', stroke = dead ? P.faint : P.nodeBorder, tc = dead ? P.dim : P.text;
            if (st.treeHl && st.treeHl.includes(i) && !dead) { fill = 'rgba(255,209,102,.3)'; stroke = P.hl; }
            if (st.swap && st.swap.includes(i)) { fill = 'rgba(255,93,115,.3)'; stroke = P.bad; }
            if (st.sorted && st.sorted.includes(i) && dead) { fill = 'rgba(62,207,142,.1)'; stroke = 'rgba(62,207,142,.4)'; }
            ctx.beginPath(); ctx.arc(p.x, p.y, 16, 0, 7);
            ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
            label(ctx, String(treeArr[i]), p.x, p.y, tc, 12.5, 700);
          }
          label(ctx, st.phase ? `【${st.phase}】` : '', 200, 30, P.accent, 14, 700);
          const cw = 46, x0 = 415, y0 = 90;
          label(ctx, T('数组视图（下标 i，孩子 2i+1 / 2i+2）', 'array view (index i, children 2i+1 / 2i+2)'), x0 + (n * (cw + 5)) / 2, 60, P.muted, 12.5);
          treeArr.forEach((v, i) => {
            const x = x0 + i * (cw + 5);
            let fill = P.cell, stroke = P.nodeBorder;
            if (i < heapSize) { fill = 'rgba(91,140,255,.12)'; }
            if (st.compare && st.compare.includes(i)) { fill = 'rgba(255,209,102,.28)'; stroke = P.hl; }
            if (st.swap && st.swap.includes(i)) { fill = 'rgba(255,93,115,.3)'; stroke = P.bad; }
            if (st.sorted && st.sorted.includes(i)) { fill = 'rgba(62,207,142,.16)'; stroke = P.ok; }
            ctx.fillStyle = fill; rr(ctx, x, y0, cw, 40, 6); ctx.fill();
            ctx.strokeStyle = stroke; ctx.lineWidth = 1.6; ctx.stroke();
            label(ctx, String(v), x + cw / 2, y0 + 20, st.sorted && st.sorted.includes(i) ? P.ok : P.text, 13, 700);
            label(ctx, String(i), x + cw / 2, y0 + 52, P.muted, 10.5);
          });
          if (heapSize > 0 && heapSize < n) {
            const x = x0 + heapSize * (cw + 5);
            ctx.strokeStyle = P.ok; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(x - 4, y0 - 12); ctx.lineTo(x - 4, y0 + 66); ctx.stroke(); ctx.setLineDash([]);
            label(ctx, T('堆边界', 'heap edge'), x, y0 - 22, P.ok, 11);
          }
          label(ctx, T('绿 = 已归位（堆外）· 黄 = 当前比较 · 红 = 交换', 'green = placed (outside heap) · yellow = comparing · red = swapping'), env.w / 2, env.h - 26, P.muted, 12);
          label(ctx, T('大根堆：A[i] ≥ A[2i+1] 且 A[i] ≥ A[2i+2]（升序用大根堆，堆顶最大）', 'Max-heap: A[i] ≥ A[2i+1] and A[i] ≥ A[2i+2] (ascending order uses a max-heap; the root is the max)'), env.w / 2, env.h - 46, P.muted, 12);
        }
      });
      pl.setData(mk());
    }
  });

  /* ---------- 归并排序 ---------- */
  mkSortViz('mergesort', T('二路归并排序', 'Two-way Merge Sort'),
    T('「分」到每组 1 个元素，再两两<b>归并</b>：双指针比较两个有序子表头，小者进入辅助数组，最后整体拷回。n 个元素共 ⌈log₂n⌉ 趟归并。',
      '“Divide” down to single elements, then <b>merge</b> pairwise: two pointers compare the heads of both sorted runs, the smaller enters the aux array, and everything is copied back. ⌈log₂n⌉ merge passes for n elements.'),
    '<span>' + T('空间 O(n)（辅助数组）', 'Space O(n) (aux array)') + '</span><span>' + T('时间恒 O(nlog₂n)', 'always O(nlog₂n)') + '</span><b>' + T('稳定', 'stable') + '</b><span>' + T('可用于外部排序、链表', 'used by external sort & lists') + '</span>',
    [
      '<span style="color:#c586c0">void</span> Merge(<span style="color:#c586c0">int</span> A[], <span style="color:#c586c0">int</span> low, <span style="color:#c586c0">int</span> mid, <span style="color:#c586c0">int</span> high){',
      T('  <span style="color:#6a9955">// A[low..mid] 与 A[mid+1..high] 各自有序</span>', '  <span style="color:#6a9955">// A[low..mid] and A[mid+1..high] are each sorted</span>'),
      '  i=low, j=mid+1, k=low;',
      T('  <span style="color:#c586c0">while</span>(i&lt;=mid &amp;&amp; j&lt;=high)   <span style="color:#6a9955">// 双指针取小者</span>', '  <span style="color:#c586c0">while</span>(i&lt;=mid &amp;&amp; j&lt;=high)   <span style="color:#6a9955">// two pointers take the smaller</span>'),
      T('    B[k++] = A[i]&lt;=A[j] ? A[i++] : A[j++];   <span style="color:#6a9955">// ≤ 保证稳定</span>', '    B[k++] = A[i]&lt;=A[j] ? A[i++] : A[j++];   <span style="color:#6a9955">// ≤ keeps it stable</span>'),
      T('  <span style="color:#c586c0">while</span>(i&lt;=mid)  B[k++]=A[i++];  <span style="color:#6a9955">// 收尾</span>', '  <span style="color:#c586c0">while</span>(i&lt;=mid)  B[k++]=A[i++];  <span style="color:#6a9955">// tail</span>'),
      '  <span style="color:#c586c0">while</span>(j&lt;=high) B[k++]=A[j++];',
      T('  <span style="color:#c586c0">for</span>(k=low; k&lt;=high; k++) A[k]=B[k];  <span style="color:#6a9955">// 拷回</span>', '  <span style="color:#c586c0">for</span>(k=low; k&lt;=high; k++) A[k]=B[k];  <span style="color:#6a9955">// copy back</span>'),
      '}'
    ],
    function (d) {
      const st = [], a = d.a.slice(), n = a.length;
      const S = o => Object.assign({ arr: a.slice() }, o);
      st.push(S({ msg: T('自顶向下分解，自底向上归并', 'Divide top-down, merge bottom-up'), line: 0 }));
      const tasks = [];
      function msort(lo, hi) {
        if (lo >= hi) return;
        const mid = (lo + hi) >> 1;
        msort(lo, mid); msort(mid + 1, hi);
        tasks.push([lo, mid, hi]);
      }
      msort(0, n - 1);
      tasks.forEach(([lo, mid, hi]) => {
        st.push(S({ range: [lo, hi], rangeTag: T(`归并 [${lo}..${mid}] + [${mid + 1}..${hi}]`, `merge [${lo}..${mid}] + [${mid + 1}..${hi}]`), compare: [], msg: T(`归并区间 [${lo}..${hi}]：左半 ${a.slice(lo, mid + 1).join(' ')} ∥ 右半 ${a.slice(mid + 1, hi + 1).join(' ')}`, `Merging [${lo}..${hi}]: left ${a.slice(lo, mid + 1).join(' ')} ∥ right ${a.slice(mid + 1, hi + 1).join(' ')}`), line: 2 }));
        const b = a.slice();
        let i = lo, j = mid + 1, k = lo;
        while (i <= mid && j <= hi) {
          const takeLeft = a[i] <= a[j];
          b[k] = takeLeft ? a[i] : a[j];
          st.push(S({ arr: b.slice(), range: [lo, hi], rangeTag: T('归并中', 'merging'), compare: [takeLeft ? i : j], key: k, msg: T(`比较 ${a[i]} ≤ ${a[j]} ？${takeLeft ? '取左半' : '取右半'} ${b[k]} 放入 B[${k}]（取等取左边 → <b>稳定</b>）`, `Compare ${a[i]} ≤ ${a[j]}? ${takeLeft ? 'take left' : 'take right'} ${b[k]} into B[${k}] (ties take left → <b>stable</b>)`), line: 5 }));
          if (takeLeft) i++; else j++;
          k++;
        }
        while (i <= mid) { b[k] = a[i]; st.push(S({ arr: b.slice(), range: [lo, hi], rangeTag: T('收尾', 'drain'), key: k, msg: T(`左半剩余直接抄入 B[${k}] = ${a[i]}`, `Left run remains — copy into B[${k}] = ${a[i]}`), line: 6 })); i++; k++; }
        while (j <= hi) { b[k] = a[j]; st.push(S({ arr: b.slice(), range: [lo, hi], rangeTag: T('收尾', 'drain'), key: k, msg: T(`右半剩余直接抄入 B[${k}] = ${a[j]}`, `Right run remains — copy into B[${k}] = ${a[j]}`), line: 7 })); j++; k++; }
        for (let t = lo; t <= hi; t++) a[t] = b[t];
        st.push(S({ arr: a.slice(), range: [lo, hi], rangeTag: T('完成', 'done'), sorted: [], msg: T(`[${lo}..${hi}] 归并完成并拷回：${a.slice(lo, hi + 1).join(' ')}`, `[${lo}..${hi}] merged & copied back: ${a.slice(lo, hi + 1).join(' ')}`), line: 8 }));
      });
      st.push(S({ arr: a.slice(), sorted: a.map((_, i) => i), msg: T(`<span class="ok">完成！</span>归并趟数 = ⌈log₂n⌉，每趟 O(n)。空间 O(n) 是它最大的缺点`, `<span class="ok">Done!</span> ⌈log₂n⌉ passes of O(n). The O(n) space is its main drawback`), line: 8 }));
      return st;
    });

  /* ---------- 基数排序 ---------- */
  DSV.addViz(ch, {
    slug: 'radixsort', title: T('基数排序 · 多趟分配-收集（LSD）', 'Radix Sort · distribute & collect passes (LSD)'),
    desc: T('不比较元素！按<b>个位→十位→百位</b>依次「分配」到 0~9 的队列再「收集」。d 趟后自然有序。基于链式队列实现。',
      'No comparisons at all! “Distribute” elements into queues 0–9 by <b>ones → tens → hundreds</b>, then “collect”. After d passes the array is sorted. Implemented with linked queues.'),
    complexity: '<span>' + T('时间 O(d(n+r))，r=基数10', 'O(d(n+r)), radix r=10') + '</span><span>' + T('空间 O(r)', 'Space O(r)') + '</span><b>' + T('稳定', 'stable') + '</b>',
    build() {
      const input = el('input', 'btn'); input.style.width = '220px'; input.placeholder = T('0~999 的整数', 'integers 0–999');
      const mk = () => {
        let a = parseNums(input.value);
        if (a.length < 4 || a.length > 10 || a.some(x => x < 0 || x > 999)) { a = [520, 211, 438, 888, 7, 167, 96, 430]; input.value = a.join(' '); }
        return { a };
      };
      const pl = new Player({
        host: this, w: 920, h: 460,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), input],
        initial: mk,
        code: [
          T('<span style="color:#6a9955">// d 趟「分配-收集」：第 k 趟按 10^k 位</span>', '<span style="color:#6a9955">// d passes of “distribute-collect”: pass k uses digit 10^k</span>'),
          '<span style="color:#c586c0">for</span>(k=0; k&lt;d; k++){',
          T('  分配：每个元素按第 k 位数字放入对应队列 Q[0..9];', '  distribute: put each element into Q[0..9] by its k-th digit;'),
          T('  收集：Q0..Q9 依次首尾相接;', '  collect: concatenate Q0..Q9 in order;'),
          '}',
          T('<span style="color:#6a9955">// 每个队列先进先出 → 稳定性得以保证</span>', '<span style="color:#6a9955">// each queue is FIFO → stability is preserved</span>')
        ],
        gen(d) {
          const st = [];
          let a = d.a.slice();
          const maxD = Math.max(...a).toString().length;
          const S = o => Object.assign({ arr: a.slice(), buckets: null, digit: 0 }, o);
          st.push(S({ msg: T(`共需 d = ${maxD} 趟（最大值 ${Math.max(...a)} 有 ${maxD} 位）`, `Needs d = ${maxD} passes (the max ${Math.max(...a)} has ${maxD} digits)`), line: 0 }));
          for (let p = 0; p < maxD; p++) {
            const dig = Math.pow(10, p);
            const name = T(['个位', '十位', '百位'][p], ['ones', 'tens', 'hundreds'][p]);
            const buckets = Array.from({ length: 10 }, () => []);
            st.push(S({ arr: a.slice(), digit: p, msg: T(`<b>第 ${p + 1} 趟：按${name}分配</b>（考察 10^${p} 位）`, `<b>Pass ${p + 1}: distribute by ${name}</b> (digit 10^${p})`), line: 2 }));
            a.forEach(x => {
              const b = Math.floor(x / dig) % 10;
              buckets[b].push(x);
              st.push(S({ arr: a.slice(), buckets: buckets.map(q => q.slice()), digit: p, hi: x, msg: T(`${x} 的${name}是 <b>${b}</b> → 放入队列 Q[${b}]`, `${x}’s ${name} digit is <b>${b}</b> → into queue Q[${b}]`) }));
            });
            a = buckets.flat();
            st.push(S({ arr: a.slice(), buckets: buckets.map(q => q.slice()), digit: p, collected: true, msg: T(`<b>收集</b>：Q0→Q9 依次串起来：${a.join(' ')}`, `<b>Collect</b>: concatenate Q0→Q9: ${a.join(' ')}`) }));
          }
          st.push(S({ arr: a.slice(), sorted: a.map((_, i) => i), msg: T(`<span class="ok">完成！</span>全程没有一次元素比较。O(d(n+r))，r=10`, `<span class="ok">Done!</span> Not a single element comparison. O(d(n+r)), r=10`), line: 5 }));
          return st;
        },
        draw(ctx, st, env) {
          const a = st.arr;
          const cw = 52, x0 = (env.w - a.length * (cw + 5)) / 2, y0 = 54;
          label(ctx, st.collected ? T('收集后（队列 Q0→Q9 串联）', 'after collecting (Q0→Q9 concatenated)') : T('当前数组', 'current array'), env.w / 2, 28, P.muted, 12.5);
          a.forEach((v, i) => {
            const x = x0 + i * (cw + 5);
            let fill = P.cell, stroke = P.nodeBorder;
            if (st.hi === v && !st.collected) { fill = 'rgba(255,209,102,.3)'; stroke = P.hl; }
            if (st.sorted && st.sorted.includes(i)) { fill = 'rgba(62,207,142,.16)'; stroke = P.ok; }
            ctx.fillStyle = fill; rr(ctx, x, y0, cw, 38, 6); ctx.fill();
            ctx.strokeStyle = stroke; ctx.stroke();
            label(ctx, String(v), x + cw / 2, y0 + 19, st.sorted && st.sorted.includes(i) ? P.ok : P.text, 13.5, 700);
          });
          if (st.buckets) {
            const bx = 70, bw = 66, bh = 22, by0 = 130;
            label(ctx, T(`按${['个位', '十位', '百位'][st.digit]}分配到 10 个队列（先进先出）`, `distribute by ${['ones', 'tens', 'hundreds'][st.digit]} into 10 FIFO queues`), env.w / 2, 118, P.accent, 13, 600);
            for (let b = 0; b < 10; b++) {
              const y = by0 + b * (bh + 6);
              ctx.fillStyle = 'rgba(91,140,255,.08)';
              rr(ctx, bx, y, bw, bh, 5); ctx.fill();
              ctx.strokeStyle = P.nodeBorder; ctx.stroke();
              label(ctx, `Q${b}`, bx + 20, y + bh / 2, P.muted, 11.5, 700);
              (st.buckets[b] || []).forEach((v, i) => {
                const x = bx + 40 + i * 56;
                ctx.fillStyle = st.hi === v && !st.collected ? 'rgba(255,209,102,.3)' : P.cell;
                rr(ctx, x, y, 50, bh, 5); ctx.fill();
                ctx.strokeStyle = st.hi === v && !st.collected ? P.hl : P.nodeBorder; ctx.stroke();
                label(ctx, String(v), x + 25, y + bh / 2, P.text, 11.5, 700);
              });
            }
          }
        }
      });
      pl.setData(mk());
    }
  });

  /* ---------- 内部排序总结对比表 ---------- */
  DSV.addViz(ch, {
    slug: 'sorttable', title: T('总结 · 各排序算法性能对比与选用', 'Summary · Comparing & Choosing Sorts'),
    build() {
      const card = el('div', 'viz-card');
      card.appendChild(el('h3', '', T('各种内部排序算法的比较（书中 8.6 节）', 'Comparing internal sorting algorithms (book §8.6)')));
      const tbl = el('table', 'dsv-table');
      tbl.innerHTML = T(`
        <tr><th>算法</th><th>最好</th><th>平均</th><th>最坏</th><th>空间</th><th>稳定性</th><th>备注 / 适用场景</th></tr>
        <tr><td>直接插入</td><td class="g-ok">O(n)</td><td>O(n²)</td><td class="g-bad">O(n²)</td><td>O(1)</td><td class="g-ok">✓ 稳定</td><td>基本有序时极快；顺序表、链表均可</td></tr>
        <tr><td>折半插入</td><td>O(nlog₂n)*</td><td>O(n²)</td><td class="g-bad">O(n²)</td><td>O(1)</td><td class="g-ok">✓ 稳定</td><td>*比较更少，但移动次数不变</td></tr>
        <tr><td>希尔排序</td><td>—</td><td>≈O(n^1.3)</td><td class="g-bad">O(n²)</td><td>O(1)</td><td class="g-bad">✗</td><td>仅适用于顺序表；增量序列影响效率</td></tr>
        <tr><td>冒泡排序</td><td class="g-ok">O(n)</td><td>O(n²)</td><td class="g-bad">O(n²)</td><td>O(1)</td><td class="g-ok">✓ 稳定</td><td>有序时一趟即停（flag）；可用于链表</td></tr>
        <tr><td>快速排序</td><td class="g-ok">O(nlog₂n)</td><td class="g-ok">O(nlog₂n)</td><td class="g-bad">O(n²)</td><td>O(log₂n)</td><td class="g-bad">✗</td><td>内部排序平均性能最优；基本有序时反而最坏</td></tr>
        <tr><td>简单选择</td><td>O(n²)</td><td>O(n²)</td><td class="g-bad">O(n²)</td><td>O(1)</td><td class="g-bad">✗</td><td>比较次数与初始状态无关；交换 ≤ n-1 次</td></tr>
        <tr><td>堆排序</td><td class="g-ok">O(nlog₂n)</td><td class="g-ok">O(nlog₂n)</td><td class="g-ok">O(nlog₂n)</td><td>O(1)</td><td class="g-bad">✗</td><td>只多一个 O(1) 的栈空间；Top-K 场景</td></tr>
        <tr><td>归并排序</td><td class="g-ok">O(nlog₂n)</td><td class="g-ok">O(nlog₂n)</td><td class="g-ok">O(nlog₂n)</td><td class="g-bad">O(n)</td><td class="g-ok">✓ 稳定</td><td>n 大且要稳定时的选择；外部排序的基础</td></tr>
        <tr><td>基数排序</td><td class="g-ok">O(d(n+r))</td><td class="g-ok">O(d(n+r))</td><td class="g-ok">O(d(n+r))</td><td>O(r)</td><td class="g-ok">✓ 稳定</td><td>d 小 r 小 n 很大；不基于比较</td></tr>`,
        `
        <tr><th>Algorithm</th><th>Best</th><th>Average</th><th>Worst</th><th>Space</th><th>Stable</th><th>Notes / when to use</th></tr>
        <tr><td>Insertion</td><td class="g-ok">O(n)</td><td>O(n²)</td><td class="g-bad">O(n²)</td><td>O(1)</td><td class="g-ok">✓</td><td>Very fast on nearly-sorted data; arrays & lists</td></tr>
        <tr><td>Binary insertion</td><td>O(nlog₂n)*</td><td>O(n²)</td><td class="g-bad">O(n²)</td><td>O(1)</td><td class="g-ok">✓</td><td>*fewer comparisons, same number of moves</td></tr>
        <tr><td>Shell</td><td>—</td><td>≈O(n^1.3)</td><td class="g-bad">O(n²)</td><td>O(1)</td><td class="g-bad">✗</td><td>Arrays only; increment sequence matters</td></tr>
        <tr><td>Bubble</td><td class="g-ok">O(n)</td><td>O(n²)</td><td class="g-bad">O(n²)</td><td>O(1)</td><td class="g-ok">✓</td><td>One clean pass stops it (flag); lists OK</td></tr>
        <tr><td>Quick</td><td class="g-ok">O(nlog₂n)</td><td class="g-ok">O(nlog₂n)</td><td class="g-bad">O(n²)</td><td>O(log₂n)</td><td class="g-bad">✗</td><td>Best average performer; worst on nearly-sorted input</td></tr>
        <tr><td>Selection</td><td>O(n²)</td><td>O(n²)</td><td class="g-bad">O(n²)</td><td>O(1)</td><td class="g-bad">✗</td><td>Comparisons independent of input; ≤ n−1 swaps</td></tr>
        <tr><td>Heap</td><td class="g-ok">O(nlog₂n)</td><td class="g-ok">O(nlog₂n)</td><td class="g-ok">O(nlog₂n)</td><td>O(1)</td><td class="g-bad">✗</td><td>Only an O(1) stack extra; Top-K scenarios</td></tr>
        <tr><td>Merge</td><td class="g-ok">O(nlog₂n)</td><td class="g-ok">O(nlog₂n)</td><td class="g-ok">O(nlog₂n)</td><td class="g-bad">O(n)</td><td class="g-ok">✓</td><td>Choice for large n + stability; basis of external sort</td></tr>
        <tr><td>Radix</td><td class="g-ok">O(d(n+r))</td><td class="g-ok">O(d(n+r))</td><td class="g-ok">O(d(n+r))</td><td>O(r)</td><td class="g-ok">✓</td><td>Small d & r, huge n; not comparison-based</td></tr>`);
      card.appendChild(tbl);
      card.appendChild(el('div', 'viz-note',
        T('记忆要点：① 稳定的有「插冒归基」（插入、冒泡、归并、基数）；② 快排空间 O(log₂n) 是递归栈；③ 堆排建堆 O(n)；' +
          '④ 比较次数与初始序列无关的：折半插入、简单选择（折半插入的移动次数仍 O(n²)、依赖初始序列）；⑤ 归并趟数 = ⌈log₂n⌉，外部排序一切优化围绕「减少 I/O」。',
          'Memory hooks: ① stable sorts = insertion, bubble, merge, radix; ② QuickSort’s O(log₂n) space is the recursion stack; ③ heapify costs O(n); ' +
          '④ comparison counts independent of input: binary insertion & simple selection (binary insertion still moves O(n²)); ⑤ merge passes = ⌈log₂n⌉, and external sorting is all about cutting I/O.')));
      this.appendChild(card);
    }
  });

  /* ---------- 外部排序 ---------- */
  DSV.addViz(ch, {
    slug: 'extsort', title: T('外部排序 · 多路归并（为什么 k 越大越快）', 'External Sorting · Multiway Merge (why bigger k wins)'),
    desc: T('文件太大无法整体放入内存：① 逐段读入构造<b>初始归并段</b>（r 个）；② 反复多路归并。归并趟数 S = ⌈log_k r⌉ —— <b>增大路数 k 或减少段数 r</b> 都能减少昂贵的磁盘 I/O。',
      'When the file doesn’t fit in memory: ① read segments to build <b>initial runs</b> (r of them); ② merge repeatedly. Passes S = ⌈log_k r⌉ — <b>raising k or lowering r</b> both cut expensive disk I/O.'),
    complexity: '<span>' + T('磁盘 I/O 次数 = 2×WPL（读+写）', 'disk I/O ≈ 2×WPL (read + write)') + '</span><span>' + T('败者树使每选一个元素只需 ⌈log₂k⌉ 次比较', 'loser tree → ⌈log₂k⌉ comparisons per pick') + '</span>',
    build() {
      const segIn = el('input', 'btn'); segIn.style.width = '180px'; segIn.placeholder = T('归并段长度，如 2 5 1 4 3', 'run lengths, e.g. 2 5 1 4 3');
      const kIn = el('input', 'btn'); kIn.style.width = '52px'; kIn.placeholder = T('k路', 'k');
      const mk = () => {
        let segs = parseNums(segIn.value);
        if (segs.length < 2 || segs.length > 9) { segs = [2, 5, 1, 4, 3]; segIn.value = segs.join(' '); }
        let k = parseInt(kIn.value);
        if (!(k >= 2 && k <= 5)) { k = 2; kIn.value = k; }
        return { segs, k };
      };
      const card = el('div', 'viz-card');
      card.appendChild(el('h3', '', T('外部排序：归并树与 I/O 次数', 'External Sorting: Merge Tree & I/O Count')));
      card.appendChild(el('p', 'viz-desc', T('把初始归并段构造为 k 叉<b>归并树</b>：树的带权路径长度 WPL × 2 = 读写总记录数（即磁盘 I/O 记录数）。最佳的归并顺序 = <b>哈夫曼树思想</b>（每次挑最短的段先归并）。',
        'Build a k-ary <b>merge tree</b> over the initial runs: WPL × 2 = total records read/written (i.e. disk I/O). The optimal merge order is the <b>Huffman</b> idea — always merge the shortest runs first.')));
      card.appendChild(el('div', 'cx-tags', `<span>S = ⌈log_k r⌉ ${T('趟归并', 'passes')}</span><span>${T('k 路平衡归并每选 1 个元素比较 k-1 次', 'k-way merge picks cost k−1 comparisons each')}</span><b>${T('败者树 → ⌈log₂k⌉ 次', 'loser tree → ⌈log₂k⌉')}</b>`));
      const box = el('div', '');
      const info = el('div', 'viz-info');
      const bar = el('div', 'toolbar');
      card.appendChild(bar); card.appendChild(box); card.appendChild(info);
      card.appendChild(el('div', 'viz-note',
        T('三个优化记忆：① 增大 k（多路归并）→ 趟数变少，但选择更慢 → 用<b>败者树</b>补；② 减少初始段数 r → 用<b>置换-选择排序</b>（平均段长 2×内存容量）；' +
          '③ 段长不等 → 构造<b>最佳归并树</b>（哈夫曼），不足时补 (r-1)%(k-1) 个虚段。',
          'Three optimizations: ① raise k (multiway merge) → fewer passes but slower picks → fix with a <b>loser tree</b>; ② fewer initial runs r → <b>replacement selection</b> (average run ≈ 2× memory); ' +
          '③ unequal runs → build an <b>optimal merge tree</b> (Huffman), padding (r−1)%(k−1) dummy runs.')));
      this.appendChild(card);

      function draw() {
        box.innerHTML = '';
        const data = mk();
        const { segs, k } = data;
        const cv = mkCanvas(box, 920, 420);
        const ctx = cv.ctx;
        ctx.clearRect(0, 0, 920, 420);
        let nodes = segs.map((w, i) => ({ w, id: 'l' + i, leaf: true }));
        let idc = 0;
        const steps = [];
        const need = (k - 1 - (nodes.length - 1) % (k - 1)) % (k - 1);
        for (let i = 0; i < need; i++) nodes.push({ w: 0, id: 'v' + (idc++), leaf: true, virtual: true });
        while (nodes.length > 1) {
          nodes.sort((a, b) => a.w - b.w);
          const kids = nodes.splice(0, k);
          const sum = kids.reduce((s, n2) => s + n2.w, 0);
          nodes.push({ w: sum, kids, id: 'i' + (idc++), leaf: false });
          steps.push(T(`合并 ${kids.map(n2 => n2.virtual ? '虚段(0)' : n2.w).join(' + ')} = ${sum}`, `merge ${kids.map(n2 => n2.virtual ? 'dummy(0)' : n2.w).join(' + ')} = ${sum}`));
        }
        const root = nodes[0];
        let wpl = 0;
        (function walk(n, d) { if (!n) return; if (n.leaf) { if (!n.virtual) wpl += n.w * d; return; } n.kids.forEach(c => walk(c, d + 1)); })(root, 0);
        let lx = 0;
        (function layout(n, d) {
          if (n.leaf) { n.x = lx++; n.y = d; return; }
          n.kids.forEach(c => layout(c, d + 1));
          n.x = (n.kids[0].x + n.kids[n.kids.length - 1].x) / 2;
          n.y = d;
        })(root, 0);
        const leaves = lx, depth = (function dd(n) { return n.leaf ? 1 : 1 + Math.max(...n.kids.map(dd)); })(root);
        const X = n => 60 + (n.x + 0.5) * ((920 - 120) / Math.max(leaves, 1));
        const Y = n => 60 + n.y * ((420 - 110) / Math.max(depth, 1));
        (function edges(n) {
          if (n.leaf) return;
          n.kids.forEach(c => { arrow(ctx, X(n), Y(n) + 14, X(c), Y(c) - 14, n.virtual || c.virtual ? P.ghost : P.nodeBorder, 1.5); edges(c); });
        })(root);
        (function draw2(n) {
          const isV = n.virtual;
          ctx.beginPath();
          ctx.arc(X(n), Y(n), n.leaf ? 17 : 13, 0, 7);
          ctx.fillStyle = isV ? 'rgba(255,255,255,.05)' : n.leaf ? 'rgba(91,140,255,.2)' : 'rgba(255,180,84,.15)';
          ctx.fill();
          ctx.strokeStyle = isV ? 'rgba(255,255,255,.2)' : n.leaf ? P.accent : P.warn;
          ctx.lineWidth = 2; ctx.stroke();
          label(ctx, String(n.w), X(n), Y(n), isV ? P.dim : P.text, n.leaf ? 12.5 : 11, 700);
          if (n.leaf) return;
          n.kids.forEach(draw2);
        })(root);
        info.innerHTML = `<b>${T('归并步骤：', 'Merge steps:')}</b>${steps.join('　→　')}<br><b>WPL = ${wpl}</b>（${T('所有记录被读写的总次数', 'total records read+written')}）→ ${T('磁盘 I/O 次数 ≈', 'disk I/O ≈')} <b>2×${wpl} = ${2 * wpl}</b>（${T('含写回', 'incl. write-back')}　|　${T('归并趟数', 'passes')} ⌈log_${k} ${segs.length}⌉ = ${Math.ceil(Math.log(segs.length) / Math.log(k))}<br>` +
          `<span style="color:${P.warn}">${T('试试改 k（路数）：k 增大 → 树更矮 → WPL 变小 → I/O 减少', 'Try changing k: larger k → shallower tree → smaller WPL → less I/O')}</span>`;
      }
      bar.appendChild(btn(T('重新计算', 'Recalculate'), draw, 'primary'));
      bar.appendChild(segIn); bar.appendChild(kIn);
      draw();
      DSV.redraws.push(draw);
    }
  });
})();
