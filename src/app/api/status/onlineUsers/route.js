import { getSession } from "next-auth/react";

let onlineUsers = 0;

export default async function handler(req, res) {
  if (req.method === "GET") {
    // Visszaadjuk az online felhasználók számát
    return res.status(200).json({ onlineUsers });
  }

  if (req.method === "POST") {
    // Ha bejelentkezik egy új felhasználó
    const session = await getSession({ req });

    if (session) {
      onlineUsers++; // Növeljük a számot
      return res.status(200).json({ message: "User logged in", onlineUsers });
    } else {
      return res.status(401).json({ message: "User not authenticated" });
    }
  }

  if (req.method === "DELETE") {
    // Ha egy felhasználó kijelentkezik
    const session = await getSession({ req });

    if (session) {
      onlineUsers--; // Csökkentjük a számot
      return res.status(200).json({ message: "User logged out", onlineUsers });
    } else {
      return res.status(401).json({ message: "User not authenticated" });
    }
  }

  // Egyéb kérés
  return res.status(405).json({ message: "Method not allowed" });
}
