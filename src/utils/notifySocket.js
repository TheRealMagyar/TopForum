import axios from "axios";

export async function notifySocket(path, payload) {
  const host = process.env.SOCKET_HOST;
  if (!host) return;

  const port = process.env.SOCKET_PORT || "3002";
  const protocol = process.env.SOCKET_USE_SSL === "true" ? "https" : "http";
  try {
    await axios.post(`${protocol}://${host}:${port}${path}`, payload, {
      timeout: 1500,
    });
  } catch (error) {
    console.warn(`Socket notify skipped for ${path}: ${error.message}`);
  }
}
