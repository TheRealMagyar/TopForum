"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import RouteCurtain from "@/app/components/RouteCurtain";

const Maintenance = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [maintenanceData, setMaintenanceData] = useState(null);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [isClient, setIsClient] = useState(false);
  const router = useRouter();

  useEffect(() => {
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
        if (!data || !data.maintenanceEnds) {
          router.push("/");
          return;
        }

        setMaintenanceData(data);
      } catch (err) {
        console.error(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMaintenance();
  }, [router]);

  useEffect(() => {
    setIsClient(true);
    if (!maintenanceData?.maintenanceEnds) return;

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [maintenanceData]);

  const calculateTimeLeft = () => {
    if (!maintenanceData?.maintenanceEnds) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    const eventTime = new Date(maintenanceData.maintenanceEnds);
    const now = new Date();
    const difference = eventTime - now;

    let timeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };

    if (difference > 0) {
      timeLeft = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / (1000 * 60)) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    }

    return timeLeft;
  };

  if (!isClient) {
    return null;
  }

  if (isLoading) {
    return <RouteCurtain label="Betöltés" />;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4">
      <div className="bgdef2 p-6 rounded-lg shadow-lg border-2 border-gray-500 transform hover:scale-105 transition-all duration-300 max-w-[400px] w-full">
        <div className="text-center text-gray-800 mb-4">
          {maintenanceData &&
          new Date(maintenanceData.maintenanceEnds) > new Date() ? (
            <div className="flex flex-row justify-center gap-2 sm:gap-4">
              <div className="text-center p-5 bg-blue-600 text-white rounded-lg shadow-md">
                <div className="text-xl sm:text-2xl md:text-3xl font-bold">
                  {timeLeft.days}
                </div>
                <div className="text-xs sm:text-sm font-semibold">Days</div>
              </div>
              <div className="text-center p-5 bg-green-600 text-white rounded-lg shadow-md">
                <div className="text-xl sm:text-2xl md:text-3xl font-bold">
                  {timeLeft.hours}
                </div>
                <div className="text-xs sm:text-sm font-semibold">Hours</div>
              </div>
              <div className="text-center p-5 bg-yellow-600 text-white rounded-lg shadow-md">
                <div className="text-xl sm:text-2xl md:text-3xl font-bold">
                  {timeLeft.minutes < 10
                    ? `0${timeLeft.minutes}`
                    : timeLeft.minutes}
                </div>
                <div className="text-xs sm:text-sm font-semibold">Min</div>
              </div>
              <div className="text-center p-5 bg-red-600 text-white rounded-lg shadow-md">
                <div className="text-xl sm:text-2xl md:text-3xl font-bold">
                  {timeLeft.seconds < 10
                    ? `0${timeLeft.seconds}`
                    : timeLeft.seconds}
                </div>
                <div className="text-xs sm:text-sm font-semibold">Sec</div>
              </div>
            </div>
          ) : (
            <span className="text-lg text-gray-800">
              {maintenanceData?.message || "Karbantartás vége"}
            </span>
          )}
        </div>
      </div>
      <p className="text-lg text-center text-white mt-4">
        A fórum hamarosan indul, üdvözlettel:{" "}
        <span className="text-red-500 font-semibold">HouseMaster</span>
      </p>
    </div>
  );
};

export default Maintenance;
