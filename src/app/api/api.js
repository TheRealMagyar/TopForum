import clientPromise from "../../lib/mongodb";

export default async function handler(req, res) {
  try {
    const client = await clientPromise;
    const db = client.db("TopForum"); // Itt add meg az adatbázis nevét
    const products = await db.collection("products").find({}).toArray();

    res.status(200).json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Hiba történt az adatlekérdezés során." });
  }
}
