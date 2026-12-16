// The 3D museum on the map page: two floors of open rooms with the selected works standing in them.
// Plain three.js, no React. components/Museum3D.tsx owns the state and calls the setters here.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { Floor, Zone } from "./galleries";

export type MuseumWork = { id: number; title: string; zone: string; img: string; ratio: number; tint: string };
export type MuseumLabel = { el: HTMLElement; zone: string };
export type FloorView = Floor | 0; // 0 = both floors

type Art = {
  id: number; zone: string; floor: Floor; holder: THREE.Group; mat: THREE.MeshBasicMaterial; frame: THREE.MeshBasicMaterial;
  pool: THREE.MeshBasicMaterial; hit: THREE.Mesh; shown: number; loaded: boolean;
};
type Room = { zone: Zone; group: THREE.Group; mats: THREE.MeshStandardMaterial[]; center: THREE.Vector3; w: number; d: number; delay: number };

const U = 20; // map units per world unit
const GAP = 15; // distance between floors when both are shown
const WALL = 0.75;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// three.js only reads the old comma form of hsl(), so turn "hsl(140 8% 24%)" into "hsl(140, 8%, 24%)".
const color = (css: string) => new THREE.Color(css.replace(/^hsl\(\s*([\d.]+)(?:deg)?\s+([\d.]+%)\s+([\d.]+%)\s*\)$/, "hsl($1, $2, $3)"));

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.4, "rgba(255,255,255,0.35)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// Works without a picture get a plain card with their name on it.
function nameCard(title: string, tint: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 384;
  const g = c.getContext("2d")!;
  g.fillStyle = `#${color(tint).multiplyScalar(1.6).getHexString()}`;
  g.fillRect(0, 0, 384, 384);
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  const size = title.length > 6 ? 54 : 66;
  g.font = `700 ${size}px "Noto Serif SC", "Songti SC", serif`;
  const per = Math.floor(330 / size);
  const lines = title.match(new RegExp(`.{1,${per}}`, "gu")) ?? [];
  lines.forEach((l, i) => g.fillText(l, 192, 192 + (i - (lines.length - 1) / 2) * size * 1.35));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class Museum {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 1, 400);
  private controls: OrbitControls;
  private floors: Record<Floor, THREE.Group> = { 1: new THREE.Group(), 2: new THREE.Group() };
  private rooms: Room[] = [];
  private arts: Art[] = [];
  private floorView: FloorView = 0;
  private selected: string | null = null;
  private visited = new Set<number>();
  private route = new THREE.Group();
  private routeCurve: THREE.CatmullRomCurve3 | null = null;
  private routeIds: number[] = [];
  private routeOn = false;
  private sparks: THREE.Mesh[] = [];
  private fly: { t: number; fromPos: THREE.Vector3; toPos: THREE.Vector3; fromTarget: THREE.Vector3; toTarget: THREE.Vector3 } | null = null;
  private raf = 0;
  private last = 0;
  private age = 0;
  private touched = false;
  private size = { w: 1, h: 1 };
  private resize: ResizeObserver;
  private down: { x: number; y: number; t: number } | null = null;
  private glow = glowTexture();
  private calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  constructor(
    private canvas: HTMLCanvasElement,
    zones: Zone[],
    works: MuseumWork[],
    routeIds: number[],
    private labels: MuseumLabel[],
    private onPick: (p: { zone: string; work?: number } | null) => void,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x3a4a5a, 1.25));
    const sun = new THREE.DirectionalLight(0xfff1d8, 2.4);
    sun.position.set(-14, 26, 12);
    this.scene.add(sun, this.floors[1], this.floors[2], this.route);
    this.floors[1].position.y = -GAP / 2;
    this.floors[2].position.y = GAP / 2;

    zones.forEach((z, i) => this.addRoom(z, works.filter((w) => w.zone === z.id), i));
    this.routeIds = routeIds;

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enablePan = false;
    this.controls.enableDamping = true;
    this.controls.minPolarAngle = 0.2;
    this.controls.maxPolarAngle = 1.3;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 130;
    this.controls.autoRotateSpeed = 0.5;
    this.controls.addEventListener("start", this.onTouch);
    canvas.addEventListener("pointerdown", this.onDown);
    canvas.addEventListener("pointerup", this.onUp);

    this.resize = new ResizeObserver(() => this.measure());
    this.resize.observe(canvas.parentElement!);
    this.measure();
    const v = this.viewFor();
    this.controls.target.copy(v.target);
    this.camera.position.copy(v.pos);
    if (!this.calm) this.camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.9);
    this.flyTo();
    this.raf = requestAnimationFrame(this.tick);
  }

  // ---------- building ----------
  private addRoom(z: Zone, works: MuseumWork[], index: number) {
    const [x, y, w, h] = z.rect;
    const W = w / U - 0.12;
    const D = h / U - 0.12;
    const group = new THREE.Group();
    group.position.set((x + w / 2 - 210) / U, 0, (y + h / 2 - 150) / U);
    const base = color(works[0]?.tint ?? "hsl(205 12% 24%)");
    const hsl = { h: 0, s: 0, l: 0 };
    base.getHSL(hsl);
    const floorMat = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(hsl.h, works.length ? Math.min(0.62, hsl.s * 1.3) : 0.14, works.length ? 0.19 : 0.12), roughness: 0.85, transparent: true });
    const wallMat = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(hsl.h, works.length ? Math.min(0.55, hsl.s * 1.1) : 0.12, works.length ? 0.36 : 0.19), roughness: 0.9, transparent: true });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(W, 0.18, D), floorMat);
    slab.userData.zone = z.id;
    group.add(slab);
    const wall = (ww: number, dd: number, px: number, pz: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(ww, WALL, dd), wallMat);
      m.position.set(px, WALL / 2 + 0.09, pz);
      m.userData.zone = z.id;
      group.add(m);
    };
    wall(W, 0.09, 0, -D / 2 + 0.045);
    wall(W, 0.09, 0, D / 2 - 0.045);
    wall(0.09, D - 0.18, -W / 2 + 0.045, 0);
    wall(0.09, D - 0.18, W / 2 - 0.045, 0);
    this.floors[z.floor].add(group);
    const room: Room = { zone: z, group, mats: [floorMat, wallMat], center: group.position, w: W, d: D, delay: 0.15 + index * 0.035 };
    this.rooms.push(room);
    this.hang(room, works);
  }

  // Stand the works in a grid that uses the room as fully as possible.
  private hang(room: Room, works: MuseumWork[]) {
    const n = works.length;
    if (!n) return;
    let cols = 1, cell = 0;
    for (let c = 1; c <= n; c++) {
      const s = Math.min(room.w / c, room.d / Math.ceil(n / c));
      if (s > cell) { cell = s; cols = c; }
    }
    const rows = Math.ceil(n / cols);
    const side = Math.min(3.3, cell * 0.95);
    const loader = new THREE.TextureLoader();
    works.forEach((w, i) => {
      const r = Math.floor(i / cols);
      const inRow = r === rows - 1 ? n - cols * (rows - 1) : cols;
      const holder = new THREE.Group();
      holder.position.set(((i % cols) - (inRow - 1) / 2) * (room.w / cols), 0.09, (r - (rows - 1) / 2) * (room.d / rows));
      const aw = w.ratio >= 1 ? side : side * w.ratio;
      const ah = w.ratio >= 1 ? side / w.ratio : side;
      const pole = 0.3;
      const mat = new THREE.MeshBasicMaterial({ map: w.img ? null : nameCard(w.title, w.tint), transparent: true, side: THREE.DoubleSide });
      const frame = new THREE.MeshBasicMaterial({ color: 0xf4f1ea, transparent: true });
      const back = new THREE.Mesh(new THREE.BoxGeometry(aw + 0.1, ah + 0.1, 0.06), frame);
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(aw, ah), mat);
      back.position.y = pic.position.y = pole + ah / 2;
      pic.position.z = 0.035;
      back.userData = { zone: w.zone, work: w.id };
      const turn = new THREE.Group(); // faces the camera
      turn.add(back, pic);
      turn.name = "turn";
      const pool = new THREE.MeshBasicMaterial({ map: this.glow, color: 0xffe3b0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
      const light = new THREE.Mesh(new THREE.PlaneGeometry(side * 1.7, side * 1.7), pool);
      light.rotation.x = -Math.PI / 2;
      light.position.y = 0.02;
      holder.add(light, turn);
      holder.scale.setScalar(0.001);
      room.group.add(holder);
      const art: Art = { id: w.id, zone: w.zone, floor: room.zone.floor, holder, mat, frame, pool, hit: back, shown: 0, loaded: !w.img };
      this.arts.push(art);
      if (w.img) {
        // through the image optimizer: small, and same-origin so WebGL may use it
        loader.load(`/_next/image?url=${encodeURIComponent(w.img)}&w=384&q=75`, (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = 4;
          mat.map = t;
          mat.needsUpdate = true;
          art.loaded = true;
        }, undefined, () => {
          mat.color.copy(color(w.tint)).multiplyScalar(2.2);
          art.loaded = true;
        });
      }
    });
  }

  private buildRoute() {
    const pts: THREE.Vector3[] = [];
    const p = new THREE.Vector3();
    for (const id of this.routeIds) {
      const a = this.arts.find((k) => k.id === id);
      if (!a) continue;
      if (this.floorView && a.floor !== this.floorView) continue;
      const room = this.rooms.find((r) => r.zone.id === a.zone)!;
      p.copy(a.holder.position).add(room.group.position);
      p.y = this.floorY(a.floor) + WALL + 0.35;
      pts.push(p.clone());
    }
    this.clearRoute();
    if (pts.length < 2) return;
    this.routeCurve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.2);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(this.routeCurve, pts.length * 16, 0.07, 6),
      new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0.85 }),
    );
    this.route.add(tube);
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      this.sparks.push(s);
      this.route.add(s);
    }
  }

  private clearRoute() {
    this.route.traverse((o) => {
      if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); }
    });
    this.route.clear();
    this.sparks = [];
    this.routeCurve = null;
  }

  // ---------- state ----------
  setFloor(f: FloorView) {
    if (f === this.floorView) return;
    this.floorView = f;
    if (this.routeOn) this.buildRoute();
    this.flyTo();
  }
  setSelected(zone: string | null) {
    if (zone === this.selected) return;
    this.selected = zone;
    this.flyTo();
  }
  setRoute(on: boolean) {
    if (on === this.routeOn) return;
    this.routeOn = on;
    if (on) this.buildRoute();
    else this.clearRoute();
  }
  setVisited(ids: number[]) {
    this.visited = new Set(ids);
  }

  // ---------- camera ----------
  private floorY(f: Floor) {
    if (this.floorView === 0) return f === 1 ? -GAP / 2 : GAP / 2;
    if (this.floorView === f) return 0;
    return f === 1 ? -34 : 34; // the other floor slides out of sight
  }

  private viewFor() {
    const room = this.rooms.find((r) => r.zone.id === this.selected);
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    const aspect = this.size.w / this.size.h;
    const usable = 0.62; // share of the height left free by the controls and the card
    const fit = (halfW: number, halfH: number) => Math.max(halfW / (tan * aspect), halfH / (tan * usable));
    const target = new THREE.Vector3();
    let az: number, polar: number, dist: number;
    if (room) {
      target.copy(room.center);
      target.y = this.floorY(room.zone.floor) + 0.9;
      az = 0.35; polar = 0.95;
      dist = fit(Math.hypot(room.w, room.d) / 2 + 0.5, Math.max(room.w, room.d) / 2 + 1.2);
    } else {
      az = -0.42;
      polar = this.floorView ? 0.6 : 0.95;
      dist = this.floorView ? fit(11.9, 8.5) : fit(12.4, 14);
    }
    const dir = new THREE.Vector3().setFromSphericalCoords(1, polar, az);
    return { target, pos: target.clone().addScaledVector(dir, dist) };
  }

  private flyTo() {
    const v = this.viewFor();
    this.fly = { t: 0, fromPos: this.camera.position.clone(), toPos: v.pos, fromTarget: this.controls.target.clone(), toTarget: v.target };
    if (this.calm) this.fly.t = 1;
  }

  private measure() {
    const b = this.canvas.parentElement!.getBoundingClientRect();
    if (!b.width || !b.height) return;
    this.size = { w: b.width, h: b.height };
    this.renderer.setSize(b.width, b.height, false);
    this.camera.aspect = b.width / b.height;
    this.camera.setViewOffset(b.width, b.height, 0, b.height * 0.055, b.width, b.height); // centre the model above the card
    this.camera.updateProjectionMatrix();
  }

  // ---------- input ----------
  private onTouch = () => {
    this.touched = true;
    this.fly = null;
  };
  private onDown = (e: PointerEvent) => {
    this.down = e.isPrimary ? { x: e.clientX, y: e.clientY, t: performance.now() } : null;
  };
  private onUp = (e: PointerEvent) => {
    const d = this.down;
    this.down = null;
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 || performance.now() - d.t > 500) return;
    const b = this.canvas.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), this.camera);
    const hit = ray.intersectObjects([this.floors[1], this.floors[2]], true).find((h) => h.object.userData.zone && h.object.parent?.visible);
    this.onPick(hit ? (hit.object.userData as { zone: string; work?: number }) : null);
  };

  // ---------- frame ----------
  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    const gap = this.last ? (now - this.last) / 1000 : 0.016;
    const dt = Math.min(0.1, gap);
    this.last = now;
    this.age += Math.min(0.25, gap); // slow phones drop frames, not time
    const k = this.calm ? 1 : 1 - Math.exp(-dt * 6);

    for (const f of [1, 2] as Floor[]) {
      const g = this.floors[f];
      g.position.y += (this.floorY(f) - g.position.y) * k;
      g.visible = Math.abs(g.position.y) < 30;
    }

    for (const r of this.rooms) {
      const grow = this.calm ? 1 : ease(Math.max(0, Math.min(1, (this.age - r.delay) / 0.7)));
      r.group.scale.y = Math.max(0.001, grow);
      r.group.position.y = (1 - grow) * -3;
      const dim = this.selected && this.selected !== r.zone.id ? 0.16 : 1;
      for (const m of r.mats) {
        m.opacity += (dim - m.opacity) * k;
        m.depthWrite = m.opacity > 0.9;
      }
    }

    const cam = this.camera.position;
    for (const a of this.arts) {
      const ready = a.loaded && this.age > 0.9;
      a.shown += ((ready ? 1 : 0) - a.shown) * k;
      const here = this.selected === a.zone;
      const away = this.selected && !here;
      const seen = this.visited.has(a.id);
      a.holder.scale.setScalar(Math.max(0.001, a.shown));
      const wp = a.holder.getWorldPosition(new THREE.Vector3());
      a.holder.getObjectByName("turn")!.rotation.y = Math.atan2(cam.x - wp.x, cam.z - wp.z);
      const op = away ? 0.1 : 1;
      a.mat.opacity += (op - a.mat.opacity) * k;
      a.frame.opacity = a.mat.opacity;
      a.mat.depthWrite = a.frame.depthWrite = a.mat.opacity > 0.9;
      a.frame.color.set(seen ? 0xffd84a : 0xf4f1ea); // works already seen get a gold frame
      const want = away ? 0 : seen ? 0.95 : here ? 0.6 : 0.38;
      a.pool.opacity += (want - a.pool.opacity) * k;
    }

    if (this.fly) {
      const f = this.fly;
      f.t = Math.min(1, f.t + dt / 1.25);
      const e = inOut(f.t);
      this.camera.position.lerpVectors(f.fromPos, f.toPos, e);
      this.controls.target.lerpVectors(f.fromTarget, f.toTarget, e);
      if (f.t >= 1) this.fly = null;
      this.camera.lookAt(this.controls.target);
    } else {
      this.controls.autoRotate = !this.touched && !this.calm && !this.selected;
      this.controls.update(dt);
    }

    if (this.routeCurve) {
      this.sparks.forEach((s, i) => s.position.copy(this.routeCurve!.getPointAt((this.age * 0.035 + i / this.sparks.length) % 1)));
    }

    this.placeLabels();
    this.renderer.render(this.scene, this.camera);
  };

  // Room names are real HTML, so they stay sharp. Nearer names win when two would overlap.
  private placeLabels() {
    const v = new THREE.Vector3();
    const taken: { x: number; y: number; w: number }[] = [];
    const items = this.labels.map((l) => {
      const r = this.rooms.find((k) => k.zone.id === l.zone);
      if (!r) return { l, show: false, x: 0, y: 0, z: 1 };
      v.copy(r.center);
      v.y = this.floors[r.zone.floor].position.y + 0.3;
      v.z += r.d / 2;
      v.project(this.camera);
      const show = this.floorView === r.zone.floor && !this.selected && !this.fly;
      return { l, show, x: ((v.x + 1) / 2) * this.size.w, y: ((1 - v.y) / 2) * this.size.h, z: v.z };
    });
    items.sort((a, b) => a.z - b.z);
    for (const i of items) {
      const w = i.l.el.offsetWidth;
      const clash = taken.some((t) => Math.abs(t.x - i.x) < (t.w + w) / 2 + 2 && Math.abs(t.y - i.y) < 25);
      const on = i.show && !clash;
      if (on) taken.push({ x: i.x, y: i.y, w });
      i.l.el.style.opacity = on ? "1" : "0";
      i.l.el.style.pointerEvents = on ? "auto" : "none";
      const x = Math.max(w / 2 + 6, Math.min(this.size.w - w / 2 - 6, i.x));
      i.l.el.style.transform = `translate(${x}px, ${i.y}px) translate(-50%, -50%)`;
    }
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.resize.disconnect();
    this.controls.dispose();
    this.canvas.removeEventListener("pointerdown", this.onDown);
    this.canvas.removeEventListener("pointerup", this.onUp);
    this.clearRoute();
    this.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      const m = o.material as THREE.MeshBasicMaterial;
      if (m.map && m.map !== this.glow) m.map.dispose();
      m.dispose();
    });
    this.glow.dispose();
    this.renderer.dispose();
  }
}
