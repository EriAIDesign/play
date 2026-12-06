// Tiny soft-body-ish playground: circles for collision, a damped spring for the jelly squash.
const GRAVITY = 2600;
const WALL_BOUNCE = 0.42;
const BODY_BOUNCE = 0.35;
const AIR = 0.12;
const SQUASH_K = 340;
const SQUASH_DAMP = 11;
const MAX_SQUASH = 0.34;
const STEP = 1 / 120;
const FLOOR = 14;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function initPlayground(root, apps, { onOpen, reducedMotion, onPoke }) {
  const bodies = [];
  let W = 0;
  let H = 0;
  let size = 84;
  let gx = 0;
  let gy = 1;
  let running = false;
  let visible = true;
  let last = 0;
  let acc = 0;
  let quietFrames = 0;
  let hover = null;

  const measure = () => {
    const r = root.getBoundingClientRect();
    W = r.width;
    H = r.height;
    size = Math.round(clamp(Math.min(W, H) * 0.2, 68, 108));
    root.style.setProperty('--size', `${size}px`);
    for (const b of bodies) {
      b.r = size / 2;
      b.el.style.setProperty('--size', `${size}px`);
      b.x = clamp(b.x, b.r, W - b.r);
      b.y = clamp(b.y, b.r, H - b.r);
    }
  };

  measure();

  apps.forEach((app, i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = `jelly${app.isMac ? ' is-mac' : ''}`;
    el.setAttribute('aria-label', `${app.name}（${app.subtitle}）の詳細を開く`);
    el.dataset.app = app.id;
    el.innerHTML = `<span class="jelly__body"><img src="${app.icon}" alt="" width="128" height="128" draggable="false" decoding="async"></span>`;
    root.appendChild(el);
    const img = el.querySelector('img');
    img.addEventListener('load', () => {
      const glow = averageColor(img);
      if (glow) el.style.setProperty('--glow', glow);
    }, { once: true });

    const b = {
      app, el, r: size / 2,
      x: 0, y: 0, vx: 0, vy: 0,
      angle: 0, av: 0,
      sq: 0, sqv: 0, dir: 0,
      drag: null, moved: false, spawnAt: i * 110,
    };
    el.style.setProperty('--size', `${size}px`);
    bodies.push(b);
    bindPointer(b);
  });

  layoutStart();

  function layoutStart() {
    if (reducedMotion) {
      const cols = Math.max(2, Math.floor((W - 24) / (size + 20)));
      const rows = Math.ceil(bodies.length / cols);
      const gapX = (W - cols * size) / (cols + 1);
      const gapY = Math.min(28, (H - rows * size) / (rows + 1));
      const top = (H - rows * size - (rows - 1) * gapY) / 2;
      bodies.forEach((b, i) => {
        const c = i % cols;
        const row = Math.floor(i / cols);
        b.x = gapX + c * (size + gapX) + b.r;
        b.y = top + row * (size + gapY) + b.r;
        render(b);
      });
      root.classList.add('is-touched');
      return;
    }
    bodies.forEach((b, i) => {
      b.x = clamp(W * (0.2 + 0.6 * ((i * 0.618) % 1)), b.r, W - b.r);
      b.y = -size * (1 + i * 0.9);
      b.vx = (Math.random() - 0.5) * 200;
      b.angle = (Math.random() - 0.5) * 0.6;
      render(b);
    });
    wake();
  }

  function bindPointer(b) {
    const { el } = b;
    el.addEventListener('pointerdown', (e) => {
      if (reducedMotion || e.button > 0) return;
      el.setPointerCapture(e.pointerId);
      const p = local(e);
      b.drag = { id: e.pointerId, ox: p.x - b.x, oy: p.y - b.y, sx: p.x, sy: p.y, t: performance.now(), hist: [{ x: p.x, y: p.y, t: performance.now() }] };
      b.moved = false;
      b.sqv -= 6;
      b.dir = Math.PI / 2;
      touched();
      wake();
    });
    el.addEventListener('pointermove', (e) => {
      const d = b.drag;
      if (!d || d.id !== e.pointerId) return;
      const p = local(e);
      if (Math.hypot(p.x - d.sx, p.y - d.sy) > 6) b.moved = true;
      const now = performance.now();
      d.hist.push({ x: p.x, y: p.y, t: now });
      while (d.hist.length > 2 && now - d.hist[0].t > 90) d.hist.shift();
      d.tx = p.x - d.ox;
      d.ty = p.y - d.oy;
      wake();
    });
    const end = (e) => {
      const d = b.drag;
      if (!d || d.id !== e.pointerId) return;
      const h = d.hist;
      const a = h[0];
      const z = h[h.length - 1];
      const dt = Math.max(16, z.t - a.t) / 1000;
      b.vx = clamp((z.x - a.x) / dt, -4200, 4200);
      b.vy = clamp((z.y - a.y) / dt, -4200, 4200);
      b.av = clamp(b.vx / 900, -14, 14);
      const speed = Math.hypot(b.vx, b.vy);
      if (speed > 300) {
        b.dir = Math.atan2(b.vy, b.vx);
        b.sqv -= Math.min(speed / 260, 9);
      }
      const tapped = e.type === 'pointerup' && !b.moved && performance.now() - d.t < 450;
      b.drag = null;
      if (tapped) {
        b.sqv += 9;
        onOpen(b.app, el);
      }
      wake();
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('click', (e) => {
      // Pointer taps open on pointerup. This covers keyboard activation, and
      // reduced-motion where dragging is disabled.
      if (reducedMotion || e.detail === 0) {
        onOpen(b.app, el);
        if (e.detail === 0 && !reducedMotion) { b.sqv += 10; wake(); }
      }
    });
    el.addEventListener('keydown', (e) => {
      if (reducedMotion) return;
      const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1.4], ArrowDown: [0, 0.6] }[e.key];
      if (!k) return;
      e.preventDefault();
      b.vx += k[0] * 900;
      b.vy += k[1] * 900;
      b.dir = Math.atan2(k[1], k[0]);
      b.sqv -= 6;
      touched();
      wake();
    });
  }

  root.addEventListener('pointerdown', (e) => {
    if (reducedMotion || e.target !== root) return;
    const p = local(e);
    poke(p.x, p.y, 1);
    const rip = document.createElement('span');
    rip.className = 'ripple';
    rip.style.left = `${p.x}px`;
    rip.style.top = `${p.y}px`;
    root.appendChild(rip);
    rip.addEventListener('animationend', () => rip.remove());
  });

  root.addEventListener('pointermove', (e) => {
    if (reducedMotion || e.pointerType !== 'mouse') return;
    const p = local(e);
    if (hover) {
      const dx = p.x - hover.x;
      const dy = p.y - hover.y;
      const sp = Math.hypot(dx, dy);
      if (sp > 2) {
        for (const b of bodies) {
          if (b.drag) continue;
          const d = Math.hypot(b.x - p.x, b.y - p.y);
          if (d < b.r + 26) {
            b.vx += dx * 14;
            b.vy += dy * 14 - 60;
            b.dir = Math.atan2(dy, dx);
            b.sqv -= Math.min(sp / 6, 4);
            wake();
          }
        }
      }
    }
    hover = p;
  });
  root.addEventListener('pointerleave', () => { hover = null; });

  function poke(px, py, strength) {
    touched();
    for (const b of bodies) {
      const dx = b.x - px;
      const dy = b.y - py;
      const d = Math.hypot(dx, dy) || 1;
      const reach = 240;
      if (d > reach) continue;
      const f = (1 - d / reach) * 1700 * strength;
      b.vx += (dx / d) * f;
      b.vy += (dy / d) * f - 300 * strength;
      b.av += (Math.random() - 0.5) * 8;
      b.dir = Math.atan2(dy, dx);
      b.sqv -= 7 * (1 - d / reach);
    }
    onPoke?.();
    wake();
  }

  function shake() {
    if (reducedMotion) return;
    touched();
    for (const b of bodies) {
      b.vx += (Math.random() - 0.5) * 2400;
      b.vy -= 900 + Math.random() * 1400;
      b.av += (Math.random() - 0.5) * 16;
      b.sqv -= 8;
      b.dir = Math.PI / 2;
    }
    onPoke?.();
    wake();
  }

  function setTilt(x, y) {
    const m = Math.hypot(x, y);
    if (m < 0.05) { gx = 0; gy = 0.15; } else { gx = clamp(x, -1, 1); gy = clamp(y, -1, 1); }
    wake();
  }

  function touched() {
    root.classList.add('is-touched');
  }

  function local(e) {
    const r = root.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function step(dt, t) {
    for (const b of bodies) {
      if (t < b.spawnAt) continue;
      if (b.drag) {
        const d = b.drag;
        if (d.tx !== undefined) {
          const nx = clamp(d.tx, b.r, W - b.r);
          const ny = clamp(d.ty, b.r, H - b.r - FLOOR);
          b.vx = (nx - b.x) / dt * 0.5 + b.vx * 0.5;
          b.vy = (ny - b.y) / dt * 0.5 + b.vy * 0.5;
          b.x = nx;
          b.y = ny;
        }
      } else {
        b.vx += GRAVITY * gx * dt;
        b.vy += GRAVITY * gy * dt;
        b.vx *= 1 - AIR * dt;
        b.vy *= 1 - AIR * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.angle += b.av * dt;
        b.av *= 1 - 1.6 * dt;
      }
      // spring back to upright slowly so icons stay readable
      b.av += -Math.sin(b.angle) * 3 * dt;
      b.sqv += (-SQUASH_K * b.sq - SQUASH_DAMP * b.sqv) * dt;
      b.sq = clamp(b.sq + b.sqv * dt, -MAX_SQUASH, MAX_SQUASH);
    }

    for (let iter = 0; iter < 2; iter++) {
      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        if (t < a.spawnAt) continue;
        for (let j = i + 1; j < bodies.length; j++) {
          const c = bodies[j];
          if (t < c.spawnAt) continue;
          const dx = c.x - a.x;
          const dy = c.y - a.y;
          const min = a.r + c.r - 2;
          const d2 = dx * dx + dy * dy;
          if (d2 >= min * min || d2 === 0) continue;
          const d = Math.sqrt(d2);
          const nx = dx / d;
          const ny = dy / d;
          const overlap = min - d;
          const ia = a.drag ? 0 : c.drag ? 1 : 0.5;
          const ic = 1 - ia;
          a.x -= nx * overlap * ia;
          a.y -= ny * overlap * ia;
          c.x += nx * overlap * ic;
          c.y += ny * overlap * ic;
          const rel = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
          if (rel < 0) {
            const imp = -(1 + BODY_BOUNCE) * rel;
            a.vx -= nx * imp * ia; a.vy -= ny * imp * ia;
            c.vx += nx * imp * ic; c.vy += ny * imp * ic;
            const tang = (c.vx - a.vx) * -ny + (c.vy - a.vy) * nx;
            a.av += tang * 0.002 * ia; c.av -= tang * 0.002 * ic;
            if (imp > 160) {
              const k = Math.min(imp / 420, 6);
              a.sqv -= k * ia * 2; a.dir = Math.atan2(ny, nx);
              c.sqv -= k * ic * 2; c.dir = Math.atan2(ny, nx);
            }
          }
        }
      }
      for (const b of bodies) {
        if (t < b.spawnAt || b.drag) continue;
        wall(b);
      }
    }
  }

  function wall(b) {
    const hit = (v, axisAngle) => {
      const s = Math.abs(v);
      if (s > 120) { b.dir = axisAngle; b.sqv -= Math.min(s / 240, 10); }
    };
    if (b.x < b.r) { b.x = b.r; hit(b.vx, 0); b.vx = -b.vx * WALL_BOUNCE; b.vy *= 0.96; }
    else if (b.x > W - b.r) { b.x = W - b.r; hit(b.vx, 0); b.vx = -b.vx * WALL_BOUNCE; b.vy *= 0.96; }
    if (b.y > H - b.r - FLOOR) {
      b.y = H - b.r - FLOOR; hit(b.vy, Math.PI / 2); b.vy = -b.vy * WALL_BOUNCE; b.vx *= 0.94;
      b.av = b.av * 0.8 + (b.vx / b.r) * 0.2 * 0.5;
      if (Math.abs(b.vy) < 30) b.vy = 0;
    } else if (b.y < b.r && (b.inside || b.vy < 0)) {
      b.y = b.r; hit(b.vy, Math.PI / 2); b.vy = -b.vy * WALL_BOUNCE;
    }
    if (!b.inside && b.y >= b.r) b.inside = true;
  }

  function render(b) {
    const s = b.sq;
    b.el.style.transform =
      `translate3d(${(b.x - b.r).toFixed(1)}px, ${(b.y - b.r).toFixed(1)}px, 0) ` +
      `rotate(${b.dir.toFixed(3)}rad) scale(${(1 + s).toFixed(3)}, ${(1 - s).toFixed(3)}) rotate(${(-b.dir).toFixed(3)}rad) ` +
      `rotate(${b.angle.toFixed(3)}rad)`;
  }

  let startTime = 0;
  function frame(now) {
    if (!running) return;
    if (!startTime) startTime = now;
    const t = now - startTime;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) { step(STEP, t); acc -= STEP; }
    let energy = 0;
    for (const b of bodies) {
      render(b);
      energy += Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.sqv) * 40 + Math.abs(b.av) * 20 + (b.drag ? 999 : 0);
      if (t < b.spawnAt) energy += 999;
    }
    quietFrames = energy < 30 * bodies.length ? quietFrames + 1 : 0;
    if (quietFrames > 45 || !visible) { running = false; return; }
    requestAnimationFrame(frame);
  }

  function wake() {
    quietFrames = 0;
    if (running || reducedMotion || !visible) return;
    running = true;
    last = 0;
    requestAnimationFrame(frame);
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  }).observe(root);

  document.addEventListener('visibilitychange', () => {
    visible = document.visibilityState === 'visible';
    if (visible) wake();
  });

  let resizeRaf = 0;
  new ResizeObserver(() => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      measure();
      if (reducedMotion) layoutStart(); else { bodies.forEach(render); wake(); }
    });
  }).observe(root);

  return { shake, setTilt, poke: (x, y) => poke(x ?? W / 2, y ?? H, 1) };
}

function averageColor(img) {
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 12;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, 12, 12);
    const d = ctx.getImageData(0, 0, 12, 12).data;
    let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) continue;
      r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
    }
    if (!n) return null;
    return `rgba(${(r / n) | 0}, ${(g / n) | 0}, ${(b / n) | 0}, 0.75)`;
  } catch {
    return null;
  }
}
