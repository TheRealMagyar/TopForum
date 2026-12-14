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

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPostImage(file);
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
        `${postTitle}\n${postMessage}`,
        imageUrl
      );

      setPostTitle("");
      setPostMessage("");
      setPostImage(null);
      setUploadedFile(null);
      window.dispatchEvent(new Event("forum-refresh"));
      closeModal();
    } catch (error) {
      console.error("Hiba a poszt küldésekor:", error);
      alert(error.message || "Hiba történt a poszt létrehozása közben!");
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex items-center justify-center z-50 px-4">
      <div className="bg-white p-4 rounded-lg shadow-lg w-full max-w-md sm:max-w-lg">
        <h3 className="text-lg font-semibold mb-3 sm:text-xl">
          Új poszt Létrehozása
        </h3>

        <form onSubmit={handlePostSubmit} className="space-y-3">
          {/* Title */}
          <input
            type="text"
            placeholder="Cím"
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
            className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />

          {/* Message */}
          <textarea
            placeholder="Üzenet"
            value={postMessage}
            onChange={(e) => setPostMessage(e.target.value)}
            className="w-full p-2 border rounded-lg h-24 sm:h-32 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />

          {/* Image Upload */}
          <div>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full p-2 border rounded-lg text-sm sm:text-base"
              disabled={uploading}
            />
            {postImage && (
              <div className="mt-2">
                <img
                  src={URL.createObjectURL(postImage)}
                  alt="Preview"
                  className="w-full h-32 sm:h-40 object-cover rounded-lg"
                />
              </div>
            )}
            {uploading && (
              <p className="text-xs sm:text-sm text-gray-500 mt-2">
                Feltöltés folyamatban...
              </p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={uploading}
              className={`px-4 py-2 bg-blue-500 text-white rounded-lg text-sm sm:text-base ${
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
              className={`px-4 py-2 bg-gray-500 text-white rounded-lg text-sm sm:text-base ${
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
