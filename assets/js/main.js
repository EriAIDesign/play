import { initPlayground } from './playground.js';
import { initClinic } from './clinic.js?v=20261206d';
import { appFields, initI18n, onLang, t } from './i18n.js?v=20261207a';

const apps = JSON.parse(document.getElementById('apps-data').textContent);
const byId = new Map(apps.map((a) => [String(a.id), a]));
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const reducedMotion = motionQuery.matches;
const siteUrl = document.querySelector('link[rel="canonical"]')?.href ?? location.href.split('#')[0];

const dialog = document.getElementById('app-dialog');
const sheet = {
  icon: document.getElementById('sheet-icon'),
  name: document.getElementById('sheet-name'),
  subtitle: document.getElementById('sheet-subtitle'),
  problem: document.getElementById('sheet-problem'),
  summary: document.getElementById('sheet-summary'),
  highlights: document.getElementById('sheet-highlights'),
  meta: document.getElementById('sheet-meta'),
  link: document.getElementById('sheet-link'),
};
let returnFocus = null;
let currentApp = null;

function fillSheet(app, from) {
  const fields = appFields(app);
  sheet.icon.src = app.icon;
  sheet.icon.alt = fields.iconAlt;
  sheet.icon.classList.toggle('is-mac', app.isMac);
  const glow = from?.style?.getPropertyValue('--glow');
  if (glow) sheet.icon.style.setProperty('--glow', glow);
  sheet.name.textContent = app.name;
  sheet.subtitle.textContent = fields.subtitle;
  sheet.problem.textContent = fields.problem;
  sheet.summary.textContent = fields.summary;
  sheet.highlights.replaceChildren(...fields.highlights.map((h) => Object.assign(document.createElement('li'), { textContent: h })));
  sheet.meta.replaceChildren(
    ...fields.meta.map((label) => Object.assign(document.createElement('span'), { textContent: label })),
  );
  sheet.link.href = app.url;
  sheet.link.textContent = `${fields.store} ↗`;
}

function openApp(app, from) {
  currentApp = app;
  returnFocus = from ?? document.activeElement;
  fillSheet(app, from);
  if (dialog.open) dialog.close();
  dialog.showModal();
  history.replaceState(null, '', `#app-${app.id}`);
}

dialog.addEventListener('click', (e) => {
  if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
});
dialog.addEventListener('close', () => {
  if (location.hash.startsWith('#app-')) history.replaceState(null, '', location.pathname + location.search);
  returnFocus?.focus?.({ preventScroll: true });
});

document.querySelectorAll('.app-card__open').forEach((btn) => {
  btn.addEventListener('click', () => {
    const app = byId.get(btn.dataset.app);
    if (app) openApp(app, btn);
  });
});

const pokesEl = document.getElementById('pg-pokes');
const pokesWrap = pokesEl.parentElement;
let pokes = 0;
const countPoke = () => {
  pokes += 1;
  pokesEl.textContent = pokes;
  pokesWrap.classList.remove('bump');
  void pokesWrap.offsetWidth;
  pokesWrap.classList.add('bump');
};

const playgroundEl = document.getElementById('playground');
const playground = initPlayground(playgroundEl, apps, { onOpen: openApp, reducedMotion, onPoke: countPoke });
playgroundEl.addEventListener('pointerdown', (e) => { if (e.target.closest('.jelly')) countPoke(); });

const shakeBtn = document.getElementById('pg-shake');
if (reducedMotion) shakeBtn.hidden = true;
shakeBtn.addEventListener('click', () => playground.shake());

const tiltBtn = document.getElementById('pg-tilt');
const tiltLabel = document.getElementById('pg-tilt-label');
let tiltOn = false;
const canTilt = !reducedMotion
  && 'DeviceOrientationEvent' in window
  && matchMedia('(pointer: coarse) and (hover: none)').matches;
if (canTilt) {
  tiltBtn.hidden = false;
  const onTilt = (e) => {
    if (e.gamma == null) return;
    const angle = (screen.orientation?.angle ?? window.orientation ?? 0) | 0;
    let x = e.gamma / 35;
    let y = (e.beta - 20) / 35;
    if (angle === 90) [x, y] = [y, -x];
    else if (angle === -90 || angle === 270) [x, y] = [-y, x];
    playground.setTilt(x, y);
  };
  tiltBtn.addEventListener('click', async () => {
    if (tiltOn) {
      window.removeEventListener('deviceorientation', onTilt);
      playground.setTilt(0, 1);
      tiltOn = false;
      tiltLabel.textContent = t('tilt.on');
      return;
    }
    try {
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') return;
      }
      window.addEventListener('deviceorientation', onTilt);
      tiltOn = true;
      tiltLabel.textContent = t('tilt.off');
    } catch {
      tiltBtn.hidden = true;
    }
  });
}

initClinic({ reducedMotion, siteUrl });

onLang(() => {
  if (currentApp && dialog.open) fillSheet(currentApp);
  if (tiltOn && tiltLabel) tiltLabel.textContent = t('tilt.off');
});
initI18n();

if (location.hash.startsWith('#app-')) {
  const app = byId.get(location.hash.slice(5));
  if (app) openApp(app);
}

if (!reducedMotion && 'IntersectionObserver' in window) {
  const targets = document.querySelectorAll('.section__head, .app-card, .clinic__stage, .stats, .skill, .contact__card');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  targets.forEach((t) => { t.classList.add('reveal'); io.observe(t); });
}
