"use client";
import React from "react";
import { useState } from "react";
import Polls from "./polls";

const PollingPanel = () => {
  const [polls, setPolls] = useState([]);

  // const handleCreatePoll = (newPoll) => {
  //   setPolls([...polls, { id: polls.length + 1, ...newPoll }]);
  // };

  return (
    <div className="min-h-screen bgdef2">
      <Polls polls={polls} />
    </div>
  );
};

export default PollingPanel;
