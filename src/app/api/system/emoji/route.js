import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connect from "@/utils/db";
import Emoji from "@/models/emoji";
import { minioClient } from "@/utils/minioClient";

// POST kérés kezelése - Új emoji feltöltése
export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "Nem vagy bejelentkezve" },
        { status: 401 }
      );
    }

    await connect();

    const formData = await req.formData();
    const file = formData.get("file");
    const name = formData.get("name");

    if (!file || !name) {
      return NextResponse.json(
        { error: "Hiányzik a fájl vagy az emoji neve" },
        { status: 400 }
      );
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
    const maxSize = 5 * 1024 * 1024; // 5 MB

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Csak JPG, PNG és GIF fájlok engedélyezettek" },
        { status: 400 }
      );
    }

    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "A fájl mérete nem lehet nagyobb, mint 5 MB" },
        { status: 400 }
      );
    }

    const bucketName = "emojis";
    const objectName = `${session.user.id}-${Date.now()}-${file.name}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const bucketExists = await minioClient.bucketExists(bucketName);
    if (!bucketExists) {
      await minioClient.makeBucket(bucketName, "us-east-1");
    }

    await minioClient.putObject(bucketName, objectName, buffer, {
      "Content-Type": file.type,
    });

    const minioHost = process.env.MINIO_HOST || "localhost:9000";
    const protocol = process.env.MINIO_USE_SSL === "true" ? "https" : "http";
    const imageUrl = `${protocol}://${minioHost}/${bucketName}/${objectName}`;

    const newEmoji = new Emoji({
      name: name,
      url: imageUrl,
      status: "pending", // Explicitly set as pending on creation
    });
    await newEmoji.save();

    return NextResponse.json(
      {
        message: "Emoji sikeresen feltöltve",
        emoji: {
          name: newEmoji.name,
          url: newEmoji.url,
          status: newEmoji.status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Hiba történt az emoji feltöltése során:", error);
    return NextResponse.json(
      { kaaserror: "Szerver hiba történt" },
      { status: 500 }
    );
  }
}

// GET kérés kezelése - Összes emoji lekérdezése státusz szűréssel
export async function GET(req) {
  try {
    await connect();

    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get("status")?.toLowerCase();

    let query = {};
    if (statusFilter) {
      switch (statusFilter) {
        case "all":
          query = {};
          break;
        case "approved":
        case "pending":
        case "rejected":
          query = { status: statusFilter };
          break;
        default:
          return NextResponse.json(
            {
              error:
                "Érvénytelen státusz szűrő. Használható: all, approved, pending, rejected",
            },
            { status: 400 }
          );
      }
    } else {
      query = { status: "approved" };
    }

    const emojis = await Emoji.find(query);

    return NextResponse.json(
      {
        message: "Emojik sikeresen lekérve",
        emojis: emojis,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Hiba történt az emojik lekérdezése során:", error);
    return NextResponse.json(
      { error: "Szerver hiba történt" },
      { status: 500 }
    );
  }
}
