import * as Minio from "minio";

export const minioClient = new Minio.Client({
  endPoint: "localhost", // vagy a szerver címe éles környezetben
  port: 9000,
  useSSL: false, // éles környezetben true
  accessKey: "minioadmin", // környezeti változó
  secretKey: "minioadmin", // környezeti változó
});
