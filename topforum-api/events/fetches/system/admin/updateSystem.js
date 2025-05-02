const response = await fetch("/api/admin/updateSystem", {
  method: "PATCH",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ maintenanceDuration: maintenanceInput }),
});
