"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@/app/components/ThemeProvider";

const links = [
  { href: "/townhall", label: "TownHall" },
  { href: "/tunder", label: "Tündér" },
  { href: "/leaderboard", label: "Ranglista" },
];

function Navbar() {
  const { data: session, status } = useSession();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [username, setUsername] = useState("");
  const menuRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setUsername(session?.user?.name || "");
  }, [session, status]);

  useEffect(() => {
    const close = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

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

  const submitSearch = (event) => {
    event.preventDefault();
    const value = query.trim();
    if (pathname !== "/townhall") router.push("/townhall");
    window.dispatchEvent(new CustomEvent("forum-room-filter", { detail: value }));
    setMobileOpen(false);
  };

  const initial = (username || "?").slice(0, 1).toUpperCase();

  return (
    <header className="tf-topbar">
      <Link href="/townhall" className="tf-brand">
        <img src="/logo.svg" alt="" className="w-8 h-8" />
        TopForum
      </Link>

      <nav className="tf-nav-desktop hidden md:flex items-center gap-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            data-active={pathname.startsWith(link.href)}
            className="tf-navlink"
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <form className="tf-search" onSubmit={submitSearch}>
        <span aria-hidden="true">⌕</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Keresés a szobák között"
          aria-label="Keresés a szobák között"
        />
      </form>

      <button
        type="button"
        className="tf-iconbtn"
        onClick={toggleTheme}
        aria-label={theme === "dark" ? "Világos téma" : "Sötét téma"}
        title={theme === "dark" ? "Világos téma" : "Sötét téma"}
      >
        {theme === "dark" ? "☀" : "☾"}
      </button>

      <div className="tf-userchip" ref={menuRef}>
        <button
          type="button"
          className="flex items-center gap-2"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
        >
          <span className="tf-avatar" style={{ width: 28, height: 28, fontSize: 13 }}>
            {session.user.image ? (
              <img src={session.user.image} alt="" className="w-full h-full object-cover" />
            ) : (
              initial
            )}
          </span>
          <span className="hidden sm:inline text-sm font-semibold">{username}</span>
        </button>
        {menuOpen && (
          <div className="tf-menu">
            <Link href="/account" onClick={() => setMenuOpen(false)}>
              Fiók
            </Link>
            <Link href="/admin" onClick={() => setMenuOpen(false)}>
              Admin
            </Link>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                signOut();
              }}
            >
              Kijelentkezés
            </button>
          </div>
        )}
      </div>

      <button
        type="button"
        className="md:hidden tf-iconbtn"
        onClick={() => setMobileOpen((open) => !open)}
        aria-label="Menü"
      >
        ☰
      </button>
      {mobileOpen && (
        <div className="tf-menu" style={{ top: 52, right: 10 }}>
          {links.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}>
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}

export default Navbar;
