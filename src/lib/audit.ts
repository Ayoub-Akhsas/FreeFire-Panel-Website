import "server-only";

import type { Prisma } from "@prisma/client";
import type { SessionUserRecord } from "@/lib/sessionUser";
import { prisma } from "@/lib/prisma";

function firstForwardedIp(h: string | null): string | null {
  if (!h) return null;
  const first = h.split(",")[0]?.trim();
  if (!first) return null;
  return first.replace(/^\[|\]$/g, "");
}

export function extractClientIp(req: Request | null | undefined): string | null {
  if (!req) return null;
  const xff = firstForwardedIp(req.headers.get("x-forwarded-for"));
  if (xff) return xff.slice(0, 128);
  const xri = req.headers.get("x-real-ip")?.trim();
  if (xri) return xri.slice(0, 128);
  return null;
}

export function extractUserAgent(req: Request | null | undefined): string | null {
  if (!req) return null;
  return req.headers.get("user-agent")?.slice(0, 2048) ?? null;
}

export type AuditActorInput = Pick<SessionUserRecord, "id" | "email" | "role">;

export async function logAuditAction(opts: {
  action: string;
  entityType: string;
  entityId?: string | null;
  actor: AuditActorInput | null;
  targetUserId?: string | null;
  metadata?: Prisma.InputJsonValue | null;
  request?: Request | null;
}): Promise<void> {
  if (!opts.actor?.id) return;
  try {
    await prisma.auditLog.create({
      data: {
        action: opts.action,
        entityType: opts.entityType,
        entityId: opts.entityId ?? null,
        actorId: opts.actor.id,
        actorRole: String(opts.actor.role),
        actorEmail: opts.actor.email,
        targetUserId: opts.targetUserId ?? null,
        metadata: opts.metadata === undefined || opts.metadata === null ? undefined : opts.metadata,
        ipAddress: extractClientIp(opts.request),
        userAgent: extractUserAgent(opts.request),
      },
    });
  } catch (e) {
    console.error("[audit] logAuditAction failed", e);
  }
}
