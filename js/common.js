/* ============ 数据结构可视化 - 通用框架 ============ */
const DSV = {
  chapters: [],
  players: [],
  redraws: [],
  lang: (typeof window !== 'undefined' && window.__DSV_LANG) || 'zh',
  /* 语言助手：T(中文, English) —— 按当前语言取值 */
  t: (zh, en) => DSV.lang === 'en' ? en : zh,
  palette: {
    bg: '#0d1220', card: '#131a2e', line: '#26304d', text: '#dfe6ff', muted: '#8b96bd',
    accent: '#5b8cff', accent2: '#9d7bff', ok: '#3ecf8e', warn: '#ffb454', bad: '#ff5d73',
    hl: '#ffd166', nodeFill: '#1c2542', nodeBorder: '#4a5b8f',
    cell: 'rgba(255,255,255,.045)', faint: 'rgba(255,255,255,.13)',
    ghost: 'rgba(255,255,255,.22)', dim: 'rgba(255,255,255,.35)',
    headText: '#aecbff', accentText: '#cdb6ff'
  },
  /* 两套画布配色：黑夜（默认）与 白天（Claude 米色暖调） */
  tokens: {
    dark: {
      bg: '#0d1220', card: '#131a2e', line: '#26304d', text: '#dfe6ff', muted: '#8b96bd',
      accent: '#5b8cff', accent2: '#9d7bff', ok: '#3ecf8e', warn: '#ffb454', bad: '#ff5d73',
      hl: '#ffd166', nodeFill: '#1c2542', nodeBorder: '#4a5b8f',
      cell: 'rgba(255,255,255,.045)', faint: 'rgba(255,255,255,.13)',
      ghost: 'rgba(255,255,255,.22)', dim: 'rgba(255,255,255,.35)',
      headText: '#aecbff', accentText: '#cdb6ff'
    },
    light: {
      bg: '#faf9f5', card: '#faf9f5', line: '#ddd5c4', text: '#29261b', muted: '#857e6c',
      accent: '#d97757', accent2: '#7d5fd3', ok: '#2f9d6c', warn: '#c07b2d', bad: '#d64550',
      hl: '#d99a26', nodeFill: '#fdfcf7', nodeBorder: '#a89d88',
      cell: 'rgba(80,70,50,.05)', faint: 'rgba(80,70,50,.17)',
      ghost: 'rgba(80,70,50,.24)', dim: 'rgba(80,70,50,.42)',
      headText: '#96662e', accentText: '#6d4fc0'
    }
  },
  applyTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('dsv-theme', t); } catch (e) { }
    Object.assign(this.palette, this.tokens[t] || this.tokens.dark);
    const b = document.getElementById('themeToggle');
    if (b) b.textContent = t === 'light' ? '🌙' : '☀️';
    this.redraws.forEach(f => { try { f(); } catch (e) { } });
    this.players.forEach(p => { try { p.render(); } catch (e) { } });
  },
  font: (s, w) => `${w || 400} ${s}px "Microsoft YaHei", "PingFang SC", sans-serif`,
  addChapter(id, title, icon, intro) {
    const ch = { id, title, icon, intro, viz: [] };
    this.chapters.push(ch);
    return ch;
  },
  addViz(ch, cfg) { ch.viz.push(cfg); }
};

/* ---------- DOM 小工具 ---------- */
function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}
function btn(label, onclick, cls) {
  const b = el('button', 'btn' + (cls ? ' ' + cls : ''), label);
  b.onclick = onclick;
  return b;
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; }
function rndInt(a, b) { return a + ((Math.random() * (b - a + 1)) | 0); }
function parseNums(s) { return s.split(/[^0-9.\-]+/).filter(x => x.length).map(Number); }
function clone(o) { return JSON.parse(JSON.stringify(o)); }

/* ---------- 画布 ---------- */
function mkCanvas(parent, w, h) {
  const dpr = window.devicePixelRatio || 1;
  const c = document.createElement('canvas');
  c.width = w * dpr; c.height = h * dpr;
  c.style.width = '100%'; c.style.maxWidth = w + 'px'; c.style.height = 'auto';
  c.style.display = 'block'; c.style.margin = '10px auto';
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  parent.appendChild(c);
  return { canvas: c, ctx, w, h };
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function arrow(ctx, x1, y1, x2, y2, color, wpx) {
  const P = DSV.palette;
  color = color || P.nodeBorder; wpx = wpx || 1.6;
  const ang = Math.atan2(y2 - y1, x2 - x1), hl = 8;
  const bx = x2 - hl * Math.cos(ang), by = y2 - hl * Math.sin(ang);
  ctx.strokeStyle = color; ctx.lineWidth = wpx;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(bx, by); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(bx - 4 * Math.sin(ang), by + 4 * Math.cos(ang));
  ctx.lineTo(bx + 4 * Math.sin(ang), by - 4 * Math.cos(ang));
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
function label(ctx, txt, x, y, color, size, w) {
  const P = DSV.palette;
  ctx.fillStyle = color || P.text; ctx.font = DSV.font(size || 13, w);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(txt, x, y);
}
function tag(ctx, txt, x, y, color, size, w) {
  const P = DSV.palette;
  ctx.fillStyle = color || P.hl; ctx.font = DSV.font(size || 12, w || 700);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(txt, x, y);
}

/* ---------- 数组条形图（排序通用） ---------- */
function drawBars(ctx, st, env) {
  const P = DSV.palette, { w, h } = env;
  const arr = st.arr, n = arr.length;
  const pad = 34, bw = Math.min(64, (w - pad * 2) / n - 6), gap = (w - pad * 2 - bw * n) / (n - 1 || 1);
  const maxv = Math.max(...arr, 1), base = h - 52, top = 40;
  ctx.clearRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const x = pad + i * (bw + gap), v = arr[i];
    const bh = Math.max(4, (v / maxv) * (base - top));
    let fill = P.nodeFill, stroke = P.nodeBorder;
    if (st.sorted && st.sorted.includes(i)) { fill = 'rgba(62,207,142,.16)'; stroke = P.ok; }
    if (st.range && i >= st.range[0] && i <= st.range[1]) { fill = 'rgba(91,140,255,.13)'; }
    if (st.compare && st.compare.includes(i)) { fill = 'rgba(255,209,102,.28)'; stroke = P.hl; }
    if (st.swap && st.swap.includes(i)) { fill = 'rgba(255,93,115,.32)'; stroke = P.bad; }
    if (st.key != null && st.key === i) { fill = 'rgba(157,123,255,.35)'; stroke = P.accent2; }
    if (st.pivot === i) { stroke = P.warn; fill = 'rgba(255,180,84,.25)'; }
    ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 1.5;
    rr(ctx, x, base - bh, bw, bh, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.text; ctx.font = DSV.font(12, 600); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(v, x + bw / 2, base - bh - 11);
    ctx.fillStyle = P.muted; ctx.font = DSV.font(11);
    ctx.fillText(i, x + bw / 2, base + 14);
  }
  if (st.range && st.rangeTag) {
    const x1 = pad + st.range[0] * (bw + gap), x2 = pad + st.range[1] * (bw + gap) + bw;
    ctx.strokeStyle = 'rgba(91,140,255,.6)'; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x1, base + 26); ctx.lineTo(x2, base + 26); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, st.rangeTag, (x1 + x2) / 2, base + 38, P.accent, 12, 600);
  }
}

/* ---------- 二叉树布局与绘制 ---------- */
function layoutTree(root) {
  // 中序位置确定 x，深度确定 y
  let ix = 0, maxd = 0;
  (function walk(n, d) {
    if (!n) return;
    walk(n.l, d + 1);
    n.x = ix++; n.y = d; maxd = Math.max(maxd, d);
    walk(n.r, d + 1);
  })(root, 0);
  return maxd + 1;
}
function drawTree(ctx, root, env, opt) {
  opt = opt || {};
  const P = DSV.palette, { w } = env, depth = opt.depth || layoutTree(root);
  const top = opt.top || 26, bot = opt.bot || 40, R = opt.R || Math.min(20, (w - 60) / (opt.count || 15) / 1.6);
  const xs = (n) => 40 + (n.x + 0.5) * ((w - 80) / (opt.slots || Math.max(1, opt.count || 15)));
  const ys = (n) => top + n.y * ((env.h - top - bot) / Math.max(1, depth - 1 || 1));
  // 边
  (function edges(n) {
    if (!n) return;
    [[n.l, 'L'], [n.r, 'R']].forEach(([c, s]) => {
      if (c) {
        const eCol = (opt.hlEdge && opt.hlEdge.from === n.id && opt.hlEdge.to === c.id) ? P.hl : (opt.treeEdge && opt.treeEdge.has(n.id + '-' + c.id) ? P.ok : P.nodeBorder);
        arrow(ctx, xs(n), ys(n) + R * 0.85, xs(c), ys(c) - R * 0.9, eCol, 1.6);
      }
      edges(c);
    });
  })(root);
  // 结点
  (function nodes(n) {
    if (!n) return;
    const x = xs(n), y = ys(n);
    let fill = P.nodeFill, stroke = P.nodeBorder, tcol = P.text;
    if (opt.current === n.id) { fill = 'rgba(255,209,102,.3)'; stroke = P.hl; }
    else if (opt.pathSet && opt.pathSet.has(n.id)) { fill = 'rgba(91,140,255,.25)'; stroke = P.accent; }
    else if (opt.doneSet && opt.doneSet.has(n.id)) { fill = 'rgba(62,207,142,.2)'; stroke = P.ok; tcol = P.ok; }
    else if (opt.hlSet && opt.hlSet.has(n.id)) { fill = 'rgba(157,123,255,.28)'; stroke = P.accent2; }
    if (opt.colorOf) { const c = opt.colorOf(n); if (c) { fill = c.fill; stroke = c.stroke; tcol = c.text || P.text; } }
    ctx.beginPath(); ctx.arc(x, y, R, 0, 7);
    ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
    label(ctx, n.label !== undefined ? n.label : n.key, x, y, tcol, n.label && String(n.label).length > 2 ? 10 : 12, 700);
    if (opt.showOrd && n.ord != null) tag(ctx, n.ord, x + R + 4, y - R - 2, P.ok, 11);
    if (opt.showTag && n.tag) tag(ctx, n.tag, x + R + 6, y - R - 4, P.warn, 11);
    nodes(n.l); nodes(n.r);
  })(root);
  return { xs, ys, R };
}

/* ---------- 图绘制（圆形布局） ---------- */
function circleLayout(n, w, h, top) {
  const cx = w / 2, cy = (top || 30) + (h - (top || 30) - 50) / 2, R = Math.min(w, h - (top || 30) - 40) / 2 - 34;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + i * 2 * Math.PI / n;
    pts.push({ x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) });
  }
  return pts;
}
function drawGraph(ctx, env, g, st, opt) {
  opt = opt || {};
  const P = DSV.palette, pts = g.pts || circleLayout(g.vex.length, env.w, env.h, opt.top);
  const R = 17;
  // 图的顶点编号按 1-based 处理（与书中 v1..vn 一致）
  const colorOf = i => {
    const v = i + 1;
    if (st.current === v) return { fill: 'rgba(255,209,102,.35)', stroke: P.hl };
    if (st.done && st.done.includes(v)) return { fill: 'rgba(62,207,142,.22)', stroke: P.ok };
    if (st.hl === v) return { fill: 'rgba(91,140,255,.3)', stroke: P.accent };
    return { fill: P.nodeFill, stroke: P.nodeBorder };
  };
  // 边
  g.edges.forEach(e => {
    const [a, b, wgt] = e;
    const inTree = st.treeSet && (st.treeSet.has(a + '-' + b) || st.treeSet.has(b + '-' + a));
    const isCur = st.curEdge && ((e[0] === st.curEdge[0] && e[1] === st.curEdge[1]) || (e[0] === st.curEdge[1] && e[1] === st.curEdge[0]));
    const reject = st.rejected && st.rejected.some(x => (x[0] === a && x[1] === b) || (x[0] === b && x[1] === a));
    let col = P.nodeBorder, wpx = 1.5, dash = null;
    if (reject) { col = 'rgba(255,93,115,.35)'; dash = [4, 4]; }
    if (inTree) { col = P.ok; wpx = 3; }
    if (isCur) { col = P.hl; wpx = 3.5; dash = null; }
    const p1 = pts[a - 1], p2 = pts[b - 1];
    ctx.strokeStyle = col; ctx.lineWidth = wpx;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    ctx.setLineDash([]);
    if (wgt != null) {
      const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
      ctx.fillStyle = P.bg;
      rr(ctx, mx - 10, my - 9, 20, 17, 5); ctx.fill();
      label(ctx, String(wgt), mx, my, isCur ? P.hl : inTree ? P.ok : P.muted, 11, 700);
    }
  });
  // 有向箭头
  if (g.directed) {
    g.edges.forEach(e => {
      const [a, b, wgt] = e;
      const p1 = pts[a - 1], p2 = pts[b - 1];
      const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy);
      const t = 1 - (R + 4) / len;
      arrow(ctx, p1.x, p1.y, p1.x + dx * t, p1.y + dy * t, P.nodeBorder, 1.5);
      if (wgt != null) {
        const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
        ctx.fillStyle = P.bg; rr(ctx, mx - 10, my - 9, 20, 17, 5); ctx.fill();
        label(ctx, String(wgt), mx, my, P.muted, 11, 700);
      }
    });
  }
  // 点
  g.vex.forEach((name, i) => {
    const p = pts[i], c = colorOf(i);
    ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, 7);
    ctx.fillStyle = c.fill; ctx.fill();
    ctx.strokeStyle = c.stroke; ctx.lineWidth = 2; ctx.stroke();
    label(ctx, name, p.x, p.y, c.stroke === P.ok ? P.ok : P.text, 12, 700);
  });
}

/* ---------- 步进播放器 ---------- */
class Player {
  constructor(cfg) {
    this.cfg = cfg;
    DSV.players.push(this);
    const P = DSV.palette;
    const meta = (cfg.host && cfg.host.__viz) || {};
    cfg.title = cfg.title || meta.title;
    cfg.desc = cfg.desc || meta.desc;
    cfg.complexity = cfg.complexity || meta.complexity;
    cfg.code = cfg.code || meta.code;
    const card = el('div', 'viz-card');
    card.appendChild(el('h3', '', cfg.title || ''));
    if (cfg.desc) card.appendChild(el('p', 'viz-desc', cfg.desc));
    if (cfg.complexity) card.appendChild(el('div', 'cx-tags', cfg.complexity));

    const bar = el('div', 'toolbar');
    (cfg.controls || []).forEach(c => bar.appendChild(c));
    this.btnPrev = btn(DSV.t('◀ 上一步', '◀ Prev'), () => this.step(-1));
    this.btnPlay = btn(DSV.t('▶ 播放', '▶ Play'), () => this.togglePlay(), 'primary');
    this.btnNext = btn(DSV.t('下一步 ▶', 'Next ▶'), () => this.step(1));
    this.btnReset = btn(DSV.t('↺ 重置', '↺ Reset'), () => this.resetData());
    bar.appendChild(this.btnPrev); bar.appendChild(this.btnPlay); bar.appendChild(this.btnNext);
    bar.appendChild(this.btnReset);
    const sel = el('select', 'btn');
    [['0.5x', 1800], ['1x', 900], ['2x', 450], ['4x', 200]].forEach(([t, v]) => {
      const o = el('option', '', t); o.value = v; sel.appendChild(o);
    });
    sel.value = 900;
    sel.onchange = () => { this.iv = +sel.value; if (this.playing) { clearInterval(this.tid); this.tid = setInterval(() => this.step(1), this.iv); } };
    bar.appendChild(sel);
    card.appendChild(bar);
    this.stepLabel = el('span', 'step-label');
    bar.appendChild(this.stepLabel);

    const cv = mkCanvas(card, cfg.w || 920, cfg.h || 400);
    this.ctx = cv.ctx; this.env = { w: cv.w, h: cv.h };
    this.info = el('div', 'viz-info');
    card.appendChild(this.info);
    if (cfg.code) {
      const codeBox = el('div', 'code-box');
      cfg.code.forEach((ln, i) => { const d = el('div', 'code-line', ln || ' '); d.dataset.i = i; codeBox.appendChild(d); });
      card.appendChild(codeBox);
      this.codeLines = codeBox.querySelectorAll('.code-line');
    }
    if (cfg.note) card.appendChild(el('div', 'viz-note', '📌 ' + cfg.note));
    cfg.host.appendChild(card);
    this.card = card;
    this.iv = 900;
    this.resetData();
  }
  setData(data) {
    this.pause();
    this.data = data;
    this.states = this.cfg.gen(clone(data));
    this.i = 0;
    this.render();
  }
  resetData() {
    this.pause();
    this.data = this.cfg.initial();
    this.states = this.cfg.gen(clone(this.data));
    this.i = 0;
    this.render();
  }
  step(d) {
    if (!this.states || !this.states.length) return;
    const ni = clamp(this.i + d, 0, this.states.length - 1);
    if (ni === this.i && d > 0) this.pause();
    this.i = ni;
    this.render();
  }
  jump(i) { this.i = clamp(i, 0, this.states.length - 1); this.render(); }
  togglePlay() {
    if (this.playing) { this.pause(); return; }
    if (this.i >= this.states.length - 1) this.i = 0;
    this.playing = true;
    this.btnPlay.textContent = '⏸ 暂停'; this.btnPlay.classList.add('playing');
    this.tid = setInterval(() => this.step(1), this.iv);
  }
  pause() {
    this.playing = false;
    if (this.btnPlay) { this.btnPlay.textContent = DSV.t('▶ 播放', '▶ Play'); this.btnPlay.classList.remove('playing'); }
    if (this.tid) clearInterval(this.tid);
  }
  render() {
    const st = this.states[this.i];
    if (!st) return;
    this.ctx.clearRect(0, 0, this.env.w, this.env.h);
    this.cfg.draw(this.ctx, st, this.env, this.data);
    this.info.innerHTML = st.msg || '';
    if (st.stat) this.info.innerHTML += `<span class="stat">${st.stat}</span>`;
    this.stepLabel.textContent = DSV.t(`第 ${this.i + 1} / ${this.states.length} 步`, `Step ${this.i + 1} / ${this.states.length}`);
    if (this.codeLines) {
      this.codeLines.forEach(l => l.classList.remove('hl'));
      if (st.line != null && this.codeLines[st.line]) this.codeLines[st.line].classList.add('hl');
    }
    if (this.playing && this.i >= this.states.length - 1) this.pause();
  }
}

/* ---------- 静态图表（无步进） ---------- */
function staticCanvas(host, w, h, draw) {
  const cv = mkCanvas(host, w, h);
  draw(cv.ctx, { w: cv.w, h: cv.h });
  return cv;
}
