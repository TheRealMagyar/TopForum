import * as Minio from "minio";

export const minioClient = new Minio.Client({
  endPoint: "minio",
  port: 9000,
  useSSL: false, // éles környezetben true
  accessKey: "minioadmin", // környezeti változó
  secretKey: "minioadmin", // környezeti változó
});
