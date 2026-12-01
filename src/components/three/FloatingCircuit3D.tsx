"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface FloatingCircuit3DProps {
  label?: string;
}

export function FloatingCircuit3D({ label = "ECE · 3D SIGNAL NODE" }: FloatingCircuit3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      container.innerHTML =
        '<div style="display:flex;height:100%;width:100%;align-items:center;justify-content:center;background:#F2E2CF;color:#B8322A;font-family:monospace;font-size:12px;">3D Node</div>';
      return;
    }

    const size = 148;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(size, size);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(0, 0.35, 3.6);

    scene.add(new THREE.AmbientLight(0xfff4e6, 1.3));
    const dir = new THREE.DirectionalLight(0xfff4e6, 1.8);
    dir.position.set(3, 4, 3);
    scene.add(dir);

    const group = new THREE.Group();
    scene.add(group);

    const coreGeo = new THREE.OctahedronGeometry(0.68, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xb8322a,
      roughness: 0.35,
      metalness: 0.25,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    const ringGeo = new THREE.TorusGeometry(1.02, 0.06, 12, 36);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xe66a2c,
      roughness: 0.3,
      metalness: 0.5,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 3;
    group.add(ring);

    const wireGeo = new THREE.IcosahedronGeometry(0.88, 0);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x2a1b18,
      wireframe: true,
    });
    const wire = new THREE.Mesh(wireGeo, wireMat);
    group.add(wire);

    let raf = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = reducedMotion ? 0 : clock.getElapsedTime();
      group.rotation.y = t * 0.7;
      ring.rotation.z = t * 0.9;
      wire.rotation.x = -t * 0.4;
      renderer.render(scene, camera);
      if (!reducedMotion) {
        raf = requestAnimationFrame(animate);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      coreGeo.dispose();
      coreMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="inline-flex flex-col items-center gap-1.5 border border-ink bg-warm-white/90 px-3 py-2.5 shadow-[3px_3px_0_#2A1B18]">
      <div ref={mountRef} className="h-[148px] w-[148px]" aria-hidden="true" />
      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
        {label}
      </span>
    </div>
  );
}
