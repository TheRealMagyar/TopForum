"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Particles from "../components/particles";

const Register = () => {
  const [error, setError] = useState("");
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      router.replace("/townhall");
    }
  }, [sessionStatus, router]);

  const isValidEmail = (email) => {
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = e.target[0].value;
    const email = e.target[1].value;
    const password = e.target[2].value;
    const inviteCode = e.target[3].value;

    // Kliens oldali ellenőrzések
    if (name.length > 14) {
      setError("A felhasználónév nem lehet hosszabb 14 karakternél");
      return;
    }

    if (!isValidEmail(email)) {
      setError("Érvénytelen email cím");
      return;
    }

    if (!password || password.length < 8) {
      setError("A jelszónak legalább 8 karakter hosszúnak kell lennie");
      return;
    }

    if (!inviteCode) {
      setError("Meghívó kód megadása kötelező");
      return;
    }

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          inviteCode,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        // Sikeres regisztráció (200-as státuszkód)
        setError("");
        router.push("/");
      } else {
        // Hibás válasz (pl. 400, 500)
        setError(data.error || "Hiba történt, próbáld újra");
      }
    } catch (error) {
      setError("Hiba történt a kéréssel, próbáld újra");
      console.error("Hiba a regisztráció során:", error);
    }
  };

  if (sessionStatus === "loading") {
    return <h1>Betöltés...</h1>;
  }

  return (
    sessionStatus !== "authenticated" && (
      <div className="relative w-full h-screen overflow-hidden">
        <Particles />
        <div className="relative m-5 flex justify-center items-center h-full z-10">
          <div className="w-full max-w-md p-6 bgdef2 backdrop-blur-md rounded-xl shadow-lg">
            <h1 className="text-3xl font-semibold text-center text-purple-700 mb-6">
              Regisztráció
            </h1>
            <form onSubmit={handleSubmit} className="space-y-5">
              <input
                type="text"
                placeholder="Név"
                required
                maxLength={14}
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-purple-500 focus:outline-none bg-white text-black placeholder-gray-400 transition-all duration-200"
              />
              <input
                type="text"
                placeholder="Email"
                required
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-purple-500 focus:outline-none bg-white text-black placeholder-gray-400 transition-all duration-200"
              />
              <input
                type="password"
                placeholder="Jelszó"
                required
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-purple-500 focus:outline-none bg-white text-black placeholder-gray-400 transition-all duration-200"
              />
              <input
                type="text"
                placeholder="Meghívó kód"
                required
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-purple-500 focus:outline-none bg-white text-black placeholder-gray-400 transition-all duration-200"
              />
              <button
                type="submit"
                className="w-full py-3 px-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50 transition-all duration-200 font-semibold"
              >
                Regisztráció
              </button>
              {error && (
                <p className="text-red-600 text-center text-[16px] mt-2">
                  {error}
                </p>
              )}
            </form>
            <Link
              href="/"
              className="block text-center text-blue-400 mt-4 hover:text-blue-600 transition-colors duration-200"
            >
              Bejelentkezés meglévő fiókkal
            </Link>
          </div>
        </div>
      </div>
    )
  );
};

export default Register;
