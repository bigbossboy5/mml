"use client";

import { useState } from "react";
import { useStore } from "../categoryp/store.tsx";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

const Nav = () => {
  const { setCategoryAnime, setCategoryManga, setCategoryGames } = useStore((state) => state);
  const [hovered, setHovered] = useState<string | null>(null);

  const baseStyles =
    "relative transition-all duration-300 text-[#dfdddb] text-3xl flex items-center justify-center rounded-lg border-2 bg-[#0f0f0e] overflow-hidden cursor-pointer";

  const buttonData = [
    { id: "anime", letter: "A", rest: "nime", border: "#ffbade", path: "/" },
    { id: "manga", letter: "M", rest: "anga", border: "#BABCFF", path: "/manga" },
    { id: "games", letter: "G", rest: "ames", border: "#FFBABB", path: "/games" },
  ];

  const handleClick = (id: string) => {
    if (id === "anime") setCategoryAnime("anime");
    if (id === "manga") setCategoryManga("manga");
    if (id === "games") setCategoryGames("games");
    console.log(id);
  };

  return (
    <div className="fixed top-[30px] left-0 flex flex-row gap-4 ml-[10px] z-50">
      {buttonData.map(({ id, letter, rest, border, path }) => (
        <Link key={id} href={path}>
          <motion.div
            onHoverStart={() => setHovered(id)}
            onHoverEnd={() => setHovered(null)}
            onClick={() => handleClick(id)}
            className={`${baseStyles} border-[${border}] px-4`}
            animate={{
              width: hovered === id ? 180 : 40,
              height: hovered === id ? 100 : 40,
              transition: { type: "spring", stiffness: 300, damping: 20 },
            }}
            style={{ borderColor: border }}
          >
            <div className="flex flex-col items-center justify-center w-full h-full relative">
              {/* Word Line */}
              <div className="flex items-center justify-center">
                {/* Leading Letter */}
                <motion.span
                  className="text-3xl font-bold"
                  animate={{
                    y: hovered === id ? -10 : 0,
                    transition: { duration: 0.3 },
                  }}
                >
                  {letter}
                </motion.span>

                {/* Rest of Word */}
                <AnimatePresence>
                  {hovered === id && (
                    <motion.span
                      className="ml-1 text-xl"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ delay: 0.1 }}
                    >
                      {rest}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              {/* Subtitle */}
              <AnimatePresence>
                {hovered === id && (
                  <motion.div
                    className="mt-2 text-sm text-gray-400"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    transition={{ delay: 0.2 }}
                  >
                    {letter + rest} in your library:
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </Link>
      ))}
    </div>
  );
};

export default Nav;
