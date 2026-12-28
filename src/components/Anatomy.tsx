import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Lines, Slot, useReveals } from "./ui";
import { FEATURES } from "@/content";
import { stageRef, type HotspotResult } from "@/lib/stage";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** continuous pose between features: holds on each one, swings between them */
function pose(p: number) {
  const n = FEATURES.length;
  const c = (i: number) => (i + 0.5) / n;
  if (p <= c(0)) return { yaw: FEATURES[0].yaw, pitch: FEATURES[0].pitch };
  if (p >= c(n - 1)) return { yaw: FEATURES[n - 1].yaw, pitch: FEATURES[n - 1].pitch };
  const i = Math.min(n - 2, Math.floor(p * n - 0.5));
  const t = smooth(0.22, 0.78, (p - c(i)) / (c(i + 1) - c(i)));
  return {
    yaw: FEATURES[i].yaw + (FEATURES[i + 1].yaw - FEATURES[i].yaw) * t,
    pitch: FEATURES[i].pitch + (FEATURES[i + 1].pitch - FEATURES[i].pitch) * t,
  };
}

export default function Anatomy() {
  const sec = useRef<HTMLElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const dots = useRef<(HTMLDivElement | null)[]>([]);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const lines = useRef<(SVGLineElement | null)[]>([]);
  const counter = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  useReveals(sec);

  useEffect(() => {
    const state = { p: 0, active: 0 };
    const out: HotspotResult = { x: 0, y: 0, facing: 1 };

    const st = ScrollTrigger.create({
      trigger: sec.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        state.p = self.progress;
        const ps = pose(self.progress);
        if (slot.current) {
          slot.current.dataset.yaw = ps.yaw.toFixed(2);
          slot.current.dataset.pitch = ps.pitch.toFixed(2);
        }
        if (bar.current) bar.current.style.transform = `scaleX(${self.progress.toFixed(3)})`;
      },
      onRefresh: (self) => {
        state.p = self.progress;
      },
    });
    // set the starting pose
    if (slot.current) {
      const ps = pose(0);
      slot.current.dataset.yaw = String(ps.yaw);
      slot.current.dataset.pitch = String(ps.pitch);
    }

    const tick = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const W = document.documentElement.clientWidth;
      const H = window.innerHeight;
      const desktop = W >= 768;
      const active = clamp(Math.floor(state.p * FEATURES.length), 0, FEATURES.length - 1);
      if (active !== state.active) {
        state.active = active;
        if (counter.current) counter.current.textContent = String(active + 1).padStart(2, "0");
      }
      // only project while the section is on screen
      const rect = sec.current?.getBoundingClientRect();
      const onScreen = !!rect && rect.top < H && rect.bottom > 0;
      // the studio backdrop dissolves in and out so no hard seam shows at either end
      if (rect && backdrop.current) {
        const enter = smooth(0, 0.85, 1 - rect.top / H);
        const exit = smooth(0, 0.85, rect.bottom / H);
        backdrop.current.style.opacity = Math.min(enter, exit).toFixed(3);
      }
      FEATURES.forEach((f, i) => {
        const dot = dots.current[i];
        const label = labels.current[i];
        const line = lines.current[i];
        if (!dot || !label || !line) return;
        const on = i === active && onScreen;
        label.dataset.on = on ? "1" : "0";
        if (!on) {
          dot.style.opacity = "0";
          line.style.opacity = "0";
          return;
        }
        stage.project(f.u, f.v, out);
        const vis = smooth(0.12, 0.38, out.facing);
        dot.style.transform = `translate3d(${out.x.toFixed(1)}px, ${out.y.toFixed(1)}px, 0)`;
        dot.style.opacity = vis.toFixed(2);
        if (desktop) {
          const lw = Math.min(W * 0.22, 320);
          const ly = clamp(out.y, H * 0.4, H * 0.76);
          const lh = label.offsetHeight;
          label.style.top = `${(ly - lh / 2).toFixed(1)}px`;
          const ax = f.side === "left" ? W * 0.06 + lw + 18 : W - W * 0.06 - lw - 18;
          line.setAttribute("x1", out.x.toFixed(1));
          line.setAttribute("y1", out.y.toFixed(1));
          line.setAttribute("x2", ax.toFixed(1));
          line.setAttribute("y2", ly.toFixed(1));
          line.style.opacity = (vis * 0.9).toFixed(2);
        } else {
          label.style.top = "";
          line.style.opacity = "0";
        }
      });
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      st.kill();
    };
  }, []);

  return (
    <section ref={sec} id="stack" className="relative h-[460svh] bg-dark">
      {/* backdrop, sticky so it stays during the pin */}
      <div ref={backdrop} className="pointer-events-none sticky top-0 z-0 h-[100svh] overflow-hidden opacity-0">
        <div
          className="absolute inset-x-0 top-0 h-full"
          style={{
            background:
              "conic-gradient(from 180deg at 50% -6%, transparent 156deg, rgba(255,59,48,0.14) 170deg, rgba(255,59,48,0.34) 180deg, rgba(255,59,48,0.14) 190deg, transparent 204deg)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse 50% 46% at 50% 0%, rgba(255,59,48,0.34), transparent 70%)" }}
        />
        <div className="dotgrid absolute inset-0 opacity-[0.34] [mask-image:radial-gradient(ellipse_70%_75%_at_50%_45%,black,transparent)]" />
        <div
          className="absolute inset-x-0 bottom-0 h-[34svh]"
          style={{ background: "radial-gradient(ellipse 62% 100% at 50% 100%, rgba(255,59,48,0.32), transparent 72%)" }}
        />
        <div className="absolute inset-x-[12%] bottom-[11svh] h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
      </div>

      {/* UI overlay */}
      <div data-stick="1" className="pointer-events-none sticky top-0 z-10 -mt-[100svh] h-[100svh]">
        <div className="absolute left-6 top-[6.5svh] md:left-[4vw] md:top-[8svh]">
          <p data-rv="0" className="mono-label text-accent">
            02 / Anatomy
          </p>
          <Lines
            className="display mt-2 text-[clamp(34px,9vw,56px)] text-light md:text-[min(4.4vw,8svh)]"
            lines={["Anatomy of", "a builder."]}
          />
        </div>
        <div className="absolute right-6 top-[7svh] text-right md:right-[4vw] md:top-[8.5svh]">
          <div className="display text-[clamp(30px,8vw,48px)] leading-none text-light md:text-[min(3.4vw,6svh)]">
            <span ref={counter} className="text-accent">
              01
            </span>
            <span className="text-light/35"> / {String(FEATURES.length).padStart(2, "0")}</span>
          </div>
          <div className="ml-auto mt-3 h-px w-24 bg-light/15">
            <div ref={bar} className="h-full origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>

        <div className="absolute inset-0 flex items-center justify-center">
          <Slot
            ref={slot}
            yaw={FEATURES[0].yaw}
            pitch={FEATURES[0].pitch}
            glow={0.62}
            particles={0.8}
            calm
            className="mt-[-6svh] h-[52svh] md:mt-0 md:h-[76svh]"
          />
        </div>

        <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
          {FEATURES.map((f, i) => (
            <line
              key={f.title}
              ref={(el) => {
                lines.current[i] = el;
              }}
              stroke="#ff3b30"
              strokeWidth="1"
              style={{ opacity: 0, transition: "opacity 0.4s" }}
            />
          ))}
        </svg>

        {FEATURES.map((f, i) => (
          <div key={f.title}>
            <div
              ref={(el) => {
                dots.current[i] = el;
              }}
              className="absolute left-0 top-0 h-0 w-0"
              style={{ opacity: 0, transition: "opacity 0.35s" }}
            >
              <span className="absolute -left-[7px] -top-[7px] h-[14px] w-[14px] rounded-full bg-accent shadow-[0_0_20px_4px_rgba(255,59,48,0.7)]" />
              <span className="hot-ring absolute -left-[7px] -top-[7px] h-[14px] w-[14px] rounded-full border border-accent" />
            </div>
            <div
              ref={(el) => {
                labels.current[i] = el;
              }}
              data-on="0"
              className={`absolute inset-x-6 bottom-[5svh] text-center opacity-0 transition-all duration-500 data-[on=1]:opacity-100 md:bottom-auto md:w-[min(22vw,320px)] md:text-left md:data-[on=0]:translate-y-3 ${
                f.side === "left" ? "md:left-[6vw] md:right-auto" : "md:left-auto md:right-[6vw]"
              }`}
            >
              <span className="mono-label text-accent">0{i + 1}</span>
              <h3 className="display mt-1 text-[clamp(30px,8vw,40px)] text-light md:text-[min(2.8vw,5svh)]">{f.title}</h3>
              <p className="mx-auto mt-2 max-w-[34ch] text-[14.5px] leading-snug text-light/65 md:mx-0">{f.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
