//frontend konfigurációja (ez csak arra van h a frontend hogyan tud a backenddel közvetlen kommunikálni stb.)
export const env = {
  NEXTAUTH_URL: "https://topartiforum.eu",
  MINIO_HOST: "cdn.topartiforum.eu",
  MINIO_PORT: "9000",
  MINIO_USE_SSL: false,
  MINIO_ACCESS_KEY: "minioadmin",
  MINIO_SECRET_KEY: "minioadmin",
  //socket
  SOCKET_HOST: "localhost:3002", //socket.topartiforum.eu
  //idk
  CLIENT_URL: "http://localhost:3000", //https://topartiforum.eu
  SOCKET_PORT: 3002,
  SOCKET_USE_SSL: false, //true
  EXECUTER_PORT: 3003,
};
