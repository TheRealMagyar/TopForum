"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Image from "next/image";
import { getUserBanStatus } from "@/utils/fetchFunctions";

export default function Banned() {
  const { data: session } = useSession();
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(null);
  const [banEnds, setBanEnds] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Felhasználó tiltási állapotának lekérése
  useEffect(() => {
    const fetchBanStatus = async () => {
      if (!session?.user?.id) return;

      const userData = await getUserBanStatus(session.user.id);

      if (userData.error) {
        console.error("Hiba a tiltási állapot lekérésekor:", userData.error);
        setIsLoading(false);
        return;
      }

      setBanEnds(userData.banEnds);

      // Ha a banEnds null, átirányítunk a "/" oldalra
      if (userData.banEnds === null) {
        // router.push("/");
        return;
      }

      setIsLoading(false);
    };

    fetchBanStatus();
  }, [session, router]);

  // Visszaszámláló logika
  useEffect(() => {
    if (!banEnds) return;

    const calculateTimeLeft = () => {
      const now = new Date();
      const end = new Date(banEnds);
      const difference = end - now;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        // router.push("/"); // Ha lejárt a tiltás, átirányítunk
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [banEnds, router]);

  // Teljes tiltási időtartam kiszámítása
  const totalBanDuration = () => {
    // Feltételezem, hogy nincs banStart, mert a getUserBanStatus csak banEnds-et ad
    // Ha van banStart, az API-t kell módosítani, és itt használni
    const now = new Date();
    const end = new Date(banEnds);
    const totalMs = end - now > 0 ? end - now : 0; // Ha lejárt, 0

    const days = Math.floor(totalMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor(
      (totalMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
    );
    return `${days} nap, ${hours} óra`;
  };

  // Ha még töltünk vagy nincs adat
  if (isLoading || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bgdef text-white">
        <span>Loading...</span>
      </div>
    );
  }

  // Ha nincs timeLeft (pl. fetch hiba), de nem null a banEnds
  if (!timeLeft) {
    return (
      <div className="min-h-screen flex items-center justify-center bgdef text-white">
        <span>A betöltéskor hiba lépett fel...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bgdef text-white px-4 py-8">
      {/* Kép */}
      <div className="relative w-full max-w-[150px] mb-10">
        <Image
          src="/banhammer.gif" // Cseréld le a saját képedre
          alt="Banned"
          width={100}
          height={100}
          layout="responsive"
          className="object-contain"
        />
      </div>

      {/* Visszaszámláló */}
      <div className="text-center mb-10">
        <h2 className="text-xl md:text-2xl font-bold text-red-600">
          Ki lettél tilva ennyi időre:
        </h2>
        <div className="text-2xl font-mono mt-2 text-red-100">
          {timeLeft.days}nap {timeLeft.hours}ó {timeLeft.minutes}p{" "}
          {timeLeft.seconds}mp
        </div>
      </div>

      {/* Tiltási időtartam */}
      <div className="text-center text-gray-300 text-base md:text-lg">
        <p>Ha jogtalannak tartod a kitiltást, akkor lebbezz fel itt:</p>
        <p>topartiforum@gmail.com</p>
      </div>
    </div>
  );
}
