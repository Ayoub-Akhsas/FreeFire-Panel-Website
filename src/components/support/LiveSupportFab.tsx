"use client";

import { API_ENDPOINTS } from "@/lib/api-endpoints";
import { useEffect, useId, useRef, useState } from "react";
import { TicketCreateModal } from "@/components/support/TicketCreateModal";
import { AUTH_CHANGED_EVENT, requestLogin } from "@/components/auth/authEvents";
import { permissionAllowed, type AppPermission, type AppRole } from "@/lib/permissions";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

function IconHeadset(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M4 12a8 8 0 0 1 16 0v6a2 2 0 0 1-2 2h-2"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 14a2 2 0 0 0 2 2h1v-6H6a2 2 0 0 0-2 2v2Z"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 14a2 2 0 0 1-2 2h-1v-6h1a2 2 0 0 1 2 2v2Z"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconTicket(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M5 7.5A2.5 2.5 0 0 1 7.5 5h9A2.5 2.5 0 0 1 19 7.5v2.1a1.9 1.9 0 0 0 0 3.8v2.1A2.5 2.5 0 0 1 16.5 18h-9A2.5 2.5 0 0 1 5 15.5v-2.1a1.9 1.9 0 0 0 0-3.8V7.5Z"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinejoin="round"
      />
      <path
        d="M12 8v1.2M12 10.8V12M12 13.6v1.2"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconDiscord(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M19.34 5.46a16.22 16.22 0 0 0-3.9-1.24.06.06 0 0 0-.07.03c-.17.3-.36.68-.5.99a15.2 15.2 0 0 0-4.59 0c-.14-.31-.34-.69-.5-.99a.06.06 0 0 0-.07-.03c-1.36.23-2.68.65-3.9 1.24a.05.05 0 0 0-.03.02C3.32 9.13 2.86 12.67 3.09 16.17c0 .02.01.05.03.06 1.49 1.1 2.94 1.77 4.35 2.21.03.01.06 0 .08-.03.33-.45.63-.93.88-1.44.02-.04 0-.08-.04-.09-.48-.18-.94-.4-1.39-.64-.04-.02-.04-.09 0-.12.1-.08.2-.16.3-.24.02-.02.04-.02.07-.01 2.92 1.34 6.08 1.34 8.97 0 .02-.01.05-.01.07.01.1.08.2.16.3.24.04.03.03.1 0 .12-.45.25-.92.46-1.39.64-.04.02-.06.06-.04.09.26.51.55.99.88 1.44.02.03.05.04.08.03 1.41-.44 2.86-1.11 4.35-2.21.02-.01.03-.03.03-.06.28-4.05-.47-7.55-2.66-10.69a.05.05 0 0 0-.03-.02ZM8.68 14.49c-.88 0-1.6-.8-1.6-1.79s.7-1.79 1.6-1.79c.9 0 1.62.81 1.6 1.79 0 .99-.7 1.79-1.6 1.79Zm6.64 0c-.88 0-1.6-.8-1.6-1.79s.7-1.79 1.6-1.79c.9 0 1.62.81 1.6 1.79 0 .99-.7 1.79-1.6 1.79Z" />
    </svg>
  );
}

type LiveSupportFabProps = {
  /** Keep prop for backward compatibility; not used once ticket modal is enabled. */
  openTicketHref?: string;
};

export function LiveSupportFab({}: LiveSupportFabProps) {
  const [open, setOpen] = useState(false);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [pendingTicketAfterLogin, setPendingTicketAfterLogin] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const menuId = useId();

  async function openTicketFlow() {
    try {
      const r = await fetch(API_ENDPOINTS.AUTH.ME, { credentials: "same-origin" });
      const d = (await r.json().catch(() => ({}))) as {
        user?: { role?: AppRole; permissions?: AppPermission[] } | null;
      };
      const role = d.user?.role ?? "CLIENT";
      const perms = d.user?.permissions;
      if (d.user && !permissionAllowed(role, perms, "tickets.view")) {
        setTicketModalOpen(true);
        return;
      }
    } catch {
      // fallthrough to login request
    }
    setPendingTicketAfterLogin(true);
    requestLogin();
  }

  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (!open) return;
      const el = rootRef.current;
      if (!el) return;
      if (e.target instanceof Node && el.contains(e.target)) return;
      setOpen(false);
    }

    function onKeyDown(e: KeyboardEvent) {
      if (!open) return;
      if (e.key === "Escape") setOpen(false);
    }

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    const onAuthChanged = () => {
      if (!pendingTicketAfterLogin) return;
      void fetch(API_ENDPOINTS.AUTH.ME, { credentials: "same-origin" })
        .then((r) => r.json())
        .then((d: { user: { role: AppRole; permissions?: AppPermission[] } | null }) => {
          if (d.user && !permissionAllowed(d.user.role, d.user.permissions, "tickets.view")) {
            setTicketModalOpen(true);
          }
          setPendingTicketAfterLogin(false);
        })
        .catch(() => {
          setPendingTicketAfterLogin(false);
        });
    };
    window.addEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, onAuthChanged);
  }, [pendingTicketAfterLogin]);

  return (
    <div
      ref={rootRef}
      className={cx(
        "group fixed bottom-4 right-3 z-[70] flex flex-col items-end gap-3",
        "sm:bottom-6 sm:right-6",
      )}
    >
      <TicketCreateModal
        open={ticketModalOpen}
        onClose={() => setTicketModalOpen(false)}
      />
      <div
        id={menuId}
        role="menu"
        aria-hidden={!(open)}
        className={cx(
          "flex flex-col items-stretch gap-2",
          "transition-all duration-200 ease-out motion-reduce:transition-none",
          open ? "pointer-events-auto opacity-100 translate-y-0" : "pointer-events-none opacity-0 translate-y-2",
          "group-hover:pointer-events-auto group-hover:opacity-100 group-hover:translate-y-0",
        )}
      >
        <button
          type="button"
          role="menuitem"
          className={
            "flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left text-sm font-semibold text-white sm:gap-3 sm:px-3.5 sm:py-3 " +
            "bg-[#070b16]/85 ring-1 ring-white/10 backdrop-blur " +
            "shadow-[0_16px_50px_-28px_rgba(0,0,0,0.9)] " +
            "transition hover:ring-white/20 hover:bg-white/[0.06] " +
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e6b36]/65"
          }
          onClick={() => {
            setOpen(false);
            void openTicketFlow();
          }}
        >
          <span
            className={
              "inline-flex size-9 items-center justify-center rounded-xl sm:size-10 " +
              "bg-[radial-gradient(circle_at_30%_20%,rgba(14,107,54,0.45),rgba(56,189,248,0.22),rgba(0,0,0,0)_70%)] " +
              "ring-1 ring-white/10 shadow-[0_0_22px_rgba(14,107,54,0.25)]"
            }
            aria-hidden="true"
          >
            <IconTicket className="size-[18px] text-white" />
          </span>
          <span className="whitespace-nowrap">Open Ticket</span>
        </button>

        <a
          role="menuitem"
          href="https://discord.gg/VhgMmv5KTj"
          target="_blank"
          rel="noopener noreferrer"
          className={
            "flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm font-semibold text-white sm:gap-3 sm:px-3.5 sm:py-3 " +
            "bg-[#070b16]/85 ring-1 ring-white/10 backdrop-blur " +
            "shadow-[0_16px_50px_-28px_rgba(0,0,0,0.9)] " +
            "transition hover:ring-white/20 hover:bg-white/[0.06] " +
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e6b36]/65"
          }
          onClick={() => setOpen(false)}
        >
          <span
            className={
              "inline-flex size-9 items-center justify-center rounded-xl sm:size-10 " +
              "bg-[radial-gradient(circle_at_30%_20%,rgba(14,107,54,0.45),rgba(56,189,248,0.22),rgba(0,0,0,0)_70%)] " +
              "ring-1 ring-white/10 shadow-[0_0_22px_rgba(14,107,54,0.25)]"
            }
            aria-hidden="true"
          >
            <IconDiscord className="size-[18px] text-white" />
          </span>
          <span className="whitespace-nowrap">Discord</span>
        </a>
      </div>

      <button
        type="button"
        aria-haspopup="menu"
        aria-controls={menuId}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cx(
          "inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-sm font-semibold text-white sm:gap-3 sm:px-4 sm:py-3",
          "bg-[#0a0f1f]/90 ring-1 ring-white/12 backdrop-blur",
          "shadow-[0_18px_55px_-28px_rgba(0,0,0,0.95)]",
          "transition duration-200 ease-out motion-reduce:transition-none",
          "hover:bg-[#0d1326] hover:ring-white/20",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e6b36]/65",
        )}
      >
        <span
          className={cx(
            "inline-flex size-9 items-center justify-center rounded-full sm:size-11",
            "bg-[#0e6b36] shadow-[0_12px_34px_-16px_rgba(14,107,54,0.9)] ring-1 ring-white/10",
            "transition group-hover:brightness-110",
          )}
          aria-hidden="true"
        >
          <IconHeadset className="size-[18px] text-white sm:size-[20px]" />
        </span>
        <span className="hidden pr-1 sm:inline">Live Support</span>
      </button>
    </div>
  );
}

