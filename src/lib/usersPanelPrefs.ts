/** Client-side prefs for `/settings/users-panel` (localStorage). */

export const USERS_PANEL_STORAGE_KEY = "ffp-users-panel-v1";

export type UsersPanelPrefs = {
  panelTitle: string;
  rowsPerPage: 5 | 10 | 25 | 50;
  defaultSort: "username" | "email" | "name";
  notes: string;
};

export const defaultUsersPanelPrefs: UsersPanelPrefs = {
  panelTitle: "User directory",
  rowsPerPage: 10,
  defaultSort: "username",
  notes: "",
};

export function parseUsersPanelPrefs(raw: string | null): UsersPanelPrefs {
  if (!raw) return defaultUsersPanelPrefs;
  try {
    const parsed = JSON.parse(raw) as Partial<UsersPanelPrefs>;
    const rows = parsed.rowsPerPage;
    const rowsPerPage =
      rows === 5 || rows === 10 || rows === 25 || rows === 50 ? rows : defaultUsersPanelPrefs.rowsPerPage;
    const sort = parsed.defaultSort;
    const defaultSort =
      sort === "email" || sort === "name" ? sort : defaultUsersPanelPrefs.defaultSort;
    return {
      panelTitle:
        typeof parsed.panelTitle === "string" ? parsed.panelTitle : defaultUsersPanelPrefs.panelTitle,
      rowsPerPage,
      defaultSort,
      notes: typeof parsed.notes === "string" ? parsed.notes : defaultUsersPanelPrefs.notes,
    };
  } catch {
    return defaultUsersPanelPrefs;
  }
}
