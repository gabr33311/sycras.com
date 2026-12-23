import { useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { usePrefs } from "@/lib/prefs";

// One guide per page, the first time it opens; the same guides as the phone app
// (sycras-mobile src/components/tour.tsx). What was seen lives in the account
// (user_metadata.tours_seen), shared with the app, so a guide never shows twice.

export type TourKey = "index" | "agenda" | "clientes" | "gestao";
type Step = { target?: string; key: string };

const TOURS: Record<TourKey, Step[]> = {
  index: [
    { key: "tour.index.intro" },
    { target: "today-focus", key: "tour.index.focus" },
    { target: "today-ring", key: "tour.index.ring" },
    { target: "today-needs", key: "tour.index.needs" },
    { target: "today-timeline", key: "tour.index.timeline" },
    { target: "today-week", key: "tour.index.week" },
  ],
  agenda: [
    { key: "tour.agenda.intro" },
    { target: "agenda-week", key: "tour.agenda.week" },
    { target: "agenda-grid", key: "tour.agenda.free" },
    { target: "agenda-grid", key: "tour.agenda.blocks" },
    { key: "tour.agenda.team" },
  ],
  clientes: [
    { key: "tour.clients.intro" },
    { target: "clients-search", key: "tour.clients.search" },
    { target: "clients-tabs", key: "tour.clients.lost" },
    { target: "clients-first", key: "tour.clients.each" },
  ],
  gestao: [
    { key: "tour.manage.intro" },
    { target: "manage-menu", key: "tour.manage.menu" },
    { target: "manage-pro", key: "tour.manage.pro" },
  ],
};

type Rect = { x: number; y: number; w: number; h: number };

function find(target?: string): HTMLElement | null {
  if (!target) return null;
  // Several layouts can carry the same mark (phone / desktop): take the visible one.
  return (
    [...document.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`)].find(
      (el) => el.getClientRects().length > 0,
    ) ?? null
  );
}

/** Shows the page's guide once per account. Put it anywhere inside the page. */
export function PageTour({ id, ready = true }: { id: TourKey; ready?: boolean }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!ready) return;
    let alive = true;
    void supabase.auth.getUser().then(({ data }) => {
      const seen = (data.user?.user_metadata?.["tours_seen"] as string[] | undefined) ?? [];
      // Wait a moment so the page has drawn the parts the guide points at.
      if (alive && data.user && !seen.includes(id))
        window.setTimeout(() => alive && setOpen(true), 600);
    });
    return () => {
      alive = false;
    };
  }, [id, ready]);
  if (!open) return null;
  // On the body, so a hidden page column never hides the guide.
  return createPortal(
    <Tour
      steps={TOURS[id]}
      onDone={() => {
        setOpen(false);
        void supabase.auth.getUser().then(({ data }) => {
          const seen = (data.user?.user_metadata?.["tours_seen"] as string[] | undefined) ?? [];
          if (!seen.includes(id))
            void supabase.auth.updateUser({ data: { tours_seen: [...seen, id] } });
        });
      }}
    />,
    document.body,
  );
}

function Tour({ steps, onDone }: { steps: Step[]; onDone: () => void }) {
  const { t } = usePrefs();
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const step = steps[i]!;
  const last = i === steps.length - 1;
  const [title, text] = t(step.key).split("|");

  useLayoutEffect(() => {
    const el = find(step.target);
    if (!el) {
      setRect(null);
      return;
    }
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    const measure = () => {
      const r = el.getBoundingClientRect();
      setRect({ x: r.left - 8, y: r.top - 8, w: r.width + 16, h: r.height + 16 });
    };
    measure();
    // Follow the element while the page scrolls it into place.
    const id = window.setInterval(measure, 120);
    const stop = window.setTimeout(() => window.clearInterval(id), 900);
    window.addEventListener("resize", measure);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(stop);
      window.removeEventListener("resize", measure);
    };
  }, [step.target]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onDone();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onDone]);

  // The text card sits away from the highlight: below it when it is high up, above otherwise.
  const below = !rect || rect.y + rect.h / 2 < window.innerHeight / 2;
  return (
    <div className="fixed inset-0 z-[100]" role="dialog" aria-modal aria-label={title}>
      {rect ? (
        <div
          aria-hidden
          className="pointer-events-none absolute rounded-[22px] ring-2 ring-white/80 transition-all duration-300 ease-out"
          style={{
            left: rect.x,
            top: rect.y,
            width: rect.w,
            height: rect.h,
            boxShadow: "0 0 0 9999px rgba(10, 20, 40, 0.58)",
          }}
        />
      ) : (
        <div aria-hidden className="absolute inset-0 bg-[rgba(10,20,40,0.58)]" />
      )}
      <div
        className="absolute inset-x-0 flex justify-center px-4"
        style={
          rect
            ? below
              ? { top: Math.min(rect.y + rect.h + 14, window.innerHeight - 230) }
              : { bottom: Math.min(window.innerHeight - rect.y + 14, window.innerHeight - 230) }
            : { top: "50%", transform: "translateY(-50%)" }
        }
      >
        <div key={i} className="animate-enter w-full max-w-md rounded-3xl bg-card p-5 shadow-2xl">
          <p className="text-xs font-bold text-muted-foreground tabular-nums">
            {i + 1} / {steps.length}
          </p>
          <h2 className="mt-1 font-classic text-2xl font-semibold leading-tight">{title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onDone}
              className="h-10 rounded-full px-3 text-sm font-bold text-muted-foreground hover:text-foreground"
            >
              {t("tour.skip")}
            </button>
            <div className="flex gap-2">
              {i > 0 && (
                <Button variant="outline" onClick={() => setI(i - 1)}>
                  {t("tour.back")}
                </Button>
              )}
              <Button onClick={() => (last ? onDone() : setI(i + 1))}>
                {last ? t("tour.done") : t("tour.next")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
