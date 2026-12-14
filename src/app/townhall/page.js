"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import MsgPanel from "../components/msgPanel";
import CategoriesAndRooms from "../components/categoriesAndRooms";
import {
  getCategoriesAndRooms,
  getUserPunishments,
} from "@/utils/fetchFunctions";
import { useModal } from "@/utils/ModalProvider";
import useLoading from "@/app/components/hooks/useLoading";
import Loading from "@/app/components/loading";
import io from "socket.io-client";
import { env } from "@/app/env";
import { useSession } from "next-auth/react";

export default function Home() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoading } = useLoading("/");
  const { isModalOpen } = useModal();
  const { data: session } = useSession();
  const [roomCategories, setRoomCategories] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [isWideScreen, setIsWideScreen] = useState(true);
  const [CARPanel, setCARPanel] = useState(true);
  const [punishments, setPunishments] = useState(null);
  const [sessionRole, setSessionRole] = useState(0);
  const [customEmojis, setCustomEmojis] = useState([]);
  const [first, setFirst] = useState(0);

  const noopSocket = {
    on() {
      return this;
    },
    off() {
      return this;
    },
    emit() {
      return this;
    },
    disconnect() {},
    connected: false,
  };
  // Socket inicializálása. Hosted preview has no separate socket process.
  const [socket, setSocket] = useState(noopSocket);
  const selectedRoomTypes = selectedRoom
    ? roomCategories
        .flatMap((category) => category.rooms)
        .find((room) => room.name === selectedRoom)?.types || []
    : [];
  //socket beállítása
  useEffect(() => {
    if (first == 1) return;
    setFirst(1);

    if (!env.SOCKET_HOST) return;
    const socketProtocol = env.SOCKET_USE_SSL === true ? "https" : "http";
    setSocket(io(`${socketProtocol}://${env.SOCKET_HOST}`));
  }, []);

  //Emojik betöltése
  useEffect(() => {
    // Fetch emojis
    const fetchEmojis = async () => {
      try {
        const response = await fetch("/api/system/emoji?status=approved", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });
        const data = await response.json();
        if (response.ok) {
          setCustomEmojis(data.emojis || []);
        } else {
          console.error("Hiba az emojik lekérdezésekor:", data.error);
        }
      } catch (error) {
        console.error("Hiba az emojik betöltésekor:", error);
      }
    };

    fetchEmojis();
  }, []);

  // Képernyőméret figyelése és CARPanel inicializálása
  useEffect(() => {
    const handleResize = () => {
      const wide = window.innerWidth >= 1070;
      setIsWideScreen(wide);
      setCARPanel(wide);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fő logika: kategóriák, szobák és büntetések betöltése
  useEffect(() => {
    if (isLoading || !session) return;

    const initializeData = async () => {
      try {
        const data = await getCategoriesAndRooms();
        if (!data) return;

        setRoomCategories(data);
        const allRooms = data.flatMap((category) => category.rooms);
        const urlRoomId = searchParams.get("roomId");
        const roomFromUrl = allRooms.find((room) => room._id === urlRoomId);
        const firstRoom = allRooms[0]?.name || "";
        const firstRoomId = allRooms[0]?._id;

        if (urlRoomId && roomFromUrl) {
          setSelectedRoom(roomFromUrl.name);
          setSelectedRoomId(urlRoomId);
        } else {
          setSelectedRoom(firstRoom);
          setSelectedRoomId(firstRoomId);
          router.push(`/townhall/?roomId=${firstRoomId}`);
        }

        const punishmentData = await getUserPunishments(session.user.id);
        setPunishments(punishmentData);
        setSessionRole(session.user.role);
      } catch (err) {
        console.error("Hiba az adatok betöltésekor:", err);
      }
    };

    initializeData();
  }, [isLoading, session, searchParams, router]);

  // URL frissítése, ha a kiválasztott szoba változik
  useEffect(() => {
    if (!session || !selectedRoom || !roomCategories.length) return;

    const roomObj = roomCategories
      .flatMap((category) => category.rooms)
      .find((room) => room.name === selectedRoom);

    if (roomObj && roomObj._id !== selectedRoomId) {
      setSelectedRoomId(roomObj._id);
      router.push(`/townhall/?roomId=${roomObj._id}`);
    }
  }, [selectedRoom, roomCategories, session, router]);

  // Kategóriák frissítése modal állapotváltozáskor
  useEffect(() => {
    if (isLoading || !session) return;

    getCategoriesAndRooms().then((data) => {
      if (data) setRoomCategories(data);
    });
  }, [isModalOpen, isLoading, session]);

  const mobilePanelStyle = {
    position: "fixed",
    top: "76px",
    left: 0,
    width: "350px",
    height: "calc(100vh - 76px)",
    backgroundColor: "rgba(22, 22, 22, 1)",
    color: "white",
    transform: CARPanel ? "translateX(0)" : "translateX(-100%)",
    transition: "transform 0.3s ease-in-out",
    zIndex: 40,
    overflowY: "auto",
  };

  if (isLoading || !session) {
    return <Loading />;
  }

  return (
    <>
      {!isLoading ? (
        <div className="w-full h-full max-h-screen mx-auto bgdef flex">
          {!isWideScreen ? (
            <div style={mobilePanelStyle} className="custom-scrollbar">
              <CategoriesAndRooms
                roomCategories={roomCategories}
                selectedRoom={selectedRoom}
                setSelectedRoom={setSelectedRoom}
                CARPanel={CARPanel}
                setCARPanel={setCARPanel}
                sessionRole={sessionRole}
                socket={socket}
              />
            </div>
          ) : CARPanel ? (
            <CategoriesAndRooms
              roomCategories={roomCategories}
              selectedRoom={selectedRoom}
              setSelectedRoom={setSelectedRoom}
              CARPanel={CARPanel}
              setCARPanel={setCARPanel}
              sessionRole={sessionRole}
              isWideScreen={isWideScreen}
              socket={socket}
            />
          ) : null}

          <MsgPanel
            selectedRoomTypes={selectedRoomTypes}
            selectedRoom={selectedRoom}
            roomCategories={roomCategories}
            userName={session?.user?.name || null}
            userEmail={session?.user?.email || null}
            punishments={punishments}
            setPunishments={setPunishments}
            CARPanel={CARPanel}
            setCARPanel={setCARPanel}
            socket={socket}
            customEmojis={customEmojis}
            setCustomEmojis={setCustomEmojis}
          />
        </div>
      ) : (
        <div className="w-full h-full bgdef"></div>
      )}
    </>
  );
}
