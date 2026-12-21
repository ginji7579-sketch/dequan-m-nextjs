import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";

type Service = {
  id: string;
  name: string;
  price: string;
  desc: string;
  href: string;
  color: number;
  css: string;
  icon: string;
};

const SERVICES: Service[] = [
  { id: "writing", name: "新聞稿撰寫", price: "NT$ 3,000", desc: "把開幕、新品與重要消息，整理成專業好讀的新聞稿。", href: "/media-marketing-pricing/pressrelease", color: 0xf59a1d, css: "#f59a1d", icon: "✎" },
  { id: "placement", name: "新聞稿刊登", price: "NT$ 6,000 起", desc: "46 家媒體可選，實際刊登以媒體審核與排程為準。", href: "/media-marketing-pricing/pressrelease-media", color: 0xe85d75, css: "#e85d75", icon: "📰" },
  { id: "branding", name: "形象網站", price: "NT$ 2,000 起", desc: "讓客人搜尋時查得到，品牌形象一次到位。", href: "/website-pricing/branding", color: 0x2f9e8f, css: "#2f9e8f", icon: "🌐" },
  { id: "shopping", name: "購物網站", price: "NT$ 10,000", desc: "商品上架、購物車與線上付款，開店需要的都有。", href: "/website-pricing/shopping", color: 0x7c6bd9, css: "#7c6bd9", icon: "🛒" },
  { id: "geo", name: "GEO・社群經營", price: "NT$ 34,000／月起", desc: "社群代操加上 GEO，讓品牌在搜尋與 AI 回答裡被看見。", href: "/media-marketing-pricing/website-social-geo", color: 0x3a86ff, css: "#3a86ff", icon: "📣" },
  { id: "security", name: "企業資安", price: "NT$ 50,000", desc: "協助企業檢查與強化資訊安全，降低資安風險。", href: "/enterprise-security", color: 0x14565c, css: "#14565c", icon: "🛡" },
  { id: "video", name: "影音製作", price: "依需求報價", desc: "把產品、服務與活動，整理成好懂好分享的影片。", href: "/video-production", color: 0xd94f30, css: "#d94f30", icon: "🎬" },
  { id: "design", name: "美編設計", price: "依需求報價", desc: "名片、Logo 與廣告文宣，視覺一致又專業。", href: "/services", color: 0xe88ca0, css: "#e88ca0", icon: "🎨" },
  { id: "ad", name: "廣告版面", price: "依需求報價", desc: "媒體廣告版面規劃，讓曝光更精準。", href: "/media-marketing-pricing/ad-space", color: 0xc9a94e, css: "#c9a94e", icon: "📌" },
  { id: "fortune", name: "算命專區", price: "NT$ 2,000／次", desc: "八字、星宿與星盤綜合分析，僅供參考。", href: "/fortune-telling", color: 0x5b4b8a, css: "#5b4b8a", icon: "☾" },
];

export default function DequanIsland() {
  const mountRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const stateRef = useRef({ yaw: 0.4, pitch: 0.42, targetYaw: 0.4, dist: 34, targetDist: 34, auto: true, dragging: false });
  const [selected, setSelected] = useState<Service | null>(null);
  const [query, setQuery] = useState("");
  const [step, setStep] = useState(0);
  const [listOpen, setListOpen] = useState(false);
  const [auto, setAuto] = useState(true);
  const [compass, setCompass] = useState(0);
  const [failed, setFailed] = useState(false);

  const focusService = (s: Service, index: number) => {
    const angle = (index / SERVICES.length) * Math.PI * 2;
    // bring this isle to the front
    let target = -angle + Math.PI / 2;
    const cur = stateRef.current.targetYaw;
    while (target - cur > Math.PI) target -= Math.PI * 2;
    while (target - cur < -Math.PI) target += Math.PI * 2;
    stateRef.current.targetYaw = target;
    stateRef.current.targetDist = 21;
    setSelected(s);
    setListOpen(false);
  };

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      try {
        const THREE = await import("three");
        if (disposed || !mountRef.current) return;
        const mount = mountRef.current;
        if (mount.clientWidth >= 768) { stateRef.current.dist = 26; stateRef.current.targetDist = 26; }
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        mount.appendChild(renderer.domElement);
        renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab";
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
        scene.add(new THREE.AmbientLight(0xffffff, 0.95));
        const sun = new THREE.DirectionalLight(0xfff2d9, 1.6);
        sun.position.set(8, 14, 6);
        scene.add(sun);
        const world = new THREE.Group();
        scene.add(world);

        const mat = (c: number) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true });
        // sea disc
        const sea = new THREE.Mesh(new THREE.CircleGeometry(17, 48), new THREE.MeshStandardMaterial({ color: 0x9fd8e8, transparent: true, opacity: 0.55, roughness: 0.4 }));
        sea.rotation.x = -Math.PI / 2; sea.position.y = -2.6; world.add(sea);

        // central island: tapered hex-ish mound
        const main = new THREE.Group(); world.add(main);
        const base = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 1.2, 3.4, 7), mat(0x8a6a4a));
        base.position.y = -0.6; main.add(base);
        const top = new THREE.Mesh(new THREE.CylinderGeometry(4.9, 4.6, 0.9, 7), mat(0x58b368));
        top.position.y = 1.4; main.add(top);
        const hill = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.4, 7), mat(0x3f9e63));
        hill.position.set(-1.2, 2.8, -0.8); main.add(hill);
        // lighthouse
        const lh = new THREE.Group(); lh.position.set(2.4, 1.85, -1.6); main.add(lh);
        const lhBody = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 1.9, 10), mat(0xffffff)); lhBody.position.y = 0.95; lh.add(lhBody);
        const lhStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.5, 0.45, 10), mat(0xe85d75)); lhStripe.position.y = 1.25; lh.add(lhStripe);
        const lhRoof = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.7, 10), mat(0xd94f30)); lhRoof.position.y = 2.25; lh.add(lhRoof);
        // houses + trees
        const houseAt = (x: number, z: number, roof: number) => {
          const h = new THREE.Group(); h.position.set(x, 1.85, z);
          const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.8), mat(0xfff6e3)); body.position.y = 0.35; h.add(body);
          const r = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.55, 4), mat(roof)); r.position.y = 0.98; r.rotation.y = Math.PI / 4; h.add(r);
          main.add(h);
        };
        houseAt(0.6, 1.9, 0xd94f30); houseAt(-2.6, 1.2, 0x2f9e8f); houseAt(2.9, 0.9, 0xf59a1d);
        const treeAt = (parent: any, x: number, y: number, z: number, s = 1, c = 0x2e8b57) => {
          const t = new THREE.Group(); t.position.set(x, y, z); t.scale.setScalar(s);
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.5, 6), mat(0x8a6a4a)); trunk.position.y = 0.25; t.add(trunk);
          const crown = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.1, 7), mat(c)); crown.position.y = 1.0; t.add(crown);
          parent.add(t);
        };
        treeAt(main, -0.4, 1.85, -2.6, 1.2); treeAt(main, 1.6, 1.85, 2.6); treeAt(main, -3.4, 1.85, -0.6, 0.9, 0xf2a7bb);
        treeAt(main, 3.6, 1.85, -0.4, 1.1); treeAt(main, -1.8, 1.85, 2.9, 0.85, 0xf2a7bb);

        // 10 hex isles
        const isles: any[] = [];
        SERVICES.forEach((s, i) => {
          const angle = (i / SERVICES.length) * Math.PI * 2;
          const R = 9.6;
          const g = new THREE.Group();
          g.position.set(Math.cos(angle) * R, Math.sin(i * 1.7) * 0.55, Math.sin(angle) * R);
          const rock = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 0.45, 1.7, 6), mat(0x9a7b5a));
          rock.position.y = -0.55; g.add(rock);
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.55, 0.55, 6), mat(s.color));
          cap.position.y = 0.55; cap.userData.index = i; g.add(cap);
          treeAt(g, -0.6, 0.82, -0.4, 0.8);
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 16), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: s.color, emissiveIntensity: 0.55, roughness: 0.3 }));
          orb.position.set(0.45, 1.45, 0.3); orb.userData.index = i; g.add(orb);
          world.add(g);
          isles.push({ g, angle, baseY: g.position.y, cap, orb });
        });
        // clouds
        const clouds: any[] = [];
        for (let i = 0; i < 7; i++) {
          const c = new THREE.Group();
          const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.92, roughness: 1 });
          [[0, 0, 0, 0.8], [0.7, -0.1, 0, 0.55], [-0.7, -0.12, 0, 0.5]].forEach(([x, y, z, r]) => {
            const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), cm); m.position.set(x, y, z); m.scale.y = 0.55; c.add(m);
          });
          const a = (i / 7) * Math.PI * 2;
          c.position.set(Math.cos(a) * 12.5, 4.6 + (i % 3), Math.sin(a) * 12.5);
          world.add(c); clouds.push(c);
        }

        const resize = () => {
          const w = mount.clientWidth || 1, h = mount.clientHeight || 1;
          renderer.setSize(w, h); camera.aspect = w / h;
          camera.fov = camera.aspect < 0.8 ? 66 : camera.aspect < 1.2 ? 54 : 42;
          camera.updateProjectionMatrix();
        };
        resize();
        const ro = new ResizeObserver(resize); ro.observe(mount);

        // interaction
        const el = renderer.domElement;
        const pointers = new Map<number, { x: number; y: number }>();
        let lastPinch = 0, moved = 0, downAt = 0;
        const st = stateRef.current;
        const onDown = (e: PointerEvent) => { pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); el.setPointerCapture(e.pointerId); st.dragging = true; moved = 0; downAt = Date.now(); };
        const onMove = (e: PointerEvent) => {
          const p = pointers.get(e.pointerId); if (!p) return;
          const dx = e.clientX - p.x, dy = e.clientY - p.y;
          pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pointers.size === 1) {
            moved += Math.abs(dx) + Math.abs(dy);
            st.targetYaw += dx * 0.006;
            st.pitch = Math.min(1.05, Math.max(0.18, st.pitch + dy * 0.004));
          } else if (pointers.size === 2) {
            const pts = [...pointers.values()];
            const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
            if (lastPinch) st.targetDist = Math.min(50, Math.max(15, st.targetDist * (lastPinch / d)));
            lastPinch = d; moved += 10;
          }
        };
        const onUp = (e: PointerEvent) => {
          pointers.delete(e.pointerId); lastPinch = 0;
          if (pointers.size === 0) st.dragging = false;
          if (moved < 6 && Date.now() - downAt < 400) {
            // tap: raycast isles
            const rect = el.getBoundingClientRect();
            const mouse = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
            const ray = new THREE.Raycaster(); ray.setFromCamera(mouse, camera);
            const hits = ray.intersectObjects(isles.flatMap((x) => [x.cap, x.orb]));
            if (hits.length) { const idx = hits[0].object.userData.index; focusService(SERVICES[idx], idx); }
          }
        };
        const onWheel = (e: WheelEvent) => { e.preventDefault(); st.targetDist = Math.min(50, Math.max(15, st.targetDist + e.deltaY * 0.02)); };
        el.addEventListener("pointerdown", onDown);
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerup", onUp);
        el.addEventListener("pointercancel", onUp);
        el.addEventListener("wheel", onWheel, { passive: false });

        const v = new THREE.Vector3();
        let raf = 0; const clock = new THREE.Clock();
        const animate = () => {
          raf = requestAnimationFrame(animate);
          const t = clock.getElapsedTime();
          if (st.auto && !st.dragging) st.targetYaw += 0.0016;
          st.yaw += (st.targetYaw - st.yaw) * 0.08;
          st.dist += (st.targetDist - st.dist) * 0.08;
          world.rotation.y = st.yaw;
          camera.position.set(0, Math.sin(st.pitch) * st.dist, Math.cos(st.pitch) * st.dist);
          camera.lookAt(0, 0.6, 0);
          main.position.y = Math.sin(t * 0.8) * 0.14;
          isles.forEach((x, i) => { x.g.position.y = x.baseY + Math.sin(t * 1.1 + i * 1.3) * 0.22; x.orb.position.y = 1.45 + Math.sin(t * 2 + i) * 0.12; });
          clouds.forEach((c, i) => { c.position.y += Math.sin(t * 0.6 + i * 2) * 0.0016; });
          renderer.render(scene, camera);
          // project labels
          const w = mount.clientWidth, h = mount.clientHeight;
          isles.forEach((x, i) => {
            const btn = labelRefs.current[i]; if (!btn) return;
            v.setFromMatrixPosition(x.g.matrixWorld); v.y += 2.1; v.project(camera);
            const behind = v.z > 1;
            const sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h;
            const depth = Math.cos(x.angle + st.yaw);
            btn.style.transform = `translate(-50%,-100%) translate(${sx}px,${sy}px) scale(${0.82 + Math.max(0, depth) * 0.28})`;
            btn.style.opacity = behind ? "0" : String(0.45 + Math.max(0, depth) * 0.55);
            btn.style.zIndex = String(10 + Math.round(depth * 10));
            btn.style.pointerEvents = behind ? "none" : "auto";
          });
          if (Math.abs(st.yaw * 57.3 - compass) > 2) setCompass(st.yaw * 57.3);
        };
        animate();
        cleanup = () => {
          cancelAnimationFrame(raf); ro.disconnect();
          el.removeEventListener("pointerdown", onDown); el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerup", onUp); el.removeEventListener("pointercancel", onUp);
          el.removeEventListener("wheel", onWheel);
          renderer.dispose(); mount.removeChild(el);
        };
      } catch {
        if (!disposed) setFailed(true);
      }
    })();
    return () => { disposed = true; cleanup(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = SERVICES.filter((s) => s.name.includes(query.trim()));
  const steps = ["拖曳可以旋轉德全島", "滾輪或雙指可以縮放", "點小島或清單看服務與價格"];

  return (
    <section className="relative w-full overflow-hidden" style={{ height: "min(88vh, 820px)", minHeight: 560, background: "linear-gradient(180deg,#bfe6f2 0%,#e8f7fb 55%,#fdf6e3 100%)" }}>
      <div ref={mountRef} className="absolute inset-0" aria-label="德全島互動地圖" />
      {/* labels */}
      {SERVICES.map((s, i) => (
        <button key={s.id} ref={(el) => { labelRefs.current[i] = el; }} onClick={() => focusService(s, i)}
          className="absolute left-0 top-0 whitespace-nowrap rounded-full bg-white/95 px-2.5 py-1 text-[12px] md:px-3 md:text-[13px] font-bold shadow-md"
          style={{ color: "#14565c", border: `2px solid ${s.css}`, willChange: "transform" }}>
          {s.icon} {s.name}
        </button>
      ))}
      {/* title */}
      <div className="pointer-events-none absolute left-4 right-20 top-4 z-30 md:left-8 md:right-auto md:top-6">
        <div className="text-[11px] font-bold tracking-[0.35em]" style={{ color: "#a07d2c" }}>DEQUAN-M CO.LTD</div>
        <h1 className="mt-1 text-3xl font-black md:text-4xl" style={{ color: "#0d2b26" }}>德全島</h1>
        <p className="mt-1 max-w-full text-[13px] font-medium leading-relaxed md:text-sm" style={{ color: "#3d5a55" }}>穩固基礎，細節致遠 — 點一座小島，看看我們能幫你做什麼</p>
      </div>
      {/* compass */}
      <div className="absolute right-4 top-4 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-white/90 shadow md:right-8 md:top-6" aria-hidden>
        <div style={{ transform: `rotate(${-compass}deg)`, transition: "transform .2s linear" }} className="text-lg font-black text-red-500">↑<span className="text-[10px] text-gray-600">N</span></div>
      </div>
      {/* toolbar */}
      <div className="absolute bottom-24 left-1/2 z-30 flex w-max max-w-[96vw] -translate-x-1/2 flex-nowrap gap-1.5 md:bottom-6 md:gap-2">
        {[
          { label: "全景", fn: () => { stateRef.current.targetDist = window.innerWidth < 768 ? 34 : 26; setSelected(null); } },
          { label: "放大＋", fn: () => { stateRef.current.targetDist = Math.max(15, stateRef.current.targetDist - 4); } },
          { label: "縮小－", fn: () => { stateRef.current.targetDist = Math.min(38, stateRef.current.targetDist + 4); } },
          { label: auto ? "暫停旋轉" : "自動旋轉", fn: () => { const v = !auto; setAuto(v); stateRef.current.auto = v; } },
        ].map((b) => (
          <button key={b.label} onClick={b.fn} className="whitespace-nowrap rounded-full bg-white/95 px-3 py-2 text-[13px] font-bold shadow md:px-4 md:text-sm" style={{ color: "#14565c" }}>{b.label}</button>
        ))}
      </div>
      {/* desktop list */}
      <aside className="absolute right-4 top-24 z-30 hidden w-56 rounded-2xl bg-white/92 p-3 shadow-lg backdrop-blur md:block" style={{ background: "rgba(255,255,255,.92)" }}>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜尋服務…" className="mb-2 w-full rounded-full border px-3 py-2 text-sm outline-none" />
        <div className="max-h-[46vh] space-y-1 overflow-auto">
          {filtered.map((s) => (
            <button key={s.id} onClick={() => focusService(s, SERVICES.indexOf(s))} className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-bold hover:bg-teal-50" style={{ color: "#14565c" }}>
              <span>{s.icon} {s.name}</span><span className="text-xs" style={{ color: s.css }}>{s.price}</span>
            </button>
          ))}
          {filtered.length === 0 && <p className="px-3 py-2 text-sm text-gray-500">找不到這個服務</p>}
        </div>
      </aside>
      {/* mobile list toggle + drawer */}
      <button onClick={() => setListOpen(!listOpen)} className="absolute bottom-[9.5rem] right-4 z-30 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold text-white shadow md:hidden" style={{ background: "#14565c" }}>
        {listOpen ? "關閉清單" : "服務清單"}
      </button>
      {listOpen && (
        <div className="absolute inset-x-3 bottom-24 z-30 rounded-2xl p-3 shadow-xl md:hidden" style={{ background: "rgba(255,255,255,.96)" }}>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜尋服務…" className="mb-2 w-full rounded-full border px-3 py-2 text-sm outline-none" />
          <div className="grid max-h-[38vh] grid-cols-2 gap-1 overflow-auto">
            {filtered.map((s) => (
              <button key={s.id} onClick={() => focusService(s, SERVICES.indexOf(s))} className="rounded-xl px-3 py-2 text-left text-sm font-bold" style={{ color: "#14565c", background: "#eef7f5" }}>
                {s.icon} {s.name}<div className="text-xs" style={{ color: s.css }}>{s.price}</div>
              </button>
            ))}
          </div>
        </div>
      )}
      {/* detail card */}
      {selected && (
        <div className="absolute bottom-40 left-3 z-40 w-[calc(100%-24px)] max-w-sm rounded-2xl bg-white p-5 shadow-2xl md:bottom-24 md:left-8">
          <button onClick={() => setSelected(null)} aria-label="關閉" className="absolute right-3 top-3 text-gray-400">✕</button>
          <div className="text-2xl">{selected.icon}</div>
          <h2 className="mt-1 text-xl font-black" style={{ color: "#0d2b26" }}>{selected.name}</h2>
          <div className="mt-1 text-lg font-black" style={{ color: selected.css }}>{selected.price}</div>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">{selected.desc}</p>
          <Link href={selected.href} className="mt-4 inline-block rounded-full px-5 py-2.5 text-sm font-bold text-white" style={{ background: "#14565c" }}>前往了解 →</Link>
        </div>
      )}
      {/* onboarding */}
      {step < 3 && (
        <div className="absolute inset-x-3 bottom-6 z-40 mx-auto max-w-md rounded-2xl bg-white/97 p-4 text-center shadow-2xl md:bottom-auto md:top-6" style={{ background: "rgba(255,255,255,.97)" }}>
          <div className="text-sm font-black" style={{ color: "#14565c" }}>{steps[step]}（{step + 1}/3）</div>
          <div className="mt-3 flex justify-center gap-2">
            <button onClick={() => setStep(3)} className="rounded-full border px-4 py-1.5 text-sm font-bold text-gray-500">略過</button>
            <button onClick={() => setStep(step + 1)} className="rounded-full px-4 py-1.5 text-sm font-bold text-white" style={{ background: "#14565c" }}>{step === 2 ? "開始探索" : "下一步"}</button>
          </div>
        </div>
      )}
      {failed && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="text-2xl font-black" style={{ color: "#14565c" }}>德全島</div>
          <div className="flex max-w-lg flex-wrap justify-center gap-2">
            {SERVICES.map((s) => <Link key={s.id} href={s.href} className="rounded-full bg-white px-4 py-2 text-sm font-bold shadow" style={{ color: "#14565c" }}>{s.icon} {s.name}・{s.price}</Link>)}
          </div>
        </div>
      )}
    </section>
  );
}
