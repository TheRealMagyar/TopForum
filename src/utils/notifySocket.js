import axios from "axios";

export function socketBaseUrl() {
  const host = process.env.SOCKET_HOST;
  if (!host) return "";
  const protocol = process.env.SOCKET_USE_SSL === "true" ? "https" : "http";
  const port =
    process.env.SOCKET_PORT && !host.includes(":")
      ? `:${process.env.SOCKET_PORT}`
      : "";
  return `${protocol}://${host}${port}`;
}

export async function notifySocket(path, payload) {
  const base = socketBaseUrl();
  if (!base) return;
  try {
    await axios.post(`${base}${path}`, payload, { timeout: 1500 });
  } catch (error) {
    console.warn(`Socket notify skipped for ${path}: ${error.message}`);
  }
}
