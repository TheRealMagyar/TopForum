import * as Minio from "minio";
import { getPool } from "@/utils/mongoose-shim";

let minioClientInstance = null;

function readMinioConfig() {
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

  const publicBase = (
    process.env.MINIO_PUBLIC_URL ||
    `${useSSL ? "https" : "http"}://${endPoint}:${port}`
  ).replace(/\/$/, "");

  return { endPoint, port, useSSL, accessKey, secretKey, publicBase };
}

function client() {
  const config = readMinioConfig();
  if (!config) return null;
  if (!minioClientInstance) {
    minioClientInstance = new Minio.Client({
      endPoint: config.endPoint,
      port: config.port,
      useSSL: config.useSSL,
      accessKey: config.accessKey,
      secretKey: config.secretKey,
    });
  }
  return { api: minioClientInstance, config };
}

export function storageBucket(logicalBucket) {
  return process.env.MINIO_BUCKET || logicalBucket;
}

export function publicObjectUrl(logicalBucket, objectName) {
  const active = client();
  const bucket = storageBucket(logicalBucket);
  if (!active) {
    return `/api/files/${encodeURIComponent(logicalBucket)}/${encodeURIComponent(objectName)}`;
  }
  return `${active.config.publicBase}/${bucket}/${encodeURIComponent(objectName)}`;
}

async function postgresPut(bucket, objectName, buffer, contentType) {
  const pool = await getPool();
  const body = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
  await pool.query(
    `INSERT INTO app_files (bucket, object_name, content_type, data)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (bucket, object_name)
     DO UPDATE SET content_type = EXCLUDED.content_type, data = EXCLUDED.data`,
    [bucket, objectName, contentType, body]
  );
}

async function postgresRemove(bucket, objectName) {
  const pool = await getPool();
  const name = decodeURIComponent(objectName);
  await pool.query(
    "DELETE FROM app_files WHERE bucket = $1 AND (object_name = $2 OR object_name = $3)",
    [bucket, objectName, name]
  );
}

function downloadPolicy(bucket) {
  return JSON.stringify({
    Version: "2012-10-17",
    Statement: [
      {
        Effect: "Allow",
        Principal: { AWS: ["*"] },
        Action: ["s3:GetObject"],
        Resource: [`arn:aws:s3:::${bucket}/*`],
      },
    ],
  });
}

async function ensureBucket(api, bucket) {
  const name = storageBucket(bucket);
  const exists = await api.bucketExists(name);
  if (!exists) await api.makeBucket(name, "us-east-1");
  await api.setBucketPolicy(name, downloadPolicy(name));
  return name;
}

export const minioClient = {
  async bucketExists(bucket) {
    const active = client();
    if (!active) {
      await getPool();
      return true;
    }
    return active.api.bucketExists(storageBucket(bucket));
  },

  async makeBucket(bucket) {
    const active = client();
    if (!active) {
      await getPool();
      return;
    }
    await ensureBucket(active.api, bucket);
  },

  async putObject(bucket, objectName, buffer, meta = {}) {
    const active = client();
    const body = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
    const contentType = meta["Content-Type"] || "application/octet-stream";
    if (!active) {
      await postgresPut(bucket, objectName, body, contentType);
      return;
    }
    const name = await ensureBucket(active.api, bucket);
    await active.api.putObject(name, objectName, body, body.length, {
      "Content-Type": contentType,
    });
  },

  async readObject(bucket, objectName) {
    const active = client();
    if (!active) return null;
    const name = decodeURIComponent(objectName);
    const stat = await active.api.statObject(bucket, name);
    const stream = await active.api.getObject(bucket, name);
    const chunks = [];
    for await (const chunk of stream) chunks.push(chunk);
    const meta = stat.metaData || {};
    return {
      data: Buffer.concat(chunks),
      contentType:
        meta["content-type"] || meta["Content-Type"] || "application/octet-stream",
    };
  },

  async removeObject(bucket, objectName) {
    const name = decodeURIComponent(objectName);
    const active = client();
    if (!active) {
      await postgresRemove(bucket, name);
      return;
    }
    await active.api.removeObject(storageBucket(bucket), name);
  },
};
