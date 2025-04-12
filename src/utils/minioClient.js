import * as Minio from "minio";

export const minioClient = new Minio.Client({
  endPoint: "minio", //ide minio -t kell irni ha dockeren fut... || ha localhoston akkor localhost-ot
  port: 9000,
  useSSL: false, // éles környezetben true
  accessKey: "minioadmin", // környezeti változó
  secretKey: "minioadmin", // környezeti változó
});
