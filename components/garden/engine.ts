// Halftone koi garden.
//
// A morning Fuji, pine shores and a mirror lake with koi, drawn as a dense grid of
// dots. Each frame the scene is composed into one RGBA texel per dot: rgb is the
// dot's colour and alpha is its "ink", which sets the radius, so darker and more
// saturated areas get fatter dots like a printed halftone. A small WebGL shader
// draws the dots; a canvas fallback draws a fixed-size dot matrix instead.
//
// Inspired by i098/ascii-koi (fish-stiff spines, split ribbon tails, koi that rest)
// and the "Fuji Dawn Lake" dot-matrix piece on ascii-magic.com.

type RGB = readonly [number, number, number];
const rgb = (hex: string): RGB => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

export const PAPER_HEX = "#f4f8f7";
const PAPER = rgb(PAPER_HEX);
const SKY_TOP = rgb("#98c7e1");
const SKY_MID = rgb("#d3e8f1");
const HAZE = rgb("#f9e4d4");
const GLOW_PINK = rgb("#f3b2ab");
const GLOW_GOLD = rgb("#ffd291");
const SUN = rgb("#ffe6a0");
const SUN_RIM = rgb("#ffc068");
const FUJI_DARK = rgb("#5a7095");
const FUJI_LIT = rgb("#8298bd");
const FUJI_HAZE = rgb("#acbfcf");
const SNOW = rgb("#ffffff");
const SNOW_SHADE = rgb("#c6cfe8");
const HILL = rgb("#8fb1a9");
const PINE_DARK = rgb("#2b5744");
const PINE = rgb("#386b4e");
const PINE_LIT = rgb("#5c9463");
const SHORE = rgb("#a5be8a");
const WATER_NEAR = rgb("#a6d4cb");
const WATER_FAR = rgb("#4a938b");
const GLINT = rgb("#ffe29b");
const MIST = rgb("#f7fafb");
const REED = rgb("#4b6c3d");
const REED_LIT = rgb("#6f9150");
const CATTAIL = rgb("#7a5a3b");
const CRANE = rgb("#46566a");
const CRANE_FAR = rgb("#8a98aa");
const CRANE_INK = rgb("#1e252b");
const CRANE_RED = rgb("#d94f28");
const FOOD = rgb("#e9a53a");

// Koi and lily-pad layer palette: [colour, ink]. Index 0 means empty.
const K_BODY = 1;
const K_FIN = 2;
const K_ORANGE = 3;
const K_RED = 4;
const K_EYE = 5;
const K_SUMI = 6;
const K_GOLD = 7;
const K_PAD = 8;
const K_PAD_RIM = 9;
const K_PAD_VEIN = 10;
const K_PETAL = 11;
const K_CENTER = 12;
const K_FIN_WARM = 13;
const K_BLUE = 14;
const KPAL: [RGB, number][] = [];
KPAL[K_BODY] = [rgb("#fffaf2"), 0.96];
KPAL[K_FIN] = [rgb("#eef4f2"), 0.58];
KPAL[K_ORANGE] = [rgb("#ff8a3d"), 0.95];
KPAL[K_RED] = [rgb("#d94f28"), 0.95];
KPAL[K_EYE] = [rgb("#0c1016"), 1];
KPAL[K_SUMI] = [rgb("#323b45"), 0.95];
KPAL[K_GOLD] = [rgb("#f2b23e"), 0.95];
KPAL[K_PAD] = [rgb("#3e7f47"), 0.93];
KPAL[K_PAD_RIM] = [rgb("#69a35e"), 0.9];
KPAL[K_PAD_VEIN] = [rgb("#2e6639"), 0.95];
KPAL[K_PETAL] = [rgb("#f3a6c3"), 0.95];
KPAL[K_CENTER] = [rgb("#f2d164"), 1];
KPAL[K_FIN_WARM] = [rgb("#ffc596"), 0.6];
KPAL[K_BLUE] = [rgb("#7895ab"), 0.95];
// Pads and flowers float on the surface; everything else is a fish just below it.
const onSurface = (v: number) => v >= K_PAD && v <= K_CENTER;

const SPINE = 12;
const SPACING = 2.5; // cells between spine joints
const MAX_BEND = 0.24; // per joint, keeps the body fish-stiff rather than snake-like
const RIBBON = 10;
const DAMP = 0.976;
const FRAME_MS = 1000 / 30;
const R_MIN = 0.13; // dot radius range as a fraction of the grid pitch
const R_MAX = 0.56;

type Blotch = { at: number; color: number; size: number; side: number };
type Variety = { base: number; fin: number; blotches: Blotch[] };
const KOHAKU: Variety = {
  base: K_BODY,
  fin: K_FIN,
  blotches: [
    { at: 2, color: K_RED, size: 0.9, side: -0.2 },
    { at: 5, color: K_RED, size: 0.85, side: 0.25 },
    { at: 8, color: K_ORANGE, size: 0.65, side: -0.3 },
  ],
};
const SANKE: Variety = {
  base: K_BODY,
  fin: K_FIN,
  blotches: [
    { at: 3, color: K_RED, size: 0.85, side: -0.1 },
    { at: 6, color: K_RED, size: 0.7, side: 0.35 },
    { at: 4, color: K_SUMI, size: 0.4, side: -0.55 },
    { at: 8, color: K_SUMI, size: 0.35, side: 0.5 },
  ],
};
const OGON: Variety = { base: K_GOLD, fin: K_FIN_WARM, blotches: [] };
const TANCHO: Variety = { base: K_BODY, fin: K_FIN, blotches: [{ at: 1, color: K_RED, size: 0.72, side: 0 }] };
const SHOWA: Variety = {
  base: K_SUMI,
  fin: K_FIN,
  blotches: [
    { at: 3, color: K_RED, size: 0.8, side: 0.2 },
    { at: 6, color: K_BODY, size: 0.6, side: -0.3 },
    { at: 8, color: K_RED, size: 0.6, side: 0.1 },
  ],
};
const ASAGI: Variety = {
  base: K_BLUE,
  fin: K_FIN_WARM,
  blotches: [
    { at: 4, color: K_ORANGE, size: 0.5, side: 0.8 },
    { at: 4, color: K_ORANGE, size: 0.5, side: -0.8 },
    { at: 7, color: K_ORANGE, size: 0.45, side: 0.75 },
    { at: 7, color: K_ORANGE, size: 0.45, side: -0.75 },
  ],
};
const SCHOOL = [KOHAKU, OGON, SANKE, TANCHO, SHOWA, ASAGI];

type Koi = {
  spine: Float32Array;
  ribbon: Float32Array;
  a: number;
  speed: number;
  cruise: number;
  size: number;
  s: number;
  spd: number;
  cx: number;
  cy: number;
  ax: number;
  ay: number;
  ph: number;
  variety: Variety;
  rest: number;
  nextRest: number;
};
type Pad = { x: number; y: number; r: number; notch: number; vx: number; ph: number; flower: boolean };
type Tree = { x: number; tip: number; h: number; tier: number; front: boolean };
type Reed = { x: number; h: number; lean: number; ph: number; cattail: boolean; lit: boolean };
type Crane = { x: number; y: number; vx: number; ph: number };
type Food = { x: number; y: number; life: number };

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const wrapAngle = (a: number) => {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
};
const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
// Seeded generator so the landscape is the same on every visit and resize.
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------------ renderers

interface DotRenderer {
  resize(width: number, height: number, cols: number, rows: number, pitch: number): void;
  draw(cells: Uint8ClampedArray): void;
}

const VERT = `attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uCells;
uniform vec2 uGrid;
uniform float uPitch;
uniform float uHeight;
uniform vec3 uPaper;
uniform vec2 uRadius;
void main() {
  vec2 p = vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y);
  vec2 cell = floor(p / uPitch);
  vec4 c = texture2D(uCells, (cell + 0.5) / uGrid);
  float r = mix(uRadius.x, uRadius.y, c.a) * uPitch;
  float d = length(p - (cell + 0.5) * uPitch);
  float m = 1.0 - smoothstep(r - 0.75, r + 0.75, d);
  gl_FragColor = vec4(mix(uPaper, c.rgb, m), 1.0);
}`;

class GLDots implements DotRenderer {
  private gl: WebGLRenderingContext;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private cols = 0;
  private rows = 0;

  constructor(gl: WebGLRenderingContext) {
    this.gl = gl;
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "link");
    gl.useProgram(prog);

    // One oversized triangle covers the screen.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    for (const name of ["uCells", "uGrid", "uPitch", "uHeight", "uPaper", "uRadius"]) {
      this.u[name] = gl.getUniformLocation(prog, name);
    }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(this.u.uCells, 0);
    gl.uniform3f(this.u.uPaper, PAPER[0] / 255, PAPER[1] / 255, PAPER[2] / 255);
    gl.uniform2f(this.u.uRadius, R_MIN, R_MAX);
  }

  resize(width: number, height: number, cols: number, rows: number, pitch: number) {
    const gl = this.gl;
    gl.viewport(0, 0, width, height);
    gl.uniform2f(this.u.uGrid, cols, rows);
    gl.uniform1f(this.u.uPitch, pitch);
    gl.uniform1f(this.u.uHeight, height);
    this.cols = cols;
    this.rows = rows;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  }

  draw(cells: Uint8ClampedArray) {
    const gl = this.gl;
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.cols, this.rows, gl.RGBA, gl.UNSIGNED_BYTE, cells);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

// Without WebGL: scale the cell colours up as blocks, then punch them into round dots.
class CanvasDots implements DotRenderer {
  private ctx: CanvasRenderingContext2D;
  private small = document.createElement("canvas");
  private sctx = this.small.getContext("2d")!;
  private img: ImageData | null = null;
  private mask: CanvasPattern | null = null;
  private w = 0;
  private h = 0;
  private tile = 1;
  private cols = 0;
  private rows = 0;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  resize(width: number, height: number, cols: number, rows: number, pitch: number) {
    this.w = width;
    this.h = height;
    this.cols = cols;
    this.rows = rows;
    this.tile = Math.max(2, Math.round(pitch));
    this.small.width = cols;
    this.small.height = rows;
    this.img = this.sctx.createImageData(cols, rows);
    const t = document.createElement("canvas");
    t.width = t.height = this.tile;
    const tc = t.getContext("2d")!;
    tc.beginPath();
    tc.arc(this.tile / 2, this.tile / 2, this.tile * 0.42, 0, Math.PI * 2);
    tc.fill();
    this.mask = this.ctx.createPattern(t, "repeat");
  }

  draw(cells: Uint8ClampedArray) {
    const { ctx, img } = this;
    if (!img || !this.mask) return;
    const d = img.data;
    for (let o = 0; o < d.length; o += 4) {
      d[o] = cells[o];
      d[o + 1] = cells[o + 1];
      d[o + 2] = cells[o + 2];
      d[o + 3] = 255;
    }
    this.sctx.putImageData(img, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, this.w, this.h);
    ctx.drawImage(this.small, 0, 0, this.cols * this.tile, this.rows * this.tile);
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = this.mask;
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = PAPER_HEX;
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.globalCompositeOperation = "source-over";
  }
}

// ------------------------------------------------------------------ engine

export type GardenOptions = { reducedMotion: boolean };

export class GardenEngine {
  private canvas: HTMLCanvasElement;
  private renderer: DotRenderer | null = null;
  private reduced: boolean;
  private paused = false;
  private running = false;
  private raf = 0;
  private lastDraw = 0;
  private t = 0;

  private W = 0;
  private H = 0;
  private pitch = 5;
  private cols = 0;
  private rows = 0;
  private hz = 0; // first lake row
  private lakeRows = 0;

  private base = new Uint8ClampedArray(0); // static sky and land
  private frame = new Uint8ClampedArray(0);
  private kBuf = new Uint8Array(0); // koi and pads, palette indices
  private shade = new Uint8Array(0);
  private field = new Float32Array(0); // lake surface heights
  private fieldPrev = new Float32Array(0);
  private waterRow = new Float32Array(0); // per lake row: r, g, b, ink
  // sin and cos of c * k for each column, for the frequencies the water and mist use
  private colWob = new Float32Array(0);
  private colWind = new Float32Array(0);
  private colMist = new Float32Array(0);
  private colMistSlow = new Float32Array(0);

  private sunX = 0;
  private sunY = 0;
  private sunR = 0;
  private peakY = 0;
  private koi: Koi[] = [];
  private pads: Pad[] = [];
  private reeds: Reed[] = [];
  private cranes: Crane[] = [];
  private food: Food[] = [];
  private nextFlock = 0;
  private pointer: { x: number; y: number } | null = null;
  private lastStir: { x: number; y: number } | null = null;

  constructor(canvas: HTMLCanvasElement, opts: GardenOptions) {
    this.canvas = canvas;
    this.reduced = opts.reducedMotion;
    this.createRenderer();
    canvas.addEventListener("webglcontextlost", this.onLost);
    canvas.addEventListener("webglcontextrestored", this.onRestored);
    this.resize();
  }

  private createRenderer() {
    const gl = this.canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (gl) {
      try {
        this.renderer = new GLDots(gl);
        return;
      } catch {
        // fall through to the canvas renderer
      }
    }
    const ctx = this.canvas.getContext("2d");
    this.renderer = ctx ? new CanvasDots(ctx) : null;
  }

  private onLost = (e: Event) => {
    e.preventDefault();
    this.renderer = null;
    cancelAnimationFrame(this.raf);
  };

  private onRestored = () => {
    this.createRenderer();
    this.resize();
  };

  // ---------------------------------------------------------------- lifecycle

  start() {
    this.running = true;
    this.schedule();
  }

  destroy() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener("webglcontextlost", this.onLost);
    this.canvas.removeEventListener("webglcontextrestored", this.onRestored);
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    this.schedule();
  }

  setReducedMotion(reduced: boolean) {
    this.reduced = reduced;
    this.seed();
    this.schedule();
  }

  private get animating() {
    return this.running && !this.paused && !this.reduced;
  }

  private schedule() {
    cancelAnimationFrame(this.raf);
    if (this.animating) {
      this.lastDraw = 0;
      this.raf = requestAnimationFrame(this.loop);
    } else {
      this.frameStep(0);
    }
  }

  private loop = (now: number) => {
    if (!this.animating) return;
    this.raf = requestAnimationFrame(this.loop);
    if (this.lastDraw && now - this.lastDraw < FRAME_MS - 1) return;
    const dt = this.lastDraw ? Math.min(0.1, (now - this.lastDraw) / 1000) : 0;
    this.lastDraw = now;
    this.frameStep(dt);
  };

  private frameStep(dt: number) {
    if (!this.renderer) return;
    this.update(dt);
    this.compose();
    this.renderer.draw(this.frame);
  }

  resize() {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.W = W;
    this.H = H;
    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);

    // Dense on every screen: four to six pixels between dot centres.
    this.pitch = W < 640 ? 4 : W < 1700 ? 5 : 6;
    this.cols = Math.ceil(W / this.pitch);
    this.rows = Math.ceil(H / this.pitch);
    const n = this.cols * this.rows;
    this.hz = Math.round(this.rows * (W < H ? 0.52 : 0.5));
    this.lakeRows = this.rows - this.hz;
    this.base = new Uint8ClampedArray(n * 4);
    this.frame = new Uint8ClampedArray(n * 4);
    this.kBuf = new Uint8Array(n);
    this.shade = new Uint8Array(n);
    this.field = new Float32Array(this.cols * this.lakeRows);
    this.fieldPrev = new Float32Array(this.cols * this.lakeRows);
    const table = (k: number) => {
      const out = new Float32Array(this.cols * 2);
      for (let c = 0; c < this.cols; c++) {
        out[c * 2] = Math.sin(c * k);
        out[c * 2 + 1] = Math.cos(c * k);
      }
      return out;
    };
    this.colWob = table(0.021);
    this.colWind = table(0.045);
    this.colMist = table(0.06);
    this.colMistSlow = table(0.017);

    this.renderer?.resize(this.canvas.width, this.canvas.height, this.cols, this.rows, this.pitch * dpr);
    this.buildScene();
    this.seed();
    this.schedule();
  }

  // ---------------------------------------------------------------- input

  /** Pointer position over the open desktop, or null when it leaves. */
  hover(x: number | null, y?: number) {
    this.pointer = x === null || y === undefined ? null : { x: x / this.pitch, y: y / this.pitch };
  }

  /** A click: food and a splash on the water, a flock of cranes in the sky. */
  poke(x: number, y: number, strong: boolean) {
    if (!this.animating) return;
    const cx = x / this.pitch;
    const cy = y / this.pitch;
    if (cy > this.hz + 1) {
      this.disturb(cx, cy, strong ? 5 : 1.2, strong ? 2.6 : 1.6);
      if (strong) {
        for (let i = 0; i < 6; i++) this.food.push({ x: cx + rand(-5, 5), y: cy + rand(-3, 3), life: rand(10, 16) });
        if (this.food.length > 40) this.food.splice(0, this.food.length - 40);
      }
    } else if (strong && this.cranes.length < 6) {
      this.launchFlock(cx, cy);
    }
  }

  // ---------------------------------------------------------------- scene

  private paint(i: number, c: RGB, ink: number) {
    const o = i * 4;
    this.frame[o] = c[0];
    this.frame[o + 1] = c[1];
    this.frame[o + 2] = c[2];
    this.frame[o + 3] = ink * 255;
  }

  private buildScene() {
    const { cols, rows, hz } = this;
    const base = this.base;
    const landscape = this.W >= this.H;

    // Sun low on the right, Fuji centred, as in a dawn lake print.
    this.sunR = Math.min(cols, rows) * (landscape ? 0.06 : 0.07);
    this.sunX = cols * 0.78;
    this.sunY = hz - rows * (landscape ? 0.1 : 0.07);
    const mountH = hz * (landscape ? 0.66 : 0.55);
    this.peakY = hz - mountH;
    const uc = cols * 0.5;
    const halfW = Math.min(cols * (landscape ? 0.36 : 0.48), mountH * 1.9);

    // Pines: a wooded point on the left, a small stand on the right.
    const r1 = seeded(7);
    const trees: Tree[] = [];
    const reach = cols * (landscape ? 0.3 : 0.36);
    for (let i = 0; i < Math.round(reach / 4.5); i++) {
      const x = -3 + Math.pow(r1(), 1.3) * reach;
      const fall = 1.15 - (x / reach) * 0.75;
      const h = rows * (0.06 + 0.12 * r1()) * fall * (landscape ? 1 : 0.8);
      trees.push({ x, h, tip: hz - h - 1, tier: 2.6 + h * 0.07, front: r1() > 0.45 });
    }
    for (let i = 0; i < 6; i++) {
      const x = cols * (0.9 + 0.12 * r1());
      const h = rows * (0.04 + 0.07 * r1());
      trees.push({ x, h, tip: hz - h - 1, tier: 2.4 + h * 0.07, front: r1() > 0.4 });
    }
    // Front trees win, so test them first.
    trees.sort((a, b) => Number(b.front) - Number(a.front));

    let R = 0;
    let G = 0;
    let B = 0;
    let ink = 0;
    const set = (c: RGB) => {
      R = c[0];
      G = c[1];
      B = c[2];
    };
    const mix = (c: RGB, f: number) => {
      R += (c[0] - R) * f;
      G += (c[1] - G) * f;
      B += (c[2] - B) * f;
    };

    for (let r = 0; r < hz; r++) {
      const y = r + 0.5;
      const tv = y / hz;
      for (let c = 0; c < cols; c++) {
        const x = c + 0.5;

        // Sky: clear blue overhead, warm haze and a pink-gold glow around the sun.
        set(SKY_TOP);
        mix(SKY_MID, smooth(0, 0.65, tv));
        const warm = Math.exp(-(((x - this.sunX) / (cols * 0.32)) ** 2));
        mix(HAZE, smooth(0.5, 1, tv) * (0.45 + 0.55 * warm));
        const gd = Math.hypot(x - this.sunX, (y - this.sunY) * 1.7) / this.sunR;
        const glow = Math.exp(-((gd / 3.4) ** 2));
        mix(GLOW_PINK, glow * 0.5);
        mix(GLOW_GOLD, Math.exp(-((gd / 1.9) ** 2)) * 0.75);
        ink = 0.4 + 0.28 * glow + 0.06 * (1 - tv);
        const sd = Math.hypot(x - this.sunX, y - this.sunY) / this.sunR;
        if (sd < 1) {
          set(sd > 0.8 ? SUN_RIM : SUN);
          ink = 0.97;
        }

        // Fuji: concave slopes, light from the sun side, haze towards the base.
        const xn = Math.abs(x - uc) / halfW;
        if (xn < 1) {
          const top = hz - mountH * Math.pow(1 - Math.max(xn, 0.035), 1.85);
          if (y >= top) {
            const vert = (y - this.peakY) / mountH;
            const lit = clamp((x - uc) / halfW, -1, 1);
            set(FUJI_DARK);
            mix(FUJI_LIT, 0.5 + 0.5 * lit);
            mix(FUJI_HAZE, smooth(0.35, 1, vert) * 0.75);
            const gully = Math.sin(((x - uc) * 1.6) / (0.15 + vert * 1.2));
            ink = 0.82 - 0.3 * smooth(0.4, 1, vert) + 0.07 * gully * (1 - vert);
            // A full cap whose edge runs down the gullies in rounded tongues.
            const tongues =
              0.14 * Math.pow(0.5 + 0.5 * Math.sin(x * 0.34 + 0.7), 1.6) +
              0.07 * Math.pow(0.5 + 0.5 * Math.sin(x * 0.91 + 2.1), 2);
            const line = mountH * (0.3 + tongues + 0.012 * Math.sin(x * 1.9)) * (1 - 0.25 * xn);
            const into = y - this.peakY;
            if (into < line) {
              set(lit > 0.02 ? SNOW : SNOW_SHADE);
              ink = lit > 0.02 ? 0.42 : 0.56;
              if (line - into < 1.3) ink += 0.12;
            }
            // A crisp ridge where the mountain meets the sky.
            if (y - top < 1.1) {
              if (into < line) set(SNOW_SHADE);
              ink = Math.min(1, ink + 0.22);
            }
          }
        }

        // Low hills along the far shore.
        const hill = hz - rows * 0.03 * (1.2 + 0.5 * Math.sin(x * 0.045 + 0.4) + 0.3 * Math.sin(x * 0.11 + 2));
        if (y >= hill) {
          set(HILL);
          mix(FUJI_HAZE, 0.25 * (1 - (y - hill) / (hz - hill + 0.01)));
          ink = 0.64;
        }

        // Pines with tiered, serrated silhouettes.
        for (const tr of trees) {
          const depth = y - tr.tip;
          if (depth < 0) continue;
          const frac = depth / tr.tier - Math.floor(depth / tr.tier);
          const half = Math.min(depth * 0.36 * (0.7 + 0.3 * frac) + 0.45, tr.h * 0.3);
          const dx = x - tr.x;
          if (Math.abs(dx) > half) continue;
          set(tr.front ? PINE : PINE_DARK);
          if (dx > half * 0.45) mix(PINE_LIT, tr.front ? 0.6 : 0.35);
          ink = 0.93;
          break;
        }

        // Shoreline.
        if (r === hz - 1) {
          mix(SHORE, 0.55);
          ink = Math.max(ink, 0.7);
        }

        const o = (r * cols + c) * 4;
        base[o] = R;
        base[o + 1] = G;
        base[o + 2] = B;
        base[o + 3] = clamp(ink, 0, 1) * 255;
      }
    }

    // Water tint per lake row: pale near the horizon, deeper jade below.
    this.waterRow = new Float32Array(this.lakeRows * 4);
    for (let k = 0; k < this.lakeRows; k++) {
      const d = Math.pow(k / Math.max(1, this.lakeRows - 1), 0.8);
      this.waterRow[k * 4] = WATER_NEAR[0] + (WATER_FAR[0] - WATER_NEAR[0]) * d;
      this.waterRow[k * 4 + 1] = WATER_NEAR[1] + (WATER_FAR[1] - WATER_NEAR[1]) * d;
      this.waterRow[k * 4 + 2] = WATER_NEAR[2] + (WATER_FAR[2] - WATER_NEAR[2]) * d;
      this.waterRow[k * 4 + 3] = 0.5 + 0.3 * d;
    }

    // Reeds in the near corners, the tallest bottom right.
    const r2 = seeded(11);
    this.reeds = [];
    const tall = this.lakeRows * (landscape ? 0.42 : 0.3);
    for (let i = 0; i < Math.round(cols * 0.05) + 6; i++) {
      this.reeds.push({
        x: cols * (0.86 + 0.15 * r2()),
        h: tall * (0.4 + 0.6 * r2()),
        lean: r2() * 1.6 - 1.1,
        ph: r2() * 6,
        cattail: r2() > 0.6,
        lit: r2() > 0.5,
      });
    }
    for (let i = 0; i < 7; i++) {
      this.reeds.push({
        x: cols * 0.07 * r2(),
        h: tall * (0.25 + 0.4 * r2()),
        lean: r2() * 1.4 - 0.4,
        ph: r2() * 6,
        cattail: r2() > 0.7,
        lit: r2() > 0.5,
      });
    }
  }

  /** Place koi, pads and the first cranes for the current size. */
  private seed() {
    const { cols, hz, rows } = this;
    const lakeTop = hz + 5;
    const lakeH = rows - lakeTop - 3;
    const mobile = this.W < 768;

    const count = mobile ? 3 : this.W < 1200 ? 5 : 6;
    const size = mobile ? 0.82 : clamp(this.H / 900, 0.85, 1.1);
    this.koi = [];
    for (let i = 0; i < count; i++) {
      const k: Koi = {
        spine: new Float32Array(SPINE * 2),
        ribbon: new Float32Array(RIBBON * 2),
        a: 0,
        speed: 0,
        cruise: rand(5.5, 8),
        size: size * rand(0.85, 1.1),
        s: rand(0, 10),
        spd: rand(0.1, 0.15),
        cx: cols * rand(0.3, 0.7),
        cy: lakeTop + lakeH * rand(0.4, 0.6),
        ax: cols * rand(0.22, 0.32),
        ay: lakeH * rand(0.25, 0.38),
        ph: rand(0, Math.PI * 2),
        variety: SCHOOL[i % SCHOOL.length],
        rest: 0,
        nextRest: rand(6, 20),
      };
      k.speed = k.cruise;
      if (this.reduced) {
        // A still pond: lay the fish out inside the water.
        const x = cols * ((i + 0.6) / (count + 0.4));
        const y = lakeTop + lakeH * (0.25 + 0.5 * ((i * 0.37) % 1));
        this.layOut(k, x, y, i % 2 ? Math.PI * 0.9 : -0.2);
      } else {
        // Start just off an edge and swim in.
        const edge = Math.floor(Math.random() * 3);
        const y = lakeTop + lakeH * rand(0.2, 0.8);
        if (edge === 0) this.layOut(k, -4, y, 0);
        else if (edge === 1) this.layOut(k, cols + 4, y, Math.PI);
        else this.layOut(k, cols * rand(0.2, 0.8), rows + 4, -Math.PI / 2);
      }
      this.koi.push(k);
    }

    const padCount = mobile ? 3 : 5;
    this.pads = [];
    for (let i = 0; i < padCount; i++) {
      this.pads.push({
        x: cols * ((i + rand(0.2, 0.8)) / padCount),
        y: lakeTop + lakeH * rand(0.15, 0.9),
        r: rand(5.5, 8.5) * (mobile ? 0.85 : 1),
        notch: rand(-Math.PI, Math.PI),
        vx: rand(-0.3, 0.3),
        ph: rand(0, 6),
        flower: i % 2 === 0,
      });
    }

    this.cranes = [];
    this.food = [];
    this.nextFlock = rand(4, 9);
    this.field.fill(0);
    this.fieldPrev.fill(0);
    if (this.reduced) this.launchFlock(cols * 0.3, rows * 0.12);
  }

  private layOut(k: Koi, x: number, y: number, a: number) {
    k.a = a;
    for (let i = 0; i < SPINE; i++) {
      k.spine[i * 2] = x - Math.cos(a) * SPACING * i;
      k.spine[i * 2 + 1] = y - Math.sin(a) * SPACING * i;
    }
    const tx = k.spine[(SPINE - 1) * 2];
    const ty = k.spine[(SPINE - 1) * 2 + 1];
    for (let i = 0; i < RIBBON; i++) {
      k.ribbon[i * 2] = tx - Math.cos(a) * (i + 1);
      k.ribbon[i * 2 + 1] = ty - Math.sin(a) * (i + 1);
    }
  }

  private launchFlock(x: number, y: number) {
    const dir = x < this.cols / 2 ? 1 : -1;
    const startX = dir > 0 ? Math.min(x, -10) : Math.max(x, this.cols + 10);
    const top = Math.max(20, this.rows * 0.1);
    const n = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) {
      this.cranes.push({
        x: (this.animating ? startX : x) - dir * i * 9,
        y: clamp(y + i * 3, top, this.hz * 0.55),
        vx: dir * rand(4.5, 6),
        ph: rand(0, 6),
      });
    }
  }

  private disturb(x: number, y: number, amp: number, rad: number) {
    const { cols, hz, lakeRows, field } = this;
    const k0 = Math.round(y - hz);
    const c0 = Math.round(x);
    const r0 = Math.ceil(rad);
    for (let dk = -r0; dk <= r0; dk++) {
      const k = k0 + dk;
      if (k < 1 || k >= lakeRows - 1) continue;
      for (let dc = -r0; dc <= r0; dc++) {
        const c = c0 + dc;
        if (c < 1 || c >= cols - 1) continue;
        const d = Math.hypot(dc, dk) / rad;
        if (d < 1) field[k * cols + c] += amp * (1 - d);
      }
    }
  }

  // ---------------------------------------------------------------- simulation

  private update(dt: number) {
    if (dt <= 0) return;
    this.t += dt;
    const { cols, hz } = this;

    // Water: damped wave equation on the lake grid.
    const steps = dt > 0.05 ? 2 : 1;
    for (let s = 0; s < steps; s++) this.stepWater();

    // A pointer moving over the water leaves a trail of rings.
    const p = this.pointer;
    if (p && p.y > hz + 1) {
      const last = this.lastStir;
      if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 1.5) {
        this.disturb(p.x, p.y, 0.9, 1.6);
        this.lastStir = { x: p.x, y: p.y };
      }
    }

    for (const f of this.food) f.life -= dt;
    this.food = this.food.filter((f) => f.life > 0);

    for (const pad of this.pads) {
      pad.x += pad.vx * dt;
      pad.notch += 0.02 * dt;
      if (pad.x < -pad.r * 2) pad.x = cols + pad.r * 2;
      if (pad.x > cols + pad.r * 2) pad.x = -pad.r * 2;
    }

    this.nextFlock -= dt;
    if (this.nextFlock <= 0 && this.cranes.length === 0) {
      this.launchFlock(Math.random() < 0.5 ? -10 : cols + 10, rand(this.rows * 0.12, hz * 0.42));
      this.nextFlock = rand(22, 38);
    }
    for (const c of this.cranes) {
      c.x += c.vx * dt;
      c.ph += dt * 4.2;
    }
    this.cranes = this.cranes.filter((c) => c.x > -30 && c.x < cols + 30);

    this.updateKoi(dt);
  }

  private stepWater() {
    const { cols, lakeRows } = this;
    const cur = this.field;
    const prev = this.fieldPrev;
    for (let k = 1; k < lakeRows - 1; k++) {
      const row = k * cols;
      for (let c = 1; c < cols - 1; c++) {
        const i = row + c;
        prev[i] = ((cur[i - 1] + cur[i + 1] + cur[i - cols] + cur[i + cols]) * 0.5 - prev[i]) * DAMP;
      }
    }
    this.field = prev;
    this.fieldPrev = cur;
  }

  private updateKoi(dt: number) {
    const { cols, hz, rows } = this;
    const x0 = 6;
    const x1 = cols - 6;
    const y0 = hz + 6;
    const y1 = rows - 4;
    const p = this.pointer && this.pointer.y > hz ? this.pointer : null;

    for (const k of this.koi) {
      const sp = k.spine;
      const hx = sp[0];
      const hy = sp[1];

      // Koi loiter now and then: the glide slows almost to a stop.
      if (k.rest > 0) {
        k.rest -= dt;
        k.s += k.spd * dt * 0.15;
      } else {
        k.nextRest -= dt;
        if (k.nextRest <= 0) {
          k.rest = rand(2.5, 6.5);
          k.nextRest = rand(9, 25);
        }
        k.s += k.spd * dt;
      }

      // Each fish follows its own slow looping path.
      let tx = k.cx + k.ax * Math.sin(k.s + k.ph) + k.ax * 0.3 * Math.sin(2.6 * k.s + k.ph + 1.1);
      let ty = k.cy + k.ay * Math.cos(0.9 * k.s + k.ph) + k.ay * 0.4 * Math.sin(1.7 * k.s + k.ph + 0.4);
      let want = k.rest > 0 ? k.cruise * 0.18 : k.cruise;
      let turn = 1.6;

      let nearest: Food | null = null;
      let best = 70;
      for (const f of this.food) {
        const d = Math.hypot(f.x - hx, f.y - hy);
        if (d < best) {
          best = d;
          nearest = f;
        }
      }
      if (nearest) {
        tx = nearest.x;
        ty = nearest.y;
        want = k.cruise * 2.2;
        turn = 3.2;
        k.rest = 0;
        if (best < 2.2 * k.size) {
          nearest.life = 0;
          this.disturb(nearest.x, nearest.y, 1.6, 1.8);
        }
      } else if (p) {
        // Shy of the pointer: steer away, and dart if it comes close.
        const dx = hx - p.x;
        const dy = hy - p.y;
        const d = Math.hypot(dx, dy);
        if (d < 16 && d > 0.01) {
          tx = hx + (dx / d) * 20;
          ty = hy + (dy / d) * 20;
          if (d < 9) {
            want = k.cruise * 2.4;
            turn = 3.4;
            k.rest = 0;
          }
        }
      }

      // Keep clear of the other fish.
      for (const o of this.koi) {
        if (o === k) continue;
        let bd = Infinity;
        let bx = 0;
        let by = 0;
        for (let i = 0; i < SPINE; i += 2) {
          const d = (hx - o.spine[i * 2]) ** 2 + (hy - o.spine[i * 2 + 1]) ** 2;
          if (d < bd) {
            bd = d;
            bx = o.spine[i * 2];
            by = o.spine[i * 2 + 1];
          }
        }
        const d = Math.sqrt(bd);
        const reach = 5 * (k.size + o.size) + 3;
        if (d < reach && d > 0.01) {
          tx += ((hx - bx) / d) * (reach - d) * 1.4;
          ty += ((hy - by) / d) * (reach - d) * 1.4;
        }
      }

      tx = clamp(tx, x0, x1);
      ty = clamp(ty, y0, y1);
      if (Math.hypot(tx - hx, ty - hy) > 1.5) {
        const diff = wrapAngle(Math.atan2(ty - hy, tx - hx) - k.a);
        k.a = wrapAngle(k.a + clamp(diff, -turn * dt, turn * dt));
      }
      k.speed += (want - k.speed) * Math.min(1, dt * 1.6);

      const sway = Math.sin(this.t * (2 + k.speed * 0.2) + k.ph) * 0.12;
      sp[0] += Math.cos(k.a + sway) * k.speed * dt;
      sp[1] += Math.sin(k.a + sway) * k.speed * dt;

      // Body follows the head, each joint bending only a little.
      let prev = k.a + Math.PI;
      for (let i = 1; i < SPINE; i++) {
        const ax = sp[i * 2 - 2];
        const ay = sp[i * 2 - 1];
        let ang = Math.atan2(sp[i * 2 + 1] - ay, sp[i * 2] - ax);
        const diff = wrapAngle(ang - prev);
        if (diff > MAX_BEND) ang = prev + MAX_BEND;
        else if (diff < -MAX_BEND) ang = prev - MAX_BEND;
        sp[i * 2] = ax + Math.cos(ang) * SPACING;
        sp[i * 2 + 1] = ay + Math.sin(ang) * SPACING;
        prev = ang;
      }

      // A faint wake from the head and tail.
      const wake = 0.1 + 0.05 * (k.speed / k.cruise);
      this.disturb(sp[0], sp[1], wake, 1.3);
      this.disturb(sp[(SPINE - 1) * 2], sp[(SPINE - 1) * 2 + 1], wake * 0.6, 1.2);
    }
  }

  // ---------------------------------------------------------------- composition

  private compose() {
    const { cols, hz } = this;
    this.frame.set(this.base.subarray(0, hz * cols * 4));
    this.drawMist();
    for (const c of this.cranes) this.drawCrane(c);
    this.drawLake();
    this.drawKoiLayer();
    this.drawReeds();
  }

  private drawMist() {
    const { cols, hz, t, frame } = this;
    const mountH = hz - this.peakY;
    const b0 = hz - mountH * 0.2;
    const h0 = mountH * 0.07;
    const b1 = hz - mountH * 0.06;
    const h1 = mountH * 0.05;
    for (let r = Math.max(0, Math.floor(hz - mountH * 0.32)); r < hz; r++) {
      const w0 = Math.exp(-(((r - b0) / h0) ** 2));
      const w1 = Math.exp(-(((r - b1) / h1) ** 2));
      if (w0 + w1 < 0.03) continue;
      const { colMist: m0, colMistSlow: m1, colWind: m2 } = this;
      const a0 = t * 0.3 + 1;
      const a1 = -t * 0.03;
      const a2 = -t * 0.21 + 3;
      const sa0 = Math.sin(a0);
      const ca0 = Math.cos(a0);
      const sa1 = Math.sin(a1);
      const ca1 = Math.cos(a1);
      const sa2 = Math.sin(a2);
      const ca2 = Math.cos(a2);
      for (let c = 0; c < cols; c++) {
        const j = c * 2;
        const d =
          w0 * (0.5 + 0.5 * (m0[j] * ca0 + m0[j + 1] * sa0) * (m1[j] * ca1 + m1[j + 1] * sa1)) +
          w1 * (0.5 + 0.5 * (m2[j] * ca2 + m2[j + 1] * sa2));
        if (d < 0.04) continue;
        const f = Math.min(0.65, d * 0.65);
        const o = (r * cols + c) * 4;
        frame[o] += (MIST[0] - frame[o]) * f;
        frame[o + 1] += (MIST[1] - frame[o + 1]) * f;
        frame[o + 2] += (MIST[2] - frame[o + 2]) * f;
        frame[o + 3] += (0.28 * 255 - frame[o + 3]) * f * 0.8;
      }
    }
  }

  private drawCrane(cr: Crane) {
    const { cols, hz } = this;
    const dir = Math.sign(cr.vx) || 1;
    const put = (x: number, y: number, c: RGB, ink: number) => {
      const cx = Math.round(x);
      const cy = Math.round(y);
      if (cx < 0 || cx >= cols || cy < 0 || cy >= hz) return;
      this.paint(cy * cols + cx, c, ink);
    };
    const line = (x0: number, y0: number, x1: number, y1: number, c: RGB, ink: number) => {
      const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) + 1;
      for (let i = 0; i <= n; i++) put(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c, ink);
    };
    const { x, y } = cr;
    // Wings seen side-on: the far one paler and a beat behind, the near one black-tipped.
    const wing = (lift: number, span: number, near: boolean) => {
      for (let s = 0; s <= 10; s++) {
        const u = s / 10;
        const wy = y - lift * span * u;
        const wx = x - dir * u * 1.5;
        const tip = near && u > 0.65;
        const col = near ? (tip ? CRANE_INK : CRANE) : CRANE_FAR;
        for (let w = -2; w <= 2; w++) put(wx + w * (1 - u * 0.6), wy, col, near ? 0.97 : 0.75);
      }
    };
    wing(Math.sin(cr.ph - 0.6), 6, false);
    // Legs trail behind, neck reaches forward.
    line(x - dir * 3, y + 0.4, x - dir * 9, y + 1.2, CRANE_INK, 0.9);
    line(x + dir * 3, y, x + dir * 8, y - 1.4, CRANE, 0.95);
    put(x + dir * 8.6, y - 1.6, CRANE_INK, 1);
    put(x + dir * 8, y - 2.3, CRANE_RED, 1);
    for (let dx = -3; dx <= 3; dx++) {
      put(x + dx, y, CRANE, 0.97);
      if (Math.abs(dx) < 2.5) put(x + dx, y + 0.9, CRANE, 0.97);
    }
    wing(Math.sin(cr.ph), 7.5, true);
  }

  private drawLake() {
    const { cols, rows, hz, lakeRows, frame, base, t, field, waterRow } = this;
    const sunX = this.sunX;
    for (let r = hz; r < rows; r++) {
      const k = r - hz;
      const dist = k / Math.max(1, lakeRows - 1);
      const wR = waterRow[k * 4];
      const wG = waterRow[k * 4 + 1];
      const wB = waterRow[k * 4 + 2];
      const wInk = waterRow[k * 4 + 3];
      const mr = hz - 1 - k;
      const refl = mr >= 0 ? Math.pow(1 - dist, 1.4) * 0.72 + 0.08 : 0;
      const amp = 0.35 + dist * 2.6;
      const wob = Math.sin(r * 0.83 + t * 1.5) * amp * 0.6;
      const ph2 = r * 0.29 - t * 0.8;
      const bw = this.sunR * (0.55 + dist * 1.6);
      const rowWind = Math.sin(r * 0.37 - t * 0.25);
      const sPh = Math.sin(ph2);
      const cPh = Math.cos(ph2);
      const windA = r * 1.7 + t * 0.55;
      const sW = Math.sin(windA);
      const cW = Math.cos(windA);
      const { colWob, colWind } = this;
      const fr = k * cols;
      const up = k > 0 ? -cols : 0;
      const down = k < lakeRows - 1 ? cols : 0;
      for (let c = 0; c < cols; c++) {
        let R = wR;
        let G = wG;
        let B = wB;
        let ink = wInk;

        // Mirror of the land and sky, wobbling more the nearer it gets.
        if (refl > 0) {
          const wobble = (colWob[c * 2] * cPh + colWob[c * 2 + 1] * sPh) * amp * 0.4;
          const sc = clamp(Math.round(c + wob + wobble), 0, cols - 1);
          const so = (mr * cols + sc) * 4;
          R += (base[so] * 0.9 - R) * refl;
          G += (base[so + 1] * 0.92 - G) * refl;
          B += (base[so + 2] * 0.95 - B) * refl;
          ink += (base[so + 3] / 255 - ink) * refl * 0.8;
        }

        // Ripples: the slope of the surface lights one side of each ring.
        const fi = fr + c;
        const sl = (c < cols - 1 ? field[fi + 1] : 0) - (c > 0 ? field[fi - 1] : 0) + field[fi + down] - field[fi + up];
        if (sl > 0.02) {
          const f = Math.min(0.7, sl * 0.8);
          R += (255 - R) * f;
          G += (255 - G) * f;
          B += (255 - B) * f;
          ink -= f * 0.2;
        } else if (sl < -0.02) {
          const f = Math.min(0.35, -sl * 0.5);
          R *= 1 - f;
          G *= 1 - f;
          B *= 1 - f * 0.6;
          ink += f * 0.5;
        }

        // Wind streaks drifting across the surface.
        const w = (colWind[c * 2] * cW + colWind[c * 2 + 1] * sW) * rowWind;
        if (w > 0.72) {
          const f = (w - 0.72) * 1.6;
          R += (255 - R) * f;
          G += (255 - G) * f;
          B += (255 - B) * f;
          ink -= f * 0.25;
        }

        // A broken path of sunlight under the sun.
        const ax = Math.abs(c + 0.5 - sunX);
        if (ax < bw) {
          const spark = Math.sin(c * 1.31 + r * 2.7 + t * 2.2) * Math.sin(r * 1.93 - t * 1.4 + c * 0.17);
          const edge = ax / bw;
          const th = 0.25 + 0.5 * edge;
          if (spark > th) {
            const g = Math.min(1, (spark - th) * 2.2) * (1 - edge * 0.6);
            R += (GLINT[0] - R) * g;
            G += (GLINT[1] - G) * g;
            B += (GLINT[2] - B) * g;
            ink += (0.9 - ink) * g;
          }
        }

        if (k === 0) {
          R += (255 - R) * 0.35;
          G += (255 - G) * 0.35;
          B += (255 - B) * 0.35;
          ink = 0.38;
        }

        const o = (r * cols + c) * 4;
        frame[o] = R;
        frame[o + 1] = G;
        frame[o + 2] = B;
        frame[o + 3] = clamp(ink, 0, 1) * 255;
      }
    }

    for (const f of this.food) {
      const c = Math.round(f.x);
      const r = Math.round(f.y);
      if (c >= 0 && c < cols && r > hz && r < rows) this.paint(r * cols + c, FOOD, 1);
    }
  }

  // Raster helpers for the koi layer, in cell units.
  private disk(x: number, y: number, r: number, col: number) {
    const { cols, rows, kBuf } = this;
    if (r < 0.6) {
      const c = Math.floor(x);
      const rr = Math.floor(y);
      if (c >= 0 && c < cols && rr >= 0 && rr < rows) kBuf[rr * cols + c] = col;
      return;
    }
    const r2 = r * r;
    const c0 = Math.max(0, Math.floor(x - r));
    const c1 = Math.min(cols - 1, Math.ceil(x + r));
    const y0 = Math.max(0, Math.floor(y - r));
    const y1 = Math.min(rows - 1, Math.ceil(y + r));
    for (let yy = y0; yy <= y1; yy++) {
      const dy = yy + 0.5 - y;
      for (let xx = c0; xx <= c1; xx++) {
        const dx = xx + 0.5 - x;
        if (dx * dx + dy * dy <= r2) kBuf[yy * cols + xx] = col;
      }
    }
  }

  private tri(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, col: number) {
    const { cols, rows, kBuf } = this;
    const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(den) < 1e-6) return;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx)));
    const x1 = Math.min(cols - 1, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy)));
    const y1 = Math.min(rows - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let yy = y0; yy <= y1; yy++) {
      const py = yy + 0.5;
      for (let xx = x0; xx <= x1; xx++) {
        const px = xx + 0.5;
        const w1 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / den;
        const w2 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / den;
        if (w1 >= 0 && w2 >= 0 && w1 + w2 <= 1) kBuf[yy * cols + xx] = col;
      }
    }
  }

  private rasterKoi(k: Koi) {
    const sp = k.spine;
    const size = k.size;
    const v = k.variety;
    const radius = (i: number) => {
      const u = i / (SPINE - 1);
      // Widest in the front third, blunt head, slim tail.
      return size * (0.9 + 3.3 * Math.sin(Math.PI * Math.pow(u, 0.85)) + (u < 0.12 ? 0.5 : 0));
    };

    // Pectoral fins first so the body overlaps their roots.
    const mi = 3;
    let fx = sp[mi * 2] - sp[(mi - 1) * 2];
    let fy = sp[mi * 2 + 1] - sp[(mi - 1) * 2 + 1];
    const fl = Math.hypot(fx, fy) || 1;
    fx /= fl;
    fy /= fl;
    const nx = -fy;
    const ny = fx;
    const flap = 1 + Math.sin(this.t * 3 + k.ph) * 0.3;
    const r0 = radius(mi);
    for (const side of [1, -1]) {
      const bx = sp[mi * 2] + nx * side * r0 * 0.7;
      const by = sp[mi * 2 + 1] + ny * side * r0 * 0.7;
      this.tri(
        bx - fx * 2,
        by - fy * 2,
        bx + fx * 0.5,
        by + fy * 0.5,
        sp[mi * 2] + fx * 5 * size + nx * side * (r0 + 4 * flap * size),
        sp[mi * 2 + 1] + fy * 5 * size + ny * side * (r0 + 4 * flap * size),
        v.fin,
      );
    }

    for (let i = SPINE - 1; i >= 0; i--) this.disk(sp[i * 2], sp[i * 2 + 1], radius(i), v.base);
    for (const b of v.blotches) {
      const cx = sp[b.at * 2];
      const cy = sp[b.at * 2 + 1];
      let dx = cx - sp[(b.at - 1) * 2];
      let dy = cy - sp[(b.at - 1) * 2 + 1];
      const dl = Math.hypot(dx, dy) || 1;
      dx /= dl;
      dy /= dl;
      const r = radius(b.at);
      this.disk(cx - dy * b.side * r, cy + dx * b.side * r, r * b.size, b.color);
    }

    // Tail: a short root fin, then a trailing ribbon that splits into two tips.
    const tx0 = sp[(SPINE - 1) * 2];
    const ty0 = sp[(SPINE - 1) * 2 + 1];
    let ux = tx0 - sp[(SPINE - 2) * 2];
    let uy = ty0 - sp[(SPINE - 2) * 2 + 1];
    const ul = Math.hypot(ux, uy) || 1;
    ux /= ul;
    uy /= ul;
    const px = -uy;
    const py = ux;
    const rootX = tx0 + ux * 1.4 * size;
    const rootY = ty0 + uy * 1.4 * size;
    const swish = Math.sin(this.t * 2.4 + k.ph) * 1.2 * size;
    const apexX = rootX + ux * 3.5 * size + px * swish;
    const apexY = rootY + uy * 3.5 * size + py * swish;
    this.disk(rootX - ux * 0.7 * size, rootY - uy * 0.7 * size, 1.2 * size, v.base);
    this.tri(rootX + px * 1.4, rootY + py * 1.4, rootX - px * 1.4, rootY - py * 1.4, apexX, apexY, v.base);

    const rib = k.ribbon;
    const seg = (7 * size) / RIBBON;
    let prevX = apexX;
    let prevY = apexY;
    let prevA = Math.atan2(uy, ux);
    for (let i = 0; i < RIBBON; i++) {
      let ang = Math.atan2(rib[i * 2 + 1] - prevY, rib[i * 2] - prevX);
      const diff = wrapAngle(ang - prevA);
      if (diff > 0.35) ang = prevA + 0.35;
      else if (diff < -0.35) ang = prevA - 0.35;
      const x = prevX + Math.cos(ang) * seg;
      const y = prevY + Math.sin(ang) * seg;
      rib[i * 2] = x;
      rib[i * 2 + 1] = y;
      const f = (i + 1) / RIBBON;
      const r = (0.8 + f * 1.1) * size;
      if (f <= 0.65) {
        this.disk(x, y, Math.max(0.4, r), v.fin);
      } else {
        const spread = (0.6 + ((f - 0.65) / 0.35) * 1.8) * size;
        const ox = -Math.sin(ang) * spread;
        const oy = Math.cos(ang) * spread;
        this.disk(x + ox, y + oy, Math.max(0.4, r * 0.55), v.fin);
        this.disk(x - ox, y - oy, Math.max(0.4, r * 0.55), v.fin);
      }
      prevX = x;
      prevY = y;
      prevA = ang;
    }

    // Eyes.
    let hx = sp[0] - sp[2];
    let hy = sp[1] - sp[3];
    const hl = Math.hypot(hx, hy) || 1;
    hx /= hl;
    hy /= hl;
    const eo = 1.8 * size;
    this.disk(sp[0] - hy * eo + hx * 0.6, sp[1] + hx * eo + hy * 0.6, 0.3, K_EYE);
    this.disk(sp[0] + hy * eo + hx * 0.6, sp[1] - hx * eo + hy * 0.6, 0.3, K_EYE);
  }

  private rasterPad(p: Pad) {
    const { cols, rows, hz, kBuf } = this;
    const y = p.y + Math.sin(this.t * 0.6 + p.ph) * 0.4;
    const r2 = p.r * p.r;
    const c0 = Math.max(0, Math.floor(p.x - p.r));
    const c1 = Math.min(cols - 1, Math.ceil(p.x + p.r));
    const y0 = Math.max(hz, Math.floor(y - p.r));
    const y1 = Math.min(rows - 1, Math.ceil(y + p.r));
    for (let yy = y0; yy <= y1; yy++) {
      const dy = yy + 0.5 - y;
      for (let xx = c0; xx <= c1; xx++) {
        const dx = xx + 0.5 - p.x;
        const d2 = dx * dx + dy * dy;
        if (d2 > r2) continue;
        const ang = wrapAngle(Math.atan2(dy, dx) - p.notch);
        if (Math.abs(ang) < 0.38) continue; // the notch, so the water shows through
        const d = Math.sqrt(d2);
        const vein = Math.abs(Math.sin(ang * 4.5)) < 0.16 && d > 1.4 && d < p.r - 1.2;
        kBuf[yy * cols + xx] = d > p.r - 1 ? K_PAD_RIM : vein ? K_PAD_VEIN : K_PAD;
      }
    }
    if (p.flower) {
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - 1.2;
        this.disk(p.x + Math.cos(a) * 1.9, y + Math.sin(a) * 1.9, 1.2, K_PETAL);
      }
      this.disk(p.x, y, 1, K_CENTER);
    }
  }

  private drawKoiLayer() {
    const { cols, rows, frame, kBuf, shade } = this;
    kBuf.fill(0);
    for (const k of this.koi) this.rasterKoi(k);

    // Soft shadows on the water, down and to the right of each fish.
    shade.fill(0);
    const off = 2 * cols + 2;
    for (let i = 0; i < kBuf.length - off; i++) {
      const v = kBuf[i];
      if (v && v !== K_FIN && v !== K_FIN_WARM && !kBuf[i + off] && i % cols < cols - 2) shade[i + off] = 1;
    }
    for (const p of this.pads) this.rasterPad(p);

    for (let i = this.hz * cols; i < cols * rows; i++) {
      const o = i * 4;
      const v = kBuf[i];
      if (v) {
        const [c, ink] = KPAL[v];
        // Fish sit just under the surface, so they take a little of the water's tint.
        const depth = onSurface(v) ? 0 : 0.12;
        frame[o] = c[0] + (frame[o] - c[0]) * depth;
        frame[o + 1] = c[1] + (frame[o + 1] - c[1]) * depth;
        frame[o + 2] = c[2] + (frame[o + 2] - c[2]) * depth;
        frame[o + 3] = ink * 255;
      } else if (shade[i]) {
        frame[o] *= 0.8;
        frame[o + 1] *= 0.84;
        frame[o + 2] *= 0.88;
        frame[o + 3] = Math.min(255, frame[o + 3] + 45);
      }
    }
  }

  private drawReeds() {
    const { cols, rows, t } = this;
    for (const reed of this.reeds) {
      const h = Math.round(reed.h);
      for (let k = 0; k <= h; k++) {
        const f = k / h;
        const x = reed.x + reed.lean * f * f * h * 0.25 + Math.sin(t * 0.9 + reed.ph) * f * f * 1.8;
        const y = rows - 1 - k;
        const c = Math.round(x);
        if (c < 0 || c >= cols || y < 0) continue;
        const col = reed.lit ? REED_LIT : REED;
        this.paint(y * cols + c, col, 0.92);
        if (f < 0.3 && c + 1 < cols) this.paint(y * cols + c + 1, col, 0.92);
        if (reed.cattail && f > 0.66 && f < 0.86) {
          this.paint(y * cols + c, CATTAIL, 1);
          if (c + 1 < cols) this.paint(y * cols + c + 1, CATTAIL, 1);
        }
      }
    }
  }
}
