const { PrismaClient } = require("@prisma/client");

async function main() {
  const prisma = new PrismaClient();
  try {
    const migration = await prisma.$queryRawUnsafe(
      "SELECT migration_name, finished_at, rolled_back_at, applied_steps_count, checksum FROM _prisma_migrations WHERE migration_name='20260430210047_ticket_messages'",
    );
    const enumValues = await prisma.$queryRawUnsafe(
      "SELECT e.enumlabel FROM pg_enum e JOIN pg_type t ON e.enumtypid=t.oid WHERE t.typname='TicketStatus' ORDER BY e.enumsortorder",
    );
    const ticketStatusDefault = await prisma.$queryRawUnsafe(
      "SELECT column_default FROM information_schema.columns WHERE table_schema='public' AND table_name='Ticket' AND column_name='status'",
    );
    const ticketMessageTable = await prisma.$queryRawUnsafe(
      "SELECT to_regclass('public.\"TicketMessage\"')::text AS ticket_message_table",
    );

    // eslint-disable-next-line no-console
    console.log(
      JSON.stringify(
        {
          migration,
          enumValues,
          ticketStatusDefault,
          ticketMessageTable,
        },
        null,
        2,
      ),
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});

