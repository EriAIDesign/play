import { initPlayground } from './playground.js';
import { initClinic } from './clinic.js';
import { appFields, initI18n, onLang, t } from './i18n.js';

initI18n();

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
let openAppId = null;

function paintSheet(app) {
  const fields = appFields(app);
  sheet.icon.src = app.icon;
  sheet.icon.alt = fields.iconAlt;
  const glow = returnFocus?.style?.getPropertyValue?.('--glow');
  if (glow) sheet.icon.style.setProperty('--glow', glow);
  sheet.name.textContent = app.name;
  sheet.subtitle.textContent = fields.subtitle;
  sheet.problem.textContent = fields.problem;
  sheet.summary.textContent = fields.summary;
  sheet.highlights.replaceChildren(...fields.highlights.map((h) => Object.assign(document.createElement('li'), { textContent: h })));
  sheet.meta.replaceChildren(
    ...fields.meta.map((value) => Object.assign(document.createElement('span'), { textContent: value })),
  );
  sheet.link.href = app.url;
  sheet.link.textContent = `${fields.store} ↗`;
}

function openApp(app, from) {
  returnFocus = from ?? document.activeElement;
  openAppId = String(app.id);
  paintSheet(app);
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
const canTilt = !reducedMotion
  && 'DeviceOrientationEvent' in window
  && matchMedia('(pointer: coarse) and (hover: none)').matches;
let tiltOn = false;
const paintTilt = () => {
  if (!canTilt) return;
  tiltBtn.innerHTML = `<span aria-hidden="true">📱</span> ${tiltOn ? t('tilt.off') : t('tilt.on')}`;
};
if (canTilt) {
  tiltBtn.hidden = false;
  paintTilt();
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
      paintTilt();
      return;
    }
    try {
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') return;
      }
      window.addEventListener('deviceorientation', onTilt);
      tiltOn = true;
      paintTilt();
    } catch {
      tiltBtn.hidden = true;
    }
  });
}

initClinic({ reducedMotion, siteUrl });

onLang(() => {
  paintTilt();
  if (dialog.open && openAppId) {
    const app = byId.get(openAppId);
    if (app) paintSheet(app);
  }
});

const dock = document.getElementById('dock');
const heroPaths = document.querySelector('.hero .paths');
const topbar = document.querySelector('.topbar');
const toTop = document.getElementById('to-top');
const pathLinks = [...document.querySelectorAll('.paths a, .dock__switch a')];

function markPath() {
  if (document.documentElement.dataset.lang === 'ai' || !pathLinks.length) return;
  const clinic = document.getElementById('clinic')?.getBoundingClientRect();
  if (!clinic) return;
  const inClinic = clinic.top < window.innerHeight * 0.45 && clinic.bottom > 80;
  for (const link of pathLinks) {
    const on = inClinic ? link.getAttribute('href') === '#clinic' : link.getAttribute('href') === '#play';
    if (on) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function syncDock() {
  if (!dock || !heroPaths || !topbar) return;
  const ai = document.documentElement.dataset.lang === 'ai';
  const headerBottom = topbar.getBoundingClientRect().bottom;
  const pathsBottom = heroPaths.getBoundingClientRect().bottom;
  let show = false;
  if (!ai) {
    if (dock.hidden) show = pathsBottom <= headerBottom + 1;
    else {
      const dockH = dock.getBoundingClientRect().height;
      show = pathsBottom <= headerBottom - dockH - 8 + 1;
    }
  }
  dock.hidden = !show;
  document.documentElement.style.setProperty('--topbar-h', `${topbar.offsetHeight}px`);
  markPath();
}

syncDock();
window.addEventListener('scroll', syncDock, { passive: true });
window.addEventListener('resize', syncDock);
window.addEventListener('load', syncDock);
onLang(syncDock);

toTop?.addEventListener('click', () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  document.querySelector('.brand')?.focus({ preventScroll: true });
});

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
