import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Bell,
  CalendarDays,
  Globe,
  HandCoins,
  Repeat,
  RotateCcw,
  Star,
  Sun,
  Users,
  Wallet,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { usePrefs } from "@/lib/prefs";
import { cn } from "@/lib/utils";

/** A real screenshot of the app inside a phone frame. */
export function Phone({
  src,
  alt,
  className,
  eager,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[1.5rem] border-[5px] border-neutral-900 bg-neutral-900 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.45)] dark:border-neutral-700",
        className,
      )}
    >
      <img
        src={src}
        alt={alt}
        width={640}
        height={1327}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
        className="block h-auto w-full rounded-[1.15rem]"
      />
    </div>
  );
}

/**
 * 14 seconds of the real app (a booking confirmed, the agenda, a new booking), silent and looping.
 * People who asked for less motion see the still picture instead.
 */
export function AppVideo({ className, label }: { className?: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.pause();
      return;
    }
    void v.play().catch(() => {});
  }, []);
  return (
    <video
      ref={ref}
      src="/landing/v2/app.mp4"
      poster="/landing/v2/app-poster.webp"
      width={480}
      height={994}
      muted
      loop
      playsInline
      autoPlay
      preload="metadata"
      aria-label={label}
      className={className}
    />
  );
}

/** The Diário screen in a phone frame, with notifications dropping in at the top. */
export function PhoneDiario({ label }: { label: string }) {
  return (
    <div className="relative overflow-hidden rounded-[1.5rem] border-[5px] border-neutral-900 bg-neutral-900 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.45)] dark:border-neutral-700">
      <img
        src="/landing/v2/diario.webp"
        alt={label}
        width={480}
        height={994}
        fetchPriority="high"
        decoding="async"
        className="block h-auto w-full rounded-[1.15rem]"
      />
      <HeroPings />
    </div>
  );
}

const PINGS = [
  ["new", "Rui Santos", "Corte", "15:00"],
  ["confirmed", "Joana Pires", "Corte + Barba", "16:30"],
  ["reminder", "Pedro Alves", "Barba", "10:00"],
  ["new", "Sara Matos", "Madeixas", "11:30"],
  ["new", "Tiago Rocha", "Degradê", "17:15"],
  ["reminder", "Inês Costa", "Corte", "09:30"],
  ["confirmed", "Miguel Sousa", "Barba", "18:00"],
  ["new", "Carla Nunes", "Brushing", "14:45"],
] as const;
const PING_TITLE = {
  new: "home.live.notif",
  confirmed: "home.float.confirmed",
  reminder: "lp.hero.n2.title",
} as const;

/** Phone notifications dropping in from the top of the screen, different people at uneven intervals. */
function HeroPings() {
  const { t } = usePrefs();
  const box = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    // Web Animations, so it still moves when Windows asks for reduced animations (CSS ones get cut).
    // Like a phone banner: drops from behind the top edge of the screen and goes back up.
    const show = [
      { transform: "translateY(-130%) scale(.96)", opacity: 0.6 },
      { transform: "translateY(0) scale(1)", opacity: 1 },
    ];
    let timer = 0;
    let last = 0;
    const step = () => {
      let k = Math.floor(Math.random() * PINGS.length);
      if (k === last) k = (k + 1) % PINGS.length;
      last = k;
      setN(k);
      el.animate(show, { duration: 550, easing: "cubic-bezier(.22,1.2,.36,1)", fill: "forwards" });
      timer = window.setTimeout(
        () => {
          el.animate([...show].reverse(), {
            duration: 380,
            easing: "cubic-bezier(.4,0,1,1)",
            fill: "forwards",
          });
          timer = window.setTimeout(step, 1500 + Math.random() * 3500);
        },
        2600 + Math.random() * 900,
      );
    };
    timer = window.setTimeout(step, 1200);
    return () => window.clearTimeout(timer);
  }, []);
  const [kind, who, svc, at] = PINGS[n]!;
  return (
    <div
      ref={box}
      aria-hidden
      className="pointer-events-none absolute inset-x-2 top-2 z-10 flex items-center gap-2.5 rounded-2xl bg-[#2a2a2e]/95 p-2.5 text-white opacity-0 shadow-[0_14px_30px_-12px_rgba(0,0,0,.8)] backdrop-blur"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand font-display text-base font-extrabold">
        S
      </span>
      <span className="min-w-0 text-left leading-tight">
        <span className="block text-[11px] font-bold">SYCRAS · {t(PING_TITLE[kind])}</span>
        <span className="block truncate text-[12px] text-white/80">
          {who} · {svc} · {at}
        </span>
      </span>
    </div>
  );
}
