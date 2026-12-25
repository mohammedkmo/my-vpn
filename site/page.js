'use strict';
const root = document.documentElement, $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)');
$('theme').addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { } });

// ---- the line: tangled on its way in, calm and green on its way out
const stage = $('stage'), bar = $('bar'), tangle = $('tangle'), out = [$('calm'), $('pulse')], rtl = root.dir === 'rtl';
let g = null;
function measure() {
  const s = stage.getBoundingClientRect(), b = bar.getBoundingClientRect(), W = s.width, tall = innerWidth <= 820;
  if (tall) {   // on a phone the line runs from the headline down through the bar
    const x = W / 2, a = $('title').getBoundingClientRect().bottom - s.top + 14, z = $('go').getBoundingClientRect().top - s.top - 16;
    g = { len: b.top - s.top - a, amp: Math.min(46, W * .13), at: (u, v) => [x + v, a + u] };
    line([x, b.bottom - s.top], [x, z]);
  } else {
    const y = b.top - s.top + b.height / 2, start = rtl ? W : 0, dir = rtl ? -1 : 1, near = b.left - s.left, far = b.right - s.left, side = rtl ? W - far : near;
    g = { len: side + 30, amp: Math.min(78, side * .3), at: (u, v) => [start + dir * (u - 30), y + v] };
    line([rtl ? near : far, y], [rtl ? -10 : W + 10, y]);
  }
  draw(performance.now());
}
function line(a, b) {   // the calm line, with the shield halfway along what can be seen of it
  out.forEach(p => p.setAttribute('d', `M${a}L${b}`));
  const size = innerWidth <= 820 ? 2.1 : 3, x = (a[0] + b[0]) / 2 - 12 * size, y = (a[1] + b[1]) / 2 - 12 * size;
  $('shield').setAttribute('transform', `translate(${x} ${y}) scale(${size})`);
}
function draw(t) {   // one pen stroke: loops that swell in the middle and pull tight before the bar
  if (!g) return; const n = 520, k = t / 6000, turns = 7 * Math.PI * 2; let d = '';
  for (let i = 0; i <= n; i++) {
    const p = i / n, a = p * turns + Math.sin(p * 9 + k) * .5, r = g.amp * Math.pow(Math.sin(Math.PI * Math.pow(p, .85)), 1.6) * (.78 + .22 * Math.sin(p * 17 - k * 1.3));
    const [x, y] = g.at(p * g.len - r * .8 * Math.sin(a), r * (Math.cos(a) * .95 + .16 * Math.sin(p * 11 + k)));
    d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1);
  }
  tangle.setAttribute('d', d);
}
new ResizeObserver(measure).observe(stage); document.fonts.ready.then(measure); measure();
if (!still.matches) (function move(t) { if (!document.hidden) draw(t); requestAnimationFrame(move); })(performance.now());

// ---- the prompt types itself in, once
const typed = $('typed'), words = typed.textContent;
if (!still.matches) { let i = 0; typed.textContent = ''; const step = () => { typed.textContent = words.slice(0, ++i); if (i < words.length) setTimeout(step, 34); }; setTimeout(step, 350); }

// ---- copying
let timer;
const say = $('say'), before = say.textContent, write = () => navigator.clipboard.writeText($('prompt').textContent.trim() + '\n');
function copied() {
  stage.classList.remove('sent'); void stage.offsetWidth; stage.classList.add('sent'); say.textContent = say.dataset.then;
  clearTimeout(timer); timer = setTimeout(() => { stage.classList.remove('sent'); say.textContent = before; }, 6000);
}
$('copy').addEventListener('click', async () => {
  try { await write(); } catch (e) { $('sheet-prompt').showModal(); return getSelection().selectAllChildren($('prompt')); }   // copying is blocked: show the text, selected
  copied();
});
document.querySelectorAll('[data-copy]').forEach(a => a.addEventListener('click', () => { try { write().then(copied, () => { }); } catch (e) { } }));   // the link itself opens the chat
$('copycode').addEventListener('click', async e => { const b = e.currentTarget, was = b.textContent; try { await navigator.clipboard.writeText($('commands').textContent.trim() + '\n'); b.textContent = b.dataset.done; setTimeout(() => { b.textContent = was; }, 2500); } catch (x) { getSelection().selectAllChildren($('commands')); } });

// ---- sheets
document.addEventListener('click', e => { const o = e.target.closest('[data-open]'); if (o) $(o.dataset.open).showModal(); else if (e.target.closest('[data-close]') || e.target.tagName === 'DIALOG') e.target.closest('dialog').close(); });
