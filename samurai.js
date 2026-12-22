/**
 * Samurai vs Devils — a three-level pixel action game.
 *
 *   1. Sprites       pixel maps turned into small canvases
 *   2. SamuraiWorld  rules only: levels, fighting, devils, the Oni King (no DOM)
 *   3. SamuraiGame   drawing, keyboard and touch input, overlay
 *
 * To change a level, edit SAMURAI_LEVELS. script.js creates the game.
 */

// ==========================================================================
// 1. SPRITES
// ==========================================================================
const SAMURAI_COLORS = {
  K: '#1d1826', h: '#4d4264', S: '#f3c8a2', s: '#c88d6c', G: '#0c0a10',
  R: '#e23b3b', r: '#96222f', W: '#f6f2e6', w: '#b4b0c6',
  B: '#4658ab', b: '#2c3873', O: '#e9b040', o: '#a8711f',
  Y: '#f2dfa4', T: '#e9b040', t: '#c98326',
  P: '#9a5fd0', p: '#6a3a9c', C: '#3fa39a', c: '#276e6d',
  M: '#c92f3a', m: '#861c30', F: '#ff8a2a', f: '#ffd257', H: '#2a1420',
  A: '#4a4658', a: '#2d2a3a', E: '#ffe94d'
};

// Devils face the camera, so only the left half is drawn and then mirrored
const mirrored = (rows) => rows.map((r) => r + [...r].reverse().join(''));
const pixels = (text) => text.trim().split(/\s+/);

const SAMURAI_BODY = pixels(`
......KK........
.....KKKK.......
......KK........
....KKKKKKK.....
...KKhhKKKKK....
...RRRRRRRRR....
...KKSSSSSSS....
...KKSGGSGGS....
....KSSSSSSS....
.....sSSSSS.....
....BBWWWBB.....
...BBBBWBBBB....
...BbBBBBBBB....
...BbBBBBBBB....
....OOOOOOO.....
....bBBBBBB.....`);

const SAMURAI_LEGS = {
  idle: pixels(`
....wWWWWWW.....
....wWWWWWWW....
...wWWW.WWWW....
...wWWW.wWWW....
...wWW...WWW....
...KKK...KKK....`),
  stride: pixels(`
....wWWWWWW.....
...wWWWWWWWW....
..wWWWW.WWWWW...
.wWWW....wWWW...
KWW.......WWK...
KK.........KK...`),
  pass: pixels(`
....wWWWWWW.....
....wWWWWWW.....
....wWWWWWW.....
.....WWWWW......
...KWWwWW.......
...K..KKK.......`),
  jump: pixels(`
....wWWWWWW.....
...wWWWWWWWW....
...wWWWWWWWWW...
..wWWW...WWKK...
..KWW...........
..KK............`)
};

const DEVIL_MAPS = {
  imp1: mirrored(pixels(`
.Y......
.YY.....
.YYRRRRR
..RRRRRR
..RrrRRR
..REErRR
..RRKERR
..RRRRRR
..RWKKKK
...RWKWK
..rRRRRR
.RR.RRRR
.RR.rRRR
....TtTT
....TTtT
....RR..
...rrr..`)),
  imp2: mirrored(pixels(`
.Y......
.YY.....
.YYRRRRR
..RRRRRR
..RrrRRR
..REErRR
..RRKERR
..RRRRRR
..RWKKKK
...RWKWK
RR.RRRRR
.RRRRRRR
....rRRR
....TtTT
....TTtT
...RR...
..rrr...`)),
  bat1: mirrored(pixels(`
P............
PP.......Y...
PPP......YPPP
PpPP....PPPPP
.PpPPP.PppPPP
.PPpPPPPEEpPP
..PPpPPPPKEPP
..P.PpPPPPPPP
.....P.PWKKKK
........PWKWK
.........PPPP
..........pP.`)),
  bat2: mirrored(pixels(`
.............
.........Y...
.........YPPP
........PPPPP
.......PppPPP
..PPPPPPEEpPP
.PPpPPPPPKEPP
PPpPPpPPPPPPP
PpPPpP.PWKKKK
PPP.P...PWKWK
PP.......PPPP
P.........pP.`)),
  brute: mirrored(pixels(`
..Y..........
..YY.........
..YYY...HHHHH
...YYHHHHHHHH
....YHHHHHHHH
.....HCCCCCCC
.....CccCCCCC
.....CEEccCCC
.....CCKEECCC
.....CCCCCCCc
.....CWCKKKKK
.....CWWKWKWK
......CCCCCCC
...CCCcCCCCCC
..CCCCCcccCCC
.CCCCcCCCCCCC
.CCC.cCCCcCCC
.CCC.CCCCCCCC
.CCC..CCCcCCC
.cCC..CCCCCCC
..cc..TTtTTTT
......TtTTTtT
......TTTtTTT
......CCCC...
......CCC....
.....cccc....`)),
  king: mirrored(pixels(`
....Y...............
...YY...............
...YY............F..
...YYY........F.FFF.
....YYY......FF.FFFF
....YYYY..FF.FFFFfFF
.....YYYYFFFFFFfffff
......YYFFFFHHHHHHHH
.......FFHHHHHHHHHHH
......FFHHMMMMMMMMMM
......FHHMMMMMMMMMMM
.....FFHHMMmmMMMMMMM
.....FHHMMKKKmmMMMMM
.....FHHMMKEEKKmMMMM
......HHMMMKEEEKMMMM
......HHMMMMKKKKMmMM
.......HMMMMMMMMMmKM
.......HMMWMMMMMMMMM
.......HMMWWKKKKKKKK
........MMWWKWKWKWKK
........MmWKKKKKKKKK
.........MmKWKWKWKWK
..........MMmmmmmmmm
.....AAAAA.MMMMMMMMM
...AAAAAAAA.OOOOOOOO
..AAaaaaaAAAMMOMMOMM
.AAaAAAAAaAAMMMOOMMM
.AaAAAAAAAaAMMMMMMMM
.AAAAAAAAAAAmMMMMMMm
..MMMMMMMMAAmmMMMMmm
..MMMMMMM..MMmmmmmMM
.MMMMMMMM..MMMMMMMMM
.MMMmMMM...mMMmMMmMM
.MMMMMMM...OOOOOOOOO
.MMmMMM....OAOAOOOOO
..MMMM.....AAAAAAAAA
...........AaAAAaAAA
..........AAaAAAaAAA
..........AAaAAAaAAA
..........MMMMMM....
..........MMMMM.....
.........aaaaaa.....
.........aaaaaa.....`))
};

const HEART_MAP = pixels(`
.RR.RR.
RWRRRRR
RRRRRRR
.RRRRR.
..RRR..
...R...`);

const ONIGIRI_MAP = pixels(`
....WW....
...WWWW...
..WWWWWW..
..WWWWWW..
.WWKKKKWW.
.WWKKKKWW.
.wwKKKKww.`);

// Build a sprite with a dark outline, plus an all-white copy for hit flashes
function makeSprite(rows) {
  const w = rows[0].length;
  const h = rows.length;
  const draw = (flash) => {
    const c = document.createElement('canvas');
    c.width = w + 2;
    c.height = h + 2;
    const g = c.getContext('2d');
    const solid = (x, y) => (rows[y]?.[x] ?? '.') !== '.';
    for (let y = -1; y <= h; y++) {
      for (let x = -1; x <= w; x++) {
        if (solid(x, y)) g.fillStyle = flash ? '#fff' : SAMURAI_COLORS[rows[y][x]];
        else if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) g.fillStyle = '#0d0a14';
        else continue;
        g.fillRect(x + 1, y + 1, 1, 1);
      }
    }
    return c;
  };
  return { w, h, img: draw(false), flash: draw(true) };
}

// ==========================================================================
// 2. WORLD: every rule of the game, stepped 60 times a second
// ==========================================================================
const VIEW_H = 180;
const GROUND = 152;
const ARENA = 320;
const MAX_HP = 5;

// Each wave locks the road at `x` until its devils are dead
const SAMURAI_LEVELS = [
  {
    name: 'Bamboo Road',
    intro: 'Small devils block the way',
    length: 1240,
    platforms: [[330, 116, 52], [760, 116, 60]],
    waves: [
      { x: 120, devils: ['imp', 'imp'] },
      { x: 480, devils: ['imp', 'imp', 'imp'] },
      { x: 840, devils: ['brute', 'imp', 'imp'] }
    ]
  },
  {
    name: 'Burning Village',
    intro: 'Slash fireballs to send them back',
    length: 1600,
    platforms: [[200, 116, 56], [610, 116, 56], [960, 116, 56], [1330, 116, 56]],
    waves: [
      { x: 120, devils: ['imp', 'imp', 'bat'] },
      { x: 480, devils: ['bat', 'bat', 'imp'] },
      { x: 840, devils: ['brute', 'bat', 'imp'] },
      { x: 1200, devils: ['brute', 'imp', 'imp', 'bat'] }
    ]
  },
  {
    name: 'Demon Castle',
    intro: 'The Oni King is waiting',
    length: 1200,
    platforms: [[150, 116, 48], [860, 116, 44], [1036, 116, 44]],
    waves: [
      { x: 80, devils: ['imp', 'imp', 'bat', 'bat'] },
      { x: 440, devils: ['brute', 'brute'] },
      { x: 810, devils: ['king'] }
    ]
  }
];

const DEVILS = {
  imp: { hp: 2, w: 14, h: 17, points: 100 },
  bat: { hp: 1, w: 18, h: 12, points: 150 },
  brute: { hp: 5, w: 20, h: 26, points: 300 },
  king: { hp: 34, w: 32, h: 40, points: 3000 }
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

class SamuraiWorld {
  // emit(name, data) reports sounds and story moments to whoever is watching
  constructor(viewW = 320, emit = () => {}) {
    this.viewW = viewW;
    this.emit = emit;
    this.score = 0;
    this.loadLevel(0);
  }

  loadLevel(index) {
    this.index = index;
    this.level = SAMURAI_LEVELS[index];
    this.levelScore = this.score; // a retry starts from here
    this.state = 'play';
    this.time = 0;
    this.wave = 0;
    this.arena = null;
    this.queue = [];
    this.devils = [];
    this.shots = [];
    this.items = [];
    this.bits = [];
    this.king = null;
    this.camX = 0;
    this.shake = 0;
    this.freeze = 0;
    this.endTimer = 0;
    this.player = {
      x: 40, y: GROUND, vx: 0, vy: 0, face: 1, hp: MAX_HP, ground: true,
      attack: 0, swing: 0, dash: 0, dashWait: 0, safe: 60, stun: 0, run: 0
    };
    this.buffer = { jump: 0, slash: 0, dash: 0 };
  }

  retry() {
    this.score = this.levelScore;
    this.loadLevel(this.index);
  }

  // Remember a tap for a few frames so quick presses are never lost
  press(action) { this.buffer[action] = 9; }

  step(held) {
    if (this.freeze > 0) { this.freeze--; return; }
    this.time++;
    if (this.shake > 0) this.shake--;
    this.stepBits();

    if (this.state === 'play' || this.state === 'victory') this.stepPlayer(held);
    this.stepWaves();
    this.stepDevils();
    this.stepShots();
    this.stepItems();
    this.stepCamera();
    for (const k in this.buffer) if (this.buffer[k] > 0) this.buffer[k]--;

    if (this.state === 'victory' && --this.endTimer <= 0) { this.state = 'won'; this.emit('won'); }
    if (this.state === 'dying' && --this.endTimer <= 0) { this.state = 'dead'; this.emit('dead'); }
  }

  // --- Samurai ---
  stepPlayer(held) {
    const p = this.player;
    if (p.safe > 0) p.safe--;
    if (p.dashWait > 0) p.dashWait--;

    if (p.stun > 0) {
      p.stun--;
    } else if (p.dash > 0) {
      p.dash--;
      p.vx = p.face * 4;
      p.vy = 0;
      if (p.dash % 3 === 0) this.bits.push({ ghost: true, x: p.x, y: p.y, face: p.face, life: 12, max: 12 });
    } else {
      const dir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
      if (dir && !p.attack) p.face = dir;
      // Slashing on the ground slows the samurai down but never roots him
      p.vx = dir * (p.attack && p.ground ? 0.8 : 1.7);
      p.run = dir && p.ground ? p.run + 1 : 0;

      if (this.buffer.jump && p.ground) {
        this.buffer.jump = 0;
        p.vy = -4.4;
        p.ground = false;
        this.emit('jump');
      }
      if (p.vy < -1.6 && !held.jump) p.vy = -1.6; // short tap, short hop

      if (this.buffer.dash && !p.dashWait) {
        this.buffer.dash = 0;
        if (dir) p.face = dir;
        p.dash = 13;
        p.dashWait = 44;
        p.attack = 0;
        this.emit('dash');
      } else if (this.buffer.slash && !p.attack) {
        this.buffer.slash = 0;
        if (dir) p.face = dir;
        p.attack = 18;
        p.swing++;
        this.emit('slash');
      }
    }

    if (p.attack > 0) {
      p.attack--;
      if (p.attack <= 14 && p.attack >= 8) this.cut();
    }

    // Move, then land on the ground or on top of a platform
    if (!p.dash) p.vy = Math.min(p.vy + 0.22, 5);
    const before = p.y;
    p.x += p.vx;
    p.y += p.vy;
    const [lo, hi] = this.arena === null ? [8, this.level.length - 8] : [this.arena + 8, this.arena + ARENA - 8];
    p.x = clamp(p.x, lo, hi);
    const wasInAir = !p.ground;
    p.ground = false;
    if (p.vy >= 0) {
      if (p.y >= GROUND) { p.y = GROUND; p.ground = true; }
      for (const [x, y, w] of this.level.platforms) {
        if (before <= y && p.y >= y && p.x > x - 4 && p.x < x + w + 4) { p.y = y; p.ground = true; }
      }
      if (p.ground) {
        p.vy = 0;
        if (wasInAir) this.dust(p.x, p.y, 3);
      }
    }

    // Through the gate
    if (this.state === 'play' && this.index < SAMURAI_LEVELS.length - 1 && this.arena === null &&
        this.wave === this.level.waves.length && p.x > this.level.length - 50) {
      this.score += p.hp * 100;
      this.state = 'cleared';
      this.emit('cleared');
    }
  }

  get playerBox() {
    const p = this.player;
    return { x: p.x - 4, y: p.y - 18, w: 8, h: 18 };
  }

  boxOf(d) { return { x: d.x - d.w / 2, y: d.y - d.h, w: d.w, h: d.h }; }

  // The blade: hits every devil once per swing and sends fireballs back
  cut() {
    const p = this.player;
    const blade = { x: p.face > 0 ? p.x - 4 : p.x - 28, y: p.y - 30, w: 32, h: 34 };
    for (const d of this.devils) {
      if (d.lastSwing !== p.swing && d.state !== 'enter' && overlap(blade, this.boxOf(d))) {
        d.lastSwing = p.swing;
        this.hurtDevil(d, 1, p.face);
      }
    }
    for (const s of this.shots) {
      if (s.kind === 'fire' && !s.friendly && overlap(blade, { x: s.x - 4, y: s.y - 4, w: 8, h: 8 })) {
        s.friendly = true;
        s.vx = p.face * 3.2;
        s.vy = -s.vy * 0.4;
        this.score += 25;
        this.sparks(s.x, s.y, '#ffd257', 6);
        this.emit('deflect');
      }
    }
  }

  hurtPlayer(fromX) {
    const p = this.player;
    if (p.safe > 0 || p.dash > 0 || this.state !== 'play') return;
    p.hp--;
    p.safe = 80;
    p.stun = 14;
    p.attack = 0;
    p.vx = (p.x < fromX ? -1 : 1) * 1.8;
    p.vy = -2;
    p.ground = false;
    this.freeze = 5;
    this.shake = 10;
    this.sparks(p.x, p.y - 12, '#e23b3b', 10);
    if (p.hp <= 0) {
      this.state = 'dying';
      this.endTimer = 70;
      this.burst(p.x, p.y, ['#4658ab', '#f6f2e6', '#e23b3b', '#1d1826'], 60, 12, 20);
      this.emit('die');
    } else {
      this.emit('hurt');
    }
  }

  // --- Waves ---
  stepWaves() {
    const next = this.level.waves[this.wave];
    if (this.arena === null) {
      if (next && this.state === 'play' && this.player.x > next.x + 90) {
        this.arena = next.x;
        this.queue = next.devils.map((kind, i) => ({ kind, wait: 10 + i * 45, side: i % 2 ? -1 : 1 }));
        if (next.devils.includes('king')) this.emit('boss');
      }
      return;
    }
    this.queue = this.queue.filter((q) => {
      if (--q.wait > 0) return true;
      this.spawn(q.kind, q.side);
      return false;
    });
    if (!this.queue.length && !this.devils.length && this.state === 'play') {
      this.arena = null;
      this.wave++;
      this.emit('wave');
    }
  }

  spawn(kind, side) {
    const { hp, w, h } = DEVILS[kind];
    const mid = this.arena + ARENA / 2;
    const d = {
      kind, w, h, hp, max: hp, side, vx: 0, vy: 0, face: -side, state: 'walk', t: 0, flash: 0,
      wait: 40 + Math.random() * 40, seed: Math.random() * 100,
      x: mid + side * (ARENA / 2 + 6), y: GROUND
    };
    if (kind === 'bat') d.y = 60;
    if (kind === 'king') {
      Object.assign(d, { x: mid + 70, y: -20, state: 'enter' });
      this.king = d;
    }
    this.devils.push(d);
    return d;
  }

  hurtDevil(d, damage, dir) {
    if (d.hp <= 0) return;
    d.hp -= damage;
    d.flash = 6;
    this.freeze = 3;
    this.sparks(d.x - dir * 4, d.y - d.h / 2, '#fff', 6);
    if (d.kind === 'imp' || d.kind === 'bat') {
      d.x += dir * 6;
      d.state = 'walk';
      d.wait = Math.max(d.wait, 24);
    }
    if (d.hp > 0) { this.emit('hit'); return; }

    this.score += DEVILS[d.kind].points;
    const colors = {
      imp: ['#e23b3b', '#96222f', '#f2dfa4'], bat: ['#9a5fd0', '#6a3a9c', '#ffe94d'],
      brute: ['#3fa39a', '#276e6d', '#e9b040'], king: ['#c92f3a', '#ff8a2a', '#ffd257', '#4a4658']
    }[d.kind];
    this.burst(d.x, d.y, colors, d.kind === 'king' ? 160 : 34, d.w, d.h);
    if (d.kind === 'brute') this.items.push({ x: d.x, y: GROUND, life: 900 });
    this.emit('kill');

    if (d.kind === 'king') {
      // The strongest devil is dead: everything he called dies with him
      this.devils.forEach((o) => { if (o !== d) this.burst(o.x, o.y, ['#e23b3b', '#ffd257'], 24, o.w, o.h); o.hp = 0; });
      this.shots = [];
      this.score += this.player.hp * 200;
      this.shake = 50;
      this.freeze = 16;
      this.state = 'victory';
      this.endTimer = 170;
      this.emit('kingdown');
    }
  }

  // --- Devils ---
  stepDevils() {
    for (const d of this.devils) {
      if (d.flash > 0) d.flash--;
      d.t++;
      if (this.state === 'play' || d.kind === 'king') this[`think_${d.kind}`](d, this.player);
      if (d.state !== 'enter') d.x = clamp(d.x, this.arena - 10, this.arena + ARENA + 10);
    }
    // Keep devils from standing inside each other
    for (const a of this.devils) {
      for (const b of this.devils) {
        if (a !== b && a.kind === b.kind && Math.abs(a.x - b.x) < 12) a.x += a.x < b.x || (a.x === b.x && a.seed < b.seed) ? -0.4 : 0.4;
      }
    }
    this.devils = this.devils.filter((d) => d.hp > 0);
  }

  go(d, state) { d.state = state; d.t = 0; }

  touch(d) { if (overlap(this.boxOf(d), this.playerBox)) this.hurtPlayer(d.x); }

  // Imp: runs up, crouches as a warning, then leaps
  think_imp(d, p) {
    const gap = p.x - d.x;
    if (d.state === 'walk') {
      d.face = Math.sign(gap) || 1;
      if (Math.abs(gap) > 30) d.x += d.face * 0.8;
      if (d.wait > 0) d.wait--;
      else if (Math.abs(gap) < 46) this.go(d, 'warn');
    } else if (d.state === 'warn') {
      if (d.t > 26) { this.go(d, 'leap'); d.vx = d.face * 2; d.vy = -2.5; }
    } else {
      d.x += d.vx;
      d.y += d.vy;
      d.vy += 0.2;
      this.touch(d);
      if (d.y >= GROUND) { d.y = GROUND; d.vy = 0; this.go(d, 'walk'); d.wait = 55 + Math.random() * 40; }
    }
  }

  // Winged devil: hovers just in reach of a jump and spits fire
  think_bat(d, p) {
    const gap = p.x - d.x;
    d.face = Math.sign(gap) || 1;
    d.y += (106 + Math.sin((d.t + d.seed * 9) / 22) * 7 - d.y) * 0.06;
    if (d.state === 'walk') {
      const want = Math.abs(gap) - 80;
      if (Math.abs(want) > 8) d.x += Math.sign(want) * d.face * 0.7;
      d.x = clamp(d.x, this.arena + 12, this.arena + ARENA - 12);
      if (d.wait > 0) d.wait--; else this.go(d, 'warn');
    } else if (d.t > 34) {
      this.fire(d.x, d.y - 4, p.x, p.y - 10, 1.5);
      this.go(d, 'walk');
      d.wait = 110 + Math.random() * 50;
    }
  }

  // Brute: slow, tough, one heavy club swing
  think_brute(d, p) {
    const gap = p.x - d.x;
    if (d.state === 'walk') {
      d.face = Math.sign(gap) || 1;
      if (Math.abs(gap) > 24) d.x += d.face * 0.5;
      if (d.wait > 0) d.wait--; else if (Math.abs(gap) < 36) this.go(d, 'warn');
    } else if (d.state === 'warn') {
      if (d.t > 42) {
        this.go(d, 'slam');
        this.shake = 8;
        this.emit('slam');
        this.dust(d.x + d.face * 26, GROUND, 8);
      }
    } else {
      if (d.t < 8) this.club(d, 40, 26);
      if (d.t > 50) { this.go(d, 'walk'); d.wait = 30; }
    }
  }

  club(d, reach, height) {
    if (overlap({ x: d.face > 0 ? d.x : d.x - reach, y: d.y - height, w: reach, h: height }, this.playerBox)) this.hurtPlayer(d.x);
  }

  // Oni King: four attacks, each with a warning; angrier below half health
  think_king(d, p) {
    const gap = p.x - d.x;
    const angry = d.hp <= d.max / 2;
    if (angry && !d.angry && d.state === 'walk') {
      d.angry = true;
      this.go(d, 'roar');
      this.shake = 30;
      this.emit('roar');
      this.queue.push({ kind: 'imp', wait: 30, side: 1 }, { kind: 'imp', wait: 50, side: -1 });
      this.items.push({ x: this.arena + ARENA / 2, y: GROUND, life: 1200 });
    }
    if (this.state !== 'play' && d.state === 'walk') return;

    switch (d.state) {
      case 'enter':
        d.vy += 0.25;
        d.y += d.vy;
        if (d.y >= GROUND) {
          d.y = GROUND;
          d.vy = 0;
          this.go(d, 'roar');
          this.shake = 30;
          this.dust(d.x, GROUND, 20);
          this.emit('roar');
        }
        break;
      case 'roar':
        if (d.t > 60) { this.go(d, 'walk'); d.wait = 30; }
        break;
      case 'walk':
        d.face = Math.sign(gap) || 1;
        if (Math.abs(gap) > 30) d.x += d.face * (angry ? 0.8 : 0.55);
        if (--d.wait > 0) break;
        if (Math.abs(gap) < 48) this.go(d, d.last === 'warn' ? 'crouch' : 'warn');
        else this.go(d, ['crouch', 'charge-warn', 'breathe'].filter((s) => s !== d.last)[Math.floor(Math.random() * 2)]);
        d.last = d.state;
        break;
      case 'warn': // club swing
        if (d.t > (angry ? 26 : 34)) { this.go(d, 'slam'); this.shake = 14; this.emit('slam'); this.dust(d.x + d.face * 40, GROUND, 10); }
        break;
      case 'slam':
        if (d.t < 8) this.club(d, 58, 34);
        if (d.t > 46) this.rest(d);
        break;
      case 'crouch': // leap, landing sends a shockwave both ways
        if (d.t > (angry ? 24 : 32)) { this.go(d, 'leap'); d.vy = -5.4; d.vx = clamp(gap / 44, -3.4, 3.4); }
        break;
      case 'leap':
        d.x += d.vx;
        d.y += d.vy;
        d.vy += 0.24;
        if (d.vy > 0) this.touch(d);
        if (d.y >= GROUND) {
          d.y = GROUND;
          this.go(d, 'land');
          this.shake = 20;
          this.emit('slam');
          this.dust(d.x, GROUND, 16);
          for (const dir of [-1, 1]) this.shots.push({ kind: 'wave', x: d.x + dir * 20, y: GROUND, vx: dir * (angry ? 2.5 : 2), vy: 0, t: 0 });
        }
        break;
      case 'land':
        if (d.t > 50) this.rest(d);
        break;
      case 'charge-warn':
        if (d.t % 8 === 0) this.dust(d.x - d.face * 12, GROUND, 2);
        if (d.t > (angry ? 30 : 40)) { this.go(d, 'charge'); this.emit('dash'); }
        break;
      case 'charge':
        d.x += d.face * (angry ? 4 : 3.3);
        this.touch(d);
        if (d.t % 4 === 0) this.dust(d.x, GROUND, 2);
        if (d.x < this.arena + 24 || d.x > this.arena + ARENA - 24) { this.shake = 14; this.emit('slam'); this.go(d, 'land'); }
        break;
      case 'breathe': {
        const shots = angry ? 5 : 3;
        if (d.t >= 36 && (d.t - 36) % 12 === 0) {
          const n = (d.t - 36) / 12;
          if (n < shots) this.fire(d.x + d.face * 12, d.y - 22, p.x, p.y - 10 - (n % 2) * 14, 2);
          else this.rest(d);
        }
        break;
      }
    }
  }

  rest(d) { this.go(d, 'walk'); d.wait = d.angry ? 26 : 44; }

  // --- Fireballs and shockwaves ---
  fire(x, y, tx, ty, speed) {
    const len = Math.hypot(tx - x, ty - y) || 1;
    this.shots.push({ kind: 'fire', x, y, vx: ((tx - x) / len) * speed, vy: ((ty - y) / len) * speed, t: 0 });
    this.emit('fire');
  }

  stepShots() {
    this.shots = this.shots.filter((s) => {
      s.x += s.vx;
      s.y += s.vy;
      s.t++;
      const fire = s.kind === 'fire';
      const box = fire ? { x: s.x - 3, y: s.y - 3, w: 6, h: 6 } : { x: s.x - 5, y: s.y - 11, w: 10, h: 11 };
      if (s.friendly) {
        const hit = this.devils.find((d) => d.state !== 'enter' && overlap(box, this.boxOf(d)));
        if (hit) { this.hurtDevil(hit, 2, Math.sign(s.vx)); return false; }
      } else if (overlap(box, this.playerBox)) {
        this.hurtPlayer(s.x);
        if (fire && !this.player.dash) return false;
      }
      if (fire && s.y > GROUND) { this.sparks(s.x, GROUND - 2, '#ff8a2a', 5); return false; }
      const edge = this.arena ?? this.camX;
      return s.x > edge - 20 && s.x < edge + ARENA + 20 && s.t < 400;
    });
  }

  // Rice balls dropped by brutes heal one heart
  stepItems() {
    this.items = this.items.filter((i) => {
      if (this.state === 'play' && Math.abs(i.x - this.player.x) < 13 && this.player.y > GROUND - 14) {
        this.player.hp = Math.min(MAX_HP, this.player.hp + 1);
        this.score += 50;
        this.emit('heal');
        return false;
      }
      return --i.life > 0;
    });
  }

  stepCamera() {
    const [lo, hi] = this.arena === null ? [0, this.level.length] : [this.arena, this.arena + ARENA];
    const want = clamp(this.player.x + this.player.face * 16 - this.viewW / 2, lo, Math.max(lo, hi - this.viewW));
    this.camX += (want - this.camX) * 0.09;
  }

  // --- Loose pixels ---
  sparks(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const life = 10 + Math.random() * 12;
      this.bits.push({ x, y, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.7) * 3.4, g: 0.12, color, size: 2, life, max: life });
    }
  }

  dust(x, y, n) {
    for (let i = 0; i < n; i++) {
      const life = 12 + Math.random() * 12;
      this.bits.push({ x: x + (Math.random() - 0.5) * 14, y: y - 1, vx: (Math.random() - 0.5) * 1.6, vy: -Math.random() * 0.9, g: 0, color: '#d8cdb8', size: 2, life, max: life });
    }
  }

  burst(x, y, colors, n, w, h) {
    for (let i = 0; i < n; i++) {
      const life = 24 + Math.random() * 34;
      this.bits.push({
        x: x + (Math.random() - 0.5) * w, y: y - Math.random() * h, vx: (Math.random() - 0.5) * 3.6, vy: -Math.random() * 3.6,
        g: 0.14, color: colors[i % colors.length], size: 2 + (i % 2), life, max: life
      });
    }
  }

  stepBits() {
    this.bits = this.bits.filter((b) => {
      if (!b.ghost) {
        b.x += b.vx;
        b.y += b.vy;
        b.vy += b.g;
        if (b.y > GROUND) { b.y = GROUND; b.vy = 0; b.vx *= 0.7; }
      }
      return --b.life > 0;
    });
  }
}

// ==========================================================================
// 3. GAME: drawing, input and the overlay
// ==========================================================================
const SCENES = [
  { sky: ['#16324a', '#1d4458', '#285a68', '#3a7377', '#558d84'], moon: '#f0ecd0', far: '#2c5a63', mid: '#1f4550', ground: '#4b5a3a', top: '#8aa65a', dirt: '#38432d', plank: '#8a6a42' },
  { sky: ['#2c1a3c', '#5a2747', '#93394a', '#cf5f42', '#ee9a52'], moon: '#ffdf9a', far: '#7c3348', mid: '#4a2138', ground: '#5a4038', top: '#a1744f', dirt: '#40302c', plank: '#7b4a34' },
  { sky: ['#1a0d1d', '#331022', '#561527', '#7f1d2b', '#a83232'], moon: '#ff6a4d', far: '#4a1426', mid: '#2b0f20', ground: '#47414f', top: '#7d7488', dirt: '#302b38', plank: '#6b3036' }
];

class SamuraiGame {
  constructor(modal) {
    const el = (id) => document.getElementById(id);
    this.modal = modal;
    this.canvas = el('gameCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.stage = el('gameStage');
    this.levelEl = el('gameLevel');
    this.scoreEl = el('gameScore');
    this.bestEl = el('gameBest');
    this.overlay = el('gameOverlay');
    this.titleEl = el('gameOverlayTitle');
    this.textEl = el('gameOverlayText');
    this.startBtn = el('gameStartBtn');
    this.banner = el('gameBanner');

    this.best = parseInt(localStorage.getItem('akram_samurai_best') || '0', 10);
    this.bestEl.textContent = this.best;
    this.held = { left: false, right: false, jump: false };
    this.mode = 'ready'; // ready, playing, paused, dead, won
    this.frameId = null;
    this.world = null;
    this.bind();
  }

  get running() { return this.mode === 'playing'; }

  // Called when the window opens
  open() {
    if (!this.sprites) {
      const make = (map) => Object.fromEntries(Object.entries(map).map(([k, rows]) => [k, makeSprite(rows)]));
      const legs = Object.fromEntries(Object.entries(SAMURAI_LEGS).map(([k, rows]) => [k, [...SAMURAI_BODY, ...rows]]));
      this.sprites = { ...make(DEVIL_MAPS), ...make(legs), heart: makeSprite(HEART_MAP), onigiri: makeSprite(ONIGIRI_MAP) };
    }
    if (!this.world) this.newWorld();
    this.fit();
    this.startBtn.focus({ preventScroll: true });
  }

  // Phones held upright get a narrower view so everything stays big enough
  fit() {
    const viewW = window.innerWidth < 560 && window.innerHeight > window.innerWidth ? 230 : 320;
    this.canvas.width = viewW;
    this.canvas.height = VIEW_H;
    this.stage.style.aspectRatio = `${viewW} / ${VIEW_H}`;
    this.world.viewW = viewW;
    this.draw();
  }

  newWorld() {
    this.world = new SamuraiWorld(this.canvas.width, (name) => this.onEvent(name));
    this.paintScene();
    this.showScore();
  }

  // --- Flow ---
  start() {
    this.newWorld();
    this.play();
    this.announce();
  }

  // Start button: begin, continue, or retry the current level
  startOrResume() {
    if (this.running) return;
    if (this.mode === 'dead') {
      this.world.retry();
      this.play();
      this.announce();
    } else if (this.mode === 'paused') {
      this.play();
    } else {
      this.start();
    }
  }

  play() {
    this.mode = 'playing';
    this.overlay.classList.add('hidden');
    this.startBtn.tabIndex = -1;
    this.stage.focus({ preventScroll: true });
    this.release();
    this.last = performance.now();
    this.lag = 0;
    cancelAnimationFrame(this.frameId);
    this.frameId = requestAnimationFrame((t) => this.frame(t));
  }

  pause() {
    if (!this.running) return;
    this.show('paused', 'Paused', 'Your fight is saved', 'Resume');
  }

  show(mode, title, text, button) {
    this.mode = mode;
    cancelAnimationFrame(this.frameId);
    this.banner.classList.remove('show');
    this.titleEl.textContent = title;
    this.textEl.textContent = text;
    this.startBtn.textContent = button;
    this.startBtn.tabIndex = 0;
    this.overlay.classList.remove('hidden');
    // Wait a moment so a key mashed in the fight does not press the button
    setTimeout(() => {
      if (!this.running && this.modal.classList.contains('open')) this.startBtn.focus({ preventScroll: true });
    }, 700);
  }

  announce() {
    const { index, level } = this.world;
    this.say(`Level ${index + 1}: ${level.name}`, level.intro);
  }

  say(title, text) {
    this.banner.replaceChildren(
      Object.assign(document.createElement('strong'), { textContent: title }),
      Object.assign(document.createElement('span'), { textContent: text })
    );
    this.banner.classList.remove('show');
    void this.banner.offsetWidth; // restart the animation
    this.banner.classList.add('show');
  }

  onEvent(name) {
    const sounds = {
      slash: 'slash', hit: 'hit', kill: 'kill', hurt: 'hurt', jump: 'jump', dash: 'dash', slam: 'slam', roar: 'roar',
      fire: 'fire', deflect: 'success', heal: 'bonus', cleared: 'bonus', won: 'bonus', die: 'die', kingdown: 'roar'
    };
    if (sounds[name]) sfx[sounds[name]]();
    if (name === 'boss') this.say('The Oni King', 'The strongest devil of all');
    if (name === 'cleared') this.say('Level cleared', `${this.world.player.hp} hearts left: +${this.world.player.hp * 100}`);
    if (name === 'cleared') this.clearedAt = this.world.time;
    if (name === 'dead') {
      const { index, level } = this.world;
      this.saveBest();
      this.show('dead', 'You fell', `Level ${index + 1}, ${level.name}. Your progress is kept.`, 'Try this level again');
    }
    if (name === 'won') {
      const record = this.saveBest();
      this.show('won', 'The Oni King has fallen', `Final score: ${this.world.score}${record ? ', a new best!' : ''}`, 'Play again');
    }
  }

  saveBest() {
    if (this.world.score <= this.best) return false;
    this.best = this.world.score;
    localStorage.setItem('akram_samurai_best', String(this.best));
    this.bestEl.textContent = this.best;
    return true;
  }

  showScore() {
    if (this.shownScore !== this.world.score) this.scoreEl.textContent = this.shownScore = this.world.score;
    const label = `${this.world.index + 1}/${SAMURAI_LEVELS.length}`;
    if (this.levelEl.textContent !== label) this.levelEl.textContent = label;
  }

  // Fixed 60 steps a second, whatever the screen's refresh rate
  frame(now) {
    if (!this.running) return;
    this.lag = Math.min(this.lag + now - this.last, 100);
    this.last = now;
    while (this.lag >= 1000 / 60 && this.running) {
      this.lag -= 1000 / 60;
      this.world.step(this.held);
      if (this.world.state === 'cleared' && this.world.time - this.clearedAt > 130) {
        this.world.loadLevel(this.world.index + 1);
        this.paintScene();
        this.announce();
      }
    }
    this.showScore();
    this.draw();
    if (this.running) this.frameId = requestAnimationFrame((t) => this.frame(t));
  }

  // --- Input ---
  release() { this.held.left = this.held.right = this.held.jump = false; }

  bind() {
    this.startBtn.addEventListener('click', () => { sfx.click(); this.startOrResume(); });
    document.getElementById('gameRestartBtn').addEventListener('click', () => { sfx.click(); this.start(); });

    // Key positions, not letters, so WASD also works as ZQSD on AZERTY keyboards
    const keys = {
      ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
      ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
      KeyJ: 'slash', KeyX: 'slash', KeyK: 'dash', KeyC: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash'
    };
    window.addEventListener('keydown', (e) => {
      if (!this.modal.classList.contains('open') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'KeyP') { if (this.running) this.pause(); else if (this.mode === 'paused') this.play(); return; }
      const action = keys[e.code];
      if (!action || !this.running) return;
      if (e.code === 'Space' && e.target.closest?.('button')) return; // Space still presses a focused button
      e.preventDefault();
      if (action in this.held) this.held[action] = true;
      if (!e.repeat) this.world.press(action);
    });
    window.addEventListener('keyup', (e) => {
      const action = keys[e.code];
      if (action in this.held) this.held[action] = false;
    });
    window.addEventListener('blur', () => this.pause());
    window.addEventListener('resize', () => { if (this.modal.classList.contains('open')) this.fit(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.pause(); });

    // Touch buttons. Fingers can slide from one to the next.
    const pad = document.getElementById('gamePad');
    const fingers = new Map();
    const update = (id, x, y) => {
      const before = fingers.get(id);
      const btn = x === null ? null : document.elementFromPoint(x, y)?.closest('#gamePad [data-key]');
      const now = btn?.dataset.key;
      if (now === before) return;
      if (now) fingers.set(id, now); else fingers.delete(id);
      const down = [...fingers.values()];
      for (const k in this.held) this.held[k] = down.includes(k);
      pad.querySelectorAll('[data-key]').forEach((b) => b.classList.toggle('down', down.includes(b.dataset.key)));
      if (now && this.running) this.world.press(now);
    };
    pad.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId);
      update(e.pointerId, e.clientX, e.clientY);
    });
    window.addEventListener('pointermove', (e) => { if (fingers.has(e.pointerId)) update(e.pointerId, e.clientX, e.clientY); });
    ['pointerup', 'pointercancel'].forEach((type) => window.addEventListener(type, (e) => update(e.pointerId, null)));
    pad.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // --- Scenery: painted once per level ---
  paintScene() {
    const { index, level } = this.world;
    const c = SCENES[index];
    let seed = 7 + index * 31;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const layer = (width, paint) => {
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(width);
      cv.height = VIEW_H;
      const g = cv.getContext('2d');
      paint((color, x, y, w, h) => { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, cv.width);
      return cv;
    };

    // Sky bands with dithered edges, moon and stars
    const sky = layer(ARENA, (r, w) => {
      c.sky.forEach((color, i) => {
        const y = i * 31;
        r(color, 0, y, w, VIEW_H - y);
        if (i) for (let x = 0; x < w; x += 4) { r(color, x, y - 2, 2, 2); r(c.sky[i - 1], x + 2, y, 2, 2); }
      });
      for (let i = 0; i < 34; i++) r('rgb(255 255 255 / 0.5)', rnd() * w, rnd() * 62, 1, 1);
      for (let y = -17; y <= 17; y++) {
        const half = Math.floor(Math.sqrt(17 * 17 - y * y));
        r(c.moon, 168 - half, 44 + y, half * 2, 1);
      }
      r('rgb(0 0 0 / 0.1)', 160, 36, 6, 4);
      r('rgb(0 0 0 / 0.1)', 170, 48, 8, 5);
    });

    // Roof with upturned ends, shared by the houses and the castle
    const roof = (r, color, x, y, w) => {
      for (let i = 0; i < 7; i++) r(color, x - i * 2, y + i, w + i * 4, 1);
      r(color, x - 16, y + 5, 4, 2);
      r(color, x + w + 12, y + 5, 4, 2);
    };

    const far = layer(level.length * 0.2 + ARENA, (r, w) => {
      if (index === 2) {
        // The castle grows as the samurai gets closer
        const cx = w * 0.62;
        [[120, 112], [92, 86], [66, 62], [42, 40]].forEach(([tw, y]) => {
          r(c.far, cx - tw / 2, y, tw, 60);
          roof(r, c.mid, cx - tw / 2, y, tw);
          for (let x = cx - tw / 2 + 8; x < cx + tw / 2 - 6; x += 14) r('#ff9a4a', x, y + 12, 4, 6);
        });
        r(c.far, cx - 90, 128, 180, 30);
      }
      for (let x = 0; x < w; x += 2) {
        const y = 112 + Math.sin(x / 34) * 13 + Math.sin(x / 13 + 2) * 6;
        r(c.far, x, Math.round(y / 2) * 2 + (index === 2 ? 18 : 0), 2, 80);
      }
    });

    const mid = layer(level.length * 0.5 + ARENA, (r, w) => {
      if (index === 0) {
        for (let x = 4; x < w; x += 13 + rnd() * 22) {
          const t = 3 + Math.floor(rnd() * 3);
          r(c.mid, x, 0, t, GROUND);
          for (let y = rnd() * 20; y < GROUND; y += 19) r('#4d8079', x, y, t, 1);
          for (let i = 0; i < 3; i++) {
            const y = 8 + rnd() * 66;
            const s = rnd() < 0.5 ? -1 : 1;
            for (let k = 0; k < 5; k++) r('#2d6158', x + s * k * 3, y + k * 2, 5, 2);
          }
        }
      } else if (index === 1) {
        for (let x = 10; x < w; x += 92 + rnd() * 46) {
          const hw = 46 + rnd() * 22;
          const y = 98 + rnd() * 12;
          r(c.mid, x, y, hw, 60);
          roof(r, '#33162b', x, y - 5, hw);
          for (let i = 8; i < hw - 8; i += 14) { r('#ffb347', x + i, y + 12, 7, 9); r(c.mid, x + i + 3, y + 12, 1, 9); }
        }
      } else {
        for (let x = 0; x < w; x += 58) {
          r(c.mid, x, 50, 9, 110);
          r('#421a2c', x + 1, 50, 2, 110);
          r(c.mid, x - 6, 58, 58, 5);
          r('#ff8a2a', x + 30, 63, 1, 6);
          r('#e23b3b', x + 26, 69, 9, 11);
          r('#ffd257', x + 29, 72, 3, 5);
        }
      }
    });

    const ground = layer(level.length + 8, (r, w) => {
      r(c.ground, 0, GROUND, w, VIEW_H);
      r(c.top, 0, GROUND, w, 3);
      for (let x = 0; x < w; x += 6) r(c.top, x + rnd() * 4, GROUND + 3, 2 + rnd() * 3, 1 + rnd() * 2);
      for (let i = 0; i < w / 7; i++) r(c.dirt, rnd() * w, GROUND + 7 + rnd() * 20, 4 + rnd() * 9, 2);
      for (const [x, y, pw] of level.platforms) {
        r('#120d18', x - 1, y - 1, pw + 2, 8);
        r(c.plank, x, y, pw, 6);
        r(c.top, x, y, pw, 2);
        for (let i = 12; i < pw; i += 13) r('#120d18', x + i, y + 2, 1, 4);
        r('#120d18', x + 5, y + 7, 3, GROUND - y - 7);
        r('#120d18', x + pw - 8, y + 7, 3, GROUND - y - 7);
      }
      if (index < SAMURAI_LEVELS.length - 1) this.paintGate(r, level.length - 44);
    });
    this.scene = { sky, far, mid, ground };
  }

  // Torii gate at the end of the road
  paintGate(r, x) {
    for (const dx of [-20, 14]) { r('#120d18', x + dx - 1, 92, 8, 60); r('#d2402f', x + dx, 92, 6, 60); r('#8f2430', x + dx, 92, 2, 60); r('#1d1826', x + dx - 1, 146, 8, 6); }
    r('#120d18', x - 33, 81, 66, 9);
    r('#1d1826', x - 32, 82, 64, 3);
    r('#d2402f', x - 30, 85, 60, 4);
    r('#120d18', x - 26, 97, 52, 6);
    r('#d2402f', x - 25, 98, 50, 4);
    r('#e9b040', x - 4, 90, 8, 8);
  }

  // --- Drawing ---
  draw() {
    const { ctx, world, scene, canvas } = this;
    const W = canvas.width;
    const shake = world.shake > 0 && !reducedMotion.matches ? Math.min(4, world.shake / 4) : 0;
    const jitter = () => Math.round((Math.random() - 0.5) * 2 * shake);
    const cam = Math.round(clamp(world.camX, 0, world.level.length - W));
    const t = world.time;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(scene.sky, 0, 0);
    ctx.drawImage(scene.far, -Math.round(cam * 0.2), 0);
    ctx.drawImage(scene.mid, -Math.round(cam * 0.5), 0);
    this.drawWeather(W, t, cam);
    ctx.setTransform(1, 0, 0, 1, jitter(), jitter());
    ctx.drawImage(scene.ground, -cam, 0);
    ctx.translate(-cam, 0);

    for (const i of world.items) {
      if (i.life > 180 || i.life % 12 < 8) this.sprite('onigiri', i.x, i.y - 2 - Math.round(Math.sin(t / 12) + 1));
    }
    for (const d of world.devils) this.drawDevil(d, t);
    if (world.state !== 'dying' && world.state !== 'dead') this.drawSamurai(t);
    for (const s of world.shots) this.drawShot(s);
    for (const b of world.bits) {
      if (b.ghost) {
        ctx.globalAlpha = (b.life / b.max) * 0.4;
        this.sprite('stride', b.x, b.y, b.face);
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = b.color;
        const size = b.life < b.max * 0.3 ? 1 : b.size;
        ctx.fillRect(Math.round(b.x), Math.round(b.y) - size, size, size);
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.drawHud(W, t);
  }

  // Leaves, embers or ash drifting across the view
  drawWeather(W, t, cam) {
    const { ctx } = this;
    const { index } = this.world;
    const color = ['#8fc07a', '#ffb347', '#d98a7a'][index];
    if (reducedMotion.matches) return;
    for (let i = 0; i < 22; i++) {
      const speed = 0.25 + (i % 5) * 0.09;
      const x = (((i * 71 - t * speed - cam * 0.7) % (W + 20)) + W + 20) % (W + 20) - 10;
      const rise = index === 0 ? t * speed : -t * speed;
      const y = (((i * 47 + rise) % 160) + 160) % 160;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x + Math.sin(t / 30 + i) * 4), Math.round(y), i % 3 ? 1 : 2, i % 4 ? 1 : 2);
    }
  }

  // x is the centre of the sprite, y its feet
  sprite(name, x, y, face = 1, flash = false) {
    const s = this.sprites[name];
    const { ctx } = this;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(face, 1);
    ctx.drawImage(flash ? s.flash : s.img, -s.w / 2 - 1, -s.h - 1);
    ctx.restore();
  }

  line(x0, y0, x1, y1, color, size = 1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    this.ctx.fillStyle = color;
    for (let i = 0; i <= steps; i++) {
      this.ctx.fillRect(Math.round(x0 + ((x1 - x0) * i) / steps), Math.round(y0 + ((y1 - y0) * i) / steps), size, size);
    }
  }

  drawSamurai(t) {
    const { ctx } = this;
    const p = this.world.player;
    if (p.safe > 0 && p.stun === 0 && !p.dash && this.world.state === 'play' && t % 8 < 3) return;
    const stride = Math.floor(p.run / 6) % 2;
    const pose = !p.ground ? 'jump' : p.dash ? 'stride' : p.run ? (stride ? 'pass' : 'stride') : 'idle';
    const bob = p.ground && !p.run && !p.dash && t % 60 < 30 ? 0 : pose === 'pass' ? -1 : 0;

    ctx.save();
    ctx.translate(Math.round(p.x), Math.round(p.y) + bob);
    ctx.scale(p.face, 1);

    // Headband tails stream behind him
    const flow = Math.min(3, Math.abs(p.vx) * 1.4);
    for (let i = 0; i < 9; i++) {
      const wave = Math.round(Math.sin(t / 5 - i / 1.6) * (0.6 + i * 0.14));
      const drop = Math.round((i * (3.2 - flow)) / 4 - p.vy * i * 0.12);
      ctx.fillStyle = i % 4 === 3 ? '#96222f' : '#e23b3b';
      ctx.fillRect(-6 - i, -17 + wave + drop, 1, 2);
      if (i < 6) ctx.fillRect(-6 - i, -15 - wave + drop, 1, 1);
    }

    const s = this.sprites[pose];
    ctx.drawImage(p.stun > 8 ? s.flash : s.img, -s.w / 2 - 1, -s.h - 1);

    // Sword arm: hand position and blade tip for each pose
    let hand = [4, -9];
    let tip = [17, -17];
    if (p.attack > 0) {
      const down = p.swing % 2 === 1;
      if (p.attack > 14) { hand = down ? [-2, -15] : [2, -7]; tip = down ? [-14, -25] : [-12, -2]; }
      else if (p.attack > 7) { hand = [7, -11]; tip = [24, down ? -8 : -15]; }
      else { hand = down ? [6, -7] : [5, -14]; tip = down ? [20, 0] : [15, -27]; }
    } else if (!p.ground) { hand = [5, -11]; tip = [15, -22]; }
    else if (p.run || p.dash) { hand = [-3, -8]; tip = [-18, -12]; }
    this.line(1, -11, hand[0], hand[1], '#2c3873', 3);
    this.line(hand[0], hand[1] + 1, tip[0], tip[1] + 1, '#0d0a14', 2);
    this.line(hand[0], hand[1], tip[0], tip[1], '#eef4ff', 1);
    ctx.fillStyle = '#e9b040';
    ctx.fillRect(hand[0] + Math.sign(tip[0] - hand[0]), hand[1] - 1, 2, 3);
    ctx.fillStyle = '#f3c8a2';
    ctx.fillRect(hand[0] - 1, hand[1], 2, 2);

    if (p.attack <= 14 && p.attack > 5) this.drawSlash(p);
    ctx.restore();
  }

  // Crescent that sweeps along with the blade
  drawSlash(p) {
    const { ctx } = this;
    const k = (14 - p.attack) / 8; // 0 to 1
    const down = p.swing % 2 === 1;
    for (let y = -32; y <= 8; y++) {
      for (let x = -4; x <= 30; x++) {
        const dist = Math.hypot(x, (y + 11) * 1.15);
        let a = (Math.atan2(y + 11, x) + 1.5) / 3; // 0 above, 1 below
        if (!down) a = 1 - a;
        const tail = clamp((a - (k * 1.5 - 0.75)) / 0.75, 0, 1);
        if (a < 0 || a > Math.min(1, k * 1.5 + 0.15) || tail <= 0) continue;
        const thick = 9 * tail * Math.sin(Math.PI * clamp(a, 0.05, 0.95));
        if (dist > 27 || dist < 27 - thick) continue;
        ctx.fillStyle = dist > 25 ? '#8fd8ff' : '#ffffff';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  drawDevil(d, t) {
    const { ctx } = this;
    const step = Math.floor((d.t + d.seed) / 9) % 2;
    const warn = d.state === 'warn' || d.state === 'charge-warn' || d.state === 'crouch' || (d.state === 'breathe' && d.t < 36);
    const white = d.flash > 2 || (warn && d.t % 10 < 3);
    let y = d.y;
    let x = d.x;

    if (d.kind === 'imp') this.sprite(d.state === 'walk' && step ? 'imp2' : 'imp1', x, y + (d.state === 'warn' ? 2 : 0), d.face, white);
    if (d.kind === 'bat') this.sprite(Math.floor(d.t / 7) % 2 ? 'bat1' : 'bat2', x, y, d.face, white);
    if (d.kind === 'brute') {
      if (d.state === 'walk') y -= step;
      this.sprite('brute', x, y, d.face, white);
      this.drawClub(d, x, y, 13, 22, 5);
    }
    if (d.kind === 'king') {
      if (d.state === 'walk') y -= step * 2;
      if (d.state === 'crouch') y += 3;
      if (d.state === 'roar') x += t % 4 < 2 ? 1 : -1;
      this.sprite('king', x, y, d.face, white);
      if (d.angry && t % 5 === 0 && this.running) this.world.sparks(d.x + (Math.random() - 0.5) * 24, d.y - 36, '#ff8a2a', 1);
      if (d.state === 'breathe') {
        ctx.fillStyle = t % 6 < 3 ? '#ffd257' : '#ff8a2a';
        const glow = Math.min(7, 2 + Math.floor(d.t / 7));
        ctx.fillRect(Math.round(x + d.face * 12 - glow / 2), Math.round(y - 22 - glow / 2), glow, glow);
      }
      this.drawClub(d, x, y, 17, 36, 8);
    }
    if (warn) {
      // "!" above any devil about to strike
      const top = Math.round(y - d.h - (d.kind === 'king' ? 10 : 12));
      ctx.fillStyle = '#0d0a14';
      ctx.fillRect(Math.round(x) - 2, top - 1, 4, 10);
      ctx.fillStyle = '#ffd257';
      ctx.fillRect(Math.round(x) - 1, top, 2, 5);
      ctx.fillRect(Math.round(x) - 1, top + 6, 2, 2);
    }
  }

  // Studded iron club: carried upright, lifted as a warning, then flat on the ground
  drawClub(d, x, y, reach, len, w) {
    const { ctx } = this;
    const flat = d.state === 'slam';
    const lift = d.state === 'warn' ? Math.min(12, d.t) : 0;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(d.face, 1);
    const box = (color, bx, by, bw, bh) => { ctx.fillStyle = color; ctx.fillRect(bx, by, bw, bh); };
    if (flat) {
      box('#0d0a14', reach - 5, -w - 2, len + 6, w + 2);
      box('#a8711f', reach - 4, -w / 2 - 2, 7, 3);
      box('#6c677c', reach + 3, -w - 1, len - 3, w);
      for (let i = 5; i < len - 2; i += 5) box('#e4e0ee', reach + i, -w + ((i / 5) % 2 ? 0 : w / 2 - 1), 2, 2);
    } else {
      const top = -d.h * 0.42 - len - lift + 6;
      box('#0d0a14', reach - w / 2 - 1, Math.round(top) - 1, w + 2, len + 2);
      box('#6c677c', reach - w / 2, Math.round(top), w, len - 7);
      box('#a8711f', reach - 1, Math.round(top) + len - 7, 3, 7);
      for (let i = 2; i < len - 9; i += 5) box('#e4e0ee', reach - w / 2 + ((i / 5) % 2 < 1 ? 0 : w - 2), Math.round(top) + i, 2, 2);
    }
    ctx.restore();
  }

  drawShot(s) {
    const { ctx } = this;
    const x = Math.round(s.x);
    const y = Math.round(s.y);
    if (s.kind === 'fire') {
      const [outer, inner] = s.friendly ? ['#4fb4ff', '#ffffff'] : ['#ff5a2a', '#ffe28a'];
      const back = -Math.sign(s.vx);
      ctx.fillStyle = '#0d0a14';
      ctx.fillRect(x - 5, y - 4, 10, 8);
      ctx.fillStyle = outer;
      ctx.fillRect(x - 4, y - 3, 8, 6);
      ctx.fillRect(x + back * 6 - 1, y - 2 + (s.t % 4 < 2 ? 1 : 0), 3, 2);
      ctx.fillStyle = inner;
      ctx.fillRect(x - 2, y - 2, 4, 4);
      return;
    }
    // Shockwave: a row of flames running along the ground
    for (let i = -2; i <= 2; i++) {
      const h = 13 - Math.abs(i) * 3 - (s.t + i) % 3;
      ctx.fillStyle = '#ff5a2a';
      ctx.fillRect(x + i * 3 - 1, y - h, 3, h);
      ctx.fillStyle = '#ffe28a';
      ctx.fillRect(x + i * 3, y - Math.floor(h / 2), 1, Math.floor(h / 2));
    }
  }

  drawHud(W, t) {
    const { ctx, world } = this;
    for (let i = 0; i < MAX_HP; i++) {
      ctx.globalAlpha = i < world.player.hp ? 1 : 0.25;
      this.sprite('heart', 11 + i * 10, 14);
    }
    ctx.globalAlpha = 1;

    const king = world.king;
    if (king && king.hp > 0 && world.state === 'play') {
      const w = Math.min(180, W - 40);
      const x = Math.round((W - w) / 2);
      ctx.fillStyle = '#0d0a14';
      ctx.fillRect(x - 2, 164, w + 4, 9);
      ctx.fillStyle = '#4a1426';
      ctx.fillRect(x, 166, w, 5);
      ctx.fillStyle = king.angry ? '#ff8a2a' : '#e23b3b';
      ctx.fillRect(x, 166, Math.round((w * king.hp) / king.max), 5);
      ctx.fillStyle = '#ffd257';
      ctx.fillRect(x + w / 2, 165, 1, 7);
    }

    // Blinking arrow when the road is open
    if (world.state === 'play' && world.arena === null && world.wave > 0 && t % 50 < 32) {
      const ax = W - 24;
      for (const [o, color] of [[1, '#0d0a14'], [0, '#ffd257']]) {
        ctx.fillStyle = color;
        ctx.fillRect(ax + o, 78 + o, 9, 4);
        for (let i = 0; i < 6; i++) ctx.fillRect(ax + 9 + i + o, 74 + i + o, 1, 12 - i * 2);
      }
    }
  }
}
