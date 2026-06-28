/**
 * Validates required environment variables at runtime.
 * Logs a table of missing variables if any are found.
 */
export function checkEnvironment() {
  const required = [
    "DATABASE_URL",
    "JWT_SECRET",
    "BLOB_READ_WRITE_TOKEN",
    "NEXT_PUBLIC_APP_URL",
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error("Environment Configuration Error:");
    console.table(missing.map((key) => ({ Variable: key, Status: "MISSING" })));
    return false;
  }

  console.log("Environment configuration is valid.");
  return true;
}

export function validateEnv() {
  if (!checkEnvironment()) {
    throw new Error("Missing required environment variables.");
  }
}
