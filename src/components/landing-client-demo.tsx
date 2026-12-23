import { Check, MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { usePrefs } from "@/lib/prefs";
import { cn } from "@/lib/utils";

// Drawn, not a screenshot: a client booking on their phone, playing on its own.
const STEP_MS = 3600;
const SERVICES = [
  ["Corte", "30 min", "15 €"],
  ["Corte + Barba", "45 min", "20 €"],
  ["Barba", "20 min", "10 €"],
] as const;
const DAYS = [
  ["Seg", "23"],
  ["Ter", "24"],
  ["Qua", "25"],
  ["Qui", "26"],
  ["Sex", "27"],
] as const;
const TIMES = ["09:00", "09:45", "10:30", "11:15", "14:00", "15:30"] as const;

/** "How your client books": three steps beside a phone that walks through them. */
export function ClientDemo() {
  const { t } = usePrefs();
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  // Next step on a timer; the active step's bar fills meanwhile.
  useEffect(() => {
    if (paused) return;
    const fill = bar.current?.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
      duration: STEP_MS,
      fill: "forwards",
    });
    const id = window.setTimeout(() => setStep((s) => (s + 1) % 3), STEP_MS);
    return () => {
      window.clearTimeout(id);
      fill?.cancel();
    };
  }, [step, paused]);

  // Each new screen slides in; marked parts (the tap, the tick, the reminder) follow.
  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    el.animate(
      [
        { opacity: 0, transform: "translateX(18px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 500, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
    el.querySelectorAll<HTMLElement>("[data-pop]").forEach((p) => {
      const delay = Number(p.dataset["pop"]);
      p.animate(
        [
          { opacity: 0, transform: "translateY(10px) scale(.92)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 520, delay, easing: "cubic-bezier(.2,.9,.3,1.25)", fill: "backwards" },
      );
    });
  }, [step]);

  return (
    <div className="grid items-center gap-10 md:grid-cols-[1fr_auto] md:gap-16">
      <div className="order-2 md:order-1">
        <ol
          className="space-y-3"
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
        >
          {[0, 1, 2].map((i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => setStep(i)}
                aria-current={i === step ? "step" : undefined}
                className={cn(
                  "relative w-full overflow-hidden rounded-2xl border p-4 text-left transition-[background-color,border-color,box-shadow] duration-500 sm:p-5",
                  i === step
                    ? "border-[#0a6cf0]/25 bg-white shadow-[0_20px_44px_-28px_rgba(10,108,240,0.55)] dark:bg-card"
                    : "border-transparent hover:bg-white/60 dark:hover:bg-card/50",
                )}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors duration-500",
                      i === step ? "bg-[#0a6cf0] text-white" : "bg-[#0a6cf0]/10 text-[#0a6cf0]",
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="font-display text-lg font-bold tracking-[-0.01em]">
                    {t(`lp2.cl.${i + 1}.t`)}
                  </span>
                </span>
                <span
                  className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-500",
                    i === step ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
                >
                  <span className="overflow-hidden">
                    <span className="block pl-11 pt-1.5 text-[15px] font-medium leading-relaxed text-muted-foreground">
                      {t(`lp2.cl.${i + 1}.b`)}
                    </span>
                  </span>
                </span>
                {i === step && (
                  <span
                    ref={bar}
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[#0a6cf0]/60"
                    style={{ transform: "scaleX(0)" }}
                  />
                )}
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* The client's phone. */}
      <div className="order-1 mx-auto w-[270px] md:order-2 md:w-[300px]" aria-hidden>
        <div className="overflow-hidden rounded-[2.2rem] border-[6px] border-neutral-900 bg-white shadow-[0_40px_90px_-35px_rgba(10,60,140,0.55)]">
          <div className="flex items-center gap-2.5 border-b border-slate-100 px-4 pb-3 pt-5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#3d9bff,#0a6cf0)] text-xs font-bold text-white">
              BC
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-bold text-slate-900">Barbearia Central</span>
              <span className="block text-[11px] font-medium text-slate-500">
                sycras.com/barbearia-central
              </span>
            </span>
          </div>
          <div ref={screen} className="h-[330px] px-4 pt-4 text-slate-900">
            {step === 0 && (
              <>
                <p className="text-[13px] font-bold">{t("lp2.cl.s.service")}</p>
                <ul className="mt-3 space-y-2">
                  {SERVICES.map(([name, dur, price], i) => (
                    <li
                      key={name}

                      className={cn(
                        "flex items-center justify-between rounded-xl border px-3 py-3",
                        i === 1
                          ? "border-[#0a6cf0] bg-[#0a6cf0]/5 ring-4 ring-[#0a6cf0]/10"
                          : "border-slate-200",
                      )}
                    >
                      <span>
                        <span className="block text-[13px] font-bold">{name}</span>
                        <span className="block text-[11px] font-medium text-slate-500">{dur}</span>
                      </span>
                      <span className="text-[13px] font-bold">{price}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {step === 1 && (
              <>
                <p className="text-[13px] font-bold">{t("lp2.cl.s.time")}</p>
                <div className="mt-3 grid grid-cols-5 gap-1.5">
                  {DAYS.map(([d, n], i) => (
                    <span
                      key={n}
                      className={cn(
                        "rounded-xl py-2 text-center",
                        i === 1 ? "bg-[#0a6cf0] text-white" : "bg-slate-100 text-slate-600",
                      )}
                    >
                      <span className="block text-[10px] font-bold uppercase">{d}</span>
                      <span className="block text-sm font-bold">{n}</span>
                    </span>
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {TIMES.map((h, i) => (
                    <span
                      key={h}

                      className={cn(
                        "rounded-xl border py-2.5 text-center text-[13px] font-bold",
                        i === 2 ? "border-[#0a6cf0] bg-[#0a6cf0] text-white" : "border-slate-200",
                      )}
                    >
                      {h}
                    </span>
                  ))}
                </div>
                <span
                  data-pop={1400}
                  className="mt-6 block rounded-full bg-[#0a6cf0] py-3 text-center text-[13px] font-bold text-white"
                >
                  {t("lp2.cl.s.confirm")}
                </span>
              </>
            )}
            {step === 2 && (
              <div className="flex h-full flex-col items-center pt-3 text-center">
                <span
                  data-pop={100}
                  className="flex size-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_14px_30px_-12px_rgba(16,185,129,0.8)]"
                >
                  <Check className="size-8" strokeWidth={3} />
                </span>
                <p data-pop={250} className="mt-4 font-display text-xl font-bold">
                  {t("lp2.cl.s.done")}
                </p>
                <p data-pop={350} className="mt-1 text-[13px] font-medium text-slate-500">
                  Corte + Barba · {t("lp2.cl.s.when")}
                </p>
                <div
                  data-pop={1300}
                  className="mt-8 flex w-full items-start gap-2.5 rounded-2xl bg-slate-100 p-3 text-left"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <MessageCircle className="size-4" strokeWidth={2.6} />
                  </span>
                  <span>
                    <span className="block text-[11px] font-bold text-slate-500">WhatsApp</span>
                    <span className="block text-[13px] font-semibold leading-snug">
                      {t("lp2.cl.s.remind")}
                    </span>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
