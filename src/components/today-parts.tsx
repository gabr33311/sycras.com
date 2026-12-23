import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { StatusBadge } from "@/components/ui-bits";
import { HIDDEN_MONEY, useMoneyHidden } from "@/hooks/use-money-hidden";
import { currentLocale, displayCustomerName, formatPrice, formatTime } from "@/lib/format";
import { usePrefs } from "@/lib/prefs";
import { cn } from "@/lib/utils";

// Same pieces as the phone app's Diário (sycras-mobile src/components/today-parts.tsx).

export type DayRow = {
  id: string;
  starts_at: string;
  ends_at: string | null;
  customer_name: string;
  service_name: string;
  price_cents: number | null;
  status: "pending" | "confirmed" | "completed" | "cancelled" | "no_show" | "expired";
};

const live = (s: DayRow["status"]) => s === "pending" || s === "confirmed";
const endOf = (r: DayRow) =>
  r.ends_at ? new Date(r.ends_at).getTime() : new Date(r.starts_at).getTime() + 3600000;

function reduced() {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** True one frame after mount, so CSS transitions run from their start values. */
function useShown() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return shown;
}

/** A number that counts up to its value when it first shows (straight to it with reduced motion). */
function useCountUp(target: number, ms = 800) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (reduced()) {
      const id = requestAnimationFrame(() => setV(target));
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

/** The day at a glance: a ring that fills with the bookings done, and the money counting up beside it. */
export function DayRing({ day, currency }: { day: DayRow[]; currency: string }) {
  const { t } = usePrefs();
  const [hidden] = useMoneyHidden();
  const shown = useShown();
  const counted = day.filter((r) => r.status !== "cancelled" && r.status !== "expired");
  const total = counted.length;
  const done = counted.filter((r) => r.status === "completed").length;
  const missed = counted.filter((r) => r.status === "no_show").length;
  const toDo = counted.filter((r) => live(r.status)).length;
  const money = counted
    .filter((r) => r.status !== "no_show")
    .reduce((s, r) => s + (r.price_cents ?? 0), 0);
  const counting = useCountUp(money);
  const R = 32;
  const len = 2 * Math.PI * R;
  const pct = total ? done / total : 0;
  return (
    <Link
      to="/analytics"
      className="surface flex items-center gap-4 p-5 transition-transform active:scale-[0.99]"
    >
      <span className="relative size-20 shrink-0">
        <svg viewBox="0 0 80 80" className="size-20 -rotate-90" aria-hidden>
          <circle cx={40} cy={40} r={R} fill="none" strokeWidth={8} className="stroke-muted" />
          <circle
            cx={40}
            cy={40}
            r={R}
            fill="none"
            strokeWidth={8}
            strokeLinecap="round"
            className="stroke-brand transition-[stroke-dashoffset] delay-150 duration-[900ms] ease-out"
            strokeDasharray={len}
            strokeDashoffset={len * (1 - (shown ? pct : 0))}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-display text-xl font-bold tabular-nums">
          {done}
          <span className="text-[13px] font-semibold text-muted-foreground">/{total}</span>
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold text-muted-foreground">{t("today.billed")}</span>
        <span className="block truncate font-classic text-[30px] font-semibold leading-[38px] tracking-tight tabular-nums">
          {hidden ? HIDDEN_MONEY : formatPrice(counting, currency)}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {t("today.toDo").replace("{n}", String(toDo))}
          {missed
            ? ` · ${t(missed === 1 ? "today.missedOne" : "today.missedMany").replace("{n}", String(missed))}`
            : ""}
        </span>
      </span>
      <ChevronRight className="size-[18px] shrink-0 text-muted-foreground" />
    </Link>
  );
}

/** Monday-first weekday letters, from the current language. */
function weekLetters() {
  const fmt = new Intl.DateTimeFormat(currentLocale(), { weekday: "narrow" });
  // 2024-01-01 was a Monday.
  return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2024, 0, 1 + i)));
}

/** This week in seven bars (bookings per day, today in blue); they grow in when shown. */
export function WeekBars({
  week,
  currency,
}: {
  week: Pick<DayRow, "starts_at" | "status" | "price_cents">[];
  currency: string;
}) {
  const { t } = usePrefs();
  const [hidden] = useMoneyHidden();
  const shown = useShown();
  const counts = Array.from({ length: 7 }, () => 0);
  let money = 0;
  for (const r of week) {
    if (r.status === "cancelled" || r.status === "expired") continue;
    counts[(new Date(r.starts_at).getDay() + 6) % 7]! += 1;
    if (r.status !== "no_show") money += r.price_cents ?? 0;
  }
  const total = counts.reduce((a, b) => a + b, 0);
  const max = Math.max(1, ...counts);
  const today = (new Date().getDay() + 6) % 7;
  const letters = weekLetters();
  return (
    <Link to="/analytics" className="surface block p-5 transition-transform active:scale-[0.99]">
      <span className="flex items-center justify-between gap-3">
        <span className="text-sm font-bold">{t("today.week")}</span>
        <span className="text-xs font-bold text-muted-foreground">
          {t(total === 1 ? "today.apptsOne" : "today.apptsMany").replace("{n}", String(total))} ·{" "}
          {hidden ? HIDDEN_MONEY : formatPrice(money, currency)}
        </span>
      </span>
      <span className="mt-3 flex h-[92px] gap-2">
        {counts.map((n, i) => (
          <span key={i} className="flex flex-1 flex-col items-center gap-1.5">
            <span className="flex w-full flex-1 items-end">
              <span
                className={cn(
                  "block w-full rounded-lg transition-[height] duration-[600ms] ease-out",
                  i === today ? "bg-brand" : "bg-brand/15 dark:bg-brand/25",
                )}
                // An empty day still shows a small stub, so the week keeps its shape.
                style={{
                  height: `${shown ? Math.max(7, (n / max) * 100) : 7}%`,
                  transitionDelay: `${80 + i * 45}ms`,
                }}
              />
            </span>
            <span
              className={cn(
                "text-[11.5px] font-bold uppercase",
                i === today ? "text-brand-ink" : "text-muted-foreground",
              )}
            >
              {letters[i]}
            </span>
          </span>
        ))}
      </span>
    </Link>
  );
}

const DOT: Record<DayRow["status"], string> = {
  pending: "bg-st-pending",
  confirmed: "bg-st-confirmed",
  completed: "bg-st-completed",
  cancelled: "bg-muted-foreground/40",
  no_show: "bg-st-noshow",
  expired: "bg-muted-foreground/40",
};

/** Today's bookings on a line: past ones faded, a blue "now" mark between past and next. */
export function Timeline({
  day,
  tz,
  now,
  onOpen,
}: {
  day: DayRow[];
  tz: string;
  now: number;
  onOpen: (id: string) => void;
}) {
  const { t } = usePrefs();
  // The "now" line goes before the first booking that hasn't started yet, so the times stay in order.
  const nowAt = day.findIndex((r) => new Date(r.starts_at).getTime() > now);
  const showNow = nowAt > 0;
  return (
    <section className="surface py-3 pr-1.5">
      <div className="flex items-center justify-between px-5 pb-1">
        <h2 className="text-sm font-bold">{t("today.list")}</h2>
        <Link
          to="/calendar"
          className="inline-flex h-8 items-center gap-1 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground"
        >
          {t("today.seeCalendar")} <ChevronRight className="size-3.5" />
        </Link>
      </div>
      {day.map((r, i) => {
        const past = endOf(r) <= now;
        const current = !past && new Date(r.starts_at).getTime() <= now && live(r.status);
        const last = i === day.length - 1;
        return (
          <div key={r.id}>
            {showNow && i === nowAt && (
              <div className="flex h-[22px] items-center gap-2.5 pl-5 pr-2.5">
                <span className="w-11 font-display text-xs font-bold tabular-nums text-brand-ink">
                  {formatTime(new Date(now).toISOString(), tz)}
                </span>
                <span className="flex w-4 justify-center">
                  <span className="size-2 rounded-full bg-brand" />
                </span>
                <span className="h-[1.5px] flex-1 rounded bg-brand/60" />
                <span className="text-[11px] font-bold tracking-widest text-brand-ink">
                  {t("today.nowMark")}
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={() => onOpen(r.id)}
              className={cn(
                "flex min-h-[58px] w-full items-center gap-2.5 rounded-2xl pl-5 pr-2 text-left transition-colors hover:bg-muted/50",
                past && "opacity-55",
              )}
            >
              <span className="w-11 shrink-0 font-display text-[13.5px] font-bold tabular-nums">
                {formatTime(r.starts_at, tz)}
              </span>
              <span className="relative flex w-4 self-stretch items-center justify-center">
                <span
                  className={cn(
                    "absolute w-0.5 rounded bg-border",
                    i === 0 ? "top-[22px]" : "top-0",
                    last ? "bottom-[60%]" : "bottom-0",
                  )}
                />
                {current && (
                  <span className="absolute size-3 animate-ping rounded-full bg-brand opacity-50" />
                )}
                <span
                  className={cn(
                    "relative size-3 rounded-full border-2 border-card",
                    current ? "bg-brand" : DOT[r.status],
                  )}
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">
                  {displayCustomerName(r.customer_name)}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {r.service_name}
                  {r.ends_at ? ` · ${t("today.until")} ${formatTime(r.ends_at, tz)}` : ""}
                </span>
              </span>
              <StatusBadge status={r.status} />
            </button>
          </div>
        );
      })}
    </section>
  );
}
