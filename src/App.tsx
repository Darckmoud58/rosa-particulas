import { useEffect, useState } from "react";
import { Scene } from "./components/Scene";

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export default function App() {
  const [playId, setPlayId] = useState(0);
  const [bloom, setBloom] = useState(0);
  const [paused, setPaused] = useState(false);
  const density = Number(new URLSearchParams(window.location.search).get("q") || "1");

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (!paused) {
        const t = Math.min(1, (now - start) / 7800);
        setBloom(easeOutCubic(t));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playId, paused]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === "r" || e.key === "R") {
        setPaused(false);
        setBloom(0);
        setPlayId((n) => n + 1);
      } else if (e.key === "f" || e.key === "F") {
        document.fullscreenElement
          ? void document.exitFullscreen()
          : void document.documentElement.requestFullscreen?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="stage">
      <Scene key={playId} bloom={bloom} density={Math.min(1.4, Math.max(0.35, density))} />
      <div className="hud">
        <header>
          <p className="eyebrow">Mario Glez · WebGL</p>
          <h1>
            Rosa <em>en partículas</em>
          </h1>
          <p className="lede">
            Una floración 3D hecha solo de puntos y shaders. Arrastra para orbitar, scroll para
            acercarte.
          </p>
        </header>
        <div className="bar">
          <p className="hint">Espacio pausa · R reinicia · F pantalla completa</p>
          <div className="actions">
            <button type="button" className="btn" onClick={() => { setPaused(false); setBloom(0); setPlayId((n) => n + 1); }}>
              Florecer
            </button>
            <button type="button" className="btn" onClick={() => setPaused((p) => !p)}>
              {paused ? "Seguir" : "Pausa"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
