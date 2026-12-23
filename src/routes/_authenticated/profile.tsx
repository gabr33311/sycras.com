import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { usePrefs } from "@/lib/prefs";
import { useEffect, useState, type ComponentType } from "react";
import { useSubscription } from "@/hooks/use-subscription";
import type { Access } from "@/lib/subscription";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/ui-bits";
import { useMediaQuery } from "@/hooks/use-media-query";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PageTour } from "@/components/page-tour";
import { initials, weekdaysShort, currentLocale } from "@/lib/format";
import { pageScore } from "@/lib/page-score";
import { useMyBusiness, type Business } from "@/hooks/use-business";
import { useLogoUrl } from "@/hooks/use-logo";
import { ShareSheet } from "@/components/share-sheet";
import { BusinessPagePanel } from "@/components/panels/business-page-panel";
import { ServicesPanel } from "@/components/panels/services-panel";
import { TeamPanel } from "@/components/panels/team-panel";
import { AvailabilityPanel } from "@/components/panels/availability-panel";
import { RulesPanel } from "@/components/panels/rules-panel";
import {
  AlertCircle,
  ArrowLeft,
  CalendarOff,
  ChevronRight,
  Clock,
  Crown,
  Globe,
  IdCard,
  MessageCircle,
  Scissors,
  Settings,
  Share2,
  SlidersHorizontal,
  Users,
} from "lucide-react";

const SECTION_IDS = [
  "info",
  "page",
  "share",
  "services",
  "team",
  "hours",
  "timeoff",
  "rules",
  "reminders",
  "loyalty",
  "analytics",
  "settings",
] as const;
type SectionId = (typeof SECTION_IDS)[number];

export const Route = createFileRoute("/_authenticated/profile")({
  validateSearch: z.object({ section: z.enum(SECTION_IDS).optional() }),
  head: () => ({
    meta: [
      { title: "Negócio — SYCRAS" },
      {
        name: "description",
        content: "Business, services, team, hours and stats in one place.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProfilePage,
});

/** The eight settings, as in the phone app's Negócio list. */
const ROWS = [
  { id: "page", icon: Globe },
  { id: "services", icon: Scissors },
  { id: "team", icon: Users },
  { id: "hours", icon: Clock },
  { id: "timeoff", icon: CalendarOff },
  { id: "rules", icon: SlidersHorizontal },
  { id: "reminders", icon: MessageCircle },
  { id: "loyalty", icon: IdCard },
] as const satisfies readonly { id: SectionId; icon: ComponentType<{ className?: string }> }[];
type Shown = (typeof ROWS)[number]["id"];

/** Old links (and merged sections) open the row they belong to now. */
const ALIASES: Partial<Record<SectionId, Shown>> = {
  info: "page",
  share: "page",
  analytics: "page",
  settings: "page",
};

/** What each section is about, under its title on wide screens. */
const DESC: Record<Shown, string> = {
  page: "pf.s.info.desc",
  services: "pf.t.services.desc",
  team: "pf.t.services.desc",
  hours: "pf.t.hours.desc",
  timeoff: "pf.t.hours.desc",
  rules: "pf.t.rules.desc",
  reminders: "pf.t.rules.desc",
  loyalty: "pf.t.rules.desc",
};

/**
 * "Negócio", as in the phone app: the business and its link with "Partilhar", one warning
 * when something holds bookings back, the eight settings as one list, and the plan as a white
 * bar. On computers the list stays on the left and the open setting fills the right.
 */
function ProfilePage() {
  const { t } = usePrefs();
  const navigate = useNavigate();
  const { section } = Route.useSearch();
  // The open section lives in the URL: the phone's back button closes it.
  const setSection = (id: SectionId | null) =>
    void navigate({ to: "/profile", search: id ? { section: id } : {} });
  const shown: Shown = !section ? "page" : (ALIASES[section] ?? (section as Shown));
  const isPhone = !useMediaQuery("(min-width: 768px)");
  const { business } = useMyBusiness();
  const logoUrl = useLogoUrl(business?.logo_url);
  const summary = useManageSummary(business);
  const { access } = useSubscription();
  const [sharing, setSharing] = useState(false);
  const qc = useQueryClient();
  // Back on the menu after editing something: refresh the live states.
  useEffect(() => {
    if (!section) void qc.invalidateQueries({ queryKey: ["manage-summary"] });
  }, [section, qc]);

  const label = (id: Shown) => t(`mg8.${id}`);
  const warning = summary.warning;

  return (
    <AppShell>
      <PageHeader
        title={section && isPhone ? label(shown) : t("pf.manage.title")}
        action={
          !section || !isPhone ? (
            <button
              type="button"
              data-tour="manage-settings"
              aria-label={t("pf.s.settings")}
              title={t("pf.s.settings")}
              onClick={() => void navigate({ to: "/settings" })}
              className="flex size-11 items-center justify-center rounded-full border border-border bg-card transition-transform active:scale-95 lg:hidden"
            >
              <Settings className="size-5" strokeWidth={2.4} />
            </button>
          ) : null
        }
        leading={
          section ? (
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("pf.back")}
              className="text-foreground md:hidden"
              onClick={() => setSection(null)}
            >
              <ArrowLeft className="size-5" strokeWidth={2.5} />
            </Button>
          ) : null
        }
      />

      <div className="md:grid md:grid-cols-[340px_minmax(0,1fr)] md:items-start md:gap-8 lg:grid-cols-[400px_minmax(0,1fr)]">
        <div className={cn("space-y-3 md:sticky md:top-24", section && "hidden md:block")}>
          {/* The business and its link (tap: edit the page), with "Partilhar" right after. */}
          {business && (
            <div data-tour="manage-page" className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setSection("page")}
                aria-label={t("mg8.page")}
                className="flex min-w-0 items-center gap-3 text-left transition-opacity active:opacity-60"
              >
                <span className="flex size-[52px] shrink-0 items-center justify-center overflow-hidden rounded-[15px] bg-brand text-sm font-semibold text-brand-foreground">
                  {logoUrl ? (
                    <img src={logoUrl} alt="" className="size-full object-cover" />
                  ) : (
                    initials(business.name)
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-display text-[17px] font-bold leading-tight">
                    {business.name}
                  </span>
                  <span className="block truncate text-[12.5px] text-muted-foreground">
                    sycras.com/{business.slug}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSharing(true)}
                aria-label={t("mg8.share")}
                className="ml-2 flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-brand px-4 text-[14.5px] font-semibold text-brand-foreground transition-transform active:scale-95"
              >
                <Share2 className="size-[18px]" strokeWidth={2.4} />
                {t("pf.s.share")}
              </button>
            </div>
          )}

          {/* The one thing that most holds bookings back, if any. */}
          {warning && (
            <button
              type="button"
              onClick={() => setSection(warning.to)}
              className="flex w-full items-center gap-2.5 rounded-2xl bg-st-pending/15 px-3.5 py-3 text-left text-[13px] font-semibold text-st-pending-fg transition-opacity active:opacity-80"
            >
              <AlertCircle className="size-[18px] shrink-0" strokeWidth={2.4} />
              <span className="line-clamp-2 flex-1">{t(warning.text)}</span>
              <ChevronRight className="size-[18px] shrink-0" strokeWidth={2.4} />
            </button>
          )}

          {/* The settings as one list. */}
          <nav
            data-tour="manage-menu"
            className="overflow-hidden rounded-[20px] border border-border bg-card shadow-[var(--shadow-soft)]"
          >
            {ROWS.map((row, n) => {
              const state = summary.rows[row.id];
              const active = !isPhone && shown === row.id;
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => setSection(row.id)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-[54px] w-full items-center gap-3 px-3.5 text-left transition-colors hover:bg-muted/60 active:bg-muted",
                    n > 0 && "border-t border-border",
                    active && "bg-muted",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-[30px] shrink-0 items-center justify-center rounded-[10px]",
                      state?.warn
                        ? "bg-st-pending/16 text-st-pending-fg"
                        : "bg-brand/12 text-brand-ink dark:bg-brand/25",
                    )}
                  >
                    <row.icon className="size-[17px]" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold">
                    {label(row.id)}
                  </span>
                  {state?.sub ? (
                    <span
                      className={cn(
                        "max-w-[45%] truncate text-[13.5px]",
                        state.warn ? "text-st-pending-fg" : "text-muted-foreground",
                      )}
                    >
                      {state.sub}
                    </span>
                  ) : null}
                  <ChevronRight
                    className="size-[18px] shrink-0 text-muted-foreground"
                    strokeWidth={2.4}
                  />
                </button>
              );
            })}
          </nav>

          {access && (
            <div data-tour="manage-pro">
              <ProBar access={access} onOpen={() => void navigate({ to: "/plans" })} />
            </div>
          )}
          <PageTour id="gestao" />
        </div>

        <div key={shown} className={cn("animate-enter min-w-0", !section && "hidden md:block")}>
          {/* The open setting's own title on wide screens; phones show it in the header. */}
          <div className="mb-4 hidden md:block">
            <h2 className="font-display text-xl font-bold leading-tight">{label(shown)}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t(DESC[shown])}</p>
          </div>
          <p className="mb-4 text-sm text-muted-foreground md:hidden">{t(DESC[shown])}</p>
          {shown === "page" && <BusinessPagePanel />}
          {shown === "services" && <ServicesPanel />}
          {shown === "team" && <TeamPanel />}
          {(shown === "hours" || shown === "timeoff") && <AvailabilityPanel view="hours" />}
          {shown === "rules" && <RulesPanel initial="approval" />}
          {(shown === "reminders" || shown === "loyalty") && <RulesPanel initial="reminders" />}
        </div>
      </div>
      <ShareSheet open={sharing} onOpenChange={setSharing} />
    </AppShell>
  );
}

const DAY = 86_400_000;

/** What the bar says, from the real plan: one short line, and the badge on the right. */
function proLine(
  access: Access,
  t: (k: string) => string,
): { line: string; badge: string; dot: string } {
  const n = (k: string, v: number) => t(k).replace("{n}", String(v));
  if (access.state === "active") {
    const end = access.periodEnd;
    if (!end || Number.isNaN(end.getTime()))
      return { line: t("pro8.all"), badge: t("pro8.active"), dot: "#4ade80" };
    const days = Math.ceil((end.getTime() - Date.now()) / DAY);
    // "31 dez", as in the app (browsers write "31/12" for day + short month in Portuguese).
    const date = `${end.getDate()} ${new Intl.DateTimeFormat(currentLocale(), { month: "short" }).format(end).replace(".", "")}`;
    const line =
      days <= 0
        ? t("pro8.today")
        : days === 1
          ? t("pro8.tomorrow")
          : days <= 3
            ? n("pro8.inDays", days)
            : t("pro8.on").replace("{date}", date);
    return { line, badge: t("pro8.active"), dot: "#4ade80" };
  }
  if (access.state === "past_due")
    return { line: t("pro8.pastDue"), badge: t("pro8.due"), dot: "#f87171" };
  if (access.state === "blocked")
    return { line: t("pro8.blocked"), badge: t("pro8.stopped"), dot: "#f87171" };
  const d = access.trialDaysLeft;
  const line =
    d <= 1
      ? t("pro8.last")
      : d <= 3
        ? n("pro8.few", d)
        : d <= 7
          ? n("pro8.week", d)
          : n("pro8.trial", d);
  return { line, badge: t("pro8.free"), dot: "#fbbf24" };
}

/** The plan, white like the list: the crown in a soft square, the name, a line and a badge. */
function ProBar({ access, onOpen }: { access: Access; onOpen: () => void }) {
  const { t } = usePrefs();
  const { line, badge, dot } = proLine(access, t);
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`SYCRAS Pro, ${badge}. ${line}`}
      className="flex h-16 w-full items-center gap-3 rounded-[20px] border border-border bg-card px-3 text-left shadow-[var(--shadow-soft)] transition-colors hover:bg-muted/60 active:bg-muted"
    >
      <span className="flex size-[42px] shrink-0 items-center justify-center rounded-[13px] bg-brand/12 text-brand-ink dark:bg-brand/25">
        <Crown className="size-5" strokeWidth={2.4} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-[15.5px] font-semibold tracking-wide text-brand-ink">
          SYCRAS Pro
        </span>
        <span className="mt-px block truncate text-[12.5px] font-medium text-muted-foreground">
          {line}
        </span>
      </span>
      <span
        className="flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold"
        style={{ backgroundColor: `color-mix(in srgb, ${dot} 16%, transparent)` }}
      >
        <span className="size-[7px] rounded-full" style={{ backgroundColor: dot }} />
        {badge}
      </span>
    </button>
  );
}

/** "Seg–Sex" style label for a set of weekdays (0 = Sunday), Monday first. */
function daysLabel(days: number[], short: string[], every: string): string {
  const week = [1, 2, 3, 4, 5, 6, 0];
  const order = week.filter((d) => days.includes(d));
  if (order.length === 7) return every;
  const runs: number[][] = [];
  for (const d of order) {
    const last = runs.at(-1);
    if (last && week.indexOf(d) === week.indexOf(last.at(-1)!) + 1) last.push(d);
    else runs.push([d]);
  }
  return runs
    .map((r) =>
      r.length > 2 ? `${short[r[0]!]}–${short[r.at(-1)!]}` : r.map((d) => short[d]).join(", "),
    )
    .join(", ");
}

type RowState = { sub: string; warn?: boolean };

/** The state of each row (shown on its right) and the one warning worth showing. */
function useManageSummary(business: Business | null): {
  rows: Partial<Record<Shown, RowState>>;
  warning: { text: string; to: Shown } | null;
} {
  const { t } = usePrefs();
  const { data } = useQuery({
    queryKey: ["manage-summary", business?.id],
    enabled: !!business,
    staleTime: 30_000,
    queryFn: async () => {
      const id = business!.id;
      const [services, staff, hours, off] = await Promise.all([
        supabase.from("services").select("is_active, requires_confirmation").eq("business_id", id),
        supabase
          .from("staff")
          .select("name")
          .eq("business_id", id)
          .eq("is_active", true)
          .order("sort_order"),
        supabase
          .from("working_hours")
          .select("weekday, start_time, end_time")
          .eq("business_id", id),
        supabase
          .from("blocked_times")
          .select("starts_at, ends_at")
          .eq("business_id", id)
          .gte("ends_at", new Date().toISOString())
          .order("starts_at")
          .limit(20),
      ]);
      // The next day off (calendar blocks of a few hours do not count).
      const nextOff = (off.data ?? []).find(
        (b) => new Date(b.ends_at).getTime() - new Date(b.starts_at).getTime() >= 12 * 3_600_000,
      );
      return {
        services: services.data ?? [],
        staffNames: (staff.data ?? []).map((s) => s.name.split(" ")[0] ?? s.name),
        hours: hours.data ?? [],
        nextOff: nextOff?.starts_at ?? null,
      };
    },
  });
  if (!business) return { rows: {}, warning: null };

  const links = Array.isArray(business.social_links) ? business.social_links.length : 0;
  const page = pageScore({
    logo: business.logo_url ?? null,
    cover: business.cover_url ?? null,
    description: business.description ?? "",
    gallery: (business.gallery ?? []).length,
    phone: business.phone ?? "",
    address: business.address ?? "",
    hasPin: business.latitude != null,
    links,
  });
  const channels = [
    business.reminders_enabled ? "Email" : "",
    business.whatsapp_reminders ? "WhatsApp" : "",
  ].filter(Boolean);
  const rows: Partial<Record<Shown, RowState>> = {
    page: {
      sub:
        page.percent === 100
          ? t("mg8.complete")
          : t("mg8.percent").replace("{n}", String(page.percent)),
      warn: page.percent < 60,
    },
    reminders: { sub: channels.length ? channels.join(" + ") : t("mg8.off") },
    loyalty: {
      sub:
        business.loyalty_every != null
          ? t("mg8.loyaltyEvery").replace("{n}", String(business.loyalty_every))
          : t("mg8.loyaltyOff"),
    },
  };
  if (!data) return { rows, warning: null };

  const active = data.services.filter((s) => s.is_active);
  rows.services = active.length
    ? {
        sub: t(active.length === 1 ? "mg8.svc.one" : "mg8.svc.many").replace(
          "{n}",
          String(active.length),
        ),
      }
    : { sub: t("mg.services.none"), warn: true };
  const names = data.staffNames;
  rows.team = {
    sub:
      names.length <= 1
        ? t("mg.team.solo")
        : names.length > 3
          ? t("mg.team.more")
              .replace("{names}", names.slice(0, 2).join(", "))
              .replace("{n}", String(names.length - 2))
          : new Intl.ListFormat(currentLocale(), { style: "long", type: "conjunction" }).format(
              names,
            ),
  };
  if (data.hours.length) {
    const days = [...new Set(data.hours.map((h) => h.weekday))];
    const start = data.hours.map((h) => h.start_time.slice(0, 5)).sort()[0] ?? "";
    const end =
      data.hours
        .map((h) => h.end_time.slice(0, 5))
        .sort()
        .at(-1) ?? "";
    // "9h" for times on the hour, as in the app.
    const hh = (x: string) => x.replace(/^0?(\d{1,2}):00$/, "$1h");
    rows.hours = {
      sub: `${daysLabel(days, weekdaysShort(), t("mg.everyDay"))} ${hh(start)}–${hh(end)}`,
    };
  } else rows.hours = { sub: t("mg.noHours"), warn: true };
  rows.timeoff = {
    sub: data.nextOff
      ? new Intl.DateTimeFormat(currentLocale(), {
          weekday: "short",
          day: "numeric",
          month: "short",
          timeZone: business.timezone,
        }).format(new Date(data.nextOff))
      : t("mg8.noOff"),
  };
  const manual = active.some((s) => s.requires_confirmation);
  rows.rules = {
    sub: `${t(manual ? "mg8.approve" : "mg8.auto")}${business.deposit_enabled ? ` · ${t("mg8.deposit")}` : ""}`,
  };

  const warning = rows.services.warn
    ? { text: "mg8.warn.services", to: "services" as const }
    : rows.hours.warn
      ? { text: "mg8.warn.hours", to: "hours" as const }
      : !(business.gallery ?? []).length
        ? { text: "mg8.warn.photos", to: "page" as const }
        : null;
  return { rows, warning };
}
