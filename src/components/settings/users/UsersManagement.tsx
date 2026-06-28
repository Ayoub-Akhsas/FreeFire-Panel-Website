"use client";

import { API_ENDPOINTS } from "@/lib/api-endpoints";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { settingsPanelSurfaceClass } from "@/components/settings/settingsPanelSurface";
import { SkeletonTableRows, EmptyState, AlertBanner } from "@/components/ui/Skeletons";
import { permissionAllowed, type AppPermission, type AppRole } from "@/lib/permissions";
import {
  USERS_PANEL_STORAGE_KEY,
  defaultUsersPanelPrefs,
  parseUsersPanelPrefs,
} from "@/lib/usersPanelPrefs";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

type UserRow = {
  id: string;
  email: string;
  username: string;
  name: string | null;
  role: AppRole;
  avatarUrl?: string | null;
  lastLoginIp?: string | null;
  deviceCount?: number;
  createdAt: string;
};

function IconUserPlaceholder(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
      />
    </svg>
  );
}

function AvatarCell({ user }: { user: UserRow }) {
  const url = user.avatarUrl?.trim();
  if (url) {
    return (
      <div className="flex items-center gap-3">
        <img
          src={url}
          alt=""
          className="size-9 shrink-0 rounded-full border border-white/12 bg-white/5 object-cover"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        <div className="min-w-0">
          <div className="truncate font-medium text-white">{user.username}</div>
          <div className="truncate text-xs text-white/50">{user.name?.trim() ? user.name : user.email}</div>
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-white/65">
        <IconUserPlaceholder className="size-5" />
      </div>
      <div className="min-w-0">
        <div className="truncate font-medium text-white">{user.username}</div>
        <div className="truncate text-xs text-white/50">{user.name?.trim() ? user.name : user.email}</div>
      </div>
    </div>
  );
}

function IconSearch(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M11 18a7 7 0 100-14 7 7 0 000 14z" />
    </svg>
  );
}

function IconPencil(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
      />
    </svg>
  );
}

function IconKey(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z"
      />
    </svg>
  );
}

function IconTrash(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      />
    </svg>
  );
}

function IconPlus(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m7-7H5" />
    </svg>
  );
}

function IconChevronLeft(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 6l-6 6 6 6" />
    </svg>
  );
}

function IconChevronRight(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 6l6 6-6 6" />
    </svg>
  );
}

const inputClass =
  "w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3 text-sm text-white placeholder:text-white/35 focus:border-[#0e6b36]/50 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/30";

const selectRoleClass =
  "min-w-[7.75rem] cursor-pointer rounded-lg border border-white/10 bg-black/40 py-2 pl-3 pr-2 text-sm text-white focus:border-[#0e6b36]/50 focus:outline-none focus:ring-2 focus:ring-[#0e6b36]/30 disabled:cursor-wait disabled:opacity-55 [&>option]:bg-[#111827] [&>option]:text-white";

export function UsersManagement() {
  const [meChecked, setMeChecked] = useState(false);
  const [myRole, setMyRole] = useState<AppRole>("CLIENT");
  const [myPermissions, setMyPermissions] = useState<AppPermission[] | undefined>(undefined);
  const [users, setUsers] = useState<UserRow[]>([]);
  const canViewUsers = permissionAllowed(myRole, myPermissions, "users.view");
  const canCreateUsers = permissionAllowed(myRole, myPermissions, "users.create");
  const canUpdateUsers = permissionAllowed(myRole, myPermissions, "users.update");
  const canDeleteUsers = permissionAllowed(myRole, myPermissions, "users.delete");
  const canAssignOwner = myRole === "OWNER";

  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultUsersPanelPrefs.rowsPerPage);

  const [editUser, setEditUser] = useState<UserRow | null>(null);
  const [passwordUser, setPasswordUser] = useState<UserRow | null>(null);
  const [deleteUser, setDeleteUser] = useState<UserRow | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [roleUpdatingId, setRoleUpdatingId] = useState<string | null>(null);
  const [roleFlash, setRoleFlash] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput.trim()), 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
    setRoleFlash(null);
  }, [debouncedSearch]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(API_ENDPOINTS.AUTH.ME, { credentials: "include" });
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        setMyRole((data?.user?.role as AppRole) ?? "CLIENT");
        setMyPermissions(
          Array.isArray(data?.user?.permissions)
            ? (data.user.permissions as AppPermission[])
            : undefined,
        );
      } finally {
        if (!cancelled) setMeChecked(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !canViewUsers) return;
    const syncPageSize = () => {
      setPageSize(parseUsersPanelPrefs(localStorage.getItem(USERS_PANEL_STORAGE_KEY)).rowsPerPage);
    };
    syncPageSize();
    window.addEventListener("storage", syncPageSize);
    return () => window.removeEventListener("storage", syncPageSize);
  }, [canViewUsers]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setListError(null);
    try {
      const prefs =
        typeof window !== "undefined"
          ? parseUsersPanelPrefs(localStorage.getItem(USERS_PANEL_STORAGE_KEY))
          : defaultUsersPanelPrefs;
      const q = new URLSearchParams();
      if (debouncedSearch) q.set("q", debouncedSearch);
      q.set("sort", prefs.defaultSort);
      const res = await fetch(`${API_ENDPOINTS.ADMIN.USERS}?${q.toString()}`, { credentials: "include" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setListError(data?.error ?? "Could not load users");
        setUsers([]);
        return;
      }
      setUsers(Array.isArray(data.users) ? data.users : []);
    } catch {
      setListError("Could not load users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    if (!meChecked || !canViewUsers) return;
    loadUsers();
  }, [meChecked, canViewUsers, loadUsers]);

  const handleRoleChange = useCallback(async (user: UserRow, next: AppRole) => {
    if (next === user.role) return;
    setRoleUpdatingId(user.id);
    setRoleFlash(null);
    try {
      const res = await fetch(API_ENDPOINTS.ADMIN.USER_DETAIL(user.id), {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setRoleFlash(typeof data?.error === "string" ? data.error : "Could not update role");
        return;
      }
      if (data.user) {
        setUsers((prev) =>
          prev.map((x) => (x.id === user.id ? { ...x, ...(data.user as UserRow) } : x)),
        );
      }
    } catch {
      setRoleFlash("Could not update role");
    } finally {
      setRoleUpdatingId(null);
    }
  }, []);

  const totalPages = Math.max(1, Math.ceil(users.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageSlice = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return users.slice(start, start + pageSize);
  }, [users, safePage, pageSize]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  useEffect(() => {
    setPage(1);
  }, [pageSize]);

  if (!meChecked) {
    return (
      <div className="relative mx-auto w-full max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <div className="space-y-2 mb-8">
          <div className="h-8 w-32 animate-pulse rounded-lg bg-white/[0.06]" />
          <div className="h-4 w-64 animate-pulse rounded-lg bg-white/[0.06]" />
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] overflow-hidden">
          <table className="w-full border-collapse text-left text-sm">
            <tbody>
              <SkeletonTableRows columns={6} rows={4} />
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (!canViewUsers) {
    return (
      <div className="relative mx-auto w-full max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
        <p className="mt-3 text-sm text-white/65">
          You do not have permission to view users.
        </p>
        <Link
          href="/settings/profile"
          className="mt-6 inline-flex rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/90 transition hover:bg-white/10"
        >
          Back to profile
        </Link>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
          <p className="mt-1 text-sm text-white/60">Search by username or full name. Manage accounts below.</p>
        </div>
      </div>

      <div
        className={cx(
          "mt-8 overflow-hidden rounded-2xl",
          settingsPanelSurfaceClass,
        )}
      >
        <div className="flex flex-col gap-4 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <label className="relative block min-w-0 flex-1 sm:max-w-sm">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40">
              <IconSearch className="size-4" />
            </span>
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search"
              className={cx(inputClass, "pl-10")}
              autoComplete="off"
            />
          </label>
          {canCreateUsers ? (
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0e6b36] px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-[#0e6b36]/25 transition hover:bg-[#0a5529]"
            >
              <IconPlus className="size-4" />
              Add user
            </button>
          ) : null}
        </div>

        {roleFlash ? (
          <div className="border-b border-white/10 px-5 py-2.5 text-sm text-rose-300/95" role="alert">
            {roleFlash}
          </div>
        ) : null}

        <div className="overflow-x-auto lg:overflow-x-visible">
          <table className="w-full table-fixed border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.07] bg-white/[0.015]">
                <th className="w-[320px] px-5 py-3.5 text-[11px] font-semibold uppercase tracking-widest text-white/35">
                  User
                </th>
                <th className="w-[320px] px-5 py-3.5 text-[11px] font-semibold uppercase tracking-widest text-white/35">
                  Email
                </th>
                <th className="w-[180px] px-5 py-3.5 text-[11px] font-semibold uppercase tracking-widest text-white/35">
                  Latest IP
                </th>
                <th className="w-[100px] px-5 py-3.5 text-[11px] font-semibold uppercase tracking-widest text-white/35">
                  Devices
                </th>
                <th className="w-[150px] px-5 py-3.5 text-[11px] font-semibold uppercase tracking-widest text-white/35">
                  Role
                </th>
                <th className="w-[140px] px-5 py-3.5 text-right text-[11px] font-semibold uppercase tracking-widest text-white/35">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <SkeletonTableRows columns={6} rows={4} />
              ) : listError ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center">
                    <div className="flex justify-center">
                      <AlertBanner type="error" message={listError} />
                    </div>
                  </td>
                </tr>
              ) : pageSlice.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <EmptyState title="No users found" description="No users match your search criteria." />
                  </td>
                </tr>
              ) : (
                pageSlice.map((u) => (
                  <tr
                    key={u.id}
                    className="group border-b border-white/[0.05] transition-colors duration-150 hover:bg-white/[0.025]"
                  >
                    <td className="px-5 py-4">
                      <AvatarCell user={u} />
                    </td>
                    <td className="px-5 py-4 text-white/80" title={u.email}>
                      <span className="block truncate">{u.email}</span>
                    </td>
                    <td className="px-5 py-4 font-mono text-[12px] text-white/70">
                      {u.lastLoginIp?.trim() ? u.lastLoginIp : "—"}
                    </td>
                    <td className="px-5 py-4 tabular-nums text-white/80">
                      {typeof u.deviceCount === "number" ? u.deviceCount : "—"}
                    </td>
                    <td className="px-5 py-4">
                      <label className="sr-only" htmlFor={`user-role-${u.id}`}>
                        Role for {u.username}
                      </label>
                      <select
                        id={`user-role-${u.id}`}
                        disabled={
                          roleUpdatingId === u.id ||
                          !canUpdateUsers ||
                          (!canAssignOwner && u.role === "OWNER")
                        }
                        value={u.role}
                        onChange={(e) =>
                          void handleRoleChange(u, e.target.value as AppRole)
                        }
                        className={selectRoleClass}
                      >
                        <option value="OWNER" disabled={!canAssignOwner}>
                          Owner
                        </option>
                        <option value="ADMIN">Admin</option>
                        <option value="SUPPORT">Support</option>
                        <option value="MODERATOR">Moderator</option>
                        <option value="CLIENT">Client</option>
                      </select>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {canUpdateUsers ? (
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => setEditUser(u)}
                          className={cx(
                            "inline-flex size-9 items-center justify-center rounded-lg",
                            "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-500/30",
                            "shadow-[0_0_0_1px_rgba(14,107,54,0.10),0_10px_25px_-18px_rgba(16,185,129,0.55)]",
                            "transition hover:bg-emerald-500/25 hover:ring-emerald-400/45",
                            "focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050913]",
                          )}
                          aria-label={`Edit ${u.username}`}
                        >
                          <IconPencil className="size-[18px]" />
                        </button>
                        ) : null}
                        {canUpdateUsers ? (
                        <button
                          type="button"
                          title="Set new password"
                          onClick={() => setPasswordUser(u)}
                          className={cx(
                            "inline-flex size-9 items-center justify-center rounded-lg",
                            "bg-sky-500/15 text-white ring-1 ring-sky-500/30",
                            "shadow-[0_0_0_1px_rgba(14,107,54,0.10),0_10px_25px_-18px_rgba(14,165,233,0.55)]",
                            "transition hover:bg-sky-500/25 hover:ring-sky-400/45",
                            "focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050913]",
                          )}
                          aria-label={`Set new password for ${u.username}`}
                        >
                          <IconKey className="size-[18px]" />
                        </button>
                        ) : null}
                        {canDeleteUsers ? (
                        <button
                          type="button"
                          title="Delete"
                          onClick={() => setDeleteUser(u)}
                          className={cx(
                            "inline-flex size-9 items-center justify-center rounded-lg",
                            "bg-rose-500/15 text-rose-200 ring-1 ring-rose-500/30",
                            "shadow-[0_0_0_1px_rgba(14,107,54,0.10),0_10px_25px_-18px_rgba(244,63,94,0.55)]",
                            "transition hover:bg-rose-500/25 hover:ring-rose-400/45",
                            "focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050913]",
                          )}
                          aria-label={`Delete ${u.username}`}
                        >
                          <IconTrash className="size-[18px]" />
                        </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && !listError && users.length > pageSize ? (
          <div className="flex flex-wrap items-center justify-center gap-3 border-t border-white/10 px-4 py-4">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex size-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/80 transition hover:border-[#0e6b36]/35 hover:bg-[#0e6b36]/15 disabled:cursor-not-allowed disabled:opacity-35"
              aria-label="Previous page"
            >
              <IconChevronLeft className="size-4" />
            </button>
            {totalPages <= 12 ? (
              <div className="flex flex-wrap items-center justify-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setPage(n)}
                    className={cx(
                      "min-w-[2.25rem] rounded-lg px-2 py-1.5 text-sm font-medium transition",
                      n === safePage
                        ? "bg-[#0e6b36]/30 text-white ring-1 ring-[#0e6b36]/45"
                        : "text-white/55 hover:bg-[#0e6b36]/10 hover:text-white/90",
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            ) : (
              <span className="min-w-[7rem] text-center text-sm tabular-nums text-white/65">
                Page {safePage} of {totalPages}
              </span>
            )}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex size-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/80 transition hover:border-[#0e6b36]/35 hover:bg-[#0e6b36]/15 disabled:cursor-not-allowed disabled:opacity-35"
              aria-label="Next page"
            >
              <IconChevronRight className="size-4" />
            </button>
          </div>
        ) : null}
      </div>

      {canUpdateUsers && editUser ? (
        <EditModal
          user={editUser}
          onClose={() => setEditUser(null)}
          onSaved={(updated) => {
            setUsers((prev) => prev.map((x) => (x.id === updated.id ? { ...x, ...updated } : x)));
            setEditUser(null);
          }}
        />
      ) : null}

      {canUpdateUsers && passwordUser ? (
        <PasswordModal
          user={passwordUser}
          onClose={() => setPasswordUser(null)}
          onDone={() => setPasswordUser(null)}
        />
      ) : null}

      {canDeleteUsers && deleteUser ? (
        <DeleteModal
          user={deleteUser}
          onClose={() => setDeleteUser(null)}
          onDeleted={() => {
            setUsers((prev) => prev.filter((x) => x.id !== deleteUser.id));
            setDeleteUser(null);
          }}
        />
      ) : null}

      {canCreateUsers && addOpen ? (
        <AddUserModal
          onClose={() => setAddOpen(false)}
          onCreated={(user) => {
            setUsers((prev) => [user, ...prev]);
            setAddOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}

function EditModal({
  user,
  onClose,
  onSaved,
}: {
  user: UserRow;
  onClose: () => void;
  onSaved: (u: UserRow) => void;
}) {
  const [username, setUsername] = useState(user.username);
  const [email, setEmail] = useState(user.email);
  const [name, setName] = useState(user.name ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(API_ENDPOINTS.ADMIN.USER_DETAIL(user.id), {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          email,
          name: name.trim() === "" ? "" : name,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error ?? "Update failed");
        return;
      }
      if (data.user) onSaved(data.user as UserRow);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal
        aria-labelledby="edit-user-title"
        className={cx("w-full max-w-md rounded-2xl p-6 shadow-2xl", settingsPanelSurfaceClass)}
      >
        <h2 id="edit-user-title" className="text-lg font-semibold text-white">
          Edit user
        </h2>
        <p className="mt-1 text-sm text-white/55">Update username, email, or display name.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/45">
              Username
            </span>
            <input className={inputClass} value={username} onChange={(e) => setUsername(e.target.value)} required />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/45">Email</span>
            <input
              className={inputClass}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/45">
              Full name
            </span>
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white/90 hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#0e6b36] px-4 py-2 text-sm font-medium text-white shadow-lg shadow-[#0e6b36]/20 transition hover:bg-[#0a5529] disabled:opacity-50"
            >
              {saving ? "Saving…" : <><svg className="size-4 mr-1.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>Save</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PasswordModal({
  user,
  onClose,
  onDone,
}: {
  user: UserRow;
  onClose: () => void;
  onDone: () => void;
}) {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pw !== pw2) {
      setError("Passwords do not match");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(API_ENDPOINTS.ADMIN.USER_PASSWORD(user.id), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: pw }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error ?? "Could not set password");
        return;
      }
      onDone();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal
        aria-labelledby="pw-title"
        className={cx("w-full max-w-md rounded-2xl p-6 shadow-2xl", settingsPanelSurfaceClass)}
      >
        <h2 id="pw-title" className="text-lg font-semibold text-white">
          Set new password
        </h2>
        <p className="mt-1 text-sm text-white/55">
          For <span className="font-medium text-white/80">{user.username}</span>
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/45">
              New password
            </span>
            <input
              className={inputClass}
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/45">
              Confirm password
            </span>
            <input
              className={inputClass}
              type="password"
              value={pw2}
              onChange={(e) => setPw2(e.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </label>
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white/90 hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#0e6b36] px-4 py-2 text-sm font-medium text-white shadow-lg shadow-[#0e6b36]/20 transition hover:bg-[#0a5529] disabled:opacity-50"
            >
              {saving ? "Saving…" : <><svg className="size-4 mr-1.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>Update password</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteModal({
  user,
  onClose,
  onDeleted,
}: {
  user: UserRow;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirmDelete() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(API_ENDPOINTS.ADMIN.USER_DETAIL(user.id), {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error ?? "Could not delete");
        return;
      }
      onDeleted();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal
        aria-labelledby="del-title"
        className={cx("w-full max-w-md rounded-2xl p-6 shadow-2xl", settingsPanelSurfaceClass)}
      >
        <h2 id="del-title" className="text-lg font-semibold text-white">
          Delete user?
        </h2>
        <p className="mt-2 text-sm text-white/65">
          This will permanently remove <span className="font-medium text-white/90">{user.username}</span> and their
          data. This cannot be undone.
        </p>
        {error ? <p className="mt-3 text-sm text-rose-300">{error}</p> : null}
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white/90 hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            disabled={busy}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-500 disabled:opacity-50"
          >
            {busy ? "Deleting…" : <><svg className="size-4 mr-1.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>Delete</>}
          </button>
        </div>
      </div>
    </div>
  );
}

function AddUserModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (u: UserRow) => void;
}) {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(API_ENDPOINTS.ADMIN.USERS, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          username,
          password,
          name: name.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error ?? "Could not create user");
        return;
      }
      if (data.user) onCreated(data.user as UserRow);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal
        aria-labelledby="add-title"
        className={cx("w-full max-w-md rounded-2xl p-6 shadow-2xl", settingsPanelSurfaceClass)}
      >
        <h2 id="add-title" className="text-lg font-semibold text-white">
          Add user
        </h2>
        <p className="mt-1 text-sm text-white/55">Create a new account with a temporary password.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/45">Email</span>
            <input
              className={inputClass}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/45">Username</span>
            <input className={inputClass} value={username} onChange={(e) => setUsername(e.target.value)} required />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/45">
              Full name <span className="normal-case text-white/35">(optional)</span>
            </span>
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-white/45">Password</span>
            <input
              className={inputClass}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </label>
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white/90 hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#0e6b36] px-4 py-2 text-sm font-medium text-white shadow-lg shadow-[#0e6b36]/20 transition hover:bg-[#0a5529] disabled:opacity-50"
            >
              {saving ? "Creating…" : <><svg className="size-4 mr-1.5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>Create user</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
