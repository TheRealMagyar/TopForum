"use client";
import React, { useState, useEffect } from "react";
import Web3 from "web3";
import "@/styles/code.css";

// Cloudflare Ethereum Gateway (publikus RPC)
const web3 = new Web3("https://eth.drpc.org");

const PixelGrid = () => {
  // Színkódok a pixelrácshoz (0-f)
  const colors = {
    0: "#FFFFFF", // fehér
    1: "#FF0000", // piros
    2: "#FF9999", // világos piros
    3: "#00FF00", // zöld
    4: "#006600", // sötét zöld
    5: "#0000FF", // kék
    6: "#9999FF", // világos kék
    7: "#FFFF00", // sárga
    8: "#996600", // sötét sárga
    9: "#FF00FF", // magenta
    a: "#990099", // sötét magenta
    b: "#00FFFF", // cián
    c: "#006666", // sötét cián
    d: "#808080", // szürke
    e: "#404040", // sötét szürke
    f: "#000000", // fekete
  };

  const [grid, setGrid] = useState(Array(64).fill("0")); // 8x8-as rács
  const [selectedColor, setSelectedColor] = useState("1"); // alapértelmezett szín
  const [hexInput, setHexInput] = useState(""); // generált privát kulcs
  const [balance, setBalance] = useState(null); // egyenleg
  const [address, setAddress] = useState(""); // Ethereum cím

  // Frissíti a hexInput-ot, amikor a rács változik
  useEffect(() => {
    const hex = grid.join("");
    setHexInput(hex);
  }, [grid]);

  // Pixelrács kattintás kezelése
  const handlePixelClick = (index) => {
    const newGrid = [...grid];
    newGrid[index] = selectedColor;
    setGrid(newGrid);
  };

  // Színválasztás kezelése
  const handleColorChange = (colorKey) => {
    setSelectedColor(colorKey);
  };

  // Hex input kézi módosítása
  const handleHexInputChange = (e) => {
    const input = e.target.value.toLowerCase();
    setHexInput(input);
    if (input.length === 64 && /^[0-9a-f]{64}$/.test(input)) {
      setGrid(input.split(""));
    }
  };

  // Véletlenszerű privát kulcs generálása
  const handleRandomGenerate = () => {
    const possibleChars = Object.keys(colors); // ["0", "1", ..., "f"]
    const randomGrid = Array(64)
      .fill()
      .map(
        () => possibleChars[Math.floor(Math.random() * possibleChars.length)]
      );
    setGrid(randomGrid);
  };

  // Egyenleg ellenőrzése közvetlenül az Ethereum blokkláncról
  const handleCheckBalance = async () => {
    if (hexInput.length !== 64 || !/^[0-9a-f]{64}$/.test(hexInput)) {
      alert(
        "Érvénytelen privát kulcs. 64 karakteres hexadecimális string szükséges."
      );
      return;
    }

    try {
      // Privát kulcsból Ethereum cím generálása
      const account = web3.eth.accounts.privateKeyToAccount(`0x${hexInput}`);
      const ethAddress = account.address;
      setAddress(ethAddress);

      // Egyenleg lekérdezése wei-ben, majd etherre konvertálása
      const balanceWei = await web3.eth.getBalance(ethAddress);
      const balanceEth = web3.utils.fromWei(balanceWei, "ether");
      setBalance(balanceEth);
    } catch (error) {
      console.error("Hiba az egyenleg lekérdezésekor:", error);
      setBalance("Hiba történt");
    }
  };

  return (
    <div className="pixel-editor">
      <h1>Pixel Editor</h1>
      <div className="grid">
        {grid.map((color, index) => (
          <div
            key={index}
            className="pixel"
            style={{ backgroundColor: colors[color] }}
            onClick={() => handlePixelClick(index)}
          />
        ))}
      </div>
      <div className="color-picker">
        {Object.entries(colors).map(([key, value]) => (
          <div
            key={key}
            className={`color-option ${
              selectedColor === key ? "selected" : ""
            }`}
            style={{ backgroundColor: value }}
            onClick={() => handleColorChange(key)}
          />
        ))}
      </div>
      <div className="hex-section text-black">
        <label>Hex kód (Privát kulcs):</label>
        <input
          type="text"
          value={hexInput}
          onChange={handleHexInputChange}
          maxLength={64}
          placeholder="Írd be a 64 karakteres hex kódot"
        />
        <button
          onClick={async () => {
            await handleRandomGenerate();
            await handleCheckBalance();
          }}
          className="random-button"
        >
          Random Generate
        </button>
        <button
          onClick={handleCheckBalance}
          className="check-balance-button text-white"
        >
          Check Balance
        </button>
      </div>
      {address && (
        <div className="balance-section text-white">
          <p>Ethereum cím: {address}</p>
          <p>Egyenleg: {balance !== null ? `${balance} ETH` : "Betöltés..."}</p>
        </div>
      )}
    </div>
  );
};

export default PixelGrid;
