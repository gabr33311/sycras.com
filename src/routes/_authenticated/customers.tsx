import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/app-shell";
import { EmptyState, LoadingRows, PageHeader, StickyTop } from "@/components/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMyBusiness } from "@/hooks/use-business";
import { initials } from "@/lib/format";
import {
  Users,
  ShieldCheck,
  Search,
  ChevronRight,
  Plus,
  HeartHandshake,
  MessageCircle,
} from "lucide-react";
import { avatarColor } from "@/lib/avatar";
import { PageTour } from "@/components/page-tour";
import { EditCustomerDialog, type EditableCustomer } from "@/components/edit-customer-dialog";
import { cn } from "@/lib/utils";
import { usePrefs } from "@/lib/prefs";
import { useAppointmentSheet } from "@/lib/appointment-sheet-context";

export const Route = createFileRoute("/_authenticated/customers")({
  head: () => ({
    meta: [
      { title: "Clientes — SYCRAS" },
      { name: "description", content: "A tua base de clientes, com histórico e contactos." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CustomersPage,
});

function CustomersPage() {
  const { business } = useMyBusiness();
  const { t } = usePrefs();
  const { openCustomer } = useAppointmentSheet();
  const qc = useQueryClient();
  const [term, setTerm] = useState("");
  const [tab, setTab] = useState<"all" | "lost" | "cancelled" | "blocked">("all");
  const [editing, setEditing] = useState<EditableCustomer | null>(null);
  const [creating, setCreating] = useState(false);

  const { data: cancelledMap } = useQuery({
    queryKey: ["customers-cancelled", business?.id],
    enabled: !!business,
    queryFn: async () => {
      const { data } = await supabase
        .from("appointments")
        .select("customer_id")
        .eq("business_id", business!.id)
        .eq("status", "cancelled")
        .not("customer_id", "is", null)
        .limit(1000);
      const map: Record<string, number> = {};
      for (const row of data ?? []) {
        if (row.customer_id) map[row.customer_id] = (map[row.customer_id] ?? 0) + 1;
      }
      return map;
    },
  });

  // Finished visits per client (count, last visit, next booking), for the rows and "lost" clients.
  const { data: visits } = useQuery({
    queryKey: ["customer-visits", business?.id],
    enabled: !!business,
    staleTime: 60_000,
    queryFn: async () => {
      const { data } = await supabase
        .from("appointments")
        .select("customer_id, starts_at, status")
        .eq("business_id", business!.id)
        .in("status", ["completed", "confirmed", "pending"])
        .not("customer_id", "is", null)
        .limit(10000);
      const now = Date.now();
      const out: Record<string, { n: number; last: number; next: number | null }> = {};
      for (const a of data ?? []) {
        const id = a.customer_id as string;
        const at = new Date(a.starts_at).getTime();
        const v = (out[id] ??= { n: 0, last: 0, next: null });
        if (a.status === "completed" || (a.status === "confirmed" && at < now)) {
          v.n += 1;
          v.last = Math.max(v.last, at);
        } else if (at >= now) v.next = v.next === null ? at : Math.min(v.next, at);
      }
      return out;
    },
  });
  // Lost = came before, nothing booked, and no visit for 60 days (same rule as the app).
  const lostIds = Object.entries(visits ?? {})
    .filter(([, v]) => v.n > 0 && v.next === null && Date.now() - v.last >= 60 * 86400000)
    .map(([id]) => id);

  const cancelledIds = Object.keys(cancelledMap ?? {});
  const { data, isLoading } = useQuery({
    queryKey: [
      "customers",
      business?.id,
      term,
      tab,
      tab === "cancelled" ? cancelledIds : tab === "lost" ? lostIds : null,
    ],
    // The "cancelled" tab needs the ids first; filtering happens in the query so it
    // isn't limited to the 100 most recent customers.
    enabled: !!business && (tab !== "cancelled" || !!cancelledMap) && (tab !== "lost" || !!visits),
    queryFn: async () => {
      if (tab === "cancelled" && cancelledIds.length === 0) return [];
      if (tab === "lost" && lostIds.length === 0) return [];
      let q = supabase
        .from("customers")
        .select("id, name, phone, email, notes, is_blocked, created_at")
        .eq("business_id", business!.id)
        .order("created_at", { ascending: false })
        .limit(100);
      if (tab === "blocked") q = q.eq("is_blocked", true);
      if (tab === "cancelled") q = q.in("id", cancelledIds);
      // shortcut: ids go in the URL, fine for a few hundred lost clients; past that, move it to SQL.
      if (tab === "lost") q = q.in("id", lostIds);
      const clean = term.trim().replace(/[%,()]/g, "");
      if (clean) q = q.or(`name.ilike.%${clean}%,phone.ilike.%${clean}%`);
      const { data } = await q;
      return data ?? [];
    },
  });

  const rows = data ?? [];
  const lostCount = tab === "all" && !term.trim() ? lostIds.length : 0;

  const ago = (ms: number) => {
    const d = Math.floor((Date.now() - ms) / 86400000);
    return d <= 0
      ? t("cust.ago.today")
      : d === 1
        ? t("cust.ago.yesterday")
        : d < 30
          ? t("cust.ago.days").replace("{n}", String(d))
          : d < 60
            ? t("cust.ago.month")
            : t("cust.ago.months").replace("{n}", String(Math.floor(d / 30)));
  };

  function callBack(c: { name: string; phone: string | null }) {
    const digits = (c.phone ?? "").replace(/\D/g, "");
    const wa = digits.length === 9 ? `351${digits}` : digits;
    const msg = t("cust.lost.msg")
      .replace("{name}", c.name.split(" ")[0] ?? c.name)
      .replace("{url}", `https://sycras.com/${business?.slug ?? ""}`);
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  }

  async function toggleBlock(id: string, blocked: boolean) {
    const { error } = await supabase
      .from("customers")
      .update({ is_blocked: !blocked })
      .eq("id", id);
    if (error) {
      toast.error(t("cust.toast.updateError"));
      return;
    }
    toast.success(blocked ? t("cust.toast.unblocked") : t("cust.toast.blocked"));
    qc.invalidateQueries({ queryKey: ["customers"] });
  }

  return (
    <AppShell onPrimaryAction={() => setCreating(true)}>
      <StickyTop>
        <PageHeader
          inline
          title={t("cust.title")}
          subtitle={t("cust.subtitle")}
          action={
            <Button size="sm" variant="outline" onClick={() => setCreating(true)}>
              <Plus className="size-4" />
              {t("cust.new")}
            </Button>
          }
        />

        <div data-tour="clients-search" className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder={t("cust.search.placeholder")}
            maxLength={60}
            className="border border-border pl-10"
          />
        </div>
      </StickyTop>

      <div
        data-tour="clients-tabs"
        className="mb-4 flex items-center gap-1.5 rounded-full bg-muted p-1 lg:max-w-md"
      >
        {(
          [
            ["all", t("cust.tab.all")],
            ["lost", t("cust.tab.lost")],
            ["cancelled", t("cust.tab.cancelled")],
            ["blocked", t("cust.tab.blocked")],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={cn(
              "h-9 flex-1 rounded-full text-[13px] font-bold transition-all duration-200",
              tab === value
                ? "bg-brand text-brand-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingRows />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<Users className="size-6" />}
          title={
            tab === "lost"
              ? t("cust.empty.lost")
              : tab === "cancelled"
                ? t("cust.empty.cancelled")
                : tab === "blocked"
                  ? t("cust.empty.blocked")
                  : term
                    ? t("cust.empty.noResults")
                    : t("cust.empty.none")
          }
          description={term ? t("cust.empty.desc.search") : t("cust.empty.desc.default")}
        />
      ) : (
        <>
          {/* Clients drifting away: the most valuable list, shown on top instead of hidden in the filter. */}
          {lostCount > 0 && (
            <button
              type="button"
              onClick={() => setTab("lost")}
              className="mb-3 flex w-full items-center gap-3 rounded-2xl bg-brand/10 p-3 text-left transition-colors hover:bg-brand/15 dark:bg-brand/20"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand text-brand-foreground">
                <HeartHandshake className="size-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">
                  {lostCount === 1
                    ? t("cust.lost.one")
                    : t("cust.lost.many").replace("{n}", String(lostCount))}
                </span>
                <span className="block text-xs text-muted-foreground">{t("cust.lost.cta")}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </button>
          )}
          <p className="mb-2 px-1 text-xs font-bold text-muted-foreground">
            {t(rows.length === 1 ? "cust.count.one" : "cust.count.many").replace(
              "{n}",
              String(rows.length),
            )}
          </p>
          <ul key={tab} className="animate-stagger grid gap-2.5 lg:grid-cols-2 xl:grid-cols-3">
            {rows.map((c, index) => (
              <li
                key={c.id}
                data-tour={index === 0 ? "clients-first" : undefined}
                className="surface surface-hover flex items-center gap-2 p-2 pr-3"
              >
                <button
                  type="button"
                  onClick={() => openCustomer(c.id)}
                  aria-label={`${t("cust.edit")} ${c.name}`}
                  className="flex min-h-14 min-w-0 flex-1 items-center gap-3.5 rounded-2xl p-2 text-left transition-colors hover:bg-muted/40"
                >
                  <span
                    className="flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                    // Each client keeps the same soft colour (from the name), as in the app.
                    style={{
                      color: avatarColor(c.name),
                      backgroundColor: `color-mix(in oklab, ${avatarColor(c.name)} 14%, transparent)`,
                    }}
                  >
                    {initials(c.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-bold leading-snug">{c.name}</p>
                    <p className="truncate text-sm font-normal leading-snug text-muted-foreground">
                      {visits?.[c.id]?.n
                        ? `${t("cust.lastVisit")} ${ago(visits[c.id]!.last)} · ${t(
                            visits[c.id]!.n === 1 ? "cust.visitOne" : "cust.visitMany",
                          ).replace("{n}", String(visits[c.id]!.n))}`
                        : (c.phone ?? c.email ?? t("cust.noContact"))}
                      {(cancelledMap?.[c.id] ?? 0) > 0 && (
                        <span className="ml-2 font-semibold text-destructive">
                          {cancelledMap![c.id]}{" "}
                          {cancelledMap![c.id]! > 1
                            ? t("cust.cancellations")
                            : t("cust.cancellation")}
                        </span>
                      )}
                    </p>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </button>
                {tab === "lost" && c.phone ? (
                  <Button
                    size="icon"
                    className="size-10 shrink-0"
                    aria-label={t("cust.lost.callBack")}
                    title={t("cust.lost.callBack")}
                    onClick={() => callBack(c)}
                  >
                    <MessageCircle />
                  </Button>
                ) : c.is_blocked ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="shrink-0 text-success hover:bg-success/10 hover:text-success"
                    onClick={() => toggleBlock(c.id, true)}
                  >
                    <ShieldCheck className="size-4" />
                    <span className="hidden sm:inline">{t("cust.unblock")}</span>
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        </>
      )}

      <EditCustomerDialog
        key={editing?.id ?? (creating ? "new" : "idle")}
        customer={editing}
        businessId={business?.id}
        open={!!editing || creating}
        onOpenChange={(v) => {
          if (!v) {
            setEditing(null);
            setCreating(false);
          }
        }}
      />
      <PageTour id="clientes" ready={!isLoading} />
    </AppShell>
  );
}
