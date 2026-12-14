// Browser settings that must not contain secrets.
// The live socket address comes from /api/runtime-config (SOCKET_HOST).
export const env = {
  NEXTAUTH_URL: "",
  CLIENT_URL: "",
};
