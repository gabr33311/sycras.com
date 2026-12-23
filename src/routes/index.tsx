import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, BellRing, CalendarCheck2, Check, Globe, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PrefsToggles } from "@/components/prefs-toggles";
import { PlayMark } from "@/components/play-mark";
import { SycrasLogo } from "@/components/sycras-logo";
import { TrialIncludes } from "@/components/trial-includes";
import { usePrefs } from "@/lib/prefs";
import { cn } from "@/lib/utils";
import {
  BillingToggle,
  CalculatorCard,
  FounderNote,
  glideTo,
  LANDING_NAV,
  MobileMenu,
  RotatingWho,
  SiteFooter,
  Testimonials,
  WHO,
} from "@/components/landing-sections";
import { AppVideo, Phone, PhoneDiario } from "@/components/landing-tabs";
import { ClientDemo } from "@/components/landing-client-demo";
import { Aurora, Marquee, useFloat, useParallax, useReveal } from "@/components/landing-fx";
import { APP_ON_PLAY, PLAY_STORE_URL } from "@/lib/app-store";
import { DICT } from "@/lib/prefs-dict";
import { LANDING_FAQ, landingJsonLd, seo } from "@/lib/seo";
import { captureUtm, trackEvent } from "@/lib/analytics";

export const Route = createFileRoute("/")({
  head: () => ({
    ...seo({
      title: "SYCRAS — Marcações online para o teu negócio",
      description:
        "Cria a tua página de marcações em minutos. Agenda, clientes e lembretes num só sítio, feito para negócios em Portugal.",
      path: "/",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(landingJsonLd((k) => DICT.pt[k] ?? k)),
      },
    ],
  }),
  component: Landing,
});

const REGISTER = { mode: "register", next: undefined } as const;
/** The demo business (see supabase/migrations/20261017140000_demo_page.sql). */
const DEMO_SLUG = "exemplo";
const SIGN_IN = { mode: undefined, next: undefined } as const;

const PLAN_FEATURES = [
  "sub.feature.bookingPage",
  "sub.feature.calendar",
  "sub.feature.clients",
  "sub.feature.team",
  "sub.feature.analytics",
  "sub.feature.reminders",
  "lp.all.15",
] as const;

const PILLARS = [
  { icon: CalendarCheck2, t: "lp2.p1.t", b: "lp2.p1.b" },
  { icon: Globe, t: "lp2.p2.t", b: "lp2.p2.b" },
  { icon: ShieldCheck, t: "lp2.p3.t", b: "lp2.p3.b" },
] as const;

/** Blue button with a soft gradient, used for every "create my page". */
const CTA =
  "inline-flex h-13 items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#2f86ff,#0a6cf0_55%,#0757c9)] px-7 text-base font-bold text-white shadow-[0_14px_34px_-12px_rgba(10,108,240,0.7)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-12px_rgba(10,108,240,0.75)] active:translate-y-0 active:scale-[0.98]";

function Landing() {
  const { t } = usePrefs();
  const [yearly, setYearly] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  useReveal(page);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  // Counts clicks on anything tagged data-track (anonymous, no cookies), plus where the visit came from.
  useEffect(() => {
    captureUtm();
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-track]");
      if (el?.dataset["track"])
        trackEvent(el.dataset["track"], { href: el.getAttribute("href") ?? "" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <div ref={page} className="min-h-screen overflow-x-clip bg-white dark:bg-background">
      {/* Keyboard users jump straight past the menu. */}
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-background"
      >
        Saltar para o conteúdo
      </a>
      <header
        className={cn(
          "sticky top-[var(--sat)] z-30 transition-[background-color,box-shadow] duration-300",
          scrolled
            ? "bg-white/80 shadow-[0_1px_0_rgba(15,23,42,0.06),0_10px_30px_-20px_rgba(15,23,42,0.25)] backdrop-blur-xl dark:bg-background/80"
            : "bg-transparent",
        )}
      >
        <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <span className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#2f86ff,#0a6cf0)] shadow-[0_6px_16px_-6px_rgba(10,108,240,0.8)]">
              <SycrasLogo className="size-5" onColor />
            </span>
            <span className="hidden text-[15px] font-bold tracking-[0.14em] min-[400px]:inline">
              SYCRAS
            </span>
          </span>
          <nav className="hidden items-center gap-7 text-sm font-semibold text-muted-foreground md:flex">
            {LANDING_NAV.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={glideTo}
                className="transition-colors hover:text-foreground"
              >
                {t(l.key)}
              </a>
            ))}
          </nav>
          <div className="flex min-w-0 items-center gap-1 sm:gap-2">
            <PrefsToggles className="hidden sm:flex" />
            <Link
              to="/auth"
              search={SIGN_IN}
              className="flex h-11 items-center whitespace-nowrap rounded-full px-3 text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
            >
              {t("home.signin")}
            </Link>
            <Link
              to="/auth"
              search={REGISTER}
              data-track="cta_header"
              className="hidden h-10 items-center rounded-full bg-[#0a6cf0] px-5 text-sm font-bold text-white transition-transform hover:-translate-y-px active:scale-[0.98] sm:inline-flex"
            >
              {t("home.cta.start")}
            </Link>
            <MobileMenu />
          </div>
        </div>
      </header>

      <main id="conteudo">
        {/* Hero: the promise, two buttons and the app itself on three phones. */}
        <section className="relative -mt-16 pt-16">
          <Aurora />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-white dark:to-background"
          />
          <div className="mx-auto max-w-6xl px-5 pt-10 text-center sm:px-6 sm:pt-16">
            <div className="animate-enter">
              <RotatingWho />
              <h1 className="mx-auto mt-6 max-w-5xl font-display text-[2.7rem] font-bold leading-[1.02] tracking-[-0.035em] sm:text-6xl lg:text-[4.7rem]">
                {t("lp2.title.a")}
                <br />
                <span className="bg-[linear-gradient(100deg,#0a6cf0,#3d9bff_45%,#7b8cff)] bg-clip-text text-transparent">
                  {t("lp2.title.b")}
                </span>
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-base font-medium leading-relaxed text-muted-foreground sm:mt-6 sm:text-lg">
                {t("lp2.sub")}
              </p>
              <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center">
                <Link to="/auth" search={REGISTER} data-track="cta_hero" className={CTA}>
                  {t("lp2.cta")} <ArrowRight className="size-4" strokeWidth={2.6} />
                </Link>
                <Link
                  to="/$slug"
                  params={{ slug: DEMO_SLUG }}
                  data-track="demo_hero"
                  className="inline-flex h-13 items-center justify-center rounded-full border border-slate-200 bg-white/70 px-7 text-base font-bold backdrop-blur transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-white dark:border-border dark:bg-card"
                >
                  {t("lp.try")}
                </Link>
              </div>
              <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] font-semibold text-muted-foreground">
                {(["lp.trust.1", "lp.trust.2", "lp.trust.3"] as const).map((k) => (
                  <li key={k} className="flex items-center gap-1.5">
                    <Check className="size-4 text-[#0a6cf0]" strokeWidth={2.8} />
                    {t(k)}
                  </li>
                ))}
              </ul>
            </div>
            <HeroStage />
          </div>
        </section>

        {/* Who it is for, sliding by. */}
        <section aria-label={t("lp.who.title")} className="py-10 sm:py-14">
          <Marquee seconds={45}>
            {WHO.map((w) => (
              <span
                key={w.key}
                className="flex items-center gap-2.5 whitespace-nowrap rounded-full border border-slate-200/80 bg-white px-5 py-3 text-[15px] font-bold shadow-[0_6px_20px_-14px_rgba(15,23,42,0.4)] dark:border-border dark:bg-card"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-[#0a6cf0]/10 text-[#0a6cf0]">
                  <w.icon className="size-4" strokeWidth={2.4} aria-hidden />
                </span>
                {t(w.key)}
              </span>
            ))}
          </Marquee>
        </section>

        {/* Plain facts, big. */}
        <section className="mx-auto max-w-6xl px-5 sm:px-6">
          <div
            data-reveal
            className="grid grid-cols-2 gap-px overflow-hidden rounded-[2rem] border border-slate-200/80 bg-slate-200/80 dark:border-border dark:bg-border lg:grid-cols-4"
          >
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white px-5 py-7 text-center dark:bg-card sm:py-9">
                <p className="font-display text-4xl font-bold tracking-[-0.03em] text-[#0a6cf0] sm:text-5xl">
                  {t(`lp2.stat.${n}.v`)}
                </p>
                <p className="mx-auto mt-2 max-w-[14rem] text-sm font-semibold text-muted-foreground">
                  {t(`lp2.stat.${n}.l`)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How the client books: the other side of the app, playing on its own. */}
        <section className="relative overflow-hidden bg-[linear-gradient(180deg,#fff,#f2f7ff_20%,#eef4ff_80%,#fff)] dark:bg-none">
          <div className="mx-auto max-w-5xl px-5 py-16 sm:px-6 sm:py-24">
            <SectionTitle sub={t("lp2.cl.sub")}>{t("lp2.cl.title")}</SectionTitle>
            <div data-reveal className="mt-10 sm:mt-14">
              <ClientDemo />
            </div>
          </div>
        </section>

        {/* Three things it does for you: short rows on phones, three columns on computers. */}
        <section
          id="funcionalidades"
          className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:px-6 sm:py-24"
        >
          <SectionTitle sub={t("lp2.pillars.sub")}>{t("lp2.pillars.title")}</SectionTitle>
          <ul className="mt-8 divide-y divide-slate-200/80 dark:divide-border md:mt-14 md:grid md:grid-cols-3 md:gap-10 md:divide-y-0">
            {PILLARS.map((p) => (
              <li key={p.t} data-reveal className="flex gap-4 py-5 md:block md:py-0">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#0a6cf0]/10 text-[#0a6cf0] md:size-12 md:rounded-2xl">
                  <p.icon className="size-5 md:size-6" strokeWidth={2.4} />
                </span>
                <span className="block">
                  <h3 className="font-display text-lg font-bold tracking-[-0.02em] md:mt-5 md:text-2xl">
                    {t(p.t)}
                  </h3>
                  <p className="mt-1 text-[15px] font-medium leading-relaxed text-muted-foreground md:mt-2.5">
                    {t(p.b)}
                  </p>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* The phone app. */}
        <section className="px-5 sm:px-6">
          <div
            data-reveal="scale"
            className="relative mx-auto grid max-w-6xl items-center gap-10 overflow-hidden rounded-[2.25rem] bg-[linear-gradient(135deg,#0a6cf0,#2f86ff_50%,#6f8bff)] px-6 py-12 text-white sm:px-12 md:grid-cols-[1.2fr_1fr] md:py-16"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-white/15 blur-3xl"
            />
            <div className="relative text-center md:text-left">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/75">
                {t("lp2.app.eyebrow")}
              </p>
              <h2 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl">
                {t("lp2.app.title")}
              </h2>
              <p className="mt-4 text-base font-medium leading-relaxed text-white/85 sm:text-lg">
                {t("lp2.app.body")}
              </p>
              <ul className="mt-6 space-y-2.5 text-left text-[15px] font-semibold">
                {(["lp2.app.l1", "lp2.app.l2", "lp2.app.l3"] as const).map((k) => (
                  <li key={k} className="mx-auto flex w-fit items-center gap-2.5 md:mx-0">
                    <span className="flex size-6 items-center justify-center rounded-full bg-white/20">
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                    {t(k)}
                  </li>
                ))}
              </ul>
              {APP_ON_PLAY ? (
                <a
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noreferrer"
                  data-track="play_click"
                  className="mt-8 inline-flex h-13 items-center justify-center gap-2.5 rounded-full bg-white px-7 text-base font-bold text-[#0a3f8f] shadow-[0_14px_30px_-14px_rgba(0,0,0,0.5)] transition-transform duration-300 hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <PlayMark className="size-5" />
                  {t("lp.play")}
                </a>
              ) : null}
            </div>
            <div className="relative mx-auto w-full max-w-[250px]">
              <div className="overflow-hidden rounded-[1.6rem] border-[5px] border-neutral-900 bg-neutral-900 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]">
                <AppVideo
                  className="block h-auto w-full rounded-[1.2rem]"
                  label={t("lp.diario.title")}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Price, next to what no-shows cost. */}
        <section id="precos" className="scroll-mt-20">
          <div className="mx-auto max-w-5xl px-5 py-20 sm:px-6 sm:py-28">
            <SectionTitle sub={t("home.pricing.body")}>{t("home.pricing.title")}</SectionTitle>
            <div className="mt-8">
              <BillingToggle yearly={yearly} onChange={setYearly} />
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div data-reveal>
                <PlanCard
                  name="SYCRAS Pro"
                  desc={t("home.pricing.desc")}
                  price={yearly ? "15 €" : "19 €"}
                  suffix={t("lp.price.month")}
                  after={t(yearly ? "lp.price.note.y" : "lp.price.note.m")}
                  badge={t("home.pricing.free")}
                  features={PLAN_FEATURES.map(t)}
                />
              </div>
              <div data-reveal className="hidden md:block">
                <CalculatorCard />
              </div>
            </div>
            {/* Phones: the calculator opens on a tap, so the price stays close to the top. */}
            <details className="group mt-4 rounded-3xl border border-slate-200 bg-white dark:border-border dark:bg-card md:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between p-5 text-base font-bold [&::-webkit-details-marker]:hidden">
                {t("lp.calc.title")}
                <span className="text-[#0a6cf0] transition-transform group-open:rotate-45">+</span>
              </summary>
              <CalculatorCard bare />
            </details>
            {/* The trial, said plainly: what is in it and what is only in the paid Pro. */}
            <details className="group mx-auto mt-6 max-w-3xl rounded-3xl border border-slate-200 bg-white p-5 dark:border-border dark:bg-card">
              <summary className="cursor-pointer list-none text-center text-sm font-bold [&::-webkit-details-marker]:hidden">
                {t("lp.included")} <span className="text-[#0a6cf0] group-open:hidden">+</span>
              </summary>
              <TrialIncludes className="mt-4" />
            </details>
          </div>
        </section>

        <Testimonials />
        <FounderNote />

        {/* Questions: the answers people look for before they sign up. */}
        <section
          id="perguntas"
          className="mx-auto max-w-2xl scroll-mt-20 px-5 pb-20 sm:px-6 sm:pb-28"
        >
          <SectionTitle>{t("lp.faq.title")}</SectionTitle>
          <Accordion type="single" collapsible className="mt-8">
            {LANDING_FAQ.map(([q, a]) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="text-[15px] font-bold hover:no-underline">
                  {t(q)}
                </AccordionTrigger>
                <AccordionContent className="font-medium leading-relaxed text-muted-foreground">
                  {t(a)}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* Final call. */}
        <section className="px-5 pb-20 sm:px-6 sm:pb-28">
          <div
            data-reveal="scale"
            className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.25rem] border border-slate-200/80 bg-[#f5f9ff] px-6 py-16 text-center dark:border-border dark:bg-card sm:py-20"
          >
            <Aurora className="opacity-80" />
            <h2 className="mx-auto max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-6xl">
              {t("lp.final.title")}
            </h2>
            <p className="mt-4 text-base font-medium text-muted-foreground sm:text-lg">
              {t("lp.final.body")}
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Link to="/auth" search={REGISTER} data-track="cta_final" className={CTA}>
                {t("lp2.cta")} <ArrowRight className="size-4" strokeWidth={2.6} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

/** The app on three phones: the day in the middle, the agenda and the booking page behind it. */
function HeroStage() {
  const { t } = usePrefs();
  const stage = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLDivElement>(null);
  const right = useRef<HTMLDivElement>(null);
  const n1 = useRef<HTMLDivElement>(null);
  const n2 = useRef<HTMLDivElement>(null);
  useParallax(stage, 0.06);
  useFloat(left, 12, 7000);
  useFloat(right, 12, 8000);
  useFloat(n1, 8, 5000);
  useFloat(n2, 8, 6200);
  return (
    <div
      ref={stage}
      className="relative mx-auto mt-12 h-[400px] max-w-5xl overflow-hidden sm:mt-16 sm:h-[500px] lg:h-[580px]"
    >
      {/* The phones melt into the page instead of being cut off. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-32 bg-gradient-to-b from-transparent to-white dark:to-background"
      />
      <div className="absolute left-1/2 top-0 z-10 w-[230px] -translate-x-1/2 animate-enter sm:w-[280px] lg:w-[310px]">
        <PhoneDiario label={t("lp.diario.title")} />
      </div>
      <div className="absolute left-[calc(50%-235px)] top-14 hidden w-[200px] -rotate-[9deg] sm:block lg:left-[calc(50%-330px)] lg:w-[240px]">
        <div ref={left} className="opacity-95">
          <Phone src="/landing/v2/agenda.webp" alt="" eager />
        </div>
      </div>
      <div className="absolute right-[calc(50%-235px)] top-14 hidden w-[200px] rotate-[9deg] sm:block lg:right-[calc(50%-330px)] lg:w-[240px]">
        <div ref={right} className="opacity-95">
          <Phone src="/landing/v2/pagina.webp" alt="" eager />
        </div>
      </div>
      <div className="absolute left-0 top-[42%] z-20 hidden lg:block">
        <div ref={n1}>
          <Note
            icon={<CalendarCheck2 className="size-4" />}
            title={t("lp2.n.new")}
            body="Rui Santos · Corte · 15:00"
          />
        </div>
      </div>
      <div className="absolute right-0 top-[64%] z-20 hidden lg:block">
        <div ref={n2}>
          <Note
            icon={<BellRing className="size-4" />}
            title={t("lp2.n.remind")}
            body={t("lp2.n.remind.b")}
          />
        </div>
      </div>
    </div>
  );
}

function Note({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/85 py-3 pl-3 pr-5 text-left shadow-[0_24px_50px_-24px_rgba(15,23,42,0.45)] backdrop-blur-xl dark:border-border dark:bg-card/90">
      <span className="flex size-9 items-center justify-center rounded-xl bg-[#0a6cf0]/10 text-[#0a6cf0]">
        {icon}
      </span>
      <span>
        <span className="block text-[11px] font-bold uppercase tracking-wider text-[#0a6cf0]">
          {title}
        </span>
        <span className="block text-sm font-bold">{body}</span>
      </span>
    </div>
  );
}

function SectionTitle({ children, sub }: { children: ReactNode; sub?: string | undefined }) {
  return (
    <div data-reveal className="text-center">
      <h2 className="text-balance-tight font-display text-4xl font-bold tracking-[-0.035em] sm:text-[3.4rem] sm:leading-[1.05]">
        {children}
      </h2>
      {sub && (
        <p className="mx-auto mt-4 max-w-lg text-base font-medium text-muted-foreground sm:text-lg">
          {sub}
        </p>
      )}
    </div>
  );
}

function PlanCard({
  name,
  desc,
  price,
  suffix,
  badge,
  features,
  after,
}: {
  name: string;
  desc: string;
  price: string;
  suffix?: string;
  /** Under the big line, smaller (e.g. what it costs after the free days). */
  after?: string;
  badge?: string;
  features: string[];
}) {
  const { t } = usePrefs();
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-[#0a6cf0]/25 bg-gradient-to-b from-[#f2f7ff] to-white p-6 shadow-[0_30px_70px_-40px_rgba(10,108,240,0.55)] dark:border-border dark:from-card dark:to-card sm:p-8">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-bold">{name}</h3>
        {badge && (
          <span className="rounded-full bg-[#0a6cf0]/10 px-3 py-1 text-xs font-bold text-[#0a6cf0]">
            {badge}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-sm font-medium text-muted-foreground">{desc}</p>
      <p className="mt-5 font-display text-5xl font-bold tracking-[-0.04em]">
        {price}
        {suffix && (
          <span className="ml-1 font-sans text-base font-semibold tracking-normal text-muted-foreground">
            {suffix}
          </span>
        )}
      </p>
      {after && <p className="mt-1.5 text-sm font-medium text-muted-foreground">{after}</p>}
      <ul className="mt-6 flex-1 space-y-2.5">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2.5 text-sm font-medium">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#0a6cf0]/10 text-[#0a6cf0]">
              <Check className="size-3" strokeWidth={3} />
            </span>
            {f}
          </li>
        ))}
      </ul>
      <Button asChild size="lg" className="mt-7 rounded-full bg-[#0a6cf0] hover:bg-[#0757c9]">
        <Link to="/auth" search={REGISTER} data-track="cta_pricing">
          {t("home.cta.start")}
        </Link>
      </Button>
    </article>
  );
}
