"use client";
import React from "react";
import Polls from "./polls";
import { useState, useEffect } from "react";

const PollingPanel = ({ socket }) => {
  const [polls, setPolls] = useState([]);

  // const handleCreatePoll = (newPoll) => {
  //   setPolls([...polls, { id: polls.length + 1, ...newPoll }]);
  // };
  // Socket.IO kezelés %%%
  useEffect(() => {
    console.log("faaaassszoooom");
    // Socket.IO eseménykezelő beállítása
    const handleNewPoll = (data) => {
      setPolls((prev) => [data, ...prev]);
    };

    socket.on("new-poll", handleNewPoll);

    // Cleanup: eseménykezelő eltávolítása unmountkor
    return () => {
      socket.off("new-poll", handleNewPoll);
    };
  }, [socket]); // Csak a socket változására fusson újra

  return (
    <div className="min-h-screen bgdef2">
      <Polls polls={polls} setPolls={setPolls} />
    </div>
  );
};

export default PollingPanel;
