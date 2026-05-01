import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/rbac";
import { SettingsTicketChatClient } from "@/components/settings/tickets/SettingsTicketChatClient";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function SettingsTicketChatPage(props: PageProps) {
  const { id } = await props.params;

  const user = await requirePermission("tickets.view");
  if (!user) return notFound();

  const ticket = await prisma.ticket.findUnique({
    where: { id },
    select: {
      id: true,
      status: true,
      remark: true,
      productId: true,
      productName: true,
      productPriceCents: true,
      currency: true,
      createdAt: true,
      updatedAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          username: true,
          avatarUrl: true,
          role: true,
        },
      },
    },
  });
  if (!ticket) return notFound();

  return <SettingsTicketChatClient ticketId={ticket.id} initialTicket={ticket} currentUserId={user.id} />;
}

