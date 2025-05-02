const response = await fetch("/api/forum/messages/upload-file", {
  method: "POST",
  body: formData,
});

if (!response.ok) {
  throw new Error("Upload failed");
}

const data = await response.json();
