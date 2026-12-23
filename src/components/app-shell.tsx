import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  CalendarDays,
  ExternalLink,
  House,
  Users,
  Store,
  LogOut,
  Plus,
  Settings,
} from "lucide-react";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";
import { useMyBusiness } from "@/hooks/use-business";
import { useLogoUrl } from "@/hooks/use-logo";
import { usePrefs } from "@/lib/prefs";
import { ShareSheet } from "@/components/share-sheet";
import { NewAppointmentDialog } from "@/components/new-appointment-dialog";
import { Paywall, SubscriptionBanner, SuspendedBanner } from "@/components/subscription-alerts";
import { AppPrompt } from "@/components/app-prompt";
import { useSubscription } from "@/hooks/use-subscription";
import { SycrasLogo } from "@/components/sycras-logo";
import { useBrandColor } from "@/lib/brand";
import { useAppColor } from "@/hooks/use-app-color";

const NAV = [
  { to: "/today", label: "nav.today", icon: House },
  { to: "/calendar", label: "nav.calendar", icon: CalendarDays },
  { to: "/customers", label: "nav.customers", icon: Users },
  { to: "/profile", label: "nav.manage", icon: Store },
] as const;

/** Dock: the day on the left, people and management on the right, "+" in the middle. */
const DOCK_LEFT = [
  { to: "/today", label: "nav.today", icon: House },
  { to: "/calendar", label: "nav.calendar", icon: CalendarDays },
] as const;

const DOCK_RIGHT = [
  { to: "/customers", label: "nav.customers", icon: Users },
  { to: "/profile", label: "nav.manage", icon: Store },
] as const;

/** Pages that belong to a tab without living under its path (keeps the tab lit). */
const TAB_ALIASES: Record<string, string[]> = {
  "/today": ["/analytics"],
  "/calendar": ["/appointments"],
  "/profile": ["/settings", "/plans"],
};

/** Whether a tab is the current one, including the pages that belong to it. */
export function isTabActive(pathname: string, to: string): boolean {
  return [to, ...(TAB_ALIASES[to] ?? [])].some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );
}

function PopIcon({
  Icon,
  className,
}: {
  Icon: ComponentType<{ className?: string | undefined; strokeWidth?: number | undefined }>;
  className?: string;
}) {
  return <Icon className={className} strokeWidth={2.5} />;
}

function NavList() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { t } = usePrefs();
  return (
    <nav className="flex flex-col gap-0.5">
      {NAV.map((item) => {
        const active = isTabActive(pathname, item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-all duration-200",
              active
                ? "bg-brand/12 dark:bg-brand/25 text-foreground shadow-[inset_3px_0_0_var(--brand)]"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <PopIcon Icon={item.icon} className="size-[18px]" />
            {t(item.label)}
          </Link>
        );
      })}
    </nav>
  );
}

function DockTab({
  to,
  label,
  Icon,
  active,
}: {
  to: string;
  label: string;
  Icon: ComponentType<{ className?: string | undefined; strokeWidth?: number | undefined }>;
  active: boolean;
}) {
  return (
    <Link
      to={to}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-12 w-14 flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors duration-200",
        active ? "text-foreground" : "text-muted-foreground",
      )}
    >
      <span
        className={cn(
          "flex h-7 w-11 items-center justify-center rounded-full transition-colors duration-200",
          active && "bg-brand/15",
        )}
      >
        <PopIcon Icon={Icon} className="size-[19px]" />
      </span>
      <span className={cn("text-[10px] leading-none", active ? "font-bold" : "font-semibold")}>
        {label}
      </span>
    </Link>
  );
}

type RailIcon = ComponentType<{ className?: string | undefined; strokeWidth?: number | undefined }>;

const railItem =
  "group flex w-[88px] shrink-0 flex-col items-center gap-1.5 rounded-2xl py-2 text-[12px] font-semibold transition-colors short:gap-1 short:py-1 short:text-[11px] tiny:py-0.5";
const railBox =
  "flex size-12 items-center justify-center rounded-2xl transition-[background-color,transform] duration-200 group-active:scale-95 short:size-10 [&>svg]:short:size-5";

function RailLink({
  to,
  label,
  Icon,
  active,
}: {
  to: string;
  label: string;
  Icon: RailIcon;
  active: boolean;
}) {
  return (
    <Link
      to={to}
      aria-current={active ? "page" : undefined}
      className={cn(
        railItem,
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      <span className={cn(railBox, active ? "bg-brand text-white" : "group-hover:bg-muted")}>
        <Icon className="size-6" strokeWidth={2.2} />
      </span>
      <span className={cn("tiny:sr-only", active && "font-bold")}>{label}</span>
    </Link>
  );
}

function RailButton({
  label,
  Icon,
  onClick,
  href,
  primary,
}: {
  label: string;
  Icon: RailIcon;
  onClick?: () => void;
  href?: string;
  primary?: boolean;
}) {
  const inner = (
    <>
      <span
        className={cn(
          railBox,
          primary ? "dock-action rounded-full text-white" : "group-hover:bg-muted",
        )}
      >
        <Icon className="size-6" strokeWidth={primary ? 3 : 2.2} />
      </span>
      <span className="tiny:sr-only">{label}</span>
    </>
  );
  const cls = cn(
    railItem,
    primary ? "text-foreground" : "text-muted-foreground hover:text-foreground",
  );
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" title={label} className={cls}>
      {inner}
    </a>
  ) : (
    <button type="button" onClick={onClick} title={label} className={cls}>
      {inner}
    </button>
  );
}

export function AppShell({
  children,
  onPrimaryAction,
}: {
  children: ReactNode;
  onPrimaryAction?: () => void;
}) {
  const { business, isSuccess } = useMyBusiness();
  const logoUrl = useLogoUrl(business?.logo_url);
  // The app has its own colour (a personal choice); the business colour is for clients.
  const { color: appColor } = useAppColor();
  const { theme, t: tr } = usePrefs();
  useBrandColor(appColor, theme === "dark");
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { access } = useSubscription();
  const locked =
    access?.state === "blocked" &&
    !pathname.startsWith("/plans") &&
    !pathname.startsWith("/profile");
  const { t } = usePrefs();
  const [shareOpen, setShareOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const startY = useRef(0);
  const held = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isSuccess && (!business || business.onboarding_completed === false))
      navigate({ to: "/onboarding", replace: true });
  }, [isSuccess, business, navigate]);

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { mode: undefined, next: undefined } });
  }

  function down(y: number) {
    startY.current = y;
    held.current = false;
    timer.current = setTimeout(() => {
      held.current = true;
      setShareOpen(true);
    }, 480);
  }

  function up(y: number) {
    if (timer.current) clearTimeout(timer.current);
    if (held.current) return;
    if (startY.current - y > 36) setShareOpen(true);
    else if (onPrimaryAction) onPrimaryAction();
    else setNewOpen(true);
  }

  // Hold the panel until we know the setup is finished (avoids ghost-account flashes).
  if (!isSuccess || !business || business.onboarding_completed === false) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <span className="flex size-12 animate-pulse items-center justify-center rounded-2xl bg-brand">
          <SycrasLogo className="size-6" onColor />
        </span>
      </div>
    );
  }

  return (
    <div className="relative isolate min-h-screen bg-background">
      {/* The soft blue light at the top of every page, as in the phone app. */}
      <div
        aria-hidden
        className="top-glow pointer-events-none fixed inset-x-0 top-0 -z-10 h-[360px]"
      />
      {/* Computers: a slim rail of big icons, each with its name under it (the dock is for phones). */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[104px] flex-col items-center gap-1 overflow-y-auto bg-sidebar py-5 [scrollbar-width:none] short:gap-0.5 short:py-3 lg:flex">
        <Link
          to="/profile"
          title={business.name}
          className="mb-3 shrink-0 transition-transform hover:scale-105 short:mb-1.5"
        >
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={`${t("ui.photoOf")} ${business.name}`}
              className="size-12 rounded-2xl object-cover short:size-10"
            />
          ) : (
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-sm font-bold text-primary-foreground short:size-10 short:text-xs">
              {initials(business.name)}
            </span>
          )}
        </Link>
        <RailButton
          label={t("dock.newShort")}
          Icon={Plus}
          primary
          onClick={() => (onPrimaryAction ? onPrimaryAction() : setNewOpen(true))}
        />
        <div className="my-2 h-px w-10 shrink-0 bg-border short:my-1" />
        {NAV.map((item) => (
          <RailLink
            key={item.to}
            to={item.to}
            label={t(item.label)}
            Icon={item.icon}
            active={isTabActive(pathname, item.to) && !isTabActive(pathname, "/settings")}
          />
        ))}
        <div className="mt-auto flex flex-col items-center gap-1 pt-2 short:gap-0.5">
          <RailLink
            to="/settings"
            label={t("pf.s.settings")}
            Icon={Settings}
            active={isTabActive(pathname, "/settings")}
          />
          <RailButton
            label={t("nav.viewPageShort")}
            Icon={ExternalLink}
            href={`/${business.slug}`}
          />
          <RailButton label={t("nav.logoutShort")} Icon={LogOut} onClick={() => void signOut()} />
        </div>
      </aside>

      <div className="lg:pl-[104px]">
        <main className="animate-enter mx-auto w-full max-w-5xl px-4 pb-[calc(5.75rem+var(--sab))] pt-6 sm:px-5 lg:max-w-[1360px] lg:px-8 lg:pb-12 xl:px-10 short:pt-4">
          <AppPrompt />
          <SuspendedBanner />
          <SubscriptionBanner />
          {/* Trial over without a subscription: only plans and settings stay open. */}
          {locked ? <Paywall /> : children}
        </main>
      </div>

      {/* Floating dock — the whole navigation of the app in one capsule */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center pb-[calc(0.85rem+var(--sab))] lg:hidden">
        <nav className="dock pointer-events-auto flex items-center gap-1 rounded-[2rem] px-2.5 py-1.5">
          {DOCK_LEFT.map((item) => (
            <DockTab
              key={item.to}
              to={item.to}
              label={t(item.label)}
              Icon={item.icon}
              active={isTabActive(pathname, item.to)}
            />
          ))}

          <button
            type="button"
            aria-label={t("dock.new")}
            title={t("dock.passHint")}
            onPointerDown={(e) => down(e.clientY)}
            onPointerUp={(e) => up(e.clientY)}
            onPointerLeave={() => timer.current && clearTimeout(timer.current)}
            className="dock-action mx-1 flex size-[52px] shrink-0 items-center justify-center rounded-full"
          >
            <Plus className="size-6" strokeWidth={3} />
          </button>

          {DOCK_RIGHT.map((item) => (
            <DockTab
              key={item.to}
              to={item.to}
              label={t(item.label)}
              Icon={item.icon}
              active={isTabActive(pathname, item.to)}
            />
          ))}
        </nav>
      </div>

      <ShareSheet open={shareOpen} onOpenChange={setShareOpen} />
      {business ? (
        <NewAppointmentDialog business={business} open={newOpen} onOpenChange={setNewOpen} />
      ) : null}
    </div>
  );
}
