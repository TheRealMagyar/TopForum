const response = await fetch("/api/user/upload-image", {
  method: "POST",
  body: formData,
});

if (!response.ok) {
  const errorData = await response.json();
  throw new Error(errorData.error || "Failed to upload image");
}
