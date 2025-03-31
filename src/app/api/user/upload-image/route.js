import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connect from "@/utils/db";
import User from "@/models/user";
import { minioClient } from "@/utils/minioClient";

// POST kérés kezelése
export async function POST(req) {
  try {
    // 1. Hitelesítés ellenőrzése NextAuth segítségével
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Nem vagy bejelentkezve" },
        { status: 401 }
      );
    }

    // 2. MongoDB kapcsolat inicializálása
    await connect();

    // 3. FormData kinyerése a Web API használatával
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json(
        { error: "Nincs fájl feltöltve" },
        { status: 400 }
      );
    }

    // 4. Fájl típusának és méretének ellenőrzése
    const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
    const maxSize = 1 * 1024 * 1024; // 1 MB

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Csak JPG, PNG és GIF fájlok engedélyezettek" },
        { status: 400 }
      );
    }

    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "A fájl mérete nem lehet nagyobb, mint 1 MB" },
        { status: 400 }
      );
    }

    // 5. Fájl adatainak előkészítése
    const bucketName = "profile-images";
    const objectName = `${session.user.id}-${Date.now()}-${file.name}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    // 6. Bucket ellenőrzése és létrehozása, ha nem létezik
    const bucketExists = await minioClient.bucketExists(bucketName);
    if (!bucketExists) {
      await minioClient.makeBucket(bucketName, "us-east-1");
    }

    // 7. Fájl feltöltése a MinIO-ba
    await minioClient.putObject(bucketName, objectName, buffer, {
      "Content-Type": file.type,
    });

    // 8. URL generálása környezeti változókból
    const minioHost = process.env.MINIO_HOST || "localhost:9000";
    const protocol = process.env.MINIO_USE_SSL === "true" ? "https" : "http";
    const imageUrl = `${protocol}://${minioHost}/${bucketName}/${objectName}`;

    // 9. Felhasználó frissítése MongoDB-ben
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json(
        { error: "Felhasználó nem található" },
        { status: 404 }
      );
    }

    user.image = imageUrl;
    await user.save();

    // 10. Sikeres válasz visszaküldése
    return NextResponse.json(
      { message: "Kép sikeresen feltöltve", imageUrl },
      { status: 200 }
    );
  } catch (error) {
    console.error("Hiba történt a kép feltöltése során:", error);
    return NextResponse.json(
      { error: "Szerver hiba történt" },
      { status: 500 }
    );
  }
}
