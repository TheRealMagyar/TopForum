import Link from "next/link";

export default function NotFound() {
  return (
    <div className="h-screen flex flex-col items-center justify-center text-center">
      <h1 className="text-4xl font-bold">404 - Nem található</h1>
      <p className="text-gray-500 mt-2">Az oldal, amit keresel, nem létezik.</p>
      <Link href="/" className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg">
        Vissza a főoldalra
      </Link>
    </div>
  );
}
