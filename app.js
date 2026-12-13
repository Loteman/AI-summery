{
const D = window.COURSE;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rich = s => esc(s).replace(/\[(\d+)\]/g, '<bdi class="ref">[$1]</bdi>');
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
};
const sv = n => `--c:var(--s${n});--on:var(--o${n});--tc:var(--t${n})`;

/* order follows the data flow: stage 1, its components, stage 2, ... then the concepts */
const ITEMS = [
  ...D.stages.flatMap(s => [
    { ...s, kind: 'stage', st: s.n },
    ...D.comps.filter(c => c.st === s.n).map(c => ({ ...c, kind: 'comp', kw: D.kw[c.id] || [] }))
  ]),
  ...D.concepts.map(c => ({ ...c, kind: 'concept' }))
];
const BY = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const label = it => it.kind === 'stage' ? `שלב ${it.n}: ${it.he}` : it.en;
const LNAME = { ddd: 'מבוא ל-DDD', 'data-arch': 'ארכיטקטורת דאטה' };
const TERMS = [
  ...D.terms,
  ...D.comps.map(c => ({ l: 'data-arch', t: c.en, he: c.he, d: c.what, ref: c.id })),
  ...D.concepts.map(c => ({ l: 'data-arch', t: c.en, he: c.he, d: c.what, ref: c.id }))
].sort((a, b) => a.t.localeCompare(b.t, 'en', { sensitivity: 'base' }));

/* ---------- home ---------- */
$('#stats').innerHTML = [
  [2, 'פרקים'], [D.comps.length, 'רכיבים בארכיטקטורה'], [TERMS.length, 'מושגים במילון'], [D.quiz.length, 'שאלות תרגול']
].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('');
$('#tool-g').textContent = `${TERMS.length} מושגים בעברית ובאנגלית, עם חיפוש וסינון לפי פרק.`;
$('#pipe').innerHTML = D.stages.map(s => `<div class="seg" style="${sv(s.n)}">
  <button class="segh" data-open="${s.id}"><span>שלב ${s.n}</span><b>${esc(s.he)}</b></button>
  <div class="segc">${D.comps.filter(c => c.st === s.n).map(c => `<button data-open="${c.id}"><i>${c.n}</i><bdi>${esc(c.en)}</bdi></button>`).join('')}</div>
</div>`).join('');

/* ---------- diagram ---------- */
const W = 1240, NW = 184, NH = 104;
const POS = { 'comp-1': [0, 100], 'comp-2': [0, 280], 'comp-3': [0, 460], 'comp-4': [1, 100], 'comp-5': [1, 280], 'comp-6': [1, 460], 'comp-7': [2, 280], 'comp-8': [3, 280], 'comp-9': [4, 140], 'comp-10': [4, 420] };
const X = x => W - x;
const head = (a, b) => {
  const ux = Math.sign(b[0] - a[0]), uy = Math.sign(b[1] - a[1]);
  const bx = b[0] - ux * 11, by = b[1] - uy * 11;
  return `<polygon class="ah" points="${b[0]},${b[1]} ${bx - uy * 5.5},${by + ux * 5.5} ${bx + uy * 5.5},${by - ux * 5.5}"/>`;
};
const dia = $('#dia');
{
  let s = '';
  for (let i = 1; i < 5; i++) s += `<line class="div" x1="${X(i * 248)}" y1="16" x2="${X(i * 248)}" y2="584"/>`;
  s += D.stages.map(st => {
    const cx = X((st.n - 1) * 248 + 124);
    return `<g class="stage" data-id="${st.id}" data-open="${st.id}" tabindex="0" role="button" aria-label="${esc('שלב ' + st.n + ': ' + st.he)}" style="${sv(st.n)}"><rect class="hit" x="${cx - 104}" y="10" width="208" height="66" rx="12"/><text class="s1" x="${cx}" y="36">שלב ${st.n}</text><text class="s2" x="${cx}" y="61">${esc(st.he)}</text></g>`;
  }).join('');
  s += D.flows.map(f => {
    const p = f.pts.map(([x, y]) => [X(x), y]);
    const d = 'M' + p.map(q => q.join(' ')).join(' L');
    const lx = X(f.l[0]), ly = f.l[1], w = f.label.length * 7 + 24;
    return `<g class="flow" data-id="${f.id}"><path class="ln" d="${d}"/>${head(p[p.length - 2], p[p.length - 1])}${f.both ? head(p[1], p[0]) : ''}<g class="lbl" data-open="${f.ref}" tabindex="0" role="button" aria-label="${esc(f.label)}"><rect x="${lx - w / 2}" y="${ly - 13}" width="${w}" height="26" rx="13"/><text x="${lx}" y="${ly}">${esc(f.label)}</text></g></g>`;
  }).join('');
  s += D.comps.map(c => {
    const [col, y] = POS[c.id], cx = X(col * 248 + 124), x = cx - NW / 2;
    return `<g class="node" data-id="${c.id}" data-open="${c.id}" tabindex="0" role="button" aria-label="${esc(c.n + '. ' + c.en + ' — ' + c.he)}" style="${sv(c.st)}"><rect class="box" x="${x}" y="${y}" width="${NW}" height="${NH}" rx="14"/><circle class="num" cx="${x + NW - 26}" cy="${y}" r="15"/><text class="nt" x="${x + NW - 26}" y="${y}">${c.n}</text><text class="t1" x="${cx}" y="${y + 40}">${esc(c.en)}</text><text class="t2" x="${cx}" y="${y + 64}">${esc(c.he)}</text><text class="t3" x="${cx}" y="${y + 87}">${esc(c.tag)}</text></g>`;
  }).join('');
  dia.innerHTML = s;
}
let fitted = false;
function fitLabels() {
  if (fitted) return;
  requestAnimationFrame(() => {
    $$('.lbl', dia).forEach(g => {
      const t = $('text', g), r = $('rect', g), w = t.getComputedTextLength();
      if (w > 0) { fitted = true; r.setAttribute('x', +t.getAttribute('x') - w / 2 - 12); r.setAttribute('width', w + 24); }
    });
  });
}
function hl(nodes = [], flows = []) {
  const on = new Set([...nodes, ...flows]);
  dia.classList.toggle('dim', on.size > 0);
  $$('[data-id]', dia).forEach(g => g.classList.toggle('on', on.has(g.dataset.id)));
}

/* ---------- scenarios ---------- */
let sc = null, si = 0;
const FREE = 'לחצו על רכיב, על כותרת של שלב או על תווית של חץ כדי לפתוח הסבר מפורט. בחרו מסלול למעלה כדי לראות צעד אחר צעד איך הנתונים זורמים.';
const TOUR = { id: 'stages', name: 'סיור בחמשת השלבים', steps: D.stages.map(s => ({
  n: [s.id, ...D.comps.filter(c => c.st === s.n).map(c => c.id)], f: D.stageFlows[s.id] || [],
  head: `שלב ${s.n}: ${s.he}`, t: s.what, open: s.id
})) };
const SCEN = [TOUR, ...D.scenarios];
$('#modes').innerHTML = '<span>מצב:</span><button class="chip" data-mode="" aria-pressed="true">חקירה חופשית</button>' +
  SCEN.map(s => `<button class="chip" data-mode="${s.id}" aria-pressed="false">${s === TOUR ? '' : 'מסלול: '}${esc(s.name)}</button>`).join('');
function renderStep() {
  if (!sc) { $('#stepbar').innerHTML = ''; $('#stepnav').hidden = true; $('#steptxt').textContent = FREE; hl(); return; }
  const st = sc.steps[si];
  $('#stepbar').innerHTML = sc.steps.map((_, i) => `<span class="${i < si ? 'past' : i === si ? 'cur' : ''}"></span>`).join('');
  $('#steptxt').innerHTML = (st.head ? `<b>${esc(st.head)}</b>${rich(st.t)} <button class="more" data-open="${st.open}">פירוט השלב</button>`
    : `<b>${st.n.map(id => `<bdi>${esc(BY[id].en)}</bdi>`).join(' + ')}</b>${esc(st.t)}`);
  $('#sc').textContent = `צעד ${si + 1} מתוך ${sc.steps.length}`;
  $('#sp').disabled = si === 0;
  $('#sn').disabled = si === sc.steps.length - 1;
  $('#stepnav').hidden = false;
  hl(st.n, st.f);
}
$('#modes').addEventListener('click', e => {
  const b = e.target.closest('[data-mode]');
  if (!b) return;
  sc = SCEN.find(s => s.id === b.dataset.mode) || null;
  si = 0;
  dq.value = ''; $('#dqn').textContent = '';
  $$('[data-mode]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  renderStep();
});
$('#sp').addEventListener('click', () => { if (sc && si > 0) { si--; renderStep(); } });
$('#sn').addEventListener('click', () => { if (sc && si < sc.steps.length - 1) { si++; renderStep(); } });

/* ---------- concepts ---------- */
const crow = $('#crow');
crow.innerHTML = D.concepts.map(c => `<button class="chip" data-open="${c.id}" data-hl="${c.id}" style="${sv(c.st)}"><i class="dot"></i><bdi>${esc(c.en)}</bdi></button>`).join('');
const hlc = e => { const b = e.target.closest('[data-hl]'); if (b) { const c = BY[b.dataset.hl]; hl(c.nodes, c.flows); } };
const dq = $('#dq');
const unhl = () => (dq.value.trim() ? find() : sc ? renderStep() : hl());
crow.addEventListener('mouseover', hlc);
crow.addEventListener('focusin', hlc);
crow.addEventListener('mouseleave', unhl);
crow.addEventListener('focusout', unhl);

/* live search that marks matching components, stages, concepts and arrows on the diagram */
function find() {
  const k = dq.value.trim().toLowerCase();
  if (!k) { $('#dqn').textContent = ''; return sc ? renderStep() : hl(); }
  const has = (...a) => a.flat().join(' ').toLowerCase().includes(k);
  const nodes = new Set(), flows = new Set();
  D.comps.forEach(c => { if (has(c.en, c.he, c.tag, c.what, D.kw[c.id] || [], String(c.n))) nodes.add(c.id); });
  D.stages.forEach(s => { if (has(s.he, s.en, 'שלב ' + s.n)) { nodes.add(s.id); D.comps.filter(c => c.st === s.n).forEach(c => nodes.add(c.id)); } });
  D.concepts.forEach(c => { if (has(c.en, c.he, c.cat)) { c.nodes.forEach(n => nodes.add(n)); c.flows.forEach(f => flows.add(f)); } });
  D.flows.forEach(f => { if (has(f.label)) flows.add(f.id); });
  const n = [...nodes].filter(id => id.startsWith('comp')).length;
  $('#dqn').textContent = nodes.size || flows.size ? `סומנו ${n} רכיבים ו-${flows.size} חצים` : 'לא נמצאה התאמה בדיאגרמה';
  hl([...nodes], [...flows]);
  if (!nodes.size && !flows.size) dia.classList.add('dim');
}
dq.addEventListener('input', find);

const row = (it, first) => `<tr><td>${first}</td><td>${rich(it.what)}</td><td>${rich(it.why)}</td><td>${rich(it.role)}</td></tr>`;
$('#ctable').innerHTML = `<thead><tr><th>רכיב</th><th>מהו</th><th>למה צריך אותו</th><th>נוסף</th></tr></thead><tbody>${
  D.comps.map(c => row(c, `<button class="tlink" data-open="${c.id}" style="${sv(c.st)}"><i>${c.n}</i><bdi>${esc(c.en)}</bdi></button>`)).join('')
}</tbody>`;
$('#ktable').innerHTML = `<thead><tr><th>מושג</th><th>מהו</th><th>למה צריך אותו</th><th>נוסף</th></tr></thead><tbody>${
  D.concepts.map(c => row(c, `<button class="tlink" data-open="${c.id}" style="${sv(c.st)}"><i class="dot"></i><bdi>${esc(c.en)}</bdi></button><span class="en">${esc(c.he)}</span>`)).join('')
}</tbody>`;

/* ---------- detail dialog ---------- */
const dlg = $('#dlg');
let cur = -1;
function renderDlg() {
  const it = ITEMS[cur];
  dlg.setAttribute('style', sv(it.st));
  $('#dlg-k').innerHTML = '<i class="dot"></i>' + esc(it.kind === 'stage' ? `שלב ${it.n} מתוך ${D.stages.length}` : it.kind === 'comp' ? `רכיב ${it.n} · שלב ${it.st}: ${BY['stage-' + it.st].he}` : it.cat);
  $('#dlg-t').textContent = label(it);
  $('#dlg-s').textContent = it.kind === 'stage' ? `${it.en} — ${it.sub}` : it.he;
  $('#dlg-st').innerHTML = D.stages.map(s => `<button data-open="${s.id}" style="${sv(s.n)}"${it.kind !== 'concept' && it.st === s.n ? ' aria-current="step"' : ''} aria-label="${esc('שלב ' + s.n + ': ' + s.he)}"><b>${s.n}</b><span>${esc(s.he)}</span></button>`).join('');
  const comps = it.kind === 'stage' ? D.comps.filter(c => c.st === it.n) : [];
  $('#dlg-b').innerHTML = [['מהו', it.what], ['למה צריך אותו', it.why], [it.kind === 'stage' ? 'איך זה עובד' : 'נוסף', it.role]]
    .map(([k, v]) => `<dt>${k}</dt><dd>${rich(v)}</dd>`).join('') +
    (comps.length ? `<dt>הרכיבים בשלב</dt><dd><div class="chips">${comps.map(c => `<button class="chip" data-open="${c.id}" style="${sv(c.st)}"><i class="dot"></i><bdi>${esc(c.en)}</bdi></button>`).join('')}</div></dd>` : '') +
    (it.kw && it.kw.length ? `<dt>מילות מפתח מהדיאגרמה</dt><dd><ul class="kwl">${it.kw.map(k => `<li>${esc(k)}</li>`).join('')}</ul></dd>` : '');
  const rel = (it.related || []).filter(r => BY[r] && !comps.some(c => c.id === r));
  $('#dlg-r').innerHTML = rel.length ? `<p>קשור ל:</p><div class="chips">${rel.map(r => `<button class="chip" data-open="${r}" style="${sv(BY[r].st)}"><i class="dot"></i><bdi>${esc(label(BY[r]))}</bdi></button>`).join('')}</div>` : '';
  const nb = d => ITEMS[(cur + d + ITEMS.length) % ITEMS.length];
  $('#dlg-p').innerHTML = `הקודם: <bdi>${esc(label(nb(-1)))}</bdi>`;
  $('#dlg-n').innerHTML = `הבא: <bdi>${esc(label(nb(1)))}</bdi>`;
  $('#dlg-c').textContent = `${cur + 1} / ${ITEMS.length}`;
}
function openItem(id) {
  const i = ITEMS.findIndex(x => x.id === id);
  if (i < 0) return;
  cur = i;
  renderDlg();
  if (!dlg.open) { try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); } }
  $('.dlg', dlg).scrollTop = 0;
  dlg.scrollTop = 0;
}
const step = d => { cur = (cur + d + ITEMS.length) % ITEMS.length; renderDlg(); };
$('#dlg-p').addEventListener('click', () => step(-1));
$('#dlg-n').addEventListener('click', () => step(1));
$('#dlg-x').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('keydown', e => {
  if (e.target.closest('input')) return;
  if (e.key === 'ArrowLeft') step(1);
  if (e.key === 'ArrowRight') step(-1);
});

/* ---------- global clicks / keys ---------- */
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]');
  if (o) { openItem(o.dataset.open); return; }
  const g = e.target.closest('[data-go]');
  if (g) { const t = document.getElementById(g.dataset.go); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
});
document.addEventListener('keydown', e => {
  const t = e.target;
  if ((e.key === 'Enter' || e.key === ' ') && t instanceof Element && t.matches('g[data-open]')) { e.preventDefault(); openItem(t.dataset.open); }
});

/* ---------- progress ---------- */
const done = store.get('aie-done', {});
$$('[data-done]').forEach(cb => {
  cb.checked = !!done[cb.dataset.done];
  cb.addEventListener('change', () => {
    done[cb.dataset.done] = cb.checked;
    store.set('aie-done', done);
    $$(`[data-done="${cb.dataset.done}"]`).forEach(x => { x.checked = cb.checked; });
  });
});

/* ---------- code ---------- */
const hlPy = src => {
  const re = /(#[^\n]*)|("[^"\n]*")|(@\w+[^\n]*)|\b(from|import|class|def|return|if|raise|for|in|not|self|None|True|False)\b/g;
  let out = '', last = 0, m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index));
    out += `<span class="${m[1] ? 'cm' : m[2] ? 'str' : m[3] ? 'dec' : 'kw'}">${esc(m[0])}</span>`;
    last = re.lastIndex;
  }
  return out + esc(src.slice(last));
};
const py = $('#pycode');
py.innerHTML = hlPy(py.textContent);
$$('[data-copy]').forEach(b => b.addEventListener('click', () => {
  const txt = document.getElementById(b.dataset.copy).textContent;
  const reset = () => setTimeout(() => { b.textContent = 'העתקה'; }, 1800);
  const fail = () => { b.textContent = 'ההעתקה נחסמה'; reset(); };
  try { navigator.clipboard.writeText(txt).then(() => { b.textContent = 'הועתק'; reset(); }, fail); } catch (e) { fail(); }
}));

/* ---------- glossary ---------- */
let gl = 'all';
const q = $('#q'), gq = $('#gq');
const mark = (s, k) => {
  const e = esc(s);
  if (!k) return e;
  const re = new RegExp(esc(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  return e.replace(re, x => `<mark>${x}</mark>`);
};
function renderGloss() {
  const k = gq.value.trim().toLowerCase();
  const list = TERMS.filter(x => (gl === 'all' || x.l === gl) && (!k || `${x.t} ${x.he} ${x.d}`.toLowerCase().includes(k)));
  $('#gcount').textContent = list.length ? `${list.length} מושגים` : '';
  $('#glist').innerHTML = list.length ? list.map(x => `<article class="term">
    <h3><bdi>${mark(x.t, k)}</bdi></h3><p class="he">${mark(x.he, k)}</p><p>${mark(x.d, k)}</p>
    <p class="tf"><a href="#${x.l}">${LNAME[x.l]}</a>${x.ref ? `<button class="more" data-open="${x.ref}">פירוט מלא</button>` : ''}</p>
  </article>`).join('') : `<p class="empty">לא נמצא מושג שמתאים ל"${esc(gq.value.trim())}". נסו מילה אחרת, בעברית או באנגלית.</p>`;
}
$('#gf').addEventListener('click', e => {
  const b = e.target.closest('[data-gl]');
  if (!b) return;
  gl = b.dataset.gl;
  $$('[data-gl]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  renderGloss();
});
q.addEventListener('input', () => {
  gq.value = q.value;
  if (location.hash !== '#glossary') location.hash = 'glossary';
  renderGloss();
});
gq.addEventListener('input', () => { q.value = gq.value; renderGloss(); });

/* ---------- flashcards ---------- */
let deck = [], fi = 0, flip = false, fl = 'all';
const known = new Set(store.get('aie-known', []));
function renderCard() {
  const x = deck[fi];
  $('#fcard').classList.toggle('flip', flip);
  $('#fc-front').innerHTML = `<span class="lab">${LNAME[x.l]}</span><b><bdi>${esc(x.t)}</bdi></b><span>${esc(x.he)}</span>`;
  $('#fc-back').innerHTML = `<span class="lab"><bdi>${esc(x.t)}</bdi> · ${esc(x.he)}</span><span class="def">${esc(x.d)}</span>`;
  $('#fc-front').hidden = flip;
  $('#fc-back').hidden = !flip;
  $('#fc-pos').textContent = `כרטיס ${fi + 1} מתוך ${deck.length}`;
  $('#fc-k').setAttribute('aria-pressed', String(known.has(x.t)));
  const n = deck.filter(d => known.has(d.t)).length;
  $('#fc-known').textContent = n ? `${n} מתוך ${deck.length} סומנו כ"ידוע לי".` : 'סמנו "ידוע לי" על מושגים ששולטים בהם, כדי לדעת על מה עוד לחזור.';
}
function buildDeck(shuffle) {
  deck = TERMS.filter(x => fl === 'all' || x.l === fl);
  if (shuffle) for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  fi = 0; flip = false; renderCard();
}
$('#fcard').addEventListener('click', () => { flip = !flip; renderCard(); });
$('#fc-flip').addEventListener('click', () => { flip = !flip; renderCard(); });
$('#fc-prev').addEventListener('click', () => { fi = (fi - 1 + deck.length) % deck.length; flip = false; renderCard(); });
$('#fc-next').addEventListener('click', () => { fi = (fi + 1) % deck.length; flip = false; renderCard(); });
$('#fc-shuf').addEventListener('click', () => buildDeck(true));
$('#fc-k').addEventListener('click', () => {
  const t = deck[fi].t;
  if (known.has(t)) known.delete(t); else known.add(t);
  store.set('aie-known', [...known]);
  renderCard();
});
$('#ff').addEventListener('click', e => {
  const b = e.target.closest('[data-fl]');
  if (!b) return;
  fl = b.dataset.fl;
  $$('[data-fl]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  buildDeck(false);
});

/* ---------- quiz ---------- */
let ans = {};
function score() {
  const n = Object.keys(ans).length, ok = Object.values(ans).filter(Boolean).length, all = D.quiz.length;
  let best = store.get('aie-best', 0);
  if (n === all && ok > best) { best = ok; store.set('aie-best', ok); }
  $('#qscore').innerHTML = n ? `<b>${ok}</b> נכונות מתוך ${n} שנענו` + (n === all ? ' · סיימת את המבחן' : ` · עוד ${all - n} שאלות`) + (best ? ` · שיא: ${best}/${all}` : '')
    : `${all} שאלות על שני הפרקים${best ? ` · שיא: ${best}/${all}` : ''}`;
  $('#qbar').style.width = (n / all * 100) + '%';
}
function renderQuiz() {
  ans = {};
  $('#quiz').innerHTML = D.quiz.map((x, i) => `<li class="qq" data-i="${i}"><p class="qt">${esc(x.q)}</p>
    <div class="opts">${x.o.map((o, j) => `<button class="opt" data-j="${j}">${esc(o)}</button>`).join('')}</div>
    <p class="why" hidden></p></li>`).join('');
  score();
}
$('#quiz').addEventListener('click', e => {
  const b = e.target.closest('.opt');
  if (!b) return;
  const li = b.closest('.qq'), i = +li.dataset.i, x = D.quiz[i], j = +b.dataset.j;
  if (i in ans) return;
  ans[i] = j === x.a;
  $$('.opt', li).forEach((o, k) => { o.disabled = true; if (k === x.a) o.classList.add('ok'); else if (k === j) o.classList.add('bad'); });
  const w = $('.why', li);
  w.hidden = false;
  w.innerHTML = `<b>${j === x.a ? 'נכון.' : 'לא בדיוק.'}</b> ${esc(x.w)}`;
  score();
});
$('#qreset').addEventListener('click', renderQuiz);

/* ---------- routing ---------- */
const VIEWS = ['home', 'ddd', 'data-arch', 'glossary', 'practice'];
let view = '';
function route() {
  const h = location.hash.slice(1);
  const v = VIEWS.includes(h) ? h : 'home';
  $$('[data-view]').forEach(s => { s.hidden = s.dataset.view !== v; });
  $$('[data-nav]').forEach(a => { if (a.dataset.nav === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (v !== view) { view = v; window.scrollTo(0, 0); }
  if (v === 'data-arch') fitLabels();
}
addEventListener('hashchange', route);

renderStep();
renderGloss();
buildDeck(false);
renderQuiz();
route();
}
