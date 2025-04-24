const response = await fetch(`/api/admin/editUser/${userId}`, {
  method: "PATCH",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ [field]: newValue }),
});

const data = await response.json();
if (!response.ok) {
  throw new Error(data.error || "Failed to update user status");
}
