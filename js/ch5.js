/* ============ 第5章 树与二叉树 Chapter 5 Trees ============ */
(function () {
  const P = DSV.palette;
  const T = DSV.t;
  const ch = DSV.addChapter('tree', T('第5章 树与二叉树', 'Ch.5 Trees & Binary Trees'), '🌳',
    T('考试大头：遍历（递归/非递归/层次）、由序列重建二叉树、线索二叉树、树↔二叉树转换、哈夫曼树与编码、并查集。n₀ = n₂ + 1 等性质也要滚瓜烂熟。',
      'Exam heavyweights: traversals (recursive/iterative/level), rebuilding a tree from sequences, thread trees, tree↔binary-tree conversion, Huffman coding, union-find. Know properties like n₀ = n₂ + 1 by heart.'));

  /* 示例树：A(B(D(H),E), C(F,G)) */
  let NID = 1;
  function mk(label) { return { key: label, id: 'n' + (NID++), label }; }
  const sampleTree = (() => {
    const A = mk('A'), B = mk('B'), C = mk('C'), D = mk('D'), E = mk('E'), F = mk('F'), G = mk('G'), H = mk('H');
    A.l = B; A.r = C; B.l = D; B.r = E; D.l = H; C.l = F; C.r = G;
    return A;
  })();

  /* ---------- 二叉树遍历 ---------- */
  DSV.addViz(ch, {
    slug: 'traversal', title: T('二叉树遍历 · 先序 / 中序 / 后序 / 层次', 'Binary Tree Traversal · pre / in / post / level'),
    desc: T('递归遍历：只有「访问根结点」的时机不同（先序=第一次路过时访问，中序=左子树回来后，后序=最后）。层序用<b>队列</b>。右图同时展示函数调用栈/队列。',
      'Recursive traversals differ only in <b>when the root is visited</b> (pre = on the way in, in = after the left subtree, post = last). Level order uses a <b>queue</b>. The side panel shows the call stack / queue.'),
    complexity: '<span>' + T('递归遍历 O(n)', 'Recursive O(n)') + '</span><span>' + T('非递归遍历：栈 O(h)', 'Iterative: stack O(h)') + '</span><span>' + T('层序遍历：队列 O(n)', 'Level order: queue O(n)') + '</span>',
    build() {
      let mode = 'pre';
      const mkData = () => ({ tree: clone(sampleTree) });
      const pl = new Player({
        host: this, w: 920, h: 430,
        controls: [
          btn(T('先序遍历', 'Preorder'), () => { mode = 'pre'; pl.setData(mkData()); }, 'primary'),
          btn(T('中序遍历', 'Inorder'), () => { mode = 'in'; pl.setData(mkData()); }),
          btn(T('后序遍历', 'Postorder'), () => { mode = 'post'; pl.setData(mkData()); }),
          btn(T('层次遍历', 'Level order'), () => { mode = 'level'; pl.setData(mkData()); })
        ],
        initial: mkData,
        code: [
          '<span style="color:#c586c0">void</span> PreOrder(BiTree T){',
          '  <span style="color:#c586c0">if</span>(T != NULL){',
          T('    <span style="color:#dcdcaa">visit</span>(T);            <span style="color:#6a9955">// 先序：先访问根</span>', '    <span style="color:#dcdcaa">visit</span>(T);            <span style="color:#6a9955">// pre: visit root first</span>'),
          T('    PreOrder(T-&gt;lchild);   <span style="color:#6a9955">// 递归左子树</span>', '    PreOrder(T-&gt;lchild);   <span style="color:#6a9955">// recurse left</span>'),
          T('    <span style="color:#6a9955">//visit(T);        ← 中序位置</span>', '    <span style="color:#6a9955">//visit(T);        ← inorder position</span>'),
          T('    PreOrder(T-&gt;rchild);   <span style="color:#6a9955">// 递归右子树</span>', '    PreOrder(T-&gt;rchild);   <span style="color:#6a9955">// recurse right</span>'),
          T('    <span style="color:#6a9955">//visit(T);        ← 后序位置</span>', '    <span style="color:#6a9955">//visit(T);        ← postorder position</span>'),
          '  }',
          '}',
          T('<span style="color:#6a9955">// 层次遍历：借助队列</span>', '<span style="color:#6a9955">// level order: with a queue</span>'),
          '<span style="color:#c586c0">void</span> LevelOrder(BiTree T){',
          '  EnQueue(Q, T);',
          '  <span style="color:#c586c0">while</span>(!IsEmpty(Q)){',
          '    DeQueue(Q, p); visit(p);',
          '    <span style="color:#c586c0">if</span>(p-&gt;lchild) EnQueue(Q, p-&gt;lchild);',
          '    <span style="color:#c586c0">if</span>(p-&gt;rchild) EnQueue(Q, p-&gt;rchild);',
          '  }',
          '}'
        ],
        gen(d) {
          const st = [], out = [], done = new Set(), stack = [];
          const root = d.tree;
          const S = (o) => Object.assign({ out: out.slice(), done: [...done], stack: stack.map(x => x) }, o);
          if (mode === 'level') {
            const q = [root.id];
            st.push(S({ cur: root.id, queue: [root.id], msg: T(`根结点入队`, `Root enqueued`), line: 11 }));
            while (q.length) {
              const id = q.shift();
              const node = findNode(root, id);
              out.push(node.label); done.add(id);
              const kids = [];
              if (node.l) { q.push(node.l.id); kids.push(node.l.label); }
              if (node.r) { q.push(node.r.id); kids.push(node.r.label); }
              st.push(S({
                cur: id, queue: q.slice(),
                msg: T(`出队访问 <b>${node.label}</b> → 输出${kids.length ? `，其孩子 ${kids.join('、')} 依次入队` : '，叶子结点无孩子'}。队列：[${q.map(x => findNode(root, x).label).join(' ')}]`,
                  `Dequeue & visit <b>${node.label}</b> → output${kids.length ? `; children ${kids.join(', ')} enqueued` : ' (leaf, no children)'}. Queue: [${q.map(x => findNode(root, x).label).join(' ')}]`),
                line: 13
              }));
            }
            st.push(S({ msg: T(`<span class="ok">层序遍历结果：${out.join(' ')}</span>（队列先进先出，按层从左到右）`, `<span class="ok">Level order: ${out.join(' ')}</span> (FIFO, level by level, left to right)`), line: 17 }));
            return st;
          }
          const orders = { pre: T('先序', 'Preorder'), in: T('中序', 'Inorder'), post: T('后序', 'Postorder') };
          st.push(S({ msg: T(`调用 ${orders[mode]}遍历(根) —— 观察「访问」发生的时机`, `Call ${orders[mode]}(root) — watch when the “visit” happens`), line: 0 }));
          (function walk(n) {
            if (!n) { return; }
            stack.push(n.label);
            st.push(S({ cur: n.id, msg: T(`进入结点 <b>${n.label}</b>`, `Enter node <b>${n.label}</b>`) + (n.l ? T(`，先递归左子树`, `; recurse left first`) : T('，左子树为空', '; left subtree empty')), line: 3 }));
            if (mode === 'pre') { out.push(n.label); done.add(n.id); st.push(S({ cur: n.id, msg: T(`<b>先序</b>：第一次路过 ${n.label} → 访问输出`, `<b>Preorder</b>: first time past ${n.label} → visit & output`), line: 2, ord: n.id })); }
            walk(n.l);
            if (mode === 'in') { out.push(n.label); done.add(n.id); st.push(S({ cur: n.id, msg: T(`<b>中序</b>：左子树处理完回来 → 访问输出 ${n.label}`, `<b>Inorder</b>: back from the left subtree → visit & output ${n.label}`), line: 4, ord: n.id })); }
            walk(n.r);
            if (mode === 'post') { out.push(n.label); done.add(n.id); st.push(S({ cur: n.id, msg: T(`<b>后序</b>：左右子树都完成 → 访问输出 ${n.label}`, `<b>Postorder</b>: both subtrees done → visit & output ${n.label}`), line: 6, ord: n.id })); }
            stack.pop();
            st.push(S({ cur: n.id, msg: T(`结点 ${n.label} 的调用返回上一层`, `Call for ${n.label} returns to the caller`), line: 8 }));
          })(root);
          st.push(S({ msg: T(`<span class="ok">${orders[mode]}遍历结果：${out.join(' ')}</span>`, `<span class="ok">${orders[mode]} result: ${out.join(' ')}</span>`), line: 8 }));
          return st;
        },
        draw(ctx, st, env, d) {
          const ordMap = {};
          st.out.forEach((lb, i) => { ordMap[lb] = i + 1; });
          const root = clone(d.tree);
          assignOrd(root, ordMap);
          layoutTree(root);
          drawTree(ctx, root, env, {
            count: 8, slots: 8, R: 21, current: st.cur, doneSet: new Set(st.done),
            showOrd: true, depth: maxDepth(d.tree)
          });
          const bx = env.w - 150, by = 60;
          label(ctx, mode === 'level' ? T('队列（队头→队尾）', 'Queue (head → tail)') : T('递归调用栈', 'Recursion call stack'), bx + 55, by - 22, P.muted, 12.5, 600);
          const items = mode === 'level' ? (st.queue || []) : st.stack.slice().reverse();
          items.slice(0, 9).forEach((lb, i) => {
            const y = by + i * 32;
            ctx.fillStyle = i === 0 ? 'rgba(255,209,102,.18)' : 'rgba(91,140,255,.1)';
            rr(ctx, bx, y, 110, 27, 6); ctx.fill();
            ctx.strokeStyle = i === 0 ? P.hl : P.nodeBorder; ctx.stroke();
            label(ctx, mode === 'level' ? findLabel(d.tree, lb) : lb, bx + 55, y + 13, i === 0 ? P.hl : P.text, 13, 700);
          });
          label(ctx, mode === 'level' ? T('队头', 'head') : T('栈顶', 'top'), bx + 122, by + 13, P.muted, 11);
          label(ctx, T('访问序列 →', 'Visit order →'), 70, env.h - 26, P.muted, 12.5, 600);
          ctx.font = DSV.font(16, 800); ctx.fillStyle = P.ok; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText(st.out.join('  '), 160, env.h - 26);
        }
      });
      pl.setData(mkData());
    }
  });

  function findNode(n, id) { if (!n) return null; if (n.id === id) return n; return findNode(n.l, id) || findNode(n.r, id); }
  function findLabel(n, id) { const x = findNode(n, id); return x ? x.label : '?'; }
  function maxDepth(n) { if (!n) return 0; return 1 + Math.max(maxDepth(n.l), maxDepth(n.r)); }
  function assignOrd(n, map) { if (!n) return; n.ord = map[n.label]; assignOrd(n.l, map); assignOrd(n.r, map); }

  /* ---------- 前序+中序 重建二叉树 ---------- */
  DSV.addViz(ch, {
    slug: 'rebuild', title: T('由「前序 + 中序」重建二叉树', 'Rebuild a Tree from Preorder + Inorder'),
    desc: T('前序第一个 = 根；在中序中找到根，左边全是左子树、右边全是右子树 → 分治递归。注意：<b>前序+后序不能唯一确定</b>一棵二叉树。',
      'The first preorder item is the root; find it in the inorder — left of it is the left subtree, right is the right subtree → divide & conquer. Note: <b>preorder + postorder do NOT identify a tree uniquely</b>.'),
    complexity: '<span>' + T('前+中 / 后+中 / 层+中 均可唯一确定', 'pre+in / post+in / level+in all unique') + '</span><span>' + T('前+后 ✗（有单孩子时歧义）', 'pre+post ✗ (ambiguous with single children)') + '</span>',
    build() {
      const preIn = el('input', 'btn'); preIn.style.width = '140px'; preIn.placeholder = T('前序', 'preorder');
      const inIn = el('input', 'btn'); inIn.style.width = '140px'; inIn.placeholder = T('中序', 'inorder');
      const mk = () => {
        let pr = (preIn.value || '').replace(/[^A-Za-z]/g, '').toUpperCase().split('');
        let ir = (inIn.value || '').replace(/[^A-Za-z]/g, '').toUpperCase().split('');
        if (pr.length < 3 || pr.length > 9 || pr.length !== ir.length || new Set(pr).size !== pr.length) {
          pr = 'ABDHECFG'.split(''); ir = 'HDBEAFCG'.split('');
          preIn.value = pr.join(''); inIn.value = ir.join('');
        }
        return { pre: pr, ino: ir };
      };
      const pl = new Player({
        host: this, w: 920, h: 450,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), preIn, inIn],
        initial: mk,
        code: [
          T('<span style="color:#6a9955">// pre[preL..preR] 与 in[inL..inR]</span>', '<span style="color:#6a9955">// pre[preL..preR] with in[inL..inR]</span>'),
          T('root = <span style="color:#c586c0">new</span> BiTNode(pre[preL]);   <span style="color:#6a9955">// 前序第一个是根</span>', 'root = <span style="color:#c586c0">new</span> BiTNode(pre[preL]);   <span style="color:#6a9955">// first preorder item is the root</span>'),
          T('k = <span style="color:#dcdcaa">find</span>(in, inL, inR, pre[preL]);  <span style="color:#6a9955">// 在中序里找根</span>', 'k = <span style="color:#dcdcaa">find</span>(in, inL, inR, pre[preL]);  <span style="color:#6a9955">// locate root in inorder</span>'),
          T('numLeft = k - inL;                 <span style="color:#6a9955">// 左子树结点数</span>', 'numLeft = k - inL;                 <span style="color:#6a9955">// left-subtree size</span>'),
          'root-&gt;lchild = Create(pre, preL+1, preL+numLeft, in, inL, k-1);',
          'root-&gt;rchild = Create(pre, preL+numLeft+1, preR, in, k+1, inR);'
        ],
        gen(d) {
          const st = [];
          let idc = 0;
          const S = o => Object.assign({ pre: d.pre, ino: d.ino, tree: null, depth: 0 }, o);
          st.push(S({ msg: T('前序第一个字符就是整棵树的根', 'The first preorder character is the root of the whole tree'), line: 1 }));
          function build(preL, preR, inL, inR, depth, parent) {
            if (preL > preR) return null;
            const rootVal = d.pre[preL];
            let k = inL;
            while (k <= inR && d.ino[k] !== rootVal) k++;
            if (k > inR) return null;
            const numLeft = k - inL;
            const node = { key: rootVal, label: rootVal, id: 'r' + (idc++) };
            st.push(S({
              preR: [preL, preR], inR: [inL, inR], depth, hi: rootVal,
              tree: null, curRoot: rootVal, parentLabel: parent,
              msg: T(`区间 前序[${d.pre.slice(preL, preR + 1).join('')}] 中序[${d.ino.slice(inL, inR + 1).join('')}] → 根 = <b>${rootVal}</b>（前序第一个）；在中序中位置 k=${k + 1}，左子树有 ${numLeft} 个结点`,
                `Ranges pre[${d.pre.slice(preL, preR + 1).join('')}] in[${d.ino.slice(inL, inR + 1).join('')}] → root = <b>${rootVal}</b> (first preorder item); inorder position k=${k + 1}, left subtree has ${numLeft} node(s)`),
              line: 2
            }));
            node.l = build(preL + 1, preL + numLeft, inL, k - 1, depth + 1, rootVal);
            node.r = build(preL + numLeft + 1, preR, k + 1, inR, depth + 1, rootVal);
            return node;
          }
          const tree = build(0, d.pre.length - 1, 0, d.pre.length - 1, 0, '—');
          st.push(S({ tree, msg: T(`<span class="ok">重建完成！</span>可以用 中序 验证：${(function io(n) { return n ? io(n.l) + n.label + io(n.r) : ''; })(tree)} 应与输入一致`, `<span class="ok">Rebuilt!</span> Verify with inorder: ${(function io(n) { return n ? io(n.l) + n.label + io(n.r) : ''; })(tree)} should equal the input`), line: 5 }));
          return st;
        },
        draw(ctx, st, env, d) {
          const drawSeq = (arr, range, cur, y, name, col) => {
            const cw = Math.min(30, (env.w - 120) / Math.max(d.pre.length, 8) - 3);
            const x0 = (env.w - arr.length * (cw + 3)) / 2;
            label(ctx, name, 50, y + 15, P.muted, 12, 600);
            arr.forEach((c, i) => {
              const x = x0 + i * (cw + 3);
              let fill = P.cell, stroke = P.nodeBorder, tc = P.text;
              if (range && i >= range[0] && i <= range[1]) { fill = 'rgba(91,140,255,.14)'; }
              if (c === cur) { fill = 'rgba(255,209,102,.3)'; stroke = P.hl; tc = P.hl; }
              ctx.fillStyle = fill; rr(ctx, x, y, cw, 30, 5); ctx.fill();
              ctx.strokeStyle = stroke; ctx.stroke();
              label(ctx, c, x + cw / 2, y + 15, tc, 13.5, 700);
            });
            return x0;
          };
          drawSeq(d.pre, st.preR, st.curRoot, 30, T('前序', 'PRE'), P.accent);
          drawSeq(d.ino, st.inR, st.curRoot, 72, T('中序', 'IN'), P.accent2);
          if (st.inR && st.curRoot) {
            const k = d.ino.indexOf(st.curRoot);
            const cw = Math.min(30, (env.w - 120) / Math.max(d.pre.length, 8) - 3);
            const x0 = (env.w - d.ino.length * (cw + 3)) / 2;
            label(ctx, T('← 左子树', '← left subtree'), x0 + ((st.inR[0] + k - 1) / 2 + 0.5) * (cw + 3) - 14, 116, P.accent, 11, 600);
            label(ctx, T('右子树 →', 'right subtree →'), x0 + ((k + 1 + st.inR[1]) / 2 + 0.5) * (cw + 3) + 14, 116, P.accent2, 11, 600);
          }
          if (st.tree) {
            const t = clone(st.tree); layoutTree(t);
            drawTree(ctx, t, env, { count: d.pre.length, slots: d.pre.length, R: 20, top: 150 });
          }
        }
      });
      pl.setData(mk());
    }
  });

  /* ---------- 哈夫曼树 ---------- */
  DSV.addViz(ch, {
    slug: 'huffman', title: T('哈夫曼树 · 构造过程 + WPL + 哈夫曼编码', 'Huffman Tree · Construction + WPL + Coding'),
    desc: T('每次从森林中取出<b>权值最小的两棵</b>树合并（小在左）。n 个叶子的哈夫曼树共 2n-1 个结点、没有度为 1 的结点。WPL（带权路径长度）最小的二叉树就是哈夫曼树。',
      'Repeatedly merge the <b>two smallest-weight</b> trees (smaller on the left). A Huffman tree over n leaves has 2n−1 nodes and no degree-1 nodes. It minimizes WPL (weighted path length).'),
    complexity: '<span>' + T('构造 O(n²)（选最小）', 'Build O(n²) (select minima)') + '</span><b>WPL = Σ wᵢ×lᵢ</b><span>' + T('哈夫曼编码=前缀码，左0右1', 'Huffman code = prefix code, left 0 / right 1') + '</span>',
    build() {
      const wIn = el('input', 'btn'); wIn.style.width = '180px'; wIn.placeholder = T('权值，如 7 4 2 5', 'weights, e.g. 7 4 2 5');
      const mk = () => {
        let w = parseNums(wIn.value);
        if (w.length < 3 || w.length > 8) { w = [7, 4, 2, 5]; wIn.value = w.join(' '); }
        return { w };
      };
      const pl = new Player({
        host: this, w: 920, h: 440,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), wIn],
        initial: mk,
        code: [
          T('<span style="color:#6a9955">// 构造哈夫曼树（森林 → 树）</span>', '<span style="color:#6a9955">// build the Huffman tree (forest -> tree)</span>'),
          '<span style="color:#c586c0">while</span>(forest has ≥ 2 trees){',
          T('  ① 取出权值最小的两棵树 T1、T2；', '  ① take the two smallest-weight trees T1, T2;'),
          T('  ② 新建结点，权 = T1+T2，左右孩子 = T1、T2（小在左）；', '  ② new node: weight = T1+T2, children = T1, T2 (smaller on the left);'),
          T('  ③ 把新树放回森林；', '  ③ put the new tree back into the forest;'),
          '}',
          T('<span style="color:#6a9955">// WPL = Σ 权值×路径长度 ；左分支=0，右分支=1 得编码</span>', '<span style="color:#6a9955">// WPL = Σ weight×path length; left edge = 0, right edge = 1 gives codes</span>')
        ],
        gen(d) {
          const st = [];
          let forest = d.w.map((w, i) => ({ key: w, label: String(w), id: 'h' + i, leaf: true }));
          let idc = 100;
          const S = o => Object.assign({ forest: clone(forest) }, o);
          st.push(S({ msg: T(`初始森林：${d.w.length} 个叶子结点，权值 ${d.w.join(', ')}`, `Initial forest: ${d.w.length} leaves with weights ${d.w.join(', ')}`), line: 0 }));
          let wplLog = [];
          while (forest.length > 1) {
            forest.sort((a, b) => a.key - b.key);
            const a = forest.shift(), b = forest.shift();
            const node = { key: a.key + b.key, label: String(a.key + b.key), id: 'h' + (idc++), l: a, r: b };
            forest.push(node);
            wplLog.push(node.key);
            st.push(S({
              forest: clone(forest), picked: [a.id, b.id], newId: node.id,
              msg: T(`取出最小的两棵：<b>${a.key}</b> 和 <b>${b.key}</b>，合并为新结点 <b>${node.key}</b>（小在左）。森林剩 ${forest.length} 棵树`, `Take the two smallest: <b>${a.key}</b> and <b>${b.key}</b>, merge into new node <b>${node.key}</b> (smaller on the left). Forest now has ${forest.length} tree(s)`),
              line: 2
            }));
          }
          const root = forest[0];
          let wpl = 0; const codes = [];
          (function code(n, path, depth) {
            if (!n) return;
            if (!n.l && !n.r) { codes.push(`${n.label}: ${path || '0'}`); wpl += n.key * depth; n.tag = (path || '0'); return; }
            n.l && (n.l.e0 = true); code(n.l, path + '0', depth + 1); code(n.r, path + '1', depth + 1);
          })(root, '', 0);
          st.push(S({
            forest: [root], final: true, wpl,
            msg: T(`<span class="ok">构造完成！</span>WPL = ${wplLog.join(' + ')} = <b>${wpl}</b>（右图：左分支=0，右分支=1）<br>哈夫曼编码（前缀码）：${codes.join('　')}`, `<span class="ok">Built!</span> WPL = ${wplLog.join(' + ')} = <b>${wpl}</b> (left edge = 0, right edge = 1)<br>Huffman codes (prefix code): ${codes.join('　')}`),
            line: 6
          }));
          return st;
        },
        draw(ctx, st, env, d) {
          const n = st.forest.length;
          const cellW = env.w / Math.max(n, 2);
          st.forest.forEach((t, i) => {
            const c = clone(t); layoutTree(c);
            const count = (function cnt(x) { return x ? cnt(x.l) + cnt(x.r) + 1 : 0; })(t);
            const sub = { w: cellW, h: env.h - 60 };
            ctx.save();
            ctx.translate(i * cellW, 40);
            drawTree(ctx, c, sub, {
              count, slots: count, R: Math.min(19, cellW / count / 2 - 2), top: 10, bot: 30,
              hlSet: st.picked ? new Set(st.picked) : null
            });
            ctx.restore();
          });
          if (st.picked) {
            label(ctx, T('↑ 本轮选中的两棵最小权值树', '↑ the two smallest trees picked this round'), env.w / 2, env.h - 26, P.warn, 12.5, 600);
          }
          if (st.final) {
            label(ctx, T(`最终 WPL = ${st.wpl}（所有叶子的 权×路径长度 之和，即带权路径长度最小）`, `Final WPL = ${st.wpl} (Σ weight × path length over leaves — the minimum possible)`), env.w / 2, env.h - 26, P.ok, 13, 700);
          } else {
            label(ctx, T(`当前森林：${st.forest.map(t => t.label).join('　')}　|　度为1的结点永远不会出现`, `Forest now: ${st.forest.map(t => t.label).join('　')}　|　degree-1 nodes never appear`), env.w / 2, env.h - 26, P.muted, 12.5);
          }
        }
      });
      pl.setData(mk());
    }
  });

  /* ---------- 并查集 ---------- */
  DSV.addViz(ch, {
    slug: 'unionfind', title: T('并查集 · Union / Find（小树并大树 + 路径压缩）', 'Union-Find · Union / Find (union by size + path compression)'),
    desc: T('用「双亲表示法」的森林表示互不相交的集合：parent[i] 存双亲下标。优化：<b>Union 时小树并入大树</b>（防止长链），<b>Find 时路径压缩</b>。Kruskal 算法就用它判断连通。',
      'Disjoint sets as a forest with parent representation: parent[i] holds the parent index. Optimizations: <b>union by size</b> (prevents long chains) and <b>path compression</b> on Find. Kruskal uses Find to test connectivity.'),
    complexity: '<span>' + T('优化后 Find/Union ≈ O(α(n)) ≈ O(1)', 'Optimized Find/Union ≈ O(α(n)) ≈ O(1)') + '</span><span>' + T('存储 O(n)', 'Storage O(n)') + '</span>',
    build() {
      const ops = [
        { t: 'u', a: 1, b: 2 }, { t: 'u', a: 3, b: 4 }, { t: 'u', a: 5, b: 6 }, { t: 'u', a: 7, b: 8 },
        { t: 'u', a: 2, b: 4 }, { t: 'u', a: 6, b: 8 }, { t: 'u', a: 4, b: 8 },
        { t: 'f', a: 3 }, { t: 'f', a: 3 }
      ];
      const mk = () => ({ n: 8, ops });
      const pl = new Player({
        host: this, w: 920, h: 440,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), btn(T('下一步是并查集在 Kruskal 里的角色：判断两个点是否已连通', 'Next: union-find’s role in Kruskal — testing whether two vertices are already connected'), () => { })],
        initial: mk,
        code: [
          T('<span style="color:#6a9955">// 双亲表示法：parent[i] = 双亲下标，根的 parent 为负（-集合大小）</span>', '<span style="color:#6a9955">// parent representation: parent[i] = parent index; root is negative (−set size)</span>'),
          '<span style="color:#c586c0">void</span> Union(<span style="color:#c586c0">int</span> S[], <span style="color:#c586c0">int</span> Root1, <span style="color:#c586c0">int</span> Root2){',
          '  <span style="color:#c586c0">if</span>(Root1==Root2) <span style="color:#c586c0">return</span>;',
          T('  <span style="color:#c586c0">if</span>(S[Root2] &gt; S[Root1]) { <span style="color:#6a9955">// 负数比较：|S[Root2]|更小=小树</span>', '  <span style="color:#c586c0">if</span>(S[Root2] &gt; S[Root1]) { <span style="color:#6a9955">// negative compare: smaller |S| = smaller tree</span>'),
          T('    S[Root1] += S[Root2]; S[Root2] = Root1;  <span style="color:#6a9955">// 小并入大</span>', '    S[Root1] += S[Root2]; S[Root2] = Root1;  <span style="color:#6a9955">// small into large</span>'),
          '  } <span style="color:#c586c0">else</span> { S[Root2] += S[Root1]; S[Root1] = Root2; }',
          '}',
          '<span style="color:#c586c0">int</span> Find(<span style="color:#c586c0">int</span> S[], <span style="color:#c586c0">int</span> x){',
          T('  <span style="color:#c586c0">while</span>(S[x] &gt;= 0) x = S[x];  <span style="color:#6a9955">// 循环找根</span>', '  <span style="color:#c586c0">while</span>(S[x] &gt;= 0) x = S[x];  <span style="color:#6a9955">// walk to the root</span>'),
          T('  <span style="color:#c586c0">return</span> x;  <span style="color:#6a9955">// 根：parent为负</span>', '  <span style="color:#c586c0">return</span> x;  <span style="color:#6a9955">// root: parent negative</span>'),
          '}'
        ],
        gen(d) {
          const st = [];
          const parent = new Array(d.n + 1).fill(-1);
          const S = o => Object.assign({ parent: parent.slice(), n: d.n }, o);
          st.push(S({ msg: T('初始化：每个元素自成一个集合，parent[i] = -1', 'Init: every element is its own set, parent[i] = -1'), line: 0 }));
          d.ops.forEach((op, oi) => {
            if (op.t === 'u') {
              const r1 = find(parent, op.a), r2 = find(parent, op.b);
              if (r1 === r2) {
                st.push(S({ hi: [op.a, op.b], roots: [r1], msg: T(`Union(${op.a}, ${op.b})：两者根相同（都在集合，根为 ${r1}）→ 已连通，跳过`, `Union(${op.a}, ${op.b}): same root ${r1} → already connected, skipped`), line: 2 }));
                return;
              }
              const s1 = -parent[r1], s2 = -parent[r2];
              st.push(S({
                hi: [op.a, op.b], roots: [r1, r2], phase: 'u',
                msg: T(`Union(${op.a}, ${op.b})：找到两个根 ${r1}（树高集合大小 ${s1}）和 ${r2}（大小 ${s2}）—— <b>小树并入大树</b>`, `Union(${op.a}, ${op.b}): roots ${r1} (size ${s1}) and ${r2} (size ${s2}) — <b>hang the smaller tree under the larger</b>`),
                line: 3
              }));
              if (s1 < s2) { parent[r2] += parent[r1]; parent[r1] = r2; st.push(S({ hi: [r1], roots: [r2], msg: T(`${r1} 的树更小 → 挂到 ${r2} 下，parent[${r1}] = ${r2}，集合大小变 ${s1 + s2}`, `Tree ${r1} is smaller → attach under ${r2}: parent[${r1}] = ${r2}, set size becomes ${s1 + s2}`), line: 4 })); }
              else { parent[r1] += parent[r2]; parent[r2] = r1; st.push(S({ hi: [r2], roots: [r1], msg: T(`${r2} 的树更小（或相等）→ 挂到 ${r1} 下，parent[${r2}] = ${r1}，集合大小变 ${s1 + s2}`, `Tree ${r2} is smaller (or equal) → attach under ${r1}: parent[${r2}] = ${r1}, set size becomes ${s1 + s2}`), line: 4 })); }
            } else {
              const chain = [];
              let x = op.a;
              while (parent[x] >= 0) { chain.push(x); x = parent[x]; }
              chain.push(x);
              st.push(S({ hi: chain.slice(), phase: 'f', msg: T(`Find(${op.a})：沿 parent 一路向上找根：${chain.join(' → ')}`, `Find(${op.a}): walk parent pointers to the root: ${chain.join(' → ')}`), line: 8 }));
              if (oi === d.ops.length - 1 && chain.length > 2) {
                st.push(S({ hi: chain.slice(), phase: 'c', msg: T(`<b>路径压缩</b>：把路径上所有结点直接挂到根 ${x} 下`, `<b>Path compression</b>: hang every node on the path directly under root ${x}`), line: 8 }));
                chain.slice(0, -1).forEach(y => { parent[y] = x; });
                st.push(S({ hi: chain.slice(), roots: [x], msg: T(`压缩完成 ✓ 之后这些结点查根都只需 1 步`, `Compressed ✓ — from now on each of these finds its root in 1 step`), line: 8 }));
              }
            }
          });
          st.push(S({ msg: T(`<span class="ok">要点：</span>不优化 Find 最坏 O(n)；「小并大」后树高 ≤ O(logn)；再加「路径压缩」近似 O(1)。Kruskal 中用 Find 判断两点是否已连通（会成环）`, `<span class="ok">Key points:</span> unoptimized Find is O(n) worst; union-by-size gives height ≤ O(logn); plus path compression ≈ O(1). Kruskal uses Find to test if two vertices are already connected (would form a cycle)`), line: 10 }));
          return st;
        },
        draw(ctx, st, env, d) {
          const cw = 40, x0 = (env.w - (d.n) * (cw + 4)) / 2, y0 = 30;
          label(ctx, T('parent 数组（负数 = 根，绝对值 = 集合大小）', 'parent array (negative = root; absolute value = set size)'), env.w / 2, 16, P.muted, 12);
          for (let i = 1; i <= d.n; i++) {
            const x = x0 + (i - 1) * (cw + 4);
            ctx.fillStyle = st.hi && st.hi.includes(i) ? 'rgba(255,209,102,.22)' : P.cell;
            rr(ctx, x, y0 + 14, cw, 30, 5); ctx.fill();
            ctx.strokeStyle = st.hi && st.hi.includes(i) ? P.hl : P.nodeBorder; ctx.stroke();
            label(ctx, String(st.parent[i]), x + cw / 2, y0 + 29, P.text, 13, 700);
            label(ctx, String(i), x + cw / 2, y0 + 58, P.muted, 11);
          }
          const kids = {}; const roots = [];
          for (let i = 1; i <= d.n; i++) {
            if (st.parent[i] < 0) roots.push(i);
            else (kids[st.parent[i]] = kids[st.parent[i]] || []).push(i);
          }
          const mkNode = (i) => ({ label: String(i), id: 'u' + i, key: i });
          const buildTree = (i) => { const nd = mkNode(i); (kids[i] || []).forEach((k, j) => { j === 0 ? nd.l = buildTree(k) : nd.r = buildTree(k); }); return nd; };
          const bw = env.w / Math.max(roots.length, 1);
          roots.forEach((r, ri) => {
            const t = buildTree(r);
            const cnt = (function c(x) { return x ? c(x.l) + c(x.r) + 1 : 0; })(t);
            layoutTree(t);
            ctx.save();
            ctx.translate(ri * bw, 110);
            drawTree(ctx, t, { w: bw, h: env.h - 150 }, {
              count: cnt, slots: cnt, R: 17, top: 6,
              hlSet: st.hi ? new Set(st.hi.map(x => 'u' + x)) : null
            });
            ctx.restore();
          });
          if (st.phase === 'c') label(ctx, T('↑ 路径压缩：链拉直，全部直接指向根', '↑ path compression: chain straightened, all pointing at the root'), env.w / 2, env.h - 24, P.warn, 12.5, 600);
          else if (st.phase === 'u') label(ctx, T('↑ Union：把一棵树的根挂到另一棵树的根下', '↑ Union: hang one tree’s root under the other’s root'), env.w / 2, env.h - 24, P.muted, 12.5);
        }
      });
      pl.setData(mk());
    }
  });

  function find(parent, x) { while (parent[x] >= 0) x = parent[x]; return x; }
})();
