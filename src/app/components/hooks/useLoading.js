"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

const useLoading = (redirectPath = "/") => {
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
    };

    checkUserStatus();
  }, [status, session, router, redirectPath]);

  return { session, status, isLoading };
};

export default useLoading;
