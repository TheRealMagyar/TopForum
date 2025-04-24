"use client";
import { useState, useEffect, useRef } from "react";
import ModVote from "./modVote/modVote";
import { useModal } from "@/utils/ModalProvider";
import { useSession } from "next-auth/react";
import {
  getCategoriesAndRooms,
  getModVotes,
  getActiveVotesCount,
} from "@/utils/fetchFunctions";

export default function ModVoteChannel({
  selectedRoom,
  CARPanel,
  setCARPanel,
  socket,
}) {
  const { data: session } = useSession();
  const { openModal, data } = useModal();
  const [votes, setVotes] = useState([]);
  const [activeVotes, setActiveVotes] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastDate, setLastDate] = useState(null);
  const observerRef = useRef(null);

  // Socket.IO kezelés %%%
  useEffect(() => {
    socket.on("new-modVote", (data) => {
      setVotes((prev) => [data, ...prev]);
    });
    return () => {
      socket.off("new-modVote");
    };
  }, [votes, setVotes]);

  // Szavazások inicializálása
  const loadInitialVotes = async () => {
    setLoading(true);
    const data = await getModVotes(10);
    if (data.error) {
      setError(data.error);
    } else {
      setVotes(data);
      if (data.length > 0) {
        setLastDate(data[data.length - 1].startingDate);
      }
      setHasMore(data.length === 10);
    }
    setLoading(false);
  };

  // További szavazások betöltése
  const loadMoreVotes = async () => {
    setLoading(true);
    const data = await getModVotes(10, lastDate);
    if (data.error) {
      setError(data.error);
    } else {
      setVotes((prevVotes) => [...prevVotes, ...data]);
      if (data.length > 0) {
        setLastDate(data[data.length - 1].startingDate);
      }
      setHasMore(data.length === 10);
    }
    setLoading(false);
  };

  // Inicializálás useEffect
  useEffect(() => {
    loadInitialVotes();
  }, []);

  //activeVotes
  useEffect(() => {
    setActiveVotes(getActiveVotesCount());
  }, [votes]);

  // IntersectionObserver a végtelen görgetéshez
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          loadMoreVotes();
        }
      },
      { threshold: 1 }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observer.unobserve(observerRef.current);
      }
    };
  }, [hasMore, loading, lastDate]);

  if (error) return <p className="text-red-500">Hiba: {error}</p>;

  return (
    <div className="flex-1 flex flex-col bgdef2">
      {/* Szavazások szekció */}
      <div className="flex p-4 border-b border-gray-300 justify-between items-center">
        <div className="flex space-x-6">
          {!CARPanel && (
            <button
              onClick={() => {
                setCARPanel(true);
              }}
              className=""
            >
              <img src="/layout-left.svg" />
            </button>
          )}
          <h2 className="text-lg font-semibold text-center text-white">
            {selectedRoom}
          </h2>
        </div>
        <div className="flex space-x-2">
          <div className="flex items-center text-sm text-white bg-blue-500 p-2 rounded-lg">
            <img className="mr-2" src="./vote.svg" />
            {activeVotes}
          </div>
          <button
            onClick={() =>
              openModal("createModVote", {
                sender: session.user.id,
                loadInitialVotes: loadInitialVotes,
              })
            }
            className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600"
          >
            <img src="./add2.svg" alt="Új szavazás" />
          </button>
        </div>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto custom-scrollbar text-white">
        {loading && votes.length === 0 ? (
          <p className="p-4">Betöltés...</p>
        ) : votes.length === 0 ? (
          <p className="p-4">Nincs elérhető szavazás.</p>
        ) : (
          <ul className="flex-1 p-4 overflow-y-auto space-y-3 custom-scrollbar">
            {votes.map((vote, index) => (
              <ModVote key={index} vote={vote} session={session} />
            ))}
            {hasMore && (
              <div ref={observerRef} className="text-center">
                {loading ? "Betöltés..." : "Görgetés további szavazásokért"}
              </div>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}
