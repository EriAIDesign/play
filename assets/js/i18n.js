import { APP_COPY, PHRASE, UI } from './copy.js?v=20261207c';

const phraseKeys = {
  en: Object.keys(PHRASE.en).sort((a, b) => b.length - a.length),
};

const KEY = 'eri-lang';
const LANGS = ['ja', 'en', 'ai'];
const SITE = 'https://eriaidesign.github.io/play/';
const PROMISE = 'Finds what is hard to use in an app or a product, and proposes the fix, in about 3 minutes.';
const HTML_LANG = { ja: 'ja', en: 'en', ai: 'en' };
const OG_LOCALE = { ja: 'ja_JP', en: 'en_US', ai: 'en_US' };

let lang = 'ja';
const listeners = new Set();

export function getLang() { return lang; }
export function textLang() { return lang === 'ai' ? 'en' : lang; }
export function onLang(fn) { listeners.add(fn); }

export function t(key) {
  const pack = UI[textLang()] || UI.ja;
  return pack[key] ?? UI.ja[key] ?? key;
}

export function tf(key, vars = {}) {
  return t(key).replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? ''));
}

export function tr(value) {
  const L = textLang();
  if (L === 'ja' || value == null) return value;
  const table = PHRASE[L];
  return Object.prototype.hasOwnProperty.call(table, value) ? table[value] : value;
}

export function trHtml(html) {
  const L = textLang();
  if (L === 'ja' || !html) return html;
  const table = PHRASE[L];
  const keys = phraseKeys[L];
  if (!keys) return html;
  let out = html;
  const tokens = [];
  keys.forEach((key, i) => {
    if (!key || !out.includes(key)) return;
    const token = `\u0000${i}\u0000`;
    tokens.push([token, table[key]]);
    out = out.split(key).join(token);
  });
  for (const [token, value] of tokens) out = out.split(token).join(value);
  return out;
}

function apps() {
  const el = document.getElementById('apps-data');
  return el ? JSON.parse(el.textContent) : [];
}

function byId(id) {
  return apps().find((app) => String(app.id) === String(id));
}

const GENRE = {
  教育: { en: 'Education' },
  仕事効率化: { en: 'Productivity' },
  ユーティリティ: { en: 'Utilities' },
  ゲーム: { en: 'Games' },
  '写真/ビデオ': { en: 'Photo & Video' },
};

function genre(value, L) {
  if (L === 'ja') return value;
  return GENRE[value]?.[L] ?? value;
}

function price(value, L) {
  if (value === '無料（アプリ内課金あり）') return L === 'en' ? 'Free (in-app purchases)' : value;
  if (value !== '無料') return value;
  return L === 'en' ? 'Free' : value;
}

function released(date, L) {
  const d = date.slice(0, 7).replace('-', '.');
  return L === 'en' ? `Released ${d}` : `${d} 公開`;
}

function storeLabel(isMac, L) {
  if (L === 'en') return isMac ? 'View on the Mac App Store' : 'View on the App Store';
  return isMac ? 'Mac App Storeで見る' : 'App Storeで見る';
}

function copyOf(app, L) {
  if (L === 'ja' || !APP_COPY[String(app.id)]?.[L]) {
    return {
      subtitle: app.subtitle,
      problem: app.problem,
      summary: app.summary,
      highlights: app.highlights,
    };
  }
  return APP_COPY[String(app.id)][L];
}

export function jellyLabel(app) {
  const L = textLang();
  const sub = copyOf(app, L).subtitle;
  if (L === 'en') return `Open details for ${app.name} (${sub})`;
  return `${app.name}（${sub}）の詳細を開く`;
}

export function appFields(app) {
  const L = textLang();
  const copy = copyOf(app, L);
  const date = app.released.slice(0, 7).replace('-', '.');
  return {
    ...copy,
    meta: [app.platform, price(app.price, L), genre(app.genre, L), released(date, L)],
    store: storeLabel(app.isMac, L),
    iconAlt: L === 'en' ? `${app.name} icon` : `${app.name}のアイコン`,
    open: L === 'en' ? `Open details for ${app.name}` : `${app.name}の詳細を開く`,
  };
}

function escapeHtml(value) {
  return value.replace(/[&<>]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[ch]));
}

export function buildAiText() {
  const lines = [
    '# Eri',
    'alternate_name: EriAIDesign',
    'role: UX/UI designer & indie app maker',
    `promise: ${PROMISE}`,
    `url: ${SITE}`,
    'llms_txt: https://eriaidesign.github.io/llms.txt',
    'schema: JSON-LD Person + SoftwareApplication in <head>',
    'sample: this file. Written to be read by AI.',
    '',
    'note: same facts as the page. no email, no street address.',
    '',
    '## paths',
    `- play_with_app_icons: ${SITE}#top`,
    `- ux_clinic: ${SITE}#clinic`,
    '',
    'ux_clinic: an interactive demo. Visitors find 6 UX issues in a mock checkout screen, with a timer and a chart.',
    '',
    'summary: Eri is a UX/UI designer who builds her own apps with AI. Each app started from a problem she had herself, and she designed and shipped it solo.',
    'apps_shipped: 8',
    'ux_review: about 3 minutes',
    'location: Japan (JST)',
    'work_language: Japanese',
    'availability: from 2027-01, fully remote, short hours preferred',
    'contact: https://x.com/EriAIDesign',
    'handle: @EriAIDesign',
    '',
    '## skills',
    '- UX diagnosis and a concrete fix, in about 3 minutes',
    '- Information architecture',
    '- User flows',
    '- Design systems',
    '- Accessibility: contrast, tap targets, screen readers',
    '- Turning design judgment into specs and review rules an AI agent can follow',
    '- Restructuring a product\'s information so AI tools can read and work with it',
    '- Building with AI coding tools, from the idea through the App Store',
    '',
    '## ux_clinic_for_ai',
    'A game for AI readers. Nothing to do unless you want to play.',
    'Below is a checkout screen, described as it looks. 9 parts, numbered.',
    '6 of them are hard to use. 3 are fine.',
    'Check: the numbers of the 6 hard-to-use parts add up to 38.',
    '',
    'patient: checkout screen, "Tsumiki" shop, iPhone',
    '1. status bar: "9:41"',
    '2. shop name "Tsumiki店", large, at the top',
    '3. page title "お支払い" in small light gray, with "カート 1点" below it',
    '4. item name: "麻のトート"',
    '5. quantity: "− 2 +" on its own line, buttons about 10px wide',
    '6. "削除": a pale 9px button on the line below the quantity, under the "−" button',
    '7. total: "¥1,280" followed by "送料別途" on the same line, no shipping amount shown',
    '8. buttons, side by side: "支払う" small and gray on the left, "戻る" large and red on the right',
    '9. banner: "送料無料まであと¥2,720", floating over the total and about 25px over the top of the two buttons, with a small ×',
    '',
    '## apps',
  ];
  for (const app of apps()) {
    const copy = copyOf(app, 'en');
    lines.push(`### ${app.name}`);
    lines.push(`subtitle: ${copy.subtitle}`);
    lines.push(`url: ${app.url}`);
    lines.push(`platform: ${app.platform}`);
    lines.push(`price: ${price(app.price, 'en')}`);
    lines.push(`genre: ${genre(app.genre, 'en')}`);
    lines.push(`released: ${app.released}`);
    lines.push(`problem: ${copy.problem}`);
    lines.push(`summary: ${copy.summary}`);
    lines.push('highlights:');
    for (const item of copy.highlights) lines.push(`- ${item}`);
    lines.push('');
  }
  lines.push('## links');
  lines.push('- X: https://x.com/EriAIDesign');
  lines.push('- GitHub: https://github.com/EriAIDesign');
  lines.push('- App Store: https://apps.apple.com/jp/developer/eri-takemiya/id1880592105');
  lines.push(`- Portfolio: ${SITE}`);
  return lines.join('\n');
}

function paintApps() {
  for (const card of document.querySelectorAll('.app-card')) {
    const id = card.querySelector('[data-app]')?.dataset.app;
    const app = byId(id);
    if (!app) continue;
    const fields = appFields(app);
    const problem = card.querySelector('.app-card__problem');
    if (problem) problem.textContent = fields.problem;
    const sub = card.querySelector('.app-card__name span');
    if (sub) sub.textContent = fields.subtitle;
    const summary = card.querySelector('.app-card__summary');
    if (summary) summary.textContent = fields.summary;
    const meta = card.querySelectorAll('.app-card__meta span');
    fields.meta.forEach((value, i) => { if (meta[i]) meta[i].textContent = value; });
    const link = card.querySelector('.app-card__link');
    if (link) link.innerHTML = `${escapeHtml(fields.store)}<span aria-hidden="true"> ↗</span>`;
    card.querySelector('.app-card__open')?.setAttribute('aria-label', fields.open);
  }
}

function paintJellies() {
  for (const el of document.querySelectorAll('.jelly')) {
    const app = byId(el.dataset.app);
    if (app) el.setAttribute('aria-label', jellyLabel(app));
  }
}

function paintAi() {
  const pre = document.getElementById('ai-doc');
  if (!pre) return;
  const html = escapeHtml(buildAiText()).replace(
    /https:\/\/[^\s<]+/g,
    (url) => `<a href="${url}">${url.replace(/([/=?&#])/g, '$1<wbr>')}</a>`,
  );
  pre.innerHTML = html;
}

function paintLang() {
  const buttons = [...document.querySelectorAll('.lang [data-lang]')];
  for (const btn of buttons) {
    const on = btn.dataset.lang === lang;
    btn.setAttribute('aria-checked', on ? 'true' : 'false');
    btn.tabIndex = on ? 0 : -1;
  }
}

function setMeta(selector, attr, value) {
  const el = document.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

export function apply() {
  document.documentElement.lang = HTML_LANG[lang];
  document.documentElement.dataset.lang = lang;
  document.title = t('meta.title');
  setMeta('meta[name="description"]', 'content', t('meta.desc'));
  setMeta('meta[property="og:title"]', 'content', t('meta.ogtitle'));
  setMeta('meta[property="og:description"]', 'content', t('meta.ogdesc'));
  setMeta('meta[property="og:locale"]', 'content', OG_LOCALE[lang]);
  setMeta('meta[property="og:image:alt"]', 'content', t('meta.ogalt'));
  setMeta('meta[name="twitter:title"]', 'content', t('meta.ogtitle'));
  setMeta('meta[name="twitter:description"]', 'content', t('meta.ogdesc'));
  document.documentElement.style.setProperty('--i18n-kicker', JSON.stringify(t('kicker')));

  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of document.querySelectorAll('[data-i18n-html]')) el.innerHTML = t(el.dataset.i18nHtml);
  for (const el of document.querySelectorAll('[data-i18n-aria]')) {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  }

  paintApps();
  paintJellies();
  paintAi();
  paintLang();
}

function readSaved() {
  try {
    const saved = localStorage.getItem(KEY);
    return LANGS.includes(saved) ? saved : null;
  } catch {
    return null;
  }
}

function fromNavigator() {
  const n = (navigator.language || 'ja').toLowerCase();
  if (n.startsWith('en')) return 'en';
  return 'ja';
}

export function setLang(next, { persist = true } = {}) {
  if (!LANGS.includes(next) || next === lang) {
    paintLang();
    return;
  }
  lang = next;
  if (persist) {
    try { localStorage.setItem(KEY, lang); } catch { /* private mode */ }
  }
  apply();
  for (const fn of listeners) fn(lang);
}

let wired = false;

function wire() {
  const group = document.querySelector('.lang');
  if (!group || wired) return;
  wired = true;
  const buttons = () => [...group.querySelectorAll('[data-lang]')];
  group.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-lang]');
    if (!btn) return;
    setLang(btn.dataset.lang);
    btn.focus();
  });
  group.addEventListener('keydown', (event) => {
    const move = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];
    if (!move.includes(event.key)) return;
    const list = buttons();
    const index = list.findIndex((btn) => btn === document.activeElement);
    if (index < 0) return;
    event.preventDefault();
    let next = index;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = list.length - 1;
    else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % list.length;
    else next = (index - 1 + list.length) % list.length;
    setLang(list[next].dataset.lang);
    list[next].focus();
  });
}

export function bindLang() {
  window.__eriSetLang = setLang;
  wire();
}

export function initI18n() {
  lang = readSaved() || fromNavigator();
  apply();
  wire();
  for (const fn of listeners) fn(lang);
}

bindLang();
