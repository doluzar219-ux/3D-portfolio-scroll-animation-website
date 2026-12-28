import * as THREE from "three";

const ACCENT = 0xff3b30;

type FadeMat = THREE.Material & { opacity: number };

/**
 * Procedural frame-by-frame camera showcase of the featured project.
 * The scroll position maps to a camera path (quantised to FRAMES steps) around
 * an exploded stack of UI layers. Rendered by the Stage after the portrait.
 */
export class Showcase {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(32, 1, 0.1, 300);
  static FRAMES = 144;

  private group = new THREE.Group();
  private fade: { mat: FadeMat; base: number }[] = [];
  private posCurve: THREE.CatmullRomCurve3;
  private tgtCurve: THREE.CatmullRomCurve3;
  private ring: THREE.Mesh;
  private dust: THREE.Points;
  private card: THREE.Group;
  private chip: THREE.Mesh;
  opacity = 0;
  frame = 0;

  constructor(mainImg: HTMLImageElement, detailImg: HTMLImageElement) {
    const tex = (img: HTMLImageElement) => {
      const t = new THREE.Texture(img);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      t.needsUpdate = true;
      return t;
    };
    const reg = <T extends FadeMat>(m: T, base = 1): T => {
      m.transparent = true;
      this.fade.push({ mat: m, base });
      return m;
    };

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(6, 10, 14);
    this.scene.add(key);
    const red = new THREE.PointLight(ACCENT, 1300, 80, 2);
    red.position.set(-12, 7, 11);
    this.scene.add(red);
    const red2 = new THREE.PointLight(ACCENT, 700, 60, 2);
    red2.position.set(12, -6, 8);
    this.scene.add(red2);

    // slab
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(16.8, 10.6, 0.34),
      reg(new THREE.MeshStandardMaterial({ color: 0x141414, metalness: 0.5, roughness: 0.4 })),
    );
    this.group.add(slab);
    const slabEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(slab.geometry),
      reg(new THREE.LineBasicMaterial({ color: ACCENT }), 0.85),
    );
    this.group.add(slabEdges);

    // screen
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 10),
      reg(new THREE.MeshBasicMaterial({ map: tex(mainImg), toneMapped: false })),
    );
    screen.position.z = 0.19;
    this.group.add(screen);

    // floating detail card
    this.card = new THREE.Group();
    const cardPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(6.4, 4),
      reg(new THREE.MeshBasicMaterial({ map: tex(detailImg), toneMapped: false })),
    );
    const cardBack = new THREE.Mesh(
      new THREE.BoxGeometry(6.7, 4.3, 0.2),
      reg(new THREE.MeshStandardMaterial({ color: 0x0a0a0a, metalness: 0.6, roughness: 0.35 })),
    );
    cardBack.position.z = -0.12;
    const cardEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(cardBack.geometry),
      reg(new THREE.LineBasicMaterial({ color: 0xf4f4f2 }), 0.9),
    );
    cardEdges.position.z = -0.12;
    this.card.add(cardBack, cardPlane, cardEdges);
    this.card.position.set(-5.4, -2.6, 2.4);
    this.card.rotation.y = 0.22;
    this.group.add(this.card);

    // outline frame floating on top
    const outline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(17.6, 11.4)),
      reg(new THREE.LineBasicMaterial({ color: ACCENT }), 0.9),
    );
    outline.position.z = 4.4;
    this.group.add(outline);
    const outline2 = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(10, 6.2)),
      reg(new THREE.LineBasicMaterial({ color: 0xf4f4f2 }), 0.55),
    );
    outline2.position.set(3.2, 1.4, 2.6);
    this.group.add(outline2);

    // chip
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const g = c.getContext("2d")!;
    g.fillStyle = "#ff3b30";
    g.fillRect(0, 0, 512, 128);
    g.fillStyle = "#0a0a0a";
    g.font = "600 46px 'JetBrains Mono', monospace";
    g.textBaseline = "middle";
    g.fillText("SHIPPED 2026", 34, 66);
    const ct = new THREE.CanvasTexture(c);
    ct.colorSpace = THREE.SRGBColorSpace;
    this.chip = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 0.9),
      reg(new THREE.MeshBasicMaterial({ map: ct, toneMapped: false })),
    );
    this.chip.position.set(5.2, 3.7, 3.4);
    this.group.add(this.chip);

    this.scene.add(this.group);

    // orbit ring
    this.ring = new THREE.Mesh(
      new THREE.TorusGeometry(13, 0.025, 8, 160),
      reg(new THREE.MeshBasicMaterial({ color: ACCENT }), 0.7),
    );
    this.ring.rotation.x = Math.PI / 2.4;
    this.scene.add(this.ring);

    // floor
    const grid = new THREE.GridHelper(80, 64, ACCENT, ACCENT);
    grid.position.y = -7.2;
    const gm = grid.material as THREE.LineBasicMaterial;
    gm.transparent = true;
    this.fade.push({ mat: gm, base: 0.22 });
    this.scene.add(grid);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(26, 64),
      reg(
        new THREE.MeshBasicMaterial({
          map: this.radialTexture(),
          color: 0xffffff,
          depthWrite: false,
        }),
        0.9,
      ),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -7.25;
    this.scene.add(floor);

    // dust
    const N = 260;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 50;
      pos[i * 3 + 1] = (Math.random() - 0.3) * 24;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(
      dg,
      reg(new THREE.PointsMaterial({ color: 0xf4f4f2, size: 0.09, sizeAttenuation: true, depthWrite: false }), 0.7),
    );
    this.scene.add(this.dust);

    // camera path
    const P = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    this.posCurve = new THREE.CatmullRomCurve3(
      [P(0, 0.6, 27), P(-14, 3, 19), P(-8.5, 1.6, 12.5), P(6, 5, 15), P(0.6, 17, 7), P(12, -1, 12), P(0, 0.6, 24)],
      false,
      "centripetal",
    );
    this.tgtCurve = new THREE.CatmullRomCurve3(
      [P(0, 0, 0), P(0, 0, 0.5), P(-3.6, -0.6, 1.4), P(2, 1, 0.5), P(0, 0, 0.5), P(3, 0, 1.5), P(0, 0, 0)],
      false,
      "centripetal",
    );
    this.setProgress(0);
    this.setOpacity(0);
  }

  private radialTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, "rgba(255,59,48,0.55)");
    grad.addColorStop(0.45, "rgba(255,59,48,0.16)");
    grad.addColorStop(1, "rgba(255,59,48,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  resize(w: number, h: number) {
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 1 ? 62 : aspect < 1.4 ? 42 : 32;
    this.camera.updateProjectionMatrix();
  }

  setOpacity(o: number) {
    this.opacity = o;
    for (const f of this.fade) f.mat.opacity = f.base * o;
    const s = 0.9 + 0.1 * o;
    this.group.scale.setScalar(s);
  }

  /** p in 0..1, snapped to whole frames */
  setProgress(p: number) {
    const F = Showcase.FRAMES;
    this.frame = Math.min(F - 1, Math.max(0, Math.round(p * (F - 1))));
    const q = this.frame / (F - 1);
    this.posCurve.getPoint(q, this.camera.position);
    const tgt = this.tgtCurve.getPoint(q);
    this.camera.lookAt(tgt);
    this.group.rotation.y = Math.sin(q * Math.PI * 2) * 0.05;
    this.card.position.z = 2.4 + Math.sin(q * Math.PI) * 1.4;
    this.chip.position.y = 3.7 + Math.sin(q * Math.PI * 3) * 0.25;
    this.ring.rotation.z = q * Math.PI * 1.5;
    this.dust.rotation.y = q * 0.9;
  }

  render(renderer: THREE.WebGLRenderer) {
    renderer.clearDepth();
    renderer.render(this.scene, this.camera);
  }
}
