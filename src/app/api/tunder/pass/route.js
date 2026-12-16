import { getServerSession } from "next-auth";
import dbConnect from "@/utils/db";
import User from "@/models/user";

export async function POST(req) {
  await dbConnect();
  const session = await getServerSession();

  if (!session) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { passedUserId } = await req.json();

  if (!passedUserId) {
    return new Response(JSON.stringify({ error: "Missing passedUserId" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    // Bejelentkezett user (aki passel)
    const user = await User.findOne({ email: session.user.email });

    if (!user) {
      return new Response(JSON.stringify({ error: "User not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Ha a user saját magát próbálja passzolni
    if (user._id.toString() === passedUserId) {
      return new Response(JSON.stringify({ error: "Cannot pass yourself" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // A user, akit passolunk
    const passedUser = await User.findById(passedUserId);

    if (!passedUser) {
      return new Response(JSON.stringify({ error: "Passed user not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Ha már passzoltuk, ne adjuk hozzá még egyszer
    user.tunder = user.tunder || { passes: [], passedBy: [], roomIDs: [] };
    passedUser.tunder = passedUser.tunder || {
      passes: [],
      passedBy: [],
      roomIDs: [],
    };
    user.tunder.passes = user.tunder.passes || [];
    user.tunder.passedBy = user.tunder.passedBy || [];
    passedUser.tunder.passedBy = passedUser.tunder.passedBy || [];

    if (user.tunder.passes.includes(passedUserId)) {
      return new Response(
        JSON.stringify({ error: "Already passed this user" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Hozzáadjuk a `passes` listához
    user.tunder.passes.push(passedUserId);

    // Ha ő még nem kapta meg a `passedBy` mezőben a mi ID-nkat, akkor adjuk hozzá
    if (!passedUser.tunder.passedBy.includes(user._id.toString())) {
      passedUser.tunder.passedBy.push(user._id.toString());
    }

    // Mentés az adatbázisba
    await user.save();
    await passedUser.save();

    // Ellenőrizzük, hogy kölcsönösen passzolták-e egymást
    const isMatch =
      user.tunder.passes.includes(passedUserId) &&
      user.tunder.passedBy.includes(passedUserId) &&
      passedUser.tunder.passes.includes(user._id.toString()) &&
      passedUser.tunder.passedBy.includes(user._id.toString());

    if (isMatch) {
      // Ha egyezés van, hívjuk meg a /api/tunder/createRoom végpontot
      const host = req.headers.get("host");
      const apiUrl = `http://${host}/api/tunder/createRoom`;
      await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId1: user._id.toString(),
          userId2: passedUserId,
        }),
      });
    }

    return new Response(
      JSON.stringify({ message: "User passed successfully" }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: "Server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
