/* ============ 第3章 栈和队列 Chapter 3 Stacks & Queues ============ */
(function () {
  const P = DSV.palette;
  const T = DSV.t;
  const ch = DSV.addChapter('stack', T('第3章 栈和队列', 'Ch.3 Stacks & Queues'), '🥞',
    T('栈（LIFO）与队列（FIFO）是两种"操作受限"的线性表。应用：括号匹配、表达式转换与求值、递归（函数调用栈）、循环队列判满判空。',
      'Stacks (LIFO) and queues (FIFO) are linear lists with restricted access. Applications: bracket matching, expression conversion & evaluation, recursion (call stack), circular-queue full/empty tests.'));

  /* ---------- 顺序栈（交互式） ---------- */
  DSV.addViz(ch, {
    slug: 'stack', title: T('顺序栈 · Push / Pop（交互演示）', 'Sequential Stack · Push / Pop (interactive)'),
    desc: T('栈顶指针 top 指向栈顶元素。入栈先加指针再放元素（<b>S.data[++S.top]=x</b>）；出栈先取元素再减指针（<b>x=S.data[S.top--]</b>）。共享栈：两个栈共享一个数组，top0 从 -1 增、top1 从 MaxSize 减。',
      'Top pointer points at the top element. Push: move the pointer first, then store (<b>S.data[++S.top]=x</b>); Pop: read first, then decrement (<b>x=S.data[S.top--]</b>). Shared stack: two stacks in one array — top0 grows up from −1, top1 grows down from MaxSize.'),
    complexity: '<span>' + T('入栈/出栈 O(1)', 'Push/pop O(1)') + '</span><span>' + T('卡特兰数：n 个不同元素出栈序列数 = C(2n,n)/(n+1)', 'Catalan: push/pop orders of n items = C(2n,n)/(n+1)') + '</span>',
    build() {
      const cap = 8;
      let data = [], top = -1, msg = T('栈为空（top == -1 表示空栈）。点击「入栈」试试！', 'Stack is empty (top == -1). Try “Push”!');
      const cvBox = el('div', '');
      this.appendChild(cvBox);
      const cv = mkCanvas(cvBox, 620, 380);
      const info = el('div', 'viz-info'); this.appendChild(info);
      const bar = el('div', 'toolbar');
      const render = () => {
        const ctx = cv.ctx, W = cv.w, H = cv.h;
        ctx.clearRect(0, 0, W, H);
        const cw = 72, chh = 36, x0 = W / 2 - cw / 2 - 90, base = H - 50;
        ctx.strokeStyle = P.nodeBorder; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x0, base - cap * chh); ctx.lineTo(x0, base); ctx.lineTo(x0 + cw, base); ctx.stroke();
        label(ctx, T('栈底 base', 'base'), x0 + cw / 2, base + 18, P.muted, 12);
        for (let i = 0; i < cap; i++) {
          const y = base - (i + 1) * chh;
          ctx.strokeStyle = P.faint; ctx.lineWidth = 1;
          ctx.strokeRect(x0, y, cw, chh);
          if (i < data.length) {
            ctx.fillStyle = i === data.length - 1 ? 'rgba(255,209,102,.22)' : 'rgba(91,140,255,.12)';
            rr(ctx, x0 + 1, y + 1, cw - 2, chh - 2, 3); ctx.fill();
            label(ctx, String(data[i]), x0 + cw / 2, y + chh / 2, i === data.length - 1 ? P.hl : P.text, 14, 700);
          }
          label(ctx, i, x0 - 16, y + chh / 2, P.muted, 10.5);
        }
        if (top >= 0) {
          const y = base - (top + 1) * chh - chh / 2;
          arrow(ctx, x0 + cw + 56, y, x0 + cw + 6, y, P.warn, 2.2);
          tag(ctx, `top = ${top}`, x0 + cw + 88, y, P.warn, 13);
        } else {
          tag(ctx, T('top = -1（空栈）', 'top = -1 (empty)'), x0 + cw + 90, base - chh / 2, P.muted, 12);
        }
        label(ctx, T('顺序栈：入栈 S.data[++S.top]=x · 出栈 x=S.data[S.top--]', 'Push: S.data[++S.top]=x · Pop: x=S.data[S.top--]'), W / 2 + 120, base + 18, P.muted, 12);
        info.innerHTML = msg;
      };
      const push = () => {
        if (top >= cap - 1) { msg = T('<span class="bad">栈满（top == MaxSize-1），上溢 Overflow！入栈失败</span>', '<span class="bad">Stack full (top == MaxSize-1) — Overflow! Push failed</span>'); render(); return; }
        const v = rndInt(10, 99);
        data.push(v); top++;
        msg = T(`入栈 Push(${v})：先 <b>++top</b>（top=${top}），再 <b>S.data[top]=${v}</b> ✓`, `Push(${v}): first <b>++top</b> (top=${top}), then <b>S.data[top]=${v}</b> ✓`);
        render();
      };
      const pop = () => {
        if (top < 0) { msg = T('<span class="bad">栈空（top == -1），下溢 Underflow！出栈失败</span>', '<span class="bad">Stack empty (top == -1) — Underflow! Pop failed</span>'); render(); return; }
        const v = data.pop(); top--;
        msg = T(`出栈 Pop()：先 <b>x = S.data[top]</b>（取出 ${v}），再 <b>top--</b>（top=${top}）✓`, `Pop(): first <b>x = S.data[top]</b> (take ${v}), then <b>top--</b> (top=${top}) ✓`);
        render();
      };
      bar.appendChild(btn(T('⬆ 入栈 Push', '⬆ Push'), push, 'primary'));
      bar.appendChild(btn(T('⬇ 出栈 Pop', '⬇ Pop'), pop));
      const clear = btn(T('清空', 'Clear'), () => { data = []; top = -1; msg = T('已清空（初始化 InitStack：S.top = -1）', 'Cleared (InitStack: S.top = -1)'); render(); });
      bar.appendChild(clear);
      bar.appendChild(el('span', 'step-label', T('共享栈：两个栈从数组两端向中间生长', 'Shared stack: two stacks grow toward each other')));
      this.appendChild(bar);
      render();
      DSV.redraws.push(render);
    }
  });

  /* ---------- 循环队列（交互式） ---------- */
  DSV.addViz(ch, {
    slug: 'queue', title: T('循环队列 · EnQueue / DeQueue（交互演示）', 'Circular Queue · EnQueue / DeQueue (interactive)'),
    desc: T('front 指向队头元素，rear 指向<b>下一个入队位置</b>。入队 rear=(rear+1)%MaxSize，出队 front=(front+1)%MaxSize。判满三方案：①牺牲一个单元 (rear+1)%M==front ②增设 size ③增设 tag（记录上次是删还是插）。',
      'front points at the head element; rear points at <b>the next free slot</b>. EnQueue: rear=(rear+1)%MaxSize; DeQueue: front=(front+1)%MaxSize. Three full-tests: ① sacrifice one slot (rear+1)%M==front ② keep a size counter ③ keep a tag of the last operation.'),
    complexity: '<span>' + T('入队/出队 O(1)', 'Enqueue/dequeue O(1)') + '</span><span>' + T('元素个数 = (rear-front+MaxSize)%MaxSize', 'count = (rear-front+MaxSize)%MaxSize') + '</span>',
    build() {
      const cap = 8;
      let data = new Array(cap).fill(null), front = 0, rear = 0, msg = T('空队列（front == rear）。注意：rear 指向「下一个该放入的位置」。', 'Empty queue (front == rear). Note: rear points at the next free slot.');
      const cvBox = el('div', ''); this.appendChild(cvBox);
      const cv = mkCanvas(cvBox, 700, 400);
      const info = el('div', 'viz-info'); this.appendChild(info);
      const bar = el('div', 'toolbar');
      const render = () => {
        const ctx = cv.ctx, W = cv.w, H = cv.h;
        ctx.clearRect(0, 0, W, H);
        const cx = W / 2, cy = H / 2 + 14, R = 112, n = cap, cell = 40;
        label(ctx, T('循环队列（牺牲一个单元判满）', 'Circular queue (one slot sacrificed for the full test)'), W / 2, 20, P.accent, 14, 700);
        const cnt = (rear - front + cap) % cap;
        const posOf = i => {
          const a = -Math.PI / 2 + i * 2 * Math.PI / n;
          return { x: cx + (R + 34) * Math.cos(a), y: cy + (R + 34) * Math.sin(a) };
        };
        for (let i = 0; i < n; i++) {
          const p = posOf(i);
          const occupied = (rear - front + cap) % cap > 0 && ((i - front + cap) % cap < cnt);
          ctx.beginPath(); ctx.arc(p.x, p.y, cell / 2, 0, 7);
          ctx.fillStyle = occupied ? 'rgba(91,140,255,.2)' : P.cell;
          ctx.fill();
          ctx.strokeStyle = occupied ? P.accent : P.nodeBorder; ctx.lineWidth = 1.6; ctx.stroke();
          if (data[i] != null) {
            label(ctx, String(data[i]), p.x, p.y - 5, P.text, 14, 700);
            label(ctx, T(`槽${i}`, `slot ${i}`), p.x, p.y + 12, P.muted, 9.5);
          } else {
            label(ctx, T(`槽${i}`, `slot ${i}`), p.x, p.y + 4, P.muted, 10);
          }
        }
        // front / rear pointers inside the ring; fan out when front == rear
        const same = front === rear;
        [[front, P.ok, same ? -0.18 : 0], [rear, P.warn, same ? 0.18 : 0]].forEach(([idx, col, off]) => {
          const a = -Math.PI / 2 + idx * 2 * Math.PI / n + off;
          const x1 = cx + (R - 74) * Math.cos(a), y1 = cy + (R - 74) * Math.sin(a);
          const x2 = cx + (R + 8) * Math.cos(a), y2 = cy + (R + 8) * Math.sin(a);
          arrow(ctx, x1, y1, x2, y2, col, 2.2);
        });
        // fixed legend at the top-left, never overlapping the ring
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.font = DSV.font(13, 600);
        ctx.fillStyle = P.ok; ctx.beginPath(); ctx.arc(26, 46, 6, 0, 7); ctx.fill();
        ctx.fillStyle = P.text; ctx.fillText(T(`front = ${front}（队头元素位置）`, `front = ${front} (head element)`), 40, 46);
        ctx.fillStyle = P.warn; ctx.beginPath(); ctx.arc(26, 72, 6, 0, 7); ctx.fill();
        ctx.fillStyle = P.text; ctx.fillText(T(`rear = ${rear}（下一个入队位置）`, `rear = ${rear} (next enqueue slot)`), 40, 72);
        const full = (rear + 1) % cap === front;
        info.innerHTML = msg + `　<span class="stat">${T('元素个数', 'count')} = (rear-front+M)%M = ${cnt}　${cnt === 0 ? `<span class="wr">${T('队空', 'empty')}</span>` : ''}${full ? `<span class="bad">${T('队满(剩1空位)', 'full (1 slot left)')}</span>` : ''}</span>`;
      };
      const enq = () => {
        if ((rear + 1) % cap === front) { msg = T('<span class="bad">队满！判满条件 (rear+1)%MaxSize == front 成立，入队失败</span>', '<span class="bad">Queue full! (rear+1)%MaxSize == front holds — EnQueue failed</span>'); render(); return; }
        const v = rndInt(10, 99);
        data[rear] = v;
        msg = T(`入队 EnQueue(${v})：① data[rear]=${v}（槽${rear}）② rear=(rear+1)%8=${(rear + 1) % cap}`, `EnQueue(${v}): ① data[rear]=${v} (slot ${rear}) ② rear=(rear+1)%8=${(rear + 1) % cap}`);
        rear = (rear + 1) % cap;
        render();
      };
      const deq = () => {
        if (front === rear) { msg = T('<span class="bad">队空！front == rear，出队失败</span>', '<span class="bad">Queue empty! front == rear — DeQueue failed</span>'); render(); return; }
        const v = data[front]; data[front] = null;
        msg = T(`出队 DeQueue()：① x=data[front]（取出 ${v}）② front=(front+1)%8=${(front + 1) % cap}`, `DeQueue(): ① x=data[front] (take ${v}) ② front=(front+1)%8=${(front + 1) % cap}`);
        front = (front + 1) % cap;
        render();
      };
      bar.appendChild(btn(T('⬈ 入队 EnQueue', '⬈ EnQueue'), enq, 'primary'));
      bar.appendChild(btn(T('⬉ 出队 DeQueue', '⬉ DeQueue'), deq));
      bar.appendChild(btn(T('清空', 'Clear'), () => { data.fill(null); front = rear = 0; msg = T('已重置为空队列 InitQueue：front = rear = 0', 'Reset to empty queue InitQueue: front = rear = 0'); render(); }));
      this.appendChild(bar);
      render();
      DSV.redraws.push(render);
    }
  });

  /* ---------- 括号匹配 ---------- */
  DSV.addViz(ch, {
    slug: 'bracket', title: T('栈的应用 · 括号匹配', 'Stack Application · Bracket Matching'),
    desc: T('遇到左括号入栈；遇到右括号弹出栈顶并检查是否配对。字符串扫完时栈应为空，否则不匹配。这是"栈解决就近匹配"的经典模板。',
      'Push opening brackets; on a closing bracket, pop and check the pair. When the scan ends the stack must be empty. The classic “nearest-match” template.'),
    complexity: '<span>' + T('时间 O(n)', 'Time O(n)') + '</span><span>' + T('空间 O(n)', 'Space O(n)') + '</span>',
    build() {
      const input = el('input', 'btn'); input.style.width = '200px'; input.placeholder = T('括号串', 'bracket string');
      const mk = () => {
        let s = input.value.replace(/[^\[\]{}()]/g, '');
        if (!s || s.length > 16) { s = '[([][{}])]'; input.value = s; }
        return { s };
      };
      const pl = new Player({
        host: this, w: 920, h: 330,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), input, btn(T('换个不匹配的例子', 'Try a mismatched example'), () => {
          const ex = ['([)]', '(()', ')]', '{[}'];
          input.value = ex[rndInt(0, ex.length - 1)];
          pl.setData(mk());
        })],
        initial: mk,
        code: [
          '<span style="color:#c586c0">bool</span> BracketCheck(<span style="color:#c586c0">char</span> str[], <span style="color:#c586c0">int</span> len){',
          '  InitStack(S);',
          '  <span style="color:#c586c0">for</span>(i=0; i&lt;len; i++){',
          T('    <span style="color:#c586c0">if</span>(str[i]==<span style="color:#ce9178">\'(\'</span>||<span style="color:#ce9178">\'[\'</span>||<span style="color:#ce9178">\'{\'</span>)  <span style="color:#dcdcaa">Push</span>(S,str[i]); <span style="color:#6a9955">// 左括号入栈</span>', '    <span style="color:#c586c0">if</span>(str[i]==<span style="color:#ce9178">\'(\'</span>||<span style="color:#ce9178">\'[\'</span>||<span style="color:#ce9178">\'{\'</span>)  <span style="color:#dcdcaa">Push</span>(S,str[i]); <span style="color:#6a9955">// opener -> push</span>'),
          '    <span style="color:#c586c0">else</span> {',
          T('      <span style="color:#c586c0">if</span>(IsEmpty(S)) <span style="color:#c586c0">return</span> <span style="color:#569cd6">false</span>;  <span style="color:#6a9955">// 右括号单独出现</span>', '      <span style="color:#c586c0">if</span>(IsEmpty(S)) <span style="color:#c586c0">return</span> <span style="color:#569cd6">false</span>;  <span style="color:#6a9955">// lone closer</span>'),
          '      <span style="color:#dcdcaa">Pop</span>(S, topElem);',
          '      <span style="color:#c586c0">if</span>(not a pair) <span style="color:#c586c0">return</span> <span style="color:#569cd6">false</span>;',
          '    }',
          '  }',
          T('  <span style="color:#c586c0">return</span> IsEmpty(S);  <span style="color:#6a9955">// 最后必须全弹完</span>', '  <span style="color:#c586c0">return</span> IsEmpty(S);  <span style="color:#6a9955">// must be empty at the end</span>'),
          '}'
        ],
        gen(d) {
          const st = [], pair = { ')': '(', ']': '[', '}': '{' };
          const stack = [];
          const S = (o) => Object.assign({ stack: stack.slice(), si: 0, ch: '' }, o);
          st.push(S({ msg: T(`初始空栈。逐字符扫描："<b>${d.s}</b>"`, `Empty stack. Scan character by character: “<b>${d.s}</b>”`), line: 1 }));
          let ok = true, failMsg = '';
          for (let i = 0; i < d.s.length; i++) {
            const c = d.s[i];
            if (pair[c]) {
              if (stack.length) {
                const top2 = stack[stack.length - 1];
                if (top2 === pair[c]) {
                  stack.pop();
                  st.push(S({ si: i, ch: c, msg: T(`第 ${i + 1} 位 <b>${c}</b>：与栈顶 "${top2}" 配对成功 ✓，弹出`, `Pos ${i + 1} <b>${c}</b>: pairs with stack top “${top2}” ✓ — popped`), line: 8 }));
                } else {
                  st.push(S({ si: i, ch: c, msg: T(`第 ${i + 1} 位 <b>${c}</b>：与栈顶 "${top2}" 不配对 ✗ <span class="bad">匹配失败！</span>`, `Pos ${i + 1} <b>${c}</b>: does not pair with top “${top2}” ✗ <span class="bad">mismatch!</span>`), line: 9 }));
                  ok = false; failMsg = `“${c}” at position ${i + 1} does not pair with top “${top2}”`;
                  break;
                }
              } else {
                st.push(S({ si: i, ch: c, msg: T(`第 ${i + 1} 位 <b>${c}</b>：栈已空却出现右括号 ✗ <span class="bad">匹配失败！</span>`, `Pos ${i + 1} <b>${c}</b>: closer with an empty stack ✗ <span class="bad">mismatch!</span>`), line: 7 }));
                ok = false; failMsg = `lone closer “${c}” at position ${i + 1}`;
                break;
              }
            } else {
              stack.push(c);
              st.push(S({ si: i, ch: c, msg: T(`第 ${i + 1} 位 <b>${c}</b>：左括号 → 入栈`, `Pos ${i + 1} <b>${c}</b>: opener → pushed`), line: 4 }));
            }
          }
          if (ok) {
            if (stack.length === 0) st.push(S({ msg: T(`<span class="ok">✓ 全部匹配成功！</span>扫描结束时栈为空`, `<span class="ok">✓ All matched!</span> Stack is empty when the scan ends`), line: 12 }));
            else st.push(S({ msg: T(`<span class="bad">✗ 匹配失败！</span>扫描结束时栈中还有 ${stack.length} 个左括号（${stack.join(' ')}）未配对`, `<span class="bad">✗ Mismatch!</span> ${stack.length} opener(s) left unpopped: ${stack.join(' ')}`), line: 12 }));
          } else st.push(S({ msg: T(`<span class="bad">✗ ${failMsg}</span>`, `<span class="bad">✗ ${failMsg}</span>`), line: 9 }));
          return st;
        },
        draw(ctx, st, env, d) {
          const s = d.s;
          label(ctx, T(`扫描："${st.ch || ''}"（第 ${st.si + 1} 位）`, `Scanning: “${st.ch || ''}” (pos ${st.si + 1})`), env.w / 2 - 200, 36, P.hl, 15, 700);
          const cw = 30, x0 = (env.w - s.length * (cw + 4)) / 2, y0 = 66;
          for (let i = 0; i < s.length; i++) {
            const x = x0 + i * (cw + 4);
            let fill = P.cell, stroke = P.nodeBorder, tc = P.text;
            if (i < st.si) { fill = 'rgba(62,207,142,.14)'; stroke = P.ok; tc = P.ok; }
            if (i === st.si) { fill = 'rgba(255,209,102,.25)'; stroke = P.hl; tc = P.hl; }
            ctx.fillStyle = fill; rr(ctx, x, y0, cw, 34, 6); ctx.fill();
            ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke();
            label(ctx, s[i], x + cw / 2, y0 + 17, tc, 15, 700);
          }
          const sx = env.w / 2 + 180, base = 250, chh = 30;
          ctx.strokeStyle = P.nodeBorder; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(sx, base - 8 * chh); ctx.lineTo(sx, base); ctx.lineTo(sx + 64, base); ctx.stroke();
          label(ctx, T('栈 S', 'Stack S'), sx + 32, base + 18, P.muted, 12.5, 600);
          (st.stack || []).forEach((c, i) => {
            const y = base - (i + 1) * chh;
            ctx.fillStyle = i === st.stack.length - 1 ? 'rgba(255,209,102,.2)' : 'rgba(91,140,255,.12)';
            rr(ctx, sx + 1, y + 1, 62, chh - 2, 3); ctx.fill();
            label(ctx, c, sx + 33, y + chh / 2, i === st.stack.length - 1 ? P.hl : P.text, 14, 700);
          });
          label(ctx, (st.stack || []).length === 0 ? T('（空栈）', '(empty)') : '↑ ' + T('栈顶', 'top'), sx + 33, base - (st.stack || []).length * chh - 14, P.muted, 11.5);
        }
      });
      pl.setData(mk());
    }
  });

  /* ---------- 中缀 → 后缀 ---------- */
  DSV.addViz(ch, {
    slug: 'infix', title: T('栈的应用 · 中缀表达式 → 后缀表达式', 'Stack Application · Infix → Postfix'),
    desc: T('运算数直接输出；运算符入栈前先把栈中<b>优先级 ≥ 它</b>的运算符全部弹出；右括号则一直弹到左括号。转换后的后缀表达式无需括号、可用栈一次求值。',
      'Operands go straight to the output; before pushing an operator, pop every operator of <b>higher-or-equal precedence</b>; on “)”, pop until “(”. The resulting postfix form needs no parentheses and evaluates in one stack pass.'),
    complexity: '<span>' + T('时间 O(n)', 'Time O(n)') + '</span><span>' + T('空间 O(n)', 'Space O(n)') + '</span>',
    build() {
      const input = el('input', 'btn'); input.style.width = '220px'; input.placeholder = T('中缀表达式', 'infix expression');
      const mk = () => {
        let s = (input.value || '').replace(/\s+/g, '');
        if (!s || s.length > 24 || /[^0-9+\-*/()]/.test(s)) { s = '5+3*4-(2+6)/4'; input.value = s; }
        return { s };
      };
      const pr = { '+': 1, '-': 1, '*': 2, '/': 2 };
      const pl = new Player({
        host: this, w: 920, h: 400,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), input],
        initial: mk,
        code: [
          T('<span style="color:#6a9955">// 手算口诀（王道）：左括号直接入栈；</span>', '<span style="color:#6a9955">// manual rules (Wangdao): “(” pushes directly;</span>'),
          T('<span style="color:#6a9955">// 运算数 → 直接加入后缀表达式；</span>', '<span style="color:#6a9955">// operand -> append to output;</span>'),
          T('<span style="color:#6a9955">// 除左括号外的运算符：弹出栈顶优先级≥自己的，再入栈；</span>', '<span style="color:#6a9955">// other operator: pop tops with precedence >= its own, then push;</span>'),
          T('<span style="color:#6a9955">// 右括号：依次弹出直到遇到左括号（左括号也弹出）；</span>', '<span style="color:#6a9955">// “)”: pop until “(” (also pop the “(”);</span>'),
          T('<span style="color:#6a9955">// 结束：把栈中剩余运算符依次弹出。</span>', '<span style="color:#6a9955">// end: pop whatever remains.</span>'),
          '<span style="color:#c586c0">for</span>(each char c){',
          T('  <span style="color:#c586c0">if</span>(<span style="color:#dcdcaa">isdigit</span>(c)) addbuf(c);            <span style="color:#6a9955">// 运算数</span>', '  <span style="color:#c586c0">if</span>(<span style="color:#dcdcaa">isdigit</span>(c)) addbuf(c);            <span style="color:#6a9955">// operand</span>'),
          '  <span style="color:#c586c0">else if</span>(c==<span style="color:#ce9178">\'(\'</span>) Push(S,c);',
          '  <span style="color:#c586c0">else if</span>(c==<span style="color:#ce9178">\')\'</span>) { pop until \'(\' }',
          '  <span style="color:#c586c0">else</span> { <span style="color:#c586c0">while</span>(top precedence >= c) Pop; Push(S,c); }',
          '}',
          '<span style="color:#c586c0">while</span>(!IsEmpty(S)) Pop(S, postfix);'
        ],
        gen(d) {
          const st = [], out = [], ops = [];
          const S = (o) => Object.assign({ out: out.join(' '), outArr: out.slice(), ops: ops.slice(), i: 0, c: '' }, o);
          st.push(S({ msg: T('初始：输出串为空，运算符栈为空', 'Start: empty output, empty operator stack'), line: 5 }));
          let i = 0;
          while (i < d.s.length) {
            const c = d.s[i];
            if (/[0-9]/.test(c)) {
              let num = c;
              while (i + 1 < d.s.length && /[0-9]/.test(d.s[i + 1])) { num += d.s[++i]; }
              out.push(num);
              st.push(S({ i, c: num, msg: T(`运算数 <b>${num}</b> → 直接加入输出`, `Operand <b>${num}</b> → straight to the output`), line: 7 }));
            } else if (c === '(') {
              ops.push(c);
              st.push(S({ i, c, msg: T(`<b>(</b> → 左括号直接入栈`, `<b>(</b> → pushed directly`), line: 8 }));
            } else if (c === ')') {
              st.push(S({ i, c, msg: T(`<b>)</b> → 依次弹出运算符直到 "("`, `<b>)</b> → pop operators until “(”`), line: 9 }));
              while (ops.length && ops[ops.length - 1] !== '(') {
                const t = ops.pop();
                out.push(t);
                st.push(S({ i, c, msg: T(`弹出 <b>${t}</b> 加入输出`, `Pop <b>${t}</b> to the output`), line: 9 }));
              }
              ops.pop();
              st.push(S({ i, c, msg: T(`弹出 "("（左右括号都不进入输出）`, `Pop “(” (neither parenthesis reaches the output)`), line: 9 }));
            } else {
              st.push(S({ i, c, msg: T(`运算符 <b>${c}</b>：先弹出栈中优先级 ≥ ${c} 的运算符`, `Operator <b>${c}</b>: first pop stack tops with precedence ≥ ${c}`), line: 10 }));
              while (ops.length && pr[ops[ops.length - 1]] >= pr[c]) {
                const t = ops.pop();
                out.push(t);
                st.push(S({ i, c, msg: T(`栈顶 "${t}" 优先级 ≥ ${c} → 弹出加入输出`, `Top “${t}” has precedence ≥ ${c} → pop to the output`), line: 10 }));
              }
              ops.push(c);
              st.push(S({ i, c, msg: T(`${c} 入栈`, `Push ${c}`), line: 10 }));
            }
            i++;
          }
          while (ops.length) {
            const t = ops.pop();
            out.push(t);
            st.push(S({ msg: T(`扫描结束：栈中剩余 <b>${t}</b> 依次弹出加入输出`, `Scan done: pop remaining <b>${t}</b> to the output`), line: 12 }));
          }
          st.push(S({ msg: T(`<span class="ok">完成！</span>后缀表达式：<b>${out.join(' ')}</b>（已不含括号）`, `<span class="ok">Done!</span> Postfix: <b>${out.join(' ')}</b> (parenthesis-free)`), line: 12 }));
          return st;
        },
        draw(ctx, st, env, d) {
          const s = d.s;
          label(ctx, T('中缀：', 'Infix: ') + s, env.w / 2, 30, P.muted, 13);
          const chars = s.split(''), cw = Math.min(30, (env.w - 80) / chars.length - 3), x0 = 40, y0 = 48;
          chars.forEach((c, i) => {
            const x = x0 + i * (cw + 3);
            let fill = P.cell, stroke = P.nodeBorder, tc = P.text;
            if (i < st.i) { fill = 'rgba(62,207,142,.14)'; stroke = P.ok; tc = P.ok; }
            if (i === st.i && st.c) { fill = 'rgba(255,209,102,.25)'; stroke = P.hl; tc = P.hl; }
            ctx.fillStyle = fill; rr(ctx, x, y0, cw, 30, 5); ctx.fill();
            ctx.strokeStyle = stroke; ctx.stroke();
            label(ctx, c, x + cw / 2, y0 + 15, tc, 13.5, 700);
          });
          const oy = 130;
          label(ctx, T('运算符栈 →', 'operator stack →'), 80, oy + 22, P.muted, 12.5, 600);
          (st.ops || []).forEach((o, i) => {
            const x = 170 + i * 40;
            ctx.fillStyle = i === st.ops.length - 1 ? 'rgba(255,180,84,.22)' : 'rgba(255,180,84,.08)';
            rr(ctx, x, oy, 34, 44, 6); ctx.fill();
            ctx.strokeStyle = i === st.ops.length - 1 ? P.warn : 'rgba(255,180,84,.4)'; ctx.stroke();
            label(ctx, o, x + 17, oy + 22, P.warn, 15, 700);
          });
          if (!(st.ops || []).length) label(ctx, T('（空）', '(empty)'), 200, oy + 22, P.muted, 12);
          label(ctx, '↑ ' + T('栈顶', 'top'), 170 + Math.max(0, st.ops.length - 1) * 40 + 17, oy - 12, P.warn, 11);
          const gy = 220;
          label(ctx, T('后缀输出 →', 'postfix output →'), 76, gy + 22, P.muted, 12.5, 600);
          (st.outArr || []).forEach((o, i) => {
            const x = 170 + i * 40;
            ctx.fillStyle = 'rgba(62,207,142,.12)';
            rr(ctx, x, gy, 34, 44, 6); ctx.fill();
            ctx.strokeStyle = P.ok; ctx.stroke();
            label(ctx, o, x + 17, gy + 22, P.ok, 14, 700);
          });
          if (!(st.outArr || []).length) label(ctx, T('（空）', '(empty)'), 200, gy + 22, P.muted, 12);
          label(ctx, T('优先级：* / 高于 + -；同级先弹左边的（从左到右计算）', 'Precedence: * / above + −; equal precedence pops the left one first (left-to-right evaluation)'), env.w / 2, 320, P.muted, 12);
          label(ctx, T('机算后缀（王道）也可用「操作数栈+运算符栈」双栈法直接求中缀值', 'You can also evaluate infix directly with two stacks (operands + operators)'), env.w / 2, 344, P.muted, 12);
        }
      });
      pl.setData(mk());
    }
  });

  /* ---------- 后缀表达式求值 ---------- */
  DSV.addViz(ch, {
    slug: 'postfix', title: T('栈的应用 · 后缀表达式求值', 'Stack Application · Evaluating Postfix'),
    desc: T('从左到右扫描：运算数入栈；遇到运算符弹出<b>两个</b>操作数（先弹的是右操作数！），计算后再入栈。扫描结束栈中唯一元素即结果。',
      'Scan left to right: push operands; on an operator pop <b>two</b> operands (the first pop is the RIGHT one!), compute and push back. The last item is the result.'),
    complexity: '<span>' + T('时间 O(n)', 'Time O(n)') + '</span><span>' + T('空间 O(n)', 'Space O(n)') + '</span>',
    build() {
      const input = el('input', 'btn'); input.style.width = '240px'; input.placeholder = T('后缀表达式（空格分隔）', 'postfix (space-separated)');
      const mk = () => {
        let s = (input.value || '').trim();
        if (!s) { s = '5 3 4 * + 2 6 + 4 / -'; input.value = s; }
        const t = s.split(/\s+/).filter(x => /^[0-9]+|[+\-*/]$/.test(x));
        return { t: t.length >= 3 ? t : ['5', '3', '4', '*', '+', '2', '6', '+', '4', '/', '-'] };
      };
      const pl = new Player({
        host: this, w: 920, h: 340,
        controls: [btn(T('重新演示', 'Replay'), () => pl.setData(mk()), 'primary'), input],
        initial: mk,
        code: [
          T('<span style="color:#6a9955">// 从左往右扫后缀表达式</span>', '<span style="color:#6a9955">// scan the postfix expression left to right</span>'),
          '<span style="color:#c586c0">for</span>(each token c){',
          '  <span style="color:#c586c0">if</span>(operand) Push(S, c);',
          '  <span style="color:#c586c0">else</span> {',
          T('    B = Pop(S);  A = Pop(S);   <span style="color:#6a9955">// 先弹的是右操作数</span>', '    B = Pop(S);  A = Pop(S);   <span style="color:#6a9955">// first pop is the RIGHT operand</span>'),
          '    Push(S, A <c> B);',
          '  }',
          '}',
          T('<span style="color:#c586c0">return</span> Pop(S);   <span style="color:#6a9955">// 唯一剩下的就是结果</span>', '<span style="color:#c586c0">return</span> Pop(S);   <span style="color:#6a9955">// the only one left</span>')
        ],
        gen(d) {
          const st = [], ops = [];
          const S = (o) => Object.assign({ ops: ops.slice(), ti: 0, c: '' }, o);
          st.push(S({ msg: T('空操作数栈，从左往右扫描', 'Empty operand stack; scan left to right'), line: 0 }));
          d.t.forEach((c, idx) => {
            if (/^[0-9]+$/.test(c)) {
              ops.push(+c);
              st.push(S({ ti: idx, c, msg: T(`运算数 <b>${c}</b> → 入栈`, `Operand <b>${c}</b> → pushed`), line: 3 }));
            } else {
              const B = ops.pop(), A = ops.pop();
              const r = c === '+' ? A + B : c === '-' ? A - B : c === '*' ? A * B : A / B;
              ops.push(r);
              st.push(S({
                ti: idx, c, calc: [A, B, r],
                msg: T(`运算符 <b>${c}</b>：先弹出右操作数 <b>${B}</b>，再弹出左操作数 <b>${A}</b>，计算 ${A} ${c} ${B} = <b>${Math.round(r * 100) / 100}</b>，结果入栈`, `Operator <b>${c}</b>: pop right operand <b>${B}</b>, then left operand <b>${A}</b>; ${A} ${c} ${B} = <b>${Math.round(r * 100) / 100}</b>, pushed back`),
                line: 6
              }));
            }
          });
          st.push(S({ msg: T(`<span class="ok">扫描结束，栈中唯一元素即为结果 = <b>${ops[0]}</b></span>`, `<span class="ok">Scan complete — the single stack item is the result = <b>${ops[0]}</b></span>`), line: 9 }));
          return st;
        },
        draw(ctx, st, env, d) {
          const toks = d.t;
          const cw = 40, x0 = 40, y0 = 44;
          label(ctx, T('后缀表达式（从左到右扫描）', 'Postfix (scanned left to right)'), env.w / 2, 22, P.muted, 12.5);
          toks.forEach((c, i) => {
            const x = x0 + i * (cw + 4);
            let fill = P.cell, stroke = P.nodeBorder, tc = P.text;
            if (i < st.ti) { fill = 'rgba(62,207,142,.14)'; stroke = P.ok; tc = P.ok; }
            if (i === st.ti) { fill = 'rgba(255,209,102,.25)'; stroke = P.hl; tc = P.hl; }
            ctx.fillStyle = fill; rr(ctx, x, y0, cw, 34, 6); ctx.fill();
            ctx.strokeStyle = stroke; ctx.stroke();
            label(ctx, c, x + cw / 2, y0 + 17, tc, 14, 700);
          });
          const sx = env.w / 2 - 100, base = 280, chh = 34;
          ctx.strokeStyle = P.nodeBorder; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(sx, base - 7 * chh); ctx.lineTo(sx, base); ctx.lineTo(sx + 84, base); ctx.stroke();
          label(ctx, T('操作数栈', 'operand stack'), sx + 42, base + 20, P.muted, 12.5, 600);
          (st.ops || []).forEach((v, i) => {
            const y = base - (i + 1) * chh;
            ctx.fillStyle = i === st.ops.length - 1 ? 'rgba(62,207,142,.18)' : 'rgba(91,140,255,.1)';
            rr(ctx, sx + 1, y + 1, 82, chh - 2, 3); ctx.fill();
            label(ctx, String(v), sx + 43, y + chh / 2, i === st.ops.length - 1 ? P.ok : P.text, 14, 700);
          });
          if (st.calc) {
            label(ctx, `${st.calc[0]} ${st.c} ${st.calc[1]} = ${st.calc[2]}`, sx + 220, base - (st.ops.length) * chh + 10, P.hl, 16, 700);
          }
          label(ctx, T('注意：减法和除法不满足交换律 —— 先弹出的是「右操作数」', 'Careful: − and ÷ are not commutative — the first pop is the RIGHT operand'), env.w / 2, 318, P.warn, 12.5, 600);
        }
      });
      pl.setData(mk());
    }
  });
})();
