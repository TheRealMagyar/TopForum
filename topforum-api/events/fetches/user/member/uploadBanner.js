const response = await fetch("/api/user/upload-banner", {
  method: "POST",
  body: formData,
});

if (!response.ok) {
  const errorData = await response.json();
  throw new Error(errorData.error || "Failed to upload banner");
}

const data = await response.json();
