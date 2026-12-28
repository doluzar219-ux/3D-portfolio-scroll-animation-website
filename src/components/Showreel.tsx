import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Slot } from "./ui";
import { PROJECTS } from "@/content";
import { reducedMotion } from "@/lib/scroll";
import { stageRef } from "@/lib/stage";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function Rise({ lines }: { lines: string[] }) {
  return (
    <h2 className="display text-[clamp(42px,12vw,80px)] text-light md:text-[min(7.4vw,13svh)]" aria-label={lines.join(" ")}>
      {lines.map((l, li) => (
        <span key={li} className={`block ${li === 1 ? "text-accent" : ""}`} aria-hidden="true">
          {l.split(" ").map((w, wi) => (
            <span key={wi} className="inline-block whitespace-nowrap">
              {w.split("").map((c, ci) => (
                <span key={ci} className="mask !inline-block align-bottom">
                  <span className="line-in !inline-block">{c}</span>
                </span>
              ))}
              {wi < l.split(" ").length - 1 ? <span className="inline-block w-[0.26em]" /> : null}
            </span>
          ))}
        </span>
      ))}
    </h2>
  );
}

export default function Showreel() {
  const sec = useRef<HTMLElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const frameEl = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const letters = head.current!.querySelectorAll(".line-in");
    const tl = gsap.timeline({ paused: true });
    if (!reducedMotion) {
      gsap.set(letters, { yPercent: 118, rotate: 6, transformOrigin: "0% 100%" });
      tl.to(letters, { yPercent: 0, rotate: 0, duration: 1, ease: "power3.out", stagger: 0.045 });
    }
    const st = ScrollTrigger.create({
      trigger: sec.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const p = self.progress;
        const stage = stageRef.current;
        const prog = clamp((p - 0.1) / 0.82, 0, 1);
        if (stage) {
          stage.showcaseState.progress = prog;
          stage.showcaseState.opacity = smooth(0.1, 0.22, p) * (1 - smooth(0.84, 0.94, p));
        }
        if (scrim.current) scrim.current.style.opacity = (smooth(0.1, 0.22, p) * (1 - smooth(0.84, 0.94, p))).toFixed(3);
        if (slot.current) {
          const v = 1 - smooth(0.05, 0.16, p) + smooth(0.9, 0.98, p);
          slot.current.dataset.visible = clamp(v, 0, 1).toFixed(3);
        }
        if (!reducedMotion) tl.progress(smooth(0.14, 0.4, p) * (1 - smooth(0.82, 0.92, p)));
        if (frameEl.current) {
          const f = Math.round(prog * 143) + 1;
          frameEl.current.textContent = String(f).padStart(4, "0");
        }
        if (bar.current) bar.current.style.transform = `scaleX(${prog.toFixed(3)})`;
      },
    });
    return () => {
      st.kill();
      tl.kill();
      const stage = stageRef.current;
      if (stage) {
        stage.showcaseState.opacity = 0;
      }
    };
  }, []);

  const feat = PROJECTS[0];

  return (
    <section ref={sec} id="showreel" className="relative h-[340svh] bg-dark">
      {/* backdrop: obsidian centre fading through crimson edges, with grain */}
      <div
        className="pointer-events-none sticky top-0 z-0 h-[100svh] overflow-hidden"
        style={{
          maskImage: "linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 72% 68% at 50% 50%, #0a0a0a 0%, #0a0a0a 30%, rgba(255,59,48,0.5) 78%, #ff3b30 118%)",
          }}
        />
        <div className="dotgrid absolute inset-0 opacity-[0.16]" />
      </div>

      <div data-stick="1" className="pointer-events-none sticky top-0 z-10 -mt-[100svh] h-[100svh]">
        {/* scrims keep the copy legible over bright project screens */}
        <div ref={scrim} className="absolute inset-0 opacity-0">
          <div className="absolute inset-x-0 top-0 h-[24svh] bg-gradient-to-b from-dark/80 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[46svh] bg-gradient-to-t from-dark/90 via-dark/55 to-transparent" />
        </div>
        <div className="absolute left-6 top-[7svh] md:left-[4vw] md:top-[8svh]">
          <p className="mono-label text-accent">04 / Showreel</p>
          <p className="mono-label mt-2 text-light/55">
            {feat.title}, {feat.category.toLowerCase()}
          </p>
        </div>
        <div className="absolute right-6 top-[7svh] text-right md:right-[4vw] md:top-[8svh]">
          <p className="mono-label text-light/55">Frame</p>
          <p className="mt-1 font-mono text-[20px] font-medium tabular-nums text-light md:text-[26px]">
            <span ref={frameEl} className="text-accent">
              0001
            </span>
            <span className="text-light/40"> / 0144</span>
          </p>
          <div className="ml-auto mt-3 h-px w-28 bg-light/20">
            <div ref={bar} className="h-full origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>

        <div className="absolute inset-0 flex items-center justify-center">
          <Slot ref={slot} glow={0.55} particles={0.7} calm className="h-[56svh] md:h-[76svh]" />
        </div>

        <div ref={head} className="absolute bottom-[7svh] left-6 md:bottom-[8svh] md:left-[4vw]">
          <Rise lines={["Built frame", "by frame."]} />
        </div>
      </div>
    </section>
  );
}
