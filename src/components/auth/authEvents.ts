export const AUTH_CHANGED_EVENT = "primestorm:auth-changed";
export const AUTH_REQUEST_LOGIN_EVENT = "primestorm:auth-request-login";

export function notifyAuthChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function requestLogin() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(AUTH_REQUEST_LOGIN_EVENT));
}
