"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";

const colors = [
  "#ff0000",
  "#ff69b4",
  "#0000ff",
  "#000000",
  "#008000",
  "#40e0d0",
  "#ffff00",
  "#ffa500",
  "#808080",
  "#800080",
  "#a52a2a",
];

const PlacePage = () => {
  const rows = 720;
  const cols = 1080;
  const initialGrid = Array.from({ length: rows }, () =>
    Array(cols).fill("#ffffff")
  );
  const [grid, setGrid] = useState(initialGrid);
  const [selectedColor, setSelectedColor] = useState("#ff0000");
  const [points, setPoints] = useState(30);
  const [maxPoints] = useState(30);
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startY, setStartY] = useState(0);
  const canvasRef = useRef(null);

  // Pontok növelése másodpercenként
  useEffect(() => {
    const interval = setInterval(() => {
      setPoints((prev) => Math.min(prev + 1, maxPoints));
    }, 1000);
    return () => clearInterval(interval);
  }, [maxPoints]);

  // Vászon kezdeti kitöltése fehérrel
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, cols, rows);
    }
  }, []);

  // Kezdeti középre igazítás
  useEffect(() => {
    const initialPanX = (window.innerWidth - cols * zoom) / 2;
    const initialPanY = (window.innerHeight - rows * zoom) / 2;
    setPanX(initialPanX);
    setPanY(initialPanY);
  }, []);

  // Pixel festése
  const paintPixel = (row, col) => {
    if (points < 4) return;
    const newGrid = [...grid];
    newGrid[row] = [...newGrid[row]];
    newGrid[row][col] = selectedColor;
    setGrid(newGrid);
    setPoints(points - 4);
    const ctx = canvasRef.current.getContext("2d");
    ctx.fillStyle = selectedColor;
    ctx.fillRect(col, row, 1, 1);
  };

  // Klikkelés kezelése
  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    const col = Math.floor(x);
    const row = Math.floor(y);
    if (row >= 0 && row < rows && col >= 0 && col < cols) {
      paintPixel(row, col);
    }
  };

  // Zoomolás egérkerékkel
  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom((prev) => Math.min(10, Math.max(0.1, prev * delta)));
  };

  // Mozgatás (panning) kezelése
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.clientX - panX);
    setStartY(e.clientY - panY);
  };

  const handleMouseMove = useCallback(
    (e) => {
      if (isDragging) {
        setPanX(e.clientX - startX);
        setPanY(e.clientY - startY);
      }
    },
    [isDragging, startX, startY]
  );

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, handleMouseMove]);

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      <canvas
        ref={canvasRef}
        width={cols}
        height={rows}
        style={{
          position: "absolute",
          left: `${panX}px`,
          top: `${panY}px`,
          width: `${cols * zoom}px`,
          height: `${rows * zoom}px`,
        }}
        onClick={handleCanvasClick}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
      />
      <div className="fixed top-5 right-5 z-10">
        <div className="bg-white border border-black p-2 mb-2 text-center">
          {points} / {maxPoints}
        </div>
        <div className="bg-white border border-black p-2 flex flex-col gap-2">
          {colors.map((color) => (
            <button
              key={color}
              style={{ backgroundColor: color }}
              className={`w-8 h-8 rounded-full ${
                selectedColor === color ? "border-2 border-black" : ""
              }`}
              onClick={() => setSelectedColor(color)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default PlacePage;
