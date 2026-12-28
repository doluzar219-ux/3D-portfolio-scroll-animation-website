import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Slot } from "./ui";
import { PROJECTS, type Project } from "@/content";
import { reducedMotion, scrollState } from "@/lib/scroll";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const mod = (n: number, m: number) => ((n % m) + m) % m;

const POS = [
  "md:col-span-6 md:col-start-1",
  "md:col-span-5 md:col-start-8 md:mt-[14svh]",
  "md:col-span-5 md:col-start-2",
  "md:col-span-6 md:col-start-7 md:mt-[9svh]",
  "md:col-span-7 md:col-start-3",
];

function MarqueeText({ outline }: { outline?: boolean }) {
  const words = outline ? ["Projects", "2024 to 2026"] : ["Selected work", "Five stories"];
  return (
    <>
      {[0, 1].map((k) => (
        <div key={k} data-copy className="flex shrink-0 items-center">
          {words.concat(words).map((w, i) => (
            <span key={i} className="flex items-center">
              <span className={outline ? "stroke-text" : "text-dark"}>{w}</span>
              <span
                className={`mx-[2.6vw] inline-block h-[0.12em] w-[0.12em] ${outline ? "bg-light" : "bg-light"}`}
                aria-hidden="true"
              />
            </span>
          ))}
        </div>
      ))}
    </>
  );
}

export default function Gallery({ onOpen }: { onOpen: (p: Project) => void }) {
  const sec = useRef<HTMLElement>(null);
  const zone = useRef<HTMLDivElement>(null);
  const row1 = useRef<HTMLDivElement>(null);
  const row2 = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sec.current!;
    const frames = Array.from(el.querySelectorAll<HTMLElement>("[data-frame]"));
    const skews = frames.map((f) => f.querySelector<HTMLElement>(".frame-skew")!);
    let w1 = 1;
    let w2 = 1;
    const measure = () => {
      const c1 = row1.current?.querySelector<HTMLElement>("[data-copy]");
      const c2 = row2.current?.querySelector<HTMLElement>("[data-copy]");
      w1 = c1?.offsetWidth || 1;
      w2 = c2?.offsetWidth || 1;
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);

    let skew = 0;
    const tick = (time: number) => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -300 || rect.top > window.innerHeight + 300) return;
      skew += (clamp(scrollState.velocity * -0.3, -9, 9) - skew) * 0.1;
      const base = scrollState.y * 0.5 + (reducedMotion ? 0 : time * 42);
      gsap.set(row1.current, { x: -mod(base, w1), skewX: skew });
      gsap.set(row2.current, { x: mod(base, w2) - w2, skewX: skew });
      skews.forEach((s) => gsap.set(s, { skewY: skew * 0.45 }));
    };
    gsap.ticker.add(tick);

    const ctx = gsap.context(() => {
      if (reducedMotion) return;
      frames.forEach((f, i) => {
        const tilt = f.querySelector(".frame-tilt");
        const img = f.querySelector(".frame-img");
        const dir = i % 2 === 0 ? 1 : -1;
        gsap.fromTo(
          tilt,
          {
            rotateX: 26,
            rotateY: 17 * dir,
            scale: 0.84,
            y: 90,
            transformPerspective: 1300,
            transformOrigin: dir > 0 ? "0% 60%" : "100% 60%",
          },
          {
            rotateX: 0,
            rotateY: 0,
            scale: 1,
            y: 0,
            ease: "power2.out",
            scrollTrigger: { trigger: f, start: "top 98%", end: "top 40%", scrub: 0.7 },
          },
        );
        gsap.fromTo(
          img,
          { yPercent: -7, scale: 1.15 },
          {
            yPercent: 7,
            scale: 1.15,
            ease: "none",
            scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    }, el);

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", measure);
      ctx.revert();
    };
  }, []);

  return (
    <section ref={sec} id="work" className="relative bg-accent">
      {/* seam from the dark showreel into the crimson ground */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[40svh] bg-gradient-to-b from-dark via-dark/50 to-transparent" />
      <div className="dotgrid pointer-events-none absolute inset-0 z-0 opacity-30 mix-blend-multiply [background-image:radial-gradient(rgba(10,10,10,0.5)_1px,transparent_1.3px)] [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_90%,transparent)]" />

      {/* marquee scene: portrait parks in front of the two giant rows */}
      <div className="relative h-[165svh]">
        <div data-stick="1" ref={zone} className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-clip">
          <div className="absolute left-6 top-[8svh] md:left-[4vw]">
            <p className="mono-label text-dark">05 / Work</p>
          </div>
          <div className="absolute right-6 top-[8svh] text-right md:right-[4vw]">
            <p className="mono-label text-dark/70">Open a frame for the details</p>
          </div>
          <div
            ref={row1}
            className="marquee-row display flex w-max whitespace-nowrap text-[26vw] leading-[0.95] md:text-[17vw]"
          >
            <MarqueeText />
          </div>
          <div
            ref={row2}
            className="marquee-row display mt-[1vw] flex w-max whitespace-nowrap text-[26vw] leading-[0.95] md:text-[17vw]"
          >
            <MarqueeText outline />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Slot
              bg="accent"
              glow={0.55}
              yaw={-6}
              particles={0.8}
              dust
              idle={0.4}
              className="h-[62svh] md:h-[84svh]"
            />
          </div>
        </div>
      </div>

      {/* framed project showcases */}
      <div className="relative z-[1] grid grid-cols-1 gap-y-[9svh] px-6 pb-[34svh] pt-[2svh] md:grid-cols-12 md:gap-x-[2vw] md:gap-y-[13svh] md:px-[4vw]">
        {PROJECTS.map((p, i) => (
          <figure key={p.title} data-frame className={`relative ${POS[i]}`}>
            <div className="frame-skew">
              <div className="frame-tilt will-change-transform">
                <button
                  onClick={() => onOpen(p)}
                  data-cursor="VIEW"
                  aria-label={`Open project ${p.title}`}
                  className="proj-frame block aspect-[16/10] w-full text-left"
                >
                  <img
                    src={p.image}
                    alt={`${p.title}: ${p.blurb}`}
                    className="frame-img absolute inset-0 h-full w-full object-cover"
                    draggable={false}
                  />
                  <span className="absolute left-0 top-0 z-[3] bg-frame px-2.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.18em] text-accent">
                    {String(i + 1).padStart(2, "0")} / {String(PROJECTS.length).padStart(2, "0")}
                  </span>
                </button>
              </div>
              <figcaption className="mt-4 flex items-end justify-between gap-4 text-dark">
                <div>
                  <h3 className="display text-[clamp(30px,3.2vw,54px)]">{p.title}</h3>
                  <p className="mt-1 max-w-[38ch] text-[14px] leading-snug text-dark/75">{p.blurb}</p>
                </div>
                <p className="mono-label shrink-0 pb-1 !text-[10px] text-dark/70">
                  {p.category} · {p.year}
                </p>
              </figcaption>
            </div>
          </figure>
        ))}
      </div>

      {/* seam from crimson into the light contact ground */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[30svh] bg-gradient-to-b from-accent to-light" />
    </section>
  );
}
