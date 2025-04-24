const response = await fetch("/api/user/change/username", {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ newUsername: username }),
});
