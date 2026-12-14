"use client";

import { useEffect, useState } from "react";
import io from "socket.io-client";

function noopSocket() {
  return {
    on() {
      return this;
    },
    off() {
      return this;
    },
    emit() {
      return this;
    },
    disconnect() {},
    connected: false,
  };
}

export default function useForumSocket() {
  const [socket, setSocket] = useState(noopSocket);

  useEffect(() => {
    let active = null;
    let cancelled = false;

    fetch("/api/runtime-config")
      .then((response) => response.json())
      .then((config) => {
        if (cancelled || !config?.socketHost) return;
        const protocol = config.socketUseSsl ? "https" : "http";
        const port =
          config.socketPort && !String(config.socketHost).includes(":")
            ? `:${config.socketPort}`
            : "";
        active = io(`${protocol}://${config.socketHost}${port}`);
        setSocket(active);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (active) active.disconnect();
    };
  }, []);

  return socket;
}
