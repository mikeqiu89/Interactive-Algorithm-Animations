/* ============ 第6章 图 Chapter 6 Graphs ============ */
(function () {
  const P = DSV.palette;
  const T = DSV.t;
  const ch = DSV.addChapter('graph', T('第6章 图', 'Ch.6 Graphs'), '🕸️',
    T('图的遍历（BFS/DFS）+ 五大应用算法：最小生成树（Prim/Kruskal）、最短路径（BFS/Dijkstra/Floyd）、拓扑排序、关键路径。邻接矩阵适合稠密图，邻接表适合稀疏图。',
      'Graph traversal (BFS/DFS) + five application algorithms: MST (Prim/Kruskal), shortest paths (BFS/Dijkstra/Floyd), topological sort, critical path. Adjacency matrices suit dense graphs; adjacency lists suit sparse ones.'));

  /* 画小表格 */
  function table(ctx, rows, x, y, opt) {
    opt = opt || {};
    const cw = opt.cw || 46, chh = 26, fs = opt.fs || 12;
    rows.forEach((row, r) => {
      row.forEach((cell, c) => {
        const w = Array.isArray(cw) ? cw[c] : cw;
        const xx = x + row.slice(0, c).reduce((s, _, ci) => s + (Array.isArray(cw) ? cw[ci] : cw), 0);
        let fill = r === 0 || c === 0 ? 'rgba(91,140,255,.12)' : P.cell;
        let tc = r === 0 || c === 0 ? P.headText : P.text;
        if (opt.hlCell && opt.hlCell.r === r && opt.hlCell.c === c) { fill = 'rgba(255,209,102,.35)'; tc = '#0b101d'; }
        if (opt.okCell && opt.okCell.r === r && opt.okCell.c === c) { fill = 'rgba(62,207,142,.25)'; tc = '#062'; }
        ctx.fillStyle = fill; rr(ctx, xx, y + r * chh, w - 2, chh - 2, 4); ctx.fill();
        ctx.strokeStyle = P.line; ctx.lineWidth = 1; ctx.stroke();
        label(ctx, String(cell), xx + w / 2 - 1, y + r * chh + chh / 2 - 1, tc, fs, r === 0 || c === 0 ? 700 : 400);
      });
    });
  }

  function mkGraph(vex, edges, opt) {
    opt = opt || {};
    const g = {
      vex, edges,
      directed: !!opt.directed,
      pts: opt.pts || circleLayout(vex.length, 920, opt.h || 420, 30)
    };
    return g;
  }

  /* ---------- BFS / DFS 遍历 ---------- */
  DSV.addViz(ch, {
    slug: 'traverse', title: T('图的遍历 · BFS（队列）/ DFS（栈）', 'Graph Traversal · BFS (queue) / DFS (stack)'),
    desc: T('BFS：访问出队结点后把<b>未访问的邻接点</b>依次入队（类似层序遍历）。DFS：一条路走到黑，走不动了回头（类似树的先序遍历）。都要 visited[] 数组防止绕圈。同一图的遍历序列不唯一（取决于邻接点顺序）。',
      'BFS: after visiting a dequeued vertex, enqueue its <b>unvisited neighbors</b> (like level order). DFS: go as deep as possible, then backtrack (like tree preorder). Both need a visited[] array to avoid cycles. Traversal orders are not unique (neighbor order matters).'),
    complexity: '<span>' + T('空间 O(|V|)', 'Space O(|V|)') + '</span><span>' + T('邻接矩阵遍历 O(|V|²)', 'Adjacency matrix O(|V|²)') + '</span><span>' + T('邻接表遍历 O(|V|+|E|)', 'Adjacency list O(|V|+|E|)') + '</span>',
    build() {
      const g = mkGraph(['1', '2', '3', '4', '5', '6', '7', '8'],
        [[1, 2], [1, 3], [2, 4], [2, 5], [3, 6], [3, 7], [4, 8], [5, 8], [6, 7]]);
      let mode = 'bfs';
      const pl = new Player({
        host: this, w: 920, h: 430,
        controls: [
          btn(T('BFS 广度优先', 'BFS breadth-first'), () => { mode = 'bfs'; pl.setData({}); }, 'primary'),
          btn(T('DFS 深度优先', 'DFS depth-first'), () => { mode = 'dfs'; pl.setData({}); })
        ],
        initial: () => ({}),
        code: [
          '<span style="color:#c586c0">bool</span> visited[MAX];',
          '<span style="color:#c586c0">void</span> BFS(Graph G, <span style="color:#c586c0">int</span> v){',
          '  visit(v); visited[v]=TRUE; EnQueue(Q,v);',
          '  <span style="color:#c586c0">while</span>(!IsEmpty(Q)){',
          '    DeQueue(Q,v);',
          '    <span style="color:#c586c0">for</span>(w=FirstNeighbor(G,v); w&gt;=0; w=NextNeighbor(G,v,w))',
          '      <span style="color:#c586c0">if</span>(!visited[w]){ visit(w); visited[w]=TRUE; EnQueue(Q,w); }',
          '  }',
          '}',
          '<span style="color:#c586c0">void</span> DFS(Graph G, <span style="color:#c586c0">int</span> v){',
          '  visit(v); visited[v]=TRUE;',
          '  <span style="color:#c586c0">for</span>(w=FirstNeighbor(G,v); w&gt;=0; w=NextNeighbor(G,v,w))',
          T('    <span style="color:#c586c0">if</span>(!visited[w]) DFS(G,w);   <span style="color:#6a9955">// 递归=隐式栈</span>', '    <span style="color:#c586c0">if</span>(!visited[w]) DFS(G,w);   <span style="color:#6a9955">// recursion = implicit stack</span>'),
          '}'
        ],
        gen(d) {
          const st = [];
          const n = g.vex.length;
          const visited = new Array(n + 1).fill(false);
          const treeSet = new Set(), order = [];
          const S = o => Object.assign({ done: [...order], treeSet: new Set(treeSet), order: [...order] }, o);
          if (mode === 'bfs') {
            let q = [1];
            visited[1] = true; order.push(1);
            st.push(S({ cur: 1, q: [1], msg: T(`从顶点 1 出发：visit(1)，1 入队`, `Start at vertex 1: visit(1), enqueue 1`), line: 3 }));
            while (q.length) {
              const v = q.shift();
              const nbrs = adj(v);
              st.push(S({ cur: v, q: [...q], msg: T(`出队 ${v}，扫描它的邻接点：${nbrs.join('、')}`, `Dequeue ${v}; scan its neighbors: ${nbrs.join(', ')}`), line: 4 }));
              nbrs.forEach(w => {
                if (!visited[w]) {
                  visited[w] = true; order.push(w); q.push(w); treeSet.add(minEdge(v, w));
                  st.push(S({ cur: v, hl: w, q: [...q], msg: T(`${v} 的邻接点 ${w} 未访问 → visit(${w}) 并入队`, `Neighbor ${w} of ${v} unvisited → visit(${w}) and enqueue`), line: 6 }));
                }
              });
            }
            st.push(S({ msg: T(`<span class="ok">BFS 完成，序列：${order.join(' → ')}</span>（队列空结束。BFS 可求无权图单源最短路径 d[]）`, `<span class="ok">BFS done: ${order.join(' → ')}</span> (queue empty. BFS also gives single-source shortest paths d[] in unweighted graphs)`), line: 7 }));
          } else {
            (function dfs(v, from) {
              visited[v] = true; order.push(v);
              if (from) treeSet.add(minEdge(from, v));
              st.push(S({ cur: v, stack: [...order].slice(-8), msg: T(`visit(${v})${from ? `（从 ${from} 走过来）` : '（起点）'}，继续往深处走`, `visit(${v})${from ? ` (came from ${from})` : ' (start)'}, keep going deeper`), line: 10 }));
              adj(v).forEach(w => {
                if (!visited[w]) {
                  st.push(S({ cur: v, hl: w, msg: T(`${v} 的邻接点 ${w} 未访问 → 递归 DFS(${w})，一条路走到黑`, `Neighbor ${w} of ${v} unvisited → recurse DFS(${w}), go as deep as possible`), line: 12 }));
                  dfs(w, v);
                  st.push(S({ cur: v, msg: T(`DFS(${w}) 返回，回溯到 ${v}，看它的下一个邻接点`, `DFS(${w}) returned; backtrack to ${v} and try its next neighbor`), line: 12 }));
                }
              });
            })(1, 0);
            st.push(S({ msg: T(`<span class="ok">DFS 完成，序列：${order.join(' → ')}</span>（递归本质是栈。逆拓扑排序 = DFS 退出时输出）`, `<span class="ok">DFS done: ${order.join(' → ')}</span> (recursion is a stack; reverse topological order = output on exit)`), line: 13 }));
          }
          return st;
          function adj(v) {
            return g.edges.filter(e => e[0] === v || e[1] === v).map(e => e[0] === v ? e[1] : e[0]).sort((a, b) => a - b);
          }
          function minEdge(a, b) { return Math.min(a, b) + '-' + Math.max(a, b); }
        },
        draw(ctx, st, env) {
          drawGraph(ctx, env, g, { done: st.done, current: st.cur, hl: st.hl, treeSet: new Set(st.treeSet || []) });
          const orderTxt = (st.order || []).join(' → ');
          label(ctx, (mode === 'bfs' ? 'BFS' : 'DFS') + T(' 序列：', ' order: ') + orderTxt, env.w / 2, env.h - 56, P.ok, 15, 700);
          if (mode === 'bfs') {
            const q = st.q || [];
            label(ctx, T('队列：[', 'Queue: [') + q.join(' ') + ']', env.w / 2, env.h - 30, P.warn, 13, 600);
          } else {
            label(ctx, T('递归调用链（栈）：', 'Recursion chain (stack): ') + (st.stack || []).join(' → '), env.w / 2, env.h - 30, P.warn, 13, 600);
          }
          label(ctx, T('绿色边 = 遍历树（生成树）的边 · 灰点 = 未访问 · 黄点 = 当前访问', 'Green edges = traversal-tree edges · grey = unvisited · yellow = current'), env.w / 2, 22, P.muted, 12);
        }
      });
      pl.setData({});
    }
  });

  /* ---------- Prim ---------- */
  DSV.addViz(ch, {
    slug: 'prim', title: T('最小生成树 · Prim 算法（加点法）', 'MST · Prim (add vertices)'),
    desc: T('从某顶点出发，每轮把「离生成树<b>最近</b>的顶点」拉进来，并用它更新其余顶点的 lowCost（到树的最短边）。适合<b>稠密图</b>。归并顶点，不看边权排序。',
      'From a start vertex, each round pulls in the vertex <b>closest</b> to the tree and updates every other vertex’s lowCost (shortest edge into the tree). Suits <b>dense graphs</b>. Merges vertices — no edge sorting.'),
    complexity: '<span>' + T('时间 O(|V|²)，与 E 无关', 'O(|V|²), independent of E') + '</span><span>' + T('适合稠密图', 'suits dense graphs') + '</span>',
    build() {
      const g = mkGraph(['1', '2', '3', '4', '5', '6'],
        [[1, 2, 6], [1, 3, 1], [1, 4, 5], [2, 3, 5], [2, 5, 3], [3, 4, 5], [3, 5, 6], [3, 6, 4], [4, 6, 2], [5, 6, 6]]);
      const pl = new Player({
        host: this, w: 920, h: 460,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData({}), 'primary')],
        initial: () => ({}),
        code: [
          T('<span style="color:#6a9955">// isJoin：是否已入树；lowCost：到树的最短边权</span>', '<span style="color:#6a9955">// isJoin: in tree?; lowCost: shortest edge into the tree</span>'),
          'isJoin[1]=TRUE; lowCost[]=edge weights to vertex 1;',
          T('<span style="color:#c586c0">for</span>(i=1; i&lt;|V|; i++){           <span style="color:#6a9955">// 共 |V|-1 轮</span>', '<span style="color:#c586c0">for</span>(i=1; i&lt;|V|; i++){           <span style="color:#6a9955">// |V|-1 rounds</span>'),
          T('  <span style="color:#6a9955">// ① 挑未入树且 lowCost 最小的顶点 u</span>', '  <span style="color:#6a9955">// ① pick u = not-in-tree with min lowCost</span>'),
          T('  <span style="color:#6a9955">// ② isJoin[u]=TRUE，边(u, path[u]) 加入树</span>', '  <span style="color:#6a9955">// ② isJoin[u]=TRUE; edge(u, path[u]) joins the tree</span>'),
          T('  <span style="color:#6a9955">// ③ 用 u 的所有边更新各点 lowCost/path</span>', '  <span style="color:#6a9955">// ③ update lowCost/path through u’s edges</span>'),
          '}'
        ],
        gen() {
          const st = [];
          const n = g.vex.length;
          const isJoin = new Array(n + 1).fill(false);
          const lowCost = new Array(n + 1).fill(Infinity);
          const path = new Array(n + 1).fill(0);
          const tree = [];
          isJoin[1] = true;
          g.edges.forEach(e => {
            if (e[0] === 1 && e[2] < lowCost[e[1]]) { lowCost[e[1]] = e[2]; path[e[1]] = 1; }
            if (e[1] === 1 && e[2] < lowCost[e[0]]) { lowCost[e[0]] = e[2]; path[e[0]] = 1; }
          });
          const S = o => Object.assign({ isJoin: isJoin.slice(), lowCost: lowCost.slice(), path: path.slice(), tree: tree.slice(), u: 0 }, o);
          st.push(S({ msg: T('顶点 1 入树。lowCost[] = 其余各点到树（此时只有顶点1）的最短边权', 'Vertex 1 joins the tree. lowCost[] = each other vertex’s shortest edge to the tree (only vertex 1 so far)'), line: 1 }));
          for (let i = 1; i < n; i++) {
            let u = -1, best = Infinity;
            for (let v = 1; v <= n; v++) if (!isJoin[v] && lowCost[v] < best) { best = lowCost[v]; u = v; }
            if (u === -1) break;
            isJoin[u] = true;
            tree.push([Math.min(u, path[u]), Math.max(u, path[u])]);
            st.push(S({
              u, curEdge: [Math.min(u, path[u]), Math.max(u, path[u])],
              msg: T(`第 ${i} 轮：未入树中 lowCost 最小的是 <b>顶点 ${u}</b>（边 ${path[u]}-${u}，权 ${lowCost[u]}）→ 入树`, `Round ${i}: smallest lowCost among outside vertices is <b>vertex ${u}</b> (edge ${path[u]}-${u}, weight ${lowCost[u]}) → joins the tree`),
              line: 4
            }));
            g.edges.forEach(e => {
              const [a, b, w] = e;
              const other = a === u ? b : (b === u ? a : 0);
              if (other && !isJoin[other] && w < lowCost[other]) {
                lowCost[other] = w; path[other] = u;
                st.push(S({ u, curEdge: [Math.min(u, path[u]), Math.max(u, path[u])], hl: other, msg: T(`用 ${u} 更新：顶点 ${other} 的 lowCost 降为 <b>${w}</b>（边 ${u}-${other}）`, `Update via ${u}: vertex ${other}’s lowCost drops to <b>${w}</b> (edge ${u}-${other})`), line: 5 }));
              }
            });
          }
          st.push(S({ msg: T(`<span class="ok">MST 完成！</span>共 |V|-1 = ${n - 1} 条边，总权值 = ${tree.reduce((s, e) => s + wgt(e), 0)}`, `<span class="ok">MST complete!</span> |V|−1 = ${n - 1} edges, total weight = ${tree.reduce((s, e) => s + wgt(e), 0)}`), line: 6 }));
          return st;
          function wgt(e) {
            const f = g.edges.find(x => (x[0] === e[0] && x[1] === e[1]) || (x[0] === e[1] && x[1] === e[0]));
            return f ? f[2] : 0;
          }
        },
        draw(ctx, st, env) {
          drawGraph(ctx, env, { ...g, pts: circleLayout(g.vex.length, env.w, env.h, 30) }, {
            done: st.isJoin && st.isJoin.map((v, i) => v ? i : -1).filter(i => i > 0),
            current: st.u, hl: st.hl,
            curEdge: st.curEdge, treeSet: new Set((st.tree || []).map(e => e[0] + '-' + e[1]))
          });
          const rows = [[T('顶点', 'vex'), ...g.vex]];
          rows.push(['lowCost', ...g.vex.map((_, i) => st.lowCost[i + 1] === Infinity ? '∞' : st.lowCost[i + 1])]);
          rows.push(['isJoin', ...g.vex.map((_, i) => st.isJoin[i + 1] ? '✓' : '')]);
          table(ctx, rows, 40, 20, { cw: 62, fs: 11.5 });
          label(ctx, T('Prim：每轮把 lowCost 最小的顶点拉进树', 'Prim: each round pulls the min-lowCost vertex into the tree'), env.w / 2, env.h - 24, P.muted, 12.5);
        }
      });
      pl.setData({});
    }
  });

  /* ---------- Kruskal ---------- */
  DSV.addViz(ch, {
    slug: 'kruskal', title: T('最小生成树 · Kruskal 算法（加边法）', 'MST · Kruskal (add edges)'),
    desc: T('把所有边按权值<b>从小到大排序</b>，依次取边：只要不形成回路（用<b>并查集</b>判断两端点是否同根）就加入树。适合<b>稀疏图</b>。',
      'Sort all edges <b>by weight ascending</b>, then take each edge in turn: add it unless it forms a cycle (use <b>union-find</b> to check whether the endpoints share a root). Suits <b>sparse graphs</b>.'),
    complexity: '<span>' + T('时间 O(|E|log₂|E|)', 'O(|E|log₂|E|)') + '</span><span>' + T('适合稀疏图', 'suits sparse graphs') + '</span><span>' + T('回路判断=并查集 Find', 'cycle test = union-find Find') + '</span>',
    build() {
      const g = mkGraph(['1', '2', '3', '4', '5', '6'],
        [[1, 2, 6], [1, 3, 1], [1, 4, 5], [2, 3, 5], [2, 5, 3], [3, 4, 5], [3, 5, 6], [3, 6, 4], [4, 6, 2], [5, 6, 6]]);
      const pl = new Player({
        host: this, w: 920, h: 460,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData({}), 'primary')],
        initial: () => ({}),
        code: [
          T('<span style="color:#6a9955">// ① 边按权值从小到大排序 ② 依次取边：</span>', '<span style="color:#6a9955">// ① sort edges ascending ② scan them:</span>'),
          '<span style="color:#c586c0">for</span>(each edge (u,v) in weight order){',
          T('  <span style="color:#c586c0">if</span>(Find(u) != Find(v)){   <span style="color:#6a9955">// 并查集判断不成环</span>', '  <span style="color:#c586c0">if</span>(Find(u) != Find(v)){   <span style="color:#6a9955">// union-find: no cycle</span>'),
          '    add to MST;',
          '    Union(u, v);',
          '  }',
          T('}   <span style="color:#6a9955">// 共选 |V|-1 条边为止</span>', '}   <span style="color:#6a9955">// stop after |V|-1 edges</span>')
        ],
        gen() {
          const st = [];
          const sorted = g.edges.slice().sort((a, b) => a[2] - b[2]);
          const parent = new Array(g.vex.length + 1).fill(-1);
          const tree = [], rejected = [];
          const S = o => Object.assign({ parent: parent.slice(), sorted, idx: 0, tree: tree.slice(), rejected: rejected.slice() }, o);
          st.push(S({ msg: T(`边按权值排序：${sorted.map(e => `${e[0]}-${e[1]}(${e[2]})`).join('、')}`, `Edges sorted by weight: ${sorted.map(e => `${e[0]}-${e[1]}(${e[2]})`).join(', ')}`), line: 0 }));
          for (let i = 0; i < sorted.length; i++) {
            const [a, b, w] = sorted[i];
            const ra = find(parent, a), rb = find(parent, b);
            st.push(S({
              idx: i, curEdge: [a, b],
              msg: T(`考察最便宜的未处理边 <b>${a}-${b}</b>（权 ${w}）：Find(${a})=${ra}，Find(${b})=${rb}`, `Examine the cheapest unused edge <b>${a}-${b}</b> (weight ${w}): Find(${a})=${ra}, Find(${b})=${rb}`),
              line: 1
            }));
            if (ra !== rb) {
              tree.push([a, b]);
              parent[ra] += parent[rb]; parent[rb] = ra;
              st.push(S({ idx: i, curEdge: [a, b], msg: T(`两顶点不同根 → <span class="ok">不构成回路，加入树 ✓</span>（并查集合并）`, `Different roots → <span class="ok">no cycle, added to the tree ✓</span> (union-find merge)`), line: 3 }));
              if (tree.length === g.vex.length - 1) {
                st.push(S({ idx: i, msg: T(`<span class="ok">已选满 |V|-1 条边，MST 完成！总权值 = ${tree.reduce((s, e) => s + g.edges.find(x => (x[0] === e[0] && x[1] === e[1]) || (x[0] === e[1] && x[1] === e[0]))[2], 0)}</span>`, `<span class="ok">|V|−1 edges chosen — MST complete! Total weight = ${tree.reduce((s, e) => s + g.edges.find(x => (x[0] === e[0] && x[1] === e[1]) || (x[0] === e[1] && x[1] === e[0]))[2], 0)}</span>`), line: 6 }));
                return st;
              }
            } else {
              rejected.push([a, b]);
              st.push(S({ idx: i, curEdge: [a, b], msg: T(`两顶点<b>同根</b> → 加入会形成<span class="bad">回路，丢弃这条边</span>（虚线表示）`, `Same root → adding it would form a <span class="bad">cycle; discard this edge</span> (dashed)`), line: 2 }));
            }
          }
          return st;
        },
        draw(ctx, st, env) {
          drawGraph(ctx, env, { ...g, pts: circleLayout(g.vex.length, env.w, env.h, 30) }, {
            curEdge: st.curEdge, treeSet: new Set((st.tree || []).map(e => e.join('-'))),
            rejected: st.rejected
          });
          const sorted = st.sorted || [];
          const cw = 64, x0 = 34, y0 = 24;
          label(ctx, T('排序后的边（✓入树 ✗弃用 · 黄=当前）', 'sorted edges (✓ in tree ✗ rejected · yellow = current)'), 34 + sorted.length * cw / 2, 14, P.muted, 11.5);
          sorted.forEach((e, i) => {
            const x = x0 + i * cw;
            let fill = P.cell, stroke = P.nodeBorder, tc = P.text;
            if ((st.tree || []).some(t => (t[0] === e[0] && t[1] === e[1]))) { fill = 'rgba(62,207,142,.16)'; stroke = P.ok; tc = P.ok; }
            if (st.rejected && st.rejected.some(t => (t[0] === e[0] && t[1] === e[1]))) { fill = 'rgba(255,93,115,.12)'; stroke = P.bad; tc = P.bad; }
            if (st.idx === i && !(st.tree || []).some(t => t[0] === e[0] && t[1] === e[1]) && !(st.rejected || []).some(t => t[0] === e[0] && t[1] === e[1])) { fill = 'rgba(255,209,102,.25)'; stroke = P.hl; tc = P.hl; }
            ctx.fillStyle = fill; rr(ctx, x, y0, cw - 5, 30, 5); ctx.fill();
            ctx.strokeStyle = stroke; ctx.stroke();
            label(ctx, `${e[0]}-${e[1]}: ${e[2]}`, x + (cw - 5) / 2, y0 + 15, tc, 11.5, 700);
          });
          label(ctx, T('与 Prim 对比：Kruskal 按边权全局排序、逐边尝试（并查集防环）', 'vs Prim: Kruskal sorts edges globally and tries them one by one (union-find prevents cycles)'), env.w / 2, env.h - 24, P.muted, 12.5);
        }
      });
      pl.setData({});
    }
  });

  /* ---------- Dijkstra ---------- */
  DSV.addViz(ch, {
    slug: 'dijkstra', title: T('最短路径 · Dijkstra 算法（单源）', 'Shortest Paths · Dijkstra (single source)'),
    desc: T('final[]：确定最短路径的顶点；dist[]：当前最短路径长度；path[]：前驱。每轮选「未确定中 dist 最小」的顶点 u，<b>用 u 松弛它的邻边</b>。注意：<b>不适用于带负权值的图</b>。',
      'final[]: vertices whose shortest path is settled; dist[]: current best distance; path[]: predecessor. Each round picks the unsettled vertex u with min dist and <b>relaxes u’s outgoing edges</b>. Note: <b>fails on negative weights</b>.'),
    complexity: '<span>' + T('时间 O(|V|²)', 'O(|V|²)') + '</span><span>' + T('只适用于无负权边', 'no negative edges') + '</span>',
    build() {
      const g = mkGraph(['1', '2', '3', '4', '5'],
        [[1, 2, 10], [1, 4, 30], [1, 5, 100], [2, 3, 50], [3, 5, 10], [4, 3, 20], [4, 5, 60]],
        { directed: true });
      const pl = new Player({
        host: this, w: 920, h: 470,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData({}), 'primary')],
        initial: () => ({}),
        code: [
          T('<span style="color:#6a9955">// v=1 为源点；final[]=已确定；dist[]；path[]=前驱</span>', '<span style="color:#6a9955">// v=1 is the source; final[]: settled; dist[]; path[]: predecessor</span>'),
          'final[1]=TRUE; dist[]=direct edge weights from 1;',
          T('<span style="color:#c586c0">for</span>(i=1; i&lt;|V|; i++){          <span style="color:#6a9955">// n-1 轮</span>', '<span style="color:#c586c0">for</span>(i=1; i&lt;|V|; i++){          <span style="color:#6a9955">// n-1 rounds</span>'),
          T('  u = 未确定中 dist 最小的顶点;   <span style="color:#6a9955">// ①</span>', '  u = unsettled vertex with min dist;   <span style="color:#6a9955">// ①</span>'),
          T('  final[u]=TRUE;               <span style="color:#6a9955">// ② 确定 u</span>', '  final[u]=TRUE;               <span style="color:#6a9955">// ② settle u</span>'),
          T('  <span style="color:#c586c0">for</span>(each neighbor v of u)          <span style="color:#6a9955">// ③ 松弛</span>', T('  <span style="color:#c586c0">for</span>(u 的每个邻接点 v)          <span style="color:#6a9955">// ③ 松弛</span>', '  <span style="color:#c586c0">for</span>(each neighbor v of u)          <span style="color:#6a9955">// ③ relax</span>')),
          '    <span style="color:#c586c0">if</span>(!final[v] &amp;&amp; dist[u]+w(u,v) &lt; dist[v]){',
          '      dist[v] = dist[u] + w(u,v); path[v] = u; }',
          '}'
        ],
        gen() {
          const st = [];
          const n = g.vex.length;
          const final_ = new Array(n + 1).fill(false);
          const dist = new Array(n + 1).fill(Infinity);
          const path = new Array(n + 1).fill(-1);
          final_[1] = true; dist[1] = 0;
          g.edges.forEach(e => { if (e[0] === 1) { dist[e[1]] = e[2]; path[e[1]] = 1; } });
          const S = o => Object.assign({ final: final_.slice(), dist: dist.slice(), path: path.slice(), tree: [] }, o);
          st.push(S({ cur: 1, msg: T('源点 1 确定自身 dist=0；dist[] 初始化为 1 的直接邻边权（无直接边 = ∞）', 'Source 1 settles itself with dist=0; dist[] initialized to direct edge weights from 1 (∞ if none)'), line: 1 }));
          for (let i = 1; i < n; i++) {
            let u = -1, best = Infinity;
            for (let v = 1; v <= n; v++) if (!final_[v] && dist[v] < best) { best = dist[v]; u = v; }
            if (u === -1) break;
            final_[u] = true;
            st.push(S({ u, cur: u, msg: T(`第 ${i} 轮：未确定顶点中 dist 最小的是 <b>${u}</b>（dist=${best}）→ final[${u}]=TRUE（它的最短路径已经不可能再变小）`, `Round ${i}: unsettled vertex with min dist is <b>${u}</b> (dist=${best}) → final[${u}]=TRUE (its shortest path can no longer improve)`), line: 3 }));
            g.edges.filter(e => e[0] === u).forEach(e => {
              const [a, b, w] = e;
              if (!final_[b] && dist[u] + w < dist[b]) {
                const old = dist[b] === Infinity ? '∞' : dist[b];
                dist[b] = dist[u] + w; path[b] = u;
                st.push(S({ u, cur: u, hl: b, curEdge: [a, b], msg: T(`松弛边 ${u}→${b}：dist[${b}] = dist[${u}]+${w} = <b>${dist[b]}</b>（原来 ${old}）→ path[${b}] = ${u}`, `Relax edge ${u}→${b}: dist[${b}] = dist[${u}]+${w} = <b>${dist[b]}</b> (was ${old}) → path[${b}] = ${u}`), line: 7, ok: true }));
              }
            });
          }
          const route = v => { const r = [v]; while (path[v] > 0 && v !== 1) { v = path[v]; r.unshift(v); } return r.join('→'); };
          st.push(S({ msg: T(`<span class="ok">完成！</span>最短路径：${[2, 3, 4, 5].map(v => `1→${v} ${route(v)}（${dist[v]}）`).join('　')}`, `<span class="ok">Done!</span> Shortest paths: ${[2, 3, 4, 5].map(v => `1→${v} ${route(v)} (${dist[v]})`).join('　')}`), line: 8 }));
          return st;
        },
        draw(ctx, st, env) {
          drawGraph(ctx, env, { ...g, pts: circleLayout(g.vex.length, env.w, env.h, 40) }, {
            done: st.final && st.final.map((v, i) => v ? i : -1).filter(i => i > 0),
            current: st.cur, hl: st.hl, curEdge: st.curEdge, directed: true
          });
          const rows = [[T('顶点', 'vex'), ...g.vex]];
          rows.push(['dist', ...g.vex.map((_, i) => st.dist[i + 1] === Infinity ? '∞' : st.dist[i + 1])]);
          rows.push(['path', ...g.vex.map((_, i) => st.path[i + 1] === -1 ? '—' : st.path[i + 1])]);
          rows.push(['final', ...g.vex.map((_, i) => st.final[i + 1] ? '✓' : '')]);
          table(ctx, rows, 34, 24, { cw: 70, fs: 11.5 });
          label(ctx, T('「贪心」：每轮锁定一个 dist 最小的顶点，一旦确定不再改变', 'Greedy: lock in the min-dist vertex each round; once settled, never changes'), env.w / 2, env.h - 22, P.muted, 12.5);
        }
      });
      pl.setData({});
    }
  });

  /* ---------- Floyd ---------- */
  DSV.addViz(ch, {
    slug: 'floyd', title: T('最短路径 · Floyd 算法（各顶点间）', 'Shortest Paths · Floyd (all pairs)'),
    desc: T('动态规划：A^(k)[i][j] = 「允许以 1..k 为中转点」时 i→j 的最短路径。三重循环：<b>若 A[i][k]+A[k][j] &lt; A[i][j] 则更新</b>。能一次求出<b>所有顶点对</b>的最短路径。',
      'Dynamic programming: A^(k)[i][j] = shortest i→j path allowed to pass through vertices 1..k. Triple loop: <b>if A[i][k]+A[k][j] &lt; A[i][j], update</b>. Solves <b>all vertex pairs</b> at once.'),
    complexity: '<span>' + T('时间 O(|V|³)', 'O(|V|³)') + '</span><span>' + T('空间 O(|V|²)', 'Space O(|V|²)') + '</span><span>' + T('不能处理「负权回路」', 'fails on negative cycles') + '</span>',
    build() {
      const vex = ['1', '2', '3', '4'];
      const edges = [[1, 2, 4], [1, 3, 11], [2, 1, 6], [2, 3, 2], [2, 4, 5], [3, 4, 3], [4, 1, 7], [4, 3, 5]];
      const n = vex.length;
      const pl = new Player({
        host: this, w: 920, h: 470,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData({}), 'primary')],
        initial: () => ({}),
        code: [
          T('<span style="color:#6a9955">// A：距离矩阵；path：中转点矩阵（-1=直达）</span>', '<span style="color:#6a9955">// A: distance matrix; path: transfer matrix (-1 = direct)</span>'),
          T('<span style="color:#c586c0">for</span>(k=0; k&lt;n; k++){          <span style="color:#6a9955">// 中转点</span>', '<span style="color:#c586c0">for</span>(k=0; k&lt;n; k++){          <span style="color:#6a9955">// transfer vertex</span>'),
          T('  <span style="color:#c586c0">for</span>(i=0; i&lt;n; i++)          <span style="color:#6a9955">// 起点</span>', '  <span style="color:#c586c0">for</span>(i=0; i&lt;n; i++)          <span style="color:#6a9955">// start</span>'),
          T('    <span style="color:#c586c0">for</span>(j=0; j&lt;n; j++)        <span style="color:#6a9955">// 终点</span>', '    <span style="color:#c586c0">for</span>(j=0; j&lt;n; j++)        <span style="color:#6a9955">// end</span>'),
          '      <span style="color:#c586c0">if</span>(A[i][k]+A[k][j] &lt; A[i][j]){',
          T('        A[i][j] = A[i][k]+A[k][j];  <span style="color:#6a9955">// 借 k 中转更短</span>', '        A[i][j] = A[i][k]+A[k][j];  <span style="color:#6a9955">// shorter via k</span>'),
          '        path[i][j] = k;',
          '      }',
          '}'
        ],
        gen() {
          const A = [], path = [];
          for (let i = 0; i < n; i++) { A.push(new Array(n).fill(Infinity)); path.push(new Array(n).fill(-1)); }
          for (let i = 0; i < n; i++) A[i][i] = 0;
          edges.forEach(([a, b, w]) => { A[a - 1][b - 1] = w; });
          const st = [];
          const S = o => Object.assign({ A: A.map(r => r.slice()), path: path.map(r => r.slice()), k: -1 }, o);
          st.push(S({ msg: T('A⁻¹：直达距离矩阵（∞=不直达，对角线=0）', 'A⁻¹: direct-distance matrix (∞ = no direct edge, diagonal = 0)'), line: 0, tag: 'A⁻¹' }));
          for (let k = 0; k < n; k++) {
            for (let i = 0; i < n; i++) {
              for (let j = 0; j < n; j++) {
                if (A[i][k] + A[k][j] < A[i][j]) {
                  const sum = A[i][k] + A[k][j], oldV = A[i][j] === Infinity ? '∞' : A[i][j];
                  A[i][j] = sum; path[i][j] = k;
                  st.push(S({
                    k, hi: { i, j }, vi: i, vj: j,
                    msg: T(`k=中转点${k + 1}：A[${i + 1}][${k + 1}]+A[${k + 1}][${j + 1}] = ${sum} < 原值 ${oldV} → 更新 A[${i + 1}][${j + 1}] = <b>${sum}</b>`, `k = transfer ${k + 1}: A[${i + 1}][${k + 1}]+A[${k + 1}][${j + 1}] = ${sum} < old ${oldV} → update A[${i + 1}][${j + 1}] = <b>${sum}</b>`),
                    line: 5, tag: `A^(${k})`
                  }));
                }
              }
            }
          }
          st.push(S({ msg: T(`<span class="ok">完成！</span>A 矩阵即「所有顶点对」的最短路径长度，path 矩阵可还原路径。对比 Dijkstra：一次 Floyd = 所有源点`, `<span class="ok">Done!</span> A now holds all-pairs shortest lengths; path restores routes. vs Dijkstra: one Floyd = all sources`), line: 8 }));
          return st;
        },
        draw(ctx, st, env) {
          const A = st.A;
          label(ctx, (st.tag || 'A⁻¹') + T(' —— 当前距离矩阵', ' — current distance matrix'), env.w / 2, 26, P.accent, 14, 700);
          const rows = [[T('从\\到', 'from\\to'), ...vex]];
          for (let i = 0; i < n; i++) {
            rows.push([vex[i], ...A[i].map(v => v === Infinity ? '∞' : v)]);
          }
          table(ctx, rows, env.w / 2 - n * 50 - 30, 60, { cw: 52 });
          if (st.k >= 0) {
            label(ctx, T(`本轮中转点 k = ${st.k + 1}`, `transfer vertex k = ${st.k + 1}`), env.w / 2, 44, P.warn, 14, 700);
            label(ctx, T(`检查：${st.vi + 1} → ${st.k + 1} → ${st.vj + 1} 是否比直达更短`, `check whether ${st.vi + 1} → ${st.k + 1} → ${st.vj + 1} beats the direct route`), env.w / 2, env.h - 60, P.muted, 13);
          }
          label(ctx, T('Floyd 三重循环顺序不能乱：最外层必须是「中转点 k」', 'The loop order matters: the outermost must be the transfer vertex k'), env.w / 2, env.h - 30, P.warn, 12.5, 600);
          label(ctx, T('不能处理负权回路（路径会无限变小）', 'Cannot handle negative cycles (paths would shrink forever)'), env.w / 2, env.h - 10, P.bad, 12);
        }
      });
      pl.setData({});
    }
  });

  /* ---------- 拓扑排序 ---------- */
  DSV.addViz(ch, {
    slug: 'topo', title: T('拓扑排序 · AOV 网（入度法）', 'Topological Sort · AOV network (in-degree method)'),
    desc: T('AOV 网：顶点=活动，弧=先后依赖。每轮从栈/队列取一个<b>入度为 0</b> 的顶点输出并删除其出边。拓扑序列<b>不唯一</b>；若输出顶点数 &lt; |V| 说明图中有回路（不是 AOV 网）。',
      'AOV network: vertices = activities, arcs = precedence. Each round output a vertex with <b>in-degree 0</b> and delete its outgoing edges. Topological orders are <b>not unique</b>; fewer than |V| outputs means a cycle (not an AOV network).'),
    complexity: '<span>' + T('邻接表 O(|V|+|E|)', 'Adjacency list O(|V|+|E|)') + '</span><span>' + T('邻接矩阵 O(|V|²)', 'Adjacency matrix O(|V|²)') + '</span><span>' + T('逆拓扑=DFS 退出时输出', 'reverse topo = output on DFS exit') + '</span>',
    build() {
      const g = mkGraph(['1', '2', '3', '4', '5', '6', '7', '8'],
        [[1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 6], [5, 6], [4, 7], [6, 8], [7, 8]], { directed: true });
      const pl = new Player({
        host: this, w: 920, h: 440,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData({}), 'primary')],
        initial: () => ({}),
        code: [
          T('<span style="color:#6a9955">// indegree[]：入度表；Stack：入度为0的顶点</span>', '<span style="color:#6a9955">// indegree[]: in-degree table; Stack: vertices with in-degree 0</span>'),
          '<span style="color:#c586c0">for</span>(i=0; i&lt;n; i++) <span style="color:#c586c0">if</span>(indegree[i]==0) Push(S,i);',
          '<span style="color:#c586c0">while</span>(!IsEmpty(S)){',
          T('  Pop(S, v); print(v);  <span style="color:#6a9955">// 输出拓扑序列</span>', '  Pop(S, v); print(v);  <span style="color:#6a9955">// output topological order</span>'),
          '  <span style="color:#c586c0">for</span>(each neighbor w of v){',
          T('    <span style="color:#c586c0">if</span>(--indegree[w]==0) Push(S,w);  <span style="color:#6a9955">// 删除出边</span>', '    <span style="color:#c586c0">if</span>(--indegree[w]==0) Push(S,w);  <span style="color:#6a9955">// remove outgoing edge</span>'),
          '  }',
          T('}  <span style="color:#6a9955">// 输出顶点数 &lt; n ⇒ 有回路！</span>', '}  <span style="color:#6a9955">// printed &lt; n ⇒ cycle exists!</span>')
        ],
        gen() {
          const st = [];
          const n = g.vex.length;
          const indeg = new Array(n + 1).fill(0);
          g.edges.forEach(e => indeg[e[1]]++);
          const stack = [];
          for (let i = 1; i <= n; i++) if (indeg[i] === 0) stack.push(i);
          const out = [], removed = new Set();
          const S = o => Object.assign({ indeg: indeg.slice(), stack: stack.slice(), out: [...out], removed: [...removed], k: -1 }, o);
          st.push(S({ msg: T(`统计各顶点入度：${g.vex.map((_, i) => `${i + 1}:${indeg[i + 1]}`).join('　')}。入度为 0 的（${stack.join('、')}）入栈`, `In-degrees: ${g.vex.map((_, i) => `${i + 1}:${indeg[i + 1]}`).join('　')}. Zero in-degree (${stack.join(', ')}) pushed onto the stack`), line: 1 }));
          while (stack.length) {
            const v = stack.pop();
            out.push(v); removed.add(v);
            st.push(S({ k: v, cur: v, msg: T(`弹栈输出 <b>${v}</b>（入度已为 0，说明它的所有前驱都输出了）→ 并删除它的所有出边`, `Pop & output <b>${v}</b> (in-degree 0 = all predecessors already output) → delete its outgoing edges`), line: 3 }));
            g.edges.filter(e => e[0] === v).forEach(e => {
              indeg[e[1]]--;
              if (indeg[e[1]] === 0) { stack.push(e[1]); st.push(S({ k: v, hl: e[1], msg: T(`删除边 ${v}→${e[1]}：indegree[${e[1]}] 变 0 → 入栈`, `Remove edge ${v}→${e[1]}: indegree[${e[1]}] hits 0 → pushed`), line: 5 })); }
              else st.push(S({ k: v, hl: e[1], msg: T(`删除边 ${v}→${e[1]}：indegree[${e[1]}] 减为 ${indeg[e[1]]}`, `Remove edge ${v}→${e[1]}: indegree[${e[1]}] drops to ${indeg[e[1]]}`), line: 5 }));
            });
          }
          st.push(S({ msg: out.length === n
            ? T(`<span class="ok">拓扑序列：${out.join(' → ')}</span>（注意它不唯一！如每次取不同栈顶可得另一序列）`, `<span class="ok">Topological order: ${out.join(' → ')}</span> (not unique! Popping differently yields another valid order)`)
            : T(`<span class="bad">输出的顶点数 ${out.length} &lt; ${n} → 图中有回路，不是 AOV 网！</span>`, `<span class="bad">Only ${out.length} of ${n} vertices output → cycle exists, not an AOV network!</span>`), line: 7 }));
          return st;
        },
        draw(ctx, st, env) {
          drawGraph(ctx, env, { ...g, pts: circleLayout(g.vex.length, env.w, env.h, 40) }, {
            done: st.removed || [], current: st.cur, hl: st.hl, directed: true
          });
          const rows = [[T('顶点', 'vex'), ...g.vex]];
          rows.push([T('入度', 'indeg'), ...g.vex.map((_, i) => st.indeg[i + 1])]);
          table(ctx, rows, 34, 24, { cw: 56, fs: 11.5 });
          label(ctx, T('输出栈：[', 'stack: [') + (st.stack || []).join(' ') + ']', env.w / 2, env.h - 60, P.warn, 13.5, 700);
          label(ctx, T('拓扑序列：', 'topological order: ') + (st.out || []).join(' → '), env.w / 2, env.h - 30, P.ok, 15, 700);
          label(ctx, T('灰色=已输出 · 栈中黄框=候选 · 逆拓扑排序可用 DFS（退栈时输出）', 'grey = output · yellow frames = candidates · reverse topo via DFS (output on exit)'), env.w / 2, 22, P.muted, 11.5);
        }
      });
      pl.setData({});
    }
  });

  /* ---------- 关键路径 ---------- */
  DSV.addViz(ch, {
    slug: 'aoe', title: T('关键路径 · AOE 网（ve / vl / e / l）', 'Critical Path · AOE network (ve / vl / e / l)'),
    desc: T('AOE 网：边=活动（耗时），点=事件。ve=事件最早发生时间（<b>正序取最大</b>），vl=最迟（<b>逆序取最小</b>）。活动 a：e=ve(起点)，l=vl(终点)-a。<b>l-e=0 的活动是关键活动</b>，决定最短工期。',
      'AOE network: edges = activities (durations), vertices = events. ve = earliest event time (<b>max forward</b>), vl = latest (<b>min backward</b>). Activity a: e = ve(start), l = vl(end) − a. <b>Activities with l−e=0 are critical</b> and set the shortest schedule.'),
    complexity: '<span>' + T('求 ve/vl 需拓扑+逆拓扑 O(|V|+|E|)', 've/vl need topo + reverse topo O(|V|+|E|)') + '</span><span>' + T('缩短工期必须压缩所有关键路径', 'shortening requires compressing ALL critical paths') + '</span>',
    build() {
      const vex = ['1', '2', '3', '4', '5', '6'];
      const edges = [
        [1, 2, 3, 'a₁'], [1, 3, 3, 'a₂'], [2, 4, 2, 'a₃'], [2, 5, 3, 'a₄'],
        [3, 4, 4, 'a₅'], [3, 6, 3, 'a₆'], [4, 6, 2, 'a₇'], [5, 6, 3, 'a₈']
      ];
      const pts = [
        { x: 90, y: 200 }, { x: 280, y: 90 }, { x: 280, y: 310 }, { x: 500, y: 90 }, { x: 500, y: 310 }, { x: 720, y: 200 }
      ];
      const g = { vex, edges, directed: true, pts };
      const pl = new Player({
        host: this, w: 920, h: 500,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData({}), 'primary')],
        initial: () => ({}),
        code: [
          T('<span style="color:#6a9955">// ve：按拓扑序正推（取最大）vl：按逆拓扑序回推（取最小）</span>', '<span style="color:#6a9955">// ve: forward in topo order (max); vl: backward (min)</span>'),
          T('ve(源点)=0;   ve(k) = max{ ve(j)+w(j,k) }', 've(source)=0;   ve(k) = max{ ve(j)+w(j,k) }'),
          T('vl(汇点)=ve(汇点); vl(k) = min{ vl(j)-w(k,j) }', 'vl(sink)=ve(sink); vl(k) = min{ vl(j)-w(k,j) }'),
          T('活动 a&lt;j,k,w&gt;：e = ve(j);  l = vl(k) - w;', 'activity a&lt;j,k,w&gt;: e = ve(j);  l = vl(k) - w;'),
          T('<span style="color:#c586c0">if</span>(l - e == 0) → <b>关键活动</b>（不许延误）', '<span style="color:#c586c0">if</span>(l - e == 0) → <b>critical activity</b> (no slack)'),
          T('<span style="color:#6a9955">// 关键路径 = 源点→汇点全由关键活动组成，长度=最短工期</span>', '<span style="color:#6a9955">// critical path = all-critical route; length = shortest schedule</span>')
        ],
        gen() {
          const st = [];
          const n = vex.length;
          const ve = new Array(n + 1).fill(0), vl = new Array(n + 1).fill(0);
          const topo = [1, 2, 3, 5, 4, 6];
          const act = {};
          const S = o => Object.assign({ ve: ve.slice(), vl: vl.slice(), act, topo }, o);
          st.push(S({ phase: 've', msg: T('AOE 网：源点 1，汇点 6。第一步：按拓扑序正推求 ve（事件最早发生时间），ve(1)=0', 'AOE network: source 1, sink 6. Step 1: forward pass over the topo order for ve (earliest event times), ve(1)=0'), line: 1 }));
          for (let idx = 1; idx < topo.length; idx++) {
            const k = topo[idx];
            let mx = 0, from = 0;
            edges.filter(e => e[1] === k).forEach(e => {
              if (ve[e[0]] + e[2] > mx) { mx = ve[e[0]] + e[2]; from = e[0]; }
            });
            ve[k] = mx;
            st.push(S({ phase: 've', cur: k, msg: T(`ve(${k}) = max{ ${edges.filter(e => e[1] === k).map(e => `ve(${e[0]})+${e[2]}`).join(', ')} } = <b>${mx}</b>（取最大——必须等最慢的前驱活动完成）`, `ve(${k}) = max{ ${edges.filter(e => e[1] === k).map(e => `ve(${e[0]})+${e[2]}`).join(', ')} } = <b>${mx}</b> (take the max — must wait for the slowest predecessor)`), line: 1 }));
          }
          st.push(S({ phase: 've', msg: T(`ve 求完：ve(6)=${ve[6]} → 工期上界。第二步：按逆拓扑序回推 vl，vl(6)=ve(6)=${ve[6]}`, `ve done: ve(6)=${ve[6]} → schedule bound. Step 2: backward pass for vl, vl(6)=ve(6)=${ve[6]}`), line: 2 }));
          vl[6] = ve[6];
          for (let idx = topo.length - 2; idx >= 0; idx--) {
            const k = topo[idx];
            let mn = Infinity;
            edges.filter(e => e[0] === k).forEach(e => { mn = Math.min(mn, vl[e[1]] - e[2]); });
            vl[k] = mn;
            st.push(S({ phase: 'vl', cur: k, msg: T(`vl(${k}) = min{ ${edges.filter(e => e[0] === k).map(e => `vl(${e[1]})-${e[2]}`).join(', ')} } = <b>${mn}</b>（取最小——不能拖累后面的活动）`, `vl(${k}) = min{ ${edges.filter(e => e[0] === k).map(e => `vl(${e[1]})-${e[2]}`).join(', ')} } = <b>${mn}</b> (take the min — must not delay successors)`), line: 2 }));
          }
          edges.forEach(e => {
            const e2 = ve[e[0]], l = vl[e[1]] - e[2];
            act[e[3]] = { e: e2, l, d: l - e2, crit: l - e2 === 0 };
          });
          st.push(S({
            phase: 'act', critAll: true,
            msg: T(`第三步：每个活动的 e = ve(起点)、l = vl(终点) - 耗时。<span class="ok">关键活动（l-e=0）：${edges.filter(e => vl[e[1]] - e[2] - ve[e[0]] === 0).map(e => e[3]).join('、')}</span>`, `Step 3: each activity’s e = ve(start), l = vl(end) − duration. <span class="ok">Critical activities (l−e=0): ${edges.filter(e => vl[e[1]] - e[2] - ve[e[0]] === 0).map(e => e[3]).join(', ')}</span>`),
            line: 4
          }));
          st.push(S({
            phase: 'act', critAll: true,
            msg: T(`<span class="ok">关键路径：</span>1→2→5→6 与 1→3→4→6（长度都是 ${ve[6]} = 最短工期）。<b>要缩短工期，必须同时压缩所有关键路径</b>`, `<span class="ok">Critical paths:</span> 1→2→5→6 and 1→3→4→6 (both length ${ve[6]} = shortest schedule). <b>To shorten the schedule, compress all critical paths at once</b>`),
            line: 5
          }));
          return st;
        },
        draw(ctx, st, env) {
          drawGraph(ctx, env, g, {
            done: st.phase === 'act' ? [1, 2, 3, 4, 5, 6] : (st.cur ? [st.cur] : []),
            current: st.cur, directed: true
          });
          if (st.phase === 'act') {
            g.edges.forEach(e => {
              const a = st.act ? st.act[e[3]] : null;
              if (a && a.crit) {
                const p1 = g.pts[e[0] - 1], p2 = g.pts[e[1] - 1];
                ctx.strokeStyle = P.bad; ctx.lineWidth = 3.5;
                ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
              }
            });
          }
          const rows = [[T('事件', 'event'), ...vex]];
          if (st.phase !== 'act') rows.push([st.phase === 've' ? 've' : 'vl', ...vex.map((_, i) => st[st.phase][i + 1])]);
          else rows.push(['ve / vl', ...vex.map((_, i) => `${st.ve[i + 1]}/${st.vl[i + 1]}`)]);
          table(ctx, rows, 30, 34, { cw: 64, fs: 11.5 });
          if (st.phase === 'act') {
            const rows2 = [[T('活动', 'act'), ...edges.map(e => e[3])], ['e', ...edges.map(e => st.act[e[3]].e)], ['l', ...edges.map(e => st.act[e[3]].l)], ['l-e', ...edges.map(e => st.act[e[3]].d)]];
            table(ctx, rows2, 30, 140, { cw: 46, fs: 11 });
            label(ctx, T('红色边 = 关键活动（l-e=0，没有任何富余时间）', 'Red edges = critical activities (l−e=0, zero slack)'), env.w / 2, env.h - 46, P.bad, 12.5, 600);
          }
          label(ctx, T('ve：正推取 max（等最慢前驱）· vl：逆推取 min（不拖累后继）', 've: forward pass takes max (wait for slowest predecessor) · vl: backward takes min (never delay successors)'), env.w / 2, env.h - 22, P.muted, 12);
        }
      });
      pl.setData({});
    }
  });
})();
