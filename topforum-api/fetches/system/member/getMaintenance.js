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
