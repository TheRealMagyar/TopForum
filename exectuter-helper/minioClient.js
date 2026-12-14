const Minio = require("minio");

function readConfig() {
  const accessKey = process.env.MINIO_ACCESS_KEY || "";
  const secretKey = process.env.MINIO_SECRET_KEY || "";
  const raw = (process.env.MINIO_ENDPOINT || process.env.MINIO_HOST || "").trim();
  if (!accessKey || !secretKey || !raw) return null;

  let useSSL = process.env.MINIO_USE_SSL === "true";
  let endPoint = raw;
  let port = Number(process.env.MINIO_PORT || (useSSL ? 443 : 9000));
  if (raw.startsWith("http://") || raw.startsWith("https://")) {
    const url = new URL(raw);
    useSSL = url.protocol === "https:";
    endPoint = url.hostname;
    if (url.port) port = Number(url.port);
  } else if (raw.includes(":")) {
    const [host, rawPort] = raw.split(":");
    endPoint = host;
    if (rawPort) port = Number(rawPort);
  }
  return { endPoint, port, useSSL, accessKey, secretKey };
}

let client = null;
function api() {
  const config = readConfig();
  if (!config) return null;
  if (!client) client = new Minio.Client(config);
  return client;
}

const minioClient = {
  async removeObject(bucket, objectName) {
    const active = api();
    if (!active || !objectName) return;
    const name = process.env.MINIO_BUCKET || bucket;
    await active.removeObject(name, decodeURIComponent(objectName));
  },
};

module.exports = { minioClient };
