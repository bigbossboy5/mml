"use client";

import { createContext, ReactNode, useState } from 'react';
import { create } from 'zustand';

export const MyContext = createContext({
  category: "anime",
  setCategory: (category: string) => {},});

export const MyProvider = ({ children }: { children: ReactNode }) => {
  const category = useStore((state: { category: any; }) => state.category);
  const setCategory = useStore((state: AppState) => state.setCategoryManga);

  return (
    <MyContext.Provider value={{ category, setCategory }}>
      
    {children}

    </MyContext.Provider>
  )}

export interface AppState {
  getState(): unknown;
  category: string;
  setCategoryManga: (category: string) => void;
  setCategoryAnime: (category: string) => void;
  setCategoryGames: (category: string) => void;
}

export const useStore = create<AppState>((set) => ({
    category: "anime",
    initialize: (category: string) => set({ category }),
    setCategoryManga: (manga) => set({ category: manga }),
    setCategoryAnime: (anime) => set({ category: anime }),
    setCategoryGames: (games) => set({ category: games }),
    getState: () => get((state: { category: any; }) => state.category),
  }));

  interface PopupState {
    isOpen: boolean;
    setOpen: (open: boolean) => void;
    setClosed: (closed: boolean) => void;
  }
  
  export const usePopupStore = create<PopupState>((set) => ({
    isOpen:false,
    setOpen: (open: boolean) => set({ isOpen: open }),
    setClosed: (closed: boolean) => set({ isOpen: closed }),
  }));


  export const usePopupStoremang = create<PopupState>((set) => ({
    isOpen:false,
    setOpen: (open: boolean) => set({ isOpen: open }),
    setClosed: (closed: boolean) => set({ isOpen: closed }),
  }));



  export const usePopupStoregames = create<PopupState>((set) => ({
    isOpen:false,
    setOpen: (open: boolean) => set({ isOpen: open }),
    setClosed: (closed: boolean) => set({ isOpen: closed }),
  }));



function get(category: any): unknown {
  throw new Error('Function not implemented.');
}

