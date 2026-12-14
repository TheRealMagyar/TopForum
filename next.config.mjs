import path from "path";
import { fileURLToPath } from "url";
import withPWA from "next-pwa";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: rootDir,
  webpack: (config) => {
    config.resolve.alias.mongoose = path.join(rootDir, "src/utils/mongoose-shim.js");
    return config;
  },
};

export default withPWA({
  dest: "public", // Service worker és PWA fájlok helye
  disable: true, // Fejlesztés közben kikapcsolható
  register: true, // Service worker automatikus regisztrációja
  skipWaiting: true, // Az új service worker azonnal aktiválódik
  scope: "/",
  sw: "sw.js",
})(nextConfig);
