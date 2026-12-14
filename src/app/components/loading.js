import React from "react";

const Loading = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bgdef">
      <div className="flex flex-col items-center">
        <div className="w-16 h-16 border-4 border-t-4 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
        <p className="mt-4 text-lg" style={{ color: "var(--tf-text)" }}>
          Betöltés...
        </p>
      </div>
    </div>
  );
};

export default Loading;
