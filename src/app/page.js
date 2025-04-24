"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Particles from "./components/particles";

const Login = () => {
  const router = useRouter();
  const [error, setError] = useState("");
  const { data: session, status: sessionStatus } = useSession();

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      router.replace("/townhall");
    }
  }, [sessionStatus, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const email = e.target[0].value;
    const password = e.target[1].value;

    const res = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });

    if (res?.error) {
      setError("Invalid email or password");
    } else {
      setError("");
      router.replace("/");
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <Particles />
      <div className="relative m-5 flex justify-center items-center h-full z-10">
        <div className="w-full max-w-md p-6 bgdef2 backdrop-blur-md rounded-xl shadow-lg">
          <h1 className="text-3xl font-semibold text-center text-purple-700 mb-6">
            Bejelentkezés
          </h1>
          <form onSubmit={handleSubmit} className="space-y-5">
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
            {/* <input
              type="text"
              placeholder="Meghívó kód"
              required
              className="w-full px-4 py-3 rounded-lg border-2 border-gray-300 focus:border-purple-500 focus:outline-none bg-white text-black placeholder-gray-400 transition-all duration-200"
            /> */}
            <button
              type="submit"
              className="w-full py-3 px-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50 transition-all duration-200 font-semibold"
            >
              Belépés
            </button>
          </form>
          <Link
            href="/register"
            className="block text-center text-blue-400 mt-4 hover:text-blue-600 transition-colors duration-200"
          >
            Regisztrálj itt
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
