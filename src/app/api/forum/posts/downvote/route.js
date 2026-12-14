import Category from "@/models/category";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import mongoose from "@/utils/mongoose-shim";

export const POST = async (request) => {
  await connect();

  try {
    const { messageId, userId } = await request.json();

    if (!messageId || !userId) {
      return new NextResponse("Missing messageId or userId", { status: 400 });
    }

    // Ellenőrizzük, hogy a felhasználó már szavazott-e
    const category = await Category.findOne({
      "rooms.messages._id": new mongoose.Types.ObjectId(messageId),
    });

    if (!category) {
      return new NextResponse("Post not found", { status: 404 });
    }

    const room = category.rooms.find((r) =>
      r.messages.some((m) => m._id.toString() === messageId)
    );
    const message = room.messages.find((m) => m._id.toString() === messageId);
    const existingRating = message.ratings.find((r) => r.user === userId);

    if (existingRating) {
      if (existingRating.rating === -1) {
        return new NextResponse("User already downvoted", { status: 400 });
      } else {
        // Ha korábban upvote volt, eltávolítjuk és felvesszük a downvote-ot
        await Category.updateOne(
          {
            "rooms.messages._id": new mongoose.Types.ObjectId(messageId),
          },
          {
            $pull: {
              "rooms.$[room].messages.$[msg].ratings": { user: userId },
            },
          },
          {
            arrayFilters: [
              { "room.messages._id": new mongoose.Types.ObjectId(messageId) },
              { "msg._id": new mongoose.Types.ObjectId(messageId) },
            ],
          }
        );
      }
    }

    // Downvote hozzáadása
    const updatedCategory = await Category.findOneAndUpdate(
      {
        "rooms.messages._id": new mongoose.Types.ObjectId(messageId),
      },
      {
        $push: {
          "rooms.$[room].messages.$[msg].ratings": { user: userId, rating: -1 },
        },
      },
      {
        arrayFilters: [
          { "room.messages._id": new mongoose.Types.ObjectId(messageId) },
          { "msg._id": new mongoose.Types.ObjectId(messageId) },
        ],
        new: true,
      }
    );

    if (!updatedCategory) {
      return new NextResponse("Post not found", { status: 404 });
    }

    return new NextResponse("Downvote added", { status: 200 });
  } catch (err) {
    console.error("Error downvoting post:", err);
    return new NextResponse("Error downvoting post", { status: 500 });
  }
};
