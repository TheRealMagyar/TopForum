"use client";

import { useState, useEffect } from "react";
import Head from "next/head";

export default function DownloadPage() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isArc, setIsArc] = useState(false);
  const [isPWAReady, setIsPWAReady] = useState(false);

  useEffect(() => {
    // Böngésző képességeinek ellenőrzése
    if ("serviceWorker" in navigator && "BeforeInstallPromptEvent" in window) {
      console.log("PWA támogatott");
    }

    setIsPWAReady(true);
    setIsIOS(/iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream);
    setIsArc(/Arc/.test(navigator.userAgent));

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handler);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      // PWA telepítés támogatott böngészőben
      await deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === "accepted") {
        console.log("Az app telepítve lett");
      }
      setDeferredPrompt(null);
    } else {
      // Alternatív utasítások nem támogatott böngészőkben
      showFallbackMessage();
    }
  };

  const showFallbackMessage = () => {
    if (isArc) {
      alert(
        "Az Arc böngészőben kattints jobb gombbal az oldal fülére, és válaszd az 'Add to Library' vagy 'Pin to Sidebar' opciót."
      );
    } else if (isIOS) {
      alert(
        "iOS-en nyisd meg a Megosztás menüt, és válaszd a 'Hozzáadás a Főképernyőhöz' opciót."
      );
    } else {
      alert(
        "Ez a böngésző nem támogatja a telepítést. Próbáld meg Chrome-ban vagy Edge-ben."
      );
    }
  };

  return (
    <>
      <Head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#000000" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="apple-touch-icon" href="/pepecry.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </Head>
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
        <h1 className="text-3xl font-bold mb-6">Saját App Letöltése</h1>
        {isPWAReady ? (
          <button
            onClick={handleInstallClick}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            App letöltése
          </button>
        ) : (
          <p className="text-red-500">
            A telepítés nem érhető el ebben a böngészőben.
          </p>
        )}
      </div>
    </>
  );
}
