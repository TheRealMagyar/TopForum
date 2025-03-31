import { getSession } from "next-auth/react";
import dbConnect from "@/utils/db";
import Match from "@/models/tunderMessages"; // Feltételezve, hogy van egy Match model

export default async function handler(req, res) {
  await dbConnect();
  const session = await getSession({ req });

  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  if (req.method === "POST") {
    try {
      const { matchedUserEmail } = req.body;

      if (!matchedUserEmail) {
        return res.status(400).json({ error: "Missing matched user email" });
      }

      const match = new Match({
        users: [session.user.email, matchedUserEmail],
      });

      await match.save();
      res.status(201).json({ message: "Match created", match });
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  } else if (req.method === "GET") {
    try {
      const matches = await Match.find({ users: session.user.email });
      res.status(200).json({ matches });
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  } else {
    res.status(405).json({ error: "Method not allowed" });
  }
}
