import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { minioClient } from "@/utils/minioClient"; // MinIO kliens inicializálása

export async function DELETE(req) {
  try {
    // Hitelesítés: Ellenőrizzük, hogy a felhasználó be van-e jelentkezve
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Nem vagy bejelentkezve" },
        { status: 401 }
      );
    }

    // Fájlnév kinyerése a query paraméterből
    const objectName = req.nextUrl.searchParams.get("fileurl").split("/").pop();
    if (!objectName) {
      return NextResponse.json({ error: "Hiányzó fájlnév" }, { status: 400 });
    }

    const bucketName = "chat-attachments"; // A bucket neve, ahol a fájl tárolva van

    // Fájl törlése a MinIO tárolóból
    await minioClient.removeObject(bucketName, objectName);

    // Válasz visszaküldése
    return NextResponse.json(
      { message: "Fájl sikeresen törölve" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Hiba a fájl törlésekor:", error);
    return NextResponse.json(
      { error: "Szerver hiba történt" },
      { status: 500 }
    );
  }
}
