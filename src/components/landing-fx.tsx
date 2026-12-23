import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

// Web Animations everywhere here, like the rest of the landing: CSS animations are cut to 0 ms
// when Windows asks for fewer animations, and these are slow, gentle background moves.
const EASE = "cubic-bezier(.2,.8,.2,1)";

/** Soft blue light drifting behind a section. Purely decorative. */
export function Aurora({ className }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const blobs = box.current?.querySelectorAll<HTMLElement>("[data-blob]");
    const anims = [...(blobs ?? [])].map((b, i) =>
      b.animate(
        [
          { transform: "translate3d(0,0,0) scale(1)" },
          { transform: `translate3d(${i % 2 ? -6 : 7}%, ${i % 2 ? 5 : -6}%, 0) scale(1.12)` },
          { transform: `translate3d(${i % 2 ? 4 : -5}%, ${i % 2 ? -4 : 6}%, 0) scale(.94)` },
          { transform: "translate3d(0,0,0) scale(1)" },
        ],
        { duration: 22000 + i * 5000, iterations: Infinity, easing: "ease-in-out" },
      ),
    );
    return () => anims.forEach((a) => a.cancel());
  }, []);
  return (
    <div
      ref={box}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}
    >
      <div
        data-blob
        className="absolute -top-[18%] left-[8%] h-[70%] w-[55%] rounded-full bg-[#0a6cf0]/25 blur-[110px] dark:bg-[#0a6cf0]/25"
      />
      <div
        data-blob
        className="absolute -top-[6%] right-[2%] h-[60%] w-[45%] rounded-full bg-[#5fb4ff]/35 blur-[110px] dark:bg-[#5fb4ff]/12"
      />
      <div
        data-blob
        className="absolute top-[34%] left-[30%] h-[55%] w-[45%] rounded-full bg-[#8fa2ff]/25 blur-[120px] dark:bg-[#8fa2ff]/10"
      />
    </div>
  );
}

/** A row that scrolls sideways forever. Children are rendered twice so the loop has no seam. */
export function Marquee({ children, seconds = 40 }: { children: ReactNode; seconds?: number }) {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const a = el.animate([{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }], {
      duration: seconds * 1000,
      iterations: Infinity,
    });
    // Slows down under the pointer, so a name can be read.
    const slow = () => a.updatePlaybackRate(0.25);
    const fast = () => a.updatePlaybackRate(1);
    el.addEventListener("pointerenter", slow);
    el.addEventListener("pointerleave", fast);
    return () => {
      a.cancel();
      el.removeEventListener("pointerenter", slow);
      el.removeEventListener("pointerleave", fast);
    };
  }, [seconds]);
  return (
    <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <div ref={track} className="flex w-max gap-3">
        {children}
        <div aria-hidden className="flex gap-3">
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * Everything marked data-reveal inside `root` rises in as it scrolls into view, one after another.
 * data-reveal="scale" grows instead of rising.
 */
export function useReveal(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const els = root.current?.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!els?.length) return;
    const from = (el: HTMLElement) =>
      el.dataset["reveal"] === "scale"
        ? { opacity: 0, transform: "scale(.94)" }
        : { opacity: 0, transform: "translateY(28px)" };
    els.forEach((el) => Object.assign(el.style, from(el)));
    const io = new IntersectionObserver(
      (entries) => {
        let n = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          io.unobserve(el);
          el.animate([from(el), { opacity: 1, transform: "none" }], {
            duration: 800,
            delay: n++ * 80,
            easing: EASE,
            fill: "forwards",
          });
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [root]);
}

/** Moves the element a little slower than the page while scrolling (depth). */
export function useParallax(ref: React.RefObject<HTMLElement | null>, speed = 0.12) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.translate = `0 ${Math.round(window.scrollY * speed)}px`;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [ref, speed]);
}

/** A slow up-and-down float, for the hero phones and cards. */
export function useFloat(ref: React.RefObject<HTMLElement | null>, px = 10, ms = 6000) {
  useEffect(() => {
    const a = ref.current?.animate(
      [
        { transform: "translateY(0)" },
        { transform: `translateY(-${px}px)` },
        { transform: "translateY(0)" },
      ],
      { duration: ms, iterations: Infinity, easing: "ease-in-out" },
    );
    return () => a?.cancel();
  }, [ref, px, ms]);
}
