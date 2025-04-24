"use client";
import { useModal } from "@/utils/ModalProvider";
import CreateForumPost from "./modals/createForumPost";
import CreateForumRoom from "./modals/createForumRoom";
import CreateModVote from "./modals/createModVote";
import CreatePoll from "./modals/createPoll";
import EditForumRoom from "./modals/editForumRoom";
import ModeratorMessageAction from "./modals/moderatorMessageAction";
import ModeratorBanAction from "./modals/moderatorBanAction";
import ModeratorMuteAction from "./modals/moderatorMuteAction";
import SearchModal from "./modals/searchModal";

export default function Modal() {
  const { isModalOpen, type } = useModal();
  if (!isModalOpen) return;
  if (type == "createForumRoom") {
    return <CreateForumRoom />;
  } else if (type == "editForumRoom") {
    return <EditForumRoom />;
  } else if (type == "createPoll") {
    return <CreatePoll />;
  } else if (type == "createForumPost") {
    return <CreateForumPost />;
  } else if (type == "createModVote") {
    return <CreateModVote />;
  } else if (type == "moderatorMessageAction") {
    return <ModeratorMessageAction />;
  } else if (type == "moderatorBanAction") {
    return <ModeratorBanAction />;
  } else if (type == "moderatorMuteAction") {
    return <ModeratorMuteAction />;
  } else if (type == "searchModal") {
    return <SearchModal />;
  }
}
