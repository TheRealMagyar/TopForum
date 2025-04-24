import withPWA from "next-pwa";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Egyéb Next.js konfigurációk, ha vannak
};

export default withPWA({
  dest: "public", // Service worker és PWA fájlok helye
  disable: true, // Fejlesztés közben kikapcsolható
  register: true, // Service worker automatikus regisztrációja
  skipWaiting: true, // Az új service worker azonnal aktiválódik
  scope: "/",
  sw: "sw.js",
})(nextConfig);
