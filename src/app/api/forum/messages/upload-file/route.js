// app/api/upload-file/route.js
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { minioClient } from "@/utils/minioClient";

export async function POST(req) {
  try {
    // 1. Hitelesítés ellenőrzése
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Nem vagy bejelentkezve" },
        { status: 401 }
      );
    }

    // 2. FormData kinyerése
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json(
        { error: "Nincs fájl feltöltve" },
        { status: 400 }
      );
    }

    // 3. Fájlméret ellenőrzése
    if (file.size > 3 * 1024 * 1024) {
      return NextResponse.json(
        { error: "A fájl mérete nem lehet nagyobb, mint 3 MB" },
        { status: 400 }
      );
    }

    // 4. Fájl adatainak előkészítése
    const bucketName = "chat-attachments";
    const objectName = `${session.user.id}-${Date.now()}-${file.name}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    // 5. Bucket ellenőrzése és létrehozása, ha nem létezik
    const bucketExists = await minioClient.bucketExists(bucketName);
    if (!bucketExists) {
      await minioClient.makeBucket(bucketName, "us-east-1");
    }

    // 6. Fájl feltöltése a MinIO-ba
    await minioClient.putObject(bucketName, objectName, buffer, {
      "Content-Type": file.type,
    });

    // 7. URL generálása környezeti változókból
    const minioHost = process.env.MINIO_HOST || "localhost:9000";
    const protocol = process.env.MINIO_USE_SSL === "true" ? "https" : "http";
    const fileUrl = `${protocol}://${minioHost}/${bucketName}/${objectName}`;
    console.log("sigma bells" + fileUrl);
    // 8. Sikeres válasz visszaküldése
    return NextResponse.json({ fileUrl }, { status: 200 });
  } catch (error) {
    console.error("Hiba a fájl feltöltésekor:", error);
    return NextResponse.json(
      { error: "Szerver hiba történt" },
      { status: 500 }
    );
  }
}
