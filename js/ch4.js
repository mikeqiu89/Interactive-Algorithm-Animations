/* ============ 第4章 串 Chapter 4 Strings ============ */
(function () {
  const P = DSV.palette;
  const T = DSV.t;
  const ch = DSV.addChapter('string', T('第4章 串 · 模式匹配', 'Ch.4 Strings · Pattern Matching'), '🔍',
    T('朴素匹配 O(nm)；KMP 借助 next 数组让主串指针<b>永不回退</b>，做到 O(m+n)。next 数组的手算是考试重点。',
      'Naive matching is O(nm); KMP uses the next array so the text pointer <b>never moves backwards</b>, achieving O(m+n). Hand-computing next is a classic exam question.'));

  /* 通用：绘制主串+模式串对齐 */
  function drawMatch(ctx, env, d, st) {
    const t = d.t, p = d.p;
    const cw = Math.min(30, (env.w - 60) / t.length - 2);
    const x0 = (env.w - t.length * (cw + 2)) / 2, y0 = 60;
    ctx.fillStyle = P.muted; ctx.font = DSV.font(12, 600); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(T(`主串（长度 ${t.length}）`, `Text (length ${t.length})`), 10, y0 - 16); ctx.textAlign = 'center';
    t.forEach((c, i) => {
      const x = x0 + i * (cw + 2);
      let fill = P.cell, stroke = P.nodeBorder, tc = P.text;
      if (st.okIdx && st.okIdx.includes(i)) { fill = 'rgba(62,207,142,.18)'; stroke = P.ok; tc = P.ok; }
      if (st.ti === i) { fill = 'rgba(91,140,255,.25)'; stroke = P.accent; tc = '#fff'; }
      ctx.fillStyle = fill; rr(ctx, x, y0, cw, 30, 4); ctx.fill();
      ctx.strokeStyle = stroke; ctx.stroke();
      label(ctx, c, x + cw / 2, y0 + 15, tc, 14, 700);
      label(ctx, i + 1, x + cw / 2, y0 + 40, P.muted, 9.5);
    });
    const py0 = y0 + 78, px0 = x0 + (st.pi || 0) * (cw + 2);
    ctx.fillStyle = P.muted; ctx.font = DSV.font(12, 600); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(T(`模式串（长度 ${p.length}）`, `Pattern (length ${p.length})`), 10, py0 - 16); ctx.textAlign = 'center';
    p.forEach((c, j) => {
      const x = px0 + j * (cw + 2);
      let fill = P.cell, stroke = P.nodeBorder, tc = P.text;
      if (st.pj === j) { fill = 'rgba(255,209,102,.28)'; stroke = P.hl; tc = P.hl; }
      else if (st.pDone && j < st.pj) { fill = 'rgba(62,207,142,.18)'; stroke = P.ok; tc = P.ok; }
      ctx.fillStyle = fill; rr(ctx, x, py0, cw, 30, 4); ctx.fill();
      ctx.strokeStyle = stroke; ctx.stroke();
      label(ctx, c, x + cw / 2, py0 + 15, tc, 14, 700);
    });
    return { cw, x0, y0, py0, px0 };
  }
  function drawNextRow(ctx, env, d, y, geo, st) {
    const p = d.p;
    const cw = geo ? geo.cw : Math.min(30, (env.w - 60) / p.length - 2);
    const x0 = geo ? geo.x0 : (env.w - p.length * (cw + 2)) / 2;
    ctx.fillStyle = P.muted; ctx.font = DSV.font(12, 600); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(T('next数组（书中约定：next[1]=0）', 'next array (book convention: next[1]=0)'), 10, y - 16); ctx.textAlign = 'center';
    p.forEach((_, j) => {
      const x = x0 + j * (cw + 2);
      const pending = st && st.ki != null && j > st.ki; // 求 next 阶段：还没算到的位先遮住
      ctx.fillStyle = pending ? 'rgba(157,123,255,.06)' : 'rgba(157,123,255,.14)';
      rr(ctx, x, y, cw, 28, 4); ctx.fill();
      ctx.strokeStyle = P.accent2; ctx.stroke();
      label(ctx, pending ? '?' : String(d.next[j]), x + cw / 2, y + 14, P.accentText, 13, 700);
      label(ctx, String(j + 1), x + cw / 2, y + 38, P.muted, 9.5);
    });
  }

  /* ---------- 朴素模式匹配 ---------- */
  DSV.addViz(ch, {
    slug: 'naive', title: T('朴素模式匹配（暴力法 · BF 算法）', 'Naive Pattern Matching (brute force · BF)'),
    desc: T('主串指针 i 与模式串指针 j 逐位比较，失配则 <b>i = i - j + 1 回退，j = 1</b> 重新开始。最坏时间 O(n·m)。',
      'Compare text pointer i with pattern pointer j position by position; on mismatch <b>i falls back to i − j + 1 and j resets to 1</b>. Worst case O(n·m).'),
    complexity: '<span>' + T('最好 O(n)', 'Best O(n)') + '</span><b>' + T('最坏 O(n·m)', 'Worst O(n·m)') + '</b>',
    build() {
      const tIn = el('input', 'btn'); tIn.style.width = '200px'; tIn.placeholder = T('主串', 'text');
      const pIn = el('input', 'btn'); pIn.style.width = '120px'; pIn.placeholder = T('模式串', 'pattern');
      const mk = () => {
        let t = (tIn.value || '').replace(/[^a-z]/g, '');
        if (t.length < 6 || t.length > 20) { t = 'ababcabcacbab'; tIn.value = t; }
        let p = (pIn.value || '').replace(/[^a-z]/g, '');
        if (p.length < 2 || p.length > 8) { p = 'abcac'; pIn.value = p; }
        return { t: t.split(''), p: p.split('') };
      };
      const pl = new Player({
        host: this, w: 920, h: 330,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), tIn, pIn],
        initial: mk,
        code: [
          '<span style="color:#c586c0">int</span> Index(SString S, SString T){',
          '  <span style="color:#c586c0">int</span> i=1, j=1;',
          '  <span style="color:#c586c0">while</span>(i&lt;=S.length && j&lt;=T.length){',
          T('    <span style="color:#c586c0">if</span>(S[i]==T[j]) { ++i; ++j; }  <span style="color:#6a9955">// 相配，都后移</span>', '    <span style="color:#c586c0">if</span>(S[i]==T[j]) { ++i; ++j; }  <span style="color:#6a9955">// match: advance both</span>'),
          T('    <span style="color:#c586c0">else</span> { i = i-j+2; j = 1; }   <span style="color:#6a9955">// 失配：i 回退，j 置 1</span>', '    <span style="color:#c586c0">else</span> { i = i-j+2; j = 1; }   <span style="color:#6a9955">// mismatch: i backtracks, j = 1</span>'),
          '  }',
          T('  <span style="color:#c586c0">if</span>(j &gt; T.length) <span style="color:#c586c0">return</span> i - T.length; <span style="color:#6a9955">// 匹配成功</span>', '  <span style="color:#c586c0">if</span>(j &gt; T.length) <span style="color:#c586c0">return</span> i - T.length; <span style="color:#6a9955">// success</span>'),
          '  <span style="color:#c586c0">else</span> <span style="color:#c586c0">return</span> 0;',
          '}'
        ],
        gen(d) {
          const st = [];
          let i = 0, j = 0, cmp = 0;
          const S = o => Object.assign({ ti: i, pj: j, pi: i - j, cmp }, o);
          st.push(S({ msg: T(`i=1（主串指针），j=1（模式串指针），从左往右逐位比较`, `i=1 (text pointer), j=1 (pattern pointer); compare left to right`), line: 1 }));
          while (i < d.t.length && j < d.p.length) {
            cmp++;
            if (d.t[i] === d.p[j]) {
              st.push(S({ msg: T(`比较 S[${i + 1}]='${d.t[i]}' 与 T[${j + 1}]='${d.p[j]}'：<b>相等</b> → i++ j++`, `Compare S[${i + 1}]='${d.t[i]}' with T[${j + 1}]='${d.p[j]}': <b>equal</b> → i++, j++`), line: 4 }));
              i++; j++;
            } else {
              st.push(S({ msg: T(`比较 S[${i + 1}]='${d.t[i]}' 与 T[${j + 1}]='${d.p[j]}'：<span class="bad">失配</span> → i 回退到 ${i - j + 2}，j=1`, `Compare S[${i + 1}]='${d.t[i]}' with T[${j + 1}]='${d.p[j]}': <span class="bad">mismatch</span> → i falls back to ${i - j + 2}, j=1`), line: 5, bad: true }));
              i = i - j + 1; j = 0;
              st.push(S({ msg: T(`模式串右移一格，从头开始比较（主串指针白白回退了）`, `Pattern slides one slot and restarts — the text pointer backtracked for nothing`), line: 5 }));
            }
            if (j === d.p.length) {
              st.push(S({ ti: i - 1, pj: j - 1, cmp, msg: T(`j 越过模式串末尾 → <span class="ok">匹配成功！返回起始位 i - T.length = ${i - d.p.length + 1}</span>`, `j passed the pattern end → <span class="ok">match! return start = i − T.length = ${i - d.p.length + 1}</span>`), line: 7, okIdx: Array.from({ length: d.p.length }, (_, k) => i - d.p.length + k) }));
              return st;
            }
          }
          st.push(S({ msg: T(`主串扫完仍未成功 → <span class="bad">返回 0（匹配失败）</span>`, `Text exhausted without success → <span class="bad">return 0 (no match)</span>`), line: 8 }));
          return st;
        },
        draw(ctx, st, env, d) {
          drawMatch(ctx, env, d, st);
          label(ctx, T(`已比较 ${st.cmp} 次`, `${st.cmp} comparisons so far`), env.w - 90, 30, P.muted, 12.5, 600);
          label(ctx, T('主串指针 i 不停回退 —— 这是 KMP 要解决的问题', 'The text pointer keeps backtracking — the problem KMP solves'), env.w / 2, 300, P.muted, 12.5);
        }
      });
      pl.setData(mk());
    }
  });

  /* ---------- KMP ---------- */
  DSV.addViz(ch, {
    slug: 'kmp', title: T('KMP 算法 · next 数组计算 + 快速匹配', 'KMP · next-array Construction + Fast Matching'),
    desc: T('next[j] = 模式串前 j 个字符中「最长相等前后缀长度 + 1」（书中约定 next[1]=0）。失配时 j 回到 next[j]，主串 i <b>永不回退</b>。',
      'next[j] = (longest equal prefix-suffix of the first j characters) + 1 (book convention next[1]=0). On mismatch j jumps to next[j]; the text pointer i <b>never backtracks</b>.'),
    complexity: '<span>' + T('求 next O(m)', 'Build next O(m)') + '</span><span>' + T('匹配 O(n)', 'Match O(n)') + '</span><b>' + T('总共 O(m+n)', 'Total O(m+n)') + '</b>',
    build() {
      const tIn = el('input', 'btn'); tIn.style.width = '200px'; tIn.placeholder = T('主串', 'text');
      const pIn = el('input', 'btn'); pIn.style.width = '130px'; pIn.placeholder = T('模式串', 'pattern');
      const mk = () => {
        let t = (tIn.value || '').replace(/[^a-z]/g, '');
        if (t.length < 6 || t.length > 20) { t = 'ababcabcacbab'; tIn.value = t; }
        let p = (pIn.value || '').replace(/[^a-z]/g, '');
        if (p.length < 2 || p.length > 8) { p = 'abaabc'; pIn.value = p; }
        return { t: t.split(''), p: p.split('') };
      };
      function nextArr(p) {
        const n = p.length;
        const pi = new Array(n).fill(0);
        for (let q = 1; q < n; q++) {
          let k = pi[q - 1];
          while (k > 0 && p[q] !== p[k]) k = pi[k - 1];
          if (p[q] === p[k]) k++;
          pi[q] = k;
        }
        const nx = new Array(n).fill(1);
        nx[0] = 0; if (n > 1) nx[1] = 1;
        for (let q = 2; q < n; q++) nx[q] = pi[q - 1] + 1;
        return nx;
      }
      const pl = new Player({
        host: this, w: 920, h: 430,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), tIn, pIn],
        initial: mk,
        code: [
          T('<span style="color:#6a9955">// 求 next：next[1]=0，next[j]=「前 j-1 字符最长相等前后缀长度」+ 1</span>', '<span style="color:#6a9955">// next: next[1]=0; next[j] = longest equal prefix-suffix of first j-1 chars + 1</span>'),
          '<span style="color:#c586c0">void</span> get_next(SString T, <span style="color:#c586c0">int</span> next[]){',
          '  i=1; j=0; next[1]=0;',
          '  <span style="color:#c586c0">while</span>(i&lt;T.length){',
          '    <span style="color:#c586c0">if</span>(j==0 || T[i]==T[j]) { ++i; ++j; next[i]=j; }',
          T('    <span style="color:#c586c0">else</span> j = next[j];   <span style="color:#6a9955">// 模式串自己匹配自己</span>', '    <span style="color:#c586c0">else</span> j = next[j];   <span style="color:#6a9955">// pattern matches itself</span>'),
          '  }',
          '}',
          T('<span style="color:#6a9955">// 匹配：与 BF 几乎一样，唯一区别——</span>', '<span style="color:#6a9955">// matching: almost the same as BF —</span>'),
          '<span style="color:#c586c0">int</span> Index_KMP(SString S, SString T){',
          '  i=1; j=1;',
          '  <span style="color:#c586c0">while</span>(i&lt;=S.length && j&lt;=T.length){',
          '    <span style="color:#c586c0">if</span>(j==0 || S[i]==T[j]) { ++i; ++j; }',
          T('    <span style="color:#c586c0">else</span> j = next[j];   <span style="color:#6a9955">// 主串 i 不回退！</span>', '    <span style="color:#c586c0">else</span> j = next[j];   <span style="color:#6a9955">// i never backtracks!</span>'),
          '  }',
          '  ...'
        ],
        gen(d) {
          const st = [];
          const p = d.p, n = p.length;
          d.next = nextArr(p);
          const S = o => Object.assign({ phase: 'next', ki: 0, kj: 0 }, o);
          st.push(S({ msg: T(`第一阶段：求 next 数组。约定 next[1]=0；next[j] = 模式串前 j-1 个字符「最长相等前后缀长度」+ 1`, `Phase 1: build the next array. next[1]=0; next[j] = (longest equal prefix-suffix of first j−1 chars) + 1`), line: 2 }));
          const pi = new Array(n).fill(0);
          for (let q = 1; q < n; q++) {
            let k = pi[q - 1];
            st.push(S({ phase: 'next', ki: q, kj: k, msg: T(`求 next[${q + 1}]：看前 ${q} 个字符中「相等的前后缀」有多长（当前候选长度 k = ${k}）`, `Compute next[${q + 1}]: longest equal prefix-suffix of the first ${q} chars (current candidate k = ${k})`), line: 5 }));
            while (k > 0 && p[q] !== p[k]) {
              const oldK = k;
              k = pi[k - 1];
              st.push(S({ phase: 'next', ki: q, kj: k, kjFail: oldK, msg: T(`T[${q + 1}]='${p[q]}' 与自身第 ${oldK + 1} 位 '${p[oldK]}' 不相等 → 候选长度 k 收缩为 ${k}（k 是前后缀长度，next 值 = k+1）`, `T[${q + 1}]='${p[q]}' ≠ own position ${oldK + 1} '${p[oldK]}' → candidate k shrinks to ${k} (k is the border length; next value = k+1)`), line: 6 }));
            }
            if (p[q] === p[k]) k++;
            pi[q] = k;
            st.push(S({
              phase: 'next', ki: q, kj: k, setIdx: q,
              msg: T(`前 ${q} 个字符的最长相等前后缀 = ${k} → <b>next[${q + 1}] = ${q === 1 ? 1 : k + 1}</b>`, `Longest equal prefix-suffix of first ${q} chars = ${k} → <b>next[${q + 1}] = ${q === 1 ? 1 : k + 1}</b>`),
              line: 5
            }));
          }
          st.push(S({ phase: 'next', done: true, msg: T(`<span class="ok">next 数组求好了！</span>第二阶段：用 next 进行匹配（i 不回退）`, `<span class="ok">next array ready!</span> Phase 2: match using next (i never backtracks)`), line: 8 }));
          let i = 0, j = 0, cmp = 0;
          const M = o => Object.assign({ phase: 'match', cmp, pi: i - j }, o);
          while (i < d.t.length) {
            if (j >= n) {
              st.push(M({ ti: i - 1, pj: n - 1, msg: T(`j 越界 → <span class="ok">匹配成功！起始位置 = ${i - n + 1}</span>`, `j passed the end → <span class="ok">match! start = ${i - n + 1}</span>`), line: 14, okIdx: Array.from({ length: n }, (_, k2) => i - n + k2) }));
              return st;
            }
            cmp++;
            if (j === 0 || d.t[i] === p[j]) {
              if (j === 0 && d.t[i] !== p[j]) {
                st.push(M({ ti: i, pj: 0, msg: T(`S[${i + 1}]='${d.t[i]}' 与模式串第 1 位 '${p[0]}' 不等且 j=0 → i++ j=1`, `S[${i + 1}]='${d.t[i]}' ≠ pattern[1] '${p[0]}' and j=0 → i++, j=1`), line: 13 }));
                i++;
              } else {
                st.push(M({ ti: i, pj: j, msg: T(`比较 S[${i + 1}]='${d.t[i]}' 与 T[${j + 1}]='${p[j]}'：<b>相等</b> → i++ j++`, `Compare S[${i + 1}]='${d.t[i]}' with T[${j + 1}]='${p[j]}': <b>equal</b> → i++, j++`), line: 13 }));
                i++; j++;
              }
            } else {
              const nj = d.next[j] - 1;
              st.push(M({ ti: i, pj: j, msg: T(`比较 S[${i + 1}]='${d.t[i]}' 与 T[${j + 1}]='${p[j]}'：<span class="bad">失配</span> → <b>j = next[${j + 1}] = ${d.next[j]}</b>（模式串"自己往左缩"）`, `Compare S[${i + 1}]='${d.t[i]}' with T[${j + 1}]='${p[j]}': <span class="bad">mismatch</span> → <b>j = next[${j + 1}] = ${d.next[j]}</b> (the pattern shrinks itself)`), line: 14, bad: true }));
              j = nj;
              if (j < 0) j = 0;
              st.push(M({ ti: i, pj: j, msg: T(`模式串滑动后继续比较 —— 注意主串指针 i <b>从未回退</b>！`, `Pattern slid — note the text pointer i <b>never backtracked</b>!`), line: 14 }));
            }
          }
          if (j >= n) {
            st.push(M({ msg: T(`<span class="ok">匹配成功！起始位置 = ${i - n + 1}</span>`, `<span class="ok">Match! start = ${i - n + 1}</span>`), line: 14, okIdx: Array.from({ length: n }, (_, k2) => i - n + k2) }));
          } else {
            st.push(M({ msg: T(`<span class="bad">匹配失败，返回 0</span>`, `<span class="bad">No match, return 0</span>`), line: 14 }));
          }
          return st;
        },
        draw(ctx, st, env, d) {
          if (!d.next) d.next = nextArr(d.p);
          const g = { t: d.t, p: d.p };
          if (st.phase === 'next') {
            const geo = drawMatch(ctx, env, g, { ti: -1, pj: -1, pDone: false });
            const { cw, x0, py0 } = geo;
            if (st.ki != null) {
              const jCell = st.kjFail != null ? st.kjFail : st.kj;
              for (let m = 0; m < st.kj; m++) {
                ctx.fillStyle = 'rgba(62,207,142,.18)'; rr(ctx, x0 + m * (cw + 2), py0, cw, 30, 4); ctx.fill();
                ctx.strokeStyle = P.ok; ctx.stroke();
              }
              if (jCell < d.p.length) {
                ctx.fillStyle = 'rgba(255,209,102,.28)'; rr(ctx, x0 + jCell * (cw + 2), py0, cw, 30, 4); ctx.fill();
                ctx.strokeStyle = P.hl; ctx.stroke();
              }
              ctx.fillStyle = 'rgba(255,209,102,.15)'; rr(ctx, x0 + st.ki * (cw + 2), py0, cw, 30, 4); ctx.fill();
              ctx.strokeStyle = P.warn; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
              tag(ctx, 'i', x0 + st.ki * (cw + 2) + cw / 2, py0 + 42, P.warn, 12);
              if (jCell <= st.ki) tag(ctx, 'j', x0 + jCell * (cw + 2) + cw / 2, py0 - 12, P.hl, 12);
            }
            drawNextRow(ctx, env, d, 210, geo, st);
            if (st.setIdx != null) {
              const x = x0 + st.setIdx * (cw + 2);
              ctx.fillStyle = 'rgba(62,207,142,.3)';
              rr(ctx, x, 210, cw, 28, 4); ctx.fill();
              label(ctx, String(d.next[st.setIdx]), x + cw / 2, 224, '#0b101d', 13, 800);
            }
            label(ctx, T('KMP 第一步：模式串「自己和自己匹配」求出 next 数组', 'KMP step 1: match the pattern against itself to build next'), env.w / 2, 280, P.muted, 12.5);
            label(ctx, T(`next[${d.p.length}] 填完后的值：${d.next.join(', ')}`, `final next[1..${d.p.length}] = ${d.next.join(', ')}`), env.w / 2, 310, P.accent2, 13, 700);
          } else {
            const geo = drawMatch(ctx, env, g, st);
            drawNextRow(ctx, env, d, 210, geo, st);
            if (st.bad && st.pj != null) {
              const { cw, x0 } = geo;
              const px0 = x0 + (st.pi || 0) * (cw + 2);
              const fx = px0 + st.pj * (cw + 2) + cw / 2;
              const tx = px0 + (d.next[st.pj] - 1) * (cw + 2) + cw / 2;
              arrow(ctx, fx, 205, tx, 205, P.bad, 2);
              label(ctx, `j: ${st.pj + 1} → next[${st.pj + 1}]=${d.next[st.pj]}`, (fx + tx) / 2, 190, P.bad, 11.5, 600);
            }
            label(ctx, T(`已比较 ${st.cmp} 次 · 对比 BF：主串 i 只进不退`, `${st.cmp} comparisons · vs BF: text pointer i only moves forward`), env.w / 2, 300, P.muted, 12.5);
            label(ctx, T('手算 next 技巧：next[1]=0，next[2]=1；其它位 = 该位前面子串的最长相等前后缀长度 + 1', 'Hand rule: next[1]=0, next[2]=1; otherwise = longest equal prefix-suffix of the substring before that position, + 1'), env.w / 2, 330, P.accent2, 12.5, 600);
          }
        }
      });
      pl.setData(mk());
    }
  });
})();
