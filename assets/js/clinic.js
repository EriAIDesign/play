import { onLang, t, tf, tr } from './i18n.js';

const ISSUES = {
  banner: { problem: '割り込みバナーが入力欄を隠している', fix: '閉じるボタンに頼らず、入力の邪魔をしない位置に小さく置く' },
  contrast: { problem: '見出しが薄くて読めない（コントラスト比 約1.6:1）', fix: '文字と背景のコントラストを4.5:1以上に' },
  label: { problem: 'プレースホルダーだけで、入力中に何の欄か分からない', fix: 'ラベルは欄の外に常に表示する' },
  error: { problem: '赤い枠だけで、何がダメなのか分からない', fix: '色だけに頼らず、アイコンと言葉で直し方まで伝える' },
  target: { problem: 'チェックボックスが小さすぎて押せない（約10px）', fix: 'タップ領域は44×44pt以上。文字ごと押せるように' },
  priority: { problem: 'ボタンの強さが逆。「OK」「キャンセル」も曖昧', fix: '主な行動を1つだけ強く、動詞のラベルで「登録する」' },
};
const ORDER = ['banner', 'contrast', 'label', 'error', 'target', 'priority'];
const START_SCORE = 28;

export function initClinic({ reducedMotion, siteUrl }) {
  const $ = (id) => document.getElementById(id);
  const phone = $('cx-phone');
  const screen = $('cx-screen');
  const list = $('cx-list');
  const empty = $('cx-empty');
  const timeEl = $('cx-time');
  const meter = $('cx-meter');
  const fill = $('cx-meter-fill');
  const scoreEl = $('cx-score');
  const foundEl = $('cx-found');
  const cert = $('cx-cert');
  const cursor = $('cx-cursor');
  const autoBtn = $('cx-auto');
  const hintBtn = $('cx-hint');
  const announce = $('cx-announce');
  const els = [...screen.querySelectorAll('.cx')];

  let found = [];
  let lastAuto = false;
  let t0 = 0;
  let timerRaf = 0;
  let finalMs = 0;
  let auto = false;

  const fmt = (ms) => {
    const s = ms / 1000;
    return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
  };

  const tick = () => {
    timeEl.textContent = fmt(performance.now() - t0);
    timerRaf = requestAnimationFrame(tick);
  };

  const startTimer = () => {
    if (t0) return;
    t0 = performance.now();
    if (!reducedMotion) tick();
  };

  const writeCert = () => {
    const time = fmt(finalMs);
    document.querySelector('.certificate__main').innerHTML = tf('cert.line', { n: ORDER.length, time });
    $('cx-cert-note').textContent = lastAuto ? t('cert.note.auto') : t('cert.note.manual');
    const text = lastAuto ? tf('share.auto', { time }) : tf('share.manual', { time });
    $('cx-share').href = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(`${siteUrl}#clinic`)}`;
  };

  const paintChart = () => {
    [...list.children].forEach((li, i) => {
      const issue = ISSUES[found[i]];
      if (!issue) return;
      li.querySelector('.chart__problem').textContent = tr(issue.problem);
      li.querySelector('.chart__fix').textContent = tr(issue.fix);
    });
  };

  const setScore = () => {
    const score = Math.round(START_SCORE + ((100 - START_SCORE) * found.length) / ORDER.length);
    fill.style.width = `${score}%`;
    scoreEl.textContent = score;
    meter.setAttribute('aria-valuenow', String(score));
    foundEl.textContent = found.length;
  };

  const pin = (el, n) => {
    const s = screen.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const p = document.createElement('span');
    p.className = 'cx-pin';
    p.textContent = n;
    p.style.left = `${r.right - s.left - 10}px`;
    p.style.top = `${r.top - s.top + 4}px`;
    p.dataset.for = el.dataset.issue;
    screen.appendChild(p);
    setTimeout(() => {
      p.classList.add('is-done');
      const r2 = el.getBoundingClientRect();
      p.style.left = `${Math.min(r2.right - s.left - 10, s.width - 18)}px`;
      p.style.top = `${r2.top - s.top + 4}px`;
    }, 650);
  };

  const puff = (el, text) => {
    const s = screen.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const p = document.createElement('span');
    p.className = 'cx-puff';
    p.textContent = text;
    p.style.left = `${r.left - s.left + r.width / 2}px`;
    p.style.top = `${r.top - s.top}px`;
    screen.appendChild(p);
    p.addEventListener('animationend', () => p.remove());
  };

  const diagnose = (el) => {
    const key = el.dataset.issue;
    startTimer();
    if (!key) {
      puff(el, t('puff.clear'));
      el.classList.remove('is-probe');
      void el.offsetWidth;
      el.classList.add('is-probe');
      return;
    }
    if (found.includes(key)) {
      puff(el, t('puff.done'));
      return;
    }
    found.push(key);
    const n = found.length;
    navigator.vibrate?.(14);
    pin(el, n);

    requestAnimationFrame(() => {
      el.classList.add('is-fixed');
      if (key === 'label') screen.classList.add('cx-screen--labels');
    });

    const { problem, fix } = ISSUES[key];
    const problemText = tr(problem);
    const fixText = tr(fix);
    const li = document.createElement('li');
    li.innerHTML = `<span class="chart__num" aria-hidden="true">${n}</span><span class="chart__problem"></span><span class="chart__fix"></span>`;
    li.querySelector('.chart__problem').textContent = problemText;
    li.querySelector('.chart__fix').textContent = fixText;
    list.appendChild(li);
    empty.hidden = true;
    announce.textContent = tf('found.line', { n, problem: problemText, fix: fixText });
    setScore();

    if (found.length === ORDER.length) finish();
  };

  const finish = () => {
    finalMs = performance.now() - t0;
    cancelAnimationFrame(timerRaf);
    timeEl.textContent = fmt(finalMs);
    lastAuto = auto;
    setTimeout(() => {
      phone.classList.add('is-healed');
      writeCert();
      cert.hidden = false;
      announce.textContent = tf('done.announce', { time: fmt(finalMs) });
      autoBtn.disabled = false;
      if (!lastAuto) cert.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
      auto = false;
    }, 500);
  };

  const reset = () => {
    found = [];
    t0 = 0;
    finalMs = 0;
    cancelAnimationFrame(timerRaf);
    timeEl.textContent = '0:00.0';
    els.forEach((el) => el.classList.remove('is-fixed'));
    screen.classList.remove('cx-screen--labels');
    screen.querySelectorAll('.cx-pin, .cx-puff').forEach((n) => n.remove());
    phone.classList.remove('is-healed');
    list.innerHTML = '';
    empty.hidden = false;
    cert.hidden = true;
    setScore();
  };

  els.forEach((el) => el.addEventListener('click', () => { if (!auto) diagnose(el); }));

  hintBtn.addEventListener('click', () => {
    const next = ORDER.find((k) => !found.includes(k));
    if (!next) return;
    const el = screen.querySelector(`[data-issue="${next}"]`);
    el.classList.remove('cx-hint-glow');
    void el.offsetWidth;
    el.classList.add('cx-hint-glow');
    el.focus({ preventScroll: true });
  });

  $('cx-reset').addEventListener('click', () => {
    reset();
    screen.querySelector('.cx').focus({ preventScroll: true });
  });

  const wait = (ms) => new Promise((r) => setTimeout(r, reducedMotion ? Math.min(ms, 120) : ms));

  const moveCursor = (el) => {
    const p = phone.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const x = r.left - p.left + Math.min(r.width * 0.6, r.width - 24);
    const y = r.top - p.top + r.height * 0.5;
    cursor.style.transform = `translate(${x}px, ${y}px)`;
  };

  autoBtn.addEventListener('click', async () => {
    if (auto) return;
    reset();
    auto = true;
    autoBtn.disabled = true;
    const p = phone.getBoundingClientRect();
    cursor.style.transition = 'none';
    cursor.style.transform = `translate(${p.width / 2}px, ${p.height + 10}px)`;
    void cursor.offsetWidth;
    cursor.style.transition = '';
    cursor.classList.add('is-on');
    await wait(250);
    startTimer();
    for (const key of ORDER) {
      const el = screen.querySelector(`[data-issue="${key}"]`);
      moveCursor(el);
      await wait(620);
      cursor.classList.remove('is-tap');
      void cursor.offsetWidth;
      cursor.classList.add('is-tap');
      diagnose(el);
      await wait(380);
    }
    cursor.classList.remove('is-on');
  });

  onLang(() => {
    paintChart();
    if (finalMs) writeCert();
  });

  setScore();
}
