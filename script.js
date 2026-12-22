/**
 * Mohamed Akram — Retro Pixel-Art Portfolio Logic
 * Sound effects, pixel background, themes, modals and the music player.
 * The samurai game lives in samurai.js
 */

// --- 8-Bit Web Audio Sound Effects Synthesizer ---
class RetroAudio {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
  }

  // Play crisp 8-bit tone
  playTone(frequency, type = 'square', duration = 0.08, gainVal = 0.05) {
    if (!this.enabled) return;
    try {
      this.initContext();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);

      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  // Button click blip
  click() {
    this.playTone(480, 'square', 0.05, 0.04);
  }

  // Hover tick
  hover() {
    this.playTone(880, 'sine', 0.02, 0.015);
  }

  // Modal open fanfare
  open() {
    this.playTone(523.25, 'triangle', 0.06, 0.05);
    setTimeout(() => this.playTone(659.25, 'triangle', 0.06, 0.05), 60);
    setTimeout(() => this.playTone(783.99, 'triangle', 0.1, 0.05), 120);
  }

  // Modal close blip
  close() {
    this.playTone(440, 'square', 0.05, 0.04);
    setTimeout(() => this.playTone(220, 'square', 0.08, 0.04), 50);
  }

  // Success coin sound
  success() {
    this.playTone(987.77, 'square', 0.08, 0.05);
    setTimeout(() => this.playTone(1318.51, 'square', 0.2, 0.06), 80);
  }

  // Slide from one pitch to another: whooshes, hits and roars
  sweep(from, to, type, duration, gainVal) {
    if (!this.enabled) return;
    try {
      this.initContext();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(from, now);
      osc.frequency.exponentialRampToValueAtTime(to, now + duration);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start();
      osc.stop(now + duration);
    } catch (e) {
      console.warn('Audio play error:', e);
    }
  }

  // Samurai game
  slash() { this.sweep(1500, 260, 'triangle', 0.09, 0.06); }
  hit() { this.sweep(420, 110, 'square', 0.08, 0.05); }
  kill() { this.sweep(620, 60, 'sawtooth', 0.22, 0.05); }
  hurt() { this.sweep(300, 90, 'sawtooth', 0.2, 0.06); }
  jump() { this.sweep(220, 520, 'square', 0.1, 0.025); }
  dash() { this.sweep(180, 900, 'triangle', 0.12, 0.05); }
  slam() { this.sweep(120, 30, 'square', 0.28, 0.08); }
  fire() { this.sweep(700, 180, 'sawtooth', 0.16, 0.03); }
  roar() { this.sweep(170, 45, 'sawtooth', 0.8, 0.08); }

  // Samurai falls
  die() {
    this.playTone(280, 'sawtooth', 0.12, 0.06);
    setTimeout(() => this.playTone(210, 'sawtooth', 0.15, 0.06), 100);
    setTimeout(() => this.playTone(140, 'sawtooth', 0.25, 0.06), 220);
  }

  // Healing, level cleared, victory
  bonus() {
    this.playTone(523.25, 'triangle', 0.06, 0.06);
    setTimeout(() => this.playTone(659.25, 'triangle', 0.06, 0.06), 50);
    setTimeout(() => this.playTone(783.99, 'triangle', 0.06, 0.06), 100);
    setTimeout(() => this.playTone(1046.50, 'triangle', 0.15, 0.06), 150);
  }
}

const sfx = new RetroAudio();
window.retroSfx = sfx;

// --- Toast Notification ---
let toastTimer = null;
function showToast(message, withSound = true) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  if (withSound) sfx.success();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

const htmlEl = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// ==========================================================================
// PIXEL FIELD: background cells that light up around the cursor
// ==========================================================================
class PixelField {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.waves = [];
    this.last = null;
    this.frame = null;
    this.resize();
    this.readTheme();

    window.addEventListener('resize', () => this.resize());
    if (reducedMotion.matches) return;

    window.addEventListener('pointermove', (e) => this.trail(e.clientX, e.clientY), { passive: true });
    window.addEventListener('pointerdown', (e) => this.wave(e.clientX, e.clientY), { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { this.last = null; });
  }

  resize() {
    const cell = parseInt(getComputedStyle(htmlEl).getPropertyValue('--cell'), 10) || 26;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = this.canvas.getBoundingClientRect();
    this.cell = cell;
    this.cols = Math.ceil(width / cell);
    this.rows = Math.ceil(height / cell);
    this.energy = new Float32Array(this.cols * this.rows);
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  readTheme() {
    this.color = getComputedStyle(htmlEl).getPropertyValue('--accent').trim();
  }

  heat(col, row, amount) {
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return;
    const i = row * this.cols + col;
    if (amount > this.energy[i]) this.energy[i] = amount;
  }

  // Heat the cells along the path since the last event, so fast moves leave no gaps
  trail(x, y) {
    const from = this.last || { x, y };
    this.last = { x, y };
    const steps = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / this.cell));
    const reach = 2.6;
    for (let s = 1; s <= steps; s++) {
      const cx = (from.x + (x - from.x) * s / steps) / this.cell;
      const cy = (from.y + (y - from.y) * s / steps) / this.cell;
      for (let row = Math.floor(cy - reach); row <= cy + reach; row++) {
        for (let col = Math.floor(cx - reach); col <= cx + reach; col++) {
          const d = Math.hypot(col + 0.5 - cx, row + 0.5 - cy);
          if (d < reach) this.heat(col, row, (1 - d / reach) * (0.55 + Math.random() * 0.45));
        }
      }
    }
    this.wake();
  }

  wave(x, y) {
    if (reducedMotion.matches) return;
    this.waves.push({ x: x / this.cell, y: y / this.cell, r: 0 });
    this.wake();
  }

  wake() {
    if (!this.frame) {
      this.time = performance.now();
      this.frame = requestAnimationFrame((t) => this.tick(t));
    }
  }

  tick(now) {
    const dt = Math.min(50, Math.max(0, now - this.time));
    this.time = now;
    this.frame = null;

    const maxRadius = 15;
    this.waves = this.waves.filter((w) => {
      w.r += dt * 0.024;
      const fade = 1 - w.r / maxRadius;
      if (fade <= 0) return false;
      for (let row = Math.floor(w.y - w.r - 1); row <= w.y + w.r + 1; row++) {
        for (let col = Math.floor(w.x - w.r - 1); col <= w.x + w.r + 1; col++) {
          const off = Math.abs(Math.hypot(col + 0.5 - w.x, row + 0.5 - w.y) - w.r);
          if (off < 0.8) this.heat(col, row, fade * 0.9);
        }
      }
      return true;
    });

    const { ctx, cell, cols, energy } = this;
    const decay = Math.exp(-dt / 330);
    let active = this.waves.length > 0;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.fillStyle = this.color;
    for (let i = 0; i < energy.length; i++) {
      if (energy[i] < 0.03) { energy[i] = 0; continue; }
      active = true;
      const level = Math.ceil(energy[i] * 5) / 5; // stepped, like a limited palette
      const size = Math.round(level * (cell - 4));
      const inset = (cell - size) / 2;
      ctx.globalAlpha = 0.08 + level * 0.3;
      ctx.fillRect((i % cols) * cell + inset, Math.floor(i / cols) * cell + inset, size, size);
      energy[i] *= decay;
    }
    ctx.globalAlpha = 1;
    if (active) this.frame = requestAnimationFrame((t) => this.tick(t)); // sleeps when nothing glows
  }
}

const pixelField = new PixelField(document.getElementById('pixelField'));

// --- Themes ---
const themeToggle = document.getElementById('themeToggle');
const themeMenu = document.getElementById('themeMenu');
const themeOptions = [...document.querySelectorAll('[data-theme-option]')];

function applyTheme(name) {
  htmlEl.dataset.theme = name;
  localStorage.setItem('akram_theme', name);
  themeOptions.forEach((o) => o.setAttribute('aria-checked', String(o.dataset.themeOption === name)));
  pixelField.readTheme();
}

function switchTheme(name) {
  if (name === htmlEl.dataset.theme) return;
  const box = themeToggle.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  if (!document.startViewTransition || reducedMotion.matches) {
    applyTheme(name);
    return;
  }
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => applyTheme(name)).ready.then(() => {
    htmlEl.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 480, easing: 'steps(12)', pseudoElement: '::view-transition-new(root)' }
    );
  }).catch(() => {});
}

function setThemeMenu(open) {
  themeMenu.hidden = !open;
  themeToggle.setAttribute('aria-expanded', String(open));
  if (open) themeOptions.find((o) => o.getAttribute('aria-checked') === 'true')?.focus();
}

applyTheme(htmlEl.dataset.theme);
themeToggle.addEventListener('click', () => {
  sfx.click();
  setThemeMenu(themeMenu.hidden);
});
themeOptions.forEach((option, i) => {
  option.addEventListener('click', () => {
    sfx.click();
    setThemeMenu(false);
    themeToggle.focus();
    switchTheme(option.dataset.themeOption);
  });
  option.addEventListener('keydown', (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    themeOptions[(i + step + themeOptions.length) % themeOptions.length].focus();
  });
});
document.addEventListener('click', (e) => {
  if (!themeMenu.hidden && !e.target.closest('.theme-picker')) setThemeMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !themeMenu.hidden) {
    setThemeMenu(false);
    themeToggle.focus();
  }
});

// --- CRT Scanlines Toggle ---
const crtToggle = document.getElementById('crtToggle');
const crtOverlay = document.getElementById('crtOverlay');

function setCrt(on) {
  crtOverlay.classList.toggle('disabled', !on);
  crtToggle.setAttribute('aria-pressed', String(on));
}

setCrt(localStorage.getItem('akram_crt') !== 'disabled');
crtToggle.addEventListener('click', () => {
  sfx.click();
  const on = crtOverlay.classList.contains('disabled');
  setCrt(on);
  localStorage.setItem('akram_crt', on ? 'enabled' : 'disabled');
});

// --- Sound FX Toggle ---
const soundToggle = document.getElementById('soundToggle');

function setSfx(on) {
  sfx.enabled = on;
  soundToggle.setAttribute('aria-pressed', String(on));
}

setSfx(localStorage.getItem('akram_sfx') !== 'off');
soundToggle.addEventListener('click', () => {
  setSfx(!sfx.enabled);
  localStorage.setItem('akram_sfx', sfx.enabled ? 'on' : 'off');
  sfx.click();
});

// --- Modals Controller (Gallery, Contact & Samurai game) ---
const galleryModal = document.getElementById('galleryModal');
const contactModal = document.getElementById('contactModal');
const gameModal = document.getElementById('gameModal');
const navLinks = [...document.querySelectorAll('.nav-link')];
let modalOpener = null;

function openModal(modal) {
  closeAllModals();
  modalOpener = document.activeElement;
  modal.classList.add('open');
  sfx.open();
  document.body.style.overflow = 'hidden';
  modal.querySelector('.modal-close-btn, .gallery-back-btn')?.focus({ preventScroll: true });
  if (modal === galleryModal) startGalleryVideos();
  if (modal === gameModal) samuraiGame.open();
}

function closeModal(modal) {
  if (!modal || !modal.classList.contains('open')) return;
  modal.classList.remove('open');
  sfx.close();
  document.body.style.overflow = '';
  if (modal === gameModal) samuraiGame.pause();
  if (modal === galleryModal) stopGalleryVideos();
  modalOpener?.focus({ preventScroll: true });
}

function closeAllModals() {
  [galleryModal, contactModal, gameModal].forEach(closeModal);
}

// Openers
[
  ['navGalleryBtn', galleryModal],
  ['navContactBtn', contactModal],
  ['heroContactBtn', contactModal],
  ['navGameBtn', gameModal]
].forEach(([id, modal]) => {
  document.getElementById(id)?.addEventListener('click', (e) => {
    e.preventDefault();
    openModal(modal);
  });
});

document.getElementById('navHomeBtn').addEventListener('click', (e) => {
  e.preventDefault();
  sfx.click();
  window.scrollTo({ top: 0 });
});

// Close buttons and backdrops
[
  ['closeGalleryBtn', galleryModal],
  ['closeContactBtn', contactModal],
  ['closeGameBtn', gameModal],
  ['contactBackdrop', contactModal],
  ['gameBackdrop', gameModal]
].forEach(([id, modal]) => {
  document.getElementById(id)?.addEventListener('click', () => closeModal(modal));
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAllModals();
  // Keep Tab inside the open dialog
  const modal = document.querySelector('.retro-modal.open, .gallery-fullscreen-page.open');
  if (e.key !== 'Tab' || !modal) return;
  const stops = [...modal.querySelectorAll('a[href], button')].filter((el) => el.offsetParent !== null && el.tabIndex >= 0);
  const edge = e.shiftKey ? stops[0] : stops[stops.length - 1];
  if (document.activeElement === edge || !modal.contains(document.activeElement)) {
    e.preventDefault();
    (e.shiftKey ? stops[stops.length - 1] : stops[0]).focus();
  }
});

// Highlight Home or Projects as the page scrolls
const projectsSection = document.getElementById('projects');
new IntersectionObserver(([entry]) => {
  navLinks.forEach((l) => l.classList.remove('active'));
  document.getElementById(entry.isIntersecting ? 'navProjectsBtn' : 'navHomeBtn').classList.add('active');
}, { rootMargin: '-45% 0px -45% 0px' }).observe(projectsSection);

function startGalleryVideos() {
  document.querySelectorAll('.pin-video').forEach((v) => {
    v.muted = true;
    v.play().catch(() => {});
  });
}

function stopGalleryVideos() {
  document.querySelectorAll('.pin-video').forEach((v) => v.pause());
}

// --- Copy to Clipboard Buttons ---
document.querySelectorAll('.copy-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    navigator.clipboard.writeText(btn.dataset.copy)
      .then(() => showToast(`Copied ${btn.dataset.copy}`))
      .catch(() => showToast('Could not copy. Select the text instead.', false));
  });
});

// --- Hover ticks ---
document.querySelectorAll('.lang, .nav-link, .icon-btn, .project, .copy-btn, .btn').forEach((item) => {
  item.addEventListener('mouseenter', () => sfx.hover());
});

// --- Language icons: say what each one is used for ---
document.querySelectorAll('.lang').forEach((btn) => {
  btn.addEventListener('click', () => showToast(`${btn.dataset.tech}: ${btn.dataset.use}`));
});

// --- Hero name: split into letters that arrive one by one ---
let letterIndex = 0;
document.querySelectorAll('.hero h1 > span').forEach((word) => {
  word.innerHTML = [...word.textContent]
    .map((ch) => `<span class="ch" style="--i:${letterIndex++}">${ch}</span>`).join('');
});

// --- Terminal: types a command, then prints the result ---
const terminal = document.getElementById('terminal');
const termCommand = document.getElementById('termCommand');
const termResult = document.getElementById('termResult');
const TERMINAL_LINES = [
  ['python -c "print(\'Hello, World!\')"', '> im Ready :) .'],
  ['brew coffee', '> Coffee Level: 100% ☕'],
  ['./load_weights', '> Loading ML weights... [OK]'],
  ['status --active', '> AI + Economics Ready.'],
  ['whoami', '> Algeria AI Dev: Mohamed Akram']
];
let terminalLine = 0;
let typingTimer = null;

function runTerminal([command, result]) {
  clearTimeout(typingTimer);
  if (reducedMotion.matches) {
    termCommand.textContent = command;
    termResult.textContent = result;
    return;
  }
  let typed = 0;
  termResult.textContent = '';
  termCommand.textContent = '';
  termCommand.classList.add('typing');
  const type = () => {
    termCommand.textContent = command.slice(0, ++typed);
    if (typed < command.length) {
      typingTimer = setTimeout(type, 28 + Math.random() * 45);
    } else {
      typingTimer = setTimeout(() => {
        termCommand.classList.remove('typing');
        termResult.textContent = result;
      }, 320);
    }
  };
  typingTimer = setTimeout(type, 250);
}

terminal.addEventListener('click', () => {
  sfx.click();
  terminalLine = (terminalLine + 1) % TERMINAL_LINES.length;
  runTerminal(TERMINAL_LINES[terminalLine]);
});
runTerminal(TERMINAL_LINES[0]);

// --- Scroll reveal: only for items that start below the fold ---
if (!reducedMotion.matches) {
  const revealer = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => {
      e.target.classList.add('in');
      revealer.unobserve(e.target);
      // Hand the element back to its own hover transitions
      setTimeout(() => e.target.classList.remove('reveal', 'in'), 900);
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('.section > h2, .project, .prose p, .service, .cred').forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.style.setProperty('--i', [...el.parentElement.children].indexOf(el) % 3);
    el.classList.add('reveal');
    revealer.observe(el);
  });
}

// ==========================================================================
// MUSIC PLAYER
// ==========================================================================

const PLAYLIST_TRACKS = [
  { id: 1, title: '7AM (Slowed + Reverb)', artist: 'Lofi Aesthetic', file: 'music/7AM (Slowed + Reverb).mp3', cover: 'music/covers/7am.jpg' },
  { id: 2, title: 'ISVVC - COOL WIT THE PIMP', artist: 'ISVVC', file: 'music/ISVVC - COOL WIT THE PIMP.mp3', cover: 'music/covers/isvvc.jpg' },
  { id: 3, title: 'MOOD - I RUN WITH TROUBLE', artist: 'MOOD', file: 'music/MOOD - I RUN WITH TROUBLE.mp3', cover: 'music/covers/mood.jpg' },
  { id: 4, title: 'Midnight Club', artist: 'Synthwave Night', file: 'music/Midnight Club.mp3', cover: 'music/covers/midnight.jpg' },
  { id: 5, title: 'Palace (Slowed + Reverb)', artist: 'Chill Wave', file: 'music/Palace (Slowed + Reverb).mp3', cover: 'music/covers/palace.jpg' },
  { id: 6, title: "Sittin' Sideways", artist: 'Phonk Classics', file: "music/Sittin' Sideways.mp3", cover: 'music/covers/sittin.jpg' },
  { id: 7, title: 'Tek It', artist: 'Cafuné', file: 'music/Tek It.mp3', cover: 'music/covers/tekit.jpg' }
];

class MusicPlayer {
  constructor() {
    const el = (id) => document.getElementById(id);
    this.root = el('music');
    this.audio = el('mainAudioPlayer');
    this.toggle = el('musicToggle');
    this.seek = el('musicSeek');
    this.volume = el('musicVolume');
    this.muteBtn = el('musicMuteBtn');
    this.playBtns = [...this.root.querySelectorAll('[data-play]')];
    this.index = 0;
    this.shuffle = false;
    this.seeking = false;
    this.lastVolume = 80;

    this.buildPlaylist(el('playlistItems'));

    // Come back to the last track and volume
    const savedTrack = parseInt(localStorage.getItem('akram_music_track'), 10);
    this.load(PLAYLIST_TRACKS[savedTrack] ? savedTrack : 0, false);
    const savedVolume = parseFloat(localStorage.getItem('retro_music_volume'));
    this.setVolume(Number.isFinite(savedVolume) ? Math.round(savedVolume * 100) : 80);

    this.toggle.addEventListener('click', () => this.setOpen(!this.isOpen));
    el('musicCloseBtn').addEventListener('click', () => {
      this.setOpen(false);
      this.toggle.focus();
    });
    document.addEventListener('click', (e) => {
      if (this.isOpen && !e.composedPath().includes(this.root)) this.setOpen(false);
    });

    this.playBtns.forEach((b) => b.addEventListener('click', () => this.togglePlay()));
    el('musicPrevBtn').addEventListener('click', () => this.previous());
    el('musicNextBtn').addEventListener('click', () => this.step(1));
    el('musicShuffleBtn').addEventListener('click', (e) => {
      this.shuffle = !this.shuffle;
      e.currentTarget.setAttribute('aria-pressed', String(this.shuffle));
    });
    el('musicLoopBtn').addEventListener('click', (e) => {
      this.audio.loop = !this.audio.loop;
      e.currentTarget.setAttribute('aria-pressed', String(this.audio.loop));
    });

    // Native sliders: work with mouse, touch and keyboard
    this.seek.addEventListener('input', () => {
      this.seeking = true;
      this.showTime((this.seek.value / 1000) * (this.audio.duration || 0));
    });
    this.seek.addEventListener('change', () => {
      if (this.audio.duration) this.audio.currentTime = (this.seek.value / 1000) * this.audio.duration;
      this.seeking = false;
    });
    this.volume.addEventListener('input', () => this.setVolume(Number(this.volume.value)));
    this.muteBtn.addEventListener('click', () => this.setVolume(this.audio.volume > 0 ? 0 : this.lastVolume));

    this.audio.addEventListener('timeupdate', () => { if (!this.seeking) this.showTime(this.audio.currentTime); });
    this.audio.addEventListener('loadedmetadata', () => this.showTime(this.audio.currentTime));
    this.audio.addEventListener('ended', () => this.step(1));
    this.audio.addEventListener('play', () => this.onState(true));
    this.audio.addEventListener('pause', () => this.onState(false));
    this.audio.addEventListener('error', () => {
      if (this.wantsPlay) showToast('This track could not be loaded.', false);
      this.wantsPlay = false;
      this.onState(false);
    });

    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Escape' && this.isOpen) this.setOpen(false);
      if (document.querySelector('.retro-modal.open, .gallery-fullscreen-page.open')) return;
      if (e.key.toLowerCase() === 'm') this.setOpen(!this.isOpen);
      if (e.key === ' ' && this.isOpen && !e.target.closest('button, a, input')) {
        e.preventDefault();
        this.togglePlay();
      }
    });

    if ('mediaSession' in navigator) {
      navigator.mediaSession.setActionHandler('previoustrack', () => this.previous());
      navigator.mediaSession.setActionHandler('nexttrack', () => this.step(1));
    }

    this.canvas = el('musicViz');
    this.drawBars();
  }

  get isOpen() { return this.root.classList.contains('is-open'); }

  setOpen(open) {
    this.root.classList.toggle('is-open', open);
    this.toggle.setAttribute('aria-expanded', String(open));
    this.toggle.setAttribute('aria-label', open ? 'Close music player' : 'Open music player');
    if (open) { sfx.open(); this.animate(); } else { sfx.close(); }
  }

  buildPlaylist(list) {
    this.tracks = PLAYLIST_TRACKS.map((track, i) => {
      const li = document.createElement('li');
      li.innerHTML = `<button class="track" type="button"><img src="${track.cover}" alt="" width="32" height="32"><span></span><i class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></i></button>`;
      li.querySelector('span').textContent = track.title;
      const btn = li.firstElementChild;
      btn.addEventListener('click', () => (i === this.index ? this.togglePlay() : this.load(i, true)));
      list.appendChild(li);
      return btn;
    });
  }

  load(index, autoplay) {
    this.index = (index + PLAYLIST_TRACKS.length) % PLAYLIST_TRACKS.length;
    const track = PLAYLIST_TRACKS[this.index];
    this.audio.src = encodeURI(track.file);
    document.getElementById('musicCover').src = track.cover;
    document.getElementById('musicDockCover').src = track.cover;
    document.getElementById('musicTitle').textContent = track.title;
    document.getElementById('musicDockTitle').textContent = track.title;
    document.getElementById('musicArtist').textContent = track.artist;
    this.tracks.forEach((t, i) => t.setAttribute('aria-current', String(i === this.index)));
    this.showTime(0);
    localStorage.setItem('akram_music_track', this.index);
    if ('mediaSession' in navigator && window.MediaMetadata) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title, artist: track.artist, artwork: [{ src: track.cover }]
      });
    }
    if (autoplay) this.play();
  }

  play() {
    this.wantsPlay = true;
    this.connectAnalyser();
    this.audio.play().catch((err) => {
      if (err.name !== 'AbortError') console.warn('Audio playback prevented:', err);
    });
  }

  togglePlay() {
    if (this.audio.paused) this.play(); else this.audio.pause();
  }

  step(direction) {
    if (!this.shuffle) return this.load(this.index + direction, true);
    const offset = 1 + Math.floor(Math.random() * (PLAYLIST_TRACKS.length - 1));
    this.load(this.index + offset, true); // never repeats the current track
  }

  // Like most players: restart the song first, go back only near its start
  previous() {
    if (this.audio.currentTime > 3) this.audio.currentTime = 0;
    else this.step(-1);
  }

  onState(playing) {
    this.root.classList.toggle('is-playing', playing);
    this.playBtns.forEach((b) => b.setAttribute('aria-label', playing ? 'Pause' : 'Play'));
    if (playing) this.animate();
  }

  showTime(seconds) {
    const total = this.audio.duration || 0;
    const part = total ? seconds / total : 0;
    if (!this.seeking) this.seek.value = part * 1000;
    this.seek.style.setProperty('--fill', `${part * 100}%`);
    this.seek.setAttribute('aria-valuetext', `${this.format(seconds)} of ${this.format(total)}`);
    document.getElementById('musicCurrentTime').textContent = this.format(seconds);
    document.getElementById('musicTotalDuration').textContent = this.format(total);
  }

  format(seconds) {
    const s = Math.floor(seconds || 0);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  setVolume(percent) {
    const value = Math.max(0, Math.min(100, percent));
    if (value > 0) this.lastVolume = value;
    this.audio.volume = value / 100;
    this.volume.value = value;
    this.volume.style.setProperty('--fill', `${value}%`);
    this.muteBtn.setAttribute('aria-pressed', String(value === 0));
    localStorage.setItem('retro_music_volume', String(value / 100));
  }

  // Real spectrum of the song. Desktop only: on phones, routing audio through
  // Web Audio can stop it when the screen locks. Opened as a local file, the
  // browser would silence it. Both keep the plain bars instead.
  connectAnalyser() {
    if (this.analyser) { this.audioCtx.resume(); return; }
    if (!location.protocol.startsWith('http') || !matchMedia('(hover: hover)').matches) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.audioCtx = new Ctx();
    this.analyser = this.audioCtx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.75;
    this.audioCtx.createMediaElementSource(this.audio).connect(this.analyser);
    this.analyser.connect(this.audioCtx.destination);
    this.audioCtx.resume();
    this.spectrum = new Uint8Array(this.analyser.frequencyBinCount);
  }

  animate() {
    if (this.frame) return;
    const tick = () => {
      this.drawBars();
      const run = this.isOpen && !this.audio.paused && !reducedMotion.matches;
      this.frame = run ? requestAnimationFrame(tick) : null;
    };
    this.frame = requestAnimationFrame(tick);
  }

  drawBars() {
    const ctx = this.canvas.getContext('2d');
    const { width, height } = this.canvas;
    const css = getComputedStyle(htmlEl);
    const bars = 24;
    const rows = 7;
    const w = width / bars;
    const h = height / rows;
    const playing = !this.audio.paused;
    if (this.analyser && playing) this.analyser.getByteFrequencyData(this.spectrum);
    ctx.clearRect(0, 0, width, height);
    for (let b = 0; b < bars; b++) {
      let level = 0;
      if (playing && this.analyser) {
        level = this.spectrum[Math.floor(Math.pow(b / bars, 1.6) * 90) + 1] / 255;
      } else if (playing) {
        level = 0.5 + 0.4 * Math.sin(performance.now() / 260 + b * 0.9);
      }
      const lit = Math.max(1, Math.round(level * rows));
      for (let r = 0; r < rows; r++) {
        ctx.fillStyle = css.getPropertyValue(r < lit && playing ? '--accent' : '--surface-2');
        ctx.fillRect(Math.round(b * w), Math.round(height - (r + 1) * h), Math.floor(w) - 2, Math.floor(h) - 1);
      }
    }
  }
}

const samuraiGame = new SamuraiGame(gameModal);
const musicPlayer = new MusicPlayer();

// Say hello: one ripple from the avatar once the page is in
window.addEventListener('load', () => {
  const box = document.querySelector('.avatar-frame').getBoundingClientRect();
  setTimeout(() => pixelField.wave(box.left + box.width / 2, box.top + box.height / 2), 500);
});
