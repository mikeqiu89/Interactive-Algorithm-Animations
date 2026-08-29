/* ============ 第2章 线性表 Chapter 2 Lists ============ */
(function () {
  const P = DSV.palette;
  const T = DSV.t;
  const ch = DSV.addChapter('list', T('第2章 线性表', 'Ch.2 Linear Lists'), '🔗',
    T('顺序表（随机存取、插删要搬元素）与链表（指针链接、插删只改指针）是全书的根基。考点：头插/尾插建表、插入删除的指针修改顺序、双链表/循环链表/静态链表。',
      'Sequential lists (random access, shifting on insert/delete) and linked lists (pointer chaining, pointer-only updates) are the foundation of everything that follows. Key topics: head/tail insertion, the order of pointer updates, doubly / circular / static linked lists.'));

  function cellRow(ctx, env, arr, opt) {
    const n = Math.max(opt.cap || arr.length, arr.length);
    const cw = opt.cellW || Math.min(52, (env.w - 100) / n - 4);
    const x0 = (env.w - (cw + 4) * n) / 2, y = opt.y || 150, chh = opt.ch || 44;
    arr.forEach((v, i) => {
      const x = x0 + i * (cw + 4);
      let fill = P.cell, stroke = P.nodeBorder, tc = P.text;
      if (opt.hl && opt.hl.includes(i)) { fill = 'rgba(255,209,102,.22)'; stroke = P.hl; }
      if (opt.swap && opt.swap.includes(i)) { fill = 'rgba(255,93,115,.25)'; stroke = P.bad; }
      if (opt.ok && opt.ok.includes(i)) { fill = 'rgba(62,207,142,.16)'; stroke = P.ok; }
      if (opt.ghost && opt.ghost === i) { fill = 'rgba(157,123,255,.2)'; stroke = P.accent2; tc = P.accent2; }
      ctx.fillStyle = fill; rr(ctx, x, y, cw, chh, 6); ctx.fill();
      ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke();
      if (v !== null && v !== undefined) label(ctx, String(v), x + cw / 2, y + chh / 2, tc, 14, 700);
      label(ctx, i, x + cw / 2, y + chh + 13, P.muted, 10.5);
    });
    if (opt.note) label(ctx, opt.note, env.w / 2, y - 22, P.muted, 12.5, 600);
    return { x0, cw, y, chh };
  }

  /* ---------- 顺序表 插入 / 删除 ---------- */
  DSV.addViz(ch, {
    slug: 'seqlist', title: T('顺序表 · ListInsert / ListDelete（元素搬移过程）', 'Sequential List · ListInsert / ListDelete (shifting elements)'),
    desc: T('顺序表第 i 个位置插入：第 i 个及以后元素全部<b>后移</b>，再写入新元素；删除第 i 个元素：其后元素全部<b>前移</b>。位序 i 从 1 开始（书中约定）。',
      'To insert at position i, every element from i onward <b>shifts right</b>, then the new value is written; deleting element i <b>shifts</b> everything after it <b>left</b>. Position i starts at 1 (book convention).'),
    complexity: '<span>' + T('插入/删除 O(n)', 'Insert/delete O(n)') + '</span><span>' + T('按位查找 O(1)', 'Get by index O(1)') + '</span><span>' + T('按值查找 O(n)', 'Search by value O(n)') + '</span>',
    build() {
      const input = el('input', 'btn'); input.style.width = '170px'; input.placeholder = T('初始数据，如 12 8 45 33', 'data, e.g. 12 8 45 33');
      const posIn = el('input', 'btn'); posIn.style.width = '64px'; posIn.placeholder = T('位序i', 'pos i');
      const valIn = el('input', 'btn'); valIn.style.width = '56px'; valIn.placeholder = T('值', 'value');
      const mkData = () => {
        let a = parseNums(input.value);
        if (a.length < 3 || a.length > 9) { a = Array.from({ length: 7 }, () => rndInt(10, 99)); input.value = a.join(' '); }
        let p = parseInt(posIn.value);
        if (!(p >= 1 && p <= a.length + 1)) { p = rndInt(2, a.length); posIn.value = p; }
        let v = parseInt(valIn.value);
        if (isNaN(v)) { v = rndInt(10, 99); valIn.value = v; }
        return { a, p, v };
      };
      let mode = 'ins';
      const pl = new Player({
        host: this, w: 920, h: 320,
        controls: [
          btn(T('插入演示', 'Insert demo'), () => { mode = 'ins'; pl.setData(mkData()); }, 'primary'),
          btn(T('删除演示', 'Delete demo'), () => { mode = 'del'; pl.setData(mkData()); }),
          input, posIn, valIn
        ],
        initial: mkData,
        code: [
          '<span style="color:#c586c0">bool</span> ListInsert(SqList &L, <span style="color:#c586c0">int</span> i, ElemType e){',
          T('  <span style="color:#6a9955">// 判断 i 的范围 [1, length+1]</span>', '  <span style="color:#6a9955">// check i in [1, length+1]</span>'),
          T('  <span style="color:#c586c0">for</span>(<span style="color:#c586c0">int</span> j=L.length; j&gt;=i; j--)  <span style="color:#6a9955">// 后移</span>', '  <span style="color:#c586c0">for</span>(<span style="color:#c586c0">int</span> j=L.length; j&gt;=i; j--)  <span style="color:#6a9955">// shift right</span>'),
          '      L.data[j] = L.data[j-1];',
          T('  L.data[i-1] = e;   <span style="color:#6a9955">// 放入（位序转下标）</span>', '  L.data[i-1] = e;   <span style="color:#6a9955">// place (position -> index)</span>'),
          '  L.length++;',
          '}',
          '<span style="color:#c586c0">bool</span> ListDelete(SqList &L, <span style="color:#c586c0">int</span> i, ElemType &e){',
          T('  e = L.data[i-1];   <span style="color:#6a9955">// 带回删除元素</span>', '  e = L.data[i-1];   <span style="color:#6a9955">// carry deleted element back</span>'),
          T('  <span style="color:#c586c0">for</span>(<span style="color:#c586c0">int</span> j=i; j&lt;L.length; j++)  <span style="color:#6a9955">// 前移</span>', '  <span style="color:#c586c0">for</span>(<span style="color:#c586c0">int</span> j=i; j&lt;L.length; j++)  <span style="color:#6a9955">// shift left</span>'),
          '      L.data[j-1] = L.data[j];',
          '  L.length--;',
          '}'
        ],
        gen(d) {
          const st = [], a = d.a.slice(), cap = 12, len = a.length;
          const arrFull = () => { const r = a.slice(); while (r.length < cap) r.push(null); return r; };
          const S = (o) => Object.assign({ arr: arrFull(), len }, o);
          if (mode === 'ins') {
            const i = d.p, e = d.v;
            st.push(S({ msg: T(`初始：表长 = ${len}。在第 ${i} 个位序插入 <b>${e}</b>（对应下标 ${i - 1}），合法性：1 ≤ ${i} ≤ length+1 ✓`, `Initial: length = ${len}. Insert <b>${e}</b> at position ${i} (index ${i - 1}); valid since 1 ≤ ${i} ≤ length+1 ✓`), line: 1 }));
            for (let j = len; j >= i; j--) {
              st.push(S({
                hl: [j - 1], ghost: j,
                msg: T(`元素后移：L[${j}] ← L[${j - 1}]（${a[j - 1]}）`, `Shift right: L[${j}] ← L[${j - 1}] (${a[j - 1]})`), line: 3, _after: j
              }));
              a[j] = a[j - 1];
            }
            a[i - 1] = e;
            const okIdx = []; for (let k = 0; k <= len; k++) okIdx.push(k);
            st.push(S({ arr: arrFull(), ok: okIdx, msg: T(`写入 L[${i - 1}] = ${e}，表长 ${len} → ${len + 1}。完成！<span class="ok">共移动 ${len - i + 1} 个元素</span>`, `Write L[${i - 1}] = ${e}; length ${len} → ${len + 1}. Done! <span class="ok">${len - i + 1} elements moved</span>`), line: 5 }));
          } else {
            const i = d.p;
            let ai = a.slice();
            st.push(S({ msg: T(`初始：表长 = ${ai.length}。删除第 ${i} 个位序的元素 ${ai[i - 1]}（下标 ${i - 1}），并用 e 带回`, `Initial: length = ${ai.length}. Delete element ${ai[i - 1]} at position ${i} (index ${i - 1}), returned via e`), line: 8, hl: [i - 1] }));
            const del = ai[i - 1];
            for (let j = i; j < ai.length; j++) {
              ai[j - 1] = ai[j];
              const r = ai.slice(); while (r.length < cap) r.push(null);
              st.push({ arr: r, hl: [j], ok: Array.from({ length: j }, (_, k) => k), msg: T(`元素前移：L[${j - 1}] ← L[${j}]（${ai[j]}）`, `Shift left: L[${j - 1}] ← L[${j}] (${ai[j]})`), line: 10 });
            }
            const r = ai.slice(0, ai.length - 1); while (r.length < cap) r.push(null);
            const okIdx = []; for (let k = 0; k < ai.length - 1; k++) okIdx.push(k);
            st.push({ arr: r, ok: okIdx, msg: T(`删除完成，表长 ${ai.length} → ${ai.length - 1}，被删元素 <b class="wr">${del}</b> 由 e 带回。<span class="ok">共移动 ${ai.length - i} 个元素</span>`, `Done; length ${ai.length} → ${ai.length - 1}, deleted <b class="wr">${del}</b> returned via e. <span class="ok">${ai.length - i} elements moved</span>`), line: 11 });
          }
          return st;
        },
        draw(ctx, st, env) {
          cellRow(ctx, env, st.arr, {
            cap: 12, y: 120, hl: st.hl, ok: st.ok, ghost: st.ghost,
            note: T(`位序 i = ${mode === 'ins' ? '插入' : '删除'}位置 · 下标 = 位序 - 1`, `position i = ${mode === 'ins' ? 'insert' : 'delete'} spot · index = position − 1`)
          });
          label(ctx, mode === 'ins' ? T('ListInsert —— 从最后一个元素起整体后移', 'ListInsert — shift everything right, starting from the last element') : T('ListDelete —— 从删除位起整体前移', 'ListDelete — shift everything left, starting at the deleted spot'), env.w / 2, 34, P.accent, 14, 700);
        }
      });
      pl.setData(mkData());
    }
  });

  /* ---------- 单链表 插入 / 删除 ---------- */
  DSV.addViz(ch, {
    slug: 'linklist', title: T('单链表 · 插入与删除（指针修改过程）', 'Singly Linked List · Insert & Delete (pointer updates)'),
    desc: T('在结点 p 之后插入新结点 s：<b>① s→next = p→next　② p→next = s</b>（顺序不能反，否则"断链"）。删除结点 p 的后继 q：<b>p→next = q→next</b> 后释放 q。',
      'To insert node s after p: <b>① s→next = p→next　② p→next = s</b> (order matters, or the chain breaks). To delete p’s successor q: set <b>p→next = q→next</b>, then free q.'),
    complexity: '<span>' + T('插入/删除 O(1)（已定位）', 'Insert/delete O(1) once located') + '</span><span>' + T('查找 O(n)', 'Search O(n)') + '</span><span>' + T('不支持随机存取', 'No random access') + '</span>',
    build() {
      let mode = 'ins';
      const mkData = () => ({ a: Array.from({ length: 5 }, () => rndInt(10, 99)), p: rndInt(1, 3), v: rndInt(5, 99) });
      const pl = new Player({
        host: this, w: 920, h: 300,
        controls: [
          btn(T('插入演示（后插）', 'Insert demo (after p)'), () => { mode = 'ins'; pl.resetData(); }, 'primary'),
          btn(T('删除演示（删后继）', 'Delete demo (successor)'), () => { mode = 'del'; pl.resetData(); }),
          btn(T('随机数据', 'Random data'), () => pl.resetData())
        ],
        initial: mkData,
        code: [
          T('<span style="color:#6a9955">// 后插：在 p 结点之后插入元素 e</span>', '<span style="color:#6a9955">// insert after node p</span>'),
          '<span style="color:#c586c0">bool</span> InsertNextNode(LNode *p, ElemType e){',
          '  LNode *s = (LNode*)<span style="color:#dcdcaa">malloc</span>(<span style="color:#c586c0">sizeof</span>(LNode));',
          '  s-&gt;data = e;',
          T('  s-&gt;next = p-&gt;next;   <span style="color:#6a9955">// ① 新结点接上后继</span>', '  s-&gt;next = p-&gt;next;   <span style="color:#6a9955">// ① link new node to successor</span>'),
          T('  p-&gt;next = s;         <span style="color:#6a9955">// ② p 接上新结点</span>', '  p-&gt;next = s;         <span style="color:#6a9955">// ② link p to the new node</span>'),
          '  <span style="color:#c586c0">return</span> <span style="color:#569cd6">true</span>;',
          '}',
          T('<span style="color:#6a9955">// 删除 p 的后继结点 q</span>', '<span style="color:#6a9955">// delete successor q of p</span>'),
          'q = p-&gt;next;',
          T('p-&gt;next = q-&gt;next;   <span style="color:#6a9955">// 跨过 q</span>', 'p-&gt;next = q-&gt;next;   <span style="color:#6a9955">// skip over q</span>'),
          T('<span style="color:#dcdcaa">free</span>(q);             <span style="color:#6a9955">// 释放</span>', '<span style="color:#dcdcaa">free</span>(q);             <span style="color:#6a9955">// release</span>')
        ],
        gen(d) {
          const st = [];
          const nodes = () => d.a.map((v, i) => ({ key: v, id: i }));
          const base = (o) => Object.assign({ nodes: nodes(), p: d.p }, o);
          if (mode === 'ins') {
            st.push(base({ msg: T(`带头结点的单链表，在<b>第 ${d.p + 1} 个结点</b>（p 所指）后插入新元素 <b>${d.v}</b>。先找到 p：p = p->next × ${d.p}`, `Singly linked list with a head node: insert new value <b>${d.v}</b> after node <b>#${d.p + 1}</b> (pointed to by p). First find p: p = p->next × ${d.p}`), line: 1 }));
            st.push(base({ msg: T(`① malloc 新结点 s，s->data = ${d.v}（此时 s->next 还未连接）`, `① malloc new node s; s->data = ${d.v} (s->next not linked yet)`), line: 4, newS: true }));
            st.push(base({ msg: T(`② s->next = p->next ：新结点先与后面的链子接好<span class="wr">（此步先做，否则 p 后面的链会丢）</span>`, `② s->next = p->next: attach the new node to the rest of the chain first <span class="wr">(do this first, or the tail is lost)</span>`), line: 5, newS: true, sNext: true }));
            st.push(base({ msg: T(`③ p->next = s ：p 指向新结点，插入完成 ✓`, `③ p->next = s: p now points at the new node — inserted ✓`), line: 6, newS: true, sNext: true, done: true }));
          } else {
            st.push(base({ msg: T(`删除 p（第 ${d.p + 1} 个结点）的后继结点 q = ${d.a[d.p]}`, `Delete q = ${d.a[d.p]}, the successor of p (node #${d.p + 1})`), line: 9, del: true, q: d.p + 1 }));
            st.push(base({ msg: T(`① q = p->next，找到被删结点 q（值 ${d.a[d.p]}）`, `① q = p->next: locate the victim q (value ${d.a[d.p]})`), line: 10, del: true, q: d.p + 1 }));
            st.push(base({ msg: T(`② p->next = q->next ：指针跨过 q，${d.a[d.p]} 被从链上摘下`, `② p->next = q->next: the pointer skips over q, unlinking ${d.a[d.p]}`), line: 11, del: true, q: d.p + 1, crossed: true }));
            st.push(base({ msg: T(`③ free(q) 释放内存 ✓（链表长度 -1，无需搬移元素）`, `③ free(q) releases memory ✓ (length −1, no element shifting needed)`), line: 12, del: true, q: d.p + 1, crossed: true, freed: true }));
          }
          return st;
        },
        draw(ctx, st, env) {
          const ns = st.nodes;
          const gap = Math.min(110, (env.w - 140) / (ns.length + (st.newS ? 1 : 0)));
          const y = 150, R = 24;
          const X = i => 70 + i * gap + gap / 2;
          const HX = 38;
          ctx.beginPath(); ctx.arc(HX, y, 18, 0, 7); ctx.fillStyle = 'rgba(91,140,255,.18)'; ctx.fill();
          ctx.strokeStyle = P.accent; ctx.lineWidth = 1.8; ctx.stroke();
          label(ctx, T('头', 'head'), HX, y, P.accent, 12, 700);
          const idxMap = new Map(); let k = 0;
          ns.forEach((_, i) => { if (!st.freed || i !== st.q) idxMap.set(i, k++); });
          const pIdx = st.p;
          function conn(fromX, toNodeIdx, color) {
            const tx = X(idxMap.get(toNodeIdx)) - 22;
            arrow(ctx, fromX, y, tx, y, color, 1.8);
          }
          if (st.crossed) {
            conn(HX + 18, idxMap.get(st.q + 1 < ns.length ? st.q + 1 : st.q), P.ok);
          } else if (st.freed) {
            conn(HX + 18, idxMap.get(st.q + 1 < ns.length ? st.q + 1 : ns.length - 1), P.ok);
          } else {
            arrow(ctx, HX + 18, y, X(0) - 22, y, P.nodeBorder, 1.8);
          }
          ns.forEach((n, i) => {
            const x = X(idxMap.get(i));
            let fill = P.cell, stroke = P.nodeBorder, tc = P.text;
            if (i === pIdx && !st.freed) { fill = 'rgba(91,140,255,.25)'; stroke = P.accent; }
            if (st.q === i && mode === 'del') { fill = 'rgba(255,93,115,.3)'; stroke = P.bad; }
            if (st.freed && st.q === i) { fill = P.cell; stroke = P.ghost; tc = P.dim; }
            ctx.fillStyle = fill; rr(ctx, x - 24, y - 21, 48, 42, 8); ctx.fill();
            ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x, y - 21); ctx.lineTo(x, y + 21); ctx.stroke();
            label(ctx, String(n.key), x - 12, y, tc, 13, 700);
            label(ctx, '·', x + 12, y, tc, 16, 700);
            label(ctx, '#' + (i + 1), x, y - 33, P.muted, 10.5);
          });
          for (let i = 0; i < ns.length - 1; i++) {
            const dead = (st.crossed && i === st.q - 1 && mode === 'del');
            const a = idxMap.get(i), b = idxMap.get(i + 1);
            arrow(ctx, X(a) + 24, y, X(b) - 24, y, dead ? P.ghost : (st.crossed && i === pIdx ? P.ghost : P.nodeBorder), 1.8);
          }
          const pX = X(idxMap.get(pIdx));
          tag(ctx, 'p ↑', pX, y + 48, P.accent, 13);
          if (mode === 'ins') {
            if (st.newS) {
              const sx = st.done ? pX + gap : pX + gap / 2;
              const sy = st.done ? y : y - 66;
              ctx.fillStyle = st.done ? 'rgba(62,207,142,.18)' : 'rgba(157,123,255,.22)';
              rr(ctx, sx - 24, sy - 21, 48, 42, 8); ctx.fill();
              ctx.strokeStyle = st.done ? P.ok : P.accent2; ctx.lineWidth = 2; ctx.stroke();
              ctx.beginPath(); ctx.moveTo(sx, sy - 21); ctx.lineTo(sx, sy + 21); ctx.stroke();
              label(ctx, String(d.v), sx - 12, sy, P.text, 13, 700);
              label(ctx, '·', sx + 12, sy, P.text, 16, 700);
              tag(ctx, T('s(新结点) ↑', 's (new) ↑'), sx, sy - 34, P.accent2, 12);
              if (st.sNext && !st.done) {
                arrow(ctx, sx + 24, sy, pX + 24, y - 14, P.accent2, 1.8);
                label(ctx, 's->next = p->next', (sx + pX) / 2 + 10, sy + 22, P.accent2, 11.5, 600);
              } else if (st.done) {
                arrow(ctx, sx + 24, sy, X(idxMap.get(Math.min(pIdx + 2, ns.length - 1))) - 24, y, P.ok, 1.8);
              }
            }
          } else if (mode === 'del') {
            if (st.q != null && !st.freed) tag(ctx, 'q ↑', X(idxMap.get(st.q)), y + 48, P.bad, 13);
            if (st.crossed) {
              arrow(ctx, pX + 24, y - 12, X(idxMap.get(Math.min(st.q + 1, ns.length - 1))) - 24, y - 26, P.ok, 2.2);
              label(ctx, T('p->next = q->next（跨过 q）', 'p->next = q->next (skips q)'), (pX + X(idxMap.get(Math.min(st.q + 1, ns.length - 1)))) / 2, y - 58, P.ok, 12, 600);
            }
          }
          label(ctx, mode === 'ins' ? T('头插法建表：新结点总插在头部（逆序）｜尾插法：需设尾指针 r（正序）', 'Head insertion builds the list in reverse; tail insertion needs a tail pointer r (in order)') : T('按位序插入（ListInsert）都要先找到第 i-1 个结点，时间 O(n)', 'ListInsert must first find node i−1 — O(n)'), env.w / 2, 276, P.muted, 12);
        }
      });
      pl.resetData();
    }
  });

  /* ---------- 数组循环左移（三次逆置） ---------- */
  DSV.addViz(ch, {
    slug: 'reverse', title: T('真题 · 数组循环左移 p 位（三次逆置法）', 'Exam Classic · Rotate Array Left by p (triple reversal)'),
    desc: T('【2010 统考真题】把数组 R[0..n-1] 循环左移 p 位。技巧：<b>前 p 个逆置 → 后 n-p 个逆置 → 整体逆置</b>。时间 O(n)、空间 O(1)，不用任何辅助数组。',
      '[2010 national exam] Rotate R[0..n-1] left by p. Trick: <b>reverse the first p → reverse the rest → reverse everything</b>. O(n) time, O(1) space, no helper array.'),
    complexity: '<span>' + T('时间 O(n)', 'Time O(n)') + '</span><b>' + T('空间 O(1)', 'Space O(1)') + '</b>',
    build() {
      const input = el('input', 'btn'); input.style.width = '170px'; input.placeholder = T('数组，如 1 2 3 4 5 6 7 8', 'array, e.g. 1 2 3 4 5 6 7 8');
      const pIn = el('input', 'btn'); pIn.style.width = '56px'; pIn.placeholder = 'p';
      const mk = () => {
        let a = parseNums(input.value);
        if (a.length < 4 || a.length > 10) { a = Array.from({ length: 8 }, (_, i) => i + 1); input.value = a.join(' '); }
        let p = parseInt(pIn.value);
        if (!(p >= 1 && p < a.length)) { p = 3; pIn.value = p; }
        return { a, p };
      };
      const pl = new Player({
        host: this, w: 920, h: 300,
        controls: [btn(T('随机数据', 'Random data'), () => pl.resetData()), input, pIn, btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary')],
        initial: mk,
        code: [
          T('<span style="color:#6a9955">// 三次逆置实现循环左移 p 位</span>', '<span style="color:#6a9955">// rotate left by p via three reversals</span>'),
          T('Reverse(R, 0, p-1);   <span style="color:#6a9955">// ① 前 p 个逆置</span>', 'Reverse(R, 0, p-1);   <span style="color:#6a9955">// ① reverse first p</span>'),
          T('Reverse(R, p, n-1);   <span style="color:#6a9955">// ② 后 n-p 个逆置</span>', 'Reverse(R, p, n-1);   <span style="color:#6a9955">// ② reverse the rest</span>'),
          T('Reverse(R, 0, n-1);   <span style="color:#6a9955">// ③ 整体逆置</span>', 'Reverse(R, 0, n-1);   <span style="color:#6a9955">// ③ reverse everything</span>'),
          '<span style="color:#c586c0">void</span> Reverse(<span style="color:#c586c0">int</span> R[], <span style="color:#c586c0">int</span> from, <span style="color:#c586c0">int</span> to){',
          '  <span style="color:#c586c0">for</span>(<span style="color:#c586c0">int</span> i=0; i&lt;(to-from+1)/2; i++)',
          '      <span style="color:#dcdcaa">swap</span>(R[from+i], R[to-i]);',
          '}'
        ],
        gen(d) {
          const st = [], a = d.a.slice(), n = a.length, p = d.p;
          const S = (o) => Object.assign({ arr: a.slice(), n, p }, o);
          st.push(S({ msg: T(`初始数组，长度 n=${n}，左移 p=${p} 位（前面 ${p} 个元素移到末尾）`, `Initial array, n=${n}, rotate left by p=${p} (first ${p} elements move to the end)`), line: 0 }));
          const phase = (lo, hi, no) => {
            for (let i = 0; i < (hi - lo + 1) / 2; i++) {
              const x = lo + i, y2 = hi - i;
              [a[x], a[y2]] = [a[y2], a[x]];
              st.push(S({
                swap: [x, y2],
                msg: T(`${no}：swap(R[${x}], R[${y2}])，区间 [${lo}..${hi}] 首尾互换`, `${no}: swap(R[${x}], R[${y2}]) — swap the ends of [${lo}..${hi}]`), line: 6, range: [lo, hi], rangeTag: no
              }));
            }
          };
          phase(0, p - 1, T('第①步 前 p 个逆置', 'Step ① reverse first p'));
          st.push(S({ msg: T(`前 p 个已逆置，接下来逆置 [${p}..${n - 1}]`, `First p reversed; now reverse [${p}..${n - 1}]`), line: 2, range: [p, n - 1], rangeTag: T('第②步', 'Step ②') }));
          phase(p, n - 1, T('第②步 后 n-p 个逆置', 'Step ② reverse the rest'));
          st.push(S({ msg: T(`最后整体逆置 [0..${n - 1}]`, `Finally reverse everything [0..${n - 1}]`), line: 3, range: [0, n - 1], rangeTag: T('第③步', 'Step ③') }));
          phase(0, n - 1, T('第③步 整体逆置', 'Step ③ reverse all'));
          const fin = []; for (let i = 0; i < n; i++) fin.push(i);
          st.push(S({ arr: a.slice(), ok: fin, msg: T(`完成！数组已整体循环左移 ${p} 位。全程只用了 1 个临时变量（swap），<span class="ok">空间 O(1)</span>`, `Done! Array rotated left by ${p}. Only one temp variable (swap) used — <span class="ok">O(1) space</span>`), line: 3, ok: fin }));
          return st;
        },
        draw(ctx, st, env) {
          cellRow(ctx, env, st.arr, { y: 120, swap: st.swap, ok: st.ok });
          if (st.range) {
            const n = st.arr.length;
            const cw = Math.min(52, (env.w - 100) / n - 4), x0 = (env.w - (cw + 4) * n) / 2;
            const x1 = x0 + st.range[0] * (cw + 4), x2 = x0 + st.range[1] * (cw + 4) + cw;
            ctx.strokeStyle = 'rgba(91,140,255,.55)'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.moveTo(x1, 185); ctx.lineTo(x2, 185); ctx.stroke(); ctx.setLineDash([]);
            label(ctx, st.rangeTag || T('当前处理区间', 'current range'), (x1 + x2) / 2, 200, P.accent, 12, 600);
          }
          label(ctx, T('三次逆置 = 循环移动（ Abram: (a⁻¹b⁻¹)⁻¹ = ba 的数组版）', 'Triple reversal = rotation — the array version of (a⁻¹b⁻¹)⁻¹ = ba'), env.w / 2, 40, P.accent, 14, 700);
          label(ctx, T('若题目改为"循环右移 p 位" = 左移 n-p 位，同一招', 'Right rotation by p = left rotation by n−p — same trick'), env.w / 2, 252, P.muted, 12.5);
        }
      });
      pl.resetData();
    }
  });
})();
