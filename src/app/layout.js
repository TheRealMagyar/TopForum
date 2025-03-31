//app\layout.js
import "../styles/globals.css";
import Navbar from "@/app/components/navbar";
import { Inter } from "next/font/google";

import { getServerSession } from "next-auth";
import SessionProvider from "@/utils/SessionProvider";
import { ModalProvider } from "@/utils/ModalProvider";
import Modal from "./components/modal";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "TopForum",
  description: "by: HouseMaster",
};

export default async function RootLayout({ children }) {
  const session = await getServerSession();
  return (
    <html lang="en">
      <body className={inter.className}>
        <SessionProvider session={session}>
          <Navbar />
          <ModalProvider>
            <Modal />
            {children}
          </ModalProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
