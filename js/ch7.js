/* ============ 第7章 查找 Chapter 7 Searching ============ */
(function () {
  const P = DSV.palette;
  const T = DSV.t;
  const ch = DSV.addChapter('search', T('第7章 查找', 'Ch.7 Searching'), '🎯',
    T('顺序/折半/分块查找 → 树形查找（BST / AVL / 红黑树 / B树 B+树）→ 散列表（拉链法 / 开放定址法）。核心是各种结构下的 ASL（平均查找长度）计算。',
      'Sequential / binary / block searching → tree searching (BST / AVL / red-black / B-trees) → hash tables (chaining / open addressing). The core skill is computing ASL (average search length) for each structure.'));

  /* ---------- 折半查找 ---------- */
  DSV.addViz(ch, {
    slug: 'binarysearch', title: T('折半查找（二分查找）+ 判定树', 'Binary Search + Decision Tree'),
    desc: T('只适用于<b>有序的顺序表</b>。mid=(low+high)/2 向下取整：目标比 mid 小则 high=mid-1，大则 low=mid+1。判定树是平衡二叉树，失败结点共 n+1 个。',
      'Works only on a <b>sorted sequential table</b>. mid=(low+high)/2 rounded down: smaller → high=mid−1, larger → low=mid+1. The decision tree is balanced with n+1 failure nodes.'),
    complexity: '<span>' + T('时间 O(log₂n)', 'O(log₂n)') + '</span><span>ASL≈log₂(n+1)-1</span><span>' + T('判定树高度 h=⌈log₂(n+1)⌉', 'decision-tree height ⌈log₂(n+1)⌉') + '</span>',
    build() {
      const input = el('input', 'btn'); input.style.width = '200px'; input.placeholder = T('有序数组', 'sorted array');
      const tIn = el('input', 'btn'); tIn.style.width = '56px'; tIn.placeholder = T('目标', 'target');
      const mk = () => {
        let a = parseNums(input.value);
        if (a.length < 5 || a.length > 15) { a = [4, 9, 13, 21, 28, 34, 42, 51, 60, 72, 85]; input.value = a.join(' '); }
        else a.sort((x, y) => x - y);
        let t = parseInt(tIn.value);
        if (isNaN(t)) { t = a[rndInt(0, a.length - 1)]; tIn.value = t; }
        return { a, t };
      };
      const pl = new Player({
        host: this, w: 920, h: 420,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), input, tIn],
        initial: mk,
        code: [
          '<span style="color:#c586c0">int</span> Binary_Search(SSTable L, ElemType key){',
          '  <span style="color:#c586c0">int</span> low=0, high=L.TableLen-1, mid;',
          '  <span style="color:#c586c0">while</span>(low&lt;=high){',
          T('    mid = (low+high)/2;        <span style="color:#6a9955">// 向下取整</span>', '    mid = (low+high)/2;        <span style="color:#6a9955">// round down</span>'),
          '    <span style="color:#c586c0">if</span>(L.elem[mid]==key) <span style="color:#c586c0">return</span> mid;',
          T('    <span style="color:#c586c0">else if</span>(L.elem[mid] &gt; key) high = mid-1;  <span style="color:#6a9955">// 查左半</span>', '    <span style="color:#c586c0">else if</span>(L.elem[mid] &gt; key) high = mid-1;  <span style="color:#6a9955">// search left half</span>'),
          T('    <span style="color:#c586c0">else</span> low = mid+1;         <span style="color:#6a9955">// 查右半</span>', '    <span style="color:#c586c0">else</span> low = mid+1;         <span style="color:#6a9955">// search right half</span>'),
          '  }',
          T('  <span style="color:#c586c0">return</span> -1;   <span style="color:#6a9955">// 查找失败</span>', '  <span style="color:#c586c0">return</span> -1;   <span style="color:#6a9955">// failed</span>'),
          '}'
        ],
        gen(d) {
          const st = [], a = d.a, n = a.length;
          let low = 0, high = n - 1;
          const S = o => Object.assign({ a: a.slice(), low, high, mid: -1 }, o);
          st.push(S({ msg: T(`初始：low=0，high=${n - 1}，目标 key=${d.t}`, `Start: low=0, high=${n - 1}, target key=${d.t}`), line: 2 }));
          const mids = [];
          while (low <= high) {
            const mid = (low + high) >> 1;
            mids.push(mid);
            st.push(S({ mid, mids: mids.slice(), msg: T(`mid = (low+high)/2 = (${low}+${high})/2 = ${mid}，比较 a[${mid}]=${a[mid]} 与 key=${d.t}`, `mid = (low+high)/2 = (${low}+${high})/2 = ${mid}; compare a[${mid}]=${a[mid]} with key=${d.t}`), line: 4 }));
            if (a[mid] === d.t) {
              st.push(S({ mid, mids: mids.slice(), found: mid, msg: T(`<span class="ok">a[${mid}] == key → 查找成功！返回下标 ${mid}，共比较 ${mids.length} 次</span>`, `<span class="ok">a[${mid}] == key → found! return index ${mid} after ${mids.length} comparisons</span>`), line: 5, ok: true }));
              return st;
            } else if (a[mid] > d.t) {
              st.push(S({ mid, mids: mids.slice(), msg: T(`a[${mid}]=${a[mid]} > ${d.t} → 目标在左半边：high = mid-1 = ${mid - 1}`, `a[${mid}]=${a[mid]} > ${d.t} → target is on the left: high = mid−1 = ${mid - 1}`), line: 6 }));
              high = mid - 1;
            } else {
              st.push(S({ mid, mids: mids.slice(), msg: T(`a[${mid}]=${a[mid]} < ${d.t} → 目标在右半边：low = mid+1 = ${mid + 1}`, `a[${mid}]=${a[mid]} < ${d.t} → target is on the right: low = mid+1 = ${mid + 1}`), line: 7 }));
              low = mid + 1;
            }
          }
          st.push(S({ msg: T(`low &gt; high → <span class="bad">查找失败，返回 -1</span>（失败结点，共比较 ${mids.length} 次）`, `low > high → <span class="bad">failed, return −1</span> (failure node, ${mids.length} comparisons)`), line: 9, fail: true }));
          return st;
        },
        draw(ctx, st, env, d) {
          const n = d.a.length;
          const cw = Math.min(52, (env.w - 80) / n - 4), x0 = (env.w - (cw + 4) * n) / 2, y0 = 90;
          label(ctx, T(`目标 key = ${d.t}`, `target key = ${d.t}`), env.w / 2, 30, P.hl, 16, 700);
          d.a.forEach((v, i) => {
            const x = x0 + i * (cw + 4);
            let fill = P.cell, stroke = P.nodeBorder, tc = P.text;
            if (st.found === i) { fill = 'rgba(62,207,142,.3)'; stroke = P.ok; }
            if (st.mids && st.mids.includes(i)) { fill = 'rgba(157,123,255,.2)'; stroke = P.accent2; }
            if (st.low <= i && i <= st.high && !(st.low > st.high)) { stroke = P.accent; }
            ctx.fillStyle = fill; rr(ctx, x, y0, cw, 40, 6); ctx.fill();
            ctx.strokeStyle = stroke; ctx.lineWidth = st.low <= i && i <= st.high ? 2 : 1; ctx.stroke();
            label(ctx, String(v), x + cw / 2, y0 + 20, tc, 14, 700);
            label(ctx, String(i), x + cw / 2, y0 + 52, P.muted, 10.5);
          });
          const X = i => x0 + i * (cw + 4) + cw / 2;
          if (st.low <= st.high) {
            if (st.mid >= 0) tag(ctx, 'mid ↓', X(st.mid), y0 - 14, P.hl, 12);
            tag(ctx, 'low ↓', X(st.low), y0 + 74, P.ok, 12);
            tag(ctx, 'high ↓', X(st.high), y0 + 74, P.warn, 12);
          } else {
            tag(ctx, T('low > high，区间为空 → 失败', 'low > high — empty range → failed'), env.w / 2, y0 + 80, P.bad, 13);
          }
          if (st.mids && st.mids.length) {
            const ty = 300;
            label(ctx, T('本次查找走过的判定树路径（根→叶）：', 'Decision-tree path walked this time (root → leaf):'), env.w / 2, ty - 24, P.muted, 12);
            let px = env.w / 2 - (st.mids.length - 1) * 45;
            st.mids.forEach((m, i) => {
              ctx.beginPath(); ctx.arc(px, ty, 19, 0, 7);
              ctx.fillStyle = i === st.mids.length - 1 ? (st.ok ? 'rgba(62,207,142,.3)' : 'rgba(255,93,115,.25)') : 'rgba(91,140,255,.18)';
              ctx.fill(); ctx.strokeStyle = i === st.mids.length - 1 ? (st.ok ? P.ok : P.bad) : P.accent; ctx.lineWidth = 2; ctx.stroke();
              label(ctx, `${m}(${d.a[m]})`, px, ty, P.text, 11, 700);
              if (i < st.mids.length - 1) arrow(ctx, px + 19, ty, px + 45 - 19 - 8, ty, P.nodeBorder, 1.4);
              px += 45;
            });
          }
          label(ctx, T('判定树：任一结点左右子树高度差 ≤ 1；失败结点 n+1 个，ASL失败 = Σ(到各失败结点层数)/(n+1)', 'Decision tree: balance ≤ 1 everywhere; n+1 failure nodes; ASL(fail) = Σ(depths)/(n+1)'), env.w / 2, 380, P.muted, 12);
        }
      });
      pl.setData(mk());
    }
  });

  /* ---------- BST ---------- */
  DSV.addViz(ch, {
    slug: 'bst', title: T('二叉排序树 BST · 查找 / 插入 / 删除', 'Binary Search Tree · Search / Insert / Delete'),
    desc: T('左子树所有结点 &lt; 根 &lt; 右子树所有结点（中序遍历得到<b>递增</b>序列）。插入=查找失败的位置挂上新结点。删除三种情况：叶子直接删；只有一棵子树则接上；<b>双子树用中序前驱（或后继）替代再删前驱</b>。',
      'Every node in the left subtree < root < every node in the right subtree (inorder gives an <b>ascending</b> sequence). Insert = attach at the failed search spot. Delete: leaf → remove; one child → splice up; <b>two children → replace with the inorder predecessor (or successor), then delete that</b>.'),
    complexity: '<span>' + T('查找/插入/删除 O(h)', 'Search/insert/delete O(h)') + '</span><span>' + T('最好 O(log₂n)（平衡）', 'best O(log₂n) (balanced)') + '</span><b>' + T('最坏 O(n)（有序插入成斜链）', 'worst O(n) (sorted inserts make a skew)') + '</b>',
    build() {
      const input = el('input', 'btn'); input.style.width = '190px'; input.placeholder = T('插入序列', 'insert sequence');
      const delIn = el('input', 'btn'); delIn.style.width = '64px'; delIn.placeholder = T('删值', 'delete');
      let baseKeys = [];
      const mkIns = () => {
        let a = parseNums(input.value);
        if (a.length < 3 || a.length > 10) { a = [50, 30, 70, 20, 40, 60, 80, 35]; input.value = a.join(' '); }
        baseKeys = a;
        return { seq: a, del: null };
      };
      const pl = new Player({
        host: this, w: 920, h: 440,
        controls: [
          btn(T('插入演示', 'Insert demo'), () => pl.setData(mkIns()), 'primary'),
          input,
          btn(T('删除演示', 'Delete demo'), () => {
            let a = parseNums(input.value);
            if (a.length < 3) { a = [50, 30, 70, 20, 40, 60, 80, 35]; input.value = a.join(' '); }
            let d = parseInt(delIn.value);
            if (!a.includes(d)) { d = a[3] || a[1]; delIn.value = d; }
            pl.setData({ seq: a, del: d });
          }),
          delIn
        ],
        initial: mkIns,
        code: [
          '<span style="color:#c586c0">BSTNode</span>* BST_Search(BiTree T, ElemType key){',
          '  <span style="color:#c586c0">while</span>(T != NULL &amp;&amp; key != T-&gt;data)',
          '    T = key &lt; T-&gt;data ? T-&gt;lchild : T-&gt;rchild;',
          '  <span style="color:#c586c0">return</span> T;',
          '}',
          T('<span style="color:#6a9955">// 插入：查找失败处挂新结点（新插入的都是叶子）</span>', '<span style="color:#6a9955">// insert: attach at the failed search spot (new nodes are leaves)</span>'),
          T('<span style="color:#6a9955">// 删除：双子树时用「中序前驱/后继」替代，再删那个前驱/后继</span>', '<span style="color:#6a9955">// delete: two children → replace with inorder predecessor/successor</span>')
        ],
        gen(d) {
          const st = [];
          let idc = 0;
          const root = { key: d.seq[0], id: 'b' + (idc++) };
          st.push({ tree: clone(root), hi: root.id, msg: T(`插入 ${d.seq[0]}：作为根结点`, `Insert ${d.seq[0]}: becomes the root`), line: 5 });
          for (let i = 1; i < d.seq.length; i++) {
            const k = d.seq[i];
            let cur = root, parent = null, dir = '';
            const path = [root.id];
            while (cur) {
              parent = cur;
              if (k === cur.key) break;
              dir = k < cur.key ? 'l' : 'r';
              cur = cur[dir];
              if (cur) path.push(cur.id);
            }
            st.push({ tree: clone(root), path: path.slice(), hi: (cur ? cur.id : parent.id), msg: T(`插入 ${k}：从根出发，${k} ${cur ? '=' : (k < root.key ? '小于' : '大于')}… 走到 ${cur ? '发现已存在' : '空指针处'}`, `Insert ${k}: walk from the root (${k} ${cur ? '=' : (k < root.key ? '<' : '>')} …) until ${cur ? 'already exists' : 'a null pointer'}`), line: 1 });
            if (!cur) {
              const nn = { key: k, id: 'b' + (idc++) };
              parent[dir] = nn;
              st.push({ tree: clone(root), hi: nn.id, path: path.slice(), msg: T(`${k} <b>${dir === 'l' ? '<' : '>'}</b> ${parent.key} → 挂到 ${parent.key} 的${dir === 'l' ? '左' : '右'}孩子（新结点必为叶子）`, `${k} <b>${dir === 'l' ? '<' : '>'}</b> ${parent.key} → attach as ${parent.key}’s ${dir === 'l' ? 'left' : 'right'} child (new nodes are leaves)`), line: 5 });
            }
          }
          if (d.del != null) {
            let cur = root, par = null;
            const path = [root.id];
            while (cur && cur.key !== d.del) {
              par = cur; cur = d.del < cur.key ? cur.l : cur.r;
              if (cur) path.push(cur.id);
            }
            if (!cur) { st.push({ tree: clone(root), msg: T(`<span class="bad">树中不存在 ${d.del}</span>`, `<span class="bad">${d.del} is not in the tree</span>`), line: 6 }); return st; }
            const kids = (cur.l ? 1 : 0) + (cur.r ? 1 : 0);
            st.push({ tree: clone(root), path: path.slice(), hi: cur.id, msg: T(`删除 ${d.del}：先查找定位。它有 ${kids} 棵子树${kids === 2 ? ' → <b>双子树情况</b>' : ''}`, `Delete ${d.del}: locate it first. It has ${kids} subtree(s)${kids === 2 ? ' → <b>two-children case</b>' : ''}`), line: 6 });
            if (kids === 0) {
              if (par) { if (par.l === cur) par.l = null; else par.r = null; }
              st.push({ tree: clone(root), msg: T(`① 叶子结点：直接删除（置空父结点对应指针）✓`, `① Leaf: remove directly (null out the parent’s pointer) ✓`), line: 6 });
            } else if (kids === 1) {
              const c = cur.l || cur.r;
              if (par) { if (par.l === cur) par.l = c; else par.r = c; }
              else { root.key = c.key; root.l = c.l; root.r = c.r; }
              st.push({ tree: clone(root), msg: T(`② 只有一棵子树：让子树直接顶替它的位置（接上爸爸）✓`, `② One subtree: splice the child straight into its place ✓`), line: 6 });
            } else {
              let pre = cur.l, prePar = cur;
              const chain = [pre.id];
              while (pre.r) { prePar = pre; pre = pre.r; chain.push(pre.id); }
              st.push({ tree: clone(root), hi: pre.id, path: chain.slice(), msg: T(`③ 双子树：找<b>中序前驱</b>（左子树最右下的结点）= ${pre.key}，用它的值替代被删结点`, `③ Two children: find the <b>inorder predecessor</b> (rightmost in the left subtree) = ${pre.key}; copy its value over the victim`), line: 6 });
              cur.key = pre.key;
              if (prePar.l === pre) prePar.l = pre.l; else prePar.r = pre.l;
              st.push({ tree: clone(root), msg: T(`把前驱 ${pre.key} 抄到被删位置后，原前驱位置（至多只有左子树）按情况①/② 删除 ✓`, `After copying ${pre.key} over, delete the predecessor spot (at most a left child) per case ①/② ✓`), line: 6 });
            }
            st.push({ tree: clone(root), msg: T(`<span class="ok">删除完成。</span>中序遍历仍递增：${(function io(n) { return n ? io(n.l) + ' ' + n.key + io(n.r) : ''; })(root).trim()}`, `<span class="ok">Deleted.</span> Inorder still ascending: ${(function io(n) { return n ? io(n.l) + ' ' + n.key + io(n.r) : ''; })(root).trim()}`), line: 6 });
          } else {
            st.push({ tree: clone(root), msg: T(`<span class="ok">建树完成。</span>中序遍历 = ${((function io(n) { return n ? io(n.l) + ' ' + n.key + io(n.r) : ''; })(root)).trim()}（递增有序 ✓）`, `<span class="ok">Built.</span> Inorder = ${((function io(n) { return n ? io(n.l) + ' ' + n.key + io(n.r) : ''; })(root)).trim()} (ascending ✓)`), line: 6 });
          }
          return st;
        },
        draw(ctx, st, env) {
          if (!st.tree) return;
          const t = clone(st.tree); layoutTree(t);
          drawTree(ctx, t, env, {
            count: 10, slots: Math.max(10, countNodes(st.tree)), R: 19, top: 34,
            current: st.hi, pathSet: st.path ? new Set(st.path) : null
          });
          label(ctx, T('黄色 = 当前比较/操作的结点 · 蓝色 = 查找路径 · 中序遍历可验证 BST 性质', 'yellow = node being compared/operated · blue = search path · verify with inorder'), env.w / 2, 18, P.muted, 12);
        }
      });
      pl.setData(mkIns());
      function countNodes(n) { return n ? 1 + countNodes(n.l) + countNodes(n.r) : 0; }
    }
  });

  /* ---------- AVL ---------- */
  DSV.addViz(ch, {
    slug: 'avl', title: T('平衡二叉树 AVL · 插入与四种旋转', 'AVL Trees · Insertion & the Four Rotations'),
    desc: T('平衡因子 BF = 左子树高 − 右子树高，AVL 要求 |BF| ≤ 1。插入后从新结点向上找<b>最小不平衡子树 A</b>：LL→右单旋、RR→左单旋、LR→先左后右、RL→先右后左。旋转后恢复二叉排序树性质且平衡。',
      'Balance factor BF = left height − right height; AVL demands |BF| ≤ 1. After inserting, walk up to the <b>smallest unbalanced subtree A</b>: LL→right spin, RR→left spin, LR→left then right, RL→right then left. Rotation restores BST order and balance.'),
    complexity: '<span>' + T('查找/插入/删除 O(log₂n)', 'Search/insert/delete O(log₂n)') + '</span><span>' + T('最少结点数 nₕ = nₕ₋₁+nₕ₋₂+1', 'min nodes nₕ = nₕ₋₁+nₕ₋₂+1') + '</span>',
    build() {
      const input = el('input', 'btn'); input.style.width = '200px'; input.placeholder = T('插入序列', 'insert sequence');
      const mk = () => {
        let a = parseNums(input.value);
        if (a.length < 4 || a.length > 11) { a = [50, 30, 70, 10, 40, 5]; input.value = a.join(' '); }
        return { seq: a };
      };
      const pl = new Player({
        host: this, w: 920, h: 460,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), input,
          btn(T('触发LL：50 30 70 10 5', 'Trigger LL: 50 30 70 10 5'), () => { input.value = '50 30 70 10 5'; pl.setData(mk()); }),
          btn(T('触发LR：50 30 70 10 40 35', 'Trigger LR: 50 30 70 10 40 35'), () => { input.value = '50 30 70 10 40 35'; pl.setData(mk()); })],
        initial: mk,
        code: [
          T('<span style="color:#6a9955">// 插入后检查平衡因子，失衡类型（A=最小不平衡子树根）：</span>', '<span style="color:#6a9955">// imbalance types (A = smallest unbalanced subtree root):</span>'),
          T('<span style="color:#6a9955">// LL：A 的左孩子的左边 → 右单旋</span>', '<span style="color:#6a9955">// LL: left child’s left → right spin</span>'),
          T('<span style="color:#6a9955">// RR：A 的右孩子的右边 → 左单旋</span>', '<span style="color:#6a9955">// RR: right child’s right → left spin</span>'),
          T('<span style="color:#6a9955">// LR：A 的左孩子的右边 → 先左旋后右旋</span>', '<span style="color:#6a9955">// LR: left child’s right → left spin, then right</span>'),
          T('<span style="color:#6a9955">// RL：A 的右孩子的左边 → 先右旋后左旋</span>', '<span style="color:#6a9955">// RL: right child’s left → right spin, then left</span>'),
          T('f = A 的父结点;  p = 新结点插入方向的孩子;  gf = 更上层;', 'f = A’s parent;  p = child on the insert side;  gf = one level up;'),
          T('右旋: p=A-&gt;lchild; A-&gt;lchild=p-&gt;rchild; p-&gt;rchild=A; f-&gt;? = p;', 'right spin: p=A-&gt;lchild; A-&gt;lchild=p-&gt;rchild; p-&gt;rchild=A; f-&gt;? = p;')
        ],
        gen(d) {
          const st = [];
          let idc = 0;
          let root = { key: d.seq[0], id: 'a' + (idc++), h: 1 };
          st.push({ tree: clone(root), hi: root.id, msg: T(`插入 ${d.seq[0]} → 根结点（BF=0）`, `Insert ${d.seq[0]} → root (BF=0)`), line: 0 });
          for (let i = 1; i < d.seq.length; i++) {
            const k = d.seq[i];
            const path = [];
            (function ins(n, parent, dir) {
              if (!n) {
                const nn = { key: k, id: 'a' + (idc++), h: 1 };
                parent[dir] = nn;
                return nn;
              }
              path.push(n.id);
              const child = k < n.key ? 'l' : 'r';
              ins(n[child], n, child);
              n.h = 1 + Math.max(hgt(n.l), hgt(n.r));
              return null;
            })(root, null, null);
            st.push({ tree: clone(root), path: path.slice(), hi: 'x', msg: T(`插入 <b>${k}</b>：先按 BST 规则找到插入位置并挂上`, `Insert <b>${k}</b>: find the BST spot and attach it`), line: 5 });
            const bal = (n) => hgt(n.l) - hgt(n.r);
            let A = null, Ap = null, Adir = '';
            (function check(n, p, dir) {
              if (!n) return;
              check(n.l, n, 'l'); check(n.r, n, 'r');
              if (!A && Math.abs(bal(n)) > 1) { A = n; Ap = p; Adir = dir; }
            })(root, null, null);
            if (!A) {
              st.push({ tree: clone(root), hi: root.id, msg: T(`逐层检查平衡因子：全部 |BF| ≤ 1，<span class="ok">无需旋转</span>`, `Check balance factors up the path: all |BF| ≤ 1 — <span class="ok">no rotation needed</span>`), line: 0 });
            } else {
              const y = bal(A) > 0 ? A.l : A.r;
              const yy = hgt(y.l) >= hgt(y.r) ? y.l : y.r;
              const side = bal(A) > 0 ? 'L' : 'R';
              const dir2 = (k < y.key) ? 'L' : 'R';
              const type = side + dir2;
              const typeMap = { LL: T('右单旋', 'right spin'), RR: T('左单旋', 'left spin'), LR: T('先左后右双旋', 'left-then-right double'), RL: T('先右后左双旋', 'right-then-left double') };
              st.push({
                tree: clone(root), hi: A.id, path: path.slice(), markA: A.id, markY: y.id, markX: yy ? yy.id : null,
                msg: T(`失衡！最小不平衡子树根 <b>A=${A.key}</b>（BF=${bal(A)}），新结点在 A 的${side === 'L' ? '左' : '右'}孩子的${dir2 === 'L' ? '左' : '右'}边 → <b>${type} 型，${typeMap[type]}</b>`, `Imbalance! Smallest unbalanced subtree root <b>A=${A.key}</b> (BF=${bal(A)}); the new node sits in A’s ${side === 'L' ? 'left' : 'right'} child’s ${dir2 === 'L' ? 'left' : 'right'} → <b>${type} type, ${typeMap[type]}</b>`),
                line: type === 'LL' ? 1 : type === 'RR' ? 2 : type === 'LR' ? 3 : 4
              });
              const rotated = rotateSubtree(A, type);
              if (!Ap) { root = rotated; }
              else { if (Adir === 'l') Ap.l = rotated; else Ap.r = rotated; reh(Ap); }
              rehAll(root);
              st.push({
                tree: clone(root), hi: rotated.id, justRot: true,
                msg: T(`<span class="ok">${typeMap[type]}完成！</span>${rotated.key} 成为该子树新根，左右子树高度差回到 0，且 BST 性质保持（中序仍递增）`, `<span class="ok">${typeMap[type]} done!</span> ${rotated.key} is the new subtree root; heights match again and BST order is preserved (inorder still ascending)`),
                line: 6
              });
            }
          }
          st.push({ tree: clone(root), hi: root.id, msg: T(`<span class="ok">全部插入完成，整棵树平衡。</span>对比 BST：同样序列若按有序插入会退化成 O(n) 斜链`, `<span class="ok">All inserted — the tree is balanced.</span> Compare with BST: the same values inserted in sorted order degrade to an O(n) skew`), line: 0 });
          return st;
          function hgt(n) { return n ? n.h || 1 : 0; }
          function reh(n) { if (n) { n.h = 1 + Math.max(hgt(n.l), hgt(n.r)); reh(n.l); reh(n.r); } }
          function rehAll(n) { reh(n); }
          function rotateSubtree(A, type) {
            if (type === 'LL') {
              const p = A.l;
              A.l = p.r; p.r = A;
              reh(A); reh(p);
              return p;
            }
            if (type === 'RR') {
              const p = A.r;
              A.r = p.l; p.l = A;
              reh(A); reh(p);
              return p;
            }
            if (type === 'LR') {
              const p = A.l, q = p.r;
              p.r = q.l; A.l = q.r; q.l = p; q.r = A;
              reh(p); reh(A); reh(q);
              return q;
            }
            const p = A.r, q = p.l;
            p.l = q.r; A.r = q.l; q.r = p; q.l = A;
            reh(p); reh(A); reh(q);
            return q;
          }
        },
        draw(ctx, st, env) {
          if (!st.tree) return;
          const t = clone(st.tree); layoutTree(t);
          const colors = {};
          if (st.markA) colors[st.markA] = { fill: 'rgba(255,93,115,.35)', stroke: P.bad };
          if (st.markY) colors[st.markY] = { fill: 'rgba(255,180,84,.3)', stroke: P.warn };
          if (st.markX) colors[st.markX] = { fill: 'rgba(255,209,102,.25)', stroke: P.hl };
          drawTree(ctx, t, env, {
            count: 8, slots: 10, R: 19, top: 40,
            current: st.hi, pathSet: st.path ? new Set(st.path) : null,
            colorOf: n => colors[n.id]
          });
          if (st.markA) {
            label(ctx, T('红 = 失衡根 A · 橙 = 孩子 y · 黄 = 孙子 x（新结点方向）', 'red = unbalanced root A · orange = child y · yellow = grandchild x (toward the new node)'), env.w / 2, 18, P.muted, 12);
          } else if (st.justRot) {
            label(ctx, T('旋转后：A 的中序序列不变（BST性质保持），高度恢复平衡', 'After rotation: A’s inorder sequence is unchanged (BST holds) and height is rebalanced'), env.w / 2, 18, P.ok, 12.5, 600);
          } else {
            label(ctx, T('插入后逐层回溯检查平衡因子（每个结点标 |BF|≤1）', 'After insertion, check balance factors up the path (each node keeps |BF| ≤ 1)'), env.w / 2, 18, P.muted, 12);
          }
        }
      });
      pl.setData(mk());
    }
  });

  /* ---------- 红黑树 ---------- */
  DSV.addViz(ch, {
    slug: 'rbt', title: T('红黑树 RBT · 插入（染色与旋转）', 'Red-Black Tree · Insertion (recolor & rotate)'),
    desc: T('五条性质：<b>左根右、根叶黑、不红红、可黑平衡（黑高相同）</b>。插入的新结点先染<b>红</b>（最少破坏性质）；若父红：叔红→变色向上传，叔黑→旋转+变色（同 AVL 四型）。红黑树牺牲少量平衡换取删除更便宜。',
      'Five properties: <b>left-root-right order, black root & leaves, no red-red, equal black heights</b>. A new node is dyed <b>red</b> first (breaks the fewest rules); with a red parent: red uncle → recolor upward, black uncle → rotate + recolor (same four cases as AVL). RB trades a little balance for cheaper deletes.'),
    complexity: '<span>' + T('查找/插入/删除 O(log₂n)', 'Search/insert/delete O(log₂n)') + '</span><span>' + T('高度 ≤ 2log₂(n+1)', 'height ≤ 2log₂(n+1)') + '</span>',
    build() {
      const input = el('input', 'btn'); input.style.width = '200px'; input.placeholder = T('插入序列', 'insert sequence');
      const mk = () => {
        let a = parseNums(input.value);
        if (a.length < 4 || a.length > 11) { a = [20, 10, 30, 5, 15, 25, 35, 1]; input.value = a.join(' '); }
        return { seq: a };
      };
      const pl = new Player({
        host: this, w: 920, h: 470,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), input,
          btn(T('触发叔红变色：20 10 30 5 15 1', 'Trigger red-uncle: 20 10 30 5 15 1'), () => { input.value = '20 10 30 5 15 1'; pl.setData(mk()); })],
        initial: mk,
        code: [
          T('<span style="color:#6a9955">// 性质：①结点红或黑 ②根黑 ③叶(nil)黑 ④红结点孩子必黑 ⑤黑高相等</span>', '<span style="color:#6a9955">// properties: red/black nodes; black root & nil leaves; no red-red; equal black heights</span>'),
          T('新结点先查 BST 位置，<b>染红</b>插入;', 'find the BST spot; insert the new node <b>red</b>;'),
          T('<span style="color:#c586c0">while</span>(父结点为红){', '<span style="color:#c586c0">while</span>(parent is red){'),
          T('  <span style="color:#c586c0">if</span>(叔叔为红) { 父、叔染黑，祖父染红，向上继续查; }', '  <span style="color:#c586c0">if</span>(uncle is red) { dye parent & uncle black, grandparent red, go up; }'),
          T('  <span style="color:#c586c0">else</span> { LL/RR: 旋转+换色（父黑祖父红）;', '  <span style="color:#c586c0">else</span> { LL/RR: rotate + swap colors (parent black, grandparent red);'),
          T('          LR/RL: 先小旋转成 LL/RR 再旋转+换色; break; }', '          LR/RL: small rotation into LL/RR, then rotate + swap colors; break; }'),
          '}',
          T('根结点染黑;', 'dye the root black;')
        ],
        gen(d) {
          const st = [];
          let idc = 0;
          let root = null;
          const cloneTree = n => n ? { key: n.key, id: n.id, color: n.color, l: cloneTree(n.l), r: cloneTree(n.r) } : null;
          const snap = (msg, line, o) => {
            st.push(Object.assign({ tree: cloneTree(root), msg, line }, o));
          };
          function insert(k) {
            const nn = { key: k, id: 'r' + (idc++), color: 'R', l: null, r: null, p: null };
            if (!root) { root = nn; nn.color = 'B'; snap(T(`插入 ${k} → 根结点必须染<b>黑</b>`, `Insert ${k} → the root must be dyed <b>black</b>`), 1); return; }
            let cur = root, par = null;
            while (cur) { par = cur; cur = k < cur.key ? cur.l : cur.r; }
            nn.p = par;
            if (k < par.key) par.l = nn; else par.r = nn;
            snap(T(`插入 ${k}：按 BST 位置挂上，<b>先染红</b>（染红最多破坏「不红红」），检查父结点`, `Insert ${k}: attach at the BST spot, <b>dye it red</b> first (breaks at most the no-red-red rule), then inspect the parent`), 2, { hi: nn.id });
            fixup(nn);
          }
          function fixup(x) {
            while (x.p && x.p.color === 'R') {
              const p = x.p, g = p.p;
              const pIsLeft = g.l === p;
              const uncle = pIsLeft ? g.r : g.l;
              if (uncle && uncle.color === 'R') {
                snap(T(`${x.key} 的父 ${p.key} 与叔 ${uncle.key} 都红 → <b>叔红型</b>：父叔染黑、祖父染红，问题向上传`, `${x.key}: parent ${p.key} and uncle ${uncle.key} both red → <b>red uncle</b>: dye parent & uncle black, grandparent red, push the problem up`), 3, { hi: x.id, hlSet: [p.id, uncle.id, g.id] });
                p.color = 'B'; uncle.color = 'B'; g.color = 'R';
                snap(T(`变色后：以祖父 ${g.key} 为新结点继续向上检查`, `Recolored: continue upward with grandparent ${g.key} as the new suspect`), 3, { hi: g.id });
                x = g;
              } else {
                const type = (pIsLeft ? 'L' : 'R') + (x === p.l ? 'L' : 'R');
                const names = { LL: T('LL型→右单旋', 'LL → right spin'), RR: T('RR型→左单旋', 'RR → left spin'), LR: T('LR型→先左旋变LL，再右单旋', 'LR → left spin into LL, then right spin'), RL: T('RL型→先右旋变RR，再左单旋', 'RL → right spin into RR, then left spin') };
                snap(T(`叔叔为黑（或空）→ <b>${names[type]}</b>（旋转+换色：父黑、祖父红）`, `Uncle black (or null) → <b>${names[type]}</b> (rotate + recolor: parent black, grandparent red)`), 4, { hi: x.id, hlSet: [p.id, g.id] });
                rbRotateFix(root, x, p, g, type);
                snap(T(`<span class="ok">旋转+换色完成</span>：子树新根染黑，红黑性质恢复，插入结束`, `<span class="ok">Rotation + recolor done</span>: the new subtree root is black, RB properties restored — insert finished`), 4, { hi: pIsLeft ? (type === 'LR' ? x.id : p.id) : (type === 'RL' ? x.id : p.id) });
                return;
              }
            }
            if (root.color === 'R') { root.color = 'B'; snap(T(`最后：根结点染黑`, `Finally: dye the root black`), 7, { hi: root.id }); }
          }
          d.seq.forEach(k => insert(k));
          snap(T(`<span class="ok">插入完成！</span>验证：根黑 ✓ 无红红 ✓ 每条路径黑高相同 ✓。高度 ≤ 2log₂(n+1)`, `<span class="ok">Insertions complete!</span> Check: black root ✓ no red-red ✓ equal black heights ✓. Height ≤ 2log₂(n+1)`), 0, { done: true });
          return st;
          function rbRotateFix(root, x, p, g, type) {
            const attach = (subRoot) => {
              if (!g.p) root = subRoot;
              else if (g.p.l === g) g.p.l = subRoot; else g.p.r = subRoot;
              subRoot.p = g.p;
            };
            if (type === 'LL') {
              attach(p);
              g.l = p.r; if (p.r) p.r.p = g;
              p.r = g; g.p = p;
              p.color = 'B'; g.color = 'R';
              return p;
            }
            if (type === 'RR') {
              attach(p);
              g.r = p.l; if (p.l) p.l.p = g;
              p.l = g; g.p = p;
              p.color = 'B'; g.color = 'R';
              return p;
            }
            if (type === 'LR') {
              const q = x;
              g.l = q;
              p.r = q.l; if (q.l) q.l.p = p;
              q.l = p; p.p = q;
              return rbRotateFix(root, p, q, g, 'LL');
            }
            const q = x;
            g.r = q;
            p.l = q.r; if (q.r) q.r.p = p;
            q.r = p; p.p = q;
            return rbRotateFix(root, p, q, g, 'RR');
          }
        },
        draw(ctx, st, env) {
          if (!st.tree) return;
          const t = clone(st.tree); layoutTree(t);
          drawTree(ctx, t, env, {
            count: 9, slots: 12, R: 19, top: 44,
            current: st.hi,
            hlSet: st.hlSet ? new Set(st.hlSet) : null,
            colorOf: n => n.color === 'R'
              ? { fill: 'rgba(255,93,115,.85)', stroke: '#ff8a99', text: '#fff' }
              : { fill: '#151b2c', stroke: '#5a6a95', text: '#dfe6ff' }
          });
          label(ctx, T('红结点 / 黑结点 · 黄 = 新插入或当前处理 · 橙 = 父/叔/祖父', 'red / black nodes · yellow = newly inserted or current · orange = parent/uncle/grandparent'), env.w / 2, 20, P.muted, 12);
          label(ctx, T('黑高 bh：从根到叶任一路径黑结点数相同 ⇒ n ≥ 2^bh − 1 ⇒ 高度 ≤ 2log₂(n+1)', 'Black height bh: every root-to-leaf path has the same black count ⇒ n ≥ 2^bh − 1 ⇒ height ≤ 2log₂(n+1)'), env.w / 2, env.h - 20, P.muted, 12);
        }
      });
      pl.setData(mk());
    }
  });

  /* ---------- B树 ---------- */
  DSV.addViz(ch, {
    slug: 'btree', title: T('B树 · 插入与结点分裂（以 3 阶为例）', 'B-Tree · Insertion & Node Splits (order 3 example)'),
    desc: T('m 阶 B树：根至少 2 棵子树；非根非叶至少 ⌈m/2⌉ 棵子树；<b>所有失败结点（叶子）在同一层</b>。插入必落在<b>最底层终端结点</b>；关键字超上限 ⌈m/2⌉-1~m-1 时从中间<b>分裂</b>，中点升到父结点，可能连续分裂至根（树高+1）。',
      'An m-order B-tree: the root has ≥ 2 subtrees; non-root internals have ≥ ⌈m/2⌉ subtrees; <b>all failure (leaf) nodes sit on the same level</b>. Inserts always land in a <b>lowest-level terminal node</b>; when keys exceed m−1 the node <b>splits</b> at the middle, the median rises to the parent, possibly cascading to the root (height +1).'),
    complexity: '<span>' + T('查找/插入/删除 O(log n)（磁盘I/O为 h 次）', 'Search/insert/delete O(log n) (h disk I/Os)') + '</span><span>' + T('n个关键字的m阶B树 h ≤ log⌈m/2⌉((n+1)/2)+1', 'n keys in an m-order B-tree: h ≤ log⌈m/2⌉((n+1)/2)+1') + '</span>',
    build() {
      const input = el('input', 'btn'); input.style.width = '190px'; input.placeholder = T('插入序列', 'insert sequence');
      const mk = () => {
        let a = parseNums(input.value);
        if (a.length < 4 || a.length > 12) { a = [5, 8, 1, 7, 3, 6, 9, 2]; input.value = a.join(' '); }
        return { seq: a.slice(0, 12), m: 3 };
      };
      const pl = new Player({
        host: this, w: 920, h: 470,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), input],
        initial: mk,
        code: [
          T('<span style="color:#6a9955">// 3阶B树：每结点关键字数 1~2，子树 2~3 棵</span>', '<span style="color:#6a9955">// order-3 B-tree: 1~2 keys per node, 2~3 subtrees</span>'),
          T('① 用「查找」定位到最底层终端结点并插入;', '① search down to the lowest terminal node and insert;'),
          T('② 若关键字数 > m-1 = 2 → <b>分裂</b>：', '② if key count > m-1 = 2 → <b>split</b>:'),
          T('   取中间位置 ⌈m/2⌉ = 2 的关键字，', '   take the middle key (⌈m/2⌉ = 2nd),'),
          T('   左半留本结点，右半建新结点，', '   left half stays, right half becomes a new node,'),
          T('   中间关键字插入父结点;', '   the middle key rises into the parent;'),
          T('③ 父结点也可能溢出 → 继续分裂（可传到根）', '③ the parent may overflow too → keep splitting (up to the root)'),
          T('<span style="color:#6a9955">// 根分裂 ⇒ 树高 +1（B树长高的唯一方式）</span>', '<span style="color:#6a9955">// root split ⇒ height +1 (the only way a B-tree grows)</span>')
        ],
        gen(d) {
          const st = [];
          let root = { keys: [], kids: [], leaf: true };
          const snap = (msg, line, o) => st.push(Object.assign({ tree: clone(root), msg, line }, o));
          snap(T('空 B树（3阶）', 'Empty B-tree (order 3)'), 0);
          d.seq.forEach(k => {
            let cur = root, path = [root];
            while (!cur.leaf) {
              let i = 0;
              while (i < cur.keys.length && k > cur.keys[i]) i++;
              cur = cur.kids[i];
              path.push(cur);
            }
            snap(T(`插入 ${k}：查找定位到最底层终端结点 ${cur.keys.length ? '[' + cur.keys.join(',') + ']' : '（空根）'}`, `Insert ${k}: search down to the lowest terminal node ${cur.keys.length ? '[' + cur.keys.join(',') + ']' : '(empty root)'}`), 1, { hiPath: path.map(p => p.keys.join(',')), inserting: k });
            let i = 0;
            while (i < cur.keys.length && k > cur.keys[i]) i++;
            cur.keys.splice(i, 0, k);
            cur.keys.sort((a, b) => a - b);
            snap(T(`放入后结点 = [${cur.keys.join(',')}]`, `After placing: node = [${cur.keys.join(',')}]`), 1, { hiNode: cur.keys.join(','), inserting: k });
            let node = cur;
            while (node.keys.length > d.m - 1) {
              const mid = Math.floor(node.keys.length / 2);
              const up = node.keys[mid];
              snap(T(`上溢！[${node.keys.join(',')}] 关键字数 > 2 → 从中间 ⌈3/2⌉=2 处分裂，<b>${up}</b> 升入父结点`, `Overflow! [${node.keys.join(',')}] has > 2 keys → split at the middle (⌈3/2⌉=2nd); <b>${up}</b> rises to the parent`), 2, { hiNode: node.keys.join(','), inserting: k });
              const leftK = node.keys.slice(0, mid), rightK = node.keys.slice(mid + 1);
              const leftKids = node.leaf ? [] : node.kids.slice(0, mid + 1);
              const rightKids = node.leaf ? [] : node.kids.slice(mid + 1);
              const parent = findParent(root, node);
              const right = { keys: rightK, kids: rightKids, leaf: node.leaf };
              node.keys = leftK; node.kids = leftKids;
              if (!parent) {
                const newRoot = { keys: [up], kids: [node, right], leaf: false };
                root = newRoot;
                snap(T(`本结点已无父结点 → <b>新建根</b> [${up}]，左右两个孩子。树高 +1！（B树长高的唯一方式）`, `No parent here → <b>create a new root</b> [${up}] with two children. Height +1! (the only way a B-tree grows)`), 7, { hiNode: String(up), inserting: k });
              } else {
                const pi = parent.kids.indexOf(node);
                parent.kids.splice(pi, 1, node, right);
                parent.keys.splice(pi, 0, up);
                snap(T(`${up} 插入父结点 [${parent.keys.join(',')}]，右半部分独立成新结点 [${rightK.join(',')}]`, `${up} rises into parent [${parent.keys.join(',')}] and the right half becomes a new node [${rightK.join(',')}]`), 5, { hiNode: parent.keys.join(','), inserting: k });
              }
              node = parent || root;
            }
            snap(T(`插入 ${k} 完成：`, `Insert ${k} finished:`), 0, { hiNode: null, inserting: null });
          });
          snap(T(`<span class="ok">全部插入完成。</span>所有失败结点（叶子）仍在同一层 ✓ —— 这是B树「绝对平衡」的由来`, `<span class="ok">All inserted.</span> Every failure (leaf) node is still on the same level ✓ — why B-trees are perfectly balanced`), 0, { done: true });
          return st;
          function findParent(root, target) {
            if (root.kids && root.kids.includes(target)) return root;
            for (const c of root.kids || []) {
              const r = findParent(c, target);
              if (r) return r;
            }
            return null;
          }
        },
        draw(ctx, st, env) {
          if (!st.tree) return;
          drawB(ctx, st.tree, env, st);
          if (st.inserting != null) label(ctx, T(`正在插入：${st.inserting}`, `inserting: ${st.inserting}`), env.w / 2, 20, P.hl, 14, 700);
          if (st.done) label(ctx, T('m阶B树：⌈m/2⌉-1 ≤ 关键字数 ≤ m-1（根≥1）；子树数 = 关键字数+1', 'm-order B-tree: ⌈m/2⌉−1 ≤ keys ≤ m−1 (root ≥ 1); subtrees = keys + 1'), env.w / 2, env.h - 18, P.muted, 12);
        }
      });
      function drawB(ctx, root, env, st) {
        let leafX = 0;
        const NW = 58, NH = 34;
        (function layout(n, d) {
          if (!n.kids || !n.kids.length) { n.x = leafX++; n.y = d; return; }
          n.kids.forEach(c => layout(c, d + 1));
          n.x = (n.kids[0].x + n.kids[n.kids.length - 1].x) / 2;
          n.y = d;
        })(root, 0);
        const leaves = leafX;
        const X = n => 50 + (n.x + 0.5) * ((env.w - 100) / Math.max(leaves, 1));
        const Y = n => 70 + n.y * 90;
        (function edges(n) {
          (n.kids || []).forEach(c => {
            arrow(ctx, X(n), Y(n) + NH / 2, X(c), Y(c) - NH / 2 - 3, P.nodeBorder, 1.6);
            edges(c);
          });
        })(root);
        (function nodes(n) {
          const w = Math.max(NW, n.keys.length * 26 + 16), x = X(n) - w / 2, y = Y(n) - NH / 2;
          const isHi = st.hiNode === n.keys.join(',');
          ctx.fillStyle = isHi ? 'rgba(255,209,102,.28)' : P.cell;
          rr(ctx, x, y, w, NH, 7); ctx.fill();
          ctx.strokeStyle = isHi ? P.hl : P.nodeBorder; ctx.lineWidth = 2; ctx.stroke();
          n.keys.forEach((k, i) => {
            label(ctx, String(k), x + w / (n.keys.length + 1) * (i + 1), y + NH / 2, P.text, 13, 700);
            if (i < n.keys.length - 1) ctx.strokeStyle = P.faint, ctx.beginPath(), ctx.moveTo(x + w / (n.keys.length + 1) * (i + 1.5), y + 4), ctx.lineTo(x + w / (n.keys.length + 1) * (i + 1.5), y + NH - 4), ctx.stroke();
          });
          if (!n.keys.length) label(ctx, '∅', X(n), y + NH / 2, P.muted, 12);
          (n.kids || []).forEach(c => nodes(c));
        })(root);
      }
      pl.setData(mk());
    }
  });

  /* ---------- 散列表：拉链法 ---------- */
  DSV.addViz(ch, {
    slug: 'hashchain', title: T('散列表 · 拉链法（链接法解决冲突）', 'Hash Tables · Chaining'),
    desc: T('散列函数 H(key)=key%p 把关键字映射到桶。冲突的同义词串成链表（<b>插入用头插</b>）。ASL(成功)=Σ每条链上各结点比较次数/元素数；ASL(失败)=Σ各桶链长/桶数 p。',
      'H(key)=key%p maps keys to buckets; colliding synonyms chain together (<b>insert at the head</b>). ASL(success)=Σ comparisons per element / n; ASL(failure)=Σ chain lengths / p.'),
    complexity: '<span>' + T('装填因子 α = n/m（越大越挤）', 'load factor α = n/m (higher = denser)') + '</span><span>' + T('理想 O(1)', 'ideal O(1)') + '</span>',
    build() {
      const input = el('input', 'btn'); input.style.width = '190px'; input.placeholder = T('关键字', 'keys');
      const mk = () => {
        let a = parseNums(input.value);
        if (a.length < 5 || a.length > 10) { a = [19, 14, 23, 1, 68, 20, 84, 27]; input.value = a.join(' '); }
        return { keys: a, p: 7 };
      };
      const pl = new Player({
        host: this, w: 920, h: 430,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), input],
        initial: mk,
        code: [
          T('<span style="color:#6a9955">// 除留余数法：H(key) = key % p（p 取不大于 m 的最大质数）</span>', '<span style="color:#6a9955">// division method: H(key) = key % p (largest prime ≤ m)</span>'),
          'Insert(key):  i = H(key);',
          T('  新结点 s; s-&gt;data = key;', '  new node s; s-&gt;data = key;'),
          T('  s-&gt;next = G[i].next;  G[i].next = s;  <span style="color:#6a9955">// 头插 O(1)</span>', '  s-&gt;next = G[i].next;  G[i].next = s;  <span style="color:#6a9955">// head insert O(1)</span>'),
          T('<span style="color:#6a9955">// 同义词（冲突元素）在同一个桶的链表里</span>', '<span style="color:#6a9955">// synonyms (colliding keys) share one bucket’s chain</span>')
        ],
        gen(d) {
          const st = [];
          const buckets = Array.from({ length: d.p }, () => []);
          const S = o => Object.assign({ buckets: buckets.map(b => b.slice()), p: d.p, keys: d.keys }, o);
          st.push(S({ msg: T(`散列函数 H(key) = key % ${d.p}（除留余数法，p 为不大于表长的最大质数）。空表`, `Hash function H(key) = key % ${d.p} (division method, p = largest prime ≤ table length). Empty table`), line: 1 }));
          d.keys.forEach(k => {
            const h = k % d.p;
            const collide = buckets[h].length > 0;
            buckets[h].unshift(k);
            st.push(S({
              buckets: buckets.map(b => b.slice()), hiB: h, hiK: k,
              msg: T(`插入 ${k}：H(${k}) = ${k} % ${d.p} = <b>${h}</b>${collide ? ` → 与 ${buckets[h].slice(1).join('、')} <span class="wr">冲突（同义词）</span>，头插到链表最前面` : ' → 该桶为空，直接挂入'}。链内有序性无关，查找时链上逐个比较`, `Insert ${k}: H(${k}) = ${k} % ${d.p} = <b>${h}</b>${collide ? ` → <span class="wr">collides</span> with ${buckets[h].slice(1).join(', ')}; head-inserted` : ' → bucket empty, hung directly'}. Order inside the chain doesn’t matter; search walks the chain`),
              line: 3
            }));
          });
          let aslS = 0;
          buckets.forEach(b => b.forEach((k, i) => { aslS += i + 1; }));
          const avgFail = buckets.reduce((s, b) => s + b.length, 0) / d.p;
          st.push(S({
            msg: T(`<span class="ok">插入完成。</span>ASL成功 = ${buckets.filter(b => b.length).map(b => b.map((k, i) => `${k}需${i + 1}次`).join('、')).join('，')} / ${d.keys.length} = <b>${(aslS / d.keys.length).toFixed(2)}</b>；ASL失败 ≈ 各桶链长之和/p = <b>${avgFail.toFixed(2)}</b>`, `<span class="ok">Insertions complete.</span> ASL(success) = ${buckets.filter(b => b.length).map(b => b.map((k, i) => `${k}:${i + 1}`).join(',')).join(',')} / ${d.keys.length} = <b>${(aslS / d.keys.length).toFixed(2)}</b>; ASL(failure) ≈ Σ chain lengths / p = <b>${avgFail.toFixed(2)}</b>`),
            line: 0, asl: true
          }));
          return st;
        },
        draw(ctx, st, env) {
          const bh = 44, x0 = 150, y0 = 60;
          label(ctx, 'H(key) = key % ' + st.p, 84, 22, P.accent, 13, 700);
          for (let i = 0; i < st.p; i++) {
            const y = y0 + i * (bh + 10);
            ctx.fillStyle = st.hiB === i ? 'rgba(255,209,102,.2)' : 'rgba(91,140,255,.08)';
            rr(ctx, x0 - 60, y, 70, bh, 6); ctx.fill();
            ctx.strokeStyle = st.hiB === i ? P.hl : P.nodeBorder; ctx.stroke();
            label(ctx, `${i}`, x0 - 25, y + bh / 2, P.text, 14, 700);
            (st.buckets[i] || []).forEach((k, j) => {
              const x = x0 + j * 62;
              ctx.fillStyle = (st.hiB === i && j === 0) ? 'rgba(62,207,142,.2)' : P.cell;
              rr(ctx, x, y + 5, 52, bh - 10, 6); ctx.fill();
              ctx.strokeStyle = (st.hiB === i && j === 0) ? P.ok : P.nodeBorder; ctx.stroke();
              label(ctx, String(k), x + 26, y + bh / 2, P.text, 13.5, 700);
              if (j < st.buckets[i].length - 1) arrow(ctx, x + 52, y + bh / 2, x + 62 - 6, y + bh / 2, P.nodeBorder, 1.4);
            });
            if (!(st.buckets[i] || []).length) label(ctx, '^', x0 - 12, y + bh / 2, P.muted, 12);
            arrow(ctx, x0 - 60, y + bh / 2, x0 - 66, y + bh / 2, P.nodeBorder, 1);
          }
          label(ctx, T('桶（0 ~ p-1）', 'buckets (0 ~ p−1)'), 84, y0 - 16, P.muted, 11.5);
          label(ctx, T('同一桶中的元素互为「同义词」；删除方便（拉链法优点），指针占额外空间', 'Keys in one bucket are synonyms; deletion is easy (chaining’s upside), pointers cost extra space'), env.w / 2, env.h - 20, P.muted, 12.5);
        }
      });
      pl.setData(mk());
    }
  });

  /* ---------- 散列表：线性探测 ---------- */
  DSV.addViz(ch, {
    slug: 'hashprobe', title: T('散列表 · 开放定址法之线性探测', 'Hash Tables · Linear Probing (open addressing)'),
    desc: T('冲突则探测下一格：dᵢ = (H(key)+d) % m，d = 0,1,2,…。发生<b>堆积（聚集）</b>：非同义词争抢同一片连续地址，越堆越长。删除只能「逻辑删除」（擦除法），不能真删否则探测链断掉。',
      'On collision probe the next slot: dᵢ = (H(key)+d) % m, d = 0,1,2,…. <b>Primary clustering</b>: non-synonyms compete for the same contiguous run, which keeps growing. Deletion must be logical (a “deleted” mark) — truly emptying a slot breaks the probe chain.'),
    complexity: '<span>' + T('装填因子 α 必须控制（≤0.75 较好）', 'keep the load factor α ≤ ~0.75') + '</span><span>' + T('删除只能打标记', 'deletion = mark only') + '</span>',
    build() {
      const input = el('input', 'btn'); input.style.width = '190px'; input.placeholder = T('关键字', 'keys');
      const mk = () => {
        let a = parseNums(input.value);
        if (a.length < 5 || a.length > 8) { a = [19, 3, 23, 1, 68, 20]; input.value = a.join(' '); }
        return { keys: a, m: 8, p: 8 };
      };
      const pl = new Player({
        host: this, w: 920, h: 430,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), input],
        initial: mk,
        code: [
          T('<span style="color:#6a9955">// 线性探测：冲突就往后挪一格（模 m 循环）</span>', '<span style="color:#6a9955">// linear probing: on collision step one slot (mod m)</span>'),
          'Probe: dᵢ = (H(key) + d) % m ,  d = 0,1,2,…',
          T('插入：沿探测序列找第一个空位;', 'insert: walk the probe sequence to the first free slot;'),
          T('查找：沿探测序列比较，遇到空位 ⇒ 失败;', 'search: walk the probe sequence; an empty slot ⇒ failed;'),
          T('删除：只能「擦除法」打删除标记 ——', 'delete: only a “deleted” mark —'),
          T('  <span style="color:#6a9955">// 直接置空会截断探测链，后面的同义词找不到了</span>', '  <span style="color:#6a9955">// truly emptying a slot truncates the probe chain</span>'),
          T('<span style="color:#6a9955">// 平方探测 d=0,1,-1,4,-4,… 缓解堆积</span>', '<span style="color:#6a9955">// quadratic probing d=0,1,-1,4,-4,… eases clustering</span>')
        ],
        gen(d) {
          const st = [];
          const slots = new Array(d.m).fill(null);
          const S = o => Object.assign({ slots: slots.slice(), m: d.m, p: d.p, keys: d.keys, probes: [] }, o);
          st.push(S({ msg: T(`表长 m=${d.m}，H(key) = key % ${d.p}。空表（每个空位都可安放）`, `Table length m=${d.m}, H(key) = key % ${d.p}. Empty table (every slot available)`), line: 1 }));
          d.keys.forEach(k => {
            const h = k % d.p;
            const probes = [];
            let pos = h;
            let first = true;
            while (true) {
              probes.push(pos);
              if (slots[pos] === null) {
                const seq = probes.map((pp, i) => i === 0 ? `${pp}` : `+1→${pp}`).join(' ');
                st.push(S({
                  slots: slots.slice(), hi: pos, probes: probes.slice(), hiK: k,
                  msg: first
                    ? T(`插入 ${k}：H(${k})=${h}，槽${h}为空 → 直接放入`, `Insert ${k}: H(${k})=${h}; slot ${h} is free → placed directly`)
                    : T(`插入 ${k}：H(${k})=${h} 冲突，线性探测 ${seq} → 槽${pos}为空，放入`, `Insert ${k}: H(${k})=${h} collided; linear probing ${seq} → slot ${pos} free, placed`),
                  line: 2
                }));
                slots[pos] = k;
                break;
              } else {
                st.push(S({
                  slots: slots.slice(), probes: probes.slice(), hiK: k, bad: pos,
                  msg: T(`插入 ${k}：H(${k})=${h}${first ? '' : `（已探测 ${probes.length - 1} 次）`}，槽${pos}被 ${slots[pos]} 占用 → <span class="wr">冲突，继续探测下一格</span>`, `Insert ${k}: H(${k})=${h}${first ? '' : ` (probed ${probes.length - 1}×)`}; slot ${pos} taken by ${slots[pos]} → <span class="wr">collision, probe the next slot</span>`),
                  line: 2
                }));
                first = false;
                pos = (pos + 1) % d.m;
              }
            }
          });
          let aslS = 0;
          d.keys.forEach(k => {
            const h = k % d.p;
            let c = 1, pos = h;
            while (slots[pos] !== k) { pos = (pos + 1) % d.m; c++; }
            aslS += c;
          });
          st.push(S({
            msg: T(`<span class="ok">插入完成。</span>ASL成功 = ${d.keys.map(k => { const h = k % d.p; let c = 1, pos = h; while (slots[pos] !== k) { pos = (pos + 1) % d.m; c++; } return `${k}:${c}次`; }).join('、')} / ${d.keys.length} = <b>${(aslS / d.keys.length).toFixed(2)}</b>。注意 ${d.keys.filter(k => d.keys.some(o => o !== k && o % d.p === k % d.p)).length ? '堆积现象：不同哈希值的元素被串到一条探测链上' : ''}`, `<span class="ok">Insertions complete.</span> ASL(success) = ${d.keys.map(k => { const h = k % d.p; let c = 1, pos = h; while (slots[pos] !== k) { pos = (pos + 1) % d.m; c++; } return `${k}:${c}`; }).join(',')} / ${d.keys.length} = <b>${(aslS / d.keys.length).toFixed(2)}</b>. ${d.keys.some((k, i) => d.keys.some((o, j) => i !== j && o % d.p === k % d.p)) ? 'Note the clustering: elements with different hashes end up on one probe chain' : ''}`),
            line: 0, asl: true
          }));
          return st;
        },
        draw(ctx, st, env) {
          const cw = 74, x0 = (env.w - st.m * (cw + 8)) / 2, y0 = 110;
          label(ctx, T(`H(key) = key % ${st.p}　表长 m = ${st.m}`, `H(key) = key % ${st.p}　table length m = ${st.m}`), env.w / 2, 40, P.accent, 14, 700);
          for (let i = 0; i < st.m; i++) {
            const x = x0 + i * (cw + 8);
            let fill = P.cell, stroke = P.nodeBorder;
            if (st.hi === i) { fill = 'rgba(62,207,142,.22)'; stroke = P.ok; }
            if (st.probes && st.probes.includes(i)) { fill = 'rgba(255,209,102,.15)'; stroke = P.hl; }
            if (st.bad === i) { fill = 'rgba(255,93,115,.2)'; stroke = P.bad; }
            ctx.fillStyle = fill; rr(ctx, x, y0, cw, 46, 7); ctx.fill();
            ctx.strokeStyle = stroke; ctx.lineWidth = 1.6; ctx.stroke();
            label(ctx, st.slots[i] === null ? '' : String(st.slots[i]), x + cw / 2, y0 + 23, P.text, 15, 700);
            label(ctx, String(i), x + cw / 2, y0 + 60, P.muted, 11);
          }
          if (st.probes && st.probes.length > 1) {
            label(ctx, T('探测序列：', 'probe sequence: ') + st.probes.join(' → ') + (st.hi != null ? '' : T('（均被占用）', ' (all taken)')), env.w / 2, 70, P.hl, 13, 700);
          }
          if (st.hiK != null) label(ctx, T(`当前插入：${st.hiK}，H = ${st.hiK % st.p}`, `inserting ${st.hiK}; H = ${st.hiK % st.p}`), env.w / 2, y0 - 56, P.text, 13.5, 600);
          label(ctx, T('黄=探测过 · 红=冲突 · 绿=最终放入 · 非同义词也会被卷入探测链 = 堆积', 'yellow = probed · red = collision · green = finally placed · non-synonyms get dragged into the chain = clustering'), env.w / 2, env.h - 24, P.muted, 12.5);
        }
      });
      pl.setData(mk());
    }
  });
})();
