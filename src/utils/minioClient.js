import { getPool } from "@/utils/mongoose-shim";

export function publicObjectUrl(bucket, objectName) {
  return `/api/files/${encodeURIComponent(bucket)}/${encodeURIComponent(objectName)}`;
}

export const minioClient = {
  async bucketExists() {
    await getPool();
    return true;
  },

  async makeBucket() {
    await getPool();
  },

  async putObject(bucket, objectName, buffer, meta = {}) {
    const pool = await getPool();
    const body = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);
    await pool.query(
      `INSERT INTO app_files (bucket, object_name, content_type, data)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (bucket, object_name)
       DO UPDATE SET content_type = EXCLUDED.content_type, data = EXCLUDED.data`,
      [bucket, objectName, meta["Content-Type"] || "application/octet-stream", body]
    );
  },

  async removeObject(bucket, objectName) {
    const pool = await getPool();
    const name = decodeURIComponent(objectName);
    await pool.query(
      "DELETE FROM app_files WHERE bucket = $1 AND (object_name = $2 OR object_name = $3)",
      [bucket, objectName, name]
    );
  },
};
