import * as THREE from "three";
import gsap from "gsap";
import { scrollState, reducedMotion } from "./scroll";
import { Showcase } from "./showcase";
import portraitUrl from "../assets/portrait.webp";
import depthUrl from "../assets/portrait-depth.png";
import showMain from "../assets/project-1.webp";
import showDetail from "../assets/project-2.webp";

export const ASPECT = 1000 / 1200;
// Keep some real depth, but much flatter than before so the face never warps while scrolling.
const DISP = 0.075;
const CURVE = 0.024;
const DEG = Math.PI / 180;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

interface SlotP {
  cx: number;
  cy: number;
  h: number;
  landY: number;
  yaw: number;
  pitch: number;
  roll: number;
  glow: number;
  shadow: number;
  particles: number;
  scale: number;
  visible: number;
  idle: number;
  calm: number;
  gx: number;
  bg: number;
  style: number;
}

const KEYS = ["yaw", "pitch", "roll", "glow", "shadow", "particles", "scale", "visible", "idle", "calm", "gx"] as const;

interface Cur {
  x: number;
  y: number;
  h: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  glow: number;
  shadow: number;
  particles: number;
  scale: number;
  visible: number;
  idle: number;
  calm: number;
  gx: number;
  glowR: number;
  glowG: number;
  glowB: number;
  pR: number;
  pG: number;
  pB: number;
  pAdd: number;
  pAlpha: number;
}

export interface HotspotResult {
  x: number;
  y: number;
  facing: number;
}

const PORTRAIT_VERT = /* glsl */ `
  uniform sampler2D uDepth;
  uniform float uDisp;
  uniform float uCurve;
  varying vec2 vUv;
  varying vec3 vWorld;
  varying vec3 vTx;
  varying vec3 vTy;
  varying vec3 vTz;
  varying float vD;
  void main() {
    vUv = uv;
    float d = texture2D(uDepth, uv).r;
    vD = d;
    vec3 p = position;
    // Very soft depth relief only, then a stable curved-card bend for the 3D read.
    p.z += (d - 0.4) * uDisp;
    float cx = abs(uv.x - 0.5) * 2.0;
    float cy = abs(uv.y - 0.5) * 2.0;
    float cardBend = (1.0 - pow(cx, 1.75)) * uCurve;
    float headBend = (1.0 - smoothstep(0.18, 0.92, cy)) * uCurve * 0.24;
    p.z += cardBend + headBend;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorld = wp.xyz;
    vTx = normalize(mat3(modelMatrix) * vec3(1.0, 0.0, 0.0));
    vTy = normalize(mat3(modelMatrix) * vec3(0.0, 1.0, 0.0));
    vTz = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, 1.0));
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const PORTRAIT_FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform sampler2D uDepth;
  uniform vec2 uTexel;
  uniform float uDisp;
  uniform float uAspect;
  uniform vec3 uLight;
  uniform vec2 uRimDir;
  uniform vec3 uAccent;
  uniform float uOpacity;
  uniform float uRim;
  uniform float uSpec;
  varying vec2 vUv;
  varying vec3 vWorld;
  varying vec3 vTx;
  varying vec3 vTy;
  varying vec3 vTz;
  varying float vD;
  void main() {
    vec4 t = texture2D(uMap, vUv);
    float a = t.a * uOpacity;
    if (a < 0.004) discard;

    vec2 o = uTexel * 3.0;
    float dl = texture2D(uDepth, vUv - vec2(o.x, 0.0)).r;
    float dr = texture2D(uDepth, vUv + vec2(o.x, 0.0)).r;
    float dd = texture2D(uDepth, vUv - vec2(0.0, o.y)).r;
    float du = texture2D(uDepth, vUv + vec2(0.0, o.y)).r;
    float ddu = (dr - dl) / (2.0 * o.x);
    float ddv = (du - dd) / (2.0 * o.y);
    vec3 n = normalize(vec3(-ddu * uDisp / uAspect, -ddv * uDisp, 1.0));
    vec3 N = normalize(vTx * n.x + vTy * n.y + vTz * n.z);
    vec3 V = normalize(cameraPosition - vWorld);
    vec3 L = normalize(uLight - vWorld);

    float diff = max(dot(N, L), 0.0);
    float flatDiff = max(dot(vTz, L), 0.0);
    float shade = 0.96 + 0.24 * (diff - flatDiff);

    vec3 H = normalize(L + V);
    float lum = dot(t.rgb, vec3(0.333));
    float spec = pow(max(dot(N, H), 0.0), 70.0) * smoothstep(0.1, 0.75, lum) * uSpec;

    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.0);
    float edge = 1.0 - smoothstep(0.0, 0.2, vD);
    float dirTerm = 0.3 + 0.7 * max(dot(normalize(N.xy + vec2(0.0001)), uRimDir), 0.0);
    float rim = (fres * 0.9 + edge * 0.55) * dirTerm * uRim;

    vec3 col = t.rgb * shade;
    col += uAccent * rim;
    col += mix(vec3(1.0), uAccent, 0.45) * spec * 0.55;
    gl_FragColor = vec4(col, a);
  }
`;

const GLOW_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const GLOW_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uStrength;
  uniform float uTime;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float pulse = 0.86 + 0.14 * sin(uTime * 1.5);
    float g = pow(max(1.0 - r, 0.0), 1.9) * uStrength * pulse;
    g += (hash(gl_FragCoord.xy) - 0.5) / 255.0 * step(0.001, g);
    gl_FragColor = vec4(uColor, clamp(g, 0.0, 1.0));
  }
`;

const SHADOW_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uStrength;
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float g = pow(max(1.0 - r, 0.0), 1.6) * uStrength;
    gl_FragColor = vec4(0.039, 0.039, 0.039, clamp(g, 0.0, 1.0));
  }
`;

const PART_VERT = /* glsl */ `
  attribute vec4 aRand;
  attribute vec2 aSpd;
  uniform float uTime;
  uniform float uFlow;
  uniform vec3 uCenter;
  uniform vec2 uBox;
  varying vec2 vUv;
  varying float vA;
  void main() {
    vUv = uv;
    float t = uTime * aSpd.x + uFlow * aSpd.y;
    float ph = fract(aRand.y + t * 0.035);
    vec3 c = uCenter;
    c.x += (aRand.x * 0.95 + sin(t * 0.6 + aRand.z * 6.283) * 0.06) * uBox.x;
    c.y += (ph - 0.5) * uBox.y * 1.15;
    c.z += (aRand.z - 0.5) * uBox.y * 0.55;
    float fade = smoothstep(0.0, 0.12, ph) * (1.0 - smoothstep(0.72, 1.0, ph));
    float tw = 0.62 + 0.38 * sin(uTime * 1.6 * aSpd.x + aRand.w * 40.0);
    vA = fade * tw;
    float sz = mix(1.6, 6.0, aRand.w * aRand.w);
    vec4 mv = viewMatrix * vec4(c, 1.0);
    mv.xy += position.xy * sz;
    gl_Position = projectionMatrix * mv;
  }
`;

const PART_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying float vA;
  uniform vec3 uColor;
  uniform float uAdd;
  uniform float uAlpha;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float core = smoothstep(1.0, 0.0, d);
    float a = core * core * vA * uAlpha;
    gl_FragColor = vec4(uColor * a, a * (1.0 - uAdd * 0.85));
  }
`;

export class Stage {
  progress = 0;
  ready = false;
  /** hero entrance, tweened 0 to 1 */
  intro = { v: 0 };
  /** driven by the Showreel section */
  showcaseState = { progress: 0, opacity: 0 };
  drag = { yaw: 0, pitch: 0, vyaw: 0, vpitch: 0, active: false, lastX: 0, lastY: 0 };

  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 10, 9000);
  private mesh!: THREE.Mesh;
  private pMat!: THREE.ShaderMaterial;
  private glow!: THREE.Mesh;
  private glowMat!: THREE.ShaderMaterial;
  private shadow!: THREE.Mesh;
  private shadowMat!: THREE.ShaderMaterial;
  private particles!: THREE.Mesh;
  private partMat!: THREE.ShaderMaterial;
  private showcase?: Showcase;
  private depthData?: { w: number; h: number; data: Uint8ClampedArray };

  private W = 1;
  private H = 1;
  private t = 0;
  private flow = 0;
  private sv = 0;
  private frameN = 0;
  private slots: HTMLElement[] = [];
  private autoLand = new WeakMap<HTMLElement, number>();
  private cur: Cur | null = null;
  private mouse = { tx: 0, ty: 0, x: 0, y: 0 };
  private tmp = new THREE.Vector3();
  private disposers: (() => void)[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.autoClear = false;
    this.onResize();
    const rs = () => this.onResize();
    window.addEventListener("resize", rs);
    const pm = (e: PointerEvent) => {
      this.mouse.tx = (e.clientX / this.W - 0.5) * 2;
      this.mouse.ty = (e.clientY / this.H - 0.5) * 2;
    };
    window.addEventListener("pointermove", pm, { passive: true });
    this.disposers.push(
      () => window.removeEventListener("resize", rs),
      () => window.removeEventListener("pointermove", pm),
    );
    this.load();
  }

  /* ------------------------------------------------------------ loading */
  private async load() {
    let done = 0;
    const total = 4;
    const track = <T,>(p: Promise<T>) =>
      p.then((v) => {
        done++;
        this.progress = done / total;
        return v;
      });
    try {
      const [pImg, dImg, s1, s2] = await Promise.all([
        track(loadImage(portraitUrl)),
        track(loadImage(depthUrl)),
        track(loadImage(showMain)),
        track(loadImage(showDetail)),
      ]);
      this.build(pImg, dImg);
      this.showcase = new Showcase(s1, s2);
      this.showcase.resize(this.W, this.H);
    } catch (err) {
      console.error("Stage assets failed", err);
    }
    this.progress = 1;
    this.ready = true;
    gsap.ticker.add(this.tick);
  }

  private build(pImg: HTMLImageElement, dImg: HTMLImageElement) {
    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const map = new THREE.Texture(pImg);
    map.anisotropy = maxAniso;
    map.generateMipmaps = true;
    map.minFilter = THREE.LinearMipmapLinearFilter;
    map.needsUpdate = true;
    const depth = new THREE.Texture(dImg);
    depth.generateMipmaps = false;
    depth.minFilter = THREE.LinearFilter;
    depth.needsUpdate = true;

    // CPU copy of the depth map for hotspot projection
    const c = document.createElement("canvas");
    c.width = dImg.naturalWidth;
    c.height = dImg.naturalHeight;
    const g = c.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(dImg, 0, 0);
    this.depthData = { w: c.width, h: c.height, data: g.getImageData(0, 0, c.width, c.height).data };

    this.pMat = new THREE.ShaderMaterial({
      vertexShader: PORTRAIT_VERT,
      fragmentShader: PORTRAIT_FRAG,
      transparent: true,
      depthWrite: true,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: map },
        uDepth: { value: depth },
        uTexel: { value: new THREE.Vector2(1 / dImg.naturalWidth, 1 / dImg.naturalHeight) },
        uDisp: { value: DISP },
        uCurve: { value: CURVE },
        uAspect: { value: ASPECT },
        uLight: { value: new THREE.Vector3(-300, 400, 900) },
        uRimDir: { value: new THREE.Vector2(-0.8, 0.5) },
        uAccent: { value: new THREE.Color(1, 0.231, 0.188) },
        uOpacity: { value: 0 },
        uRim: { value: 0.85 },
        uSpec: { value: 0.55 },
      },
    });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 190, 228), this.pMat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 2;
    this.mesh.rotation.order = "YXZ";
    this.scene.add(this.mesh);

    // crimson / dark radial backlight
    this.glowMat = new THREE.ShaderMaterial({
      vertexShader: GLOW_VERT,
      fragmentShader: GLOW_FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uColor: { value: new THREE.Color(1, 0.231, 0.188) },
        uStrength: { value: 0 },
        uTime: { value: 0 },
      },
    });
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.glowMat);
    this.glow.frustumCulled = false;
    this.glow.renderOrder = 0;
    this.scene.add(this.glow);

    // floor shadow (light grounds)
    this.shadowMat = new THREE.ShaderMaterial({
      vertexShader: GLOW_VERT,
      fragmentShader: SHADOW_FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: { uStrength: { value: 0 } },
    });
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.shadowMat);
    this.shadow.frustumCulled = false;
    this.shadow.renderOrder = 1;
    this.scene.add(this.shadow);

    // particles
    const N = 150;
    const base = new THREE.PlaneGeometry(1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = base.index;
    geo.setAttribute("position", base.getAttribute("position"));
    geo.setAttribute("uv", base.getAttribute("uv"));
    const rand = new Float32Array(N * 4);
    const spd = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) {
      rand[i * 4] = (Math.random() - 0.5) * 2;
      rand[i * 4 + 1] = Math.random();
      rand[i * 4 + 2] = Math.random();
      rand[i * 4 + 3] = Math.random();
      spd[i * 2] = 0.5 + Math.random() * 1.1;
      spd[i * 2 + 1] = 0.5 + Math.random() * 1.5;
    }
    geo.setAttribute("aRand", new THREE.InstancedBufferAttribute(rand, 4));
    geo.setAttribute("aSpd", new THREE.InstancedBufferAttribute(spd, 2));
    geo.instanceCount = N;
    this.partMat = new THREE.ShaderMaterial({
      vertexShader: PART_VERT,
      fragmentShader: PART_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendEquation: THREE.AddEquation,
      uniforms: {
        uTime: { value: 0 },
        uFlow: { value: 0 },
        uCenter: { value: new THREE.Vector3() },
        uBox: { value: new THREE.Vector2(500, 700) },
        uColor: { value: new THREE.Color(1, 0.231, 0.188) },
        uAdd: { value: 1 },
        uAlpha: { value: 0.8 },
      },
    });
    this.particles = new THREE.Mesh(geo, this.partMat);
    this.particles.frustumCulled = false;
    this.particles.renderOrder = 3;
    this.scene.add(this.particles);

    this.mesh.visible = this.glow.visible = this.shadow.visible = this.particles.visible = false;
  }

  /* ------------------------------------------------------------- layout */
  private onResize() {
    this.W = document.documentElement.clientWidth || window.innerWidth;
    this.H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.W, this.H, false);
    this.camera.aspect = this.W / this.H;
    this.camera.position.set(0, 0, this.H / 2 / Math.tan(15 * DEG));
    this.camera.far = this.camera.position.z * 4;
    this.camera.updateProjectionMatrix();
    this.showcase?.resize(this.W, this.H);
    this.autoLand = new WeakMap();
  }

  private refreshSlots() {
    this.slots = Array.from(document.querySelectorAll<HTMLElement>("[data-slot]"));
  }

  private num(v: string | undefined, d: number) {
    if (v === undefined || v === "") return d;
    const n = parseFloat(v);
    return Number.isNaN(n) ? d : n;
  }

  private read(el: HTMLElement, mobile: boolean): SlotP {
    const r = el.getBoundingClientRect();
    const d = el.dataset;
    const cy = r.top + r.height / 2;
    let landY: number;
    if (d.land === "auto") {
      let v = this.autoLand.get(el);
      if (v === undefined) {
        v = cy + window.scrollY;
        this.autoLand.set(el, v);
      }
      landY = v;
    } else if (d.land === "stick") {
      // slot lives in a pinned scene: it lands where the scene sticks to the viewport top
      const s = el.closest("[data-stick]");
      landY = s ? cy - s.getBoundingClientRect().top : this.H * 0.5;
    } else {
      const f = mobile && d.landM !== undefined ? this.num(d.landM, 0.5) : this.num(d.land, 0.5);
      landY = f * this.H;
    }
    return {
      cx: r.left + r.width / 2,
      cy,
      h: r.height,
      landY,
      yaw: this.num(d.yaw, 0) * DEG,
      pitch: this.num(d.pitch, 0) * DEG,
      roll: this.num(d.rot, 0) * DEG,
      glow: this.num(d.glow, 0.6),
      shadow: this.num(d.shadow, 0),
      particles: this.num(d.particles, 0.7),
      scale: this.num(d.scale, 1),
      visible: this.num(d.visible, 1),
      idle: this.num(d.idle, 0),
      calm: this.num(d.calm, 0),
      gx: this.num(d.gx, 0),
      bg: d.bg === "accent" ? 1 : d.bg === "light" ? 2 : 0,
      style: d.dark === "dust" ? 1 : 0,
    };
  }

  /* --------------------------------------------------------------- loop */
  private tick = (_time: number, deltaMs: number) => {
    if (!this.mesh) return;
    this.frameN++;
    const dt = Math.min(0.05, (deltaMs || 16) / 1000);
    this.t += dt;
    const t = this.t;
    const W = this.W;
    const H = this.H;
    const mobile = W < 768;

    if (this.frameN % 45 === 1 || this.slots.length === 0) this.refreshSlots();
    const n = this.slots.length;
    if (n === 0) return;

    this.sv += (scrollState.velocity - this.sv) * 0.12;
    const lean = clamp(this.sv * 0.018, -1, 1);
    this.flow += (Math.abs(this.sv) * 0.06 + 0.12) * dt * (reducedMotion ? 0.2 : 1);

    const P = this.slots.map((s) => this.read(s, mobile));
    let i = -1;
    for (let k = 0; k < n; k++) {
      if (P[k].cy <= P[k].landY + 0.5) i = k;
      else break;
    }

    // target state ---------------------------------------------------------
    const tg = {
      x: 0, y: 0, h: 0, z: 0, yaw: 0, pitch: 0, roll: 0, glow: 0, shadow: 0, particles: 0,
      scale: 1, visible: 1, idle: 0, calm: 0, gx: 0,
    };
    let bg = 0;
    let style = 0;
    let e = 0;
    let fly = 0;
    let heroW = 0;
    if (i < 0 || i >= n - 1) {
      const A = P[Math.max(0, i)];
      tg.x = A.cx; tg.y = A.cy; tg.h = A.h;
      for (const k of KEYS) tg[k] = A[k];
      bg = A.bg;
      style = A.style;
      heroW = i < 0 ? 1 : 0;
    } else {
      const A = P[i];
      const B = P[i + 1];
      const a = Math.max(0, A.landY - A.cy);
      const b = Math.max(0, B.cy - B.landY);
      const raw = a + b > 0.001 ? a / (a + b) : 0;
      e = easeInOutCubic(raw);
      fly = Math.sin(raw * Math.PI);
      const dir = B.cx >= A.cx ? 1 : -1;
      const firstHop = i === 0;
      const travelK = firstHop ? 0.52 : 0.78;
      const turnK = firstHop ? 0.34 : 0.56;
      tg.x = lerp(A.cx, B.cx, e);
      tg.y = lerp(A.cy, B.cy, e);
      tg.h = lerp(A.h, B.h, e);
      for (const k of KEYS) tg[k] = lerp(A[k], B[k], e);
      bg = e < 0.5 ? A.bg : B.bg;
      style = e < 0.5 ? A.style : B.style;
      tg.z = fly * 0.08 * H * travelK;
      tg.pitch += fly * 0.16 * turnK;
      tg.roll += -dir * fly * 0.08 * turnK;
      tg.yaw += Math.sin(raw * Math.PI * 2) * 0.18 * dir * turnK;
      tg.scale *= 1 + fly * 0.035 * travelK;
      tg.shadow *= 1 - fly * 0.7;
      heroW = i === 0 ? 1 - e : 0;
      // long journeys (e.g. across the project frames): step aside mid-way, return on approach
      const longK = clamp((a + b) / H - 1.6, 0, 1);
      if (longK > 0) tg.visible *= 1 - longK * smooth(0.08, 0.26, raw) * (1 - smooth(0.74, 0.92, raw));
    }

    // particle / glow colour targets
    let pc: number[];
    if (bg === 0) pc = style === 0 ? [1, 0.231, 0.188, 1, 0.95] : [0.96, 0.96, 0.95, 0.8, 0.55];
    else if (bg === 1) pc = [0.96, 0.96, 0.95, 0.4, 0.55];
    else pc = [0.039, 0.039, 0.039, 0, 0.42];
    const gc = bg === 1 ? [0.039, 0.039, 0.039] : [1, 0.231, 0.188];

    // smoothing ------------------------------------------------------------
    if (!this.cur) {
      this.cur = {
        x: tg.x, y: tg.y, h: tg.h, z: tg.z, yaw: tg.yaw, pitch: tg.pitch, roll: tg.roll, glow: tg.glow,
        shadow: tg.shadow, particles: tg.particles, scale: tg.scale, visible: tg.visible, idle: tg.idle,
        calm: tg.calm, gx: tg.gx, glowR: gc[0], glowG: gc[1], glowB: gc[2], pR: pc[0], pG: pc[1], pB: pc[2],
        pAdd: pc[3], pAlpha: pc[4],
      };
    }
    const c = this.cur;
    const s = 1 - Math.pow(1 - 0.16, dt * 60);
    const sl = 1 - Math.pow(1 - 0.06, dt * 60);
    c.x += (tg.x - c.x) * s;
    c.y += (tg.y - c.y) * s;
    c.h += (tg.h - c.h) * s;
    c.z += (tg.z - c.z) * s;
    c.yaw += (tg.yaw - c.yaw) * s;
    c.pitch += (tg.pitch - c.pitch) * s;
    c.roll += (tg.roll - c.roll) * s;
    c.glow += (tg.glow - c.glow) * s;
    c.shadow += (tg.shadow - c.shadow) * s;
    c.particles += (tg.particles - c.particles) * s;
    c.scale += (tg.scale - c.scale) * s;
    c.visible += (tg.visible - c.visible) * s;
    c.idle += (tg.idle - c.idle) * s;
    c.calm += (tg.calm - c.calm) * s;
    c.gx += (tg.gx - c.gx) * s;
    c.glowR += (gc[0] - c.glowR) * sl;
    c.glowG += (gc[1] - c.glowG) * sl;
    c.glowB += (gc[2] - c.glowB) * sl;
    c.pR += (pc[0] - c.pR) * sl;
    c.pG += (pc[1] - c.pG) * sl;
    c.pB += (pc[2] - c.pB) * sl;
    c.pAdd += (pc[3] - c.pAdd) * sl;
    c.pAlpha += (pc[4] - c.pAlpha) * sl;

    // mouse + drag ---------------------------------------------------------
    const m = this.mouse;
    m.x += (m.tx - m.x) * 0.06;
    m.y += (m.ty - m.y) * 0.06;
    const mw = (1 - clamp(c.calm, 0, 1)) * (reducedMotion ? 0 : 1);
    const dr = this.drag;
    if (!dr.active) {
      const k = 38;
      const damp = 6.2;
      dr.vyaw += (-k * dr.yaw - damp * dr.vyaw) * dt;
      dr.yaw += dr.vyaw * dt;
      dr.vpitch += (-k * dr.pitch - damp * dr.vpitch) * dt;
      dr.pitch += dr.vpitch * dt;
    }

    // camera parallax
    this.camera.position.x = m.x * H * 0.014 * mw;
    this.camera.position.y = -m.y * H * 0.009 * mw;
    this.camera.lookAt(0, 0, 0);

    // intro
    const iv = this.intro.v;
    const introOpacity = smooth(0, 0.35, iv);
    const introY = (1 - iv) * H * 0.55;

    const idle = reducedMotion ? 0 : c.idle;
    const yaw = clamp(
      c.yaw + m.x * 0.08 * mw + dr.yaw * heroW + Math.sin(t * 0.55) * 0.08 * idle + Math.sin(t * 0.7) * 0.01 * (1 - c.idle) * mw,
      -0.42,
      0.42,
    );
    const pitch = clamp(
      c.pitch + m.y * 0.045 * mw + dr.pitch * heroW + lean * 0.04 + (1 - iv) * 0.32 + Math.sin(t * 0.43) * 0.012 * idle,
      -0.28,
      0.28,
    );
    const roll = clamp(c.roll - lean * 0.02 + Math.sin(t * 0.4) * 0.016 * idle, -0.22, 0.22);
    const bob = reducedMotion ? 0 : Math.sin(t * 1.1) * H * 0.0035;
    const h = c.h * c.scale * (0.9 + 0.1 * clamp(c.visible, 0, 1));
    const w = h * ASPECT;
    const opacity = clamp(c.visible, 0, 1) * introOpacity;

    this.mesh.visible = opacity > 0.004;
    this.mesh.position.set(c.x - W / 2, H / 2 - c.y + bob + introY, c.z);
    this.mesh.rotation.set(pitch, yaw, roll);
    this.mesh.scale.set(w, h, h);
    this.mesh.updateMatrixWorld(true);

    const U = this.pMat.uniforms;
    U.uOpacity.value = opacity;
    (U.uLight.value as THREE.Vector3).set(
      this.mesh.position.x - w * (0.75 - m.x * 0.5 * mw) + Math.sin(t * 0.5) * w * 0.2,
      this.mesh.position.y + h * (0.55 - m.y * 0.3 * mw),
      h * 1.1,
    );
    (U.uRimDir.value as THREE.Vector2)
      .set(-0.8 + Math.sin(t * 0.5) * 0.35 - yaw * 1.4, 0.55 + Math.cos(t * 0.4) * 0.2)
      .normalize();

    // backlight
    const gv = c.glow * opacity;
    this.glow.visible = gv > 0.004;
    this.glow.position.set(this.mesh.position.x + c.gx * w, this.mesh.position.y + h * 0.04, c.z - h * 0.32);
    this.glow.scale.set(h * 1.95, h * 1.95, 1);
    this.glowMat.uniforms.uStrength.value = gv;
    this.glowMat.uniforms.uTime.value = t;
    (this.glowMat.uniforms.uColor.value as THREE.Color).setRGB(c.glowR, c.glowG, c.glowB);

    // floor shadow
    const sv = c.shadow * opacity;
    this.shadow.visible = sv > 0.004;
    this.shadow.position.set(this.mesh.position.x, this.mesh.position.y - h * 0.5 + h * 0.015, c.z - h * 0.05);
    this.shadow.scale.set(w * 1.05, h * 0.1, 1);
    this.shadowMat.uniforms.uStrength.value = sv;

    // particles
    const pv = c.particles * opacity;
    this.particles.visible = pv > 0.01;
    const PU = this.partMat.uniforms;
    PU.uTime.value = reducedMotion ? 0 : t;
    PU.uFlow.value = this.flow;
    (PU.uCenter.value as THREE.Vector3).set(this.mesh.position.x, this.mesh.position.y, c.z);
    (PU.uBox.value as THREE.Vector2).set(w * 0.95, h);
    (PU.uColor.value as THREE.Color).setRGB(c.pR, c.pG, c.pB);
    PU.uAdd.value = c.pAdd;
    PU.uAlpha.value = c.pAlpha * clamp(pv, 0, 1);

    // showcase
    const sc = this.showcase;
    const ss = this.showcaseState;
    if (sc) {
      sc.setOpacity(ss.opacity);
      if (ss.opacity > 0.004) sc.setProgress(ss.progress);
    }

    // draw -----------------------------------------------------------------
    const r = this.renderer;
    r.clear();
    r.render(this.scene, this.camera);
    if (sc && ss.opacity > 0.004) sc.render(r);
  };

  /* ----------------------------------------------------------- utilities */
  get showcaseFrame() {
    return this.showcase?.frame ?? 0;
  }

  sampleDepth(u: number, v: number) {
    const dd = this.depthData;
    if (!dd) return 0.4;
    const x = clamp(u, 0, 1) * (dd.w - 1);
    const y = clamp(v, 0, 1) * (dd.h - 1);
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = Math.min(dd.w - 1, x0 + 1);
    const y1 = Math.min(dd.h - 1, y0 + 1);
    const fx = x - x0;
    const fy = y - y0;
    const px = (xx: number, yy: number) => dd.data[(yy * dd.w + xx) * 4] / 255;
    return lerp(lerp(px(x0, y0), px(x1, y0), fx), lerp(px(x0, y1), px(x1, y1), fx), fy);
  }

  /** project a point on the portrait surface (image fractions) to screen px */
  project(u: number, v: number, out: HotspotResult): HotspotResult {
    if (!this.mesh) {
      out.facing = 0;
      return out;
    }
    const d = this.sampleDepth(u, v);
    const e = 0.012;
    const ddu = (this.sampleDepth(u + e, v) - this.sampleDepth(u - e, v)) / (2 * e);
    const ddv = (this.sampleDepth(u, v + e) - this.sampleDepth(u, v - e)) / (2 * e);
    const p = this.tmp.set(u - 0.5, 0.5 - v, (d - 0.4) * DISP).applyMatrix4(this.mesh.matrixWorld);
    const world = p.clone();
    p.project(this.camera);
    out.x = (p.x * 0.5 + 0.5) * this.W;
    out.y = (-p.y * 0.5 + 0.5) * this.H;
    const n = new THREE.Vector3(-ddu * DISP / ASPECT, ddv * DISP, 1).normalize().applyQuaternion(this.mesh.quaternion);
    const view = this.camera.position.clone().sub(world).normalize();
    out.facing = n.dot(view);
    return out;
  }

  /** drag to swing the portrait, releases with inertia and springs back */
  bindDrag(el: HTMLElement) {
    const dr = this.drag;
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("a,button,input")) return;
      dr.active = true;
      dr.lastX = e.clientX;
      dr.lastY = e.clientY;
      dr.vyaw = 0;
      dr.vpitch = 0;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    };
    const move = (e: PointerEvent) => {
      if (!dr.active) return;
      const dx = e.clientX - dr.lastX;
      const dy = e.clientY - dr.lastY;
      dr.lastX = e.clientX;
      dr.lastY = e.clientY;
      dr.yaw = clamp(dr.yaw + dx * 0.0065, -0.64, 0.64);
      dr.pitch = clamp(dr.pitch + dy * 0.004, -0.3, 0.3);
      dr.vyaw = lerp(dr.vyaw, dx * 0.0065 * 60, 0.5);
      dr.vpitch = lerp(dr.vpitch, dy * 0.004 * 60, 0.5);
    };
    const up = () => {
      dr.active = false;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }

  destroy() {
    gsap.ticker.remove(this.tick);
    this.disposers.forEach((d) => d());
    this.renderer.dispose();
    void this.canvas;
  }
}

export const stageRef: { current: Stage | null } = { current: null };
