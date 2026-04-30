import { requirePermission } from "@/lib/rbac";
import { TicketsTableClient } from "@/components/settings/tickets/TicketsTableClient";

export default async function TicketsPage() {
  const user = await requirePermission("tickets.view");
  if (!user) {
    return (
      <div className="p-6 sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Tickets</h1>
        <p className="mt-3 text-sm text-white/65">
          You do not have permission to view tickets.
        </p>
      </div>
    );
  }

  return <TicketsTableClient />;
}

