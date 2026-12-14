import { ensureRuntimeConfig } from "@/utils/runtimeConfig";

ensureRuntimeConfig();
import "../styles/globals.css";
import Navbar from "@/app/components/navbar";
import { Inter } from "next/font/google";
import { getServerSession } from "next-auth";
import SessionProvider from "@/utils/SessionProvider";
import { ModalProvider } from "@/utils/ModalProvider";
import Modal from "./components/modal";
import ProtectedRouteProvider from "@/utils/ProtectedRouteProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "TopForum",
  description: "by: HouseMaster",
};

export default async function RootLayout({ children }) {
  const session = await getServerSession();

  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="theme-color" content="#1e90ff" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body className={inter.className}>
        <SessionProvider session={session}>
          <Navbar />
          <ModalProvider>
            <Modal />
            <ProtectedRouteProvider>{children}</ProtectedRouteProvider>
          </ModalProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
