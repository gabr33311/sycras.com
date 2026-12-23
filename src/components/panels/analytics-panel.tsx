import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ErrorState, LoadingRows, StatCard } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { useMyBusiness } from "@/hooks/use-business";
import { currentLocale, formatPrice } from "@/lib/format";
import { usePrefs } from "@/lib/prefs";
import { ProLock } from "@/components/pro-lock";
import { useHasPro } from "@/hooks/use-subscription";
import { HIDDEN_MONEY, useMoneyHidden } from "@/hooks/use-money-hidden";

const PERIODS = [
  { id: "today", days: 0 },
  { id: "7", days: 7 },
  { id: "30", days: 30 },
  { id: "all", days: null },
] as const;

type PeriodId = (typeof PERIODS)[number]["id"];

export function AnalyticsPanel() {
  const { business } = useMyBusiness();
  const { t } = usePrefs();
  const [chosen, setPeriod] = useState<PeriodId>("30");
  const hasPro = useHasPro();
  const [moneyHidden, setMoneyHidden] = useMoneyHidden();
  // Full statistics are a paid Pro extra: the free trial sees today only.
  const locked = hasPro === false;
  const period: PeriodId = locked ? "today" : chosen;
  const days = PERIODS.find((p) => p.id === period)!.days;
  const money = (cents: number) => (moneyHidden ? HIDDEN_MONEY : formatPrice(cents, currency));

  // The last 90 days, whatever the period: weekly revenue, busiest hours, clients who came back.
  const { data: trend } = useQuery({
    queryKey: ["analytics-trend", business?.id],
    enabled: !!business && !locked,
    queryFn: async () => {
      const { data: rows } = await supabase
        .from("appointments")
        .select("starts_at, price_cents, customer_id")
        .eq("business_id", business!.id)
        .in("status", ["completed", "confirmed"])
        .gte("starts_at", new Date(Date.now() - 90 * 86400000).toISOString())
        .lte("starts_at", new Date().toISOString())
        .limit(5000);
      return rows ?? [];
    },
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["analytics", business?.id, period],
    enabled: !!business,
    queryFn: async () => {
      const from =
        days === 0
          ? new Date(new Date().setHours(0, 0, 0, 0)).toISOString()
          : days
            ? new Date(Date.now() - days * 86400000).toISOString()
            : null;

      let apptQuery = supabase
        .from("appointments")
        .select("service_name, price_cents, status, created_at, staff_id, source")
        .eq("business_id", business!.id)
        .limit(2000);
      if (from) apptQuery = apptQuery.gte("created_at", from);

      let viewQuery = supabase
        .from("page_views")
        .select("id", { count: "exact", head: true })
        .eq("business_id", business!.id);
      if (from) viewQuery = viewQuery.gte("created_at", from);

      const staffQuery = supabase.from("staff").select("id, name").eq("business_id", business!.id);

      const results = await Promise.all([apptQuery, viewQuery, staffQuery]);
      const failed = results.find((r) => r.error);
      if (failed) throw failed.error;
      const [{ data: appts }, { count: views }, { data: staff }] = results;
      return { appts: appts ?? [], views: views ?? 0, staff: staff ?? [] };
    },
  });

  const rows = data?.appts ?? [];
  const views = data?.views ?? 0;
  const bookings = rows.length;
  // Conversion only makes sense for bookings that came through the public page.
  const onlineBookings = rows.filter((r) => r.source !== "manual").length;
  const conversion = views > 0 ? Math.min(100, (onlineBookings / views) * 100) : null;
  const percent = (v: number) =>
    new Intl.NumberFormat(currentLocale(), { style: "percent", maximumFractionDigits: 1 }).format(
      v / 100,
    );

  // Revenue counts what is done or still booked; the "completed" card only what is done.
  const done = rows.filter((r) => r.status === "completed" || r.status === "confirmed");
  const completed = rows.filter((r) => r.status === "completed").length;
  const revenue = done.reduce((s, r) => s + r.price_cents, 0);
  const avgTicket = done.length > 0 ? Math.round(revenue / done.length) : 0;
  const cancelled = rows.filter((r) => r.status === "cancelled").length;
  const noShow = rows.filter((r) => r.status === "no_show").length;

  const staffNames = new Map((data?.staff ?? []).map((s) => [s.id, s.name]));
  const byStaff = Object.entries(
    done.reduce<Record<string, { count: number; cents: number }>>((acc, r) => {
      const key = r.staff_id ?? "none";
      const cur = acc[key] ?? { count: 0, cents: 0 };
      cur.count += 1;
      cur.cents += r.price_cents;
      acc[key] = cur;
      return acc;
    }, {}),
  ).sort((a, b) => b[1].cents - a[1].cents);
  const staffMax = byStaff[0]?.[1].cents ?? 1;

  const byService = Object.entries(
    done.reduce<Record<string, { count: number; cents: number }>>((acc, r) => {
      const cur = acc[r.service_name] ?? { count: 0, cents: 0 };
      cur.count += 1;
      cur.cents += r.price_cents;
      acc[r.service_name] = cur;
      return acc;
    }, {}),
  ).sort((a, b) => b[1].cents - a[1].cents);

  const max = byService[0]?.[1].cents ?? 1;
  const currency = business?.currency ?? "EUR";

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {PERIODS.map((p) => (
          <Button
            key={p.id}
            size="sm"
            variant={period === p.id ? "default" : "outline"}
            disabled={locked && p.id !== "today"}
            onClick={() => setPeriod(p.id)}
          >
            {locked && p.id !== "today" && <Lock className="size-3.5" />}
            {t(`pf.an.period.${p.id}`)}
          </Button>
        ))}
        <Button
          size="sm"
          variant="ghost"
          className="ml-auto"
          onClick={() => setMoneyHidden(!moneyHidden)}
          aria-label={moneyHidden ? t("money.show") : t("money.hide")}
          title={moneyHidden ? t("money.show") : t("money.hide")}
        >
          {moneyHidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </Button>
      </div>
      {locked && <ProLock text={t("sub.only.stats")} className="mb-4" />}

      {isLoading ? (
        <LoadingRows rows={3} />
      ) : isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : (
        <>
          <div className="animate-stagger grid grid-cols-2 gap-3">
            <StatCard label={t("pf.an.views")} value={views} dimmed={views === 0} />
            <StatCard label={t("pf.an.bookings")} value={bookings} dimmed={bookings === 0} />
          </div>

          {/* Conversion in one place: the rate, what it is made of, and the bar. */}
          <section className="surface mt-3 p-5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-bold">{t("pf.an.conversion")}</span>
              <span className="font-display text-2xl font-bold tabular-nums">
                {conversion === null ? "—" : percent(conversion)}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {conversion === null
                ? t("pf.an.noViews")
                : t("pf.an.conversionHint")
                    .replace("{booked}", String(onlineBookings))
                    .replace("{views}", String(views))}
            </p>
            {conversion !== null && (
              <div className="mt-3 h-2.5 rounded-full bg-muted">
                <div
                  className="h-2.5 rounded-full bg-brand transition-all"
                  style={{ width: `${Math.max(2, conversion)}%` }}
                />
              </div>
            )}
          </section>

          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="col-span-2 lg:col-span-4">
              <StatCard label={t("pf.an.revenue")} value={money(revenue)} />
            </div>
            <StatCard label={t("pf.an.completed")} value={completed} dimmed={completed === 0} />
            <StatCard label={t("pf.an.avgTicket")} value={money(avgTicket)} />
            <StatCard label={t("pf.an.cancellations")} value={cancelled} dimmed={cancelled === 0} />
            <StatCard label={t("pf.an.noShows")} value={noShow} dimmed={noShow === 0} />
          </div>

          {!locked && trend && (
            <Trends rows={trend} money={money} tz={business?.timezone ?? "Europe/Lisbon"} />
          )}

          {!locked && (
            <section className="surface mt-6 p-5">
              <h2 className="text-base font-bold">{t("pf.an.byStaff")}</h2>
              {byStaff.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">{t("pf.an.noData")}</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {byStaff.map(([id, v]) => (
                    <li key={id}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="truncate font-bold">
                          {staffNames.get(id) ?? t("pf.an.noData")}
                        </span>
                        <span className="tabular-nums text-muted-foreground">
                          {v.count} · {money(v.cents)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 rounded-full bg-muted">
                        <div
                          className="h-2 rounded-full bg-brand"
                          style={{ width: `${Math.max(4, (v.cents / staffMax) * 100)}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {!locked && (
            <section className="surface mt-6 p-5">
              <h2 className="text-base font-bold">{t("pf.an.topServices")}</h2>
              {byService.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">{t("pf.an.noData")}</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {byService.slice(0, 8).map(([name, v]) => (
                    <li key={name}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="truncate font-bold">{name}</span>
                        <span className="tabular-nums text-muted-foreground">
                          {v.count} · {money(v.cents)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 rounded-full bg-muted">
                        <div
                          className="h-2 rounded-full bg-brand"
                          style={{ width: `${Math.max(4, (v.cents / max) * 100)}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </>
      )}
    </>
  );
}

/** Same three cards as the app's statistics: revenue per week, busiest hours, clients who came back. */
function Trends({
  rows,
  money,
  tz,
}: {
  rows: { starts_at: string; price_cents: number | null; customer_id: string | null }[];
  money: (cents: number) => string;
  tz: string;
}) {
  const { t } = usePrefs();
  const [now] = useState(() => Date.now());
  const WEEKS = 8;
  const weekMs = 7 * 86400000;
  const hourOf = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hour12: false, timeZone: tz });
  const weeks = Array.from({ length: WEEKS }, () => 0);
  const hours = Array.from({ length: 24 }, () => 0);
  const perClient = new Map<string, number>();
  for (const r of rows) {
    const at = new Date(r.starts_at);
    const w = Math.floor((now - at.getTime()) / weekMs);
    if (w < WEEKS) weeks[WEEKS - 1 - w]! += r.price_cents ?? 0;
    hours[Number(hourOf.format(at)) % 24]! += 1;
    if (r.customer_id) perClient.set(r.customer_id, (perClient.get(r.customer_id) ?? 0) + 1);
  }
  const maxW = Math.max(1, ...weeks);
  const open = hours.map((n, h) => [h, n] as const).filter(([, n]) => n > 0);
  const first = open[0]?.[0] ?? 9;
  const last = open.at(-1)?.[0] ?? 19;
  const span = hours.slice(first, last + 1);
  const maxH = Math.max(1, ...span);
  const best = span.indexOf(maxH) + first;
  const clients = perClient.size;
  const back = [...perClient.values()].filter((n) => n > 1).length;
  const pct = clients ? Math.round((back / clients) * 100) : 0;
  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-3">
      <section className="surface p-5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-bold">{t("pf.an.weekly")}</h2>
          <span className="text-xs text-muted-foreground">{t("pf.an.last8")}</span>
        </div>
        <div className="mt-3 flex h-28 items-end gap-1.5">
          {weeks.map((v, i) => (
            <span
              key={i}
              className={
                i === WEEKS - 1
                  ? "flex-1 rounded-md bg-brand"
                  : "flex-1 rounded-md bg-brand/15 dark:bg-brand/25"
              }
              style={{ height: `${Math.max(4, (v / maxW) * 100)}%` }}
            />
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {t("pf.an.weeklyLine")
            .replace("{now}", money(weeks[WEEKS - 1]!))
            .replace("{prev}", money(weeks[WEEKS - 2]!))}
        </p>
      </section>

      {open.length > 0 && (
        <section className="surface p-5">
          <h2 className="text-base font-bold">{t("pf.an.hours")}</h2>
          <div className="mt-3 flex gap-1">
            {span.map((n, i) => (
              <span key={i} className="flex flex-1 flex-col items-center gap-1">
                <span
                  className="h-8 w-full rounded-md bg-brand"
                  style={{ opacity: 0.12 + 0.88 * (n / maxH) }}
                />
                <span className="h-3 text-[10px] text-muted-foreground">
                  {(first + i) % 2 === 0 ? `${first + i}h` : ""}
                </span>
              </span>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {t("pf.an.hoursLine").replace("{h}", String(best))}
          </p>
        </section>
      )}

      <section className="surface flex items-center gap-4 p-5">
        <span className="font-classic text-[34px] font-semibold leading-[42px] text-brand-ink">
          {pct}%
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-bold">{t("pf.an.returning")}</span>
          <span className="block text-xs text-muted-foreground">
            {t("pf.an.returningLine")
              .replace("{back}", String(back))
              .replace("{all}", String(clients))}
          </span>
        </span>
      </section>
    </div>
  );
}
