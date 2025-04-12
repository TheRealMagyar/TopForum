"use client";
import { sendForumMessage } from "@/utils/fetchFunctions";
import { useModal } from "@/utils/ModalProvider";
import { useState } from "react";

export default function CreateForumPost() {
  const { closeModal, data } = useModal();
  const [postTitle, setPostTitle] = useState("");
  const [postMessage, setPostMessage] = useState("");
  const [postImage, setPostImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);

  // Handle image selection and preview
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPostImage(file); // Store the actual file instead of URL
    }
  };

  // Handle file upload
  const handleFileUpload = async (file) => {
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      alert("A fájl mérete nem lehet nagyobb, mint 3 MB");
      return;
    }

    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/forum/messages/upload-file", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      setUploadedFile({
        name: file.name,
        size: file.size,
        url: data.fileUrl,
      });
      return data.fileUrl;
    } catch (error) {
      console.error("Fájlfeltöltési hiba:", error);
      alert("Nem sikerült a fájl feltöltése!");
      return null;
    } finally {
      setUploading(false);
    }
  };

  // Handle form submission
  const handlePostSubmit = async (e) => {
    e.preventDefault();

    if (!postTitle.trim() || !postMessage.trim()) {
      alert("A cím és az üzenet mező nem lehet üres!");
      return;
    }

    try {
      let imageUrl = null;
      if (postImage) {
        imageUrl = await handleFileUpload(postImage);
      }

      await sendForumMessage(
        data.categoryId,
        data.roomId,
        data.username,
        data.userId,
        `${postTitle}\n${postMessage}`,
        imageUrl
      );

      // Reset form and close modal on success
      setPostTitle("");
      setPostMessage("");
      setPostImage(null);
      setUploadedFile(null);
      closeModal();
    } catch (error) {
      console.error("Hiba a poszt küldésekor:", error);
      alert("Hiba történt a poszt létrehozása közben!");
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-1/3">
        <h3 className="text-xl font-semibold mb-4">
          Új Fórum Poszt Létrehozása
        </h3>

        <form onSubmit={handlePostSubmit}>
          {/* Title */}
          <input
            type="text"
            placeholder="Cím"
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
            className="w-full p-2 border rounded-lg mb-4"
            required
          />

          {/* Message */}
          <textarea
            placeholder="Üzenet"
            value={postMessage}
            onChange={(e) => setPostMessage(e.target.value)}
            className="w-full p-2 border rounded-lg mb-4 h-32"
            required
          />

          {/* Image Upload */}
          <div className="mb-4">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full p-2 border rounded-lg"
              disabled={uploading}
            />
            {postImage && (
              <div className="mt-2">
                <img
                  src={URL.createObjectURL(postImage)}
                  alt="Preview"
                  className="w-full h-40 object-cover rounded-lg"
                />
              </div>
            )}
            {uploading && (
              <p className="text-sm text-gray-500 mt-2">
                Feltöltés folyamatban...
              </p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={uploading}
              className={`bg-blue-500 text-white p-2 rounded-lg ${
                uploading
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-blue-600"
              }`}
            >
              Létrehozás
            </button>
            <button
              type="button"
              onClick={closeModal}
              disabled={uploading}
              className={`bg-gray-500 text-white p-2 rounded-lg ${
                uploading
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-600"
              }`}
            >
              Mégse
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
