import { useEffect, useRef } from "react";
import gsap from "gsap";
import { stageRef } from "@/lib/stage";
import { lockScroll } from "@/lib/scroll";
import portraitUrl from "../assets/portrait.webp";

/** Portrait outline fills with color while a 000 to 100 counter runs, then wipes upward. */
export default function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLImageElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    lockScroll(true);
    const start = performance.now();
    let shown = 0;
    let raf = 0;
    let finished = false;
    let fontsOk = false;
    document.fonts?.ready.then(() => (fontsOk = true));
    if (!document.fonts) fontsOk = true;
    const failSafe = window.setTimeout(() => (fontsOk = true), 4000);

    const loop = () => {
      const now = performance.now();
      const real = Math.min(stageRef.current ? stageRef.current.progress : 1, fontsOk ? 1 : 0.92);
      const timeP = Math.min(1, (now - start) / 1750);
      const target = Math.min(real, timeP);
      shown += (target - shown) * 0.12;
      if (target >= 1 && shown > 0.995) shown = 1;
      if (count.current) count.current.textContent = String(Math.round(shown * 100)).padStart(3, "0");
      if (fill.current) fill.current.style.clipPath = `inset(${100 - shown * 100}% 0% 0% 0%)`;
      if (shown >= 1 && !finished) {
        finished = true;
        const el = root.current!;
        gsap.to(el, {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 1.15,
          ease: "expo.inOut",
          delay: 0.2,
          onComplete: () => {
            el.style.display = "none";
          },
        });
        gsap.delayedCall(0.55, () => {
          lockScroll(false);
          onDone();
        });
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(failSafe);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-dark"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
    >
      <div className="dotgrid absolute inset-0 opacity-40" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,59,48,0.22),transparent)]" />
      <div className="relative h-[36vmin] w-[30vmin] md:h-[42vmin] md:w-[35vmin]">
        <img
          src={portraitUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-20 grayscale"
        />
        <img
          ref={fill}
          src={portraitUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          style={{ clipPath: "inset(100% 0% 0% 0%)" }}
        />
      </div>
      <div className="relative mt-8 flex items-baseline gap-3 font-mono text-light">
        <span ref={count} className="text-4xl font-medium tabular-nums tracking-widest">
          000
        </span>
        <span className="mono-label text-light/50">/ 100</span>
      </div>
      <div className="mono-label relative mt-3 text-light/40">Loading portfolio</div>
    </div>
  );
}
