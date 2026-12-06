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
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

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

/** The client's side: the booking page in a browser window. */
function BrowserShot() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_30px_80px_-30px_rgba(0,0,0,0.35)]">
      <div className="flex items-center gap-1.5 border-b border-border bg-muted/60 px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-neutral-300 dark:bg-neutral-600" />
        <span className="size-2.5 rounded-full bg-neutral-300 dark:bg-neutral-600" />
        <span className="size-2.5 rounded-full bg-neutral-300 dark:bg-neutral-600" />
        <span className="ml-3 truncate rounded-md bg-background px-3 py-1 text-[11px] font-semibold text-muted-foreground">
          sycras.com/barbearia-central
        </span>
      </div>
      <img
        src="/landing/v2/pagina-web.webp"
        alt=""
        width={1180}
        height={470}
        loading="lazy"
        decoding="async"
        className="block h-60 w-full object-cover object-left-top sm:h-auto"
      />
    </div>
  );
}

/** The deposit, as the client and the owner see it. */
function DepositVisual() {
  const { t } = usePrefs();
  return (
    <div className="mx-auto w-full max-w-sm space-y-4 rounded-[2rem] bg-neutral-950 p-6 text-white">
      <div className="rounded-3xl bg-white p-5 text-neutral-900">
        <div className="flex items-center justify-between">
          <span className="text-[15px] font-bold">{t("lp.deposit.card.service")}</span>
          <span className="text-xs font-semibold text-neutral-500">30 min</span>
        </div>
        <p className="mt-1 text-sm font-semibold text-neutral-500">{t("lp.deposit.card.line")}</p>
        <div className="mt-4 rounded-2xl bg-[#1f6fe5] py-3 text-center text-sm font-bold text-white">
          4,50 €
        </div>
      </div>
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
        <span className="flex size-9 items-center justify-center rounded-full bg-white text-neutral-950">
          <Wallet className="size-4" strokeWidth={2.4} />
        </span>
        <span className="text-sm font-semibold">{t("lp.deposit.card.paid")}</span>
      </div>
      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
        <span className="flex size-9 items-center justify-center rounded-full bg-emerald-400 text-neutral-950">
          <RotateCcw className="size-4" strokeWidth={2.4} />
        </span>
        <span className="text-sm font-semibold">{t("lp.deposit.card.refund")}</span>
      </div>
    </div>
  );
}

/** Reminders as they land on the client's phone. */
function RemindersVisual() {
  const { t } = usePrefs();
  const items = [
    {
      icon: Bell,
      title: "lp.reminders.n1.title",
      body: "lp.reminders.n1.body",
      tone: "bg-brand text-white",
    },
    {
      icon: Repeat,
      title: "lp.reminders.n2.title",
      body: "lp.reminders.n2.body",
      tone: "bg-emerald-500 text-white",
    },
    {
      icon: Star,
      title: "lp.reminders.n3.title",
      body: "lp.reminders.n3.body",
      tone: "bg-foreground text-background",
    },
  ] as const;
  return (
    <ul className="mx-auto w-full max-w-sm space-y-3">
      {items.map((n) => (
        <li
          key={n.title}
          className="flex items-start gap-3 rounded-3xl bg-card p-4 shadow-[var(--shadow-soft)]"
        >
          <span
            className={cn("flex size-10 shrink-0 items-center justify-center rounded-2xl", n.tone)}
          >
            <n.icon className="size-[18px]" strokeWidth={2.4} />
          </span>
          <span className="min-w-0">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              SYCRAS
            </span>
            <span className="block text-sm font-bold">{t(n.title)}</span>
            <span className="block text-sm font-medium text-muted-foreground">{t(n.body)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export type Tab = {
  /** The screenshot, when the visual is a phone (the phone pages size it themselves). */
  shot?: string;
  id: string;
  icon: typeof Sun;
  /** Prefix of the texts: `${key}.kicker`, `.title`, `.body`, `.1`…`.3`. */
  key: string;
  points: number;
  visual: () => ReactNode;
  extra?: ReactNode;
};

const phone = (src: string) => () => (
  <Phone src={src} alt="" className="mx-auto w-[58%] max-w-[260px] md:w-[72%] md:max-w-[280px]" />
);

/**
 * All the features in one block: a row of tabs and, for each, a short text and the real screen.
 * Replaces the long list of sections (one screen of scroll instead of ten).
 */
export function useFeatures(demoSlug: string): Tab[] {
  const { t } = usePrefs();
  return [
    {
      id: "pagina",
      icon: Globe,
      key: "lp.share",
      points: 3,
      visual: () => <BrowserShot />,
      // Phones show the page as clients see it on their phone.
      shot: "/landing/v2/pagina.webp",
      extra: (
        <Link
          to="/$slug"
          params={{ slug: demoSlug }}
          data-track="demo_click"
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand-ink underline-offset-4 hover:underline"
        >
          {t("home.demo")} <ArrowRight className="size-4" />
        </Link>
      ),
    },
    {
      id: "agenda",
      icon: CalendarDays,
      key: "lp.agenda",
      points: 3,
      visual: phone("/landing/v2/agenda.webp"),
      shot: "/landing/v2/agenda.webp",
    },
    {
      id: "clientes",
      icon: Users,
      key: "lp.clients",
      points: 3,
      visual: phone("/landing/v2/cliente.webp"),
      shot: "/landing/v2/cliente.webp",
    },
    {
      id: "lembretes",
      icon: Bell,
      key: "lp.reminders",
      points: 3,
      visual: () => <RemindersVisual />,
    },
    { id: "sinal", icon: HandCoins, key: "lp.deposit", points: 4, visual: () => <DepositVisual /> },
    {
      id: "numeros",
      icon: BarChart3,
      key: "lp.stats",
      points: 2,
      visual: phone("/landing/v2/estatisticas.webp"),
      shot: "/landing/v2/estatisticas.webp",
    },
  ];
}

const TAB_MS = 5000;

export function FeatureTabs({ demoSlug }: { demoSlug: string }) {
  const { t } = usePrefs();
  const tabs = useFeatures(demoSlug);
  const [index, setIndex] = useState(0);
  const tab = tabs[index]!;
  const active = tab.id;
  // Each tab stays TAB_MS on screen, then the next one opens; the active pill fills meanwhile.
  // Driven by JS (not a CSS animation) so it also runs with "reduce animations" on.
  // Paused only while the section is off screen or the browser tab is hidden.
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const onScreen = useRef(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (onScreen.current = !!e?.isIntersecting), {
      threshold: 0.3,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    let elapsed = 0;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      if (onScreen.current && !document.hidden) elapsed += now - last;
      last = now;
      if (fill.current) fill.current.style.transform = `scaleX(${Math.min(1, elapsed / TAB_MS)})`;
      if (elapsed >= TAB_MS) setIndex((k) => (k + 1) % tabs.length);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [index, tabs.length]);
  // The dark pill slides under the active tab (Web Animations: not cut by "reduce animations").
  useLayoutEffect(() => {
    const p = pill.current;
    const b = list.current?.querySelectorAll<HTMLElement>("[role=tab]")[index];
    if (!p || !b) return;
    const to = { left: `${b.offsetLeft}px`, top: `${b.offsetTop}px`, width: `${b.offsetWidth}px` };
    if (!p.style.width) Object.assign(p.style, to);
    else {
      const from = { left: p.style.left, top: p.style.top, width: p.style.width };
      Object.assign(p.style, to);
      p.animate([from, to], { duration: 480, easing: "cubic-bezier(.3,1.25,.4,1)" });
    }
  }, [index]);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    panel.current?.animate(
      [
        { opacity: 0, transform: "translateY(14px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 500, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
  }, [index]);
  // Fonts loading or the window resizing move the tabs: put the pill back under the active one.
  const indexRef = useRef(index);
  indexRef.current = index;
  useEffect(() => {
    const l = list.current;
    if (!l) return;
    const ro = new ResizeObserver(() => {
      const b = l.querySelectorAll<HTMLElement>("[role=tab]")[indexRef.current];
      if (b && pill.current)
        Object.assign(pill.current.style, {
          left: `${b.offsetLeft}px`,
          top: `${b.offsetTop}px`,
          width: `${b.offsetWidth}px`,
        });
    });
    l.querySelectorAll("[role=tab]").forEach((b) => ro.observe(b));
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box}>
      <div
        ref={list}
        role="tablist"
        aria-label={t("lp.show.title")}
        className="relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0"
      >
        <span
          ref={pill}
          aria-hidden
          className="absolute h-11 overflow-hidden rounded-full bg-foreground/40"
        >
          <span
            ref={fill}
            className="absolute inset-0 origin-left bg-foreground"
            style={{ transform: "scaleX(0)" }}
          />
        </span>
        {tabs.map((x, i) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            id={`tab-${x.id}`}
            aria-selected={x.id === active}
            aria-controls="painel-funcionalidade"
            onClick={() => setIndex(i)}
            className={cn(
              "relative inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-bold transition-colors",
              x.id === active
                ? "border-transparent text-background"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            <x.icon className="relative size-4" />
            <span className="relative">{t(`${x.key}.kicker`).split("·").pop()?.trim()}</span>
          </button>
        ))}
      </div>

      <div
        id="painel-funcionalidade"
        role="tabpanel"
        aria-labelledby={`tab-${tab.id}`}
        key={tab.id}
        ref={panel}
        className="mt-6 grid items-center gap-6 md:mt-8 md:grid-cols-2 md:gap-14"
      >
        <div>{tab.visual()}</div>
        <div className="text-center md:text-left">
          <h3 className="font-classic text-[2rem] font-semibold leading-[1.1] tracking-[-0.01em] sm:text-[2.6rem]">
            {t(`${tab.key}.title`)}
          </h3>
          <p className="mx-auto mt-4 max-w-md text-base font-medium leading-relaxed text-muted-foreground md:mx-0">
            {t(`${tab.key}.body`)}
          </p>
          <ul className="mx-auto mt-6 max-w-md space-y-3 text-left md:mx-0">
            {Array.from({ length: tab.points }, (_, i) => `${tab.key}.${i + 1}`).map((k) => (
              <li key={k} className="flex items-start gap-3 text-[15px] font-semibold leading-snug">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                  <svg
                    viewBox="0 0 24 24"
                    className="size-3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={3.5}
                    aria-hidden
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </span>
                {t(k)}
              </li>
            ))}
          </ul>
          {tab.extra}
        </div>
      </div>
    </div>
  );
}
