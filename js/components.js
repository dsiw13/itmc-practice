/* Shared web components used by EVERY problem (exam, diagnostic, practice, review):
   <scratch-pad>   – drawing area: Apple Pencil / pen / mouse / finger (palm rejection once a pen is seen)
   <itmc-question> – prompt (semi-bold italic), answer input (MC or fill-in), "Scratch" button, feedback */
(function () {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const COLORS = ['#1b1f3b', '#1d5bd6', '#d62d2d', '#1a8f4c'];

  class ScratchPad extends HTMLElement {
    connectedCallback() {
      if (this._init) return;
      this._init = true;
      this.strokes = [];
      this.color = COLORS[0];
      this.tool = 'pen';
      this._penSeen = false;
      this.innerHTML = `
        <div class="pad-bar">
          <button type="button" data-tool="pen" class="on" aria-label="Pen">✏️ Pen</button>
          <button type="button" data-tool="eraser" aria-label="Eraser">🧽 Eraser</button>
          ${COLORS.map((c, i) => `<button type="button" class="swatch${i ? '' : ' on'}" data-color="${c}" style="--c:${c}" aria-label="Colour ${i + 1}"></button>`).join('')}
          <button type="button" data-act="undo">↩︎ Undo</button>
          <button type="button" data-act="clear">🗑 Clear all</button>
          <span class="pad-hint">Write with Apple Pencil, mouse or finger</span>
        </div>
        <div class="pad-wrap"><canvas></canvas></div>`;
      this.canvas = this.querySelector('canvas');
      this.ctx = this.canvas.getContext('2d');
      this.querySelector('.pad-bar').addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.tool) { this.tool = b.dataset.tool; this._mark('[data-tool]', b); }
        if (b.dataset.color) { this.color = b.dataset.color; this.tool = 'pen'; this._mark('.swatch', b); this._mark('[data-tool]', this.querySelector('[data-tool=pen]')); }
        if (b.dataset.act === 'clear') { this.strokes = []; this.redraw(); }
        if (b.dataset.act === 'undo') { this.strokes.pop(); this.redraw(); }
      });
      this._bindDraw();
      new ResizeObserver(() => this.resize()).observe(this.querySelector('.pad-wrap'));
    }
    _mark(sel, el) { this.querySelectorAll(sel).forEach((x) => x.classList.toggle('on', x === el)); }
    resize() {
      const w = this.querySelector('.pad-wrap').clientWidth, h = this.querySelector('.pad-wrap').clientHeight;
      if (!w || !h) return;
      const dpr = window.devicePixelRatio || 1;
      this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
      this.canvas.style.width = w + 'px'; this.canvas.style.height = h + 'px';
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.redraw();
    }
    _seg(s, a, b) {
      const c = this.ctx;
      c.globalCompositeOperation = s.eraser ? 'destination-out' : 'source-over';
      c.strokeStyle = s.eraser ? '#000' : s.color;
      c.lineWidth = s.eraser ? 22 : 2.2 + (b[2] || 0.5) * 3;
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
    }
    redraw() {
      const c = this.ctx;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.canvas.width, this.canvas.height);
      const dpr = window.devicePixelRatio || 1; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.lineCap = 'round'; c.lineJoin = 'round';
      this.strokes.forEach((s) => {
        if (s.pts.length === 1) this._seg(s, s.pts[0], [s.pts[0][0] + 0.01, s.pts[0][1], s.pts[0][2]]);
        for (let i = 1; i < s.pts.length; i++) this._seg(s, s.pts[i - 1], s.pts[i]);
      });
    }
    _pt(e) { const r = this.canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, e.pointerType === 'pen' ? e.pressure || 0.5 : 0.5]; }
    _bindDraw() {
      const cv = this.canvas;
      cv.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'pen') this._penSeen = true;
        if (e.pointerType === 'touch' && this._penSeen) return; // palm rejection
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        cv.setPointerCapture(e.pointerId);
        this._cur = { eraser: this.tool === 'eraser', color: this.color, pts: [this._pt(e)], id: e.pointerId };
        this.strokes.push(this._cur);
        this.redraw();
      });
      cv.addEventListener('pointermove', (e) => {
        if (!this._cur || e.pointerId !== this._cur.id) return;
        e.preventDefault();
        const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
        (evs.length ? evs : [e]).forEach((ev) => {
          const p = this._pt(ev), prev = this._cur.pts[this._cur.pts.length - 1];
          this._cur.pts.push(p);
          this._seg(this._cur, prev, p);
        });
      });
      const end = (e) => { if (this._cur && e.pointerId === this._cur.id) this._cur = null; };
      cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
      cv.addEventListener('contextmenu', (e) => e.preventDefault());
    }
  }
  customElements.define('scratch-pad', ScratchPad);

  class ItmcQuestion extends HTMLElement {
    /* opts: { q, mode:'exam'|'practice'|'review', value, onChange, badge } */
    setup(opts) {
      this.q = opts.q; this.mode = opts.mode; this.value = opts.value; this.onChange = opts.onChange || (() => {});
      const q = this.q, L = 'ABCDEFGH';
      this.classList.add('q-card');
      this.innerHTML = `
        <div class="q-head">
          <span class="q-no">${q.part === 0 ? 'Problem ' : 'Question '}${q.no}</span>
          ${opts.badge ? `<span class="q-badge">${esc(opts.badge)}</span>` : ''}
          <span class="q-topic">${esc(q.topicName || ((ITMC.TOPICS.find((t) => t.id === q.topic) || {}).name || ''))}</span>
          <button type="button" class="btn-scratch" aria-expanded="false">✎ Scratch</button>
        </div>
        <p class="q-prompt">${this.mode === 'exam' || q.noHighlight ? esc(q.text) : ITMC.highlight(q.text)}</p>
        ${q.svg ? `<div class="q-fig">${q.svg}</div>` : ''}
        ${q.img ? `<div class="q-fig"><img src="${esc(q.img)}" alt="Figure for this question"></div>` : ''}
        <div class="q-answer"></div>
        <div class="q-actions"></div>
        <div class="q-feedback" hidden></div>
        <div class="q-pad" hidden><scratch-pad></scratch-pad></div>`;
      const ans = this.querySelector('.q-answer');
      if (q.type === 'mc') {
        ans.innerHTML = q.options.map((o, i) => `<label class="opt"><input type="radio" name="${q.id}" value="${i}"><span class="opt-k">${L[i]}</span><span class="opt-t">${esc(o)}</span></label>`).join('');
        ans.addEventListener('change', (e) => this._set(Number(e.target.value)));
      } else {
        ans.innerHTML = `<label class="fill"><span>Answer:</span><input type="text" inputmode="numeric" autocomplete="off" placeholder="${esc(q.hint)}"></label>`;
        ans.querySelector('input').addEventListener('input', (e) => this._set(e.target.value.trim() === '' ? undefined : e.target.value.trim()));
      }
      const act = this.querySelector('.q-actions');
      if (this.mode === 'exam') act.innerHTML = '<button type="button" class="link btn-clear">Leave this one blank</button>';
      if (this.mode === 'practice') act.innerHTML = '<button type="button" class="btn primary btn-check">Check answer</button>';
      act.addEventListener('click', (e) => {
        if (e.target.closest('.btn-clear')) this._set(undefined, true);
        if (e.target.closest('.btn-check')) this.reveal();
      });
      this.querySelector('.btn-scratch').addEventListener('click', () => this.togglePad());
      this._paint();
      if (this.mode === 'review') this.reveal();
    }
    togglePad(force) {
      const box = this.querySelector('.q-pad'), btn = this.querySelector('.btn-scratch');
      const open = force === undefined ? box.hidden : force;
      box.hidden = !open; btn.setAttribute('aria-expanded', String(open)); btn.classList.toggle('on', open); this.classList.toggle('pad-open', open);
      if (open) requestAnimationFrame(() => { const p = box.querySelector('scratch-pad'); p.resize(); });
    }
    _set(v, silent) {
      this.value = v; this._paint();
      this.onChange(v);
    }
    _paint() {
      const q = this.q, v = this.value;
      if (q.type === 'mc') this.querySelectorAll('input[type=radio]').forEach((i) => { i.checked = v !== undefined && Number(i.value) === v; });
      else { const i = this.querySelector('.fill input'); if (i && document.activeElement !== i) i.value = v === undefined ? '' : v; }
      this.classList.toggle('answered', v !== undefined);
    }
    reveal() {
      const q = this.q, fb = this.querySelector('.q-feedback');
      const ok = ITMC.isCorrect(q, this.value), blank = ITMC.isBlank(this.value);
      this.classList.remove('is-ok', 'is-bad', 'is-blank');
      this.classList.add(ok ? 'is-ok' : blank ? 'is-blank' : 'is-bad');
      this.querySelectorAll('.opt').forEach((o, i) => {
        o.classList.toggle('right', q.options && q.options[i] === q.ans);
        o.classList.toggle('wrong', this.value === i && q.options[i] !== q.ans);
      });
      this.querySelectorAll('input').forEach((i) => (i.disabled = this.mode === 'review'));
      fb.hidden = false;
      const res = q.part ? ITMC.qResult(q, this.value) : null;
      const mine = this.mode === 'review' ? `<div>Your answer: <b>${esc(ITMC.showAnswer(q, this.value))}</b></div>` : '';
      fb.innerHTML = `<strong>${ok ? '✅ Correct!' : blank ? '⚪ Not answered.' : '❌ Not correct.'}</strong>${res ? ` <span class="pts">${res.pts > 0 ? '+' : ''}${res.pts} / ${res.max} points</span>` : ''}${mine}<div>Correct answer: <b>${esc(ITMC.showCorrect(q))}</b></div><div class="why">${esc(q.explain)}</div>`;
      if (this.mode === 'practice') this.onChange(this.value, true);
    }
  }
  customElements.define('itmc-question', ItmcQuestion);

  /* tap / click / keyboard-focus a highlighted word -> pop-up with its explanation */
  let pop = null, popFor = null;
  const hidePop = () => { if (pop) { pop.remove(); pop = null; popFor = null; } };
  function showPop(btn) {
    if (popFor === btn) return;
    hidePop();
    const [term, def, ex] = ITMC.GLOSSARY[Number(btn.dataset.g)];
    pop = document.createElement('div');
    pop.className = 'term-pop'; pop.setAttribute('role', 'tooltip');
    pop.innerHTML = `<b>${esc(term)}</b><div>${esc(def)}</div><em>“${esc(ex)}”</em>`;
    document.body.appendChild(pop); popFor = btn;
    const r = btn.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    let left = Math.min(Math.max(8, r.left + r.width / 2 - pw / 2), window.innerWidth - pw - 8);
    let top = r.bottom + 8;
    if (top + ph > window.innerHeight - 8 && r.top - ph - 8 > 8) top = r.top - ph - 8;
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.term');
    if (b) { popFor === b ? hidePop() : showPop(b); } else hidePop();
  });
  document.addEventListener('focusin', (e) => { const b = e.target.closest && e.target.closest('.term'); if (b) showPop(b); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hidePop(); });
  window.addEventListener('scroll', hidePop, { passive: true });
  window.addEventListener('hashchange', hidePop);
})();
