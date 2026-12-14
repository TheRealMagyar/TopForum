import { NextResponse } from "next/server";
import { getPool } from "@/utils/mongoose-shim";

export async function GET(_request, { params }) {
  const { bucket, objectName } = await params;
  const name = decodeURIComponent(objectName);
  const pool = await getPool();
  const result = await pool.query(
    "SELECT content_type, data FROM app_files WHERE bucket = $1 AND object_name = $2",
    [decodeURIComponent(bucket), name]
  );
  if (result.rowCount === 0) {
    return new NextResponse("Not found", { status: 404 });
  }
  const row = result.rows[0];
  return new NextResponse(row.data, {
    status: 200,
    headers: {
      "Content-Type": row.content_type || "application/octet-stream",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
