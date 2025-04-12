const Minio = require("minio");

const minioClient = new Minio.Client({
  endPoint: "minio", // ide minio -t kell irni ha dockeren fut... || ha localhoston akkor localhost-ot
  port: 9000,
  useSSL: false, // éles környezetben true
  accessKey: "minioadmin", // környezeti változó
  secretKey: "minioadmin", // környezeti változó
});

module.exports = { minioClient };
