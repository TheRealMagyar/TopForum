"use client";
import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Login from "@/app/page";
import Maintenance from "@/app/maintenance/page";
import Banned from "@/app/components/banned";
import RouteCurtain from "@/app/components/RouteCurtain";
import { getUserBanStatus } from "@/utils/fetchFunctions";

export default function ProtectedContent({ children }) {
  const { data: session, status, update } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [maintenanceData, setMaintenanceData] = useState(null);
  const [banData, setBanData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  function isActiveBan(banData) {
  if (!banData?.banEnds) return false;
  return new Date(banData.banEnds) > new Date();
}

const allowedPaths = ["/", "/register"];
  const restrictedPaths = ["/", "/register"];

  // Karbantartási állapot lekérdezése
  const fetchMaintenance = async () => {
    try {
      const response = await fetch("/api/system/getMaintenance", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) {
        throw new Error(`Hiba: ${response.status}`);
      }
      const data = await response.json();
      setMaintenanceData(data);
    } catch (err) {
      console.error(
        "Hiba a karbantartási állapot lekérdezésekor:",
        err.message
      );
      setError("Hiba a karbantartási állapot lekérdezésekor: " + err.message);
    }
  };

  // Tiltási állapot lekérdezése
  const fetchBanStatus = async () => {
    if (status === "authenticated" && session?.user?.id) {
      try {
        const userData = await getUserBanStatus(session.user.id);
        if (userData.error) {
          console.error("Hiba a tiltási állapot lekérésekor:", userData.error);
          setError("Hiba a tiltási állapot lekérésekor: " + userData.error);
          return;
        }
        setBanData(userData);

        // Ha a tiltás lejárt, frissítjük a session-t
        if (
          userData.banEnds === null ||
          new Date(userData.banEnds) <= new Date()
        ) {
          console.log("Tiltás lejárt, session frissítése...");
          try {
            // const updatedSession = await update();
            // console.log("Frissített session:", updatedSession);
          } catch (err) {
            console.error("Hiba a session frissítésekor:", err);
            setError("Hiba a session frissítésekor: " + err.message);
          }
        }
      } catch (err) {
        console.error("Hiba a tiltási állapot lekérésekor:", err.message);
        setError("Hiba a tiltási állapot lekérdezésekor: " + err.message);
      }
    }
  };

  // Adatok betöltése
  useEffect(() => {
    const loadData = async () => {
      await fetchMaintenance();
      if (status === "authenticated") {
        await fetchBanStatus();
      }
      setIsLoading(false);
    };

    if (status !== "loading") {
      loadData();
    }
  }, [status]);

  // Átirányítási logika
  useEffect(() => {
    if (status === "loading" || isLoading) return;

    // 1. Karbantartás kezelése
    if (
      maintenanceData?.maintenanceEnds &&
      pathname !== "/admin" &&
      pathname !== "/maintenance"
    ) {
      router.push("/maintenance");
      return;
    }

    // 2. Ban kezelése
    if (
      status === "authenticated" &&
      isActiveBan(banData) &&
      pathname !== "/admin"
    ) {
      router.push("/banned");
      return;
    }

    // 3. Bejelentkezett felhasználók tiltott útvonalai
    if (
      status === "authenticated" &&
      restrictedPaths.includes(pathname) &&
      pathname !== "/townhall"
    ) {
      router.push("/townhall");
      return;
    }

    // 4. Kijelentkezett felhasználók nem engedélyezett útvonalai
    if (
      status === "unauthenticated" &&
      !allowedPaths.includes(pathname) &&
      pathname !== "/"
    ) {
      router.push("/");
      return;
    }
  }, [status, isLoading, maintenanceData, banData, pathname, router]);

  // Ha még tölt, ne renderelj semmit
  if (status === "loading" || isLoading) {
    return <RouteCurtain label="Betöltés" />;
  }

  // Ha hiba történt
  if (error) {
    return <div className="text-red-500">{error}</div>;
  }

  // 1. Karbantartási mód
  if (maintenanceData?.maintenanceEnds) {
    if (pathname === "/admin") {
      return <>{children}</>;
    }
    return <Maintenance />;
  }

  // 2. Tiltási állapot
  if (
    status === "authenticated" &&
    isActiveBan(banData)
  ) {
    if (pathname === "/admin") {
      return <>{children}</>;
    }
    return <Banned />;
  }

  // 3. Bejelentkezett felhasználók
  if (status === "authenticated") {
    if (restrictedPaths.includes(pathname)) {
      return <RouteCurtain label="Átirányítás" />;
    }
    return <>{children}</>;
  }

  // 4. Kijelentkezett felhasználók
  if (allowedPaths.includes(pathname)) {
    return <>{children}</>;
  }

  // Minden más esetben login oldal
  return <Login />;
}
