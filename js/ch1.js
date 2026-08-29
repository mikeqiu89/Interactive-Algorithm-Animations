/* ============ 第1章 绪论 Chapter 1 Introduction ============ */
(function () {
  const P = DSV.palette;
  const T = DSV.t;
  const ch = DSV.addChapter('intro', T('第1章 绪论 · 算法分析', 'Ch.1 Introduction · Algorithm Analysis'), '📐',
    T('数据结构的基本概念 + 算法的时间/空间复杂度分析。这一章是后面所有算法的"评价标尺"。',
      'Basic concepts + time/space complexity analysis — the yardstick for every algorithm that follows.'));

  /* --- 时间复杂度增长曲线 --- */
  DSV.addViz(ch, {
    slug: 'complexity',
    title: T('时间复杂度 · 增长速度对比', 'Time Complexity · Growth Rates Compared'),
    build() {
      const card = el('div', 'viz-card');
      card.appendChild(el('h3', '', T('常见时间复杂度的增长速度对比', 'How Common Complexities Grow')));
      card.appendChild(el('p', 'viz-desc',
        T('书中结论：常对幂指阶 —— O(1) &lt; O(log₂n) &lt; O(n) &lt; O(nlog₂n) &lt; O(n²) &lt; O(n³) &lt; O(2ⁿ) &lt; O(n!)。' +
          '下图画出各函数随问题规模 n 的增长曲线（对数坐标可视化了前 5 条；指数级曲线在任何坐标下都会迅速"爆炸"）。',
          'The book’s ordering: O(1) &lt; O(log₂n) &lt; O(n) &lt; O(nlog₂n) &lt; O(n²) &lt; O(n³) &lt; O(2ⁿ) &lt; O(n!). ' +
          'The chart plots each function against input size n (log view shows the first 5; exponential curves explode under any axis).')));
      card.appendChild(el('div', 'cx-tags',
        `<span>${T('三种复杂度', 'Three cases')}</span><span>${T('最坏 / 平均 / 最好', 'Worst / avg / best')}</span><b>${T('加法规则取最大 · 乘法规则相乘', 'Add rule → max · multiply rule → product')}</b>`));
      const box = el('div', '');
      card.appendChild(box);
      const cv = mkCanvas(box, 920, 470);
      const ctx = cv.ctx, W = cv.w, H = cv.h;

      function f(kind, n) {
        switch (kind) {
          case '1': return 1;
          case 'logn': return Math.log2(Math.max(1, n));
          case 'n': return n;
          case 'nlogn': return n * Math.log2(Math.max(2, n));
          case 'n2': return n * n;
          case '2n': return Math.pow(2, Math.min(n, 40));
          case 'nf': { let r = 1; for (let i = 2; i <= Math.min(n, 12); i++) r *= i; return r; }
        }
      }
      const curves = [
        ['1', 'O(1)', P.ok], ['logn', 'O(log₂n)', '#67d5e8'], ['n', 'O(n)', P.accent],
        ['nlogn', 'O(nlog₂n)', P.accent2], ['n2', 'O(n²)', P.warn], ['2n', 'O(2ⁿ)', P.bad], ['nf', 'O(n!)', '#ff8ba0']
      ];
      function draw() {
        ctx.clearRect(0, 0, W, H);
        const L = 64, R2 = 260, TP = 20, B = H - 46;
        const nMax = 30, yMax = 120;
        ctx.strokeStyle = P.faint; ctx.lineWidth = 1;
        for (let g = 0; g <= 6; g++) {
          const y = TP + (B - TP) * g / 6;
          ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(L + (W - L - R2), y); ctx.stroke();
          label(ctx, String(Math.round(yMax * (6 - g) / 6)), L - 10, y, P.muted, 11);
        }
        for (let g = 0; g <= 6; g++) {
          const x = L + (W - L - R2) * g / 6;
          ctx.beginPath(); ctx.moveTo(x, TP); ctx.lineTo(x, B); ctx.stroke();
          label(ctx, String(Math.round(nMax * g / 6)), x, B + 16, P.muted, 11);
        }
        label(ctx, T('问题规模 n', 'Input size n'), L + (W - L - R2) / 2, B + 34, P.muted, 12, 600);
        ctx.save(); ctx.translate(18, (TP + B) / 2); ctx.rotate(-Math.PI / 2);
        label(ctx, T('基本操作执行次数（对数截断）', 'Basic operations (log scale)'), 0, 0, P.muted, 12, 600); ctx.restore();
        curves.forEach(([k, name, col]) => {
          ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.beginPath();
          for (let px = 0; px <= 200; px++) {
            const n = 1 + (nMax - 1) * px / 200;
            let v = f(k, n);
            const y = B - clamp(Math.log2(Math.max(1, v)) / Math.log2(yMax + 1), 0, 1) * (B - TP);
            const x = L + (W - L - R2) * px / 200;
            px === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.stroke();
        });
        curves.forEach(([k, name, col], i) => {
          const lx = W - R2 + 40, ly = TP + 18 + i * 30;
          ctx.strokeStyle = col; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 30, ly); ctx.stroke();
          ctx.font = DSV.font(13, 700); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText(name, lx + 38, ly);
        });
        label(ctx, T('小故事：算法的性能问题只有在 n 很大时才会暴露出来', 'Performance issues only surface when n gets large'), W - R2 + 40, B - 26, P.muted, 12);
      }
      draw();
      DSV.redraws.push(draw);

      const tbl = el('table', 'dsv-table');
      tbl.innerHTML = T(`<tr><th>三种复杂度</th><th>含义</th></tr>
        <tr><td>最坏时间复杂度</td><td>考虑输入数据"最坏"的情况 —— 通常引用的默认值（如快排 O(n²)）</td></tr>
        <tr><td>平均时间复杂度</td><td>考虑所有输入数据等概率出现的情况</td></tr>
        <tr><td>最好时间复杂度</td><td>考虑输入数据"最好"的情况（如冒泡排序本身有序 O(n)）</td></tr>`,
        `<tr><th>Case</th><th>Meaning</th></tr>
        <tr><td>Worst case</td><td>The “worst” input — the default figure quoted (e.g. QuickSort O(n²))</td></tr>
        <tr><td>Average case</td><td>Expected over all inputs of equal probability</td></tr>
        <tr><td>Best case</td><td>The “best” input (e.g. Bubble sort on already-sorted data, O(n))</td></tr>`);
      card.appendChild(tbl);
      card.appendChild(el('div', 'viz-note',
        T('计算口诀：① 找到一个基本操作（最深循环）② 分析它与问题规模 n 的关系 x=f(n) ③ x 的数量级 O(x) 就是 T(n)。' +
          '加法规则 O(f)+O(g)=O(max(f,g))，乘法规则 O(f)×O(g)=O(f×g)。空间复杂度同理（递归要数递归深度）。',
          'How to compute: ① find one basic operation (deepest loop) ② express its count as x=f(n) ③ the order O(x) is T(n). ' +
          'Add rule O(f)+O(g)=O(max(f,g)); multiply rule O(f)×O(g)=O(f×g). Space complexity works the same (count recursion depth).')));
      this.appendChild(card);
    }
  });
})();
