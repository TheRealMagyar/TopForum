import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    socketHost: process.env.SOCKET_HOST || "",
    socketPort: process.env.SOCKET_PORT || "",
    socketUseSsl: process.env.SOCKET_USE_SSL === "true",
  });
}
