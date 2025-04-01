import * as Minio from "minio";

export const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_HOST, // vagy a szerver címe éles környezetben
  port: process.env.MINIO_PORT,
  useSSL: false, // éles környezetben true
  accessKey: "minioadmin", // környezeti változó
  secretKey: "minioadmin", // környezeti változó
});
