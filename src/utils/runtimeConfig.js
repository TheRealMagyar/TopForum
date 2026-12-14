export function ensureRuntimeConfig() {
  if (!process.env.NEXTAUTH_SECRET) {
    if (process.env.CURSOR_APP_ID) {
      process.env.NEXTAUTH_SECRET = `topforum-${process.env.CURSOR_APP_ID}`;
    } else if (process.env.NODE_ENV !== "production") {
      process.env.NEXTAUTH_SECRET = "topforum-dev-secret";
    }
  }
}

ensureRuntimeConfig();

export function bindAuthUrl(request) {
  ensureRuntimeConfig();
  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return;
  const forwarded = request.headers.get("x-forwarded-proto");
  const proto =
    forwarded || (host.includes("localhost") || host.startsWith("127.") ? "http" : "https");
  process.env.NEXTAUTH_URL = `${proto}://${host}`;
}
