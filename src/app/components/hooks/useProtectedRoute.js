"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { getUserBanStatus } from "@/utils/fetchFunctions";

const useProtectedRoute = (redirectPath = "/") => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkUserStatus = async () => {
      // Ha a session még tölt, várunk
      if (status === "loading") {
        setIsLoading(true);
        return;
      }

      setIsLoading(false); // Alapértelmezett állapot, ha a státusz nem "loading"

      // Ha nincs bejelentkezve, átirányítunk a redirectPath-ra
      if (status === "unauthenticated") {
        router.push(redirectPath);
        return;
      }

      // Ha be van jelentkezve, ellenőrizzük a tiltási állapotot
      if (status === "authenticated" && session?.user?.id) {
        const userData = await getUserBanStatus(session.user.id);

        if (userData.error) {
          console.error("Hiba a tiltási állapot lekérésekor:", userData.error);
          return;
        }

        // Ha a banEnds nem null, átirányítunk a /banned oldalra
        if (userData.banEnds !== null) {
          router.push("/banned");
          return;
        }
      }
    };

    checkUserStatus();
  }, [status, session, router, redirectPath]);

  return { session, status, isLoading };
};

export default useProtectedRoute;
