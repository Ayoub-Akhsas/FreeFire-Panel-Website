import { requirePermission } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { settingsPanelSurfaceClass } from "@/components/settings/settingsPanelSurface";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(d: Date) {
  return new Intl.DateTimeFormat(undefined, { month: "short", year: "2-digit" }).format(d);
}

function rangeLastMonths(count: number) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - (count - 1), 1);
  const months: Array<{ key: string; label: string; start: Date }> = [];
  for (let i = 0; i < count; i++) {
    const mStart = new Date(start.getFullYear(), start.getMonth() + i, 1);
    months.push({ key: monthKey(mStart), label: monthLabel(mStart), start: mStart });
  }
  return { start, months };
}

function StatCard({
  title,
  value,
  sub,
}: {
  title: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className={cx("rounded-2xl p-5 backdrop-blur", settingsPanelSurfaceClass)}>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-white/45">{title}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-white">{value}</p>
      {sub ? <p className="mt-1 text-xs text-white/55">{sub}</p> : null}
    </div>
  );
}

function BarChart({
  title,
  subtitle,
  series,
  colorClass,
}: {
  title: string;
  subtitle?: string;
  series: Array<{ label: string; value: number; tooltip?: string }>;
  colorClass: string;
}) {
  const max = Math.max(1, ...series.map((s) => s.value));
  return (
    <div className={cx("rounded-2xl p-5 backdrop-blur", settingsPanelSurfaceClass)}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white/90">{title}</p>
          {subtitle ? <p className="mt-1 text-xs text-white/55">{subtitle}</p> : null}
        </div>
      </div>
      <div className="mt-5 flex items-end gap-2">
        {series.map((s) => (
          <div key={s.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
            <div
              className="relative w-full overflow-hidden rounded-full bg-black/25 ring-1 ring-white/10"
              style={{ height: 92 }}
              title={s.tooltip ?? `${s.label}: ${s.value}`}
            >
              <div
                className={cx("absolute inset-x-0 bottom-0 rounded-full", colorClass)}
                style={{ height: `${Math.round((s.value / max) * 100)}%` }}
              />
            </div>
            <span className="text-[11px] text-white/55">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function SettingsDashboardPage() {
  const user = await requirePermission("analytics.view");
  if (!user) {
    return (
      <div className="p-6 sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Dashboard</h1>
        <p className="mt-3 text-sm text-white/65">You do not have permission to view dashboard analytics.</p>
      </div>
    );
  }

  const { start, months } = rangeLastMonths(12);

  const [productsCreated, paidOrders, products] = await Promise.all([
    prisma.product.findMany({
      where: { createdAt: { gte: start } },
      select: { createdAt: true },
    }),
    prisma.order.findMany({
      where: { createdAt: { gte: start }, status: "PAID" },
      select: { createdAt: true, userId: true },
    }),
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        active: true,
        stockQty: true,
        stockStatus: true,
        createdAt: true,
      },
    }),
  ]);

  const productsPerMonth = new Map<string, number>(months.map((m) => [m.key, 0]));
  for (const p of productsCreated) {
    const key = monthKey(p.createdAt);
    productsPerMonth.set(key, (productsPerMonth.get(key) ?? 0) + 1);
  }

  const clientsPerMonth = new Map<string, Set<string>>(months.map((m) => [m.key, new Set()]));
  for (const o of paidOrders) {
    const key = monthKey(o.createdAt);
    clientsPerMonth.get(key)?.add(o.userId);
  }

  const productsSeries = months.map((m) => ({
    label: m.label,
    value: productsPerMonth.get(m.key) ?? 0,
  }));

  const clientsSeries = months.map((m) => ({
    label: m.label,
    value: clientsPerMonth.get(m.key)?.size ?? 0,
  }));

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.active).length;
  const inStockProducts = products.filter((p) => p.stockQty > 0 && p.stockStatus === "IN_STOCK").length;

  return (
    <div className="p-6 sm:p-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Dashboard</h1>
        <p className="max-w-2xl text-sm text-white/65">
          Overview of product growth, stock availability, and monthly purchasing clients.
        </p>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard title="Total products" value={String(totalProducts)} sub={`${activeProducts} active`} />
        <StatCard title="In stock" value={String(inStockProducts)} sub="Products with stock > 0" />
        <StatCard title="Paid orders (12 mo)" value={String(paidOrders.length)} sub="Orders with status = PAID" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <BarChart
          title="Products added per month"
          subtitle="Last 12 months"
          series={productsSeries}
          colorClass="bg-[#0e6b36]"
        />
        <BarChart
          title="Clients who purchased per month"
          subtitle="Unique purchasers (paid orders)"
          series={clientsSeries}
          colorClass="bg-emerald-500"
        />
      </div>

      <div className={cx("mt-6 overflow-hidden rounded-2xl backdrop-blur", settingsPanelSurfaceClass)}>
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-white/90">Stock by product</p>
            <p className="mt-1 text-xs text-white/55">Quantity and availability shown to customers.</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-black/20">
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">Product</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">Active</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">Stock qty</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">Stock status</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">Created</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const inStock = p.stockQty > 0 && p.stockStatus === "IN_STOCK";
                return (
                  <tr key={p.id} className="border-b border-white/10 last:border-0 hover:bg-white/[0.03]">
                    <td className="px-4 py-3">
                      <p className="font-medium text-white/90">{p.title}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cx(
                          "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ring-1",
                          p.active
                            ? "bg-emerald-500/10 text-emerald-200 ring-emerald-300/25"
                            : "bg-white/5 text-white/60 ring-white/10",
                        )}
                      >
                        {p.active ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-white/80">{p.stockQty}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cx(
                          "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ring-1",
                          inStock
                            ? "bg-emerald-500/10 text-emerald-200 ring-emerald-300/25"
                            : "bg-rose-500/10 text-rose-200 ring-rose-300/25",
                        )}
                      >
                        <span className={cx("inline-block size-1.5 rounded-full", inStock ? "bg-emerald-300" : "bg-rose-300")} />
                        {inStock ? "In stock" : "Out of stock"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-white/65">
                      {new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "2-digit" }).format(
                        p.createdAt,
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

