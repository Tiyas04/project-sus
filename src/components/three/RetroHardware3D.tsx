"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import { Activity, RotateCcw } from "lucide-react";

type WaveMode = "pulse" | "sine" | "square";

const WAVE_LABELS: Record<WaveMode, string> = {
  pulse: "Ec-ho Pulse",
  sine: "Carrier Sine",
  square: "Clock Square",
};

function subscribeReducedMotion(callback: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export function RetroHardware3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const waveModeRef = useRef<WaveMode>("pulse");
  const resetRotationRef = useRef<() => void>(() => {});

  const [waveMode, setWaveMode] = useState<WaveMode>("pulse");
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  useEffect(() => {
    waveModeRef.current = waveMode;
  }, [waveMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      container.innerHTML =
        '<div style="display:flex;height:100%;align-items:center;justify-content:center;padding:1rem;text-align:center;"><img src="/images/gallery-oscilloscope.svg" alt="Retro ECE oscilloscope illustration" style="max-height:190px;border:1px solid #2A1B18;" /></div>';
      return;
    }

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0.3, 1.35, 5.1);
    camera.lookAt(0, 0.1, 0);

    const ambient = new THREE.AmbientLight(0xfff4e6, 1.25);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.8);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe66a2c, 1.15);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    const root = new THREE.Group();
    scene.add(root);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    const paperMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf2e2cf, roughness: 0.55, metalness: 0.08 }),
    );
    const inkMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x2a1b18, roughness: 0.5, metalness: 0.15 }),
    );
    const screenMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x18100e,
        roughness: 0.3,
        emissive: 0x24140f,
        emissiveIntensity: 0.6,
      }),
    );
    const redMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xb8322a,
        roughness: 0.35,
        emissive: 0x5c1410,
        emissiveIntensity: 0.35,
      }),
    );
    const orangeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe66a2c,
        roughness: 0.35,
        emissive: 0xe66a2c,
        emissiveIntensity: 0.45,
      }),
    );
    const goldMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe0a96d, roughness: 0.25, metalness: 0.8 }),
    );

    const scopeGroup = new THREE.Group();
    scopeGroup.position.set(-0.35, -0.05, 0);
    root.add(scopeGroup);

    const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.35, 1.65, 1.5)), paperMat);
    scopeGroup.add(body);

    const bezel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.42, 1.72, 0.12)), inkMat);
    bezel.position.z = 0.74;
    scopeGroup.add(bezel);

    const crt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.45, 1.18, 0.08)), screenMat);
    crt.position.set(-0.32, 0.04, 0.79);
    scopeGroup.add(crt);

    const knobGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 20));
    knobGeo.rotateX(Math.PI / 2);

    const knob1 = new THREE.Mesh(knobGeo, redMat);
    knob1.position.set(0.76, 0.42, 0.84);
    scopeGroup.add(knob1);

    const knob2 = new THREE.Mesh(knobGeo, orangeMat);
    knob2.position.set(0.76, -0.02, 0.84);
    scopeGroup.add(knob2);

    const powerLed = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.07, 16, 16)), orangeMat);
    powerLed.position.set(0.76, -0.45, 0.83);
    scopeGroup.add(powerLed);

    const wavePointsCount = 56;
    const wavePositions = new Float32Array(wavePointsCount * 3);
    const waveGeo = trackGeo(new THREE.BufferGeometry());
    waveGeo.setAttribute("position", new THREE.BufferAttribute(wavePositions, 3));
    const waveMat = trackMat(new THREE.LineBasicMaterial({ color: 0xe66a2c }));
    const waveLine = new THREE.Line(waveGeo, waveMat);
    waveLine.position.set(-0.32, 0.04, 0.845);
    scopeGroup.add(waveLine);

    const chipGroup = new THREE.Group();
    chipGroup.position.set(1.45, 0.52, 0.45);
    chipGroup.rotation.set(0.35, -0.45, 0.2);
    root.add(chipGroup);

    const chipBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.86, 0.22, 0.56)), inkMat);
    chipGroup.add(chipBody);

    const chipDot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16)), redMat);
    chipDot.position.set(-0.28, 0.12, -0.14);
    chipGroup.add(chipDot);

    const pinGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.18, 0.05));
    for (let i = -1.5; i <= 1.5; i += 1) {
      const pinTop = new THREE.Mesh(pinGeo, goldMat);
      pinTop.position.set(i * 0.2, -0.08, 0.31);
      chipGroup.add(pinTop);

      const pinBottom = new THREE.Mesh(pinGeo, goldMat);
      pinBottom.position.set(i * 0.2, -0.08, -0.31);
      chipGroup.add(pinBottom);
    }

    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.32, 0.065, 16, 32)),
      redMat,
    );
    ring.position.set(1.38, -0.62, 0.25);
    root.add(ring);

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = -0.22;
    let targetRotX = 0.1;

    resetRotationRef.current = () => {
      targetRotY = -0.22;
      targetRotX = 0.1;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      targetRotY += dx * 0.008;
      targetRotX = Math.max(-0.6, Math.min(0.6, targetRotX + dy * 0.006));
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 300;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const updateWave = (t: number) => {
      const posAttr = waveGeo.getAttribute("position") as THREE.BufferAttribute;
      const mode = waveModeRef.current;
      for (let i = 0; i < wavePointsCount; i++) {
        const u = i / (wavePointsCount - 1);
        const x = (u - 0.5) * 1.24;
        let y = 0;
        const phase = u * Math.PI * 4 - t * 3.4;

        if (mode === "sine") {
          y = Math.sin(phase) * 0.28;
        } else if (mode === "square") {
          y = Math.sin(phase) >= 0 ? 0.24 : -0.24;
        } else {
          const envelope = Math.exp(-Math.pow((u - ((t * 0.45) % 1)) * 6, 2));
          y = Math.sin(u * Math.PI * 10 - t * 5) * (0.1 + 0.34 * envelope);
        }
        posAttr.setXYZ(i, x, y, 0);
      }
      posAttr.needsUpdate = true;
    };

    const renderFrame = () => {
      const elapsed = reducedMotion ? 0 : clock.getElapsedTime();

      if (!reducedMotion) {
        if (!isDragging) {
          root.rotation.y += (targetRotY + Math.sin(elapsed * 0.5) * 0.14 - root.rotation.y) * 0.08;
        } else {
          root.rotation.y += (targetRotY - root.rotation.y) * 0.14;
        }
        root.rotation.x += (targetRotX - root.rotation.x) * 0.1;

        chipGroup.position.y = 0.52 + Math.sin(elapsed * 1.8) * 0.09;
        chipGroup.rotation.z = 0.2 + Math.sin(elapsed * 1.1) * 0.08;
        ring.rotation.x = elapsed * 0.9;
        ring.rotation.y = elapsed * 0.6;
      } else {
        root.rotation.y = targetRotY;
        root.rotation.x = targetRotX;
      }

      updateWave(elapsed);
      renderer.render(scene, camera);
      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", onResize);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [reducedMotion, waveMode]);

  const cycleMode = () => {
    setWaveMode((prev) => (prev === "pulse" ? "sine" : prev === "sine" ? "square" : "pulse"));
  };

  return (
    <div className="relative overflow-hidden border-2 border-ink bg-paper-deep/80 p-3 shadow-[4px_4px_0_#2A1B18]">
      <div className="flex items-center justify-between border-b border-rule pb-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink">
          <span className="inline-block h-2 w-2 bg-red" />
          3D Lab Bench · {WAVE_LABELS[waveMode]}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={cycleMode}
            className="inline-flex items-center gap-1 border border-ink bg-warm-white px-2 py-1 font-mono text-[11px] font-medium text-ink transition hover:bg-orange hover:text-warm-white"
            title="Switch oscilloscope waveform"
          >
            <Activity className="h-3 w-3" />
            Signal
          </button>
          <button
            type="button"
            onClick={() => resetRotationRef.current()}
            className="inline-flex items-center border border-rule bg-warm-white p-1 text-muted transition hover:border-ink hover:text-ink"
            aria-label="Reset 3D view"
            title="Reset 3D view"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div
        ref={mountRef}
        className="h-[270px] w-full cursor-grab active:cursor-grabbing sm:h-[300px]"
        aria-label="Interactive 3D retro oscilloscope and microchip diorama. Drag to rotate."
      />

      <div className="mt-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-muted">
        <span>Drag to rotate hardware</span>
        <span>{reducedMotion ? "Reduced motion" : "Interactive WebGL"}</span>
      </div>
    </div>
  );
}
