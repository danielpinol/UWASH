// Inicia el typewriter al cargar
window.addEventListener('DOMContentLoaded', () => startTypewriterLoop());


// ── DEPTH PARTICLES ───────────────────────────────────────────────
const canvas = document.getElementById('grid-canvas');
const ctx    = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const PARTICLE_COUNT = 180;

function randomParticle(fromCenter) {
  const angle = Math.random() * Math.PI * 2;
  const dist  = fromCenter ? Math.random() * 0.1 : Math.random();
  return {
    x:     0.5 + Math.cos(angle) * dist * 0.5,
    y:     0.5 + Math.sin(angle) * dist * 0.5,
    z:     Math.random(),
    speed: 0.00008 + Math.random() * 0.0001,
  };
}

const particles = Array.from({ length: PARTICLE_COUNT }, () => randomParticle(false));

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const W  = canvas.width;
  const H  = canvas.height;
  const cx = W / 2;
  const cy = H / 2;

  for (const p of particles) {
    p.z -= p.speed;
    if (p.z <= 0) {
      Object.assign(p, randomParticle(true));
      p.z = 1;
    }

    const scale = 1 / p.z;
    const sx    = (p.x - 0.5) * scale * W + cx;
    const sy    = (p.y - 0.5) * scale * H + cy;

    if (sx < 0 || sx > W || sy < 0 || sy > H) {
      Object.assign(p, randomParticle(true));
      p.z = 1;
      continue;
    }

    const size  = Math.max(0.3, (1 - p.z) * 2.2);
    const alpha = (1 - p.z) * 0.55;

    const pz2 = p.z + p.speed * 8;
    const sc2 = 1 / pz2;
    const tx  = (p.x - 0.5) * sc2 * W + cx;
    const ty  = (p.y - 0.5) * sc2 * H + cy;

    ctx.strokeStyle = `rgba(0,212,255,${alpha * 0.4})`;
    ctx.lineWidth   = size * 0.5;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(sx, sy);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(sx, sy, size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0,212,255,${alpha})`;
    ctx.fill();
  }

  requestAnimationFrame(drawParticles);
}

drawParticles();



// ── TYPEWRITER LOOP ───────────────────────────────────────────────
const tagline   = 'Tu auto limpio mientras estudias.';
const twEl      = document.getElementById('typewriter');
const glyphPool = '01!?@#$%&<>{}[]|\\/=+-*^~_░▒▓';

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function scrambleChar(prefix, realChar) {
  // Flash 3 random glyphs before landing on the real character
  for (let k = 0; k < 3; k++) {
    twEl.textContent = prefix + glyphPool[Math.floor(Math.random() * glyphPool.length)];
    await sleep(32);
  }
  twEl.textContent = prefix + realChar;
}

async function startTypewriterLoop() {
  await sleep(400);

  while (true) {
    // Type forward with scramble effect
    for (let i = 0; i < tagline.length; i++) {
      await scrambleChar(tagline.slice(0, i), tagline[i]);
      await sleep(45 + Math.random() * 30);
    }

    // Hold 5 seconds
    await sleep(5000);

    // Erase backward (clean, no scramble)
    for (let i = tagline.length; i >= 0; i--) {
      twEl.textContent = tagline.slice(0, i);
      await sleep(25 + Math.random() * 15);
    }

    // Brief pause before retyping
    await sleep(600);
  }
}


// ── STAT COUNTERS ─────────────────────────────────────────────────
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const duration = 1600;
  const start = performance.now();

  function update(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target);
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      animateCounter(e.target);
      counterObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-count').forEach(el => counterObserver.observe(el));


// ── SCROLL REVEAL ─────────────────────────────────────────────────
const revealEls = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('revealed');
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });

revealEls.forEach(el => revealObserver.observe(el));


// ── SLIDES ────────────────────────────────────────────────────────
const slides = document.querySelectorAll('[data-s]');


// ── SCROLL INDICATOR ─────────────────────────────────────────────
const scrollIndicator = document.querySelector('.scroll-indicator');

window.addEventListener('scroll', () => {
  scrollIndicator.style.opacity = window.scrollY > 100 ? '0' : '1';
});


// ── CUSTOM CURSOR (mix-blend-mode: difference) ────────────────────
const cursor = document.getElementById('cursor');
let curX = 0, curY = 0;
let mouseX = 0, mouseY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

function animateCursor() {
  curX += (mouseX - curX) * 0.14;
  curY += (mouseY - curY) * 0.14;
  cursor.style.left = curX + 'px';
  cursor.style.top  = curY + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

// Expand over clickable elements
const hoverTargets = 'a, button, .step-row';
document.querySelectorAll(hoverTargets).forEach(el => {
  el.addEventListener('mouseenter', () => cursor.classList.add('expanded'));
  el.addEventListener('mouseleave', () => cursor.classList.remove('expanded'));
});

// Burst on click
document.addEventListener('mousedown', () => cursor.classList.add('clicked'));
document.addEventListener('mouseup',   () => cursor.classList.remove('clicked'));


// ── MAGNETIC BUTTON ───────────────────────────────────────────────
const btnCta = document.getElementById('btn-cta');

btnCta.addEventListener('mousemove', e => {
  const rect    = btnCta.getBoundingClientRect();
  const centerX = rect.left + rect.width  / 2;
  const centerY = rect.top  + rect.height / 2;
  const dx = (e.clientX - centerX) * 0.25;
  const dy = (e.clientY - centerY) * 0.25;
  btnCta.style.transform = `translate(${dx}px, ${dy}px)`;
});

btnCta.addEventListener('mouseleave', () => {
  btnCta.style.transform = 'translate(0, 0)';
});


// ── HORIZONTAL SLIDE NAVIGATION ───────────────────────────────────────
const sliderEl = document.getElementById('slider');
let currentSlide = 0;

function goTo(idx) {
  currentSlide = Math.max(0, Math.min(idx, slides.length - 1));
  sliderEl.style.transform = `translateX(${-currentSlide * 100}vw)`;
  slides[currentSlide].querySelectorAll('.reveal').forEach(el => el.classList.add('revealed'));

  slides[currentSlide].querySelectorAll('.stat-count').forEach(el => {
    if (!el.dataset.counted) {
      el.dataset.counted = '1';
      animateCounter(el);
    }
  });
}

document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') goTo(currentSlide + 1);
  if (e.key === 'ArrowLeft')  goTo(currentSlide - 1);
});

goTo(0);
