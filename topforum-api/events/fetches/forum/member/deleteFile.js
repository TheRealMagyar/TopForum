// Feltöltött fájl törlése
const handleDeleteFile = async () => {
  if (!uploadedFile) return;

  try {
    const response = await fetch(
      `/api/forum/messages/delete-file?fileurl=${uploadedFile.url}`,
      {
        method: "DELETE",
      }
    );

    if (response.ok) {
      setUploadedFile(null);
      alert("Fájl sikeresen törölve!");
    } else {
      const errorData = await response.json();
      alert(`Hiba: ${errorData.error}`);
    }
  } catch (error) {
    console.error("Törlési hiba:", error);
    alert("Nem sikerült törölni a fájlt!");
  }
};
