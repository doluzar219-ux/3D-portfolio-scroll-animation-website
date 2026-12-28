import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Lines, Slot, useReveals } from "./ui";
import { MACROS } from "@/content";
import { reducedMotion } from "@/lib/scroll";

export default function Closeup() {
  const sec = useRef<HTMLElement>(null);
  useReveals(sec);

  useEffect(() => {
    const el = sec.current!;
    if (reducedMotion) return;
    const tiles = el.querySelectorAll<HTMLElement>(".tile");
    const imgs = el.querySelectorAll<HTMLElement>(".tile-img");
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 65%", end: "bottom bottom", scrub: 0.8 },
      });
      tiles.forEach((t, i) => {
        tl.fromTo(
          t,
          { clipPath: "inset(0% 0% 100% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 0.28, ease: "power2.inOut" },
          0.04 + i * 0.16,
        );
      });
      tl.fromTo(imgs, { scale: 1.55 }, { scale: 1.02, duration: 1, ease: "none" }, 0);
      tl.fromTo(imgs, { yPercent: 6 }, { yPercent: -6, duration: 1, ease: "none" }, 0);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sec} id="details" className="relative h-[190svh] bg-dark md:h-[210svh]">
      <div className="dotgrid pointer-events-none absolute inset-0 opacity-[0.1] [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]" />
      <div data-stick="1" className="sticky top-0 z-10 flex h-[100svh] flex-col items-center px-6 pt-[7svh] md:block md:px-0 md:pt-0">
        <div className="flex w-full items-center justify-center md:absolute md:right-0 md:top-0 md:h-full md:w-[44vw]">
          <Slot yaw={-15} rot={1.5} glow={0.8} gx={-0.06} particles={0.85} idle={0.3} className="h-[34svh] md:h-[76svh]" />
        </div>
        <div className="w-full md:absolute md:left-[4vw] md:top-[9svh] md:w-[52vw]">
          <p data-rv="0" className="mono-label text-accent">
            03 / Details
          </p>
          <Lines
            className="display mt-2 text-[clamp(36px,10vw,60px)] text-light md:text-[min(5.4vw,9.6svh)]"
            lines={["Details that hold", "up under zoom."]}
          />
          <div className="mt-4 grid grid-cols-2 gap-3 md:relative md:mt-[4svh] md:block md:h-[52svh]">
            {MACROS.map((m, i) => (
              <figure
                key={m.caption}
                data-cursor="VIEW"
                className={`tile relative aspect-[5/4] overflow-hidden ring-1 ring-light/15 ${
                  i === 0
                    ? "md:absolute md:left-0 md:top-0 md:w-[min(27vw,50svh)]"
                    : "md:absolute md:left-[min(29vw,54svh)] md:top-[15svh] md:w-[min(24.5vw,44svh)]"
                }`}
                style={{ clipPath: reducedMotion ? undefined : "inset(0% 0% 100% 0%)" }}
              >
                <img
                  src={m.src}
                  alt={i === 0 ? "Macro close-up of the eyes in black and white" : "Macro close-up of a keyboard and code in black and white"}
                  className="tile-img h-full w-full object-cover"
                  draggable={false}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark/70 via-transparent to-transparent" />
                <figcaption className="mono-label absolute bottom-2 left-2 !text-[9.5px] text-light md:bottom-3 md:left-3 md:!text-[10.5px]">
                  {m.caption}
                </figcaption>
                <span className="absolute right-2 top-2 h-2 w-2 bg-accent md:right-3 md:top-3" />
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
