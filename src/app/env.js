//frontend konfigurációja (ez csak arra van h a frontend hogyan tud a backenddel közvetlen kommunikálni stb.)
export const env = {
  NEXTAUTH_URL: "https://topartiforum.eu",
  MINIO_HOST: "cdn.topartiforum.eu",
  MINIO_PORT: "9000",
  MINIO_USE_SSL: false,
  MINIO_ACCESS_KEY: "minioadmin",
  MINIO_SECRET_KEY: "minioadmin",
  //socket
  SOCKET_HOST: "socket.topartiforum.eu", //socket.topartiforum.eu localhost:3002
  //idk
  CLIENT_URL: "https://topartiforum.eu", //https://topartiforum.eu http://localhost:3000
  SOCKET_PORT: 3002,
  SOCKET_USE_SSL: true, //true
  EXECUTER_PORT: 3003,
};
