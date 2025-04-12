"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";

function Navbar() {
  const { data: session, status } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [username, setUsername] = useState("");
  const menuRef = useRef(null);
  const pathname = usePathname(); // Get the current pathname

  useEffect(() => {
    setUsername(session?.user?.name || "");
  }, [session, status]);

  // Handle clicks outside the menu
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Hamburger menu toggle logic
  const handleMenuToggle = () => {
    setIsOpen((prev) => !prev);
  };

  // Hide Navbar on /register or /, or if no session
  if (
    !session ||
    pathname === "/register" ||
    pathname === "/" ||
    pathname === "/banned" ||
    pathname === "/maintenance" ||
    pathname.startsWith("/u/")
  ) {
    return null;
  }

  return (
    <nav
      className="p-4 sticky h-[76px] top-0 z-50 bgdef"
      style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.1)" }}
    >
      <div className="max-w-screen mx-auto flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-5">
          <img src="/logo.svg" alt="Logo" className="w-8 h-8" />
          <Link href="/townhall" className="text-white text-2xl font-extrabold">
            TopForum
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-6">
          <Link
            href="/townhall"
            className="text-white text-md hover:text-red-500 transition duration-300"
          >
            TownHall
          </Link>
          <Link
            href="/tunder"
            className="text-white text-md hover:text-red-500 transition duration-300"
          >
            Tündér
          </Link>
          <Link
            href="/leaderboard"
            className="text-white text-md hover:text-red-500 transition duration-300"
          >
            Leaderboard
          </Link>

          <div className="flex items-center space-x-4 border border-white rounded-full px-4 py-2">
            <span className="text-white">{username}</span>
            <Link
              href="/account"
              className="flex items-center text-white text-md hover:text-gray-300 transition duration-300"
            >
              <img src="/atom.svg" alt="account" />
            </Link>
            <button
              onClick={() => signOut()}
              className="flex items-center text-white text-md hover:text-gray-300 transition duration-300"
            >
              <img src="/logout.svg" alt="Logout" />
            </button>
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={handleMenuToggle}
          className="md:hidden text-white focus:outline-none"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            className="w-8 h-8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        ref={menuRef}
        className={`${
          isOpen ? "block" : "hidden"
        } md:hidden bg-gray-700 mt-2 rounded-lg shadow-lg p-4`}
      >
        <Link
          onClick={handleMenuToggle}
          href="/townhall"
          className="block text-white p-2 text-lg font-medium hover:bg-gray-600 rounded-md"
        >
          TownHall
        </Link>
        <Link
          onClick={handleMenuToggle}
          href="/tunder"
          className="block text-white p-2 text-lg font-medium hover:bg-gray-600 rounded-md"
        >
          Tündér
        </Link>
        <Link
          onClick={handleMenuToggle}
          href="/leaderboard"
          className="block text-white p-2 text-lg font-medium hover:bg-gray-600 rounded-md"
        >
          Leaderboard
        </Link>

        <div className="flex items-center justify-between border border-white rounded-full px-4 py-2">
          <span className="text-white">{username}</span>
          <div className="flex space-x-4">
            <Link
              onClick={handleMenuToggle}
              href="/account"
              className="flex items-center text-white text-md hover:text-gray-300 transition duration-300"
            >
              <img src="/atom.svg" alt="account" />
            </Link>
            <button
              onClick={() => {
                handleMenuToggle();
                signOut();
              }}
              className="flex items-center text-white text-md hover:text-gray-300 transition duration-300"
            >
              <img src="/logout.svg" alt="Logout" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
