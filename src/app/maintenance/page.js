"use client";
import React, { useState, useEffect } from "react";

const Countdown = () => {
  const calculateTimeLeft = () => {
    const eventTime = new Date("2025-07-20T00:00:00"); // Az esemény időpontja
    const now = new Date();
    const difference = eventTime - now;

    let timeLeft = {};

    if (difference > 0) {
      timeLeft = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)), // Napok
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24), // Órák
        minutes: Math.floor((difference / (1000 * 60)) % 60), // Percek
        seconds: Math.floor((difference / 1000) % 60), // Másodpercek
      };
    }

    return timeLeft;
  };

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true); // Beállítjuk, hogy csak a kliens oldalon működjön a visszaszámláló
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!isClient) {
    return null; // A visszaszámláló nem jelenik meg a szerver oldalon
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4">
      <div className="bg-white p-10 rounded-xl shadow-xl border-4 border-gray-300 transform hover:scale-105 transition-all duration-300 max-w-[700px] w-full">
        <div className="text-center text-gray-800 mb-6">
          {timeLeft.days !== undefined ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center items-center p-8 bg-blue-600 text-white rounded-xl shadow-lg">
                <div className="text-5xl font-bold">{timeLeft.days}</div>
                <div className="text-lg font-semibold">Days</div>
              </div>
              <div className="text-center p-8 bg-green-600 text-white rounded-xl shadow-lg">
                <div className="text-5xl font-bold">{timeLeft.hours}</div>
                <div className="text-lg font-semibold">Hours</div>
              </div>
              <div className="text-center p-8 bg-yellow-600 text-white rounded-xl shadow-lg">
                <div className="text-5xl font-bold">
                  {timeLeft.minutes < 10
                    ? `0${timeLeft.minutes}`
                    : timeLeft.minutes}
                </div>
                <div className="text-lg font-semibold">Min</div>
              </div>
              <div className="text-center p-8 bg-red-600 text-white rounded-xl shadow-lg">
                <div className="text-5xl font-bold">
                  {timeLeft.seconds < 10
                    ? `0${timeLeft.seconds}`
                    : timeLeft.seconds}
                </div>
                <div className="text-lg font-semibold">Sec</div>
              </div>
            </div>
          ) : (
            <span>Vége!</span>
          )}
        </div>
      </div>
      <p className="text-xl text-center text-white mt-6">
        A fórum hamarosan indul, üdvözlettel:{" "}
        <span className="text-red-500 font-semibold">HouseMaster</span>
      </p>
    </div>
  );
};

export default Countdown;
