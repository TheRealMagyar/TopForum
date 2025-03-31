"use client";
import { sendForumMessage } from "@/utils/fetchFunctions";
// import { createForumPost } from "@/utils/fetchFunctions";
import { useModal } from "@/utils/ModalProvider";
import { useEffect, useState } from "react";

export default function CreateForumPost() {
  const { closeModal, data } = useModal();
  const [postTitle, setPostTitle] = useState("");
  const [postMessage, setPostMessage] = useState("");
  const [postHashtags, setPostHashtags] = useState("");
  const [postImage, setPostImage] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPostImage(URL.createObjectURL(file));
    }
  };

  const handlePostSubmit = async () => {
    // if (postTitle.trim().length > 0 && postMessage.trim().length > 0) {
    //   await createForumPost(
    //     data.categoryId,
    //     postTitle,
    //     postMessage,
    //     postHashtags,
    //     postImage
    //   );
    sendForumMessage(
      data.categoryId,
      data.roomId,
      data.username,
      data.userId,
      postMessage
    );
    closeModal();
    // }
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-1/3">
        <h3 className="text-xl font-semibold mb-4">
          Új Fórum Poszt Létrehozása
        </h3>

        {/* Cím */}
        <input
          type="text"
          placeholder="Cím"
          required
          value={postTitle}
          onChange={(e) => setPostTitle(e.target.value)}
          className="w-full p-2 border rounded-lg mb-4"
        />

        {/* Üzenet */}
        <textarea
          placeholder="Üzenet"
          required
          value={postMessage}
          onChange={(e) => setPostMessage(e.target.value)}
          className="w-full p-2 border rounded-lg mb-4"
        />

        {/* Hashtagek */}
        {/* <input
          type="text"
          placeholder="Hashtagek (pl. #programozás, #webdev)"
          value={postHashtags}
          onChange={(e) => setPostHashtags(e.target.value)}
          className="w-full p-2 border rounded-lg mb-4"
        /> */}

        {/* Kép */}
        <div className="mb-4">
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full p-2 border rounded-lg"
          />
          {postImage && (
            <div className="mt-2">
              <img
                src={postImage}
                alt="Preview"
                className="w-full h-40 object-cover rounded-lg"
              />
            </div>
          )}
        </div>

        {/* Gombok */}
        <div className="flex justify-end">
          <button
            onClick={() => {
              handlePostSubmit();
            }}
            className="bg-blue-500 text-white p-2 rounded-lg mr-2"
          >
            Létrehozás
          </button>
          <button
            onClick={() => {
              closeModal();
            }}
            className="bg-gray-500 text-white p-2 rounded-lg"
          >
            Mégse
          </button>
        </div>
      </div>
    </div>
  );
}
