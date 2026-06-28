export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/auth/login",
    LOGOUT: "/api/auth/logout",
    ME: "/api/auth/me",
    PROFILE: "/api/auth/profile",
    REGISTER: "/api/auth/register",
    PASSWORD: "/api/auth/password",
    AVATAR: "/api/auth/avatar",
  },
  ADMIN: {
    AUDIT_LOGS: "/api/admin/audit-logs",
    DOWNLOADS: "/api/admin/downloads",
    USERS: "/api/admin/users",
    USER_PASSWORD: (id: string) => `/api/admin/users/${id}/password`,
    USER_DETAIL: (id: string) => `/api/admin/users/${id}`,
    DOWNLOAD_DETAIL: (id: string) => `/api/admin/downloads/${id}`,
    DOWNLOAD_UPLOAD: (id: string) => `/api/admin/downloads/${id}/upload`,
    DOWNLOAD_DELETE: (id: string) => `/api/admin/downloads/${id}/delete`,
  },
  PRODUCTS: {
    BASE: "/api/products",
    DETAIL: (id: string) => `/api/products/${id}`,
  },
  DOWNLOADS: {
    BASE: "/api/downloads",
    TRACK: (id: string) => `/api/downloads/${id}/track`,
  },
  TICKETS: {
    BASE: "/api/tickets",
    MINE: "/api/tickets/mine",
    MESSAGES: (id: string) => `/api/tickets/${id}/messages`,
    DETAIL: (id: string) => `/api/tickets/${id}`,
  },
  UPLOADS: {
    PRODUCT_IMAGE: "/api/uploads/product-image",
    TICKET_ATTACHMENT: "/api/uploads/ticket-attachment",
  },
  NOTIFICATIONS: {
    BASE: "/api/notifications",
    READ_ALL: "/api/notifications/read-all",
    READ: (id: string) => `/api/notifications/${id}/read`,
  },
  SETTINGS: {
    PERMISSIONS: "/api/settings/permissions",
    PERMISSIONS_RESET: "/api/settings/permissions/reset",
  },
};
