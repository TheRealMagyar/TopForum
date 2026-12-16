"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import RouteCurtain from "@/app/components/RouteCurtain";

export default function PageTransition() {
  const pathname = usePathname();
  const first = useRef(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 720);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  if (!visible) return null;
  return <RouteCurtain label="Átirányítás" />;
}
