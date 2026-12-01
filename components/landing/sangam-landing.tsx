"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import "./sangam.css";

interface SangamLandingProps {
  isSignedIn: boolean;
  isOnboarded: boolean;
  displayName?: string | null;
}

const CATEGORIES = [
  { id: -1, label: "All", color: "#ffffff" },
  { id: 0, label: "JEE · PCM", color: "#4f8cff" },
  { id: 1, label: "NEET · PCB", color: "#2dd4bf" },
  { id: 2, label: "Engineers & IT", color: "#8b5cf6" },
  { id: 3, label: "Doctors", color: "#f472b6" },
  { id: 4, label: "Mentors", color: "#fbbf24" },
];

const HUBS: Array<[string, string, number, number, number, number, number]> = [
  ["Delhi", "India", 28.6, 77.2, 55, 1, 1],
  ["Mumbai", "India", 19.1, 72.9, 55, 1, 1],
  ["Bengaluru", "India", 13, 77.6, 50, 1, 1],
  ["Kota", "India", 25.2, 75.8, 70, 1, 1],
  ["San Francisco", "USA", 37.8, -122.4, 16, 0, 1],
  ["New York", "USA", 40.7, -74, 16, 0, 0],
  ["London", "UK", 51.5, -0.1, 16, 0, 1],
  ["Dubai", "UAE", 25.2, 55.3, 16, 0, 1],
  ["Singapore", "Singapore", 1.35, 103.8, 16, 0, 1],
  ["Berlin", "Germany", 52.5, 13.4, 16, 0, 0],
  ["Toronto", "Canada", 43.7, -79.4, 16, 0, 0],
  ["Sydney", "Australia", -33.9, 151.2, 16, 0, 1],
  ["Tokyo", "Japan", 35.7, 139.7, 16, 0, 1],
  ["São Paulo", "Brazil", -23.5, -46.6, 16, 0, 1],
  ["Lagos", "Nigeria", 6.5, 3.4, 16, 0, 1],
  ["Johannesburg", "South Africa", -26.2, 28, 16, 0, 0],
  ["Kathmandu", "Nepal", 27.7, 85.3, 16, 0, 0],
  ["Jakarta", "Indonesia", -6.2, 106.8, 16, 0, 0],
];

const LAND: Array<Array<[number, number]>> = [
  [[-168, 66], [-140, 70], [-95, 72], [-80, 63], [-62, 58], [-55, 50], [-67, 44], [-76, 35], [-81, 25], [-97, 26], [-105, 21], [-95, 16], [-83, 9], [-80, 8], [-92, 15], [-110, 24], [-117, 32], [-124, 40], [-125, 49], [-135, 58], [-152, 59]],
  [[-78, 10], [-62, 11], [-50, 0], [-35, -6], [-40, -22], [-48, -28], [-58, -39], [-66, -46], [-69, -54], [-74, -50], [-72, -30], [-70, -18], [-81, -5]],
  [[-10, 36], [-9, 43], [-2, 48], [5, 53], [10, 58], [22, 70], [40, 68], [70, 73], [110, 77], [140, 72], [170, 68], [160, 58], [142, 52], [135, 43], [122, 40], [122, 30], [110, 20], [106, 10], [100, 2], [98, 16], [92, 22], [80, 14], [77, 8], [72, 20], [67, 25], [57, 25], [52, 16], [44, 12], [35, 28], [35, 36], [27, 37], [22, 37], [14, 40], [8, 44], [3, 42]],
  [[-17, 21], [-6, 36], [10, 37], [32, 31], [43, 12], [51, 11], [40, -4], [40, -15], [33, -27], [19, -35], [12, -17], [9, 0], [-8, 4], [-17, 14]],
  [[114, -22], [130, -12], [142, -11], [153, -26], [146, -39], [135, -35], [115, -34]],
  [[-6, 50], [2, 51], [0, 58], [-6, 58]],
  [[130, 31], [141, 36], [142, 44], [140, 42], [132, 34]],
  [[95, 5], [106, -6], [115, -8], [120, -2], [104, 0]],
];

function pointInsideLand(x: number, y: number): boolean {
  for (let k = 0; k < LAND.length; k++) {
    const poly = LAND[k];
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      if (
        poly[i][1] > y !== poly[j][1] > y &&
        x <
          ((poly[j][0] - poly[i][0]) * (y - poly[i][1])) /
            (poly[j][1] - poly[i][1]) +
            poly[i][0]
      ) {
        c = !c;
      }
    }
    if (c) return true;
  }
  return false;
}

export function SangamLanding({
  isSignedIn,
  isOnboarded,
  displayName,
}: SangamLandingProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const netCanvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);

  const [activeCategory, setActiveCategory] = useState<number>(-1);
  const activeCatRef = useRef<number>(-1);

  const totalMembers = HUBS.reduce((sum, h) => sum + h[4], 0);
  const nationCount = new Set(HUBS.map((h) => h[1])).size;

  const primaryHref = isSignedIn
    ? isOnboarded
      ? "/profile"
      : "/onboarding"
    : "/signup";
  const primaryLabel = isSignedIn
    ? isOnboarded
      ? "Open Profile"
      : "Finish Onboarding"
    : "Start Signup";

  // Sync React category chip state to Three.js uniform ref
  useEffect(() => {
    activeCatRef.current = activeCategory;
  }, [activeCategory]);

  // Background morphing particle field & section reveal
  useEffect(() => {
    const root = rootRef.current;
    const canvas = bgCanvasRef.current;
    if (!root || !canvas) return undefined;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);

    let mob = window.innerWidth < 800;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 6;

    const N = mob ? 12000 : 30000;
    const rnd = Math.random;

    const gen = (fn: (i: number, v: [number, number, number]) => void) => {
      const arr = new Float32Array(N * 3);
      const v: [number, number, number] = [0, 0, 0];
      for (let i = 0; i < N; i++) {
        fn(i, v);
        arr[i * 3] = v[0];
        arr[i * 3 + 1] = v[1];
        arr[i * 3 + 2] = v[2];
      }
      return arr;
    };

    const sph = (r: number, v: [number, number, number]) => {
      const u = rnd() * 2 - 1;
      const t = rnd() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      v[0] = r * s * Math.cos(t);
      v[1] = r * u;
      v[2] = r * s * Math.sin(t);
    };

    const shapes = [
      gen((_, v) => {
        sph(1.7 + rnd() * 0.12, v);
        v[0] *= 1.15;
        v[1] *= 1.05;
      }),
      gen((_, v) => {
        v[0] = (rnd() - 0.5) * 11;
        v[1] = (rnd() - 0.5) * 6.5;
        v[2] = (rnd() - 0.5) * 5;
      }),
      gen((i, v) => {
        const f = i % 6;
        const a = (rnd() * 2 - 1) * 1.5;
        const b = (rnd() * 2 - 1) * 1.5;
        const s = f % 2 ? 1.5 : -1.5;
        const k = f >> 1;
        v[k] = s;
        v[(k + 1) % 3] = a;
        v[(k + 2) % 3] = b;
      }),
      gen((i, v) => {
        if (i % 4 === 0) {
          const t = rnd();
          const a = rnd() * Math.PI * 2;
          v[0] = Math.cos(a) * (0.18 + 0.25 * (1 - t)) * rnd();
          v[1] = -1.9 + t * 2.2;
          v[2] = Math.sin(a) * (0.18 + 0.25 * (1 - t)) * rnd();
        } else {
          sph(1.5 * Math.pow(rnd(), 0.4), v);
          v[0] *= 1.3;
          v[1] = v[1] * 0.9 + 1.1;
        }
      }),
    ];

    const pos = new Float32Array(shapes[0]);
    const col = new Float32Array(N * 3);
    const rr = new Float32Array(N);
    const palette = [
      new THREE.Color("#4f8cff"),
      new THREE.Color("#8b5cf6"),
      new THREE.Color("#fbbf24"),
    ];
    const tmp = new THREE.Color();

    for (let i = 0; i < N; i++) {
      const q = rnd();
      tmp.copy(palette[q < 0.5 ? 0 : q < 0.85 ? 1 : 2]);
      col.set([tmp.r, tmp.g, tmp.b], i * 3);
      rr[i] = rnd();
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const aA = new THREE.BufferAttribute(new Float32Array(shapes[0]), 3);
    const aB = new THREE.BufferAttribute(new Float32Array(shapes[0]), 3);
    geometry.setAttribute("aA", aA);
    geometry.setAttribute("aB", aB);
    geometry.setAttribute("aC", new THREE.BufferAttribute(col, 3));
    geometry.setAttribute("aR", new THREE.BufferAttribute(rr, 1));

    const uniforms = {
      uMix: { value: 1 },
      uTime: { value: 0 },
      uSize: { value: (mob ? 22 : 30) * dpr },
      uM: { value: new THREE.Vector2(9, 9) },
    };

    const pointsMat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader:
        "attribute vec3 aA;attribute vec3 aB;attribute vec3 aC;attribute float aR;uniform float uMix,uTime,uSize;uniform vec2 uM;varying vec3 vC;void main(){float t=clamp((uMix-aR*.4)/.6,0.,1.);t=t*t*(3.-2.*t);vec3 p=mix(aA,aB,t);p+=vec3(sin(uTime*.6+aR*40.),cos(uTime*.5+aR*31.),sin(uTime*.4+aR*17.))*.04;vec2 d=p.xy-uM;float l=length(d);p.xy+=normalize(d+1e-4)*smoothstep(1.3,0.,l)*.5;vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=uSize*(.5+aR)/-mv.z;gl_Position=projectionMatrix*mv;vC=aC;}",
      fragmentShader:
        "varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vC*1.3,smoothstep(.5,0.,d)*.9);}",
    });

    const points = new THREE.Points(geometry, pointsMat);
    const group = new THREE.Group();
    group.add(points);
    scene.add(group);

    const floorGeo = new THREE.PlaneGeometry(40, 40);
    const floorMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms,
      vertexShader:
        "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec2 vU;uniform float uTime;void main(){float r=length(vU-.5)*40.;float f=fract(r*.3-uTime*.08);float ring=smoothstep(.04,0.,abs(f-.5));gl_FragColor=vec4(.3,.5,1.,ring*exp(-r*.16)*.7);}",
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -1.45;
    floor.position.y = -2.5;
    scene.add(floor);

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      mob = w < 800;
    };
    window.addEventListener("resize", onResize);
    onResize();

    let mix = 1;
    let prev = 0;
    let tx = mob ? 0 : 2.3;
    let mx = 9;
    let my = 9;

    const setShape = (n: number) => {
      const s = Math.min(n, 3);
      if (s === prev && mix >= 1) return;
      aA.array.set(shapes[prev]);
      aB.array.set(shapes[s]);
      aA.needsUpdate = true;
      aB.needsUpdate = true;
      prev = s;
      mix = 0;
    };

    const sections = root.querySelectorAll("section");
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("sangam-on");
              const idNum = Number(entry.target.getAttribute("data-sec") ?? "0");
              setShape(idNum === 4 ? 0 : idNum === 5 ? 3 : idNum);
              tx = idNum === 0 && !mob ? 2.3 : 0;
            }
          });
        },
        { threshold: 0.45 }
      );
      sections.forEach((sec) => observer?.observe(sec));
    } else {
      sections.forEach((sec) => sec.classList.add("sangam-on"));
    }

    const cursorEl = cursorRef.current;
    const onPointerMove = (e: PointerEvent) => {
      mx = ((e.clientX / window.innerWidth) * 2 - 1) * 3.6 - group.position.x;
      my = -((e.clientY / window.innerHeight) * 2 - 1) * 2.2;
      if (cursorEl) {
        cursorEl.style.opacity = "1";
        cursorEl.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      }
    };
    window.addEventListener("pointermove", onPointerMove);

    const interactiveEls = root.querySelectorAll("a, button, .sangam-card");
    const expandCursor = () => {
      if (!cursorEl) return;
      cursorEl.style.width = "48px";
      cursorEl.style.height = "48px";
      cursorEl.style.margin = "-24px 0 0 -24px";
    };
    const resetCursor = () => {
      if (!cursorEl) return;
      cursorEl.style.width = "26px";
      cursorEl.style.height = "26px";
      cursorEl.style.margin = "-13px 0 0 -13px";
    };
    interactiveEls.forEach((el) => {
      el.addEventListener("pointerenter", expandCursor);
      el.addEventListener("pointerleave", resetCursor);
    });

    const cardCleanups: Array<() => void> = [];
    root.querySelectorAll<HTMLElement>(".sangam-card").forEach((card) => {
      const onMove = (e: PointerEvent) => {
        const b = card.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width - 0.5;
        const y = (e.clientY - b.top) / b.height - 0.5;
        card.style.transform = `perspective(600px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(8px)`;
      };
      const onLeave = () => {
        card.style.transform = "";
      };
      card.addEventListener("pointermove", onMove);
      card.addEventListener("pointerleave", onLeave);
      cardCleanups.push(() => {
        card.removeEventListener("pointermove", onMove);
        card.removeEventListener("pointerleave", onLeave);
      });
    });

    const clock = new THREE.Clock();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      const dt = clock.getDelta();
      const el = clock.elapsedTime;
      uniforms.uTime.value = reduced ? 0 : el;
      mix = Math.min(1, mix + dt * 0.55);
      uniforms.uMix.value = mix;
      group.position.x += (tx - group.position.x) * 0.05;
      const scrollMax = Math.max(
        1,
        document.body.scrollHeight - window.innerHeight
      );
      const sy = window.scrollY / scrollMax;
      group.rotation.y +=
        (mx * 0.04 + Math.sin(el * 0.2) * 0.25 + sy * 3 - group.rotation.y) *
        0.04;
      group.rotation.x += (-my * 0.04 - group.rotation.x) * 0.04;
      uniforms.uM.value.set(mx, my);
      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      interactiveEls.forEach((el) => {
        el.removeEventListener("pointerenter", expandCursor);
        el.removeEventListener("pointerleave", resetCursor);
      });
      cardCleanups.forEach((fn) => fn());
      geometry.dispose();
      pointsMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      renderer.dispose();
    };
  }, []);

  // Interactive 3D Global Network Globe
  useEffect(() => {
    const cv = netCanvasRef.current;
    const stage = stageRef.current;
    const labelsHost = labelsRef.current;
    if (!cv || !stage || !labelsHost) return undefined;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: cv,
        antialias: true,
        alpha: true,
      });
    } catch {
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);

    const PI = Math.PI;
    const rnd = Math.random;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.z = 7.2;

    const tilt = new THREE.Group();
    const globe = new THREE.Group();
    tilt.add(globe);
    scene.add(tilt);
    tilt.rotation.x = 0.35;
    globe.rotation.y = (-78 * PI) / 180 - PI / 2;

    const ll = (a: number, o: number, r: number) => {
      const p = ((90 - a) * PI) / 180;
      const t = ((o + 180) * PI) / 180;
      return new THREE.Vector3(
        -r * Math.sin(p) * Math.cos(t),
        r * Math.cos(p),
        r * Math.sin(p) * Math.sin(t)
      );
    };

    const landPts: number[] = [];
    const NL = window.innerWidth < 800 ? 5000 : 10000;
    for (let i = 0; i < NL; i++) {
      const la = (Math.asin(1 - (2 * (i + 0.5)) / NL) * 180) / PI;
      const lo = ((i * 137.508) % 360) - 180;
      if (pointInsideLand(lo, la)) {
        const v = ll(la, lo, 2.0);
        landPts.push(v.x, v.y, v.z);
      }
    }

    const disposables: Array<{ dispose: () => void }> = [];

    const lg = new THREE.BufferGeometry();
    lg.setAttribute("position", new THREE.Float32BufferAttribute(landPts, 3));
    const lgMat = new THREE.PointsMaterial({
      color: 0x4a5f9e,
      size: 0.028,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    globe.add(new THREE.Points(lg, lgMat));
    disposables.push(lg, lgMat);

    const coreGeo = new THREE.SphereGeometry(1.98, 64, 64);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x050816 });
    globe.add(new THREE.Mesh(coreGeo, coreMat));
    disposables.push(coreGeo, coreMat);

    const haloGeo = new THREE.SphereGeometry(2.3, 48, 48);
    const haloMat = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexShader:
        "varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec3 n;void main(){float i=pow(.68-dot(n,vec3(0.,0.,1.)),3.);gl_FragColor=vec4(.3,.5,1.,1.)*i;}",
    });
    scene.add(new THREE.Mesh(haloGeo, haloMat));
    disposables.push(haloGeo, haloMat);

    const CL = ["#4f8cff", "#2dd4bf", "#8b5cf6", "#f472b6", "#fbbf24"].map(
      (c) => new THREE.Color(c)
    );

    const pickCategory = (isIndia: number) => {
      const r = rnd();
      return isIndia
        ? r < 0.38
          ? 0
          : r < 0.68
            ? 1
            : r < 0.8
              ? 2
              : r < 0.86
                ? 3
                : 4
        : r < 0.08
          ? 0
          : r < 0.14
            ? 1
            : r < 0.5
              ? 2
              : r < 0.72
                ? 3
                : 4;
    };

    const NP: number[] = [];
    const NC: number[] = [];
    const NS: number[] = [];
    const NK: number[] = [];
    const tree: number[][] = [[], [], [], [], []];
    const arcs: number[][] = [[], [], [], [], []];
    const curves: Array<{ c: number; p: THREE.Vector3[] }> = [];
    const hubs: Array<{
      v: THREE.Vector3;
      n: string;
      lab: number;
      home: number;
    }> = [];
    const people: Array<{ v: THREE.Vector3; c: number; h: number }> = [];

    const addNode = (v: THREE.Vector3, c: THREE.Color, s: number, k: number) => {
      NP.push(v.x, v.y, v.z);
      NC.push(c.r, c.g, c.b);
      NS.push(s);
      NK.push(k);
    };

    const addArc = (a: THREE.Vector3, b: THREE.Vector3, c: number) => {
      const d = a.angleTo(b);
      const m = a
        .clone()
        .add(b)
        .normalize()
        .multiplyScalar(2.02 + d * 0.8);
      const pts = new THREE.QuadraticBezierCurve3(a, m, b).getPoints(32);
      for (let i = 0; i < 32; i++) {
        const p = pts[i];
        const q = pts[i + 1];
        arcs[c].push(p.x, p.y, p.z, q.x, q.y, q.z);
      }
      curves.push({ c, p: pts });
    };

    HUBS.forEach((h) => {
      const hv = ll(h[2], h[3], 2.012);
      hubs.push({ v: hv, n: h[0], lab: h[6], home: h[5] });
      addNode(hv, new THREE.Color("#ffffff"), 11, -1);

      for (let i = 0; i < h[4]; i++) {
        const s = rnd() * Math.PI * 2;
        const rr = Math.sqrt(rnd()) * (h[5] ? 4.5 : 3);
        const c = pickCategory(h[5]);
        const v = ll(
          h[2] + Math.sin(s) * rr,
          h[3] +
            (Math.cos(s) * rr) / Math.max(0.3, Math.cos((h[2] * PI) / 180)),
          2.012
        );
        addNode(v, CL[c], 4.6, c);
        tree[c].push(v.x, v.y, v.z, hv.x, hv.y, hv.z);
        people.push({ v, c, h: h[5] });
      }
    });

    const delhi = hubs[0].v;
    hubs.forEach((h) => {
      if (!h.home) addArc(h.v, delhi, 4);
    });

    const indiaStudents = people.filter((p) => p.h && p.c < 2);
    const abroadMentors = people.filter((p) => !p.h && p.c >= 2);
    for (let i = 0; i < 90; i++) {
      const a = abroadMentors[Math.floor(rnd() * abroadMentors.length)];
      const b = indiaStudents[Math.floor(rnd() * indiaStudents.length)];
      addArc(a.v, b.v, a.c);
    }

    const ng = new THREE.BufferGeometry();
    ng.setAttribute("position", new THREE.Float32BufferAttribute(NP, 3));
    ng.setAttribute("aC", new THREE.Float32BufferAttribute(NC, 3));
    ng.setAttribute("aS", new THREE.Float32BufferAttribute(NS, 1));
    ng.setAttribute("aK", new THREE.Float32BufferAttribute(NK, 1));

    const NU = { uF: { value: -1 }, uPx: { value: dpr * 7 } };
    const nodeMat = new THREE.ShaderMaterial({
      uniforms: NU,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader:
        "attribute vec3 aC;attribute float aS,aK;uniform float uF,uPx;varying vec3 vC;varying float vA;void main(){vA=(uF<0.||aK<0.||abs(aK-uF)<.5)?1.:.1;vC=aC;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aS*uPx/-mv.z;gl_Position=projectionMatrix*mv;}",
      fragmentShader:
        "varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vC*(1.+smoothstep(.3,0.,d)),smoothstep(.5,.05,d)*vA);}",
    });
    globe.add(new THREE.Points(ng, nodeMat));
    disposables.push(ng, nodeMat);

    const TG: Array<{ mat: THREE.LineBasicMaterial; base: number; cat: number }> =
      [];
    for (let c = 0; c < 5; c++) {
      [
        { src: tree, base: 0.28 },
        { src: arcs, base: 0.7 },
      ].forEach((entry) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(entry.src[c], 3)
        );
        const m = new THREE.LineBasicMaterial({
          color: CL[c],
          transparent: true,
          opacity: entry.base,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        globe.add(new THREE.LineSegments(g, m));
        TG.push({ mat: m, base: entry.base, cat: c });
        disposables.push(g, m);
      });
    }

    const NPU = 70;
    const pa = new Float32Array(NPU * 3);
    const pc = new Float32Array(NPU * 3);
    const pulses = Array.from({ length: NPU }, () => ({
      k: Math.floor(rnd() * curves.length),
      t: rnd(),
      s: 0.004 + rnd() * 0.005,
    }));

    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(pa, 3));
    pg.setAttribute("color", new THREE.BufferAttribute(pc, 3));
    const pulseMat = new THREE.PointsMaterial({
      size: 0.075,
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    globe.add(new THREE.Points(pg, pulseMat));
    disposables.push(pg, pulseMat);

    labelsHost.innerHTML = "";
    const labelPairs: Array<[HTMLDivElement, (typeof hubs)[number]]> = [];
    hubs.forEach((h) => {
      if (!h.lab) return;
      const el = document.createElement("div");
      el.className = "sangam-lb";
      el.textContent = h.n;
      labelsHost.appendChild(el);
      labelPairs.push([el, h]);
    });

    let drag = false;
    let vel = 0.0022;
    let lx = 0;
    let ly = 0;

    const onDown = (e: PointerEvent) => {
      drag = true;
      lx = e.clientX;
      ly = e.clientY;
      cv.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      globe.rotation.y += dx * 0.006;
      vel = dx * 0.003;
      tilt.rotation.x = Math.max(
        -0.2,
        Math.min(1, tilt.rotation.x + dy * 0.004)
      );
    };
    const onUp = () => {
      drag = false;
    };

    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", onUp);

    const onResize = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);
    onResize();

    let run = false;
    let stageObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      stageObserver = new IntersectionObserver(
        (entries) => {
          run = entries[0]?.isIntersecting ?? false;
          onResize();
        },
        { threshold: 0.05 }
      );
      stageObserver.observe(stage);
    } else {
      run = true;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wp = new THREE.Vector3();
    const cp = new THREE.Vector3();
    let rafId = 0;

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      if (!run) return;

      const filterCat = activeCatRef.current;
      NU.uF.value = filterCat;

      if (!drag && !reduced) {
        globe.rotation.y += vel;
        vel += (0.0022 - vel) * 0.03;
      }

      TG.forEach((item) => {
        const on = filterCat < 0 || filterCat === item.cat;
        const target = on ? item.base : 0.03;
        item.mat.opacity += (target - item.mat.opacity) * 0.12;
      });

      for (let i = 0; i < NPU; i++) {
        const p = pulses[i];
        let cu = curves[p.k];
        p.t += p.s;
        if (p.t >= 1) {
          p.t = 0;
          p.k = Math.floor(rnd() * curves.length);
          cu = curves[p.k];
        }
        const on = filterCat < 0 || filterCat === cu.c;
        const q = cu.p[Math.floor(p.t * 32)] ?? cu.p[0];
        pa[i * 3] = on ? q.x : 0;
        pa[i * 3 + 1] = on ? q.y : 0;
        pa[i * 3 + 2] = on ? q.z : 0;
        const cc = CL[cu.c];
        pc[i * 3] = cc.r;
        pc[i * 3 + 1] = cc.g;
        pc[i * 3 + 2] = cc.b;
      }

      pg.attributes.position.needsUpdate = true;
      pg.attributes.color.needsUpdate = true;
      renderer.render(scene, camera);

      const w = stage.clientWidth;
      const h = stage.clientHeight;
      labelPairs.forEach(([el, hub]) => {
        wp.copy(hub.v).applyMatrix4(globe.matrixWorld);
        cp.copy(camera.position).sub(wp);
        const vis = wp.dot(cp) > 0.4;
        wp.project(camera);
        el.style.opacity = vis ? "1" : "0";
        el.style.transform = `translate(${((wp.x + 1) / 2) * w}px, ${((1 - wp.y) / 2) * h - 7}px)`;
      });
    };
    loop();

    return () => {
      cancelAnimationFrame(rafId);
      stageObserver?.disconnect();
      window.removeEventListener("resize", onResize);
      cv.removeEventListener("pointerdown", onDown);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerup", onUp);
      cv.removeEventListener("pointercancel", onUp);
      labelsHost.innerHTML = "";
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={rootRef} className="sangam-root">
      <canvas ref={bgCanvasRef} className="sangam-gl" />
      <div ref={cursorRef} className="sangam-cur" aria-hidden="true" />

      <nav className="sangam-nav">
        <b>Sangam</b>
        <a className="sangam-nav-anchor" href="#s1">
          Doubts
        </a>
        <a className="sangam-nav-anchor" href="#s2">
          Verified
        </a>
        <a className="sangam-nav-anchor" href="#s3">
          Paths
        </a>
        <a className="sangam-nav-anchor" href="#s35">
          Network
        </a>
        <a className="sangam-nav-anchor" href="#s4">
          Communities
        </a>
        <Link href="/dashboard">Dashboard</Link>
        <Link className="sangam-cta" href={primaryHref}>
          {isSignedIn ? (isOnboarded ? "Profile" : "Onboarding") : "Join"}
        </Link>
      </nav>

      <section id="s0" data-sec="0" className="sangam-section sangam-on">
        <div className="sangam-eye sangam-rv">
          Class 9 → Working Professional
        </div>
        <h1 className="sangam-rv">Where every learner finds their way.</h1>
        <p className="sangam-lead sangam-rv">
          {isSignedIn && displayName
            ? `Welcome back, ${displayName}. Your verified doubt panel, communities, and career network are ready.`
            : "One verified community for school students, JEE & NEET aspirants, college learners, and working professionals — with zero spam and no fake profiles."}
        </p>
        <div className="sangam-actions sangam-rv">
          <Link className="sangam-btn" href={primaryHref}>
            {primaryLabel}
          </Link>
          <Link className="sangam-btn-ghost" href="/dashboard">
            Open Workspace Dashboard
          </Link>
        </div>
      </section>

      <section id="s1" data-sec="1" className="sangam-section sangam-c">
        <h2 className="sangam-rv">Doubts shouldn’t stay scattered.</h2>
        <p className="sangam-lead sangam-rv">
          Answers get buried across endless group chats. Sangam brings Physics,
          Chemistry, Maths, and Biology doubts into one KaTeX-ready panel — AI
          drafts the first answer immediately, and verified humans (Trust ≥ 2)
          refine and verify it.
        </p>
      </section>

      <section id="s2" data-sec="2" className="sangam-section">
        <div className="sangam-eye sangam-rv">Layered trust</div>
        <h2 className="sangam-rv">Real identity, zero fake mentors.</h2>
        <p className="sangam-lead sangam-rv">
          Verify via `.ac.in` / `.edu.in` institution email, company domain OTP,
          or moderator-reviewed school ID with guardian consent. No private DMs,
          and AI pre-checks never replace human accountability.
        </p>
      </section>

      <section id="s3" data-sec="3" className="sangam-section sangam-c">
        <div className="sangam-eye sangam-rv">Career paths</div>
        <h2 className="sangam-rv">Grow from Class 9 to your career.</h2>
        <div className="sangam-steps sangam-rv">
          <span>Class 9–10</span>
          <span>Class 11–12</span>
          <span>JEE · NEET · Boards</span>
          <span>College UG · PG</span>
          <span>Working Professionals</span>
        </div>
      </section>

      <section
        id="s35"
        data-sec="4"
        className="sangam-section sangam-c sangam-net-section"
      >
        <div className="sangam-eye sangam-rv">Verified network</div>
        <h2 className="sangam-rv">One tree, every hub, every track.</h2>
        <div ref={stageRef} className="sangam-stage sangam-rv">
          <canvas ref={netCanvasRef} />
          <div ref={labelsRef} />
          <div className="sangam-nstat">
            <b>{totalMembers}+</b>
            sample nodes · {nationCount} nations · {HUBS.length} hubs
          </div>
        </div>
        <div className="sangam-leg sangam-rv">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`sangam-chip ${activeCategory === cat.id ? "act" : ""}`}
            >
              <i style={{ background: cat.color, color: cat.color }} />
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      <section id="s4" data-sec="5" className="sangam-section sangam-c">
        <h2 className="sangam-rv">Communities that meet in real life.</h2>
        <div className="sangam-grid sangam-rv">
          <div className="sangam-card">
            <small>01</small>
            <h3>JEE · PCM</h3>
            <p>Physics, Chemistry, and Maths doubts with IIT/NIT peers.</p>
          </div>
          <div className="sangam-card">
            <small>02</small>
            <h3>NEET · PCB</h3>
            <p>Biology &amp; Chemistry prep guided by medical students and doctors.</p>
          </div>
          <div className="sangam-card">
            <small>03</small>
            <h3>Engineers &amp; IT</h3>
            <p>Software, Mechanical, Core branches, and moderated meetups.</p>
          </div>
          <div className="sangam-card">
            <small>04</small>
            <h3>Doubt Panel</h3>
            <p>AI drafts fast; verified humans review. Safe for under-18s.</p>
          </div>
        </div>
      </section>

      <section id="s5" data-sec="5" className="sangam-section sangam-c">
        <h2 className="sangam-rv">Start your verified profile.</h2>
        <p className="sangam-lead sangam-rv">
          Pick your track (Class 9–12, College, or Professional) and explore the
          workspace right away.
        </p>
        <div className="sangam-actions sangam-rv">
          <Link className="sangam-btn" href={primaryHref}>
            {primaryLabel}
          </Link>
          <Link className="sangam-btn-ghost" href="/dashboard">
            Preview Dashboard
          </Link>
        </div>
      </section>

      <footer className="sangam-footer">
        © 2026 Sangam · Verified Learning &amp; Career Community · No Private DMs
      </footer>
    </div>
  );
}
