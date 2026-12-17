import { NextResponse } from "next/server";
import { minioClient } from "@/utils/minioClient";

export async function GET(_request, { params }) {
  const { bucket, objectName } = await params;
  try {
    const file = await minioClient.readObject(
      decodeURIComponent(bucket),
      objectName
    );
    if (!file) return new NextResponse("Not found", { status: 404 });
    return new NextResponse(file.data, {
      status: 200,
      headers: {
        "Content-Type": file.contentType,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (error) {
    if (error?.code === "NotFound" || error?.code === "NoSuchKey") {
      return new NextResponse("Not found", { status: 404 });
    }
    console.error("Object read failed:", error);
    return new NextResponse("Not found", { status: 404 });
  }
}
