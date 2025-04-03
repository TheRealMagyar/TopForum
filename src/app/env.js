//frontend konfigurációja (ez csak arra van h a frontend hogyan tud a backenddel közvetlen kommunikálni stb.)
export const env = {
  NEXTAUTH_URL: "https://topartiforum.eu:3000",
  MINIO_HOST: "cdn.topartiforum.eu||localhost",
  MINIO_PORT: "9000",
  MINIO_USE_SSL: false,
  MINIO_ACCESS_KEY: "minioadmin",
  MINIO_SECRET_KEY: "minioadmin",
  //socket
  SOCKET_HOST: "https://socket.topartiforum.eu",
  //idk
  CLIENT_URL: "https://topartiforum.eu",
  SOCKET_PORT: 3002,
  SOCKET_USE_SSL: true,
  EXECUTER_PORT: 3003,
};
