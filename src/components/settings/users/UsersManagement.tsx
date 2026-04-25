"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { settingsPanelSurfaceClass } from "@/components/settings/settingsPanelSurface";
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
  role: "CLIENT" | "ADMIN";
  createdAt: string;
};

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
  "w-full rounded-xl border border-white/10 bg-black/30 py-2.5 px-3 text-sm text-white placeholder:text-white/35 focus:border-[#a020f0]/50 focus:outline-none focus:ring-2 focus:ring-[#a020f0]/30";

const selectRoleClass =
  "min-w-[7.75rem] cursor-pointer rounded-lg border border-white/10 bg-black/40 py-2 pl-3 pr-2 text-sm text-white focus:border-[#a020f0]/50 focus:outline-none focus:ring-2 focus:ring-[#a020f0]/30 disabled:cursor-wait disabled:opacity-55 [&>option]:bg-[#111827] [&>option]:text-white";

export function UsersManagement() {
  const [meChecked, setMeChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [users, setUsers] = useState<UserRow[]>([]);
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
        const res = await fetch("/api/auth/me", { credentials: "include" });
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        setIsAdmin(data?.user?.role === "ADMIN");
      } finally {
        if (!cancelled) setMeChecked(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !isAdmin) return;
    const syncPageSize = () => {
      setPageSize(parseUsersPanelPrefs(localStorage.getItem(USERS_PANEL_STORAGE_KEY)).rowsPerPage);
    };
    syncPageSize();
    window.addEventListener("storage", syncPageSize);
    return () => window.removeEventListener("storage", syncPageSize);
  }, [isAdmin]);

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
      const res = await fetch(`/api/admin/users?${q.toString()}`, { credentials: "include" });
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
    if (!meChecked || !isAdmin) return;
    loadUsers();
  }, [meChecked, isAdmin, loadUsers]);

  const handleRoleChange = useCallback(async (user: UserRow, next: "CLIENT" | "ADMIN") => {
    if (next === user.role) return;
    setRoleUpdatingId(user.id);
    setRoleFlash(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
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
      <div className="relative mx-auto w-full max-w-5xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <p className="text-sm text-white/60">Loading…</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="relative mx-auto w-full max-w-5xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
        <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
        <p className="mt-3 text-sm text-white/65">
          You need administrator access to manage users.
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
    <div className="relative mx-auto w-full max-w-5xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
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
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#a020f0] px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-[#a020f0]/25 transition hover:bg-[#8b1bd4]"
          >
            <IconPlus className="size-4" />
            Add user
          </button>
        </div>

        {roleFlash ? (
          <div className="border-b border-white/10 px-5 py-2.5 text-sm text-rose-300/95" role="alert">
            {roleFlash}
          </div>
        ) : null}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.04]">
                <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-white/50">
                  Username
                </th>
                <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-white/50">
                  Email
                </th>
                <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-white/50">
                  Full name
                </th>
                <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-white/50">
                  Role
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-white/50">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-white/50">
                    Loading users…
                  </td>
                </tr>
              ) : listError ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-rose-300/90">
                    {listError}
                  </td>
                </tr>
              ) : pageSlice.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-white/50">
                    No users match your search.
                  </td>
                </tr>
              ) : (
                pageSlice.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-white/[0.06] transition hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-4 font-medium text-white">{u.username}</td>
                    <td className="max-w-[220px] truncate px-5 py-4 text-white/85" title={u.email}>
                      {u.email}
                    </td>
                    <td className="px-5 py-4 text-white/85">{u.name?.trim() ? u.name : "—"}</td>
                    <td className="px-5 py-4">
                      <label className="sr-only" htmlFor={`user-role-${u.id}`}>
                        Role for {u.username}
                      </label>
                      <select
                        id={`user-role-${u.id}`}
                        disabled={roleUpdatingId === u.id}
                        value={u.role}
                        onChange={(e) =>
                          void handleRoleChange(u, e.target.value as "CLIENT" | "ADMIN")
                        }
                        className={selectRoleClass}
                      >
                        <option value="CLIENT">Client</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => setEditUser(u)}
                          className="rounded-lg p-2 text-white/55 transition hover:bg-[#a020f0]/15 hover:text-[#e9d5ff]"
                        >
                          <IconPencil className="size-[18px]" />
                        </button>
                        <button
                          type="button"
                          title="Set new password"
                          onClick={() => setPasswordUser(u)}
                          className="rounded-lg p-2 text-white/55 transition hover:bg-[#a020f0]/15 hover:text-[#e9d5ff]"
                        >
                          <IconKey className="size-[18px]" />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          onClick={() => setDeleteUser(u)}
                          className="rounded-lg p-2 text-white/55 transition hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <IconTrash className="size-[18px]" />
                        </button>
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
              className="inline-flex size-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/80 transition hover:border-[#a020f0]/35 hover:bg-[#a020f0]/15 disabled:cursor-not-allowed disabled:opacity-35"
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
                        ? "bg-[#a020f0]/30 text-white ring-1 ring-[#a020f0]/45"
                        : "text-white/55 hover:bg-[#a020f0]/10 hover:text-white/90",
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
              className="inline-flex size-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/80 transition hover:border-[#a020f0]/35 hover:bg-[#a020f0]/15 disabled:cursor-not-allowed disabled:opacity-35"
              aria-label="Next page"
            >
              <IconChevronRight className="size-4" />
            </button>
          </div>
        ) : null}
      </div>

      {editUser ? (
        <EditModal
          user={editUser}
          onClose={() => setEditUser(null)}
          onSaved={(updated) => {
            setUsers((prev) => prev.map((x) => (x.id === updated.id ? { ...x, ...updated } : x)));
            setEditUser(null);
          }}
        />
      ) : null}

      {passwordUser ? (
        <PasswordModal
          user={passwordUser}
          onClose={() => setPasswordUser(null)}
          onDone={() => setPasswordUser(null)}
        />
      ) : null}

      {deleteUser ? (
        <DeleteModal
          user={deleteUser}
          onClose={() => setDeleteUser(null)}
          onDeleted={() => {
            setUsers((prev) => prev.filter((x) => x.id !== deleteUser.id));
            setDeleteUser(null);
          }}
        />
      ) : null}

      {addOpen ? (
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
      const res = await fetch(`/api/admin/users/${user.id}`, {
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
              className="rounded-xl bg-[#a020f0] px-4 py-2 text-sm font-medium text-white shadow-lg shadow-[#a020f0]/20 transition hover:bg-[#8b1bd4] disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save"}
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
      const res = await fetch(`/api/admin/users/${user.id}/password`, {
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
              className="rounded-xl bg-[#a020f0] px-4 py-2 text-sm font-medium text-white shadow-lg shadow-[#a020f0]/20 transition hover:bg-[#8b1bd4] disabled:opacity-50"
            >
              {saving ? "Saving…" : "Update password"}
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
      const res = await fetch(`/api/admin/users/${user.id}`, {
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
            {busy ? "Deleting…" : "Delete"}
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
      const res = await fetch("/api/admin/users", {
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
              className="rounded-xl bg-[#a020f0] px-4 py-2 text-sm font-medium text-white shadow-lg shadow-[#a020f0]/20 transition hover:bg-[#8b1bd4] disabled:opacity-50"
            >
              {saving ? "Creating…" : "Create user"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
