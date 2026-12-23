"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export default function ModelPreview({ vertices }: { vertices: Float32Array }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reset = useRef<() => void>(() => {});
  const warning = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true }); }
    catch {
      if (warning.current) warning.current.hidden = false;
      el.hidden = true;
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x041427);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    geometry.center();
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    const radius = geometry.boundingSphere!.radius;
    const material = new THREE.MeshStandardMaterial({ color: 0x37c6ec, roughness: 0.6, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.setScalar(1/radius);
    mesh.rotation.x = -Math.PI / 2;
    scene.add(mesh);
    const light = new THREE.DirectionalLight(0xffffff, 2.5);
    light.position.set(3, 5, 4);
    const rim = new THREE.DirectionalLight(0xffcf78, 2);
    rim.position.set(-4, 2, -3);
    scene.add(light, rim, new THREE.HemisphereLight(0xffffff, 0x688bb4, 1.15));
    const camera = new THREE.PerspectiveCamera(42, 1, 0.01, 50);
    camera.position.set(1.9, 1.65, 2.15);
    const controls = new OrbitControls(camera, el);
    controls.minDistance = 1.1;
    controls.maxDistance = 10;
    controls.enablePan = false;
    controls.saveState();
    const draw = () => renderer.render(scene, camera);
    controls.addEventListener("change", draw);
    reset.current = () => controls.reset();
    const resize = () => {
      const width = el.clientWidth, height = el.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    return () => {
      observer.disconnect();
      controls.removeEventListener("change", draw);
      controls.dispose(); geometry.dispose(); material.dispose(); renderer.dispose();
    };
  }, [vertices]);
  return <div>
    <canvas ref={canvas} aria-label="Rotatable 3D preview of your model" className="h-64 w-full rounded-xl" />
    <p ref={warning} hidden>3D viewing is unavailable on this device. You can still review dimensions below.</p>
    <div className="flex flex-wrap items-center justify-between text-sm text-muted">
      Drag to rotate · Pinch or scroll to zoom
      <button type="button" onClick={() => reset.current()} className="min-h-11 text-accent underline">Reset view</button>
    </div>
  </div>;
}
