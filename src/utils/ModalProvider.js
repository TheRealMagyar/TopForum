"use client";
import { createContext, useContext, useState } from "react";

const ModalContext = createContext();

export const ModalProvider = ({ children }) => {
  const [isModalOpen, setIsModalOpen] = useState(false); //Boolean
  const [type, setType] = useState(null); //String
  const [data, setData] = useState(null); //Object {} MOSTLY

  const openModal = (modalType, modalData = null) => {
    setIsModalOpen(true);
    setType(modalType);
    setData(modalData);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setType(null);
    setData(null);
  };

  return (
    <ModalContext.Provider
      value={{ isModalOpen, type, data, openModal, closeModal }}
    >
      {children}
    </ModalContext.Provider>
  );
};

export const useModal = () => {
  return useContext(ModalContext);
};
