"use client";

import { useEffect, useRef, useState } from "react";
import s from "./landing.module.css";

/* A procedural 3D industrial pump (motor, coupling guard, stainless volute, flanges, base)
   with datasheet callouts pinned to it. It shows, without words, what QuoteRep checks. */

type Callout = { id: string; label: string; value: string; side: "left" | "right"; below?: boolean };
const CALLOUTS: Callout[] = [
  { id: "discharge", label: "Max pressure", value: "45 bar", side: "right" },
  { id: "volute", label: "Material", value: "316L stainless · food-certified", side: "right" },
  { id: "motor", label: "Max flow", value: "22 m³/h", side: "left" },
  { id: "base", label: "Source", value: "Datasheet KP-400-INOX, p.1", side: "right", below: true },
];

export default function PumpHero() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pts, setPts] = useState<Record<string, { x: number; y: number }>>({});
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const shown = narrow ? CALLOUTS.filter((c) => c.id === "discharge" || c.id === "volute") : CALLOUTS;

  useEffect(() => {
    let disposed = false;
    let raf = 0;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      const el = wrap.current, canvas = canvasRef.current;
      if (!el || !canvas || disposed) return;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      } catch {
        setFailed(true);
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
      camera.position.set(6.2, 3.4, 7.4);
      camera.lookAt(0, 0.55, 0);

      const key = new THREE.DirectionalLight(0xffffff, 1.6);
      key.position.set(4, 7, 5);
      scene.add(key, new THREE.AmbientLight(0xffffff, 0.35));

      // Materials
      const steel = new THREE.MeshStandardMaterial({ color: 0xd9dee4, metalness: 1, roughness: 0.22 });
      const darkSteel = new THREE.MeshStandardMaterial({ color: 0x3a4350, metalness: 0.8, roughness: 0.45 });
      const paint = new THREE.MeshStandardMaterial({ color: 0x1d3a63, metalness: 0.35, roughness: 0.42 });
      const orange = new THREE.MeshStandardMaterial({ color: 0xf2600c, metalness: 0.2, roughness: 0.4 });
      const black = new THREE.MeshStandardMaterial({ color: 0x15191f, metalness: 0.4, roughness: 0.6 });

      const pump = new THREE.Group();
      scene.add(pump);
      const add = (g: import("three").BufferGeometry, m: import("three").Material, p: [number, number, number], r: [number, number, number] = [0, 0, 0]) => {
        const mesh = new THREE.Mesh(g, m);
        mesh.position.set(...p);
        mesh.rotation.set(...r);
        pump.add(mesh);
        return mesh;
      };
      const ZX: [number, number, number] = [0, 0, Math.PI / 2]; // cylinder along x

      // Base plate + rails
      add(new THREE.BoxGeometry(4.4, 0.14, 1.5), darkSteel, [0, 0, 0]);
      add(new THREE.BoxGeometry(4.4, 0.08, 0.12), steel, [0, 0.11, 0.62]);
      add(new THREE.BoxGeometry(4.4, 0.08, 0.12), steel, [0, 0.11, -0.62]);

      // Motor (x from -2.0 to -0.2)
      const MX = -1.1, MY = 0.78;
      add(new THREE.CylinderGeometry(0.56, 0.56, 1.7, 48), paint, [MX, MY, 0], ZX);
      for (let i = 0; i < 13; i++) add(new THREE.CylinderGeometry(0.6, 0.6, 0.035, 48), paint, [MX - 0.78 + i * 0.13, MY, 0], ZX);
      add(new THREE.CylinderGeometry(0.5, 0.56, 0.32, 48), darkSteel, [MX - 1.0, MY, 0], ZX); // fan cover
      add(new THREE.CylinderGeometry(0.58, 0.58, 0.1, 48), paint, [MX + 0.9, MY, 0], ZX); // end shield
      add(new THREE.BoxGeometry(0.42, 0.26, 0.4), paint, [MX + 0.15, MY + 0.66, 0]); // terminal box
      add(new THREE.BoxGeometry(0.46, 0.04, 0.44), darkSteel, [MX + 0.15, MY + 0.8, 0]);
      add(new THREE.BoxGeometry(0.22, 0.6, 0.9), paint, [MX - 0.5, 0.36, 0]); // feet
      add(new THREE.BoxGeometry(0.22, 0.6, 0.9), paint, [MX + 0.55, 0.36, 0]);

      // Coupling guard (orange)
      const guard = new THREE.CylinderGeometry(0.34, 0.34, 0.62, 32, 1, true, 0, Math.PI);
      add(guard, orange, [0.12, MY, 0], [Math.PI / 2, 0, Math.PI / 2]);
      add(new THREE.CylinderGeometry(0.12, 0.12, 0.7, 24), steel, [0.12, MY, 0], ZX); // shaft

      // Pump: bearing bracket + stainless volute
      add(new THREE.CylinderGeometry(0.3, 0.42, 0.5, 40), steel, [0.66, MY, 0], ZX);
      const volute = add(new THREE.CylinderGeometry(0.78, 0.78, 0.62, 64), steel, [1.32, MY, 0], ZX);
      add(new THREE.TorusGeometry(0.66, 0.16, 24, 64), steel, [1.32, MY, 0], [0, Math.PI / 2, 0]);
      add(new THREE.BoxGeometry(0.5, 0.36, 0.9), steel, [1.32, 0.2, 0]); // pedestal
      // Suction nozzle (front, along +x) with flange
      add(new THREE.CylinderGeometry(0.28, 0.32, 0.6, 40), steel, [1.92, MY, 0], ZX);
      add(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 40), steel, [2.24, MY, 0], ZX);
      add(new THREE.CylinderGeometry(0.3, 0.3, 0.09, 40), black, [2.25, MY, 0], ZX);
      // Discharge nozzle (up) with flange
      const dis = add(new THREE.CylinderGeometry(0.22, 0.26, 0.7, 40), steel, [1.32, MY + 1.0, 0.28]);
      add(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 40), steel, [1.32, MY + 1.38, 0.28]);
      add(new THREE.CylinderGeometry(0.22, 0.22, 0.09, 40), black, [1.32, MY + 1.39, 0.28]);
      // Flange bolts
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        add(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8), darkSteel, [2.24, MY + Math.sin(a) * 0.38, Math.cos(a) * 0.38], ZX);
        add(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8), darkSteel, [1.32 + Math.cos(a) * 0.31, MY + 1.38, 0.28 + Math.sin(a) * 0.31]);
      }
      pump.position.set(-0.1, 0, 0);

      // Soft contact shadow
      const sh = document.createElement("canvas");
      sh.width = sh.height = 128;
      const g = sh.getContext("2d")!;
      const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
      grad.addColorStop(0, "rgba(14,26,43,0.35)");
      grad.addColorStop(1, "rgba(14,26,43,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = -0.075;
      scene.add(shadow);

      // Anchors for callouts (local positions on the pump)
      const anchors: Record<string, import("three").Vector3> = {
        discharge: new THREE.Vector3(1.32, MY + 1.42, 0.28),
        volute: new THREE.Vector3(1.4, MY + 0.2, 0.62),
        motor: new THREE.Vector3(MX - 0.3, MY + 0.5, 0.4),
        base: new THREE.Vector3(1.9, 0.07, 0.75),
      };
      void volute; void dis;

      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.fov = w < 520 ? 31 : 30;
        camera.position.set(w < 520 ? 5.6 : 6.2, w < 520 ? 3.0 : 3.4, w < 520 ? 6.6 : 7.4);
        camera.lookAt(0, 0.6, 0);
        setNarrow(w < 520);
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let visible = true;
      const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
      io.observe(el);

      const v = new THREE.Vector3();
      const t0 = performance.now();
      let lastPts = 0;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (!visible) return;
        const t = reduced ? 1.2 : (now - t0) / 1000;
        pump.rotation.y = -0.35 + Math.sin(t * 0.35) * 0.32;
        pump.position.y = reduced ? 0 : Math.sin(t * 1.1) * 0.03;
        renderer.render(scene, camera);
        if (now - lastPts > 50) {
          lastPts = now;
          const w = el.clientWidth, h = el.clientHeight;
          const next: Record<string, { x: number; y: number }> = {};
          for (const [k, a] of Object.entries(anchors)) {
            v.copy(a).applyMatrix4(pump.matrixWorld).project(camera);
            next[k] = { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h };
          }
          setPts(next);
        }
      };
      raf = requestAnimationFrame(frame);
      setReady(true);

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        pmrem.dispose();
        renderer.dispose();
      };
    })().catch(() => setFailed(true));

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <div className={s.pumpWrap} ref={wrap} aria-label="3D model of an industrial pump with its datasheet specs: max pressure 45 bar, max flow 22 m³/h, 316L stainless, food-certified" role="img">
      <canvas ref={canvasRef} className={`${s.pumpCanvas} ${ready ? s.on : ""}`} />
      {!failed && (
        <svg className={s.leaders} aria-hidden="true">
          {shown.map((c) => {
            const p = pts[c.id];
            if (!p) return null;
            const lx = c.side === "right" ? p.x + 70 : p.x - 70;
            const ly = c.below ? p.y + 34 : p.y - 34;
            return (
              <g key={c.id}>
                <circle cx={p.x} cy={p.y} r="4.5" className={s.leaderDot} />
                <line x1={p.x} y1={p.y} x2={lx} y2={ly} className={s.leaderLine} />
              </g>
            );
          })}
        </svg>
      )}
      {shown.map((c, i) => {
        const p = pts[c.id];
        if (!p) return null;
        const style = c.side === "right"
          ? { left: Math.min(p.x + 74, (wrap.current?.clientWidth ?? 9999) - (c.id === "volute" || c.id === "base" ? 250 : 130)), top: c.below ? p.y + 14 : p.y - 58, animationDelay: `${0.6 + i * 0.25}s` }
          : { right: `calc(100% - ${p.x - 74}px)`, top: c.below ? p.y + 14 : p.y - 58, animationDelay: `${0.6 + i * 0.25}s` };
        return (
          <div key={c.id} className={`${s.callout} ${c.side === "left" ? s.calloutLeft : ""}`} style={style}>
            <span>{c.label}</span>
            <b>{c.value}</b>
          </div>
        );
      })}
    </div>
  );
}
