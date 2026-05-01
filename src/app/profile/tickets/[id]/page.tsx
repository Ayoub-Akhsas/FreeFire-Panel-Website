import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/sessionUser";
import { prisma } from "@/lib/prisma";
import { ProfileTicketChatClient } from "@/components/profile/tickets/ProfileTicketChatClient";

export const metadata: Metadata = {
  title: "Ticket · Profile",
  description: "Support ticket chat",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileTicketChatPage(props: PageProps) {
  const { id } = await props.params;

  const user = await getSessionUser();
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
      userId: true,
    },
  });
  if (!ticket) return notFound();
  if (ticket.userId !== user.id) return notFound();

  return <ProfileTicketChatClient ticketId={ticket.id} initialTicket={ticket} currentUserId={user.id} />;
}

