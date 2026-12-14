// Browser connection settings. Realtime and object storage stay on this app
// unless a separate socket host is configured for a self-hosted stack.
export const env = {
  NEXTAUTH_URL: "",
  SOCKET_HOST: "",
  SOCKET_PORT: "",
  SOCKET_USE_SSL: false,
  CLIENT_URL: "",
};
